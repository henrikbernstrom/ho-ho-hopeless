import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { packages } from '../../catalog';
import { SoundProvider } from '../../sound';
import { InspectionDesk } from './InspectionDesk';

const [first, second] = packages;

function finishScan() {
  fireEvent.animationEnd(screen.getByTestId('xray-layer'));
}

describe('InspectionDesk', () => {
  it('reveals the contents only after the scan finishes', () => {
    const onScanningChange = vi.fn();
    render(<InspectionDesk pkg={first!} onNext={() => {}} onScanningChange={onScanningChange} />);

    expect(screen.getByText("Read the rhyme. Guess what's inside.")).toBeTruthy();
    expect(screen.queryByText(first!.title)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Reveal Contents' }));
    const scanningButton = screen.getByRole('button', { name: 'Scanning…' });
    expect(scanningButton.getAttribute('aria-disabled')).toBe('true');
    expect(onScanningChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole('heading', { name: first!.title })).toBeNull();

    finishScan();
    expect(screen.getByRole('heading', { name: first!.title })).toBeTruthy();
    expect(screen.getByText(first!.workshopNote)).toBeTruthy();
    expect(onScanningChange).toHaveBeenLastCalledWith(false);
  });

  it('replays the scan without hiding the contents, and moves to the next package', () => {
    const onNext = vi.fn();
    const { rerender } = render(<InspectionDesk pkg={first!} onNext={onNext} />);

    fireEvent.click(screen.getByRole('button', { name: 'Reveal Contents' }));
    finishScan();

    fireEvent.click(screen.getByRole('button', { name: 'Replay Scan' }));
    expect(screen.getByRole('button', { name: 'Scanning…' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: first!.title })).toBeTruthy();
    finishScan();

    fireEvent.click(screen.getByRole('button', { name: 'Next Unclaimed Package' }));
    expect(onNext).toHaveBeenCalledOnce();

    rerender(<InspectionDesk pkg={second!} onNext={onNext} />);
    expect(screen.getByRole('button', { name: 'Reveal Contents' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: second!.title })).toBeNull();
    expect(screen.getByText(second!.rhyme.split('\n')[0]!)).toBeTruthy();
  });

  it('logs no React warnings through a full reveal and replay', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<InspectionDesk pkg={first!} onNext={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Reveal Contents' }));
    finishScan();
    fireEvent.click(screen.getByRole('button', { name: 'Replay Scan' }));
    finishScan();
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('ignores clicks while scanning', () => {
    render(<InspectionDesk pkg={first!} onNext={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Reveal Contents' }));
    fireEvent.click(screen.getByRole('button', { name: 'Scanning…' }));
    expect(screen.getByRole('button', { name: 'Scanning…' })).toBeTruthy();
  });

  it('plays the scan on reveal and replay, and the stamp only on the first reveal', () => {
    const engine = { play: vi.fn(), dispose: vi.fn() };
    render(
      <SoundProvider createEngine={() => engine} defaultEnabled>
        <InspectionDesk pkg={first!} onNext={() => {}} />
      </SoundProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Reveal Contents' }));
    finishScan();
    fireEvent.click(screen.getByRole('button', { name: 'Replay Scan' }));
    finishScan();

    expect(engine.play.mock.calls.map(([name]) => name)).toEqual(['scan', 'stamp', 'scan']);
  });

  it('rattles the wrapped package, escalates, and then plays dead', () => {
    const engine = { play: vi.fn(), dispose: vi.fn() };
    render(
      <SoundProvider createEngine={() => engine} defaultEnabled>
        <InspectionDesk pkg={first!} onNext={() => {}} />
      </SoundProvider>,
    );
    const rattleButton = screen.getByRole('button', { name: 'Rattle Package' });

    fireEvent.click(rattleButton);
    expect(screen.getByRole('complementary', { name: 'Rattle report number 1' }).textContent).toContain(first!.rattle);

    for (let i = 0; i < 5; i++) fireEvent.click(rattleButton);
    expect(screen.getByRole('complementary', { name: 'Rattle report number 6' }).textContent).toContain(
      'pretending to be asleep',
    );
    // Five shakes rattle; the sixth is met with silence.
    expect(engine.play.mock.calls.filter(([name]) => name === 'rattle')).toHaveLength(5);
  });

  it('rattles when the wrapped package itself is clicked, and not after the reveal', () => {
    render(<InspectionDesk pkg={first!} onNext={() => {}} />);

    fireEvent.click(screen.getByTestId('wrapped-layer'));
    expect(screen.getByRole('complementary', { name: 'Rattle report number 1' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Reveal Contents' }));
    expect(screen.queryByRole('complementary')).toBeNull();
    finishScan();

    expect(screen.queryByRole('button', { name: 'Rattle Package' })).toBeNull();
    fireEvent.click(screen.getByTestId('wrapped-layer'));
    expect(screen.queryByRole('complementary')).toBeNull();
  });
});
