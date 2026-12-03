/**
 * Synthesised workshop sounds (Web Audio API): no audio files, so the site stays small and offline.
 * The AudioContext is only created on first use, which happens after the user switches sound on,
 * so browsers' autoplay rules are satisfied.
 */

export type SoundName = 'scan' | 'stamp' | 'rustle' | 'rattle' | 'tick';

export interface SoundEngine {
  play(name: SoundName): void;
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
    }
  }

  return {
    play,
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
  hiss.connect(filter(ctx, 'bandpass', 3200, 0.7)).connect(hissGain).connect(out);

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
  slap.connect(filter(ctx, 'lowpass', 1500)).connect(slapGain).connect(out);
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

  source.connect(filter(ctx, 'highpass', 900)).connect(filter(ctx, 'bandpass', 2800, 0.9)).connect(level).connect(out);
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
    knock.connect(filter(ctx, 'bandpass', 700 + Math.random() * 900, 2.5)).connect(knockGain).connect(out);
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
