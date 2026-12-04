import { Callout, XraySvg } from '../shapes/parts';
import { CylinderFrame } from '../shapes/Cylinder';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

/** Printed stars, floating where the paper is: [x, y]. */
const STARS = [
  [176, 128],
  [222, 150],
  [184, 190],
  [214, 220],
  [196, 112],
  [242, 140],
  [243, 176],
] as const;

/** A roll of wrapping paper so clear that only its cardboard core shows up properly. */
export function TransparentWrappingPaperXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <CylinderFrame />
      {/* The roll, barely there: its edge and a few layers */}
      <path className={s.faint} d="M166 94 V244 A34 8 0 0 0 234 244 V94" />
      <ellipse className={s.faint} cx={200} cy={94} rx={34} ry={8} />
      <ellipse className={s.faint} cx={200} cy={94} rx={26} ry={6} />
      <ellipse className={s.faint} cx={200} cy={94} rx={18} ry={4.3} />
      {/* The cardboard core, plainly visible through it */}
      <path className={s.contents} d="M192 94 V244 A8 2.5 0 0 0 208 244 V94 Z" />
      <ellipse className={s.contents} cx={200} cy={94} rx={8} ry={2.5} />
      {/* The loose end */}
      <path className={s.faint} d="M234 110 L248 114 L249 200 C249 206 244 208 240 204 L234 198" />
      {STARS.map(([x, y]) => (
        <path key={`${x}-${y}`} className={s.glint} d={`M${x} ${y - 3.5} V${y + 3.5} M${x - 3.5} ${y} H${x + 3.5}`} />
      ))}
      <Callout cx={200} cy={170} tx={30} ty={120} label="HIDES: NOTHING" />
    </XraySvg>
  );
}
