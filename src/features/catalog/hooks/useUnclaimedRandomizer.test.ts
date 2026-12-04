import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import seed from '../data/packages.json';
import type { UnclaimedPackage } from '../model/package';
import { pickInOrder, pickNextPackage } from './pickNextPackage';
import { useUnclaimedRandomizer } from './useUnclaimedRandomizer';

const packages = seed as UnclaimedPackage[];

/** Small deterministic PRNG (mulberry32). */
function seeded(seedValue: number) {
  let a = seedValue;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('pickNextPackage', () => {
  it('shows every package once per round and never repeats back-to-back', () => {
    for (let s = 1; s <= 50; s++) {
      const random = seeded(s);
      let selection = pickNextPackage(packages, new Set(), null, random);
      const shown = [selection.current.id];

      for (let i = 1; i < packages.length * 10; i++) {
        selection = pickNextPackage(packages, selection.seenIds, selection.current.id, random);
        shown.push(selection.current.id);
      }

      for (let round = 0; round < 10; round++) {
        const ids = shown.slice(round * packages.length, (round + 1) * packages.length);
        expect(new Set(ids).size).toBe(packages.length);
      }
      shown.slice(1).forEach((id, i) => expect(id).not.toBe(shown[i]));
    }
  });

  it('copes with random() returning the edges of [0, 1)', () => {
    expect(pickNextPackage(packages, new Set(), null, () => 0).current).toBe(packages[0]);
    expect(pickNextPackage(packages, new Set(), null, () => 0.999999).current).toBe(packages.at(-1));
  });

  it('allows a repeat when the catalog has a single package', () => {
    const only = packages.slice(0, 1);
    const first = pickNextPackage(only, new Set(), null, Math.random);
    const second = pickNextPackage(only, first.seenIds, first.current.id, Math.random);
    expect(second.current.id).toBe(first.current.id);
  });

  it('rejects an empty catalog', () => {
    expect(() => pickNextPackage([], new Set(), null, Math.random)).toThrow();
  });
});

describe('useUnclaimedRandomizer', () => {
  it('moves through all packages without an immediate repeat', () => {
    const random = seeded(42);
    const { result } = renderHook(() => useUnclaimedRandomizer(packages, random));

    const shown = [result.current.current.id];
    expect(result.current.total).toBe(packages.length);
    expect(result.current.seenCount).toBe(1);

    for (let i = 1; i < packages.length * 3; i++) {
      act(() => result.current.next());
      shown.push(result.current.current.id);
    }

    expect(new Set(shown.slice(0, packages.length)).size).toBe(packages.length);
    shown.slice(1).forEach((id, i) => expect(id).not.toBe(shown[i]));
    expect(result.current.seenCount).toBeGreaterThanOrEqual(1);
    expect(result.current.seenCount).toBeLessThanOrEqual(packages.length);
  });
});

describe('pickInOrder (demo mode)', () => {
  it('goes through the catalog top to bottom and starts again after the last', () => {
    let selection = pickInOrder(packages, new Set(), null);
    const shown = [selection.current.id];
    for (let i = 1; i < packages.length * 2; i++) {
      selection = pickInOrder(packages, selection.seenIds, selection.current.id);
      shown.push(selection.current.id);
    }
    const ids = packages.map((pkg) => pkg.id);
    expect(shown).toEqual([...ids, ...ids]);
  });

  it('rejects an empty catalog', () => {
    expect(() => pickInOrder([], new Set(), null)).toThrow();
  });
});

describe('useUnclaimedRandomizer in demo mode', () => {
  it('starts at the first package and steps through in order', () => {
    const { result } = renderHook(() => useUnclaimedRandomizer(packages, Math.random, true));
    expect(result.current.current).toBe(packages[0]);
    act(() => result.current.next());
    expect(result.current.current).toBe(packages[1]);
  });

  it('starts again from the first package when demo mode is switched on', () => {
    const { result, rerender } = renderHook(
      ({ inOrder }) => useUnclaimedRandomizer(packages, () => 0.999999, inOrder),
      {
        initialProps: { inOrder: false },
      },
    );
    expect(result.current.current).toBe(packages.at(-1));
    rerender({ inOrder: true });
    expect(result.current.current).toBe(packages[0]);
  });
});
