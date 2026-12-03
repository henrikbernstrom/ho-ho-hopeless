import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createSoundEngine, type SoundEngine, type SoundName } from '../engine/soundEngine';

export interface SoundApi {
  enabled: boolean;
  toggle: () => void;
  /** Plays a sound if sound is switched on; otherwise does nothing. */
  play: (name: SoundName) => void;
}

// Without a provider (e.g. in component tests) everything is silent.
const SoundContext = createContext<SoundApi>({ enabled: false, toggle() {}, play() {} });

interface SoundProviderProps {
  children: ReactNode;
  /** Injected in tests. */
  createEngine?: () => SoundEngine;
  /** Sound is off by default and not remembered between visits (SPEC §1). */
  defaultEnabled?: boolean;
}

export function SoundProvider({ children, createEngine = createSoundEngine, defaultEnabled = false }: SoundProviderProps) {
  const [enabled, setEnabled] = useState(defaultEnabled);
  const enabledRef = useRef(defaultEnabled);
  const engineRef = useRef<SoundEngine | null>(null);

  // Created lazily, so no AudioContext exists until sound is first used (after a user gesture).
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
  }, [engine]);

  const play = useCallback(
    (name: SoundName) => {
      if (enabledRef.current) engine().play(name);
    },
    [engine],
  );

  const value = useMemo(() => ({ enabled, toggle, play }), [enabled, toggle, play]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundApi {
  return useContext(SoundContext);
}
