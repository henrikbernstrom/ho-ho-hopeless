import { describe, expect, it } from 'vitest';
import { ASLEEP_REPORT, rattleReport } from './rattleReports';

describe('rattleReport', () => {
  it('reports the package rattle first, then escalates, then plays dead', () => {
    const reports = [1, 2, 3, 4, 5, 6, 7].map((n) => rattleReport('A dull clonk.', n));

    expect(reports[0]).toEqual({ number: 1, text: 'A dull clonk.', moves: true });
    expect(new Set(reports.slice(1, 5).map((r) => r.text)).size).toBe(4);
    expect(reports.slice(0, 5).every((r) => r.moves)).toBe(true);
    expect(reports[5]).toEqual({ number: 6, text: ASLEEP_REPORT, moves: false });
    expect(reports[6]).toEqual({ number: 7, text: ASLEEP_REPORT, moves: false });
  });
});
