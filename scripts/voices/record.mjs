/**
 * Records everything Santa says (the greeting, the landing story, every rhyme and every explanation) with Kokoro,
 * an open-source neural voice (Apache 2.0) that runs on this machine: no account, nothing sent anywhere.
 * Writes AAC files and recordings.json to src/features/sound/speech/recordings/.
 *
 *   npm --prefix scripts/voices install    # once; downloads the voice model on first run
 *   npm run voices                         # from the project root, after changing any rhyme
 *   npm run voices -- unc-003 ho-ho        # only these (file names start with them; `reveal` = all explanations)
 *
 * Needs macOS (afconvert) or ffmpeg to encode.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { KokoroTTS } from 'kokoro-js';
import packages from '../../src/features/catalog/data/packages.json' with { type: 'json' };
import { PREMISE } from '../../src/features/landing/premise.ts';
import { HO_HO, rhymeLines, storyPhrases } from '../../src/features/sound/speech/speechLines.ts';

const VOICE = 'bm_george'; // an older British man
const SAMPLE_RATE = 24000;
const OUT = fileURLToPath(new URL('../../src/features/sound/speech/recordings/', import.meta.url));

/** Unhurried: an old man by the fire. Story speeds follow the teller's curve. */
const RHYME_SPEED = 0.86;
const STORY_SPEED = { opening: 0.9, middle: 0.92, closing: 0.85, finale: 0.78 };
const PAUSE = { line: 0.5, phrase: 0.3, sentence: 0.75 };

const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'fp32', device: 'cpu' });

/** Speaks one stretch and trims the model's own leading and trailing silence, so pauses are ours. */
async function say(text, speed) {
  return trim((await tts.generate(text, { voice: VOICE, speed })).audio);
}

/** Like say, but from phonemes (IPA), for sounds that spelling cannot ask for. */
async function sayPhonemes(phonemes, speed) {
  const { input_ids } = tts.tokenizer(phonemes, { truncation: true });
  return trim((await tts.generate_from_ids(input_ids, { voice: VOICE, speed })).audio);
}

function trim(audio) {
  const loud = (i) => Math.abs(audio[i]) > 0.01;
  let start = 0;
  let end = audio.length - 1;
  while (start < end && !loud(start)) start++;
  while (end > start && !loud(end)) end--;
  const margin = Math.round(0.04 * SAMPLE_RATE);
  return audio.slice(Math.max(0, start - margin), Math.min(audio.length, end + margin));
}

const silence = (seconds) => new Float32Array(Math.round(seconds * SAMPLE_RATE));

function concat(parts) {
  const out = new Float32Array(parts.reduce((n, part) => n + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function wav(samples) {
  const buffer = Buffer.alloc(44 + samples.length * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + samples.length * 2, 4);
  buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => buffer.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s)) * 32767), 44 + i * 2));
  return buffer;
}

function encode(samples, file) {
  const tmp = join(tmpdir(), `santa-${process.pid}.wav`);
  writeFileSync(tmp, wav(samples));
  const out = join(OUT, file);
  try {
    execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '48000', tmp, out]);
  } catch {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-c:a', 'aac', '-b:a', '48k', out]);
  } finally {
    rmSync(tmp, { force: true });
  }
}

async function rhyme(text) {
  const parts = [];
  for (const [i, line] of rhymeLines(text).entries()) {
    if (i > 0) parts.push(silence(PAUSE.line));
    parts.push(await say(line, RHYME_SPEED));
  }
  return concat(parts);
}

async function story(text) {
  const parts = [];
  const phrases = storyPhrases(text);
  for (const [i, phrase] of phrases.entries()) {
    if (i > 0) parts.push(silence(phrases[i - 1].sentenceEnd ? PAUSE.sentence : PAUSE.phrase));
    parts.push(await say(phrase.text, STORY_SPEED[phrase.role]));
  }
  return concat(parts);
}

/**
 * "Ho, ho, ho-pless!": the third laugh runs straight into "pless", so the laugh becomes Hopeless.
 * Spoken in one breath, written in phonemes: on its own, Kokoro's "p" in "pless" comes out as a
 * "b" ("bless"); inside the word it stays a "p", and "plˌɛs" keeps a clear "e" with a little stress.
 * (Checked with a speech recogniser, which hears "Ho ho hopeless", not "bless".)
 */
async function hoHoHopeless() {
  return sayPhonemes('hˈəʊ, hˈəʊ, hˈəʊplˌɛs!', 0.8);
}

const lines = [
  { text: HO_HO, file: 'ho-ho.m4a', record: hoHoHopeless },
  { text: PREMISE, file: 'premise.m4a', record: () => story(PREMISE) },
  ...packages.map((pkg) => ({ text: pkg.rhyme, file: `${pkg.id}.m4a`, record: () => rhyme(pkg.rhyme) })),
  // Why each one is useless, told like the landing story.
  ...packages.map((pkg) => ({
    text: pkg.description,
    file: `reveal-${pkg.id}.m4a`,
    record: () => story(pkg.description),
  })),
];

// `npm run voices -- ho-ho unc-003` re-records only those; with no names, everything.
const only = process.argv.slice(2);
const chosen = only.length ? lines.filter((line) => only.some((name) => line.file.startsWith(name))) : lines;
const manifestPath = join(OUT, 'recordings.json');
const previous = only.length && existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')).lines : {};

mkdirSync(OUT, { recursive: true });
const keep = new Set(lines.filter((line) => !chosen.includes(line)).map((line) => line.file));
for (const name of readdirSync(OUT)) if (name.endsWith('.m4a') && !keep.has(name)) rmSync(join(OUT, name));

const manifest = { voice: `Kokoro ${VOICE}`, lines: {} };
for (const line of lines) {
  if (chosen.includes(line)) {
    encode(await line.record(), line.file);
    console.log(`✓ ${line.file}`);
  } else if (previous[line.text] !== line.file) {
    continue; // Not recorded for this text yet: leave it out rather than play a stale recording.
  }
  manifest.lines[line.text] = line.file;
}
writeFileSync(join(OUT, 'recordings.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Recorded ${chosen.length} of ${lines.length} lines in ${VOICE}.`);
