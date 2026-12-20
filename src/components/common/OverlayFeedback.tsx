/*
 * ============================================================================
 * FILE: src/components/common/OverlayFeedback.tsx — Pop-up Notifications & Fanfare
 * ============================================================================
 * In plain English:
 *   Provides two feedback popups:
 *     1. Toast notifications (small temporary banners confirming saves, syncs,
 *        undo buttons, or warnings).
 *     2. Celebration modal (the big celebratory banner when you reach 100%
 *        Story Completion or earn the Platinum trophy).
 * ============================================================================
 */
import { Award, CheckCircle2, Info, Sparkles, TriangleAlert, X } from 'lucide-react';
import type { ToastNotice } from '../../hooks/useTrackerState';

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastNotice[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-18 sm:top-4 right-3 sm:right-5 z-50 flex flex-col gap-2 max-w-xs w-[calc(100vw-1.5rem)] pointer-events-none">
      {toasts.map((t) => {
        const Icon =
          t.tone === 'success'
            ? CheckCircle2
            : t.tone === 'warning'
              ? TriangleAlert
              : t.tone === 'milestone'
                ? Sparkles
                : Info;
        const accent =
          t.tone === 'success'
            ? 'text-emerald-500'
            : t.tone === 'warning'
              ? 'text-amber-500'
              : t.tone === 'milestone'
                ? 'text-pink-500'
                : 'text-sky-500';

        return (
          <div
            key={t.id}
            className="glass-panel-strong pointer-events-auto rounded-2xl px-3.5 py-2.5 flex items-start gap-2.5 animate-fade-up"
          >
            <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${accent}`} />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold leading-snug">{t.title}</div>
              {t.detail && (
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {t.detail}
                </div>
              )}
              {t.actionLabel && t.onAction && (
                <button
                  onClick={() => {
                    t.onAction?.();
                    onDismiss(t.id);
                  }}
                  className="mt-1.5 rounded-full bg-sky-500/18 border border-sky-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/25 transition"
                >
                  {t.actionLabel}
                </button>
              )}
            </div>
            <button
              onClick={() => onDismiss(t.id)}
              className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function CelebrationModal({
  celebration,
  onClose,
}: {
  celebration: { title: string; subtitle: string } | null;
  onClose: () => void;
}) {
  if (!celebration) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="glass-panel-strong max-w-md w-full rounded-[28px] p-8 text-center animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-rose-500/20 via-fuchsia-500/20 to-sky-500/20 border border-white/25">
          <Award className="h-8 w-8 text-rose-500 dark:text-rose-300" />
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
          <Sparkles className="h-3 w-3" />
          Milestone Unlocked
        </div>
        <h2 className="mt-3 text-2xl font-bold tracking-tight">{celebration.title}</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {celebration.subtitle}
        </p>
        <button
          onClick={onClose}
          className="mt-6 rounded-full bg-gradient-to-r from-rose-500 to-sky-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/20 hover:opacity-95 transition"
        >
          Keep Exploring Leonida
        </button>
      </div>
    </div>
  );
}
