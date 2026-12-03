import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { packages } from '../../catalog';
import { InspectionDesk } from './InspectionDesk';

const [first, second] = packages;

function finishScan() {
  fireEvent.animationEnd(screen.getByTestId('xray-layer'));
}

describe('InspectionDesk', () => {
  it('reveals the contents only after the scan finishes', () => {
    const onScanningChange = vi.fn();
    render(<InspectionDesk pkg={first!} onNext={() => {}} onScanningChange={onScanningChange} />);

    expect(screen.getByText('Form a guess in your head.')).toBeTruthy();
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
});
