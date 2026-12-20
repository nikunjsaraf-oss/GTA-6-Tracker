/*
 * ============================================================================
 * FILE: src/components/session/SessionDrawer.tsx — Play Session Timer & Focus Queue
 * ============================================================================
 * In plain English:
 *   A slide-over drawer you can keep open while actually playing GTA VI.
 *   Tracks how long your current gaming session has lasted, lets you pin up to
 *   a handful of focus tasks for tonight, adjust counters fast, and auto-logs
 *   your progress summary into your Journal when you end the session.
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
  X,
} from 'lucide-react';
import { CHECKLIST_MAP } from '../../data/checklist';
import type { TrackerState } from '../../types';
import { formatNumber } from '../../utils/format';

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

  if (!open) return null;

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
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass-panel-strong w-full max-w-md h-full flex flex-col p-5 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-500/15">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500">
              <Timer className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">Tonight&apos;s Session</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Focus queue &amp; live auto-logged timer
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-500/10"
            aria-label="Close session drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Timer Card */}
        <div className="mt-4 glass-subtle rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                {activeStart ? 'Session Active' : 'Ready to Play'}
              </div>
              <div className="text-2xl font-bold tracking-tight tabular-nums mt-0.5">
                {activeStart ? formatElapsed(elapsedMs) : '00m 00s'}
              </div>
            </div>
            {activeStart ? (
              <button
                onClick={onEndSession}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 transition"
              >
                <Square className="h-3 w-3 fill-current" /> End &amp; Log
              </button>
            ) : (
              <button
                onClick={onStartSession}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition"
              >
                <Play className="h-3 w-3 fill-current" /> Start Session
              </button>
            )}
          </div>
          {activeStart && (
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-500/10">
              <span>
                Story: <strong className="text-emerald-600 dark:text-emerald-400 tabular-nums">{pctDelta >= 0 ? `+${pctDelta}` : pctDelta}%</strong>
              </span>
              <span>
                Trophies: <strong className="text-sky-600 dark:text-sky-300 tabular-nums">{trophyDelta >= 0 ? `+${trophyDelta}` : trophyDelta}</strong>
              </span>
            </div>
          )}
        </div>

        {/* Focus Queue */}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Focus Queue ({focusItems.length})
          </span>
          <button
            onClick={onAutoFillBatch}
            className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-sky-600 dark:text-sky-300"
          >
            <Sparkles className="h-3 w-3" /> Auto-Fill Best ROI
          </button>
        </div>

        <div className="mt-2.5 flex-1 overflow-y-auto space-y-2 pr-0.5">
          {focusItems.length === 0 ? (
            <div className="glass-subtle rounded-2xl p-6 text-center text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Your focus queue is empty. Tap <strong>Auto-Fill Best ROI</strong> above or pin any item from <strong>Story 100%</strong>.
            </div>
          ) : (
            focusItems.map((item) => {
              const cur = state.checklist[item.id]?.current ?? 0;
              const done = Boolean(state.checklist[item.id]?.completed);
              const step = item.stepSize ?? 1;
              return (
                <div
                  key={item.id}
                  className={`glass-subtle rounded-2xl p-3 space-y-2 ${
                    done ? 'bg-emerald-500/10 border-emerald-500/25' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className={`text-xs font-bold flex items-center gap-1.5 ${done ? 'line-through opacity-75' : ''}`}>
                        {done && <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />}
                        <span className="truncate">{item.name}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 tabular-nums mt-0.5">
                        {formatNumber(cur, item.isCurrency)} / {formatNumber(item.requiredCount, item.isCurrency)} · {item.weightPercent}% weight
                      </div>
                    </div>
                    <button
                      onClick={() => onToggleFocusItem(item.id)}
                      className="rounded-full p-1 text-slate-400 hover:text-rose-500"
                      aria-label={`Remove ${item.name} from session`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onSetChecklistValue(item.id, cur - step)}
                      className="glass-pill h-8 w-8 rounded-full flex items-center justify-center"
                      aria-label={`Decrease ${item.name}`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onSetChecklistValue(item.id, cur + step)}
                      className="flex-1 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-950 h-8 text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <Plus className="h-3.5 w-3.5" /> +{formatNumber(step, item.isCurrency)}
                    </button>
                    {!done && item.requiredCount >= 20 && !item.isCurrency && (
                      <button
                        onClick={() => onSetChecklistValue(item.id, cur + 5)}
                        className="glass-pill h-8 px-2.5 rounded-full text-[11px] font-semibold"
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
    </div>
  );
}
