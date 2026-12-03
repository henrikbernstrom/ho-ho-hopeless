import type { UnclaimedPackage } from '../../catalog';
import { Stamp } from '../../../shared';
import styles from './MetadataStrip.module.css';

type Props = Pick<UnclaimedPackage, 'status' | 'lotNumber' | 'utilityScore'>;

export function MetadataStrip({ status, lotNumber, utilityScore }: Props) {
  return (
    <dl className={styles.strip}>
      <div className={styles.cell}>
        <dt>Status</dt>
        <dd>
          <Stamp>{status}</Stamp>
        </dd>
      </div>
      <div className={styles.cell}>
        <dt>Lot</dt>
        <dd>{lotNumber.replace(/^LOT\s*/, '')}</dd>
      </div>
      <div className={styles.cell}>
        <dt>Utility</dt>
        <dd>{utilityScore}</dd>
      </div>
    </dl>
  );
}
