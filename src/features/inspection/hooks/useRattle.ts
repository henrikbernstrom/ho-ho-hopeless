import { useCallback, useEffect, useState } from 'react';
import { rattleReport, type RattleReport } from '../model/rattleReports';

/** How long a rattle report stays on the stage. */
const REPORT_VISIBLE_MS = 4500;

export interface Rattle {
  /** The latest report while it is on show, otherwise null. */
  report: RattleReport | null;
  /** Increments only on shakes that actually move the package. */
  shakeRun: number;
  /** Shake the package; returns the new report so callers can react (e.g. play a sound). */
  rattle: () => RattleReport;
  dismiss: () => void;
}

/** Shake counter and report slip for one package; resets whenever `packageId` changes. */
export function useRattle(packageId: string, packageRattle: string): Rattle {
  const [count, setCount] = useState(0);
  const [shakeRun, setShakeRun] = useState(0);
  const [visible, setVisible] = useState(false);

  const [currentId, setCurrentId] = useState(packageId);
  if (currentId !== packageId) {
    setCurrentId(packageId);
    setCount(0);
    setShakeRun(0);
    setVisible(false);
  }

  // Each new report restarts the timer.
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), REPORT_VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [visible, count]);

  const rattle = useCallback(() => {
    const report = rattleReport(packageRattle, count + 1);
    setCount(report.number);
    if (report.moves) setShakeRun((run) => run + 1);
    setVisible(true);
    return report;
  }, [count, packageRattle]);

  const dismiss = useCallback(() => setVisible(false), []);

  return { report: visible && count > 0 ? rattleReport(packageRattle, count) : null, shakeRun, rattle, dismiss };
}
