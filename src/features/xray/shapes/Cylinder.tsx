import { Bow, Callout, DimensionY, PaperPattern, WrappedSvg, XraySvg } from './parts';
import type { ShapeArt } from './types';
import { useSvgId } from './useSvgId';
import s from './shapes.module.css';

const BODY = 'M144 74 V258 A56 14 0 0 0 256 258 V74 Z';
const BAND = 'M144 150 A56 14 0 0 0 256 150 V172 A56 14 0 0 1 144 172 Z';

function Wrapped() {
  const paper = useSvgId('paper');
  const roundness = useSvgId('roundness');
  const fill = `url(#${paper})`;
  return (
    <WrappedSvg>
      <defs>
        <PaperPattern id={paper} />
        <linearGradient id={roundness} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.75" stopColor="#000" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <ellipse className={s.groundShadow} cx={200} cy={268} rx={95} ry={10} />
      <path d={BODY} fill={fill} />
      <path className={s.ribbon} d={BAND} />
      <rect className={s.ribbon} x={191} y={74} width={18} height={198} />
      <path d={BODY} fill={`url(#${roundness})`} />
      <ellipse cx={200} cy={74} rx={56} ry={14} fill={fill} />
      <ellipse className={s.highlight} cx={200} cy={74} rx={56} ry={14} />
      <rect className={s.ribbon} x={191} y={60} width={18} height={28} />
      <Bow x={200} y={70} />
    </WrappedSvg>
  );
}

/** The scanned tube itself, without contents; also used by item drawings in xray/items. */
export function CylinderFrame() {
  return (
    <>
      <path className={s.outline} d="M144 74 V258 A56 14 0 0 0 256 258 V74" />
      <ellipse className={`${s.outline} ${s.dashed}`} cx={200} cy={74} rx={56} ry={14} />
      <DimensionY x={286} y1={60} y2={272} label="H 212" />
    </>
  );
}

function Xray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <CylinderFrame />
      {/* Contents: a capped tube, nothing more specific */}
      <rect className={s.contents} x={181} y={98} width={38} height={30} rx={5} />
      <rect className={s.contents} x={186} y={128} width={28} height={112} rx={9} />
      <path className={s.annotation} d="M186 150 H214 M186 156 H214" />
      <Callout cx={166} cy={214} tx={30} ty={170} label="VOID: 71%" />
    </XraySvg>
  );
}

export const Cylinder: ShapeArt = { Wrapped, Xray };
