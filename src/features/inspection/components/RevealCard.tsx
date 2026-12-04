import type { UnclaimedPackage } from '../../catalog';
import { ReadAloudButton } from '../../sound';
import { Stamp } from '../../../shared';
import styles from './RevealCard.module.css';

type Props = Pick<UnclaimedPackage, 'title' | 'description' | 'workshopNote'>;

export function RevealCard({ title, description, workshopNote }: Props) {
  return (
    <section className={styles.card} aria-labelledby="reveal-title">
      <p className={styles.eyebrow}>What's inside</p>
      <h2 id="reveal-title" className={styles.title}>
        {title}
      </h2>
      <p className={styles.eyebrow}>Why it's completely useless</p>
      <p className={styles.description}>
        {description}
        <ReadAloudButton text={description} style="story" what="why it's useless" inline />
      </p>
      <footer className={styles.note}>
        <Stamp tone="green" className={styles.noteStamp}>
          Workshop note
        </Stamp>
        <p>{workshopNote}</p>
      </footer>
    </section>
  );
}
