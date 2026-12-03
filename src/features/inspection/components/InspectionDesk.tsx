import { useEffect } from 'react';
import type { UnclaimedPackage } from '../../catalog';
import { XrayVisualizer, type ScanState } from '../../xray';
import { Button } from '../../../shared';
import { useInspectionPhase, type InspectionPhase } from '../hooks/useInspectionPhase';
import { MetadataStrip } from './MetadataStrip';
import { RevealCard } from './RevealCard';
import { RhymeTag } from './RhymeTag';
import styles from './InspectionDesk.module.css';

interface InspectionDeskProps {
  pkg: UnclaimedPackage;
  onNext: () => void;
  /** Lets the app shell disable its own controls while a scan is running. */
  onScanningChange?: (scanning: boolean) => void;
}

const SCAN_STATE: Record<InspectionPhase, ScanState> = {
  guessing: 'wrapped',
  scanning: 'scanning',
  revealed: 'revealed',
};

export function InspectionDesk({ pkg, onNext, onScanningChange }: InspectionDeskProps) {
  const { phase, hasRevealed, scanRun, reveal, scanEnd, replay } = useInspectionPhase(pkg.id);
  const scanning = phase === 'scanning';

  useEffect(() => {
    onScanningChange?.(scanning);
  }, [scanning, onScanningChange]);

  // One primary button whose job changes, so keyboard focus stays put across phases.
  const primary =
    phase === 'revealed'
      ? { label: 'Next Unclaimed Package', onClick: onNext }
      : { label: scanning ? 'Scanning…' : 'Reveal Contents', onClick: reveal };

  return (
    <div className={styles.desk}>
      <MetadataStrip status={pkg.status} lotNumber={pkg.lotNumber} utilityScore={pkg.utilityScore} />

      <div className={styles.columns}>
        <div className={styles.stageColumn}>
          <XrayVisualizer
            shape={pkg.shape}
            wrappingVariant={pkg.wrappingVariant}
            xrayLabel={pkg.xrayLabel}
            scanState={SCAN_STATE[phase]}
            scanRun={scanRun}
            onScanEnd={scanEnd}
          />
        </div>

        <div className={styles.textColumn}>
          {/* The tag hugs its rhyme; the prompt is centred under the tag, not the column. */}
          <div className={styles.tagGroup}>
            <RhymeTag rhyme={pkg.rhyme} />
            {!hasRevealed && <p className={styles.prompt}>Form a guess in your head.</p>}
          </div>

          {hasRevealed && (
            <RevealCard title={pkg.title} description={pkg.description} workshopNote={pkg.workshopNote} />
          )}

        </div>

        <div className={styles.actions}>
          <Button onClick={primary.onClick} inactive={scanning}>
            {primary.label}
          </Button>
          {hasRevealed && (
            <Button variant="secondary" onClick={replay} inactive={scanning}>
              Replay Scan
            </Button>
          )}
        </div>
      </div>

      <p className="visually-hidden" aria-live="polite">
        {scanning ? 'Scanning package.' : phase === 'revealed' ? `Contents revealed: ${pkg.title}.` : ''}
      </p>
    </div>
  );
}
