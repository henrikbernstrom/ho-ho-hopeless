import { Callout, DimensionX, PaperPattern, WrappedSvg, XraySvg } from './parts';
import type { ShapeArt } from './types';
import { useSvgId } from './useSvgId';
import s from './shapes.module.css';

const FLAP = 'M70 91 Q70 86 75 86 H325 Q330 86 330 91 L200 178 Z';

function Wrapped() {
  const paper = useSvgId('paper');
  return (
    <WrappedSvg>
      <defs>
        <PaperPattern id={paper} />
      </defs>
      <ellipse className={s.groundShadow} cx={200} cy={254} rx={150} ry={9} />
      <rect x={70} y={86} width={260} height={160} rx={5} fill={`url(#${paper})`} />
      <rect className={s.shade} x={70} y={232} width={260} height={14} rx={5} />
      <path className={s.crease} d="M72 244 L178 166 M328 244 L222 166" />
      <rect className={s.ribbon} x={197} y={86} width={6} height={160} />
      <path className={s.shade} d={FLAP} />
      <path className={s.crease} d={FLAP} />
      {/* Wax seal */}
      <circle className={s.ribbon} cx={200} cy={178} r={17} />
      <circle className={s.crease} cx={200} cy={178} r={11} />
      <path className={s.ribbonShade} d="M200 171 L202.4 176 L207.6 176.4 L203.6 179.8 L205 185 L200 182 L195 185 L196.4 179.8 L192.4 176.4 L197.6 176 Z" />
    </WrappedSvg>
  );
}

/** The scanned envelope itself, without contents; also used by item drawings in xray/items. */
export function EnvelopeFrame() {
  return (
    <>
      <DimensionX x1={70} x2={330} y={66} label="W 260" />
      <rect className={s.outline} x={70} y={86} width={260} height={160} rx={5} />
      <path className={`${s.outline} ${s.dashed}`} d="M70 88 L200 178 L330 88" />
    </>
  );
}

function Xray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <EnvelopeFrame />
      {/* Contents: one thin, flat object */}
      <rect className={s.contents} x={118} y={130} width={164} height={74} rx={3} />
      <path className={s.annotation} d="M130 146 H270 M130 158 H250 M130 170 H262 M130 182 H240" />
      <Callout cx={282} cy={130} tx={290} ty={52} label="DEPTH: 0.4 MM" />
    </XraySvg>
  );
}

export const Envelope: ShapeArt = { Wrapped, Xray };
