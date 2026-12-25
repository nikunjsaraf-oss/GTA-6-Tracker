/*
 * ============================================================================
 * FILE: src/components/play/PlayModeView.tsx — One-Thumb Play Mode (§1.2)
 * ============================================================================
 * In plain English:
 *   Built specifically for one-handed iPhone use beside a PS5 controller:
 *     - Giant >=56px check-off targets.
 *     - Optional Screen Wake Lock so your phone stays awake while playing.
 *     - Haptic tick on check-off (navigator.vibrate when supported).
 *     - Last-5-actions strip with instant one-tap Undo.
 *     - Quick swipe-ready tabs to jump straight to Map or Trophies.
 * ============================================================================
 */
import { useEffect, useState } from 'react';
import { Check, MapPin, Minus, Plus, Smartphone, Trophy, Undo2, Zap } from 'lucide-react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import type { NavSection, TrackerState } from '../../types';
import { formatNumber } from '../../utils/format';
import { findPinForChecklist } from '../../data/mapPins';
import { GlassCard, LiquidProgressRing } from '../ui/LiquidGlass';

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

  const vibrate = () => {
    if (state.settings.soundEnabled === false) return;
    try {
      navigator.vibrate?.(12);
    } catch {
      // Ignore on unsupported browsers (iOS Safari)
    }
  };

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
    <div className="space-y-4 animate-fade-up max-w-xl mx-auto">
      {/* Compact Sticky Co-Pilot Strip */}
      <GlassCard className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <LiquidProgressRing percent={storyPercent} size={58} strokeWidth={6} label={`${storyPercent.toFixed(0)}%`} />
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary-ink)]">
              <Zap className="h-3 w-3" /> Play Mode
            </div>
            <div className="text-sm font-bold truncate tabular-nums">
              {trophiesUnlocked}/{trophiesTotal} Trophies · {remaining.length}+ Left
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setWakeLocked((v) => !v)}
            className={`min-h-[44px] px-3 rounded-full text-[11px] font-semibold border transition inline-flex items-center gap-1.5 ${
              wakeLocked
                ? 'bg-emerald-500/20 border-emerald-500/45 text-emerald-500'
                : 'liquid-glass-pill text-[var(--text-secondary)]'
            }`}
            title="Keep screen awake while playing"
          >
            <Smartphone className="h-3.5 w-3.5" />
            {wakeLocked ? 'Awake' : 'Sleep OK'}
          </button>
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="min-h-[44px] min-w-[44px] rounded-full liquid-glass-pill inline-flex items-center justify-center text-[var(--accent-primary-ink)]"
              aria-label="Undo last action"
            >
              <Undo2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </GlassCard>

      {/* Quick Switch Pills */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="liquid-glass-pill min-h-[52px] rounded-2xl flex items-center justify-center gap-2 text-xs font-bold"
        >
          <MapPin className="h-4 w-4 text-[var(--accent-secondary-ink)]" />
          Open Map
        </button>
        <button
          type="button"
          onClick={() => onNavigate('trophies')}
          className="liquid-glass-pill min-h-[52px] rounded-2xl flex items-center justify-center gap-2 text-xs font-bold"
        >
          <Trophy className="h-4 w-4 text-[var(--accent-primary-ink)]" />
          Trophies ({trophiesUnlocked}/{trophiesTotal})
        </button>
      </div>

      {/* Giant >=56px Check-off Cards */}
      <div className="space-y-2.5">
        {remaining.map((item) => {
          const cur = state.checklist[item.id]?.current ?? 0;
          const step = item.stepSize ?? 1;
          const pin = findPinForChecklist(item.id);
          return (
            <GlassCard key={item.id} className="p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold truncate">{item.name}</div>
                  <div className="text-xs text-[var(--text-muted)] tabular-nums">
                    {formatNumber(cur, item.isCurrency)} / {formatNumber(item.requiredCount, item.isCurrency)} {item.unit} · {item.weightPercent}%
                  </div>
                </div>
                {pin && (
                  <button
                    type="button"
                    onClick={() => onShowOnMap(pin.id)}
                    className="min-h-[44px] min-w-[44px] rounded-full liquid-glass-pill flex items-center justify-center text-[var(--accent-secondary-ink)]"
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
                        vibrate();
                        onSetValue(item.id, Math.max(0, cur - step));
                      }}
                      className="min-h-[56px] min-w-[56px] rounded-2xl liquid-glass-pill flex items-center justify-center active:scale-95 transition"
                      aria-label={`Decrease ${item.name}`}
                    >
                      <Minus className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        vibrate();
                        onSetValue(item.id, Math.min(item.requiredCount, cur + step));
                      }}
                      className="flex-1 min-h-[56px] rounded-2xl bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] font-bold text-base inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
                    >
                      <Plus className="h-5 w-5" />
                      +{step}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    vibrate();
                    onToggleComplete(item.id);
                  }}
                  className={`${item.isNumerical ? 'min-w-[84px]' : 'flex-1'} min-h-[56px] rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-bold text-xs inline-flex items-center justify-center gap-1 active:scale-95 transition`}
                >
                  <Check className="h-4 w-4" />
                  Done
                </button>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Last 5 Actions Strip */}
      {recent5.length > 0 && (
        <GlassCard className="p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Last 5 Actions
            </span>
            {canUndo && (
              <button type="button" onClick={onUndo} className="text-[11px] font-semibold text-[var(--accent-primary-ink)]">
                Undo last
              </button>
            )}
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {recent5.map((h) => (
              <span
                key={h.id}
                className="shrink-0 rounded-full liquid-glass-pill px-2.5 py-1 text-[11px] font-medium whitespace-nowrap"
              >
                {h.title}
              </span>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}
