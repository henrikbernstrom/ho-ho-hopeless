import { vi } from 'vitest';

/**
 * A stand-in for HTMLAudioElement (jsdom cannot play media). `FakeAudio.allowPlay` mimics the
 * browser's autoplay rule: while false, play() is refused as it is before any user interaction.
 */
export class FakeAudio extends EventTarget {
  static allowPlay = true;
  static created: FakeAudio[] = [];
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  paused = true;
  play = vi.fn(() => {
    if (!FakeAudio.allowPlay) return Promise.reject(new DOMException('Not allowed', 'NotAllowedError'));
    this.paused = false;
    this.dispatchEvent(new Event('playing'));
    return Promise.resolve();
  });
  pause = vi.fn(() => {
    this.paused = true;
  });
  constructor(public src: string) {
    super();
    FakeAudio.created.push(this);
  }
  /** Plays to the end. */
  end(): void {
    this.paused = true;
    this.onended?.();
  }
  static reset(): void {
    FakeAudio.allowPlay = true;
    FakeAudio.created = [];
  }
}
