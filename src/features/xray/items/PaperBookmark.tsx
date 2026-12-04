import { Callout, XraySvg } from '../shapes/parts';
import { EnvelopeFrame } from '../shapes/Envelope';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

const MODULES = 21;
const QR_X = 110;
const QR_Y = 150;
const QR_SIZE = 40;

/**
 * A QR code's look: three corner finder patterns, timing dots and seeded "data" modules.
 * It encodes nothing (no real link can leak into the page) and is the same on every render.
 */
function qrPath(): string {
  const cells = new Set<string>();
  const add = (i: number, j: number) => cells.add(`${i},${j}`);
  const corners = [
    [0, 0],
    [14, 0],
    [0, 14],
  ] as const;
  for (const [fx, fy] of corners) {
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 7; j++) {
        const ring = i === 0 || i === 6 || j === 0 || j === 6;
        const eye = i >= 2 && i <= 4 && j >= 2 && j <= 4;
        if (ring || eye) add(fx + i, fy + j);
      }
    }
  }
  const nearFinder = (i: number, j: number) => (i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12);
  let seed = 7;
  for (let j = 0; j < MODULES; j++) {
    for (let i = 0; i < MODULES; i++) {
      seed = (seed * 1103515245 + 12345) % 2 ** 31;
      if (!nearFinder(i, j) && (seed >> 16) % 2 === 1) add(i, j);
    }
  }
  for (let k = 8; k <= 12; k += 2) {
    add(k, 6);
    add(6, k);
  }
  const m = QR_SIZE / MODULES;
  return [...cells]
    .map((key) => {
      const [i, j] = key.split(',').map(Number) as [number, number];
      return `M${(QR_X + i * m).toFixed(2)} ${(QR_Y + j * m).toFixed(2)}h${m.toFixed(2)}v${m.toFixed(2)}h-${m.toFixed(2)}z`;
    })
    .join(' ');
}

const QR = qrPath();

/** A paper bookmark in its envelope: a QR code, its lettering, a punched hole and a tassel. */
export function PaperBookmarkXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <EnvelopeFrame />
      <rect className={s.contents} x={100} y={144} width={196} height={52} rx={3} />
      <rect className={s.annotation} x={106} y={146} width={48} height={48} rx={2} />
      <path className={s.solid} d={QR} />
      {/* Lettering and fine print */}
      <text className={s.text} x={164} y={166}>
        SCAN TO RESUME
      </text>
      <path className={s.annotation} d="M164 176 H262 M164 184 H240" />
      {/* Punched hole and tassel */}
      <circle className={s.annotation} cx={286} cy={170} r={3.5} />
      <path
        className={s.contents}
        fill="none"
        d="M289 170 C302 168 306 180 314 190 M312 188 L308 210 M314 189 L313 211 M316 188 L318 210 M318 187 L322 208"
      />
      <Callout cx={290} cy={174} tx={270} ty={52} label="PLACE: NOT YOURS" />
    </XraySvg>
  );
}
