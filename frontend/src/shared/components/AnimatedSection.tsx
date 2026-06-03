import clsx from 'clsx';
import { type HTMLAttributes } from 'react';

interface AnimatedSectionProps extends HTMLAttributes<HTMLDivElement> {
  animation?: 'fade-in' | 'slide-up' | 'slide-in-left' | 'scale-in';
  delay?: number;
}

export function AnimatedSection({
  animation = 'slide-up',
  delay = 0,
  className,
  children,
  ...props
}: AnimatedSectionProps) {
  const animClass =
    animation === 'fade-in'
      ? 'animate-fade-in'
      : animation === 'slide-in-left'
        ? 'animate-slide-in-left'
        : animation === 'scale-in'
          ? 'animate-scale-in'
          : 'animate-slide-up';

  return (
    <div
      className={clsx('opacity-0', animClass, className)}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
      {...props}
    >
      {children}
    </div>
  );
}
