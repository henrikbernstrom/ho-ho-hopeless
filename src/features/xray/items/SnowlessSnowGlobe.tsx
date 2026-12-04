import { Callout, XraySvg } from '../shapes/parts';
import { IrregularFrame } from '../shapes/Irregular';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

const DOME = 'M160 222 A52 52 0 1 1 240 222 Z';

/** A glass dome on a plinth, a cottage and a fir tree inside, and clear water where the snow should be. */
export function SnowlessSnowGlobeXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <IrregularFrame />
      {/* Plinth */}
      <path className={s.contents} d="M158 222 H242 L250 252 H150 Z" />
      <path className={s.annotation} d="M154 238 H246" />
      {/* Dome of clear water */}
      <path className={s.faint} d={DOME} />
      {/* Ground, cottage (door, windows, chimney) and a fir tree */}
      <path className={s.contents} d="M164 222 C176 210 224 210 236 222 Z" />
      <path className={s.contents} d="M180 214 V192 L196 178 L212 192 V214 Z" />
      <path className={s.contents} fill="none" d="M204 185 V172 H209 V189" />
      <rect className={s.contents} x={192} y={200} width={8} height={14} />
      <rect className={s.annotation} x={183} y={196} width={6} height={6} />
      <rect className={s.annotation} x={203} y={196} width={6} height={6} />
      <path
        className={s.contents}
        d="M222 214 V208 H216 L224 196 H219 L226 184 L233 196 H228 L236 208 H230 V214 Z"
      />
      {/* Glass highlight and one lonely air bubble */}
      <path className={s.glint} d="M158 178 C160 164 168 152 180 146" />
      <circle className={s.annotation} cx={212} cy={148} r={2} />
      <Callout cx={200} cy={158} tx={290} ty={120} label="SNOW: NONE" />
    </XraySvg>
  );
}
