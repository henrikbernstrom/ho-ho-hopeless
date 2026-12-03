import { useCallback, useState } from 'react';
import type { UnclaimedPackage } from '../model/package';
import { pickNextPackage, type RandomSource } from './pickNextPackage';

export interface UnclaimedRandomizer {
  current: UnclaimedPackage;
  /** Move to another package, following the session's non-repeating rules. */
  next: () => void;
  /** Packages seen in the current round (resets when every package has been shown). */
  seenCount: number;
  total: number;
}

/**
 * Session-only, non-repeating random selection of unclaimed packages.
 * `random` is injectable so tests are deterministic; keep it referentially stable.
 */
export function useUnclaimedRandomizer(
  packages: readonly UnclaimedPackage[],
  random: RandomSource = Math.random,
): UnclaimedRandomizer {
  const [selection, setSelection] = useState(() => pickNextPackage(packages, new Set(), null, random));

  const next = useCallback(() => {
    setSelection((prev) => pickNextPackage(packages, prev.seenIds, prev.current.id, random));
  }, [packages, random]);

  return { current: selection.current, next, seenCount: selection.seenIds.size, total: packages.length };
}
