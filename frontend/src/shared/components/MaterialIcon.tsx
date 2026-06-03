import clsx from 'clsx';

interface MaterialIconProps {
  name: string;
  filled?: boolean;
  className?: string;
}

export function MaterialIcon({ name, filled, className }: MaterialIconProps) {
  return (
    <span
      className={clsx(
        'material-symbols-outlined inline-flex select-none leading-none',
        filled && 'fill',
        className ?? 'text-[20px]',
      )}
    >
      {name}
    </span>
  );
}
