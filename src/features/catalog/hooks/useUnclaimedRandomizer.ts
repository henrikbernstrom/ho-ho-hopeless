import { useCallback, useState } from 'react';
import type { UnclaimedPackage } from '../model/package';
import { pickInOrder, pickNextPackage, type RandomSource } from './pickNextPackage';

export interface UnclaimedRandomizer {
  current: UnclaimedPackage;
  /** Move to another package, following the session's non-repeating rules (or catalog order in demo mode). */
  next: () => void;
  /** Packages seen in the current round (resets when every package has been shown). */
  seenCount: number;
  total: number;
}

/**
 * Session-only, non-repeating random selection of unclaimed packages.
 * With `inOrder` (demo mode) it goes through the catalog top to bottom instead; switching
 * either way starts afresh (the first package in demo mode, a random one otherwise).
 * `random` is injectable so tests are deterministic; keep it referentially stable.
 */
export function useUnclaimedRandomizer(
  packages: readonly UnclaimedPackage[],
  random: RandomSource = Math.random,
  inOrder = false,
): UnclaimedRandomizer {
  const start = () =>
    inOrder ? pickInOrder(packages, new Set(), null) : pickNextPackage(packages, new Set(), null, random);
  const [selection, setSelection] = useState(start);

  const [mode, setMode] = useState(inOrder);
  if (mode !== inOrder) {
    setMode(inOrder);
    setSelection(start());
  }

  const next = useCallback(() => {
    setSelection((prev) =>
      inOrder
        ? pickInOrder(packages, prev.seenIds, prev.current.id)
        : pickNextPackage(packages, prev.seenIds, prev.current.id, random),
    );
  }, [packages, random, inOrder]);

  return { current: selection.current, next, seenCount: selection.seenIds.size, total: packages.length };
}
