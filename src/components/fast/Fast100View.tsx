/*
 * ============================================================================
 * FILE: src/components/fast/Fast100View.tsx — "Fast 100%" ROI Optimizer Tab
 * ============================================================================
 * Ranks every incomplete checklist requirement by weighted % gain per minute
 * (including travel overhead from the player's current county/region), runs
 * an exact 0/1 dynamic programming knapsack session planner (30m/1h/2h/4h)
 * ordered with nearest-neighbor + 2-opt route polish, and supports per-item
 * editable time estimates, snoozing, undo, and instant cross-view sync.
 * ============================================================================
 */
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellOff,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  MapPin,
  Pencil,
  RotateCcw,
  Route,
  SlidersHorizontal,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { DEFAULT_MAP_PINS } from '../../data/mapPins';
import type { RegionTag, TrackerState } from '../../types';
import {
  buildFastTaskQueue,
  type FastTaskEntry,
  formatMinutesCompact,
  groupFastQueue,
  solveKnapsackSession,
} from '../../utils/fastQueue';
import type { TrackerAnalytics } from '../../utils/progress';
import {
  GlassBottomSheet,
  GlassCard,
  GlassSegmentedControl,
  GlassToggle,
  LiquidProgressRing,
  triggerHaptic,
} from '../ui/LiquidGlass';

interface Fast100ViewProps {
  state: TrackerState;
  analytics: TrackerAnalytics;
  onToggleChecklistComplete: (id: string) => void;
  onSetEstimateOverride: (id: string, minutes: number | null) => void;
  onToggleSnoozeTask: (id: string) => void;
  onClearSnoozed: () => void;
  onSetCurrentRegion: (region: RegionTag) => void;
  onShowOnMap: (pinId: string) => void;
  onJumpToChecklist: (id: string) => void;
}

const REGIONS: RegionTag[] = [
  'Leonida Keys',
  'Port Gellhorn',
  'Vice City',
  'Kelly County',
  'Balsero',
  'Ambrosia',
  'Moreau',
  'Statewide',
];

const BUDGET_OPTIONS = [
  { value: '30', label: '30m' },
  { value: '60', label: '1h' },
  { value: '120', label: '2h' },
  { value: '240', label: '4h' },
];

const DIFFICULTY_STYLES = {
  easy: 'bg-emerald-500/14 text-emerald-600 dark:text-emerald-300',
  medium: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
  hard: 'bg-rose-500/15 text-rose-600 dark:text-rose-300',
};

export function Fast100View({
  state,
  analytics,
  onToggleChecklistComplete,
  onSetEstimateOverride,
  onToggleSnoozeTask,
  onClearSnoozed,
  onSetCurrentRegion,
  onShowOnMap,
  onJumpToChecklist,
}: Fast100ViewProps) {
  const [budgetStr, setBudgetStr] = useState('60');
  const [countyFilter, setCountyFilter] = useState<RegionTag | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [excludeCars, setExcludeCars] = useState(false);
  const [excludeHunting, setExcludeHunting] = useState(false);
  const [excludeWeapons, setExcludeWeapons] = useState(false);
  const [excludeMainStory, setExcludeMainStory] = useState(false);
  const [currentChapterOnly, setCurrentChapterOnly] = useState(false);
  const [spoilerSafe, setSpoilerSafe] = useState(state.settings.spoilerFree);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<FastTaskEntry | null>(null);
  const [draftMinutes, setDraftMinutes] = useState('');

  const currentRegion: RegionTag = state.fastCurrentRegion ?? 'Leonida Keys';
  const snoozedIds = useMemo(() => new Set(state.snoozedTaskIds ?? []), [state.snoozedTaskIds]);
  const budgetMinutes = Number(budgetStr) || 60;

  const categories = useMemo(
    () => Array.from(new Set(CHECKLIST_ITEMS.map((c) => c.category))),
    []
  );

  const rankedQueue = useMemo(
    () =>
      buildFastTaskQueue(CHECKLIST_ITEMS, state.checklist, DEFAULT_MAP_PINS, {
        currentChapter: state.settings.currentChapter,
        currentRegion,
        countyFilter,
        categoryFilter,
        excludeCars,
        excludeHunting,
        excludeWeapons,
        excludeMainStory,
        currentChapterOnly,
        spoilerSafe,
        snoozedIds,
        overrides: state.fastEstimateOverrides,
      }),
    [
      state.checklist,
      state.settings.currentChapter,
      state.fastEstimateOverrides,
      currentRegion,
      countyFilter,
      categoryFilter,
      excludeCars,
      excludeHunting,
      excludeWeapons,
      excludeMainStory,
      currentChapterOnly,
      spoilerSafe,
      snoozedIds,
    ]
  );

  const groups = useMemo(() => groupFastQueue(rankedQueue), [rankedQueue]);

  const sessionPlan = useMemo(
    () => solveKnapsackSession(rankedQueue, budgetMinutes, currentRegion),
    [rankedQueue, budgetMinutes, currentRegion]
  );

  const currentPct = analytics.story100WeightedPercent;
  const queueGainPct = rankedQueue.reduce((s, t) => s + t.gainPercent, 0);
  const projectedAfterQueue = Math.min(100, currentPct + queueGainPct);
  const projectedAfterSession = Math.min(100, currentPct + sessionPlan.totalGainPercent);
  const totalRemainingMinutes = rankedQueue.reduce((s, t) => s + t.baseRemainingMinutes, 0);

  // Derive pace from progressHistory when >=2 points span >=10 min; otherwise show est. time directly
  const paceSummary = useMemo(() => {
    const hist = state.progressHistory;
    if (hist.length >= 2) {
      const first = hist[0];
      const last = hist[hist.length - 1];
      const hours = (Date.parse(last.timestamp) - Date.parse(first.timestamp)) / 3_600_000;
      const gained = last.storyPercent - first.storyPercent;
      if (hours >= 0.16 && gained > 0.2) {
        const pctPerHr = gained / hours;
        const etaMin = ((100 - currentPct) / pctPerHr) * 60;
        return { label: `~${formatMinutesCompact(etaMin)}`, detail: `at ${pctPerHr.toFixed(1)}%/hr` };
      }
    }
    return {
      label: totalRemainingMinutes > 0 ? `~${formatMinutesCompact(totalRemainingMinutes)}` : 'Done!',
      detail: 'est. remaining',
    };
  }, [state.progressHistory, currentPct, totalRemainingMinutes]);

  const activeFilterCount =
    (countyFilter !== 'all' ? 1 : 0) +
    (categoryFilter !== 'all' ? 1 : 0) +
    (excludeCars ? 1 : 0) +
    (excludeHunting ? 1 : 0) +
    (excludeWeapons ? 1 : 0) +
    (excludeMainStory ? 1 : 0) +
    (currentChapterOnly ? 1 : 0);

  const openEditor = (task: FastTaskEntry) => {
    setEditingTask(task);
    setDraftMinutes(String(task.totalEstMinutes));
  };

  const renderTaskCard = (task: FastTaskEntry, hero = false) => {
    const isSpoilerHidden =
      spoilerSafe &&
      (task.item.missableRisk === 'story_decision' ||
        (task.item.id === 'main-story' && task.item.chapter > state.settings.currentChapter));
    const displayName = isSpoilerHidden ? `${task.item.category} Task` : task.item.name;
    const riskWarn =
      task.item.missableRisk === 'confirmed_missable' || task.item.missableRisk === 'time_sensitive';
    const hasPrereq =
      task.item.prerequisites.length > 0 &&
      !/^None/i.test(task.item.prerequisites[0]);

    return (
      <div
        key={task.item.id}
        className={`glass-card rounded-[22px] p-3.5 space-y-2.5 transition ${
          hero ? 'ring-1 ring-[var(--accent-primary)]/45 shadow-[0_14px_38px_-14px_rgba(99,102,241,0.35)]' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            {hero && (
              <div className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft-primary)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--accent-primary-ink)] mb-1.5">
                <Zap className="h-3 w-3" /> DO NEXT · BEST ROI
              </div>
            )}
            <button
              type="button"
              onClick={() => onJumpToChecklist(task.item.id)}
              className="text-left text-[14px] font-bold tracking-tight leading-snug hover:text-[var(--accent-primary-ink)] transition"
            >
              {displayName}
            </button>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="rounded-full bg-[var(--accent-soft-primary)] px-2 py-0.5 text-[var(--accent-primary-ink)] tabular-nums">
                +{task.gainPercent.toFixed(task.gainPercent >= 1 ? 1 : 2)}%
              </span>
              <span className="rounded-full glass-well px-2 py-0.5 text-[var(--accent-secondary-ink)] tabular-nums">
                {(task.roi * 100).toFixed(2)} bp/m
              </span>
              <button
                type="button"
                onClick={() => openEditor(task)}
                className="inline-flex items-center gap-1 rounded-full glass-well px-2 py-0.5 text-[var(--text-secondary)] tabular-nums hover:text-[var(--text-primary)]"
                aria-label={`Edit time estimate for ${task.item.name}`}
              >
                <Clock className="h-3 w-3" />
                {formatMinutesCompact(task.effectiveMinutes)}
                {task.travelMinutes > 0 && (
                  <span className="text-[10px] opacity-75">(+{task.travelMinutes}m)</span>
                )}
                {task.isUserOverride && <Pencil className="h-2.5 w-2.5 text-[var(--accent-primary-ink)]" />}
              </button>
              <span className={`rounded-full px-2 py-0.5 capitalize ${DIFFICULTY_STYLES[task.difficulty]}`}>
                {task.difficulty}
              </span>
              <span className="rounded-full glass-well px-2 py-0.5 text-[var(--text-muted)]">
                {task.primaryRegion}
              </span>
            </div>
          </div>
        </div>

        {(riskWarn || hasPrereq) && (
          <div className="space-y-1 text-[11px] text-[var(--text-muted)]">
            {riskWarn && (
              <div className="flex items-start gap-1.5 text-amber-600 dark:text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                <span>
                  {task.item.missableRisk === 'confirmed_missable'
                    ? 'Missable — complete before advancing chapter.'
                    : 'Time-sensitive side items possible (100% threshold safe).'}
                </span>
              </div>
            )}
            {hasPrereq && (
              <div className="truncate">Prereq: {task.item.prerequisites[0]}</div>
            )}
          </div>
        )}

        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('success');
              onToggleChecklistComplete(task.item.id);
            }}
            className="flex-1 min-h-[44px] glass-primary inline-flex items-center justify-center gap-1.5 px-3 text-xs font-semibold active:scale-95 transition"
          >
            <Check className="h-4 w-4" /> Mark Done
          </button>
          {task.linkedPin && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onShowOnMap(task.linkedPin!.id);
              }}
              className="min-h-[44px] glass-pill inline-flex items-center justify-center gap-1.5 px-3.5 text-xs font-semibold text-[var(--accent-secondary-ink)] active:scale-95 transition"
              aria-label={`Open ${task.item.name} on map`}
            >
              <MapPin className="h-4 w-4" /> Map
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onToggleSnoozeTask(task.item.id);
            }}
            className="min-h-[44px] min-w-[44px] glass-pill inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] active:scale-95 transition"
            aria-label={`Snooze ${task.item.name}`}
            title="Snooze / skip"
          >
            <BellOff className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Progress & ETA Header Card */}
      <GlassCard className="p-4">
        <div className="flex items-center gap-4">
          <LiquidProgressRing
            percent={currentPct}
            size={84}
            strokeWidth={8}
            label={`${currentPct.toFixed(1)}%`}
            sublabel="now"
          />
          <div className="flex-1 min-w-0 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div className="glass-well rounded-2xl px-2.5 py-2">
                <div className="text-[10px] font-medium text-[var(--text-muted)]">After {formatMinutesCompact(budgetMinutes)} plan</div>
                <div className="text-sm font-bold tabular-nums text-[var(--accent-primary-ink)]">
                  {projectedAfterSession.toFixed(1)}%
                </div>
              </div>
              <div className="glass-well rounded-2xl px-2.5 py-2">
                <div className="text-[10px] font-medium text-[var(--text-muted)]">After queue</div>
                <div className="text-sm font-bold tabular-nums">
                  {projectedAfterQueue.toFixed(1)}%
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 text-xs px-0.5 whitespace-nowrap">
              <span className="text-[var(--text-muted)] shrink-0">ETA</span>
              <span className="font-bold tabular-nums truncate">
                {paceSummary.label}{' '}
                <span className="font-medium text-[var(--text-muted)] text-[10px]">
                  {paceSummary.detail}
                </span>
              </span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Current Region + Filters Row */}
      <div className="flex items-center gap-2">
        <label className="flex-1 min-w-0 glass-well rounded-full flex items-center gap-2 px-3 min-h-[44px]">
          <MapPin className="h-4 w-4 text-[var(--accent-secondary-ink)] shrink-0" />
          <select
            value={currentRegion}
            onChange={(e) => onSetCurrentRegion(e.target.value as RegionTag)}
            aria-label="Current region for travel time"
            className="w-full bg-transparent text-xs font-semibold outline-none truncate"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                From: {r}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            setFiltersOpen(true);
          }}
          className={`shrink-0 min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition active:scale-95 ${
            activeFilterCount > 0 ? 'glass-primary' : 'glass-pill'
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-white/25 px-1.5 text-[10px] font-bold tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {snoozedIds.size > 0 && (
        <div className="glass-well rounded-2xl px-3.5 py-2 flex items-center justify-between text-xs">
          <span className="text-[var(--text-muted)]">
            {snoozedIds.size} snoozed {snoozedIds.size === 1 ? 'task' : 'tasks'} hidden
          </span>
          <button
            type="button"
            onClick={onClearSnoozed}
            className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary-ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Restore all
          </button>
        </div>
      )}

      {/* 0/1 Knapsack Session Planner */}
      <GlassCard className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--accent-primary-ink)]" />
            <h2 className="text-sm font-bold tracking-tight">Session Optimizer</h2>
          </div>
          <span className="text-[11px] font-semibold text-[var(--accent-secondary-ink)] tabular-nums">
            +{sessionPlan.totalGainPercent.toFixed(1)}% in {formatMinutesCompact(sessionPlan.totalMinutes)}
          </span>
        </div>

        <GlassSegmentedControl
          fullWidth
          ariaLabel="Session time budget"
          options={BUDGET_OPTIONS}
          value={budgetStr}
          onChange={setBudgetStr}
        />

        {sessionPlan.orderedTasks.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)] py-2 text-center">
            No single remaining task fits inside {formatMinutesCompact(budgetMinutes)} with your current filters. Try a longer budget or tap an estimate to adjust it.
          </p>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] px-0.5">
              <span className="inline-flex items-center gap-1">
                <Route className="h-3.5 w-3.5 text-[var(--accent-secondary-ink)]" />
                2-opt sweep · ~{sessionPlan.routeMiles.toFixed(1)} mi
              </span>
              <span className="tabular-nums">
                {sessionPlan.orderedTasks.length} stops · {sessionPlan.unusedMinutes}m spare
              </span>
            </div>
            <div className="space-y-1.5">
              {sessionPlan.orderedTasks.map((task, idx) => (
                <div
                  key={task.item.id}
                  className="glass-well rounded-2xl px-3 py-2 flex items-center gap-2.5"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft-primary)] text-[11px] font-bold text-[var(--accent-primary-ink)] tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold">{task.item.name}</div>
                    <div className="text-[10px] text-[var(--text-muted)] tabular-nums">
                      +{task.gainPercent.toFixed(1)}% · {formatMinutesCompact(task.effectiveMinutes)} · {task.primaryRegion}
                    </div>
                  </div>
                  {task.linkedPin && (
                    <button
                      type="button"
                      onClick={() => onShowOnMap(task.linkedPin!.id)}
                      className="rounded-full p-2 text-[var(--accent-secondary-ink)] hover:bg-[var(--hover-btn-bg)]"
                      aria-label={`Locate ${task.item.name}`}
                    >
                      <MapPin className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('success');
                      onToggleChecklistComplete(task.item.id);
                    }}
                    className="rounded-full bg-emerald-500/15 p-2 text-emerald-600 dark:text-emerald-300"
                    aria-label={`Mark ${task.item.name} done`}
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </GlassCard>

      {/* Smart Ranked Queue Sections */}
      {rankedQueue.length === 0 ? (
        <GlassCard className="p-6 text-center space-y-2">
          <div className="text-sm font-bold">Queue clear!</div>
          <p className="text-xs text-[var(--text-muted)]">
            Every matching task is completed or snoozed. Clear filters or restore snoozed tasks to continue.
          </p>
        </GlassCard>
      ) : (
        <div className="space-y-5">
          {groups.doNext && (
            <section className="space-y-2">
              {renderTaskCard(groups.doNext, true)}
            </section>
          )}

          {groups.next5.length > 0 && (
            <section className="space-y-2">
              <h3 className="px-1 text-xs font-bold text-[var(--text-muted)]">
                Next {groups.next5.length} Highest ROI
              </h3>
              <div className="space-y-2.5">{groups.next5.map((t) => renderTaskCard(t))}</div>
            </section>
          )}

          {groups.under15.length > 0 && (
            <section className="space-y-2">
              <h3 className="px-1 text-xs font-bold text-[var(--text-muted)]">
                Under 15 min ({groups.under15.length})
              </h3>
              <div className="space-y-2.5">{groups.under15.map((t) => renderTaskCard(t))}</div>
            </section>
          )}

          {groups.under60.length > 0 && (
            <section className="space-y-2">
              <h3 className="px-1 text-xs font-bold text-[var(--text-muted)]">
                Under 1 hour ({groups.under60.length})
              </h3>
              <div className="space-y-2.5">{groups.under60.map((t) => renderTaskCard(t))}</div>
            </section>
          )}

          {groups.bigChunks.length > 0 && (
            <section className="space-y-2">
              <h3 className="px-1 text-xs font-bold text-[var(--text-muted)]">
                Big % Chunks ({groups.bigChunks.length})
              </h3>
              <div className="space-y-2.5">{groups.bigChunks.map((t) => renderTaskCard(t))}</div>
            </section>
          )}
        </div>
      )}

      {/* Documented Assumptions Disclosure */}
      <GlassCard className="p-3.5">
        <button
          type="button"
          onClick={() => setAssumptionsOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-2 text-left text-xs font-semibold text-[var(--text-secondary)]"
        >
          <span className="inline-flex items-center gap-2">
            <Info className="h-4 w-4 text-[var(--accent-secondary-ink)]" />
            Estimate &amp; Ranking Assumptions
          </span>
          {assumptionsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {assumptionsOpen && (
          <ul className="mt-2.5 space-y-1.5 text-[11px] text-[var(--text-muted)] leading-relaxed list-disc pl-4">
            <li><strong>ROI formula:</strong> remaining weighted % gain ÷ (remaining base minutes + travel overhead from current county). Displayed in basis points per minute (1% = 100 bp).</li>
            <li><strong>Knapsack planner:</strong> exact 0/1 dynamic programming over integer minute budgets (30m/1h/2h/4h) maximising total weighted %. Chosen tasks are ordered with nearest-neighbour + 2-opt route polish across linked map pins.</li>
            <li><strong>Time estimates:</strong> represent focused play using map pins/guides; tap any time badge to override per item (saved &amp; cloud-synced).</li>
          </ul>
        )}
      </GlassCard>

      {/* Filters Bottom Sheet */}
      <GlassBottomSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Fast 100% Filters"
        subtitle="Scope queue & session optimizer"
        initialSnap="full"
      >
        <div className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Task County</span>
            <select
              value={countyFilter}
              onChange={(e) => setCountyFilter(e.target.value as RegionTag | 'all')}
              className="glass-well w-full rounded-2xl px-3.5 py-3 text-sm outline-none"
            >
              <option value="all">All Counties</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Category</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="glass-well w-full rounded-2xl px-3.5 py-3 text-sm outline-none"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </label>

          <div className="divide-y divide-[var(--border-hairline)]">
            <GlassToggle
              label="Current chapter only"
              description={`Only show tasks available in Chapter ${state.settings.currentChapter} or earlier`}
              checked={currentChapterOnly}
              onChange={setCurrentChapterOnly}
            />
            <GlassToggle
              label="Exclude cars & races"
              checked={excludeCars}
              onChange={setExcludeCars}
            />
            <GlassToggle
              label="Exclude hunting & wildlife"
              checked={excludeHunting}
              onChange={setExcludeHunting}
            />
            <GlassToggle
              label="Exclude weapons & robberies"
              checked={excludeWeapons}
              onChange={setExcludeWeapons}
            />
            <GlassToggle
              label="Exclude main story"
              description="Focus strictly on side activities & collectibles"
              checked={excludeMainStory}
              onChange={setExcludeMainStory}
            />
            <GlassToggle
              label="Spoiler-safe mode"
              checked={spoilerSafe}
              onChange={setSpoilerSafe}
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setCountyFilter('all');
              setCategoryFilter('all');
              setExcludeCars(false);
              setExcludeHunting(false);
              setExcludeWeapons(false);
              setExcludeMainStory(false);
              setCurrentChapterOnly(false);
              setFiltersOpen(false);
            }}
            className="w-full min-h-[48px] glass-pill text-xs font-semibold"
          >
            Reset All Filters
          </button>
        </div>
      </GlassBottomSheet>

      {/* Edit Estimate Override Bottom Sheet */}
      {editingTask && (
        <GlassBottomSheet
          open
          onClose={() => setEditingTask(null)}
          title="Edit Time Estimate"
          subtitle={editingTask.item.name}
          initialSnap="half"
        >
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number(draftMinutes);
              if (Number.isFinite(parsed) && parsed >= 1) {
                onSetEstimateOverride(editingTask.item.id, parsed);
              }
              setEditingTask(null);
            }}
          >
            <div className="grid grid-cols-4 gap-2">
              {[15, 30, 60, 120].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setDraftMinutes(String(m))}
                  className={`min-h-[44px] rounded-2xl text-xs font-semibold ${
                    Number(draftMinutes) === m ? 'glass-primary' : 'glass-well'
                  }`}
                >
                  {formatMinutesCompact(m)}
                </button>
              ))}
            </div>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                Total minutes (for full 0 → {editingTask.item.requiredCount} {editingTask.item.unit})
              </span>
              <input
                type="number"
                min={1}
                max={10000}
                value={draftMinutes}
                onChange={(e) => setDraftMinutes(e.target.value)}
                className="glass-well w-full rounded-2xl px-4 py-3 text-base font-semibold tabular-nums outline-none"
              />
            </label>
            <div className="flex gap-2">
              {editingTask.isUserOverride && (
                <button
                  type="button"
                  onClick={() => {
                    onSetEstimateOverride(editingTask.item.id, null);
                    setEditingTask(null);
                  }}
                  className="min-h-[48px] glass-pill px-4 text-xs font-semibold text-amber-600 dark:text-amber-300"
                >
                  Reset Default
                </button>
              )}
              <button
                type="submit"
                className="flex-1 min-h-[48px] glass-primary text-xs font-semibold"
              >
                Save Override
              </button>
            </div>
          </form>
        </GlassBottomSheet>
      )}
    </div>
  );
}
