import { PACKAGE_SHAPES, WRAPPING_VARIANTS, type UnclaimedPackage } from './package';

/**
 * Pure validation rules for the package catalog (SPEC §7).
 * Used by scripts/validate-packages.ts, the tests and the dev-time check in catalog/index.ts.
 */

export interface ValidationIssue {
  /** Package id, or the array index when the id is missing. */
  ref: string;
  field?: keyof UnclaimedPackage;
  message: string;
}

export interface ValidationOptions {
  /** Shapes that have artwork in the xray feature. When given, packages using any other shape are rejected. */
  supportedShapes?: readonly string[];
}

export interface CatalogReport {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

const STRING_FIELDS = [
  'id',
  'lotNumber',
  'utilityScore',
  'rhyme',
  'rattle',
  'title',
  'description',
  'workshopNote',
  'xrayLabel',
] as const satisfies readonly (keyof UnclaimedPackage)[];

const ID_PATTERN = /^unc-(\d{3})$/;
const RHYME_LINES = 4;
const MIN_SYLLABLES = 7;
const MAX_SYLLABLES = 9;

/** Words of 4+ letters that may appear in a title without giving the item away. */
const STOP_WORDS = new Set(['with', 'from', 'that', 'this', 'into', 'your', 'their', 'some', 'only', 'very']);

// ---------------------------------------------------------------------------
// Text helpers (exported for tests)
// ---------------------------------------------------------------------------

export function words(text: string): string[] {
  return text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) ?? [];
}

/** Very small stemmer: strips one of -ing / -ed / -es / -s if a 3+ letter stem remains. */
export function stem(word: string): string {
  const base = word.replace(/'.*$/, '');
  for (const suffix of ['ing', 'ed', 'es', 's']) {
    if (base.endsWith(suffix) && base.length - suffix.length >= 3) {
      return base.slice(0, -suffix.length);
    }
  }
  return base;
}

/** Title words the rhyme must not contain (4+ letters, not a stop word), as stems. */
export function concealedStems(title: string): Set<string> {
  return new Set(
    words(title)
      .filter((w) => w.length >= 4 && !STOP_WORDS.has(w))
      .map(stem),
  );
}

/** Rhyme words that leak the title. Empty when the rhyme passes the concealment check. */
export function findTitleLeaks(title: string, rhyme: string): string[] {
  const forbidden = concealedStems(title);
  return [...new Set(words(rhyme).filter((w) => forbidden.has(stem(w))))];
}

/** Rough syllable count (vowel groups, minus common silent endings). Good enough for a warning. */
export function countSyllables(line: string): number {
  return words(line).reduce((total, raw) => {
    const w = raw.replace(/'/g, '');
    let count = (w.match(/[aeiouy]+/g) ?? []).length;
    if (count > 1) {
      // Silent final e ("chase", "before"), but not consonant + le ("little").
      if (w.endsWith('e') && !/[^aeiouy]le$/.test(w)) count -= 1;
      else if (/[^td]ed$/.test(w)) count -= 1;
      else if (/[^sxzcg]es$/.test(w)) count -= 1;
    }
    return total + Math.max(1, count);
  }, 0);
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validatePackage(input: unknown, index: number, options: ValidationOptions = {}): CatalogReport {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  if (!isRecord(input)) {
    errors.push({ ref: `#${index}`, message: 'Entry is not an object.' });
    return { errors, warnings };
  }

  const ref = typeof input.id === 'string' && input.id ? input.id : `#${index}`;
  const error = (field: keyof UnclaimedPackage, message: string) => errors.push({ ref, field, message });
  const warn = (field: keyof UnclaimedPackage, message: string) => warnings.push({ ref, field, message });

  for (const field of STRING_FIELDS) {
    const value = input[field];
    if (typeof value !== 'string' || value.trim() === '') error(field, 'Must be a non-empty string.');
  }

  if (input.status !== 'UNCLAIMED') error('status', 'Must be "UNCLAIMED".');

  if (!PACKAGE_SHAPES.includes(input.shape as never)) {
    error('shape', `Must be one of ${PACKAGE_SHAPES.join(', ')}.`);
  } else if (options.supportedShapes && !options.supportedShapes.includes(input.shape as string)) {
    error('shape', `No artwork for "${input.shape}" yet. Add it to src/features/xray/shapes first.`);
  }

  if (!WRAPPING_VARIANTS.includes(input.wrappingVariant as never)) {
    error('wrappingVariant', 'Must be an integer from 1 to 5.');
  }

  if (typeof input.id === 'string') {
    const match = ID_PATTERN.exec(input.id);
    if (!match) error('id', 'Must match unc-NNN.');
    else if (input.lotNumber !== `LOT #${match[1]}`) error('lotNumber', `Must be "LOT #${match[1]}" to match the id.`);
  }

  if (typeof input.rhyme === 'string' && input.rhyme.trim() !== '') {
    const lines = input.rhyme.split('\n');
    if (lines.length !== RHYME_LINES || lines.some((line) => line.trim() === '')) {
      error('rhyme', `Must have exactly ${RHYME_LINES} non-empty lines.`);
    }

    lines.forEach((line, i) => {
      const syllables = countSyllables(line);
      if (line.trim() && (syllables < MIN_SYLLABLES || syllables > MAX_SYLLABLES)) {
        warn('rhyme', `Line ${i + 1} has ~${syllables} syllables (expected ${MIN_SYLLABLES}–${MAX_SYLLABLES}): "${line}"`);
      }
    });

    if (typeof input.title === 'string') {
      const leaks = findTitleLeaks(input.title, input.rhyme);
      if (leaks.length > 0) error('rhyme', `Gives the item away: uses title word(s) ${leaks.join(', ')}.`);
    }
  }

  // The rattle is also shown before the reveal, so it must not name the item either.
  if (typeof input.rattle === 'string' && typeof input.title === 'string') {
    const leaks = findTitleLeaks(input.title, input.rattle);
    if (leaks.length > 0) error('rattle', `Gives the item away: uses title word(s) ${leaks.join(', ')}.`);
  }

  return { errors, warnings };
}

export function validateCatalog(input: unknown, options: ValidationOptions = {}): CatalogReport {
  if (!Array.isArray(input)) {
    return { errors: [{ ref: 'catalog', message: 'Catalog must be a JSON array.' }], warnings: [] };
  }
  if (input.length === 0) {
    return { errors: [{ ref: 'catalog', message: 'Catalog must contain at least one package.' }], warnings: [] };
  }

  const report: CatalogReport = { errors: [], warnings: [] };
  const seen = new Set<string>();

  input.forEach((entry, index) => {
    const { errors, warnings } = validatePackage(entry, index, options);
    report.errors.push(...errors);
    report.warnings.push(...warnings);

    const id = isRecord(entry) ? entry.id : undefined;
    if (typeof id === 'string') {
      if (seen.has(id)) report.errors.push({ ref: id, field: 'id', message: 'Duplicate id.' });
      seen.add(id);
    }
  });

  return report;
}

export function formatIssue({ ref, field, message }: ValidationIssue): string {
  return `${ref}${field ? `.${field}` : ''}: ${message}`;
}
