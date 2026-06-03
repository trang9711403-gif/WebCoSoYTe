import clsx from 'clsx';
import { MaterialIcon } from './MaterialIcon';

type IconButtonVariant = 'edit' | 'delete' | 'view' | 'approve' | 'neutral';

interface IconButtonProps {
  icon: string;
  label: string;
  variant?: IconButtonVariant;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

const variantClass: Record<IconButtonVariant, string> = {
  edit: 'text-primary hover:bg-primary/10 hover:border-primary/25',
  delete: 'text-error hover:bg-error/10 hover:border-error/25',
  view: 'text-secondary hover:bg-secondary/10 hover:border-secondary/25',
  approve: 'text-tertiary hover:bg-tertiary/10 hover:border-tertiary/25',
  neutral: 'text-on-surface-variant hover:bg-surface-container hover:border-outline-variant',
};

export function IconButton({
  icon,
  label,
  variant = 'neutral',
  disabled,
  onClick,
  className,
}: IconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-outline-variant/40 bg-surface/80',
        'transition-all duration-200 hover:shadow-sm active:scale-95 disabled:cursor-not-allowed disabled:opacity-40',
        variantClass[variant],
        className,
      )}
    >
      <MaterialIcon name={icon} className="text-[20px] leading-none" />
    </button>
  );
}
