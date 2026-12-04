import { Bow, Callout, DimensionY, PaperPattern, WrappedSvg, XraySvg } from './parts';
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
      <ellipse className={s.groundShadow} cx={200} cy={270} rx={80} ry={9} />
      {/* Body */}
      <rect x={155} y={66} width={90} height={202} fill={fill} />
      <rect className={s.shade} x={222} y={66} width={23} height={202} />
      <rect className={s.shade} x={155} y={72} width={90} height={6} />
      {/* Lid */}
      <rect x={147} y={46} width={106} height={26} rx={3} fill={fill} />
      <rect className={s.highlight} x={147} y={46} width={106} height={5} rx={3} />
      <rect className={s.shade} x={230} y={46} width={23} height={26} />
      {/* Ribbon */}
      <rect className={s.ribbon} x={155} y={178} width={90} height={18} />
      <rect className={s.ribbon} x={191} y={46} width={18} height={222} />
      <Bow x={200} y={46} />
    </WrappedSvg>
  );
}

/** The scanned box itself, without contents; also used by item drawings in xray/items. */
export function BoxTallFrame() {
  return (
    <>
      <rect className={s.outline} x={155} y={66} width={90} height={202} />
      <rect className={`${s.outline} ${s.dashed}`} x={147} y={46} width={106} height={26} rx={3} />
      <DimensionY x={276} y1={46} y2={268} label="H 222" />
    </>
  );
}

function Xray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <BoxTallFrame />
      {/* Contents: one long, slender item, strapped in place */}
      <rect className={s.contents} x={184} y={84} width={32} height={168} rx={6} />
      <path className={s.annotation} d="M178 120 H222 M178 214 H222" />
      <Callout cx={200} cy={168} tx={24} ty={120} label="LENGTH: MOSTLY" />
    </XraySvg>
  );
}

export const BoxTall: ShapeArt = { Wrapped, Xray };
