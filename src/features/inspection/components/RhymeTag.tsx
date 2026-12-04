import { ReadAloudButton } from '../../sound';
import styles from './RhymeTag.module.css';

interface RhymeTagProps {
  rhyme: string;
  /** Smaller type and padding, for illustrations. */
  compact?: boolean;
  /** Shows the loudspeaker that reads the rhyme aloud (on the desk, not in illustrations). */
  readAloud?: boolean;
}

export function RhymeTag({ rhyme, compact = false, readAloud = false }: RhymeTagProps) {
  return (
    <figure className={`${styles.tag} ${compact ? styles.compact : ''} ${readAloud ? styles.withSpeaker : ''}`}>
      <span className={styles.hole} aria-hidden="true" />
      <p className={styles.addressee}>To: Whom It May Concern · From: Unknown</p>
      <blockquote className={styles.rhyme}>
        {rhyme.split('\n').map((line, i) => (
          <span key={i} className={styles.line}>
            {line}
          </span>
        ))}
      </blockquote>
      {readAloud && <ReadAloudButton text={rhyme} what="the rhyme" className={styles.speaker} />}
    </figure>
  );
}
