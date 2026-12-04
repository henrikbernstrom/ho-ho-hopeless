import { act, fireEvent, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SoundProvider } from '../context/SoundContext';
import { FakeAudio } from '../../../test/fakeAudio';
import type { SoundEngine } from '../engine/soundEngine';
import { recordingFor } from './santaVoice';
import { HO_HO } from './speechLines';
import { resetHoHoForTests, useHoHoOnArrival } from './useHoHoOnArrival';

const attempts = () => FakeAudio.created.map((audio) => audio.src);

const silentEngine = (): SoundEngine => ({ play() {}, dispose() {} });
const wrapper = (defaultEnabled: boolean) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <SoundProvider createEngine={silentEngine} defaultEnabled={defaultEnabled}>
        {children}
      </SoundProvider>
    );
  };

const flush = () => act(async () => {});

beforeEach(() => {
  resetHoHoForTests();
  FakeAudio.reset();
  FakeAudio.allowPlay = false; // Like Chrome before any interaction.
  vi.stubGlobal('Audio', FakeAudio);
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('useHoHoOnArrival', () => {
  it('says "Ho ho!" straight away where the browser allows it, and only once', async () => {
    FakeAudio.allowPlay = true;
    renderHook(() => useHoHoOnArrival(true), { wrapper: wrapper(true) });
    await flush();
    expect(attempts()).toEqual([recordingFor(HO_HO)]);

    fireEvent.click(document.body);
    await flush();
    expect(attempts()).toHaveLength(1);
  });

  it('tries again on the first click when the browser refused at load', async () => {
    renderHook(() => useHoHoOnArrival(true), { wrapper: wrapper(true) });
    await flush();
    expect(attempts()).toHaveLength(1); // refused

    await act(() => vi.advanceTimersByTimeAsync(700));
    FakeAudio.allowPlay = true; // the click counts as interaction
    fireEvent.click(document.body);
    await flush();
    expect(attempts()).toHaveLength(2);

    await act(() => vi.advanceTimersByTimeAsync(700));
    fireEvent.keyDown(document.body, { key: 'a' });
    await flush();
    expect(attempts()).toHaveLength(2);
  });

  it('stays quiet when sound is off or the page is not the landing page', async () => {
    FakeAudio.allowPlay = true;
    renderHook(() => useHoHoOnArrival(true), { wrapper: wrapper(false) });
    renderHook(() => useHoHoOnArrival(false), { wrapper: wrapper(true) });
    await flush();
    fireEvent.click(document.body);
    await flush();
    expect(attempts()).toHaveLength(0);
  });

  it('counts pressing a loudspeaker as the greeting, so "Ho ho!" never cuts into a reading', async () => {
    renderHook(() => useHoHoOnArrival(true), { wrapper: wrapper(true) });
    await flush();
    FakeAudio.created = []; // the refused attempt at load

    await act(() => vi.advanceTimersByTimeAsync(700));
    FakeAudio.allowPlay = true;
    const speaker = document.createElement('button');
    speaker.setAttribute('data-read-aloud', '');
    document.body.append(speaker);
    fireEvent.click(speaker);
    fireEvent.click(document.body);
    await flush();
    expect(attempts()).toHaveLength(0);
    speaker.remove();
  });
});
