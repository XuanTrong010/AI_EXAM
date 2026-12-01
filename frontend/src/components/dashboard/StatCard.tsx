import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Badge } from '../ui/Badge';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  badgeText?: string;
  badgeVariant?: 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'mock';
  accentClass?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  badgeText,
  badgeVariant = 'neutral',
  accentClass = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {value}
          </p>
        </div>
        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', accentClass)}>
          {icon}
        </div>
      </div>
      {(subtitle || badgeText) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          {subtitle && (
            <span className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</span>
          )}
          {badgeText && <Badge variant={badgeVariant}>{badgeText}</Badge>}
        </div>
      )}
    </div>
  );
}
