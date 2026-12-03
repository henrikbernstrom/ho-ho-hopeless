import type { ButtonHTMLAttributes, MouseEvent } from 'react';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  /**
   * Looks and acts disabled but stays focusable (uses aria-disabled), so keyboard focus
   * isn't lost while a button is temporarily unavailable.
   */
  inactive?: boolean;
}

export function Button({ variant = 'primary', inactive = false, className, type = 'button', onClick, ...rest }: ButtonProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (inactive) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      type={type}
      className={[styles.button, styles[variant], className].filter(Boolean).join(' ')}
      aria-disabled={inactive || undefined}
      onClick={handleClick}
      {...rest}
    />
  );
}
