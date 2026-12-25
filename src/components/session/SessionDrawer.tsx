/*
 * ============================================================================
 * FILE: src/components/session/SessionDrawer.tsx — Frosted Session Sheet
 * ============================================================================
 */
import { useEffect, useState } from 'react';
import {
  Check,
  Minus,
  Play,
  Plus,
  Sparkles,
  Square,
  Timer,
  Trash2,
} from 'lucide-react';
import { CHECKLIST_MAP } from '../../data/checklist';
import type { TrackerState } from '../../types';
import { formatNumber } from '../../utils/format';
import { GlassBottomSheet, triggerHaptic } from '../ui/LiquidGlass';

interface SessionDrawerProps {
  open: boolean;
  onClose: () => void;
  state: TrackerState;
  storyPercent: number;
  trophiesUnlocked: number;
  onStartSession: () => void;
  onEndSession: () => void;
  onAutoFillBatch: () => void;
  onToggleFocusItem: (checklistId: string) => void;
  onSetChecklistValue: (checklistId: string, val: number) => void;
}

function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${hrs > 0 ? `${hrs}h ` : ''}${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

export function SessionDrawer({
  open,
  onClose,
  state,
  storyPercent,
  trophiesUnlocked,
  onStartSession,
  onEndSession,
  onAutoFillBatch,
  onToggleFocusItem,
  onSetChecklistValue,
}: SessionDrawerProps) {
  const [now, setNow] = useState(Date.now());
  const activeStart = state.session.activeStartedAt;

  useEffect(() => {
    if (!open || !activeStart) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [open, activeStart]);

  const elapsedMs = activeStart ? now - new Date(activeStart).getTime() : 0;
  const pctDelta =
    activeStart && typeof state.session.startStoryPercent === 'number'
      ? Math.round((storyPercent - state.session.startStoryPercent) * 10) / 10
      : 0;
  const trophyDelta =
    activeStart && typeof state.session.startTrophiesUnlocked === 'number'
      ? trophiesUnlocked - state.session.startTrophiesUnlocked
      : 0;

  const focusItems = state.session.focusChecklistIds
    .map((id) => CHECKLIST_MAP[id])
    .filter(Boolean);

  return (
    <GlassBottomSheet
      open={open}
      onClose={onClose}
      title="Tonight’s Session"
      subtitle="Focus queue & live timer"
      initialSnap="full"
    >
      <div className="space-y-4">
        <div className="glass-well rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
                <Timer className="h-3.5 w-3.5 text-rose-500" />
                {activeStart ? 'Session Active' : 'Ready to Play'}
              </div>
              <div className="text-3xl font-bold tracking-tight tabular-nums mt-0.5">
                {activeStart ? formatElapsed(elapsedMs) : '00m 00s'}
              </div>
            </div>
            {activeStart ? (
              <button
                onClick={() => {
                  triggerHaptic('success');
                  onEndSession();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-4 py-2.5 min-h-[42px] text-xs font-semibold text-white hover:bg-rose-600 transition active:scale-95"
              >
                <Square className="h-3 w-3 fill-current" /> End &amp; Log
              </button>
            ) : (
              <button
                onClick={() => {
                  triggerHaptic('light');
                  onStartSession();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2.5 min-h-[42px] text-xs font-semibold text-white hover:bg-emerald-600 transition active:scale-95"
              >
                <Play className="h-3 w-3 fill-current" /> Start
              </button>
            )}
          </div>
          {activeStart && (
            <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-hairline)]">
              <span>
                Story: <strong className="text-emerald-600 dark:text-emerald-400 tabular-nums">{pctDelta >= 0 ? `+${pctDelta}` : pctDelta}%</strong>
              </span>
              <span>
                Trophies: <strong className="text-sky-600 dark:text-sky-400 tabular-nums">{trophyDelta >= 0 ? `+${trophyDelta}` : trophyDelta}</strong>
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            Focus Queue ({focusItems.length})
          </span>
          <button
            onClick={onAutoFillBatch}
            className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary-ink)]"
          >
            <Sparkles className="h-3.5 w-3.5" /> Auto-Fill
          </button>
        </div>

        <div className="space-y-2.5">
          {focusItems.length === 0 ? (
            <div className="glass-well rounded-2xl p-6 text-center text-xs text-[var(--text-muted)] leading-relaxed">
              Your focus queue is empty. Tap <strong>Auto-Fill</strong> above or pin any task from Story 100%.
            </div>
          ) : (
            focusItems.map((item) => {
              const cur = state.checklist[item.id]?.current ?? 0;
              const done = Boolean(state.checklist[item.id]?.completed);
              const step = item.stepSize ?? 1;
              return (
                <div
                  key={item.id}
                  className={`glass-well rounded-2xl p-3.5 space-y-2.5 ${
                    done ? 'bg-emerald-500/10 border-emerald-500/25' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className={`text-sm font-semibold flex items-center gap-1.5 ${done ? 'line-through opacity-70' : ''}`}>
                        {done && <Check className="h-4 w-4 text-emerald-500 shrink-0" />}
                        <span className="truncate">{item.name}</span>
                      </div>
                      <div className="text-xs text-[var(--text-muted)] tabular-nums mt-0.5">
                        {formatNumber(cur, item.isCurrency)} / {formatNumber(item.requiredCount, item.isCurrency)} · {item.weightPercent}%
                      </div>
                    </div>
                    <button
                      onClick={() => onToggleFocusItem(item.id)}
                      className="rounded-full p-1.5 text-[var(--text-muted)] hover:text-rose-500 transition"
                      aria-label={`Remove ${item.name} from session`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        triggerHaptic('light');
                        onSetChecklistValue(item.id, cur - step);
                      }}
                      className="glass-pill h-10 w-10 flex items-center justify-center"
                      aria-label={`Decrease ${item.name}`}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        triggerHaptic('light');
                        onSetChecklistValue(item.id, cur + step);
                      }}
                      className="flex-1 glass-primary h-10 text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <Plus className="h-3.5 w-3.5" /> +{formatNumber(step, item.isCurrency)}
                    </button>
                    {!done && item.requiredCount >= 20 && !item.isCurrency && (
                      <button
                        onClick={() => {
                          triggerHaptic('light');
                          onSetChecklistValue(item.id, cur + 5);
                        }}
                        className="glass-pill h-10 px-3 text-xs font-semibold"
                      >
                        +5
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </GlassBottomSheet>
  );
}
