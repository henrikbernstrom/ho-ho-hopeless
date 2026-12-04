import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SoundToggle } from '../components/SoundToggle';
import type { SoundEngine, SoundName } from '../engine/soundEngine';
import { SoundProvider, useSound } from './SoundContext';

function fakeEngine() {
  const engine = { play: vi.fn<(name: SoundName) => void>(), silence: vi.fn<() => void>(), dispose: vi.fn<() => void>() };
  return { engine, createEngine: vi.fn(() => engine) };
}

function StampButton() {
  const { play } = useSound();
  return <button onClick={() => play('stamp')}>stamp</button>;
}

function renderWithSound(createEngine: () => SoundEngine, defaultEnabled = false) {
  return render(
    <SoundProvider createEngine={createEngine} defaultEnabled={defaultEnabled}>
      <SoundToggle />
      <StampButton />
    </SoundProvider>,
  );
}

describe('SoundProvider', () => {
  it('is on by default, but creates no audio until the first sound plays', () => {
    const { engine, createEngine } = fakeEngine();
    render(
      <SoundProvider createEngine={createEngine}>
        <SoundToggle />
        <StampButton />
      </SoundProvider>,
    );

    expect(screen.getByRole('button', { name: 'Sound: On' })).toBeTruthy();
    expect(createEngine).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'stamp' }));
    expect(engine.play).toHaveBeenCalledWith('stamp');
  });

  it('stays silent when switched off', () => {
    const { createEngine } = fakeEngine();
    renderWithSound(createEngine);

    expect(screen.getByRole('button', { name: 'Sound: Off' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'stamp' }));
    expect(createEngine).not.toHaveBeenCalled();
  });

  it('plays a tick when switched on, then forwards sounds until switched off', () => {
    const { engine, createEngine } = fakeEngine();
    renderWithSound(createEngine);

    fireEvent.click(screen.getByRole('button', { name: 'Sound: Off' }));
    expect(screen.getByRole('button', { name: 'Sound: On' })).toBeTruthy();
    expect(engine.play).toHaveBeenLastCalledWith('tick');

    fireEvent.click(screen.getByRole('button', { name: 'stamp' }));
    expect(engine.play).toHaveBeenLastCalledWith('stamp');

    fireEvent.click(screen.getByRole('button', { name: 'Sound: On' }));
    expect(engine.silence).toHaveBeenCalledOnce();
    engine.play.mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'stamp' }));
    expect(engine.play).not.toHaveBeenCalled();
    expect(createEngine).toHaveBeenCalledOnce();
  });

  it('disposes the engine on unmount', () => {
    const { engine, createEngine } = fakeEngine();
    const { unmount } = renderWithSound(createEngine);
    fireEvent.click(screen.getByRole('button', { name: 'Sound: Off' }));
    unmount();
    expect(engine.dispose).toHaveBeenCalled();
  });
});
