import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { packages } from '../features/catalog';
import { App } from './App';

describe('App', () => {
  it('opens at the front door and enters the workshop once the door has swung open', () => {
    const { container } = render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Ho Ho Hopeless' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'New Package' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Enter the Workshop' }));
    // Still at the door while it opens.
    expect(screen.queryByRole('button', { name: 'Reveal Contents' })).toBeNull();

    fireEvent.animationEnd(container.querySelector('[data-opening] > div:nth-child(2)')!);
    expect(screen.getByRole('button', { name: 'Reveal Contents' })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('main'));
  });

  it('shows "What is this?" from the desk and returns to it', () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Enter the Workshop' }));
    fireEvent.animationEnd(container.querySelector('[data-opening] > div:nth-child(2)')!);

    fireEvent.click(screen.getByRole('button', { name: 'What is this?' }));
    expect(screen.getByRole('heading', { name: /Department of Unclaimed Goods/ })).toBeTruthy();
    expect(screen.getByText(`Packages awaiting inspection: ${packages.length}`, { exact: false })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Back to the Desk' }));
    expect(screen.getByRole('button', { name: 'Reveal Contents' })).toBeTruthy();
  });

  it('shows the packages in catalog order in demo mode', () => {
    const { container } = render(<App />);
    const demo = screen.getByRole('button', { name: 'Demo mode: Off' });
    fireEvent.click(demo);
    expect(demo.getAttribute('aria-pressed')).toBe('true');
    expect(demo.textContent).toBe('Demo mode: On');

    fireEvent.click(screen.getByRole('button', { name: 'Enter the Workshop' }));
    fireEvent.animationEnd(container.querySelector('[data-opening] > div:nth-child(2)')!);

    const firstLine = (index: number) => packages[index]!.rhyme.split('\n')[0]!;
    expect(screen.getByText(firstLine(0), { exact: false })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'New Package' }));
    expect(screen.getByText(firstLine(1), { exact: false })).toBeTruthy();
  });
});
