import { Callout, XraySvg } from '../shapes/parts';
import { CylinderFrame } from '../shapes/Cylinder';
import { useSvgId } from '../shapes/useSvgId';
import s from '../shapes/shapes.module.css';

/** A torch, head up, with a solar panel and an empty battery compartment. */
export function SolarTorchXray() {
  const grid = useSvgId('grid');
  return (
    <XraySvg gridId={grid}>
      <CylinderFrame />
      <path className={s.contents} d="M166 92 L180 134 H220 L234 92 Z" />
      <ellipse className={s.contents} cx={200} cy={92} rx={34} ry={6} />
      <path className={s.annotation} d="M176 99 L188 128 M224 99 L212 128" />
      <circle className={s.contents} cx={200} cy={122} r={5} />
      <rect className={s.contents} x={181} y={134} width={38} height={112} rx={4} />
      <rect className={s.contents} x={184} y={246} width={32} height={8} rx={3} />
      <rect className={s.contents} x={194} y={142} width={12} height={8} rx={2} />
      <rect className={s.annotation} x={186} y={158} width={28} height={24} />
      <path className={s.annotation} d="M195.3 158 V182 M204.6 158 V182 M186 170 H214" />
      <rect className={`${s.annotation} ${s.dashed}`} x={188} y={192} width={24} height={46} rx={3} />
      <Callout cx={200} cy={215} tx={30} ty={170} label="BATTERY: NONE" />
    </XraySvg>
  );
}
