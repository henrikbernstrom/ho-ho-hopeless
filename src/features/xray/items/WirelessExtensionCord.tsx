import { Callout, XraySvg } from '../shapes/parts';
import { BoxSquareFrame } from '../shapes/BoxSquare';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

const SOCKETS = [160, 194, 228, 262];

/** A four-socket power strip with a switch and a cable gland, and only a dashed ghost where the cable should be. */
export function WirelessExtensionCordXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <BoxSquareFrame />
      <rect className={s.contents} x={116} y={168} width={166} height={54} rx={12} />
      {/* On/off switch */}
      <rect className={s.contents} x={124} y={185} width={12} height={20} rx={2} />
      <path className={s.annotation} d="M126 190 H134" />
      {SOCKETS.map((cx) => (
        <g key={cx}>
          <circle className={s.contents} cx={cx} cy={195} r={14} />
          <circle className={s.annotation} cx={cx - 5} cy={195} r={2.2} />
          <circle className={s.annotation} cx={cx + 5} cy={195} r={2.2} />
        </g>
      ))}
      {/* Cable gland, and the cable that is not there */}
      <rect className={s.contents} x={282} y={189} width={7} height={12} rx={2} />
      <path className={`${s.annotation} ${s.ghost}`} d="M289 195 C298 200 297 232 270 242 S200 254 160 246" />
      <Callout cx={160} cy={246} tx={12} ty={150} label="CABLE: NONE" />
    </XraySvg>
  );
}
