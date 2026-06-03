import clsx from 'clsx';
import { type HTMLAttributes } from 'react';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: 'primary' | 'gray' | 'green' | 'amber' | 'red' | 'blue' | 'secondary';
}

const colors = {
  primary: 'bg-primary/10 text-primary uppercase tracking-wider text-[10px] font-bold',
  secondary: 'bg-secondary/10 text-secondary uppercase tracking-wider text-[10px] font-bold',
  gray: 'bg-surface-container text-on-surface-variant',
  green: 'bg-tertiary/10 text-tertiary',
  amber: 'bg-pending/10 text-warning',
  red: 'bg-error/10 text-error',
  blue: 'bg-secondary/10 text-secondary',
};

export function Badge({ color = 'gray', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        colors[color],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
