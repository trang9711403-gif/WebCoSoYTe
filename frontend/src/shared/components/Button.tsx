import { type ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'surface';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    'bg-primary text-on-primary hover:bg-primary/90 shadow-sm hover:shadow-md active:scale-[0.98]',
  secondary:
    'bg-secondary text-on-secondary hover:bg-secondary/90 shadow-sm hover:shadow-md active:scale-[0.98]',
  outline:
    'border border-primary/30 bg-surface-container text-primary hover:bg-surface-container-high',
  danger: 'bg-error text-white hover:bg-error/90 shadow-sm active:scale-[0.98]',
  ghost: 'text-on-surface-variant hover:bg-surface-container-low',
  surface:
    'bg-surface-container text-primary border border-primary/20 hover:bg-surface-container-high shadow-sm',
};

const sizes: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}
