import { PackageArt } from '../../xray';
import styles from './ScanTeaser.module.css';

/** A package caught mid-scan. The X-ray half shows only a question mark, so no real package is spoiled. */
export function ScanTeaser() {
  return (
    <div className={styles.teaser} aria-hidden="true">
      <PackageArt shape="box-square" wrappingVariant={3} view="wrapped" />
      <div className={styles.xray}>
        <svg viewBox="0 0 400 300">
          <defs>
            <pattern id="teaser-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0 H0 V20" fill="none" stroke="#17323a" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill="url(#teaser-grid)" />
          <rect x="100" y="118" width="200" height="148" className={styles.outline} />
          <text x="250" y="222" className={styles.question}>?</text>
          <text x="214" y="100" className={styles.label}>CONTENTS: PENDING</text>
        </svg>
      </div>
      <div className={styles.beam} />
    </div>
  );
}
