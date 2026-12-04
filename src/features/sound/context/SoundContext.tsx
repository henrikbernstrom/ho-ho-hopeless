import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createSoundEngine, type SoundEngine, type SoundName } from '../engine/soundEngine';
import { stopReading } from '../speech/santaVoice';

export interface SoundApi {
  enabled: boolean;
  /** The on/off state right now, even mid-event before React re-renders. */
  isEnabled: () => boolean;
  toggle: () => void;
  /** Plays a sound if sound is switched on; otherwise does nothing. */
  play: (name: SoundName) => void;
}

// Without a provider (e.g. in component tests) everything is silent.
const SoundContext = createContext<SoundApi>({ enabled: false, isEnabled: () => false, toggle() {}, play() {} });

interface SoundProviderProps {
  children: ReactNode;
  /** Injected in tests. */
  createEngine?: () => SoundEngine;
  /** Sound is on by default and the choice is not remembered between visits (SPEC §1). */
  defaultEnabled?: boolean;
}

export function SoundProvider({
  children,
  createEngine = createSoundEngine,
  defaultEnabled = true,
}: SoundProviderProps) {
  const [enabled, setEnabled] = useState(defaultEnabled);
  const enabledRef = useRef(defaultEnabled);
  const engineRef = useRef<SoundEngine | null>(null);

  // Created lazily on the first play, which always follows a click, so browsers' autoplay rules are met.
  const engine = useCallback(() => (engineRef.current ??= createEngine()), [createEngine]);

  useEffect(
    () => () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    [],
  );

  const toggle = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    if (next) engine().play('tick');
    else {
      engineRef.current?.silence?.();
      stopReading(); // Santa too
    }
  }, [engine]);

  const play = useCallback(
    (name: SoundName) => {
      if (enabledRef.current) engine().play(name);
    },
    [engine],
  );

  const isEnabled = useCallback(() => enabledRef.current, []);
  const value = useMemo(() => ({ enabled, isEnabled, toggle, play }), [enabled, isEnabled, toggle, play]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundApi {
  return useContext(SoundContext);
}
