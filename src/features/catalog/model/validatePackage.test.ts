import { describe, expect, it } from 'vitest';
import seed from '../data/packages.json';
import { concealedStems, countSyllables, findTitleLeaks, validateCatalog } from './validatePackage';

const valid = seed[0]!;
/** A word from the package's own title, which the rhyme and rattle must never use. */
const leak = [...concealedStems(valid.title)][0]!;

describe('validateCatalog', () => {
  it('accepts the seed catalog without errors or warnings', () => {
    expect(validateCatalog(seed)).toEqual({ errors: [], warnings: [] });
  });

  it('rejects non-arrays and empty catalogs', () => {
    expect(validateCatalog({}).errors).toHaveLength(1);
    expect(validateCatalog([]).errors).toHaveLength(1);
  });

  it('flags duplicate ids, a mismatched lot number and bad enums', () => {
    const { errors } = validateCatalog([
      valid,
      { ...valid, lotNumber: 'LOT #002', shape: 'sphere', wrappingVariant: 6, status: 'CLAIMED' },
    ]);
    const fields = errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['id', 'lotNumber', 'shape', 'wrappingVariant', 'status']));
  });

  it('rejects shapes that have no artwork when supported shapes are given', () => {
    const entry = { ...valid, shape: 'irregular' };
    expect(validateCatalog([entry]).errors).toEqual([]);
    expect(validateCatalog([entry], { supportedShapes: ['envelope'] }).errors).toEqual([
      expect.objectContaining({ field: 'shape', message: expect.stringContaining('No artwork') }),
    ]);
  });

  it('flags empty fields and the wrong number of rhyme lines', () => {
    const { errors } = validateCatalog([{ ...valid, description: '  ', rhyme: 'One line\nTwo lines' }]);
    expect(errors.map((e) => e.field)).toEqual(expect.arrayContaining(['description', 'rhyme']));
  });
});

describe('concealment check', () => {
  it('catches title words, including simple inflections', () => {
    expect(findTitleLeaks('A Solar-Powered Torch', 'I power up\nwith torches bright')).toEqual(['power', 'torches']);
  });

  it('ignores short and stop words from the title', () => {
    expect(findTitleLeaks('A Box of Tea Bags with Love', 'A box with tea')).toEqual([]);
  });

  it('fails a rhyme that gives the item away', () => {
    const { errors } = validateCatalog([{ ...valid, rhyme: `${leak} ${valid.rhyme}` }]);
    expect(errors).toEqual([expect.objectContaining({ field: 'rhyme', message: expect.stringContaining(leak) })]);
  });
});

describe('rattle concealment', () => {
  it('fails a rattle that gives the item away', () => {
    const { errors } = validateCatalog([{ ...valid, rattle: `A ${leak} slides about.` }]);
    expect(errors).toEqual([expect.objectContaining({ field: 'rattle', message: expect.stringContaining(leak) })]);
  });

  it('requires a rattle', () => {
    const { rattle: _omitted, ...withoutRattle } = valid;
    expect(validateCatalog([withoutRattle]).errors).toEqual([expect.objectContaining({ field: 'rattle' })]);
  });
});

describe('countSyllables', () => {
  it('is close enough for tetrameter lines', () => {
    expect(countSyllables('I fold my arms and fall asleep.')).toBe(8);
    expect(countSyllables('I rise as dry as just before.')).toBe(8);
    expect(countSyllables('A little candle')).toBe(5);
  });
});
