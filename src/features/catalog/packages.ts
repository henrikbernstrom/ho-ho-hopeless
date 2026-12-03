import raw from './data/packages.json';
import type { UnclaimedPackage } from './model/package';
import { formatIssue, validateCatalog } from './model/validatePackage';

if (import.meta.env.DEV) {
  const { errors } = validateCatalog(raw);
  if (errors.length > 0) {
    throw new Error(`Invalid packages.json:\n${errors.map(formatIssue).join('\n')}`);
  }
}

/** The full catalog. Validated at build time (prebuild) and on load in dev. */
export const packages: readonly UnclaimedPackage[] = raw as UnclaimedPackage[];
