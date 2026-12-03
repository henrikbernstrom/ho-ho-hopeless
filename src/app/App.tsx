import { useState } from 'react';
import { packages, useUnclaimedRandomizer } from '../features/catalog';
import { InspectionDesk } from '../features/inspection';
import { Header } from './layout/Header';
import styles from './App.module.css';

export function App() {
  const { current, next } = useUnclaimedRandomizer(packages);
  const [scanning, setScanning] = useState(false);

  return (
    <div className={styles.page}>
      <Header onNewPackage={next} newPackageDisabled={scanning} />
      <main className={styles.main}>
        <InspectionDesk pkg={current} onNext={next} onScanningChange={setScanning} />
      </main>
      <footer className={`${styles.footer} mono`}>No gifts were harmed. None were wanted either.</footer>
    </div>
  );
}
