import { Callout, XraySvg } from '../shapes/parts';
import { BoxSquareFrame } from '../shapes/BoxSquare';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

/** A fire-blanket pouch with two pull tapes, and inside it a sheet of paper folded like an accordion. */
export function PaperFireBlanketXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <BoxSquareFrame />
      {/* Pouch */}
      <rect className={s.contents} x={122} y={142} width={156} height={110} rx={6} />
      {/* The paper inside: folds, zigzag edges and a few creases */}
      <path className={s.faint} d="M132 168 H268 M132 188 H268 M132 208 H268 M132 228 H268" />
      <path className={s.faint} d="M132 168 L140 178 L132 188 L140 198 L132 208 L140 218 L132 228 L140 238 L132 244" />
      <path className={s.faint} d="M268 168 L260 178 L268 188 L260 198 L268 208 L260 218 L268 228 L260 238 L268 244" />
      <path className={s.faint} d="M150 172 L170 183 M222 213 L246 200 M162 220 L184 226" />
      {/* Pull tapes and their labels */}
      <path className={s.contents} fill="none" d="M162 142 V130 H174 V142 M226 142 V130 H238 V142" />
      <rect className={s.solid} x={160} y={125} width={16} height={7} rx={2} />
      <rect className={s.solid} x={224} y={125} width={16} height={7} rx={2} />
      <text className={s.text} x={156} y={160}>
        PULL
      </text>
      <text className={s.text} x={220} y={160}>
        PULL
      </text>
      {/* The flame pictogram printed on the front */}
      <path className={s.contents} d="M200 246 C190 246 188 236 194 230 C194 234 197 235 198 233 C196 227 200 222 204 220 C203 226 210 230 208 238 C207 243 204 246 200 246 Z" />
      <Callout cx={256} cy={176} tx={250} ty={44} label="FLAMMABLE: VERY" />
    </XraySvg>
  );
}
