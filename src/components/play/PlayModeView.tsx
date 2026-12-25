/*
 * ============================================================================
 * FILE: src/components/play/PlayModeView.tsx — One-Hand Liquid Play Mode
 * ============================================================================
 */
import { useEffect, useState } from 'react';
import { Check, MapPin, Minus, Plus, Smartphone, Trophy, Undo2 } from 'lucide-react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import type { NavSection, TrackerState } from '../../types';
import { formatNumber } from '../../utils/format';
import { findPinIdForChecklist } from '../../data/pinLinks';
import { GlassCard, LiquidProgressRing, triggerHaptic } from '../ui/LiquidGlass';

interface PlayModeViewProps {
  state: TrackerState;
  storyPercent: number;
  trophiesUnlocked: number;
  trophiesTotal: number;
  canUndo: boolean;
  onUndo: () => void;
  onSetValue: (itemId: string, val: number) => void;
  onToggleComplete: (itemId: string) => void;
  onNavigate: (section: NavSection) => void;
  onShowOnMap: (pinId: string) => void;
}

export function PlayModeView({
  state,
  storyPercent,
  trophiesUnlocked,
  trophiesTotal,
  canUndo,
  onUndo,
  onSetValue,
  onToggleComplete,
  onNavigate,
  onShowOnMap,
}: PlayModeViewProps) {
  const [wakeLocked, setWakeLocked] = useState(false);

  useEffect(() => {
    let sentinel: { release?: () => Promise<void> } | null = null;
    if (!wakeLocked) return;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    nav.wakeLock
      ?.request('screen')
      .then((s) => {
        sentinel = s;
      })
      .catch(() => setWakeLocked(false));
    return () => {
      sentinel?.release?.().catch(() => undefined);
    };
  }, [wakeLocked]);

  const remaining = CHECKLIST_ITEMS.filter((c) => !state.checklist[c.id]?.completed).slice(0, 10);
  const recent5 = state.history.slice(0, 5);

  return (
    <div className="space-y-4 max-w-xl mx-auto">
      <GlassCard className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <LiquidProgressRing percent={storyPercent} size={62} strokeWidth={6} label={`${storyPercent.toFixed(0)}%`} />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[var(--accent-primary-ink)]">Active Session</div>
            <div className="text-sm font-bold truncate tabular-nums">
              {trophiesUnlocked}/{trophiesTotal} Trophies
            </div>
            <div className="text-xs text-[var(--text-muted)] tabular-nums">
              {remaining.length}+ goals remaining
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setWakeLocked((v) => !v);
            }}
            className={`min-h-[42px] px-3.5 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
              wakeLocked
                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-600 dark:text-emerald-300'
                : 'glass-pill text-[var(--text-secondary)]'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            {wakeLocked ? 'Awake' : 'Wake'}
          </button>
          {canUndo && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onUndo();
              }}
              className="min-h-[42px] min-w-[42px] rounded-full glass-pill inline-flex items-center justify-center text-[var(--accent-primary-ink)]"
              aria-label="Undo last action"
            >
              <Undo2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </GlassCard>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="glass-card bento-interactive min-h-[52px] rounded-2xl flex items-center justify-center gap-2 text-xs font-semibold"
        >
          <MapPin className="h-4 w-4 text-[var(--accent-secondary-ink)]" />
          Open Map
        </button>
        <button
          type="button"
          onClick={() => onNavigate('trophies')}
          className="glass-card bento-interactive min-h-[52px] rounded-2xl flex items-center justify-center gap-2 text-xs font-semibold"
        >
          <Trophy className="h-4 w-4 text-amber-500" />
          Trophies ({trophiesUnlocked})
        </button>
      </div>

      <div className="space-y-3">
        {remaining.map((item) => {
          const cur = state.checklist[item.id]?.current ?? 0;
          const step = item.stepSize ?? 1;
          const pinId = findPinIdForChecklist(item.id);
          return (
            <GlassCard key={item.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-bold tracking-tight truncate">{item.name}</div>
                  <div className="text-xs text-[var(--text-muted)] tabular-nums mt-0.5">
                    {formatNumber(cur, item.isCurrency)} / {formatNumber(item.requiredCount, item.isCurrency)} · {item.weightPercent}%
                  </div>
                </div>
                {pinId && (
                  <button
                    type="button"
                    onClick={() => onShowOnMap(pinId)}
                    className="min-h-[44px] min-w-[44px] rounded-full glass-pill flex items-center justify-center text-[var(--accent-secondary-ink)]"
                    aria-label={`Show ${item.name} on map`}
                  >
                    <MapPin className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                {item.isNumerical && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        onSetValue(item.id, Math.max(0, cur - step));
                      }}
                      className="min-h-[56px] min-w-[56px] rounded-2xl glass-well flex items-center justify-center active:scale-92 transition"
                      aria-label={`Decrease ${item.name}`}
                    >
                      <Minus className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        onSetValue(item.id, Math.min(item.requiredCount, cur + step));
                      }}
                      className="flex-1 min-h-[56px] rounded-2xl glass-primary font-semibold text-base inline-flex items-center justify-center gap-1.5"
                    >
                      <Plus className="h-5 w-5" />
                      +{step}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('success');
                    onToggleComplete(item.id);
                  }}
                  className={`${item.isNumerical ? 'min-w-[84px]' : 'flex-1'} min-h-[56px] rounded-2xl border border-emerald-500/30 bg-emerald-500/14 text-emerald-700 dark:text-emerald-300 font-semibold text-sm inline-flex items-center justify-center gap-1.5 active:scale-95 transition`}
                >
                  <Check className="h-4.5 w-4.5" />
                  Done
                </button>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {recent5.length > 0 && (
        <GlassCard className="p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Recent Actions</span>
            {canUndo && (
              <button type="button" onClick={onUndo} className="text-xs font-semibold text-[var(--accent-primary-ink)]">
                Undo last
              </button>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {recent5.map((h) => (
              <span key={h.id} className="shrink-0 rounded-full glass-well px-3 py-1.5 text-xs font-medium whitespace-nowrap">
                {h.title}
              </span>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
