import { useCallback, useEffect } from 'react';
import type { UnclaimedPackage } from '../../catalog';
import { useSound } from '../../sound';
import { XrayVisualizer, type ScanState } from '../../xray';
import { Button } from '../../../shared';
import { useInspectionPhase, type InspectionPhase } from '../hooks/useInspectionPhase';
import { useRattle } from '../hooks/useRattle';
import { MetadataStrip } from './MetadataStrip';
import { RattleSlip } from './RattleSlip';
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
  const { play } = useSound();
  const { report, shakeRun, rattle, dismiss } = useRattle(pkg.id, pkg.rattle);
  const canRattle = phase === 'guessing';

  const rattlePackage = useCallback(() => {
    if (!canRattle) return;
    // A package that is pretending to be asleep makes no sound.
    if (rattle().moves) play('rattle');
  }, [canRattle, rattle, play]);

  const startScan = useCallback(() => {
    dismiss();
    play('scan');
    reveal();
  }, [dismiss, play, reveal]);

  const replayScan = useCallback(() => {
    play('scan');
    replay();
  }, [play, replay]);

  // The stamp lands only the first time the contents are revealed, not on replays.
  const finishScan = useCallback(() => {
    if (!hasRevealed) play('stamp');
    scanEnd();
  }, [hasRevealed, play, scanEnd]);

  useEffect(() => {
    onScanningChange?.(scanning);
  }, [scanning, onScanningChange]);

  // One primary button whose job changes, so keyboard focus stays put across phases.
  const primary =
    phase === 'revealed'
      ? { label: 'Next Unclaimed Package', onClick: onNext }
      : { label: scanning ? 'Scanning…' : 'Reveal Contents', onClick: startScan };

  return (
    <div className={styles.desk}>
      <MetadataStrip status={pkg.status} lotNumber={pkg.lotNumber} utilityScore={pkg.utilityScore} />

      <div className={styles.columns}>
        {/* Clicking the wrapped package rattles it (the Rattle button below is the keyboard route). */}
        <div className={`${styles.stageColumn} ${canRattle ? styles.rattleable : ''}`} onClick={rattlePackage}>
          <XrayVisualizer
            packageId={pkg.id}
            shape={pkg.shape}
            wrappingVariant={pkg.wrappingVariant}
            xrayLabel={pkg.xrayLabel}
            scanState={SCAN_STATE[phase]}
            scanRun={scanRun}
            onScanEnd={finishScan}
            shakeRun={shakeRun}
          />
          {report && <RattleSlip report={report} />}
        </div>

        <div className={styles.textColumn}>
          {/* The tag hugs its rhyme; the prompt is centred under the tag, not the column. */}
          <div className={styles.tagGroup}>
            <RhymeTag rhyme={pkg.rhyme} readAloud />
            {!hasRevealed && (
              <div className={styles.prompt}>
                <p className={`${styles.promptKicker} mono`}>Your job, inspector</p>
                <p className={styles.promptMain}>Read the rhyme. Guess what's inside.</p>
              </div>
            )}
          </div>

          {hasRevealed && (
            <RevealCard title={pkg.title} description={pkg.description} workshopNote={pkg.workshopNote} />
          )}

        </div>

        <div className={styles.actions}>
          <Button onClick={primary.onClick} inactive={scanning}>
            {primary.label}
          </Button>
          {!hasRevealed && (
            <Button variant="secondary" onClick={rattlePackage} inactive={scanning}>
              Rattle Package
            </Button>
          )}
          {hasRevealed && (
            <Button variant="secondary" onClick={replayScan} inactive={scanning}>
              Replay Scan
            </Button>
          )}
        </div>
      </div>

      <p className="visually-hidden" aria-live="polite">
        {scanning
          ? 'Scanning package.'
          : phase === 'revealed'
            ? `Contents revealed: ${pkg.title}.`
            : report
              ? `Rattle report: ${report.text}`
              : ''}
      </p>
    </div>
  );
}
