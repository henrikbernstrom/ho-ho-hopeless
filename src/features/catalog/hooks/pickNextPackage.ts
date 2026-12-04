import type { UnclaimedPackage } from '../model/package';

export type RandomSource = () => number;

export interface Selection {
  current: UnclaimedPackage;
  seenIds: ReadonlySet<string>;
}

/**
 * Picks the next package (SPEC §5, Randomization Rules):
 * - always from packages not yet seen this session;
 * - once all are seen, start a new round, but never repeat `previousId` immediately
 *   (unless the catalog only has one package).
 */
export function pickNextPackage(
  packages: readonly UnclaimedPackage[],
  seenIds: ReadonlySet<string>,
  previousId: string | null,
  random: RandomSource,
): Selection {
  if (packages.length === 0) throw new Error('Cannot pick from an empty catalog.');

  let seen = seenIds;
  let candidates = packages.filter((pkg) => !seen.has(pkg.id));

  if (candidates.length === 0) {
    seen = new Set();
    candidates = packages.length > 1 ? packages.filter((pkg) => pkg.id !== previousId) : [...packages];
  }

  const index = Math.min(Math.floor(random() * candidates.length), candidates.length - 1);
  const current = candidates[index]!;

  return { current, seenIds: new Set(seen).add(current.id) };
}

/**
 * Demo mode: the package after `previousId` in catalog order (top to bottom in packages.json),
 * starting with the first and going back to it after the last.
 */
export function pickInOrder(
  packages: readonly UnclaimedPackage[],
  seenIds: ReadonlySet<string>,
  previousId: string | null,
): Selection {
  if (packages.length === 0) throw new Error('Cannot pick from an empty catalog.');

  const index = previousId === null ? 0 : (packages.findIndex((pkg) => pkg.id === previousId) + 1) % packages.length;
  const current = packages[index]!;
  const seen = index === 0 ? new Set<string>() : new Set(seenIds);

  return { current, seenIds: seen.add(current.id) };
}
