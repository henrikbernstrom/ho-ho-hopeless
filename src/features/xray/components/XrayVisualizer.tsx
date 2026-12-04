import type { AnimationEvent } from 'react';
import type { PackageShape, WrappingVariant } from '../../catalog';
import { getItemXray } from '../items/itemRegistry';
import { getShapeArt } from '../shapes/shapeRegistry';
import { ScannerBeam } from './ScannerBeam';
import '../wrapping/wrappingVariants.css';
import styles from './XrayVisualizer.module.css';

export type ScanState = 'wrapped' | 'scanning' | 'revealed';

export interface XrayVisualizerProps {
  /** Picks the package's own X-ray drawing when it has one (xray/items); otherwise the shape's generic one is shown. */
  packageId?: string;
  shape: PackageShape;
  wrappingVariant: WrappingVariant;
  xrayLabel: string;
  scanState: ScanState;
  /** Change this to restart the sweep (replay). */
  scanRun: number;
  /** Fired once when the sweep (or the reduced-motion fade) has finished. */
  onScanEnd: () => void;
  /** Increment to shake the wrapped package once. 0 = never shaken. */
  shakeRun?: number;
}

export function XrayVisualizer({
  packageId,
  shape,
  wrappingVariant,
  xrayLabel,
  scanState,
  scanRun,
  onScanEnd,
  shakeRun = 0,
}: XrayVisualizerProps) {
  const { Wrapped, Xray: ShapeXray } = getShapeArt(shape);
  const Xray = getItemXray(packageId) ?? ShapeXray;

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    // Ignore animations bubbling up from children.
    if (event.target === event.currentTarget && scanState === 'scanning') onScanEnd();
  };

  return (
    <div
      className={styles.stage}
      data-scan-state={scanState}
      data-variant={wrappingVariant}
      role="img"
      aria-label={scanState === 'revealed' ? `X-ray scan. ${xrayLabel}` : 'A wrapped, unclaimed package.'}
    >
      <div className={styles.wrapped}>
        {/* Re-keyed on every shake so the wobble animation restarts. */}
        <div key={shakeRun} className={shakeRun > 0 ? styles.shaking : styles.still} data-testid="wrapped-layer">
          <Wrapped />
        </div>
      </div>
      <div key={`xray-${scanRun}`} className={styles.xray} data-testid="xray-layer" onAnimationEnd={handleAnimationEnd}>
        <Xray />
        <p className={styles.readout}>{xrayLabel}</p>
      </div>
      {scanState === 'scanning' && <ScannerBeam key={`beam-${scanRun}`} />}
    </div>
  );
}
