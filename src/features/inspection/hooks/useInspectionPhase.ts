import { useCallback, useReducer, useState } from 'react';

export type InspectionPhase = 'guessing' | 'scanning' | 'revealed';

export interface InspectionState {
  phase: InspectionPhase;
  /** True once the contents have been revealed for the current package (stays true during a replay). */
  hasRevealed: boolean;
  /** Increments on every replay so the sweep restarts. */
  scanRun: number;
}

export type InspectionAction = { type: 'reveal' } | { type: 'scanEnd' } | { type: 'replay' } | { type: 'reset' };

export const initialInspectionState: InspectionState = { phase: 'guessing', hasRevealed: false, scanRun: 0 };

/** guessing → scanning → revealed, and revealed → scanning on replay (SPEC §5). Invalid transitions are ignored. */
export function inspectionReducer(state: InspectionState, action: InspectionAction): InspectionState {
  switch (action.type) {
    case 'reveal':
      return state.phase === 'guessing' ? { ...state, phase: 'scanning' } : state;
    case 'scanEnd':
      return state.phase === 'scanning' ? { ...state, phase: 'revealed', hasRevealed: true } : state;
    case 'replay':
      return state.phase === 'revealed' ? { ...state, phase: 'scanning', scanRun: state.scanRun + 1 } : state;
    case 'reset':
      return initialInspectionState;
  }
}

/** Phase state for one package; resets to `guessing` whenever `packageId` changes. */
export function useInspectionPhase(packageId: string) {
  const [state, dispatch] = useReducer(inspectionReducer, initialInspectionState);

  // Reset during render when the package changes (avoids an extra effect pass and a flash of stale state).
  const [currentId, setCurrentId] = useState(packageId);
  if (currentId !== packageId) {
    setCurrentId(packageId);
    dispatch({ type: 'reset' });
  }

  return {
    ...state,
    reveal: useCallback(() => dispatch({ type: 'reveal' }), []),
    scanEnd: useCallback(() => dispatch({ type: 'scanEnd' }), []),
    replay: useCallback(() => dispatch({ type: 'replay' }), []),
  };
}
