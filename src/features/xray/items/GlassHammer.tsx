import { Callout, XraySvg } from '../shapes/parts';
import { BoxTallFrame } from '../shapes/BoxTall';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

/** A claw hammer, all glass: reflections running down the handle and a few trapped air bubbles. */
export function GlassHammerXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <BoxTallFrame />
      {/* Handle */}
      <path className={s.contents} d="M193 112 L190 246 Q200 256 210 246 L207 112 Z" />
      {/* Head: striking face, body and a two-part claw */}
      <rect className={s.contents} x={164} y={90} width={18} height={24} rx={3} />
      <path className={s.contents} d="M182 92 H214 V112 H182 Z" />
      <path className={s.contents} d="M214 92 C226 92 236 98 240 112 L234 114 C230 106 224 104 214 104 Z" />
      <path className={s.contents} d="M214 104 C223 104 229 108 232 116 L227 118 C224 113 220 112 214 112 Z" />
      {/* Glass: reflections, a glint and air bubbles */}
      <path className={s.glint} d="M168 95 V109 M186 96 H208 M197 122 L195 236 M203 140 L202 170" />
      <path className={s.glint} d="M226 84 V92 M222 88 H230" />
      <circle className={s.annotation} cx={201} cy={196} r={1.8} />
      <circle className={s.annotation} cx={198} cy={214} r={1.2} />
      <circle className={s.annotation} cx={203} cy={226} r={1.5} />
      <Callout cx={200} cy={168} tx={24} ty={120} label="FRAGILE: VERY" />
    </XraySvg>
  );
}
