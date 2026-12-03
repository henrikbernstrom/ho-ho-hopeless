import type { ReactNode } from 'react';
import styles from './Stamp.module.css';

interface StampProps {
  children: ReactNode;
  tone?: 'red' | 'green';
  className?: string;
}

/** Rubber-stamp text treatment: slightly rotated, inked, double-bordered. */
export function Stamp({ children, tone = 'red', className }: StampProps) {
  return <span className={[styles.stamp, styles[tone], className].filter(Boolean).join(' ')}>{children}</span>;
}
