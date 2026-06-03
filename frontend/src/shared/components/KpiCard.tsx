import clsx from 'clsx';
import { MaterialIcon } from './MaterialIcon';

type KpiTone = 'primary' | 'tertiary' | 'warning' | 'secondary';

const toneMap: Record<KpiTone, { bg: string; text: string }> = {
  primary: { bg: 'bg-primary/15', text: 'text-primary' },
  tertiary: { bg: 'bg-tertiary/15', text: 'text-tertiary' },
  warning: { bg: 'bg-pending/15', text: 'text-warning' },
  secondary: { bg: 'bg-secondary/15', text: 'text-secondary' },
};

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: string;
  tone?: KpiTone;
  trend?: string;
  className?: string;
  delay?: number;
}

export function KpiCard({
  label,
  value,
  icon,
  tone = 'primary',
  trend,
  className,
  delay = 0,
}: KpiCardProps) {
  const colors = toneMap[tone];
  return (
    <div
      className={clsx(
        'flex items-center gap-4 rounded-lg border border-outline-variant bg-surface-container-lowest p-4 shadow-sm',
        'opacity-0 animate-slide-up transition-shadow hover:shadow-md',
        className,
      )}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
    >
      <div
        className={clsx(
          'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
          colors.bg,
          colors.text,
        )}
      >
        <MaterialIcon name={icon} filled />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-on-surface-variant">{label}</p>
        <p className="text-3xl font-semibold text-on-surface">{value}</p>
      </div>
      {trend && (
        <span className="rounded-full bg-tertiary/10 px-2 py-0.5 text-xs font-semibold text-tertiary">
          {trend}
        </span>
      )}
    </div>
  );
}
