import type { ComponentType } from 'react';
import { FireproofMatchesXray } from './FireproofMatches';
import { GlassHammerXray } from './GlassHammer';
import { InflatableDartboardXray } from './InflatableDartboard';
import { LadderWithNoRungsXray } from './LadderWithNoRungs';
import { MeshUmbrellaXray } from './MeshUmbrella';
import { PaperBookmarkXray } from './PaperBookmark';
import { PaperFireBlanketXray } from './PaperFireBlanket';
import { SnowlessSnowGlobeXray } from './SnowlessSnowGlobe';
import { SolarTorchXray } from './SolarTorch';
import { TransparentWrappingPaperXray } from './TransparentWrappingPaper';
import { WaterproofTeaBagsXray } from './WaterproofTeaBags';
import { WirelessExtensionCordXray } from './WirelessExtensionCord';

/**
 * X-ray drawings of specific items, by package id. They replace the shape's generic silhouette
 * for that package only, so other packages in the same shape are not given away. Each one must
 * draw the same box as its package's shape (reuse the shape's frame) so it lines up with the wrapping.
 */
const itemXrays: Record<string, ComponentType> = {
  'unc-001': InflatableDartboardXray,
  'unc-002': WaterproofTeaBagsXray,
  'unc-003': SnowlessSnowGlobeXray,
  'unc-004': LadderWithNoRungsXray,
  'unc-005': PaperFireBlanketXray,
  'unc-006': SolarTorchXray,
  'unc-007': PaperBookmarkXray,
  'unc-008': MeshUmbrellaXray,
  'unc-009': TransparentWrappingPaperXray,
  'unc-010': WirelessExtensionCordXray,
  'unc-011': FireproofMatchesXray,
  'unc-013': GlassHammerXray,
};

export function getItemXray(packageId: string | undefined): ComponentType | undefined {
  return packageId ? itemXrays[packageId] : undefined;
}
