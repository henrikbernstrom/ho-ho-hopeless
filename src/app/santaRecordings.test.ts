import { describe, expect, it } from 'vitest';
import { packages } from '../features/catalog';
import { PREMISE } from '../features/landing';
import { HO_HO, recordingFor } from '../features/sound';

// Santa's recordings are made with `npm run voices`; this fails when a text changed without re-recording.
describe("Santa's recordings", () => {
  it('cover the greeting, the landing story and every rhyme', () => {
    const missing = [
      ['the greeting', HO_HO],
      ['the landing story', PREMISE],
      ...packages.map((pkg) => [pkg.id, pkg.rhyme]),
    ].filter(([, text]) => !recordingFor(text!));
    expect(
      missing.map(([name]) => name),
      'run `npm run voices`',
    ).toEqual([]);
  });
});
