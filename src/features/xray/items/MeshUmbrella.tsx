import { Callout, XraySvg } from '../shapes/parts';
import { BoxTallFrame } from '../shapes/BoxTall';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

const CANOPY = 'M200 92 C206 122 216 166 221 196 L200 212 L179 196 C184 166 194 122 200 92 Z';

/** A folded umbrella with a crook handle, whose canopy is plainly a net. */
export function MeshUmbrellaXray() {
  const grid = useSvgId('grid');
  const mesh = useSvgId('mesh');
  const canopy = useSvgId('canopy');
  return (
    <XraySvg gridId={grid}>
      <defs>
        <pattern id={mesh} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path className={s.mesh} d="M0 0 V6 M0 0 H6" />
        </pattern>
        <clipPath id={canopy}>
          <path d={CANOPY} />
        </clipPath>
      </defs>
      <BoxTallFrame />
      {/* Tip */}
      <path className={s.contents} d="M200 78 V92" />
      {/* Folded canopy: netting, outline, ribs and the tie strap */}
      <rect x={170} y={88} width={60} height={130} fill={`url(#${mesh})`} clipPath={`url(#${canopy})`} />
      <path className={s.contents} fill="none" d={CANOPY} />
      <path className={s.annotation} d="M200 92 L186 197 M200 92 L214 197 M200 92 V212" />
      <rect className={s.contents} x={191} y={168} width={18} height={6} rx={2} />
      {/* Shaft and crook handle */}
      <path className={s.contents} fill="none" d="M200 212 V246" />
      <path className={s.contents} fill="none" strokeWidth={4} strokeLinecap="round" d="M200 236 V248 C200 262 216 262 216 250" />
      <Callout cx={210} cy={150} tx={24} ty={120} label="CANOPY: MESH" />
    </XraySvg>
  );
}
