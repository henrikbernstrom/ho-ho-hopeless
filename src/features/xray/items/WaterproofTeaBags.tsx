import { Callout, XraySvg } from '../shapes/parts';
import { BoxSquareFrame } from '../shapes/BoxSquare';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

const POUCH_W = 28;
const POUCH_H = 54;

/** Ten of the twenty pouches in view: two rows of five. */
const POUCHES = [0, 1].flatMap((row) => [0, 1, 2, 3, 4].map((col) => ({ x: 114 + col * 34, y: 136 + row * 64 })));

/** Tea leaves inside each bag, relative to the pouch. */
const LEAVES = [
  [10, 28],
  [17, 31],
  [12, 37],
  [18, 39],
] as const;

/** Water beading on the outside of the pouches, never getting in. */
const DROPS = [
  [146, 150],
  [214, 170],
  [180, 226],
  [252, 214],
  [118, 236],
] as const;

/** A crimped heat seal across a pouch. */
function crimp(x: number, y: number): string {
  const teeth = Array.from({ length: 8 }, (_, i) => `L${(x + ((i + 1) * POUCH_W) / 8).toFixed(1)} ${y + (i % 2 === 0 ? 3 : 0)}`);
  return `M${x} ${y} ${teeth.join(' ')}`;
}

/** Tea bags, each heat-sealed in its own waterproof pouch, with water beading on the outside. */
export function WaterproofTeaBagsXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <BoxSquareFrame />
      {POUCHES.map(({ x, y }) => (
        <g key={`${x}-${y}`}>
          <rect className={s.contents} x={x} y={y} width={POUCH_W} height={POUCH_H} rx={2} />
          <path className={s.annotation} d={`${crimp(x, y + 3)} ${crimp(x, y + POUCH_H - 6)}`} />
          {/* Bag, string, tag and leaves */}
          <rect className={s.contents} x={x + 5} y={y + 20} width={18} height={24} rx={3} />
          <path className={s.annotation} d={`M${x + 14} ${y + 20} V${y + 14}`} />
          <rect className={s.solid} x={x + 9} y={y + 9} width={10} height={5} rx={1} />
          {LEAVES.map(([dx, dy]) => (
            <circle key={`${dx}-${dy}`} className={s.solid} cx={x + dx} cy={y + dy} r={1.2} />
          ))}
        </g>
      ))}
      {DROPS.map(([x, y]) => (
        <path
          key={`${x}-${y}`}
          className={s.glint}
          d={`M${x} ${y} C${x - 3} ${y + 4} ${x - 3} ${y + 7} ${x} ${y + 7} C${x + 3} ${y + 7} ${x + 3} ${y + 4} ${x} ${y} Z`}
        />
      ))}
      <Callout cx={264} cy={164} tx={304} ty={190} label="DRY: 100%" />
    </XraySvg>
  );
}
