import { Callout, XraySvg } from '../shapes/parts';
import { BoxSquareFrame } from '../shapes/BoxSquare';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

/** Rows of matches in the drawer. */
const ROWS = Array.from({ length: 9 }, (_, i) => 158 + i * 9);

/** Scratches on both striker strips: thousands of strikes, nothing to show for them. Fixed, so every render matches. */
const SCRATCHES = [144, 238]
  .flatMap((y) =>
    Array.from({ length: 20 }, (_, i) => {
      const x = 190 + i * 4.5 + ((i * 7) % 5) * 0.6 - 1.2;
      const lean = ((i * 11) % 9) - 4;
      return `M${x.toFixed(1)} ${y} l${lean} 6`;
    }),
  )
  .join(' ');

/** A matchbox, drawer half out: nine matches in view and two well-scratched striker strips. */
export function FireproofMatchesXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <BoxSquareFrame />
      {/* Drawer and matches */}
      <rect className={s.contents} x={120} y={150} width={152} height={88} rx={2} />
      {ROWS.map((y) => (
        <g key={y}>
          <rect className={s.contents} x={138} y={y - 1.6} width={124} height={3.2} rx={1} />
          <ellipse className={s.solid} cx={134} cy={y} rx={5} ry={3.4} />
        </g>
      ))}
      {/* Sleeve with its striker strips */}
      <rect className={s.faint} x={188} y={144} width={94} height={100} rx={2} />
      <rect className={s.annotation} x={188} y={144} width={94} height={6} />
      <rect className={s.annotation} x={188} y={238} width={94} height={6} />
      <path className={s.faint} d={SCRATCHES} />
      <Callout cx={134} cy={167} tx={14} ty={140} label="LIT: 0/50" />
    </XraySvg>
  );
}
