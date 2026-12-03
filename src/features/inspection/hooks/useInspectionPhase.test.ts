import { describe, expect, it } from 'vitest';
import { initialInspectionState, inspectionReducer, type InspectionAction, type InspectionState } from './useInspectionPhase';

const run = (...actions: InspectionAction['type'][]): InspectionState =>
  actions.reduce((state, type) => inspectionReducer(state, { type } as InspectionAction), initialInspectionState);

describe('inspectionReducer', () => {
  it('goes guessing → scanning → revealed', () => {
    expect(run('reveal').phase).toBe('scanning');
    expect(run('reveal', 'scanEnd')).toEqual({ phase: 'revealed', hasRevealed: true, scanRun: 0 });
  });

  it('replays from revealed and keeps the contents revealed', () => {
    expect(run('reveal', 'scanEnd', 'replay')).toEqual({ phase: 'scanning', hasRevealed: true, scanRun: 1 });
    expect(run('reveal', 'scanEnd', 'replay', 'scanEnd').phase).toBe('revealed');
  });

  it('ignores transitions that are not allowed from the current phase', () => {
    expect(run('scanEnd')).toEqual(initialInspectionState);
    expect(run('replay')).toEqual(initialInspectionState);
    expect(run('reveal', 'reveal', 'replay').phase).toBe('scanning');
  });

  it('resets to guessing', () => {
    expect(run('reveal', 'scanEnd', 'reset')).toEqual(initialInspectionState);
  });
});
