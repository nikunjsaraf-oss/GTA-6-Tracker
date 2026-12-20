/*
 * ============================================================================
 * FILE: src/components/common/GlassBadge.tsx — Small Colored Status Label Pill
 * ============================================================================
 * In plain English:
 *   A reusable mini label (like "Story 100%", "Unlocked", "Confirmed", or
 *   "Slot 1-2") with consistent colors so badges look unified across all views.
 * ============================================================================
 */
import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'amber' | 'info' | 'vice' | 'platinum';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-500/20',
  success: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  warning: 'bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/25',
  danger: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
  amber: 'bg-amber-500/14 text-amber-700 dark:text-amber-300 border-amber-500/25',
  info: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25',
  vice: 'bg-pink-500/12 text-pink-700 dark:text-pink-300 border-pink-500/25',
  platinum: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
};

export function GlassBadge({
  tone = 'neutral',
  children,
  className = '',
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
