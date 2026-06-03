import { type ReactNode } from 'react';
import { AnimatedSection } from './AnimatedSection';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <AnimatedSection className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-on-surface md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-on-surface-variant">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </AnimatedSection>
  );
}
