import React from 'react';
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock,
  MinusCircle,
  XCircle,
} from 'lucide-react';
import type { ClaimStatus, FoundItemStatus, LostReportStatus } from '../../types';

type SemanticStatus =
  | FoundItemStatus
  | ClaimStatus
  | LostReportStatus
  | 'Matches'
  | 'Does Not Match';

interface StatusBadgeProps {
  status: SemanticStatus;
  size?: 'sm' | 'md';
}

const STATUS_STYLES: Record<
  SemanticStatus,
  { classes: string; icon: React.ComponentType<{ className?: string }> }
> = {
  Available: {
    classes:
      'text-emerald-700 bg-emerald-50 border-emerald-200/80 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800/70',
    icon: CheckCircle2,
  },
  'Pending Claim': {
    classes:
      'text-amber-700 bg-amber-50 border-amber-200/80 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800/70',
    icon: Clock,
  },
  Returned: {
    classes:
      'text-blue-700 bg-blue-50 border-blue-200/80 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-800/70',
    icon: CheckCircle2,
  },
  Disposed: {
    classes:
      'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700',
    icon: Archive,
  },
  Submitted: {
    classes:
      'text-amber-700 bg-amber-50 border-amber-200/80 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800/70',
    icon: Clock,
  },
  Approved: {
    classes:
      'text-emerald-700 bg-emerald-50 border-emerald-200/80 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800/70',
    icon: CheckCircle2,
  },
  Rejected: {
    classes:
      'text-rose-700 bg-rose-50 border-rose-200/80 dark:text-rose-300 dark:bg-rose-950/60 dark:border-rose-800/70',
    icon: XCircle,
  },
  Withdrawn: {
    classes:
      'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700',
    icon: MinusCircle,
  },
  Active: {
    classes:
      'text-blue-700 bg-blue-50 border-blue-200/80 dark:text-blue-300 dark:bg-blue-950/60 dark:border-blue-800/70',
    icon: Clock,
  },
  Matched: {
    classes:
      'text-indigo-700 bg-indigo-50 border-indigo-200/80 dark:text-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-800/70',
    icon: CheckCircle2,
  },
  Recovered: {
    classes:
      'text-emerald-700 bg-emerald-50 border-emerald-200/80 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800/70',
    icon: CheckCircle2,
  },
  Matches: {
    classes:
      'text-emerald-800 bg-emerald-50 border-emerald-300/80 dark:text-emerald-200 dark:bg-emerald-950/70 dark:border-emerald-700/80',
    icon: CheckCircle2,
  },
  'Does Not Match': {
    classes:
      'text-amber-800 bg-amber-50 border-amber-300/80 dark:text-amber-200 dark:bg-amber-950/70 dark:border-amber-700/80',
    icon: AlertTriangle,
  },
};

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.Available;
  const Icon = config.icon;
  const padding = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-nowrap shrink-0 ${padding} ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
