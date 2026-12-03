/**
 * Validates the package catalog (SPEC §7). Exits non-zero on any error; warnings are printed only.
 * Runs as `npm run validate` and automatically before `npm run build`.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { formatIssue, validateCatalog } from '../src/features/catalog/model/validatePackage';
import { SUPPORTED_SHAPES } from '../src/features/xray/shapes/supportedShapes';

const catalogPath = fileURLToPath(new URL('../src/features/catalog/data/packages.json', import.meta.url));

let data: unknown;
try {
  data = JSON.parse(readFileSync(catalogPath, 'utf8'));
} catch (cause) {
  console.error(`✗ Could not read ${catalogPath}:`, cause instanceof Error ? cause.message : cause);
  process.exit(1);
}

const { errors, warnings } = validateCatalog(data, { supportedShapes: SUPPORTED_SHAPES });

for (const issue of warnings) console.warn(`⚠ ${formatIssue(issue)}`);
for (const issue of errors) console.error(`✗ ${formatIssue(issue)}`);

const count = Array.isArray(data) ? data.length : 0;
if (errors.length > 0) {
  console.error(`\n✗ Catalog invalid: ${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(1);
}

console.log(`✓ ${count} unclaimed package(s) valid${warnings.length ? ` (${warnings.length} warning(s))` : ''}.`);
