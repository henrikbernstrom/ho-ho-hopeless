import type { AnimationEvent } from 'react';
import type { PackageShape, WrappingVariant } from '../../catalog';
import { getShapeArt } from '../shapes/shapeRegistry';
import { ScannerBeam } from './ScannerBeam';
import '../wrapping/wrappingVariants.css';
import styles from './XrayVisualizer.module.css';

export type ScanState = 'wrapped' | 'scanning' | 'revealed';

export interface XrayVisualizerProps {
  shape: PackageShape;
  wrappingVariant: WrappingVariant;
  xrayLabel: string;
  scanState: ScanState;
  /** Change this to restart the sweep (replay). */
  scanRun: number;
  /** Fired once when the sweep (or the reduced-motion fade) has finished. */
  onScanEnd: () => void;
}

export function XrayVisualizer({ shape, wrappingVariant, xrayLabel, scanState, scanRun, onScanEnd }: XrayVisualizerProps) {
  const { Wrapped, Xray } = getShapeArt(shape);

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
        <Wrapped />
      </div>
      <div key={`xray-${scanRun}`} className={styles.xray} data-testid="xray-layer" onAnimationEnd={handleAnimationEnd}>
        <Xray />
        <p className={styles.readout}>{xrayLabel}</p>
      </div>
      {scanState === 'scanning' && <ScannerBeam key={`beam-${scanRun}`} />}
    </div>
  );
}
