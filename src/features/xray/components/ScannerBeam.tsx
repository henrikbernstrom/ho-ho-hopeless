import styles from './ScannerBeam.module.css';

/** The glowing scan line. Uses the same duration/easing tokens as the X-ray clip, so it rides the reveal edge. */
export function ScannerBeam() {
  return <div className={styles.beam} aria-hidden="true" />;
}
