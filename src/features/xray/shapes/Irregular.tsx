import { Bow, Callout, PaperPattern, WrappedSvg, XraySvg } from './parts';
import type { ShapeArt } from './types';
import { useSvgId } from './useSvgId';
import s from './shapes.module.css';

/** A lumpy bundle: paper gathered at the neck and tied, the way awkward gifts end up. */
const BODY =
  'M186 104 C150 112, 112 140, 108 190 C104 236, 140 264, 200 264 C262 264, 298 238, 292 192 C288 142, 252 112, 214 104 Z';
const RUFFLE =
  'M186 104 C176 92, 158 82, 160 64 C176 74, 186 70, 192 58 C198 70, 204 70, 210 58 C216 70, 224 74, 240 64 C242 82, 224 92, 214 104 Z';

function Wrapped() {
  const paper = useSvgId('paper');
  const volume = useSvgId('volume');
  const fill = `url(#${paper})`;
  return (
    <WrappedSvg>
      <defs>
        <PaperPattern id={paper} />
        <radialGradient id={volume} cx="0.38" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </radialGradient>
      </defs>
      <ellipse className={s.groundShadow} cx={200} cy={268} rx={110} ry={10} />
      <path d={BODY} fill={fill} />
      <path d={BODY} fill={`url(#${volume})`} />
      <path className={s.crease} d="M192 112 C178 150, 168 196, 170 244 M210 112 C224 150, 236 194, 238 240 M200 116 C202 170, 198 210, 204 258" />
      <path d={RUFFLE} fill={fill} />
      <path className={s.shade} d={RUFFLE} />
      <path className={s.crease} d="M192 60 C194 80, 194 92, 196 104 M210 60 C208 80, 206 92, 204 104" />
      {/* Ribbon cinched around the neck, following its curve */}
      <path className={s.ribbon} d="M181 99 C193 104, 207 104, 219 99 L217 109 C206 113, 194 113, 183 109 Z" />
      <Bow x={200} y={104} />
    </WrappedSvg>
  );
}

/** The scanned bundle itself, without contents; also used by item drawings in xray/items. */
export function IrregularFrame() {
  return (
    <>
      <path className={s.outline} d={BODY} />
      <path className={`${s.outline} ${s.dashed}`} d={RUFFLE} />
    </>
  );
}

function Xray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <IrregularFrame />
      {/* Contents: an awkward lump of no particular shape */}
      <path
        className={s.contents}
        d="M160 200 C150 168, 176 146, 204 150 C232 152, 252 170, 246 200 C242 228, 218 240, 196 236 C174 234, 166 222, 160 200 Z"
      />
      <path className={s.annotation} d="M186 172 C196 166, 210 166, 220 174" />
      <Callout cx={240} cy={160} tx={290} ty={120} label="SHAPE: DISPUTED" />
    </XraySvg>
  );
}

export const Irregular: ShapeArt = { Wrapped, Xray };
