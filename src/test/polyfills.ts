// Loaded before anything imports react-dom (see setupFiles order in vite.config.ts).

// jsdom has no AnimationEvent; without it React listens for a vendor-prefixed name and
// onAnimationEnd never fires in tests.
if (typeof window !== 'undefined' && !('AnimationEvent' in window)) {
  class AnimationEventPolyfill extends Event {
    readonly animationName: string;
    readonly elapsedTime: number;
    readonly pseudoElement: string;
    constructor(type: string, init: AnimationEventInit = {}) {
      super(type, init);
      this.animationName = init.animationName ?? '';
      this.elapsedTime = init.elapsedTime ?? 0;
      this.pseudoElement = init.pseudoElement ?? '';
    }
  }
  Object.defineProperty(window, 'AnimationEvent', { value: AnimationEventPolyfill, configurable: true });
}

export {};
