import { Callout, XraySvg } from '../shapes/parts';
import { IrregularFrame } from '../shapes/Irregular';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

const CX = 188;
const CY = 186;

/** Wire lines between the bull and the double ring: 20 segments, as on a real board. */
const SEGMENTS = Array.from({ length: 20 }, (_, i) => {
  const angle = ((i + 0.5) * Math.PI) / 10;
  const point = (r: number) => `${(CX + r * Math.cos(angle)).toFixed(1)} ${(CY + r * Math.sin(angle)).toFixed(1)}`;
  return `M${point(16)} L${point(38)}`;
}).join(' ');

/** Three darts, tips towards the board. */
const DARTS = [150, 164, 178];

/** A puffed-up vinyl dartboard with a valve and patches, and the darts that will end it. */
export function InflatableDartboardXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <IrregularFrame />
      {/* Inflated tube, rings, segments and bull */}
      <circle className={s.contents} cx={CX} cy={CY} r={50} />
      <circle className={s.contents} cx={CX} cy={CY} r={39} />
      <circle className={s.annotation} cx={CX} cy={CY} r={27} />
      <circle className={s.annotation} cx={CX} cy={CY} r={16} />
      <path className={s.faint} d={SEGMENTS} />
      <circle className={s.contents} cx={CX} cy={CY} r={5} />
      {/* Shine on the vinyl */}
      <path className={s.glint} d="M152 168 C156 156 164 148 174 143 M162 176 C164 170 168 166 172 164" />
      {/* Valve on the rim, and repair patches */}
      <rect className={s.contents} x={219} y={142} width={7} height={10} rx={2} transform="rotate(40 222 147)" />
      <rect className={s.annotation} x={160} y={200} width={12} height={12} rx={3} transform="rotate(-15 166 206)" />
      <rect className={s.annotation} x={200} y={160} width={10} height={10} rx={3} transform="rotate(20 205 165)" />
      {DARTS.map((y) => (
        <g key={y} transform={`translate(250 ${y}) rotate(40)`}>
          <path className={s.contents} d="M0 0 L6 -1.2 V1.2 Z" />
          <rect className={s.contents} x={6} y={-2.2} width={12} height={4.4} rx={1.5} />
          <path className={s.annotation} d="M18 0 H30" />
          <path className={s.contents} d="M28 0 L36 -6 H40 L34 0 L40 6 H36 Z" />
        </g>
      ))}
      <Callout cx={222} cy={147} tx={290} ty={120} label="AIR: TEMPORARY" />
    </XraySvg>
  );
}
