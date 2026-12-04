/**
 * Synthesised workshop sounds (Web Audio API): no audio files, so the site stays small and offline.
 * The AudioContext is only created on first use, which always follows a click (Enter the Workshop),
 * so browsers' autoplay rules are satisfied.
 */

export type SoundName = 'scan' | 'stamp' | 'rustle' | 'rattle' | 'tick' | 'jingleBells';

export interface SoundEngine {
  play(name: SoundName): void;
  /** Quickly fades out anything long that is still playing (the song). */
  silence?(): void;
  dispose(): void;
}

const SILENT: SoundEngine = { play() {}, dispose() {} };

/** Scan length in seconds: the X-ray sweep token, or the short cross-fade when motion is reduced. */
function scanDuration(): number {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 0.2;
  const token = getComputedStyle(document.documentElement).getPropertyValue('--duration-sweep').trim();
  const value = parseFloat(token);
  if (Number.isNaN(value)) return 1.2;
  return token.endsWith('ms') ? value / 1000 : value;
}

export function createSoundEngine(): SoundEngine {
  const available = typeof window === 'undefined' ? undefined : window.AudioContext;
  if (!available) return SILENT;
  const AudioCtx: typeof AudioContext = available;

  let ctx: AudioContext | null = null;
  let out: GainNode | null = null;
  let noise: AudioBuffer | null = null;
  let song: GainNode | null = null;

  function setup() {
    if (!ctx) {
      ctx = new AudioCtx();
      out = ctx.createGain();
      out.gain.value = 0.6;
      const limiter = ctx.createDynamicsCompressor();
      out.connect(limiter).connect(ctx.destination);

      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return { ctx, out: out!, noise: noise! };
  }

  function play(name: SoundName) {
    const audio = setup();
    const t = audio.ctx.currentTime + 0.01;
    switch (name) {
      case 'scan':
        return scan(audio, t, scanDuration());
      case 'stamp':
        return stamp(audio, t);
      case 'rustle':
        return rustle(audio, t);
      case 'rattle':
        return rattle(audio, t);
      case 'tick':
        return tick(audio, t);
      case 'jingleBells':
        song?.gain.cancelScheduledValues(t);
        song = jingleBells(audio, t);
        return;
    }
  }

  return {
    play,
    silence() {
      if (!ctx || !song) return;
      const now = ctx.currentTime;
      song.gain.cancelScheduledValues(now);
      song.gain.setValueAtTime(song.gain.value, now);
      song.gain.linearRampToValueAtTime(0, now + 0.3);
      song = null;
    },
    dispose() {
      void ctx?.close();
      ctx = null;
      out = null;
      noise = null;
    },
  };
}

// ---------------------------------------------------------------------------
// Recipes
// ---------------------------------------------------------------------------

interface Audio {
  ctx: AudioContext;
  out: GainNode;
  noise: AudioBuffer;
}

function gain(ctx: AudioContext, value = 0): GainNode {
  const node = ctx.createGain();
  node.gain.value = value;
  return node;
}

function osc(ctx: AudioContext, type: OscillatorType, frequency: number): OscillatorNode {
  const node = ctx.createOscillator();
  node.type = type;
  node.frequency.value = frequency;
  return node;
}

function filter(ctx: AudioContext, type: BiquadFilterType, frequency: number, q = 1): BiquadFilterNode {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  node.Q.value = q;
  return node;
}

function noiseSource({ ctx, noise }: Audio): AudioBufferSourceNode {
  const source = ctx.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  return source;
}

/** Fade in, hold, fade out. */
function envelope(param: AudioParam, t0: number, t1: number, peak: number, attack = 0.06, release = 0.12) {
  param.setValueAtTime(0, t0);
  param.linearRampToValueAtTime(peak, t0 + attack);
  param.setValueAtTime(peak, Math.max(t0 + attack, t1 - release));
  param.linearRampToValueAtTime(0, t1);
}

/** Mains hum + a rising scanner whine + faint hiss for the sweep, then a readout blip. */
function scan(audio: Audio, t: number, duration: number) {
  const { ctx, out } = audio;
  const end = t + duration;
  const short = duration < 0.5;

  const hum = gain(ctx);
  envelope(hum.gain, t, end, 0.16, short ? 0.03 : 0.08, short ? 0.05 : 0.15);
  const humFilter = filter(ctx, 'lowpass', 380);
  const humLow = osc(ctx, 'sawtooth', 58);
  const humHigh = osc(ctx, 'sine', 117);
  humLow.connect(humFilter);
  humHigh.connect(humFilter);
  humFilter.connect(hum).connect(out);

  const whine = osc(ctx, 'sine', 700);
  whine.frequency.setValueAtTime(700, t);
  whine.frequency.exponentialRampToValueAtTime(1500, end);
  const wobble = osc(ctx, 'sine', 7);
  const wobbleDepth = gain(ctx, 12);
  wobble.connect(wobbleDepth).connect(whine.frequency);
  const whineGain = gain(ctx);
  envelope(whineGain.gain, t, end, 0.035, short ? 0.03 : 0.1, short ? 0.05 : 0.12);
  whine.connect(whineGain).connect(out);

  const hiss = noiseSource(audio);
  const hissGain = gain(ctx);
  envelope(hissGain.gain, t, end, 0.02);
  hiss
    .connect(filter(ctx, 'bandpass', 3200, 0.7))
    .connect(hissGain)
    .connect(out);

  const blip = osc(ctx, 'sine', 1320);
  const blipGain = gain(ctx);
  blipGain.gain.setValueAtTime(0, end);
  blipGain.gain.linearRampToValueAtTime(0.08, end + 0.005);
  blipGain.gain.exponentialRampToValueAtTime(0.0001, end + 0.12);
  blip.connect(blipGain).connect(out);

  for (const node of [humLow, humHigh, whine, wobble, hiss]) {
    node.start(t);
    node.stop(end + 0.05);
  }
  blip.start(end);
  blip.stop(end + 0.15);
}

/** A low thump with a papery slap on top: a rubber stamp landing on a desk. */
function stamp(audio: Audio, t: number) {
  const { ctx, out } = audio;

  const thump = osc(ctx, 'sine', 160);
  thump.frequency.setValueAtTime(160, t);
  thump.frequency.exponentialRampToValueAtTime(45, t + 0.16);
  const thumpGain = gain(ctx);
  thumpGain.gain.setValueAtTime(0.0001, t);
  thumpGain.gain.exponentialRampToValueAtTime(0.9, t + 0.005);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  thump.connect(thumpGain).connect(out);
  thump.start(t);
  thump.stop(t + 0.25);

  const slap = noiseSource(audio);
  const slapGain = gain(ctx);
  slapGain.gain.setValueAtTime(0.5, t);
  slapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
  slap
    .connect(filter(ctx, 'lowpass', 1500))
    .connect(slapGain)
    .connect(out);
  slap.start(t);
  slap.stop(t + 0.08);
}

/** Crinkly wrapping paper: filtered noise in a handful of short, random bursts. */
function rustle(audio: Audio, t: number) {
  const { ctx, out } = audio;
  const source = noiseSource(audio);
  const level = gain(ctx);
  level.gain.setValueAtTime(0, t);

  const bursts = Array.from({ length: 9 }, () => t + Math.random() * 0.32).sort((a, b) => a - b);
  for (const at of bursts) {
    level.gain.setValueAtTime(0.06 + Math.random() * 0.14, at);
    level.gain.setTargetAtTime(0, at + 0.004, 0.015);
  }

  source
    .connect(filter(ctx, 'highpass', 900))
    .connect(filter(ctx, 'bandpass', 2800, 0.9))
    .connect(level)
    .connect(out);
  source.start(t);
  source.stop(t + 0.45);
}

/** Something loose inside a box: a few uneven knocks that die away, timed to the wobble. */
function rattle(audio: Audio, t: number) {
  const { ctx, out } = audio;
  const hits = [0, 0.085, 0.16, 0.25, 0.33, 0.42];
  hits.forEach((offset, i) => {
    const at = t + offset + Math.random() * 0.02;
    const level = 0.5 * (1 - i / hits.length) + Math.random() * 0.08;

    const knock = noiseSource(audio);
    const knockGain = gain(ctx);
    knockGain.gain.setValueAtTime(level, at);
    knockGain.gain.exponentialRampToValueAtTime(0.001, at + 0.045);
    knock
      .connect(filter(ctx, 'bandpass', 700 + Math.random() * 900, 2.5))
      .connect(knockGain)
      .connect(out);
    knock.start(at);
    knock.stop(at + 0.06);

    const thud = osc(ctx, 'sine', 120 + Math.random() * 40);
    const thudGain = gain(ctx);
    thudGain.gain.setValueAtTime(level * 0.6, at);
    thudGain.gain.exponentialRampToValueAtTime(0.001, at + 0.06);
    thud.connect(thudGain).connect(out);
    thud.start(at);
    thud.stop(at + 0.07);
  });
}

/** From the click on "Enter the Workshop" (the door swings for 1.5 s of it), the song plays at full volume for this long… */
const SONG_FULL = 2;
/** …and then fades out over this long. */
const SONG_FADE = 3;
const BEAT = 0.4; // 150 bpm

const NOTE = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196,
  A3: 220,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  C5: 523.25,
  D5: 587.33,
  C6: 1046.5,
} as const;
type Note = keyof typeof NOTE;

/** The chorus of "Jingle Bells" (James Lord Pierpont, 1857; public domain): [note, beats]. */
const MELODY: readonly (readonly [Note, number])[] = [
  ['E5', 1],
  ['E5', 1],
  ['E5', 2],
  ['E5', 1],
  ['E5', 1],
  ['E5', 2],
  ['E5', 1],
  ['G5', 1],
  ['C5', 1.5],
  ['D5', 0.5],
  ['E5', 4],
  ['F5', 1],
  ['F5', 1],
  ['F5', 1.5],
  ['F5', 0.5],
  ['F5', 1],
  ['E5', 1],
  ['E5', 1],
  ['E5', 0.5],
  ['E5', 0.5],
  ['E5', 1],
  ['D5', 1],
  ['D5', 1],
  ['E5', 1],
  ['D5', 2],
  ['G5', 2],
  ['E5', 1],
  ['E5', 1],
  ['E5', 2],
  ['E5', 1],
  ['E5', 1],
  ['E5', 2],
  ['E5', 1],
  ['G5', 1],
  ['C5', 1.5],
  ['D5', 0.5],
  ['E5', 4],
  ['F5', 1],
  ['F5', 1],
  ['F5', 1],
  ['F5', 1],
  ['F5', 1],
  ['E5', 1],
  ['E5', 1],
  ['E5', 0.5],
  ['E5', 0.5],
  ['G5', 1],
  ['G5', 1],
  ['F5', 1],
  ['D5', 1],
  ['C5', 4],
];

/** Oom-pah bass, one bar (4 beats) each: [root, fifth]. */
const BASS: readonly (readonly [Note, Note])[] = [
  ['C3', 'G3'],
  ['C3', 'G3'],
  ['C3', 'G3'],
  ['C3', 'G3'],
  ['F3', 'C4'],
  ['C3', 'G3'],
  ['D3', 'A3'],
  ['G3', 'D4'],
  ['C3', 'G3'],
  ['C3', 'G3'],
  ['C3', 'G3'],
  ['C3', 'G3'],
  ['F3', 'C4'],
  ['C3', 'G3'],
  ['G3', 'D4'],
  ['C3', 'G3'],
];

/** A glockenspiel note: a bright, inharmonic strike that rings away. */
function glock({ ctx }: Audio, into: AudioNode, frequency: number, at: number, length: number) {
  for (const [ratio, share, decay] of [
    [1, 1, 1.1],
    [2.76, 0.35, 0.4],
    [5.4, 0.12, 0.15],
  ] as const) {
    const partial = osc(ctx, 'sine', frequency * ratio);
    const level = gain(ctx);
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(0.22 * share, at + 0.004);
    level.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(length, 0.3) * decay + 0.05);
    partial.connect(level).connect(into);
    partial.start(at);
    partial.stop(at + Math.max(length, 0.3) * decay + 0.1);
  }
}

/** A soft, round bass note. */
function bassNote({ ctx }: Audio, into: AudioNode, frequency: number, at: number) {
  const note = osc(ctx, 'triangle', frequency);
  const level = gain(ctx);
  level.gain.setValueAtTime(0.0001, at);
  level.gain.exponentialRampToValueAtTime(0.32, at + 0.01);
  level.gain.exponentialRampToValueAtTime(0.0001, at + BEAT * 0.9);
  note.connect(level).connect(into);
  note.start(at);
  note.stop(at + BEAT);
}

const SHAKE_RATE = 48000;
const SHAKE_VARIANTS = 4;

/**
 * One shake of a strap of sleigh bells, computed sample by sample: a handful of small bells,
 * each with bright, inharmonic partials, struck a few milliseconds apart, plus the pellets' rattle.
 */
function shakeSamples(): Float32Array<ArrayBuffer> {
  const length = Math.round(SHAKE_RATE * 0.4);
  const samples = new Float32Array(length);
  const bells = 7;
  for (let b = 0; b < bells; b++) {
    const start = Math.round((Math.random() * 0.03 + (b % 2) * 0.008) * SHAKE_RATE);
    const base = 2400 + Math.random() * 2200;
    const strike = 0.5 + Math.random() * 0.5;
    for (const [ratio, share, decay] of [
      [1, 1, 0.09],
      [1.51, 0.5, 0.06],
      [2.37, 0.35, 0.04],
    ] as const) {
      // A decaying sine by rotation: cheap enough to make several shakes up front.
      const w = (2 * Math.PI * base * ratio) / SHAKE_RATE;
      const cos = Math.cos(w);
      const sin = Math.sin(w);
      const damping = Math.exp(-1 / (decay * SHAKE_RATE));
      let s = 0;
      let c = strike * share;
      const end = Math.min(length, start + Math.round(decay * 5 * SHAKE_RATE));
      for (let i = start; i < end; i++) {
        samples[i]! += s;
        const nextS = damping * (s * cos + c * sin);
        c = damping * (c * cos - s * sin);
        s = nextS;
      }
    }
    // The pellet hitting the shell: a tiny click.
    for (let i = start; i < Math.min(length, start + 40); i++) samples[i]! += strike * 0.25 * (Math.random() * 2 - 1);
  }
  let peak = 0;
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  if (peak > 0) for (let i = 0; i < length; i++) samples[i]! /= peak;
  return samples;
}

// A few different shakes, made once while the browser is idle, so the bells never sound identical twice in a row.
let shakes: Float32Array<ArrayBuffer>[] | null = null;
function prepareShakes(): Float32Array<ArrayBuffer>[] {
  shakes ??= Array.from({ length: SHAKE_VARIANTS }, shakeSamples);
  return shakes;
}
if (typeof window !== 'undefined' && !import.meta.env?.VITEST) {
  const whenIdle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 200));
  whenIdle(() => prepareShakes());
}

const shakeBuffers = new WeakMap<AudioContext, AudioBuffer[]>();
function shakeBuffersFor(ctx: AudioContext): AudioBuffer[] {
  let buffers = shakeBuffers.get(ctx);
  if (!buffers) {
    buffers = prepareShakes().map((samples) => {
      const buffer = ctx.createBuffer(1, samples.length, SHAKE_RATE);
      buffer.copyToChannel(samples, 0);
      return buffer;
    });
    shakeBuffers.set(ctx, buffers);
  }
  return buffers;
}

/** One shake of sleigh bells, in time with the song. */
function sleighBells({ ctx }: Audio, into: AudioNode, at: number, strength: number) {
  const buffers = shakeBuffersFor(ctx);
  const shake = ctx.createBufferSource();
  shake.buffer = buffers[Math.floor(Math.random() * buffers.length)]!;
  shake.playbackRate.value = 0.97 + Math.random() * 0.06;
  shake.connect(gain(ctx, strength)).connect(into);
  shake.start(at);
}

/**
 * "Jingle Bells" for entering the workshop: starts with the click, plays at full volume for
 * SONG_FULL seconds, then fades out over SONG_FADE seconds.
 */
function jingleBells(audio: Audio, t: number): GainNode {
  const { ctx, out } = audio;
  const song = gain(ctx, 1.2);
  song.connect(out);

  const fadeStart = t + SONG_FULL;
  const end = fadeStart + SONG_FADE;
  song.gain.setValueAtTime(1.2, fadeStart);
  song.gain.linearRampToValueAtTime(0.0001, end);

  let at = t;
  for (const [note, beats] of MELODY) {
    if (at >= end) break;
    glock(audio, song, NOTE[note], at, beats * BEAT);
    at += beats * BEAT;
  }

  BASS.forEach(([root, fifth], bar) => {
    const barStart = t + bar * 4 * BEAT;
    for (const [beat, note] of [
      [0, root],
      [2, fifth],
    ] as const) {
      if (barStart + beat * BEAT < end) bassNote(audio, song, NOTE[note], barStart + beat * BEAT);
    }
  });

  // Sleigh bells in time: a shake on every eighth note, firmer on the beat, firmest on beats 2 and 4.
  for (let eighth = 0; t + (eighth * BEAT) / 2 < end; eighth++) {
    const onBeat = eighth % 2 === 0;
    const backbeat = onBeat && (eighth / 2) % 2 === 1;
    const strength = backbeat ? 0.2 : onBeat ? 0.14 : 0.08;
    sleighBells(audio, song, t + (eighth * BEAT) / 2 + (Math.random() - 0.5) * 0.008, strength);
  }

  return song;
}

/** A tiny switch click, to confirm sound is on. */
function tick({ ctx, out }: Audio, t: number) {
  const click = osc(ctx, 'square', 2200);
  const level = gain(ctx);
  level.gain.setValueAtTime(0.06, t);
  level.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
  click.connect(level).connect(out);
  click.start(t);
  click.stop(t + 0.04);
}
