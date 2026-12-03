export const PACKAGE_SHAPES = ['box-square', 'box-tall', 'cylinder', 'envelope', 'irregular'] as const;

export type PackageShape = (typeof PACKAGE_SHAPES)[number];

export const WRAPPING_VARIANTS = [1, 2, 3, 4, 5] as const;

export type WrappingVariant = (typeof WRAPPING_VARIANTS)[number];

export interface UnclaimedPackage {
  /** "unc-001" */
  id: string;
  /** "LOT #001" (must match the id's number) */
  lotNumber: string;
  status: 'UNCLAIMED';
  /** "0%", "-4%", "0.001% (as a paperweight)" */
  utilityScore: string;
  /** Exactly 4 lines separated by '\n'. Shown before the reveal; must not give the item away. */
  rhyme: string;
  /** What the clerk hears when the wrapped package is shaken. Shown before the reveal; same concealment rules as the rhyme. */
  rattle: string;
  /** Short deadpan name of the useless item. */
  title: string;
  /** What it is and why it cannot be used. */
  description: string;
  /** Bureaucratic elf note. */
  workshopNote: string;
  /** "KEY: VALUE // KEY: VALUE" */
  xrayLabel: string;
  shape: PackageShape;
  wrappingVariant: WrappingVariant;
}
