import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeAudio } from '../../../test/fakeAudio';
import manifest from './recordings/recordings.json';
import {
  HO_HO,
  SANTA_PITCH,
  SANTA_RATE,
  pickSantaVoice,
  readAloud,
  recordingFor,
  sayHoHo,
  stopReading,
  tellStory,
} from './santaVoice';

const voice = (name: string, lang: string) => ({ name, lang }) as SpeechSynthesisVoice;

class FakeUtterance {
  text: string;
  voice: SpeechSynthesisVoice | null = null;
  lang = '';
  pitch = 1;
  rate = 1;
  onend: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

const voices = [voice('Samantha', 'en-US'), voice('Daniel', 'en-GB'), voice('Thomas', 'fr-FR')];
const spoken: FakeUtterance[] = [];
const synth = {
  getVoices: () => voices,
  speak: vi.fn((utterance: FakeUtterance) => spoken.push(utterance)),
  cancel: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
};

beforeEach(() => {
  spoken.length = 0;
  FakeAudio.reset();
  vi.stubGlobal('Audio', FakeAudio);
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('pickSantaVoice', () => {
  it('prefers a deep English voice from the list', () => {
    expect(pickSantaVoice(voices)?.name).toBe('Daniel');
  });

  it('falls back to British, then any English voice', () => {
    expect(pickSantaVoice([voice('Kate', 'en-GB'), voice('Samantha', 'en-US')])?.name).toBe('Kate');
    expect(pickSantaVoice([voice('Thomas', 'fr-FR'), voice('Samantha', 'en-US')])?.name).toBe('Samantha');
    expect(pickSantaVoice([voice('Thomas', 'fr-FR')])).toBeUndefined();
  });
});

describe('readAloud', () => {
  it('reads each line slowly and low, in the chosen voice, and reports the end', async () => {
    const onEnd = vi.fn();
    await readAloud('Line one\nLine two\nLine three\nLine four', onEnd);

    expect(spoken.map((u) => u.text)).toEqual(['Line one', 'Line two', 'Line three', 'Line four']);
    for (const utterance of spoken) {
      expect(utterance.voice?.name).toBe('Daniel');
      expect(utterance.pitch).toBe(SANTA_PITCH);
      expect(utterance.rate).toBe(SANTA_RATE);
    }
    expect(onEnd).not.toHaveBeenCalled();
    spoken.at(-1)!.onend!(new Event('end'));
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('stops on request and reports the end once', async () => {
    const onEnd = vi.fn();
    await readAloud('One\nTwo', onEnd);
    stopReading();
    expect(synth.cancel).toHaveBeenCalled();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});

describe('recordings', () => {
  const recorded = Object.keys(manifest.lines).find((text) => text !== HO_HO && text.includes('\n'))!;

  it('plays the recording instead of the synthesiser, and reports the end once', async () => {
    const onEnd = vi.fn();
    await readAloud(recorded, onEnd);
    await Promise.resolve();
    expect(FakeAudio.created.map((audio) => audio.src)).toEqual([recordingFor(recorded)]);
    expect(FakeAudio.created[0]!.play).toHaveBeenCalled();
    expect(synth.speak).not.toHaveBeenCalled();

    FakeAudio.created[0]!.end();
    FakeAudio.created[0]!.end();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('stops the recording on request', async () => {
    const onEnd = vi.fn();
    await tellStory(recorded, onEnd);
    stopReading();
    expect(FakeAudio.created[0]!.pause).toHaveBeenCalled();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('ends quietly when the browser refuses to play', async () => {
    FakeAudio.allowPlay = false;
    const onEnd = vi.fn();
    await readAloud(recorded, onEnd);
    await vi.waitFor(() => expect(onEnd).toHaveBeenCalledTimes(1));
  });

  it('greets with the recorded "Ho ho!"', async () => {
    const onStart = vi.fn();
    sayHoHo(onStart);
    await vi.waitFor(() => expect(onStart).toHaveBeenCalled());
    expect(FakeAudio.created.map((audio) => audio.src)).toEqual([recordingFor(HO_HO)]);
  });
});

describe('storySegments (the fairytale teller)', () => {
  const premise =
    'At the far end of the North Pole is a door nobody knocks on. Behind it lies a forgotten workshop, full of gifts that were wrapped with care, labelled with a rhyme, and wanted by no one.';

  it('tells it phrase by phrase', async () => {
    const { storySegments } = await import('./santaVoice');
    expect(storySegments(premise).map((s) => s.text)).toEqual([
      'At the far end of the North Pole is a door nobody knocks on.',
      'Behind it lies a forgotten workshop,',
      'full of gifts that were wrapped with care,',
      'labelled with a rhyme,',
      'and wanted by no one.',
    ]);
  });

  it('opens sentences higher, settles at their ends, and ends slowest and lowest', async () => {
    const { storySegments } = await import('./santaVoice');
    const segments = storySegments(premise);
    const last = segments.at(-1)!;
    expect(segments[1]!.pitch).toBeGreaterThan(segments[2]!.pitch);
    for (const segment of segments.slice(0, -1)) {
      expect(last.pitch).toBeLessThan(segment.pitch);
      expect(last.rate).toBeLessThan(segment.rate);
    }
  });
});
