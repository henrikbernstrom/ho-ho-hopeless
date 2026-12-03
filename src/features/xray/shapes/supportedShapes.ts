/**
 * Shapes that have artwork. Deliberately imports nothing, so scripts/validate-packages.ts can read it in Node.
 * shapeRegistry.ts is typed against this list (and checks it against PackageShape), so they cannot drift apart.
 */
export const SUPPORTED_SHAPES = ['box-square', 'box-tall', 'cylinder', 'envelope', 'irregular'] as const;

export type SupportedShape = (typeof SUPPORTED_SHAPES)[number];
