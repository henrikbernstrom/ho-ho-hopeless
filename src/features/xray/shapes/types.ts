import type { ComponentType } from 'react';

/** Every shape draws its wrapped and X-ray layers in this same coordinate space, so they align exactly. */
export const VIEW_BOX = '0 0 400 300';

export interface ShapeArt {
  Wrapped: ComponentType;
  Xray: ComponentType;
}
