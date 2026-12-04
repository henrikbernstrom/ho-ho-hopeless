import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RhymeTag } from './RhymeTag';

const RHYME = 'One\nTwo\nThree\nFour';

describe('RhymeTag read-aloud', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('has no loudspeaker in illustrations or where the browser cannot speak', () => {
    render(<RhymeTag rhyme={RHYME} />);
    expect(screen.queryByRole('button')).toBeNull();
    render(<RhymeTag rhyme={RHYME} readAloud />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('reads the rhyme aloud and stops when pressed again', async () => {
    const synth = {
      getVoices: () => [],
      speak: vi.fn(),
      cancel: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        constructor(public text: string) {}
      },
    );
    vi.useFakeTimers();

    render(<RhymeTag rhyme={RHYME} readAloud />);
    const speaker = screen.getByRole('button', { name: 'Read the rhyme aloud' });
    fireEvent.click(speaker);
    expect(speaker.getAttribute('aria-pressed')).toBe('true');

    await vi.advanceTimersByTimeAsync(1000); // no voices yet: waits up to a second, then speaks anyway
    expect(synth.speak).toHaveBeenCalledTimes(4);

    fireEvent.click(screen.getByRole('button', { name: 'Stop reading the rhyme' }));
    expect(synth.cancel).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Read the rhyme aloud' }).getAttribute('aria-pressed')).toBe('false');
    vi.useRealTimers();
  });
});
