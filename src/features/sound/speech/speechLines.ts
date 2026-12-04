/**
 * What Santa says and how it is phrased. Plain data with no browser APIs, so both the app and
 * the recording script (scripts/voices) can use it.
 */

/** The greeting on the landing page: Santa's classic laugh, which turns out to be the site's name. */
export const HO_HO = 'Ho, ho, ho-pless!';

/** Where a phrase sits in the story; the teller's pitch and pace follow from it. */
export type PhraseRole = 'opening' | 'middle' | 'closing' | 'finale';

export interface Phrase {
  text: string;
  role: PhraseRole;
  /** Ends a sentence, so a longer pause follows. */
  sentenceEnd: boolean;
}

/** A rhyme's lines, trimmed, without blank ones. */
export function rhymeLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * A fairytale teller's phrasing: split at full stops, then at commas. Each sentence opens a touch
 * higher and settles lower and slower at its end; the very last phrase is the slowest and lowest,
 * like "…and they lived happily ever after".
 */
export function storyPhrases(text: string): Phrase[] {
  const sentences =
    text
      .match(/[^.!?]+[.!?]*/g)
      ?.map((sentence) => sentence.trim())
      .filter(Boolean) ?? [];
  return sentences.flatMap((sentence, s) => {
    const phrases =
      sentence
        .match(/[^,;:]+[,;:]?/g)
        ?.map((phrase) => phrase.trim())
        .filter(Boolean) ?? [];
    return phrases.map((phrase, p): Phrase => {
      const closing = p === phrases.length - 1;
      const role =
        closing && s === sentences.length - 1 ? 'finale' : p === 0 ? 'opening' : closing ? 'closing' : 'middle';
      return { text: phrase, role, sentenceEnd: closing };
    });
  });
}
