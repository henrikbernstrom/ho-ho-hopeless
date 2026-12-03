import type { RattleReport } from '../model/rattleReports';
import styles from './RattleSlip.module.css';

/** A clerk's note pinned to the corner of the stage after a shake. */
export function RattleSlip({ report }: { report: RattleReport }) {
  return (
    <aside key={report.number} className={styles.slip} aria-label={`Rattle report number ${report.number}`}>
      <p className={styles.heading}>Rattle report #{String(report.number).padStart(2, '0')}</p>
      <p className={styles.text}>{report.text}</p>
    </aside>
  );
}
