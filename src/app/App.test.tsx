import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
    expect(screen.getByText(/Packages awaiting inspection: 6/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Back to the Desk' }));
    expect(screen.getByRole('button', { name: 'Reveal Contents' })).toBeTruthy();
  });
});
