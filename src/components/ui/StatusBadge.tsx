import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  PauseCircle,
  PlayCircle,
  Info,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  const s = (status || '').toLowerCase();

  let tone = 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  let Icon = Info;

  if (
    s.includes('approved') ||
    s.includes('completed') ||
    s.includes('passed') ||
    s.includes('accepted') ||
    s.includes('paid') ||
    s.includes('active') ||
    s.includes('available') ||
    s.includes('delivered') ||
    s.includes('finalized') ||
    s.includes('resolved') ||
    s.includes('verified') ||
    s.includes('present') ||
    s.includes('settled') ||
    s.includes('ready') ||
    s.includes('received') ||
    s.includes('recorded')
  ) {
    tone = 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800';
    Icon = CheckCircle2;
  } else if (
    s.includes('running') ||
    s.includes('in progress') ||
    s.includes('in production') ||
    s.includes('in transit') ||
    s.includes('scheduled') ||
    s.includes('released') ||
    s.includes('confirmed') ||
    s.includes('reserved') ||
    s.includes('packed')
  ) {
    tone = 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800';
    Icon = PlayCircle;
  } else if (
    s.includes('pending') ||
    s.includes('partial') ||
    s.includes('awaiting') ||
    s.includes('setup') ||
    s.includes('review') ||
    s.includes('draft') ||
    s.includes('provisional') ||
    s.includes('rework') ||
    s.includes('low stock') ||
    s.includes('late') ||
    s.includes('maintenance') ||
    s.includes('negotiation') ||
    s.includes('conditional')
  ) {
    tone = 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
    Icon = Clock;
  } else if (
    s.includes('hold') ||
    s.includes('idle') ||
    s.includes('paused') ||
    s.includes('planned stop') ||
    s.includes('superseded')
  ) {
    tone = 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800';
    Icon = PauseCircle;
  } else if (
    s.includes('reject') ||
    s.includes('breakdown') ||
    s.includes('overdue') ||
    s.includes('down') ||
    s.includes('cancel') ||
    s.includes('lost') ||
    s.includes('absent') ||
    s.includes('critical')
  ) {
    tone = 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800';
    Icon = XCircle;
  } else if (s.includes('high') || s.includes('urgent') || s.includes('alert') || s.includes('shortage')) {
    tone = 'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
    Icon = AlertTriangle;
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
        tone,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {status}
    </span>
  );
};
