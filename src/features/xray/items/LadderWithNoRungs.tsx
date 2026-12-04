import { Callout, XraySvg } from '../shapes/parts';
import { BoxTallFrame } from '../shapes/BoxTall';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

/** Where the rungs used to be: empty bolt holes on both rails, and a faint ghost between them. */
const RUNG_HEIGHTS = [98, 124, 150, 176, 202, 228];

/** Two ladder rails with end caps and non-slip feet, and nothing in between. */
export function LadderWithNoRungsXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <BoxTallFrame />
      {/* Rails, end caps and feet */}
      <rect className={s.contents} x={171} y={80} width={9} height={174} rx={2} />
      <rect className={s.contents} x={220} y={80} width={9} height={174} rx={2} />
      <rect className={s.contents} x={170} y={76} width={11} height={6} rx={2} />
      <rect className={s.contents} x={219} y={76} width={11} height={6} rx={2} />
      <path className={s.contents} d="M169 254 H182 L184 262 H167 Z" />
      <path className={s.contents} d="M218 254 H231 L233 262 H216 Z" />
      {RUNG_HEIGHTS.map((y) => (
        <g key={y}>
          <circle className={s.annotation} cx={176} cy={y} r={1.8} />
          <circle className={s.annotation} cx={224} cy={y} r={1.8} />
          <path className={`${s.annotation} ${s.ghost}`} d={`M180 ${y} H220`} />
        </g>
      ))}
      <Callout cx={200} cy={176} tx={24} ty={120} label="RUNGS: 0" />
    </XraySvg>
  );
}
