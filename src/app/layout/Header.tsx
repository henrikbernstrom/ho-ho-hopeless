import { Button } from '../../shared';
import styles from './Header.module.css';

interface HeaderProps {
  onNewPackage: () => void;
  newPackageDisabled?: boolean;
}

export function Header({ onNewPackage, newPackageDisabled }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div>
        <p className={`${styles.department} mono`}>North Pole · Dept. of Unclaimed Goods</p>
        <h1 className={styles.title}>Ho Ho Hopeless</h1>
      </div>
      <Button variant="ghost" onClick={onNewPackage} inactive={newPackageDisabled}>
        New Package
      </Button>
    </header>
  );
}
