import { SoundToggle } from '../../features/sound';
import { Button } from '../../shared';
import styles from './Header.module.css';

interface HeaderProps {
  /** Shown on the desk only. */
  onNewPackage?: () => void;
  newPackageDisabled?: boolean;
  /** Back to the landing page; shown on the desk only. */
  onAbout?: () => void;
}

export function Header({ onNewPackage, newPackageDisabled, onAbout }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div>
        <p className={`${styles.department} mono`}>North Pole · Dept. of Unclaimed Goods</p>
        <h1 className={styles.title}>Ho Ho Hopeless</h1>
      </div>
      <div className={styles.controls}>
        {onAbout && (
          <Button variant="ghost" onClick={onAbout}>
            What is this?
          </Button>
        )}
        <SoundToggle />
        {onNewPackage && (
          <Button variant="ghost" onClick={onNewPackage} inactive={newPackageDisabled}>
            New Package
          </Button>
        )}
      </div>
    </header>
  );
}
