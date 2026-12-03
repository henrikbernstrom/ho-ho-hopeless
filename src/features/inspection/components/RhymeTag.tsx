import styles from './RhymeTag.module.css';

export function RhymeTag({ rhyme }: { rhyme: string }) {
  return (
    <figure className={styles.tag}>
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
