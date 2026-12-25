/*
 * ============================================================================
 * FILE: src/components/common/OverlayFeedback.tsx — Frosted Toasts & Celebration
 * ============================================================================
 */
import { Award, CheckCircle2, Info, Sparkles, TriangleAlert, X } from 'lucide-react';
import type { ToastNotice } from '../../hooks/useTrackerState';
import { useShellScaleEffect } from '../ui/LiquidGlass';

const CONFETTI_DOTS = [
  { tx: '-88px', ty: '-74px', rot: '220deg', color: '#6366f1', delay: '0ms' },
  { tx: '86px', ty: '-82px', rot: '-200deg', color: '#38bdf8', delay: '40ms' },
  { tx: '-54px', ty: '-102px', rot: '160deg', color: '#f43f5e', delay: '20ms' },
  { tx: '52px', ty: '-108px', rot: '-180deg', color: '#f59e0b', delay: '60ms' },
  { tx: '-110px', ty: '-24px', rot: '260deg', color: '#10b981', delay: '50ms' },
  { tx: '108px', ty: '-30px', rot: '-240deg', color: '#ec4899', delay: '30ms' },
  { tx: '-36px', ty: '68px', rot: '140deg', color: '#a855f7', delay: '70ms' },
  { tx: '42px', ty: '64px', rot: '-150deg', color: '#22d3ee', delay: '80ms' },
  { tx: '0px', ty: '-118px', rot: '190deg', color: '#fbbf24', delay: '10ms' },
  { tx: '-94px', ty: '34px', rot: '210deg', color: '#fb7185', delay: '90ms' },
  { tx: '92px', ty: '38px', rot: '-210deg', color: '#34d399', delay: '65ms' },
  { tx: '0px', ty: '78px', rot: '120deg', color: '#818cf8', delay: '75ms' },
];

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastNotice[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-[max(0.75rem,env(safe-area-inset-top))] inset-x-3 sm:inset-x-auto sm:right-5 z-[90] flex flex-col items-center sm:items-end gap-2 pointer-events-none">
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
            className="liquid-glass-dock pointer-events-auto w-full max-w-sm rounded-2xl px-4 py-3 flex items-start gap-3 animate-fade-up"
          >
            <Icon className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${accent}`} />
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold leading-snug text-[var(--text-primary)]">{t.title}</div>
              {t.detail && (
                <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">
                  {t.detail}
                </div>
              )}
              {t.actionLabel && t.onAction && (
                <button
                  onClick={() => {
                    t.onAction?.();
                    onDismiss(t.id);
                  }}
                  className="mt-2 glass-primary px-3 py-1 text-[11px] font-semibold"
                >
                  {t.actionLabel}
                </button>
              )}
            </div>
            <button
              onClick={() => onDismiss(t.id)}
              className="rounded-full p-1 text-[var(--text-muted)] hover:bg-slate-500/12 transition"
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
  useShellScaleEffect(Boolean(celebration));
  if (!celebration) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-slate-950/42 dark:bg-black/60 backdrop-blur-md p-5 drawer-scrim-in"
      onClick={onClose}
    >
      <div
        className="relative glass-strong max-w-sm w-full rounded-[32px] p-8 text-center animate-fade-up overflow-visible"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-gradient-to-br from-indigo-500/20 via-pink-500/20 to-sky-500/20 border border-white/30 medal-pop">
          <Award className="h-10 w-10 text-amber-500 dark:text-amber-300" />
          {CONFETTI_DOTS.map((d, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="confetti-dot"
              style={
                {
                  backgroundColor: d.color,
                  animationDelay: d.delay,
                  '--tx': d.tx,
                  '--ty': d.ty,
                  '--rot': d.rot,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft-primary)] px-3 py-1 text-[11px] font-semibold text-[var(--accent-primary-ink)]">
          <Sparkles className="h-3.5 w-3.5" />
          Milestone Unlocked
        </div>
        <h2 className="mt-3 text-2xl font-bold tracking-tight">{celebration.title}</h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
          {celebration.subtitle}
        </p>
        <button
          onClick={onClose}
          className="mt-6 w-full glass-primary py-3 text-sm font-semibold"
        >
          Keep Exploring
        </button>
      </div>
    </div>
  );
}
