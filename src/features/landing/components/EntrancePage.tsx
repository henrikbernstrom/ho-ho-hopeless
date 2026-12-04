import { useId, useState, type ReactNode } from 'react';
import { Button } from '../../../shared';
import { WoodenDoor } from './WoodenDoor';
import styles from './EntrancePage.module.css';

interface EntrancePageProps {
  /** Called once the door has swung open. */
  onEnter: () => void;
  /** Called when the door starts to open (for the sound). */
  onKnock?: () => void;
  /** Extra header controls, such as the sound toggle. */
  controls?: ReactNode;
}

/** The landing page: the department's front door, the premise and the way in. */
export function EntrancePage({ onEnter, onKnock, controls }: EntrancePageProps) {
  const headingId = useId();
  const [opening, setOpening] = useState(false);

  const open = () => {
    if (opening) return;
    onKnock?.();
    setOpening(true);
  };

  return (
    <section className={styles.entrance} aria-labelledby={headingId}>
      {controls && <div className={styles.controls}>{controls}</div>}

      <div className={styles.doorway} data-opening={opening || undefined}>
        <div className={styles.light} aria-hidden="true" />
        <div className={styles.leaf} onClick={open} onAnimationEnd={onEnter}>
          <WoodenDoor />
        </div>
        <div className={styles.step} aria-hidden="true" />
      </div>

      <div className={styles.text}>
        <p className={`${styles.department} mono`}>North Pole · Dept. of Unclaimed Goods</p>
        <h1 id={headingId} className={styles.title}>
          Ho Ho Hopeless
        </h1>
        <p className={styles.premise}>
          At the far end of the North Pole is a door nobody knocks on. Behind it lies a forgotten workshop, full of gifts that
          were wrapped with care, labelled with a rhyme, and wanted by no one.
        </p>

        <Button className={styles.enter} onClick={open} inactive={opening}>
          Enter the Workshop
        </Button>
      </div>
    </section>
  );
}
