import React from 'react';
import { cn } from '@/lib/utils';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  accent?: 'steel' | 'copper' | 'success' | 'warning' | 'danger' | 'info';
  onClick?: () => void;
  className?: string;
}

const ACCENT_MAP: Record<NonNullable<KpiCardProps['accent']>, string> = {
  steel: 'border-l-[#245578] dark:border-l-[#80BCE6]',
  copper: 'border-l-[#C66D37] dark:border-l-[#F2A66F]',
  success: 'border-l-[#218359] dark:border-l-[#82DDB0]',
  warning: 'border-l-[#B66A0B] dark:border-l-[#F4C77C]',
  danger: 'border-l-[#BB343F] dark:border-l-[#F5A1A6]',
  info: 'border-l-[#2878A7] dark:border-l-[#86C9F6]',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  accent = 'steel',
  onClick,
  className,
}) => {
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
      className={cn(
        'rounded-lg border border-l-4 bg-card p-4 shadow-sm transition-colors',
        ACCENT_MAP[accent],
        onClick && 'cursor-pointer hover:bg-secondary/40',
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
        {icon && <div className="text-muted-foreground shrink-0">{icon}</div>}
      </div>
      <div className="mt-2 font-heading text-2xl font-semibold tracking-tight tabular-nums text-foreground">
        {value}
      </div>
      {subtitle && <p className="mt-1 text-xs text-muted-foreground truncate">{subtitle}</p>}
    </div>
  );
};
