import { useEffect } from 'react';
import { useSound } from '../context/SoundContext';
import { sayHoHo } from './santaVoice';

// Once per visit (a reload starts a new one); module scope also survives StrictMode's double effects.
let greeted = false;
let trying = false;

/**
 * Santa says "Ho ho!" when the landing page opens. Most browsers refuse speech until the visitor
 * has interacted with the page, so if he could not speak straight away he says it on the first
 * click or key press on the landing page instead. Silent when sound is off.
 */
export function useHoHoOnArrival(active: boolean): void {
  const { isEnabled } = useSound();

  useEffect(() => {
    if (!active || greeted) return;

    const attempt = (event?: Event) => {
      // Pressing a loudspeaker counts as Santa's greeting: "Ho ho!" must not cut into the reading.
      if (event?.target instanceof Element && event.target.closest('[data-read-aloud]')) {
        greeted = true;
        stopListening();
        return;
      }
      if (greeted || trying || !isEnabled()) return;
      trying = true;
      sayHoHo(() => {
        greeted = true;
        stopListening();
      });
      // If the browser refused (no start), allow another try on the next interaction.
      window.setTimeout(() => {
        trying = false;
      }, 600);
    };

    const events = ['click', 'keydown'] as const;
    const stopListening = () => events.forEach((type) => document.removeEventListener(type, attempt));

    attempt();
    events.forEach((type) => document.addEventListener(type, attempt));
    return stopListening;
  }, [active, isEnabled]);
}

/** For tests only. */
export function resetHoHoForTests(): void {
  greeted = false;
  trying = false;
}
