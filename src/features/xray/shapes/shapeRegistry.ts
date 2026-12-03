import type { PackageShape } from '../../catalog';
import { BoxSquare } from './BoxSquare';
import { BoxTall } from './BoxTall';
import { Cylinder } from './Cylinder';
import { Envelope } from './Envelope';
import { Irregular } from './Irregular';
import { SUPPORTED_SHAPES, type SupportedShape } from './supportedShapes';
import type { ShapeArt } from './types';

// Compile-time guard: every supported shape must be a real PackageShape.
SUPPORTED_SHAPES satisfies readonly PackageShape[];

export const shapeRegistry: Record<SupportedShape, ShapeArt> = {
  'box-square': BoxSquare,
  'box-tall': BoxTall,
  cylinder: Cylinder,
  envelope: Envelope,
  irregular: Irregular,
};

/** Artwork for a shape, falling back to the square box (validation keeps unsupported shapes out of the catalog). */
export function getShapeArt(shape: PackageShape): ShapeArt {
  return shapeRegistry[shape as SupportedShape] ?? shapeRegistry['box-square'];
}
