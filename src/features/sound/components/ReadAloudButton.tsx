import { useReadAloud, type ReadingStyle } from '../speech/useReadAloud';
import styles from './ReadAloudButton.module.css';

interface ReadAloudButtonProps {
  text: string;
  /** `rhyme` reads line by line; `story` tells it like a fairytale. */
  style?: ReadingStyle;
  /** What is being read, for the button's label: "Read the rhyme aloud". */
  what: string;
  /** Small, to sit at the end of a line of text. */
  inline?: boolean;
  className?: string;
}

/** A loudspeaker: Santa reads `text` aloud; press again to stop. Hidden where the browser cannot speak. */
export function ReadAloudButton({ text, style = 'rhyme', what, inline = false, className = '' }: ReadAloudButtonProps) {
  const { supported, speaking, toggle } = useReadAloud(text, style);
  if (!supported) return null;

  return (
    <button
      type="button"
      className={`${styles.button} ${inline ? styles.inline : ''} ${className}`}
      onClick={toggle}
      aria-pressed={speaking}
      aria-label={speaking ? `Stop reading ${what}` : `Read ${what} aloud`}
      title={speaking ? 'Stop reading' : 'Read aloud'}
      data-speaking={speaking || undefined}
      data-read-aloud=""
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path className={styles.cone} d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
        <path className={styles.wave} d="M15 9.2a4 4 0 0 1 0 5.6" />
        <path className={`${styles.wave} ${styles.waveOuter}`} d="M17.6 6.8a7.4 7.4 0 0 1 0 10.4" />
      </svg>
    </button>
  );
}
