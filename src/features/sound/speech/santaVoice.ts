/**
 * Santa's voice. Every fixed line (the greeting, the landing story, each rhyme) is a recording made
 * with a neural voice (scripts/voices) and shipped with the site. Anything without a recording falls
 * back to the browser's own speech synthesis (Web Speech API), lowered and slowed to sound old.
 */
import manifest from './recordings/recordings.json';
import { HO_HO, rhymeLines, storyPhrases, type PhraseRole } from './speechLines';

export { HO_HO };

const recordingUrls = import.meta.glob<string>('./recordings/*.m4a', { eager: true, query: '?url', import: 'default' });
const lines: Record<string, string> = manifest.lines;

/** The shipped recording of exactly this text, if there is one. */
export function recordingFor(text: string): string | undefined {
  const file = lines[text];
  return file ? recordingUrls[`./recordings/${file}`] : undefined;
}

/** Whether Santa can say this text at all: from a recording, or else through speech synthesis. */
export function canSay(text: string): boolean {
  return recordingFor(text) !== undefined || speechSupported();
}

/** Deep, warm English voices, best first. Which ones exist depends on the device. */
const PREFERRED_VOICES = [
  'Daniel', // macOS / iOS, British
  'Google UK English Male',
  'Microsoft George', // Windows, British
  'Microsoft Ryan',
  'Arthur',
  'Microsoft Guy',
  'Microsoft David',
  'Microsoft Mark',
  'Aaron',
  'Alex',
];

/** Low and unhurried: an old man by the fire, not a robot and not a race. */
export const SANTA_PITCH = 0.6;
export const SANTA_RATE = 0.85;

export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function pickSantaVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  for (const name of PREFERRED_VOICES) {
    const match = voices.find((voice) => voice.name.startsWith(name));
    if (match) return match;
  }
  return voices.find((voice) => /^en[-_]GB/i.test(voice.lang)) ?? voices.find((voice) => /^en\b/i.test(voice.lang));
}

/** Voices often load a moment after the page; wait briefly for them rather than speak in a random voice. */
function voicesReady(synth: SpeechSynthesis): Promise<SpeechSynthesisVoice[]> {
  const now = synth.getVoices();
  if (now.length > 0) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => {
      synth.removeEventListener('voiceschanged', done);
      resolve(synth.getVoices());
    };
    synth.addEventListener('voiceschanged', done);
    window.setTimeout(done, 1000);
  });
}

// Kept referenced while speaking: some browsers drop end events for utterances that get garbage-collected.
let current: SpeechSynthesisUtterance[] = [];
let run = 0;

// The recording now playing, and how to report its end when it is stopped.
let playing: { audio: HTMLAudioElement; finish: () => void } | null = null;

/** Plays a recording; `onStart` fires once sound actually comes out, `onEnd` once when it ends, fails or is stopped. */
function playRecording(url: string, onEnd: () => void, onStart?: () => void): void {
  stopReading();
  const audio = new Audio(url);
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (playing?.audio === audio) playing = null;
    onEnd();
  };
  playing = { audio, finish };
  audio.onended = finish;
  audio.onerror = finish;
  if (onStart) audio.addEventListener('playing', onStart, { once: true });
  // Refused (no user gesture yet) or unsupported: report the end, and onStart never fires.
  Promise.resolve()
    .then(() => audio.play())
    .catch(finish);
}

/** The classic greeting, a little deeper and slower than the reading voice. */
const GREETING = { pitch: 0.5, rate: 0.8 };

/** Santa greets whoever comes through the door; `onStart` fires once he is actually speaking. */
export function sayHoHo(onStart?: () => void): void {
  const url = recordingFor(HO_HO);
  if (url) playRecording(url, () => {}, onStart);
  else if (speechSupported()) void readAloud(HO_HO, () => {}, { ...GREETING, onStart });
}

/** One stretch of speech with its own pitch and pace; separate segments get a natural pause between them. */
export interface Segment {
  text: string;
  pitch: number;
  rate: number;
}

/** Reads `text` line by line (a rhyme); `onEnd` fires once when it finishes or is stopped. */
export function readAloud(
  text: string,
  onEnd: () => void,
  { pitch = SANTA_PITCH, rate = SANTA_RATE, onStart }: { pitch?: number; rate?: number; onStart?: () => void } = {},
): Promise<void> {
  const url = recordingFor(text);
  if (url) {
    playRecording(url, onEnd, onStart);
    return Promise.resolve();
  }
  return speakSegments(
    rhymeLines(text).map((line) => ({ text: line, pitch, rate })),
    onEnd,
    onStart,
  );
}

/** The synthesiser's pitch and pace for each part of a sentence (see storyPhrases). */
const STORY_VOICE: Record<PhraseRole, { pitch: number; rate: number }> = {
  opening: { pitch: 0.72, rate: 0.8 },
  middle: { pitch: 0.64, rate: 0.82 },
  closing: { pitch: 0.56, rate: 0.74 },
  finale: { pitch: 0.5, rate: 0.68 },
};

/** A fairytale teller's delivery for the synthesiser, phrase by phrase. */
export function storySegments(text: string): Segment[] {
  return storyPhrases(text).map(({ text: phrase, role }) => ({ text: phrase, ...STORY_VOICE[role] }));
}

/** Tells `text` as a fairytale; `onEnd` fires once when it finishes or is stopped. */
export function tellStory(text: string, onEnd: () => void): Promise<void> {
  const url = recordingFor(text);
  if (url) {
    playRecording(url, onEnd);
    return Promise.resolve();
  }
  return speakSegments(storySegments(text), onEnd);
}

async function speakSegments(segments: readonly Segment[], onEnd: () => void, onStart?: () => void): Promise<void> {
  const synth = window.speechSynthesis;
  stopReading();
  const myRun = ++run;
  const voice = pickSantaVoice(await voicesReady(synth));
  if (myRun !== run) return; // Stopped or replaced while waiting for voices.
  if (segments.length === 0) return onEnd();

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    onEnd();
  };

  current = segments.map(({ text, pitch, rate }, i) => {
    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? 'en-GB';
    utterance.pitch = pitch;
    utterance.rate = rate;
    if (i === 0 && onStart) utterance.onstart = onStart;
    if (i === segments.length - 1) utterance.onend = finish;
    utterance.onerror = finish;
    return utterance;
  });
  current.forEach((utterance) => synth.speak(utterance));
}

export function stopReading(): void {
  run++;
  if (playing) {
    const { audio, finish } = playing;
    playing = null;
    audio.pause();
    finish();
  }
  if (!speechSupported()) return;
  const pending = current;
  current = [];
  window.speechSynthesis.cancel();
  // cancel() does not always fire end/error events, so let listeners know directly.
  pending.at(-1)?.onend?.(new Event('end') as SpeechSynthesisEvent);
}
