import { useCallback, useEffect, useRef, useState } from 'react';
import { packages, useUnclaimedRandomizer } from '../features/catalog';
import { InspectionDesk } from '../features/inspection';
import { AboutPage, EntrancePage } from '../features/landing';
import { SoundToggle, useHoHoOnArrival, useSound } from '../features/sound';
import { DemoToggle } from './layout/DemoToggle';
import { Header } from './layout/Header';
import styles from './App.module.css';

type View = 'entrance' | 'desk' | 'about';

export function App() {
  // Every visit starts at the front door (nothing is remembered between visits, SPEC §1).
  const [view, setView] = useState<View>('entrance');
  // Demo mode shows the packages in catalog order (top to bottom in packages.json) instead of at random.
  const [demoMode, setDemoMode] = useState(false);
  const { current, next } = useUnclaimedRandomizer(packages, Math.random, demoMode);
  const [scanning, setScanning] = useState(false);
  const { play } = useSound();
  // Santa's "Ho ho!" on the landing page (straight away where the browser allows it, else on the first click or key).
  useHoHoOnArrival(view === 'entrance');

  // A fresh package arrives: rustle the paper.
  const nextPackage = useCallback(() => {
    play('rustle');
    next();
  }, [play, next]);

  const knock = useCallback(() => play('jingleBells'), [play]);
  const showDesk = useCallback(() => setView('desk'), []);
  const showAbout = useCallback(() => setView('about'), []);
  const toggleDemo = useCallback(() => setDemoMode((on) => !on), []);

  // Move keyboard focus to the new content when the view changes (not on first load).
  const mainRef = useRef<HTMLElement>(null);
  const shownView = useRef(view);
  useEffect(() => {
    if (shownView.current === view) return;
    shownView.current = view;
    mainRef.current?.focus();
  }, [view]);

  return (
    <div className={styles.page}>
      {/* The workshop fades in once the door has opened; the class stays on, so the animation plays only once. */}
      <div className={view === 'entrance' ? undefined : styles.workshop}>
        {view === 'desk' && <Header onNewPackage={nextPackage} newPackageDisabled={scanning} onAbout={showAbout} />}
        {view === 'about' && <Header />}
        <main ref={mainRef} tabIndex={-1} className={`${styles.focusTarget} ${view === 'entrance' ? '' : styles.main}`}>
          {view === 'entrance' && (
            <EntrancePage
              onKnock={knock}
              onEnter={showDesk}
              controls={
                <>
                  <SoundToggle />
                  <DemoToggle enabled={demoMode} onToggle={toggleDemo} />
                </>
              }
            />
          )}
          {view === 'desk' && <InspectionDesk pkg={current} onNext={nextPackage} onScanningChange={setScanning} />}
          {view === 'about' && <AboutPage packageCount={packages.length} onBack={showDesk} />}
        </main>
      </div>
      <footer className={`${styles.footer} mono`}>No gifts were harmed. None were wanted either.</footer>
    </div>
  );
}
