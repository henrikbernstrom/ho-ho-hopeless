import type { ReactNode } from 'react';
import { VIEW_BOX } from './types';
import s from './shapes.module.css';

/** Wrapping-paper fill: base colour + dots + stripes, mixed per variant via CSS custom properties. */
export function PaperPattern({ id }: { id: string }) {
  return (
    <pattern id={id} width={28} height={28} patternUnits="userSpaceOnUse">
      <rect className={s.paperBase} width={28} height={28} />
      <path className={s.patternStripes} d="M-7 7 L7 -7 M0 28 L28 0 M21 35 L35 21" />
      <circle className={s.patternDots} cx={7} cy={7} r={2.6} />
      <circle className={s.patternDots} cx={21} cy={21} r={2.6} />
    </pattern>
  );
}

/** A bow whose knot sits at (x, y). */
export function Bow({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path className={s.ribbonTail} d={`M${x} ${y} C ${x - 10} ${y + 16}, ${x - 26} ${y + 22}, ${x - 30} ${y + 34}`} />
      <path className={s.ribbonTail} d={`M${x} ${y} C ${x + 10} ${y + 16}, ${x + 26} ${y + 22}, ${x + 30} ${y + 34}`} />
      <ellipse className={s.ribbon} cx={x - 22} cy={y - 12} rx={24} ry={12} transform={`rotate(-22 ${x - 22} ${y - 12})`} />
      <ellipse className={s.ribbon} cx={x + 22} cy={y - 12} rx={24} ry={12} transform={`rotate(22 ${x + 22} ${y - 12})`} />
      <ellipse className={s.ribbonShade} cx={x - 20} cy={y - 11} rx={10} ry={4} transform={`rotate(-22 ${x - 20} ${y - 11})`} />
      <ellipse className={s.ribbonShade} cx={x + 20} cy={y - 11} rx={10} ry={4} transform={`rotate(22 ${x + 20} ${y - 11})`} />
      <circle className={s.ribbon} cx={x} cy={y - 4} r={9} />
    </g>
  );
}

export function WrappedSvg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox={VIEW_BOX} aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

const TICKS_X = Array.from({ length: 21 }, (_, i) => i * 20);
const TICKS_Y = Array.from({ length: 16 }, (_, i) => i * 20);

/** Dark X-ray film with grid, edge ticks and a scan header. Children are drawn on top. */
export function XraySvg({ gridId, children }: { gridId: string; children: ReactNode }) {
  return (
    <svg viewBox={VIEW_BOX} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={gridId} width={20} height={20} patternUnits="userSpaceOnUse">
          <path className={s.xrayGridLine} d="M20 0 H0 V20" />
        </pattern>
      </defs>
      <rect className={s.xrayBg} width={400} height={300} />
      <rect width={400} height={300} fill={`url(#${gridId})`} />
      {TICKS_X.map((x) => (
        <line key={`x${x}`} className={s.tick} x1={x} y1={0} x2={x} y2={x % 100 === 0 ? 10 : 5} />
      ))}
      {TICKS_Y.map((y) => (
        <line key={`y${y}`} className={s.tick} x1={0} y1={y} x2={y % 100 === 0 ? 10 : 5} y2={y} />
      ))}
      <path className={s.annotation} d="M372 12 H388 V28 M388 272 V288 H372 M28 288 H12 V272" />
      <text className={s.text} x={16} y={26}>
        NPX-7 // UNCLAIMED GOODS SCAN
      </text>
      {children}
    </svg>
  );
}

/** Horizontal dimension line with end ticks and a centred label. */
export function DimensionX({ x1, x2, y, label }: { x1: number; x2: number; y: number; label: string }) {
  return (
    <g>
      <path className={s.annotation} d={`M${x1} ${y} H${x2} M${x1} ${y - 5} V${y + 5} M${x2} ${y - 5} V${y + 5}`} />
      <text className={s.text} x={(x1 + x2) / 2} y={y - 7} textAnchor="middle">
        {label}
      </text>
    </g>
  );
}

/** Vertical dimension line with end ticks and a label to its right. */
export function DimensionY({ x, y1, y2, label }: { x: number; y1: number; y2: number; label: string }) {
  return (
    <g>
      <path className={s.annotation} d={`M${x} ${y1} V${y2} M${x - 5} ${y1} H${x + 5} M${x - 5} ${y2} H${x + 5}`} />
      <text className={s.text} x={x + 8} y={(y1 + y2) / 2 + 3}>
        {label}
      </text>
    </g>
  );
}

/** A circled point of interest with a leader line to a note. */
export function Callout({ cx, cy, tx, ty, label }: { cx: number; cy: number; tx: number; ty: number; label: string }) {
  return (
    <g>
      <circle className={s.annotation} cx={cx} cy={cy} r={14} />
      <path
        className={s.annotation}
        d={`M${cx + 10 * Math.sign(tx - cx)} ${cy + 10 * Math.sign(ty - cy)} L${tx - 4} ${ty + 4} H${tx + 90}`}
      />
      <text className={s.text} x={tx} y={ty}>
        {label}
      </text>
    </g>
  );
}
