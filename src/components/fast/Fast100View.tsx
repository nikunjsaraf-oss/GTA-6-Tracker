/*
 * Fast tab — one-task-at-a-time coach.
 * Breaks big checklist requirements into small chunks, mixes activity kinds
 * to avoid burnout, shows realistic time ranges, and dynamically assigns the
 * next chunk after Done / Skip / Partial. Progress syncs to checklist counts.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BellOff, Check, Clock, MapPin, Minus, Plus, RotateCcw, SlidersHorizontal, Smartphone, Sparkles, Undo2, Zap,
} from 'lucide-react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { DEFAULT_MAP_PINS } from '../../data/mapPins';
import type { RegionTag, TrackerState } from '../../types';
import { buildFastTaskQueue, formatMinutesCompact } from '../../utils/fastQueue';
import {
  pickNextChunk, updatePace,
  type ActivityKind, type FastHistoryEntry, type FastIntensity,
} from '../../utils/fastScheduler';
import type { TrackerAnalytics } from '../../utils/progress';
import { isPlatinumFocus, platinumChecklistIds, platinumStats } from '../../utils/focus';
import {
  analyseCoach, loadCoachMemory, recordCoachCompletion, recordCoachSkip, saveCoachMemory,
  type CoachMemory,
} from '../../utils/coach';
import { CoachCard } from '../coach/CoachCard';
import {
  GlassBottomSheet, GlassCard, GlassSegmentedControl, GlassToggle, LiquidProgressRing, triggerHaptic,
} from '../ui/LiquidGlass';

interface Fast100ViewProps {
  state: TrackerState;
  analytics: TrackerAnalytics;
  onToggleChecklistComplete: (id: string) => void;
  onSetValue: (id: string, value: number) => void;
  onSetEstimateOverride: (id: string, minutes: number | null) => void;
  onToggleSnoozeTask: (id: string) => void;
  onClearSnoozed: () => void;
  onSetCurrentRegion: (region: RegionTag) => void;
  onShowOnMap: (pinId: string) => void;
  onJumpToChecklist: (id: string) => void;
  canUndo: boolean;
  onUndo: () => void;
}

const REGIONS: RegionTag[] = ['Leonida Keys', 'Port Gellhorn', 'Vice City', 'Kelly County', 'Balsero', 'Ambrosia', 'Moreau', 'Statewide'];
const STORAGE_KEY = 'fast-coach-v1';

interface CoachState {
  history: FastHistoryEntry[];
  cooldownUntil: Record<string, number>;
  step: number;
  paceByKind: Partial<Record<ActivityKind, number>>;
  intensity: FastIntensity;
  sessionMinutes: number;
  sessionGain: number;
  sessionChunks: number;
  excludeCars: boolean;
  excludeHunting: boolean;
  excludeWeapons: boolean;
  excludeMainStory: boolean;
}

const DEFAULT_COACH: CoachState = {
  history: [], cooldownUntil: {}, step: 0, paceByKind: {},
  intensity: 'balanced', sessionMinutes: 60, sessionGain: 0, sessionChunks: 0,
  excludeCars: false, excludeHunting: false, excludeWeapons: false, excludeMainStory: false,
};

function loadCoach(): CoachState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_COACH;
    return { ...DEFAULT_COACH, ...(JSON.parse(raw) as Partial<CoachState>) };
  } catch {
    return DEFAULT_COACH;
  }
}

export function Fast100View({
  state, analytics, onSetValue, onClearSnoozed, onSetCurrentRegion, onShowOnMap, onJumpToChecklist, canUndo, onUndo,
}: Fast100ViewProps) {
  const [coach, setCoach] = useState<CoachState>(loadCoach);
  const [memory, setMemory] = useState<CoachMemory>(loadCoachMemory);
  const coachEnabled = state.settings.coachEnabled !== false;
  const analysis = useMemo(
    () => analyseCoach(state, analytics, { ...memory, sessionMinutesTarget: coach.sessionMinutes }),
    [state, analytics, memory, coach.sessionMinutes],
  );
  // Burnout protection: tired/burnout-risk forces chill chunk sizing.
  const effectiveIntensity: FastIntensity = coachEnabled && analysis.fatigueScore >= 45 ? 'chill' : coach.intensity;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [wakeLocked, setWakeLocked] = useState(false);
  useEffect(() => {
    if (!wakeLocked) return;
    let lock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> } };
    nav.wakeLock?.request('screen').then((l) => { lock = l; }).catch(() => setWakeLocked(false));
    return () => { void lock?.release().catch(() => undefined); };
  }, [wakeLocked]);
  const [partial, setPartial] = useState<number | null>(null);
  const shownAtRef = useRef<number>(Date.now());

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(coach)); } catch { /* private mode */ }
  }, [coach]);

  const currentRegion: RegionTag = state.fastCurrentRegion ?? 'Leonida Keys';
  const snoozedIds = useMemo(() => new Set(state.snoozedTaskIds ?? []), [state.snoozedTaskIds]);

  const tasks = useMemo(
    () => buildFastTaskQueue(CHECKLIST_ITEMS, state.checklist, DEFAULT_MAP_PINS, {
      currentChapter: state.settings.currentChapter,
      currentRegion,
      countyFilter: 'all',
      categoryFilter: 'all',
      excludeCars: coach.excludeCars,
      excludeHunting: coach.excludeHunting,
      excludeWeapons: coach.excludeWeapons,
      excludeMainStory: coach.excludeMainStory,
      currentChapterOnly: false,
      spoilerSafe: state.settings.spoilerFree,
      snoozedIds,
      overrides: state.fastEstimateOverrides,
    }),
    [state.checklist, state.settings.currentChapter, state.settings.spoilerFree, state.fastEstimateOverrides,
     currentRegion, coach.excludeCars, coach.excludeHunting, coach.excludeWeapons, coach.excludeMainStory, snoozedIds],
  );

  const platinum = isPlatinumFocus(state);
  const platinumIds = useMemo(
    () => (platinum ? platinumChecklistIds(state) : undefined),
    [platinum, state],
  );

  const current = useMemo(
    () => pickNextChunk(tasks, {
      intensity: effectiveIntensity, history: coach.history, paceByCategory: coachEnabled ? memory.paceByCategory : undefined,
      cooldownUntil: coach.cooldownUntil, step: coach.step, paceByKind: coach.paceByKind,
      platinumIds,
    }),
    [tasks, coach, platinumIds, memory, effectiveIntensity, coachEnabled],
  );

  const nextPreview = useMemo(() => {
    if (!current) return null;
    const hypothetical: FastHistoryEntry = {
      itemId: current.task.item.id, category: current.task.item.category, kind: current.kind,
      minutes: current.estimateMid, gainPercent: current.gainPercent, at: Date.now(),
    };
    return pickNextChunk(tasks, {
      intensity: effectiveIntensity, history: [...coach.history, hypothetical], paceByCategory: coachEnabled ? memory.paceByCategory : undefined,
      cooldownUntil: coach.cooldownUntil, step: coach.step + 1,
      paceByKind: coach.paceByKind, excludeItemId: current.task.item.id, platinumIds,
    });
  }, [tasks, coach, current, platinumIds]);

  useEffect(() => { shownAtRef.current = Date.now(); setPartial(null); }, [current?.task.item.id, coach.step]);

  const platStats = platinum ? platinumStats(state) : null;
  const currentPct = platStats ? platStats.percent : analytics.story100WeightedPercent;
  const sessionMinutesDone = coach.history.reduce((s, h) => s + h.minutes, 0);

  const recordAndAdvance = (doneCount: number) => {
    if (!current) return;
    const item = current.task.item;
    const actualMinutes = Math.min(180, Math.max(1, (Date.now() - shownAtRef.current) / 60000));
    // Only learn pace when the user plausibly spent time on it (>2 min on card).
    const learn = actualMinutes > 2 && doneCount > 0;
    if (doneCount > 0) {
      onSetValue(item.id, Math.min(item.requiredCount, current.task.current + doneCount));
    }
    if (doneCount > 0) {
      const entry = {
        itemId: item.id, category: item.category, kind: current.kind,
        minutes: current.estimateMid,
        gainPercent: item.weightPercent * (doneCount / item.requiredCount),
        at: Date.now(),
      };
      setMemory((m) => {
        const next = recordCoachCompletion(m, entry, learn ? actualMinutes : undefined, current.estimateMid);
        saveCoachMemory({ ...next, sessionMinutesTarget: coach.sessionMinutes });
        return next;
      });
    }
    setCoach((c) => ({
      ...c,
      step: c.step + 1,
      sessionChunks: c.sessionChunks + (doneCount > 0 ? 1 : 0),
      sessionGain: c.sessionGain + (doneCount > 0 ? item.weightPercent * (doneCount / item.requiredCount) : 0),
      history: doneCount > 0
        ? [...c.history.slice(-29), {
            itemId: item.id, category: item.category, kind: current.kind,
            minutes: current.estimateMid,
            gainPercent: item.weightPercent * (doneCount / item.requiredCount),
            at: Date.now(),
          }]
        : c.history,
      paceByKind: learn
        ? { ...c.paceByKind, [current.kind]: updatePace(c.paceByKind[current.kind] ?? 1, actualMinutes, current.estimateMid) }
        : c.paceByKind,
    }));
  };

  const skip = () => {
    if (!current) return;
    triggerHaptic('light');
    setMemory((m) => {
      const next = recordCoachSkip(m, {
        itemId: current.task.item.id, category: current.task.item.category, kind: current.kind, at: Date.now(),
      });
      saveCoachMemory(next);
      return next;
    });
    setCoach((c) => ({
      ...c,
      step: c.step + 1,
      cooldownUntil: { ...c.cooldownUntil, [current.task.item.id]: c.step + 4 },
    }));
  };

  const resetSession = () => setCoach((c) => ({ ...c, history: [], cooldownUntil: {}, step: 0, sessionGain: 0, sessionChunks: 0 }));

  return (
    <div className="space-y-4">
      <GlassCard className="p-4">
        <div className="flex items-center gap-4">
          <LiquidProgressRing percent={currentPct} size={84} strokeWidth={8} label={`${currentPct.toFixed(1)}%`} sublabel={platinum ? 'platinum' : 'now'} />
          <div className="flex-1 min-w-0 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div className="glass-well rounded-2xl px-2.5 py-2">
                <div className="text-[10px] font-medium text-[var(--text-muted)]">Session</div>
                <div className="text-sm font-bold tabular-nums">{coach.sessionChunks} chunks · +{coach.sessionGain.toFixed(2)}%</div>
              </div>
              <div className="glass-well rounded-2xl px-2.5 py-2">
                <div className="text-[10px] font-medium text-[var(--text-muted)]">Projected</div>
                <div className="text-sm font-bold tabular-nums text-[var(--accent-primary-ink)]">
                  {Math.min(100, currentPct + (current?.gainPercent ?? 0)).toFixed(1)}%
                </div>
              </div>
            </div>
            <div className="text-[11px] text-[var(--text-muted)] px-0.5 tabular-nums">
              {platStats ? `Platinum focus · ${platStats.remaining} trophies left · ~${formatMinutesCompact(platStats.etaMinutes)} to Platinum` : `~${formatMinutesCompact(sessionMinutesDone)} of ${formatMinutesCompact(coach.sessionMinutes)} session`} · one chunk at a time, mixed to avoid burnout
            </div>
          </div>
        </div>
      </GlassCard>

      <CoachCard state={state} analytics={analytics} compact />

      <div className="flex items-center gap-2">
        <label className="flex-1 min-w-0 glass-well rounded-full flex items-center gap-2 px-3 min-h-[44px]">
          <MapPin className="h-4 w-4 text-[var(--accent-secondary-ink)] shrink-0" />
          <select
            value={currentRegion}
            onChange={(e) => onSetCurrentRegion(e.target.value as RegionTag)}
            aria-label="Current region for travel time"
            className="w-full bg-transparent text-xs font-semibold outline-none truncate"
          >
            {REGIONS.map((r) => <option key={r} value={r}>From: {r}</option>)}
          </select>
        </label>
        <button
          type="button"
          onClick={() => { triggerHaptic('light'); setSettingsOpen(true); }}
          className="shrink-0 min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold glass-pill active:scale-95 transition"
        >
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </button>
        <button type="button" onClick={() => setWakeLocked((v) => !v)} aria-pressed={wakeLocked}
          className={`shrink-0 min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold glass-pill active:scale-95 transition ${wakeLocked ? 'text-[var(--accent-primary-ink)]' : ''}`}>
          <Smartphone className="h-4 w-4" /> {wakeLocked ? 'Awake' : 'Wake'}
        </button>
        {canUndo && (
          <button type="button" onClick={onUndo} aria-label="Undo last action"
            className="shrink-0 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full glass-pill active:scale-95 transition">
            <Undo2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {snoozedIds.size > 0 && (
        <div className="glass-well rounded-2xl px-3.5 py-2 flex items-center justify-between text-xs">
          <span className="text-[var(--text-muted)]">{snoozedIds.size} snoozed hidden</span>
          <button type="button" onClick={onClearSnoozed} className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary-ink)]">
            <RotateCcw className="h-3.5 w-3.5" /> Restore all
          </button>
        </div>
      )}

      {!current ? (
        <GlassCard className="p-6 text-center space-y-2">
          <div className="text-sm font-bold">Queue clear!</div>
          <p className="text-xs text-[var(--text-muted)]">Everything matching is done or excluded. Loosen exclusions in Filters.</p>
        </GlassCard>
      ) : (
        <GlassCard className="p-4 space-y-3 ring-1 ring-[var(--accent-primary)]/45">
          <div className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft-primary)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--accent-primary-ink)]">
            <Zap className="h-3 w-3" /> DO THIS NEXT · {current.kind.toUpperCase()}
          </div>
          <button
            type="button"
            onClick={() => onJumpToChecklist(current.task.item.id)}
            className="block text-left text-lg font-bold tracking-tight leading-snug"
          >
            {current.label}
          </button>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <span className="rounded-full bg-[var(--accent-soft-primary)] px-2 py-0.5 text-[var(--accent-primary-ink)] tabular-nums">
              +{current.gainPercent.toFixed(2)}%
            </span>
            <span className="inline-flex items-center gap-1 rounded-full glass-well px-2 py-0.5 tabular-nums">
              <Clock className="h-3 w-3" /> ~{current.estimateLow}–{current.estimateHigh} min
            </span>
            <span className="rounded-full glass-well px-2 py-0.5 text-[var(--text-muted)]">{current.task.primaryRegion}</span>
            <span className="rounded-full glass-well px-2 py-0.5 text-[var(--text-muted)] tabular-nums">
              {current.task.current.toLocaleString()}/{current.task.item.requiredCount.toLocaleString()} → {current.targetCount.toLocaleString()}
            </span>
          </div>

          <div className="h-2 rounded-full glass-well overflow-hidden" aria-hidden>
            <div
              className="h-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${Math.min(100, (current.targetCount / current.task.item.requiredCount) * 100)}%` }}
            />
          </div>

          {current.reasons.length > 0 && (
            <ul className="space-y-1 text-[11px] text-[var(--text-muted)]">
              {current.reasons.map((r) => (
                <li key={r} className="flex items-start gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--accent-secondary-ink)]" /> {r}
                </li>
              ))}
            </ul>
          )}

          {partial !== null && (
            <div className="glass-well rounded-2xl p-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold">Done so far</span>
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Decrease partial count" className="min-h-[44px] min-w-[44px] glass-pill inline-flex items-center justify-center"
                  onClick={() => setPartial(Math.max(0, partial - (current.task.item.isCurrency ? 25000 : 1)))}>
                  <Minus className="h-4 w-4" />
                </button>
                <span className="min-w-[64px] text-center text-sm font-bold tabular-nums">
                  {partial.toLocaleString()} / {current.chunkCount.toLocaleString()}
                </span>
                <button type="button" aria-label="Increase partial count" className="min-h-[44px] min-w-[44px] glass-pill inline-flex items-center justify-center"
                  onClick={() => setPartial(Math.min(current.chunkCount, partial + (current.task.item.isCurrency ? 25000 : 1)))}>
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { triggerHaptic('success'); recordAndAdvance(partial ?? current.chunkCount); }}
              className="flex-1 min-h-[48px] glass-primary inline-flex items-center justify-center gap-1.5 px-3 text-sm font-semibold active:scale-95 transition"
            >
              <Check className="h-4 w-4" /> {partial !== null ? 'Save partial & next' : 'Done — next task'}
            </button>
            {partial === null && (
              <button type="button" onClick={() => setPartial(Math.floor(current.chunkCount / 2))}
                className="min-h-[48px] glass-pill px-3.5 text-xs font-semibold active:scale-95 transition">
                Partial
              </button>
            )}
            {current.task.linkedPin && (
              <button type="button" onClick={() => onShowOnMap(current.task.linkedPin!.id)}
                className="min-h-[48px] glass-pill inline-flex items-center gap-1.5 px-3.5 text-xs font-semibold text-[var(--accent-secondary-ink)] active:scale-95 transition"
                aria-label={`Open ${current.task.item.name} on map`}>
                <MapPin className="h-4 w-4" /> Map
              </button>
            )}
            <button type="button" onClick={skip}
              className="min-h-[48px] min-w-[48px] glass-pill inline-flex items-center justify-center text-[var(--text-muted)] active:scale-95 transition"
              aria-label={`Skip ${current.task.item.name} for now`} title="Skip — cools down for a few tasks">
              <BellOff className="h-4 w-4" />
            </button>
          </div>
        </GlassCard>
      )}

      {nextPreview && (
        <div className="glass-well rounded-2xl px-3.5 py-2.5 text-xs text-[var(--text-muted)]">
          <span className="font-semibold text-[var(--text-secondary)]">After that: </span>
          {nextPreview.label} · ~{nextPreview.estimateLow}–{nextPreview.estimateHigh} min
        </div>
      )}

      <button type="button" onClick={resetSession} className="w-full min-h-[44px] glass-pill text-xs font-semibold">
        Reset session rhythm
      </button>

      <GlassBottomSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Fast 100% Filters" subtitle="Session, intensity & exclusions" initialSnap="full">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Session length</span>
            <GlassSegmentedControl fullWidth ariaLabel="Session length"
              options={[{ value: '30', label: '30m' }, { value: '60', label: '1h' }, { value: '120', label: '2h' }]}
              value={String(coach.sessionMinutes)}
              onChange={(v) => setCoach((c) => ({ ...c, sessionMinutes: Number(v) }))} />
          </div>
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Intensity (chunk size)</span>
            <GlassSegmentedControl fullWidth ariaLabel="Intensity"
              options={[{ value: 'chill', label: 'Chill' }, { value: 'balanced', label: 'Balanced' }, { value: 'grind', label: 'Grind' }]}
              value={coach.intensity}
              onChange={(v) => setCoach((c) => ({ ...c, intensity: v as FastIntensity }))} />
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            <GlassToggle label="Exclude cars & races" checked={coach.excludeCars} onChange={(v) => setCoach((c) => ({ ...c, excludeCars: v }))} />
            <GlassToggle label="Exclude hunting & wildlife" checked={coach.excludeHunting} onChange={(v) => setCoach((c) => ({ ...c, excludeHunting: v }))} />
            <GlassToggle label="Exclude weapons & robberies" checked={coach.excludeWeapons} onChange={(v) => setCoach((c) => ({ ...c, excludeWeapons: v }))} />
            <GlassToggle label="Exclude main story" checked={coach.excludeMainStory} onChange={(v) => setCoach((c) => ({ ...c, excludeMainStory: v }))} />
          </div>
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
            Estimates are ranges for one chunk (travel + setup included), recalibrated per unit and
            adjusted by your actual pace over time. Big requirements are split; kinds rotate so you
            never grind one thing back-to-back.
          </p>
        </div>
      </GlassBottomSheet>
    </div>
  );
}
