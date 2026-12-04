import { useCallback, useEffect, useState } from 'react';
import { useSound } from '../context/SoundContext';
import { canSay, readAloud, stopReading, tellStory } from './santaVoice';

/** `rhyme`: line by line, steady. `story`: a fairytale teller, phrase by phrase, with feeling. */
export type ReadingStyle = 'rhyme' | 'story';

export interface ReadAloud {
  /** False where there is neither a recording nor speech synthesis: hide the control. */
  supported: boolean;
  speaking: boolean;
  /** Starts reading, or stops if already reading. */
  toggle: () => void;
}

/** Reads `text` aloud on request; stops when the text changes, the component goes away or sound is switched off. */
export function useReadAloud(text: string, style: ReadingStyle = 'rhyme'): ReadAloud {
  const [speaking, setSpeaking] = useState(false);
  const { enabled } = useSound();
  const supported = canSay(text);

  const toggle = useCallback(() => {
    if (!supported) return;
    if (speaking) {
      stopReading();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const done = () => setSpeaking(false);
    void (style === 'story' ? tellStory(text, done) : readAloud(text, done));
  }, [supported, speaking, text, style]);

  // A new package (or leaving the desk) stops the reading.
  useEffect(
    () => () => {
      if (supported) stopReading();
    },
    [text, supported],
  );

  // Switching sound off silences Santa too.
  useEffect(() => {
    if (!enabled && supported) stopReading();
  }, [enabled, supported]);

  return { supported, speaking, toggle };
}
