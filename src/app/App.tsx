import { useCallback, useState } from 'react';
import { packages, useUnclaimedRandomizer } from '../features/catalog';
import { InspectionDesk } from '../features/inspection';
import { useSound } from '../features/sound';
import { Header } from './layout/Header';
import styles from './App.module.css';

export function App() {
  const { current, next } = useUnclaimedRandomizer(packages);
  const [scanning, setScanning] = useState(false);
  const { play } = useSound();

  // A fresh package arrives: rustle the paper.
  const nextPackage = useCallback(() => {
    play('rustle');
    next();
  }, [play, next]);

  return (
    <div className={styles.page}>
      <Header onNewPackage={nextPackage} newPackageDisabled={scanning} />
      <main className={styles.main}>
        <InspectionDesk pkg={current} onNext={nextPackage} onScanningChange={setScanning} />
      </main>
      <footer className={`${styles.footer} mono`}>No gifts were harmed. None were wanted either.</footer>
    </div>
  );
}
