import { packages, useUnclaimedRandomizer } from '../features/catalog';
import { Header } from './layout/Header';
import styles from './App.module.css';

/**
 * Composition root. Until the inspection and xray features land (roadmap steps 4–5),
 * this shows a plain preview of the current package so the catalog and randomizer can be checked.
 */
export function App() {
  const { current, next, seenCount, total } = useUnclaimedRandomizer(packages);

  return (
    <div className={styles.page}>
      <Header onNewPackage={next} />
      <main className={styles.main}>
        <p className={`${styles.meta} mono`}>
          STATUS: {current.status} | {current.lotNumber} | UTILITY: {current.utilityScore}
        </p>
        <blockquote className={styles.rhyme}>{current.rhyme}</blockquote>
        <p className={`${styles.progress} mono`}>
          Seen {seenCount} of {total} this round
        </p>
      </main>
    </div>
  );
}
