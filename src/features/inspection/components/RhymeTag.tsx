import styles from './RhymeTag.module.css';

interface RhymeTagProps {
  rhyme: string;
  /** Smaller type and padding, for illustrations. */
  compact?: boolean;
}

export function RhymeTag({ rhyme, compact = false }: RhymeTagProps) {
  return (
    <figure className={`${styles.tag} ${compact ? styles.compact : ''}`}>
      <span className={styles.hole} aria-hidden="true" />
      <p className={styles.addressee}>To: Whom It May Concern · From: Unknown</p>
      <blockquote className={styles.rhyme}>
        {rhyme.split('\n').map((line, i) => (
          <span key={i} className={styles.line}>
            {line}
          </span>
        ))}
      </blockquote>
    </figure>
  );
}
