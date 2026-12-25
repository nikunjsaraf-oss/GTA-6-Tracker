/*
 * ============================================================================
 * FILE: src/components/common/GlassBadge.tsx — Translucent Status Capsule
 * ============================================================================
 */
import type { ReactNode } from 'react';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'amber' | 'info' | 'vice' | 'platinum';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-500/10 text-[var(--text-secondary)] border-slate-500/12 dark:bg-white/8 dark:border-white/10',
  success: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
  warning: 'bg-orange-500/12 text-orange-700 dark:text-orange-300 border-orange-500/20',
  danger: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/20',
  amber: 'bg-amber-500/14 text-amber-700 dark:text-amber-300 border-amber-500/20',
  info: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/20',
  vice: 'bg-pink-500/12 text-pink-700 dark:text-pink-300 border-pink-500/20',
  platinum: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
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
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-4 whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
