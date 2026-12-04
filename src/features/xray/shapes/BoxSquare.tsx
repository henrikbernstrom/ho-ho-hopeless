import { Bow, Callout, DimensionX, PaperPattern, WrappedSvg, XraySvg } from './parts';
import type { ShapeArt } from './types';
import { useSvgId } from './useSvgId';
import s from './shapes.module.css';

function Wrapped() {
  const paper = useSvgId('paper');
  const fill = `url(#${paper})`;
  return (
    <WrappedSvg>
      <defs>
        <PaperPattern id={paper} />
      </defs>
      <ellipse className={s.groundShadow} cx={200} cy={268} rx={135} ry={10} />
      {/* Body */}
      <rect x={100} y={118} width={200} height={148} fill={fill} />
      <rect className={s.shade} x={250} y={118} width={50} height={148} />
      <rect className={s.shade} x={100} y={124} width={200} height={8} />
      {/* Lid */}
      <rect x={90} y={94} width={220} height={30} rx={3} fill={fill} />
      <rect className={s.highlight} x={90} y={94} width={220} height={6} rx={3} />
      <rect className={s.shade} x={260} y={94} width={50} height={30} />
      {/* Ribbon */}
      <rect className={s.ribbon} x={100} y={182} width={200} height={20} />
      <rect className={s.ribbon} x={189} y={94} width={22} height={172} />
      <Bow x={200} y={94} />
    </WrappedSvg>
  );
}

const UNITS = [0, 1, 2, 3, 4].flatMap((col) => [0, 1].map((row) => ({ col, row })));

/** The scanned box itself, without contents; also used by item drawings in xray/items. */
export function BoxSquareFrame() {
  return (
    <>
      <DimensionX x1={90} x2={310} y={66} label="W 220" />
      <rect className={s.outline} x={100} y={118} width={200} height={148} />
      <rect className={`${s.outline} ${s.dashed}`} x={90} y={94} width={220} height={30} rx={3} />
    </>
  );
}

function Xray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <BoxSquareFrame />
      {UNITS.map(({ col, row }) => (
        <rect
          key={`${col}-${row}`}
          className={s.contents}
          x={113 + col * 36}
          y={138 + row * 62}
          width={30}
          height={48}
          rx={3}
          transform={col === 3 && row === 1 ? `rotate(-8 ${128 + col * 36} ${162 + row * 62})` : undefined}
        />
      ))}
      <Callout cx={236} cy={224} tx={300} ty={190} label="UNITS: SAME" />
    </XraySvg>
  );
}

export const BoxSquare: ShapeArt = { Wrapped, Xray };
