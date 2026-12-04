import type { PackageShape, WrappingVariant } from '../../catalog';
import { getShapeArt } from '../shapes/shapeRegistry';
import '../wrapping/wrappingVariants.css';
import styles from './PackageArt.module.css';

interface PackageArtProps {
  shape: PackageShape;
  wrappingVariant: WrappingVariant;
  view: 'wrapped' | 'xray';
}

/** A small, static picture of a package (wrapped or X-rayed), for illustrations outside the desk. */
export function PackageArt({ shape, wrappingVariant, view }: PackageArtProps) {
  const { Wrapped, Xray } = getShapeArt(shape);
  return (
    <div className={`${styles.frame} ${view === 'xray' ? styles.xray : ''}`} data-variant={wrappingVariant} aria-hidden="true">
      {view === 'xray' ? <Xray /> : <Wrapped />}
    </div>
  );
}
