/**
 * What the clerk writes down each time a wrapped package is shaken.
 * The first shake reports the package's own rattle; after that the workshop grows tired of you,
 * and from the sixth shake on the package plays dead: no wobble, no sound.
 */

const FOLLOW_UPS = [
  'Same rattle as before. Filed in triplicate.',
  'Shaking does not void the warranty. There is no warranty.',
  'Elf Division 9 has been notified of persistent shaking.',
  'The package has asked to be left alone.',
] as const;

export const ASLEEP_REPORT = 'The package is pretending to be asleep.';

export interface RattleReport {
  /** 1-based report number. */
  number: number;
  text: string;
  /** False once the package is pretending to be asleep. */
  moves: boolean;
}

export function rattleReport(packageRattle: string, count: number): RattleReport {
  if (count <= 1) return { number: 1, text: packageRattle, moves: true };
  const followUp = FOLLOW_UPS[count - 2];
  return followUp ? { number: count, text: followUp, moves: true } : { number: count, text: ASLEEP_REPORT, moves: false };
}
