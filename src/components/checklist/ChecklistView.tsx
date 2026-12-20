/*
 * ============================================================================
 * FILE: src/components/checklist/ChecklistView.tsx — Story 100% Checklist Screen
 * ============================================================================
 * In plain English:
 *   Lists all 35 requirements needed to reach 100% Story Completion in GTA VI.
 *   Gives you search, category/region/chapter filters, sorting (including the
 *   game's exact official menu order), interactive +/- counters that auto-complete
 *   at the target, expandable step-by-step instructions, personal notes, links
 *   to matching trophies and map pins, and a quick Matrix/Table view.
 * ============================================================================
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  EyeOff,
  MapPin,
  Minus,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Table2,
  LayoutList,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { CHAPTERS } from '../../data/chapters';
import { INTERACTIVE_MAP_LINKS } from '../../data/companion';
import { findPinForChecklist } from '../../data/mapPins';
import { TROPHY_MAP } from '../../data/trophies';
import type { ChecklistCategory, ChecklistItem, RegionTag, TrackerState } from '../../types';
import { CONFIDENCE_META, formatDuration, formatNumber, MISSABLE_META } from '../../utils/format';
import { getChecklistItemFraction, type TrackerAnalytics } from '../../utils/progress';
import { GlassBadge } from '../common/GlassBadge';
import { ScrollReveal } from '../common/ScrollReveal';
import { SourceChips } from '../common/SourceChips';
import {
  DroneRaceMatrix,
  ShootingRangeMatrix,
  WainkCategoryCounters,
} from './GranularTrackers';

type StatusFilter = 'all' | 'incomplete' | 'completed' | 'pinned' | 'post_game';
type SortMode = 'official' | 'order' | 'alpha' | 'priority' | 'missable' | 'incomplete_first' | 'completed_first';

interface ChecklistViewProps {
  state: TrackerState;
  analytics: TrackerAnalytics;
  highlightedId: string | null;
  onClearHighlight: () => void;
  onSetValue: (id: string, val: number) => void;
  onToggleComplete: (id: string) => void;
  onToggleSubItem: (itemId: string, subId: string) => void;
  onToggleDroneCell: (vanId: string, raceNum: 1 | 2 | 3) => void;
  onToggleShootingCell: (courseId: string, tier: number) => void;
  onSetWainkCategory: (catId: string, val: number) => void;
  onToggleFocusItem: (itemId: string) => void;
  onSetNote: (itemId: string, note: string) => void;
  onSetCustomStatus: (itemId: string, status: 'default' | 'pinned' | 'deferred') => void;
  onJumpToTrophy: (trophyId: string) => void;
  onShowOnMap: (pinId: string) => void;
}

const CATEGORIES: ('All' | ChecklistCategory)[] = [
  'All',
  'Main Story',
  'Optional Missions & Tasks',
  'Strangers & Freaks',
  'Robberies',
  'Fencing & Laundering',
  'Collectibles',
  'Exploration',
  'Challenges',
  'Races',
  'Shooting Activities',
  'Sports & Recreation',
  'Wildlife & Animal Research',
  'Discoveries',
  'Character-Specific',
];

const REGIONS: ('All' | RegionTag)[] = [
  'All',
  'Leonida Keys',
  'Port Gellhorn',
  'Vice City',
  'Kelly County',
  'Balsero',
  'Ambrosia',
  'Moreau',
  'Statewide',
];

export function ChecklistView({
  state,
  analytics,
  highlightedId,
  onClearHighlight,
  onSetValue,
  onToggleComplete,
  onToggleSubItem,
  onToggleDroneCell,
  onToggleShootingCell,
  onSetWainkCategory,
  onToggleFocusItem,
  onSetNote,
  onSetCustomStatus,
  onJumpToTrophy,
  onShowOnMap,
}: ChecklistViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | ChecklistCategory>('All');
  const [region, setRegion] = useState<'All' | RegionTag>('All');
  const [chapter, setChapter] = useState<'all' | number>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [hideCompleted, setHideCompleted] = useState(false);
  const [missableOnly, setMissableOnly] = useState(false);
  const [numericalOnly, setNumericalOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('official');
  const [mirrorMode, setMirrorMode] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (highlightedId) {
      setExpandedIds((prev) => ({ ...prev, [highlightedId]: true }));
      const el = document.getElementById(`chk-${highlightedId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const timer = window.setTimeout(onClearHighlight, 2500);
      return () => window.clearTimeout(timer);
    }
  }, [highlightedId, onClearHighlight]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setRegion('All');
    setChapter('all');
    setStatusFilter('all');
    setHideCompleted(false);
    setMissableOnly(false);
    setNumericalOnly(false);
    setSortMode('official');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const prioRank: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    const riskRank: Record<string, number> = {
      confirmed_missable: 0,
      story_decision: 1,
      disputed_potential: 2,
      time_sensitive: 3,
      safe_post_game: 4,
    };

    const items = CHECKLIST_ITEMS.filter((item) => {
      const p = state.checklist[item.id];
      const done = Boolean(p?.completed);

      if (category !== 'All' && item.category !== category) return false;
      if (region !== 'All' && !item.regions.includes(region)) return false;
      if (chapter !== 'all' && item.chapter !== chapter) return false;
      if (hideCompleted && done) return false;
      if (statusFilter === 'completed' && !done) return false;
      if (statusFilter === 'incomplete' && done) return false;
      if (statusFilter === 'pinned' && p?.customStatus !== 'pinned') return false;
      if (statusFilter === 'post_game' && (done || item.chapter !== 6)) return false;
      if (missableOnly && item.missableRisk === 'safe_post_game') return false;
      if (numericalOnly && !item.isNumerical) return false;

      if (q) {
        const hay = `${item.name} ${item.oneLiner} ${item.category} ${item.officialGroup} ${item.instructions.join(' ')} ${item.tips.join(' ')} ${item.subItems?.map((s) => s.label).join(' ') ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    items.sort((a, b) => {
      const aDone = Boolean(state.checklist[a.id]?.completed);
      const bDone = Boolean(state.checklist[b.id]?.completed);
      if (sortMode === 'alpha') return a.name.localeCompare(b.name);
      if (sortMode === 'priority') return prioRank[a.priority] - prioRank[b.priority];
      if (sortMode === 'missable') return riskRank[a.missableRisk] - riskRank[b.missableRisk];
      if (sortMode === 'incomplete_first') return Number(aDone) - Number(bDone) || a.officialOrder - b.officialOrder;
      if (sortMode === 'completed_first') return Number(bDone) - Number(aDone) || a.officialOrder - b.officialOrder;
      if (sortMode === 'official') return a.officialOrder - b.officialOrder;
      return a.order - b.order;
    });

    return items;
  }, [search, category, region, chapter, hideCompleted, statusFilter, missableOnly, numericalOnly, sortMode, state.checklist]);

  const activeCategoryStat =
    category === 'All'
      ? null
      : analytics.story100CategoryStats.find((c) => c.category === category);

  const hasActiveFilter =
    search !== '' ||
    category !== 'All' ||
    region !== 'All' ||
    chapter !== 'all' ||
    hideCompleted ||
    statusFilter !== 'all' ||
    missableOnly ||
    numericalOnly;

  const officialOrderedAll = useMemo(
    () => [...CHECKLIST_ITEMS].sort((a, b) => a.officialOrder - b.officialOrder),
    []
  );

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header Summary Card */}
      <div className="glass-panel rounded-[26px] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-500 dark:text-rose-300">
              Section 01 · Official In-Game Checklist
            </div>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight">Story 100% Completion</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All 35 checklist requirements using official in-game weights: Story &amp; Tasks 77% (Main Story 50%, Optional 6%, Gang Ops 3%, 9 others 2% each) · Exploration &amp; Activities 20% (1% each) · Discovery 3% (1% each).
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <div className="text-left sm:text-right">
              <div className="text-3xl font-bold tracking-tight tabular-nums text-rose-500 dark:text-rose-300">
                {analytics.story100WeightedPercent.toFixed(1)}%
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {analytics.story100ItemsCompleted} / {analytics.story100ItemsTotal} requirements done
              </div>
            </div>
            <div className="glass-subtle inline-flex rounded-full p-0.5 gap-0.5 w-fit">
              <button
                onClick={() => setMirrorMode(false)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  !mirrorMode ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950' : 'text-slate-500 dark:text-slate-300'
                }`}
              >
                <LayoutList className="h-3 w-3" /> Cards
              </button>
              <button
                onClick={() => setMirrorMode(true)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  mirrorMode ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950' : 'text-slate-500 dark:text-slate-300'
                }`}
              >
                <Table2 className="h-3 w-3" /> Game Menu Mirror
              </button>
            </div>
          </div>
        </div>
        <div className="mt-4 h-2 rounded-full bg-slate-500/15 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400 transition-all duration-500"
            style={{ width: `${Math.min(100, analytics.story100WeightedPercent)}%` }}
          />
        </div>
        {activeCategoryStat && (
          <div className="mt-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
            <span>
              Category: <strong>{activeCategoryStat.category}</strong>
            </span>
            <span className="tabular-nums font-semibold">
              {activeCategoryStat.completed}/{activeCategoryStat.total} complete ({activeCategoryStat.percent}%)
            </span>
          </div>
        )}
      </div>

      {mirrorMode ? (
        <div className="glass-panel rounded-[26px] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-500/12 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Quick-entry table mirroring your PS5 <strong>Progress &gt; Stats &gt; 100% Completion</strong> screen top-to-bottom. Press <kbd className="rounded border border-slate-500/20 px-1 py-0.5 text-[10px]">Tab</kbd> to jump down rows.
            </span>
            <span className="font-bold tabular-nums text-rose-500">{analytics.story100WeightedPercent.toFixed(1)}%</span>
          </div>
          <div className="divide-y divide-slate-500/10">
            {officialOrderedAll.map((item, idx) => {
              const showGrp = idx === 0 || officialOrderedAll[idx - 1].officialGroup !== item.officialGroup;
              const cur = state.checklist[item.id]?.current ?? 0;
              const done = Boolean(state.checklist[item.id]?.completed);
              return (
                <div key={item.id}>
                  {showGrp && (
                    <div className="bg-slate-500/8 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {item.officialGroup}
                    </div>
                  )}
                  <div className={`px-4 py-2 flex items-center justify-between gap-3 ${done ? 'bg-emerald-500/5' : ''}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] text-slate-400 tabular-nums w-5 shrink-0">{item.officialOrder}.</span>
                      <span className={`text-xs sm:text-sm font-medium truncate ${done ? 'text-emerald-700 dark:text-emerald-300' : ''}`}>
                        {item.name}
                      </span>
                      <span className="hidden sm:inline text-[10px] text-slate-400 shrink-0">{item.weightPercent}%</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min={0}
                        max={item.requiredCount}
                        value={cur}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          onSetValue(item.id, Number.isNaN(v) ? 0 : v);
                        }}
                        className="glass-subtle w-20 rounded-xl px-2 py-1 text-right text-xs font-semibold tabular-nums outline-none focus:ring-1 focus:ring-rose-500/40"
                        aria-label={`${item.name} value`}
                      />
                      <span className="text-[11px] text-slate-400 tabular-nums w-18 text-left">
                        / {formatNumber(item.requiredCount, item.isCurrency)}
                      </span>
                      <button
                        onClick={() => onToggleComplete(item.id)}
                        className={`flex h-6 w-6 items-center justify-center rounded-full border transition ${
                          done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-400/40 hover:border-emerald-500'
                        }`}
                        title={done ? 'Clear' : 'Mark max'}
                      >
                        {done && <Check className="h-3 w-3 stroke-[3]" />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* Filter Toolbar */}
          <div className="glass-panel rounded-[24px] p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="glass-subtle flex-1 flex items-center gap-2 rounded-2xl px-3 py-2">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Filter Story 100% checklist"
              placeholder="Filter 100% tasks, collectibles, gangs, drone vans…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            {search && (
              <button onClick={() => setSearch('')} className="text-slate-400 hover:text-slate-600">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'All' | ChecklistCategory)}
            className="glass-pill rounded-2xl px-3 py-2 text-xs font-medium outline-none"
            aria-label="Filter by category"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-white dark:bg-slate-900">
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value as 'All' | RegionTag)}
            className="glass-pill rounded-2xl px-3 py-2 text-xs font-medium outline-none"
            aria-label="Filter by region"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r} className="bg-white dark:bg-slate-900">
                {r === 'All' ? 'All Regions' : r}
              </option>
            ))}
          </select>
          <select
            value={chapter}
            onChange={(e) => setChapter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="glass-pill rounded-2xl px-3 py-2 text-xs font-medium outline-none"
            aria-label="Filter by chapter"
          >
            <option value="all" className="bg-white dark:bg-slate-900">All Chapters</option>
            {CHAPTERS.filter((c) => c.id > 0).map((c) => (
              <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="glass-pill rounded-2xl px-3 py-2 text-xs font-medium outline-none"
            aria-label="Sort checklist"
          >
            <option value="official" className="bg-white dark:bg-slate-900">Game&apos;s Official Order</option>
            <option value="order" className="bg-white dark:bg-slate-900">Recommended Order</option>
            <option value="incomplete_first" className="bg-white dark:bg-slate-900">Incomplete First</option>
            <option value="completed_first" className="bg-white dark:bg-slate-900">Completed First</option>
            <option value="priority" className="bg-white dark:bg-slate-900">Priority</option>
            <option value="missable" className="bg-white dark:bg-slate-900">Missable Risk</option>
            <option value="alpha" className="bg-white dark:bg-slate-900">Alphabetical</option>
          </select>
        </div>

        {/* Quick Toggle Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', 'All'],
              ['incomplete', 'Incomplete'],
              ['completed', 'Completed'],
              ['pinned', 'Pinned'],
              ['post_game', 'Post-Game Cleanup'],
            ] as [StatusFilter, string][]
          ).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setStatusFilter(val)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                statusFilter === val
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'glass-pill text-slate-600 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            onClick={() => setHideCompleted((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium transition ${
              hideCompleted
                ? 'bg-emerald-600 text-white'
                : 'glass-pill text-slate-600 dark:text-slate-300'
            }`}
          >
            <EyeOff className="h-3 w-3" /> Hide Completed
          </button>
          <button
            onClick={() => setMissableOnly((v) => !v)}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              missableOnly
                ? 'bg-rose-600 text-white'
                : 'glass-pill text-slate-600 dark:text-slate-300'
            }`}
          >
            Missable Only
          </button>
          <button
            onClick={() => setNumericalOnly((v) => !v)}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              numericalOnly
                ? 'bg-sky-600 text-white'
                : 'glass-pill text-slate-600 dark:text-slate-300'
            }`}
          >
            Numerical Only
          </button>
          {hasActiveFilter && (
            <button
              onClick={clearFilters}
              className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-rose-600 dark:text-rose-300 hover:bg-rose-500/10"
            >
              <RotateCcw className="h-3 w-3" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Item List */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-[26px] p-10 text-center">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No checklist requirements match your filters.
            </p>
            <button onClick={clearFilters} className="mt-3 glass-pill rounded-full px-4 py-1.5 text-xs font-medium">
              Reset Filters
            </button>
          </div>
        ) : (
          filtered.map((item, idx) => {
            const showGroupHeader =
              sortMode === 'official' &&
              category === 'All' &&
              (idx === 0 || filtered[idx - 1].officialGroup !== item.officialGroup);
            const groupStat = showGroupHeader
              ? analytics.story100GroupStats.find((g) => g.group === item.officialGroup)
              : null;
            const groupWeight =
              item.officialGroup === 'Story & Tasks'
                ? '77%'
                : item.officialGroup === 'Exploration & Activities'
                  ? '20%'
                  : '3%';
            return (
              <div key={item.id} className="space-y-2.5">
                {showGroupHeader && (
                  <div className="flex items-center justify-between px-2 pt-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {item.officialGroup} <span className="opacity-65 font-medium">({groupWeight} weight)</span>
                    </span>
                    {groupStat && (
                      <span className="text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                        {groupStat.completed}/{groupStat.total} · {groupStat.percent}%
                      </span>
                    )}
                  </div>
                )}
                <ScrollReveal delayMs={Math.min(idx, 5) * 30}>
                  <ChecklistCard
                    item={item}
                    progress={state.checklist[item.id]}
                    droneMatrix={state.droneMatrix}
                    shootingMatrix={state.shootingMatrix}
                    wainkCounts={state.wainkCounts}
                    inSession={state.session.focusChecklistIds.includes(item.id)}
                    compact={state.settings.compactMode}
                    expanded={Boolean(expandedIds[item.id])}
                    highlighted={highlightedId === item.id}
                    onToggleExpand={() => toggleExpand(item.id)}
                    onSetValue={(v) => onSetValue(item.id, v)}
                    onToggleComplete={() => onToggleComplete(item.id)}
                    onToggleSubItem={(subId) => onToggleSubItem(item.id, subId)}
                    onToggleDroneCell={onToggleDroneCell}
                    onToggleShootingCell={onToggleShootingCell}
                    onSetWainkCategory={onSetWainkCategory}
                    onToggleFocus={() => onToggleFocusItem(item.id)}
                    onSetNote={(note) => onSetNote(item.id, note)}
                    onSetCustomStatus={(s) => onSetCustomStatus(item.id, s)}
                    onJumpToTrophy={onJumpToTrophy}
                    onShowOnMap={onShowOnMap}
                  />
                </ScrollReveal>
              </div>
            );
          })
        )}
      </div>
        </>
      )}
    </div>
  );
}

interface ChecklistCardProps {
  item: ChecklistItem;
  progress: TrackerState['checklist'][string];
  droneMatrix: Record<string, boolean>;
  shootingMatrix: Record<string, boolean>;
  wainkCounts: Record<string, number>;
  inSession: boolean;
  compact: boolean;
  expanded: boolean;
  highlighted: boolean;
  onToggleExpand: () => void;
  onSetValue: (val: number) => void;
  onToggleComplete: () => void;
  onToggleSubItem: (subId: string) => void;
  onToggleDroneCell: (vanId: string, raceNum: 1 | 2 | 3) => void;
  onToggleShootingCell: (courseId: string, tier: number) => void;
  onSetWainkCategory: (catId: string, val: number) => void;
  onToggleFocus: () => void;
  onSetNote: (note: string) => void;
  onSetCustomStatus: (status: 'default' | 'pinned' | 'deferred') => void;
  onJumpToTrophy: (trophyId: string) => void;
  onShowOnMap: (pinId: string) => void;
}

function ChecklistCard({
  item,
  progress,
  droneMatrix,
  shootingMatrix,
  wainkCounts,
  inSession,
  compact,
  expanded,
  highlighted,
  onToggleExpand,
  onSetValue,
  onToggleComplete,
  onToggleSubItem,
  onToggleDroneCell,
  onToggleShootingCell,
  onSetWainkCategory,
  onToggleFocus,
  onSetNote,
  onSetCustomStatus,
  onJumpToTrophy,
  onShowOnMap,
}: ChecklistCardProps) {
  const mapLinks = INTERACTIVE_MAP_LINKS[item.id] ?? [];
  const linkedPin = findPinForChecklist(item.id);
  const current = progress?.current ?? 0;
  const done = Boolean(progress?.completed || current >= item.requiredCount);
  const pct = Math.round(getChecklistItemFraction(item, current) * 100);
  const step = item.stepSize ?? 1;
  const riskMeta = MISSABLE_META[item.missableRisk];
  const confMeta = CONFIDENCE_META[item.confidence];
  const est = formatDuration(item.estimatedMinutes);

  return (
    <div
      id={`chk-${item.id}`}
      className={`glass-panel rounded-[24px] transition ${compact ? 'p-3' : 'p-4 sm:p-5'} ${
        highlighted ? 'ring-2 ring-rose-500/70' : ''
      } ${done ? 'opacity-90' : ''}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        {/* Left: Check + Title + Meta */}
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <button
            onClick={onToggleComplete}
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
              done
                ? 'bg-emerald-500 border-emerald-500 text-white'
                : 'border-slate-400/50 hover:border-rose-500'
            }`}
            aria-label={done ? `Mark ${item.name} incomplete` : `Mark ${item.name} complete`}
          >
            {done && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className={`text-sm sm:text-[15px] font-semibold leading-snug ${done ? 'line-through text-slate-500 dark:text-slate-400' : ''}`}>
                {item.name}
              </h3>
              <GlassBadge tone="neutral">{item.category}</GlassBadge>
              {item.missableRisk !== 'safe_post_game' && (
                <GlassBadge tone={riskMeta.tone}>{riskMeta.shortLabel}</GlassBadge>
              )}
              {item.confidence !== 'confirmed' && (
                <GlassBadge tone={confMeta.tone}>{confMeta.label}</GlassBadge>
              )}
              {progress?.customStatus === 'pinned' && (
                <GlassBadge tone="info">
                  <Pin className="h-2.5 w-2.5" /> Pinned
                </GlassBadge>
              )}
            </div>

            {!compact && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {item.oneLiner}
              </p>
            )}

            {/* Progress bar */}
            <div className="mt-2.5 flex items-center gap-2.5">
              <div className="flex-1 h-1.5 rounded-full bg-slate-500/15 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    done ? 'bg-emerald-500' : 'bg-gradient-to-r from-rose-500 to-amber-400'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                {pct}%
              </span>
              {est && !compact && (
                <span className="text-[10px] text-slate-400 shrink-0 hidden sm:inline">{est}</span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Interactive Numerical Counter + Expand */}
        <div className="flex items-center justify-between sm:justify-end gap-1.5 pl-9 sm:pl-0 shrink-0">
          <div className="glass-subtle inline-flex items-center rounded-full p-0.5">
            <button
              onClick={() => onSetValue(current - step)}
              className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-slate-500/15 transition"
              aria-label={`Decrease ${item.name}`}
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <input
              type="number"
              min={0}
              max={item.requiredCount}
              value={current}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                onSetValue(Number.isNaN(parsed) ? 0 : parsed);
              }}
              className="w-16 sm:w-18 bg-transparent text-center text-xs font-semibold tabular-nums outline-none"
              aria-label={`${item.name} progress`}
            />
            <span className="text-[11px] text-slate-400 pr-1 tabular-nums">
              /{formatNumber(item.requiredCount, item.isCurrency)}
            </span>
            <button
              onClick={() => onSetValue(current + step)}
              className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-slate-500/15 transition"
              aria-label={`Increase ${item.name}`}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {!done && item.requiredCount >= 20 && !item.isCurrency && (
            <button
              onClick={() => onSetValue(current + (item.requiredCount >= 100 ? 10 : 5))}
              className="hidden sm:inline-flex glass-pill rounded-full px-2 py-1.5 text-[11px] font-semibold tabular-nums text-sky-600 dark:text-sky-300"
              title={`Add ${item.requiredCount >= 100 ? 10 : 5}`}
            >
              +{item.requiredCount >= 100 ? 10 : 5}
            </button>
          )}
          {!done && item.isCurrency && (
            <button
              onClick={() => onSetValue(current + 25000)}
              className="hidden sm:inline-flex glass-pill rounded-full px-2 py-1.5 text-[11px] font-semibold tabular-nums text-sky-600 dark:text-sky-300"
              title="Add $25,000"
            >
              +$25k
            </button>
          )}

          {!done && (
            <button
              onClick={() => onSetValue(item.requiredCount)}
              className="glass-pill rounded-full px-2.5 py-1.5 text-[11px] font-medium"
              title="Set to target"
            >
              Max
            </button>
          )}

          <button
            onClick={onToggleExpand}
            className="glass-pill flex h-8 w-8 items-center justify-center rounded-full"
            aria-label={expanded ? 'Collapse details' : 'Expand details'}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Walkthrough & Sub-Items */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-slate-500/15 space-y-4 text-xs animate-fade-up">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="glass-subtle rounded-2xl p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Official Group</div>
              <div className="mt-0.5 font-medium">{item.officialGroup} ({item.weightPercent}% weight)</div>
            </div>
            <div className="glass-subtle rounded-2xl p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Total in Game</div>
              <div className="mt-0.5 font-medium tabular-nums">
                {formatNumber(item.requiredCount, item.isCurrency)} needed / {formatNumber(item.totalAvailable, item.isCurrency)} available
              </div>
            </div>
            <div className="glass-subtle rounded-2xl p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Recommended Stage</div>
              <div className="mt-0.5 font-medium">{item.recommendedStage}</div>
            </div>
          </div>

          {item.missableNote && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-800 dark:text-amber-200 leading-relaxed">
              <strong>Warning:</strong> {item.missableNote}
            </div>
          )}

          {item.disputedNote && (
            <div className="rounded-2xl border border-orange-500/30 bg-orange-500/10 p-3 text-orange-800 dark:text-orange-200 leading-relaxed">
              <strong>Source Note (Disputed):</strong> {item.disputedNote}
            </div>
          )}

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Detailed Instructions
            </div>
            <ul className="space-y-1.5 list-disc list-inside text-slate-600 dark:text-slate-300 leading-relaxed">
              {item.instructions.map((stepText, idx) => (
                <li key={idx}>{stepText}</li>
              ))}
            </ul>
          </div>

          {item.id === 'drone-time-trials' ? (
            <DroneRaceMatrix matrix={droneMatrix} onToggleCell={onToggleDroneCell} />
          ) : item.id === 'shooting-range' ? (
            <ShootingRangeMatrix matrix={shootingMatrix} onToggleCell={onToggleShootingCell} />
          ) : (
            <>
              {item.id === 'waink-locations' && (
                <WainkCategoryCounters counts={wainkCounts} onSetCategory={onSetWainkCategory} />
              )}
              {item.subItems && item.subItems.length > 0 && item.id !== 'waink-locations' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Sub-Checklist
                </span>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {progress.subChecked.length} / {item.subItems.length} checked
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {item.subItems.map((sub, sIdx) => {
                  const showSubGroup =
                    Boolean(sub.group) &&
                    (sIdx === 0 || item.subItems![sIdx - 1].group !== sub.group);
                  const checked = progress.subChecked.includes(sub.id);
                  return (
                    <div key={sub.id} className={showSubGroup ? 'sm:col-span-2 contents' : 'contents'}>
                      {showSubGroup && (
                        <div className="sm:col-span-2 pt-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-300">
                          {sub.group}
                        </div>
                      )}
                      <button
                        onClick={() => onToggleSubItem(sub.id)}
                        className={`glass-subtle rounded-xl p-2 text-left flex items-start gap-2 transition ${
                          checked ? 'bg-emerald-500/10 border-emerald-500/25' : 'hover:bg-slate-500/8'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-slate-400/50'
                          }`}
                        >
                          {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-1.5">
                            <span className={`font-medium ${checked ? 'line-through opacity-70' : ''}`}>
                              {sub.label}
                            </span>
                            {sub.badge && (
                              <span className="rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 px-1.5 py-0.5 text-[9px] font-bold shrink-0">
                                {sub.badge}
                              </span>
                            )}
                          </span>
                          {sub.detail && (
                            <span className="block text-[10px] text-slate-400">{sub.detail}</span>
                          )}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
              )}
            </>
          )}

          {/* Session Queue + Interactive Map Deep-Links */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={onToggleFocus}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                inSession
                  ? 'bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-300'
                  : 'glass-pill text-slate-600 dark:text-slate-300'
              }`}
            >
              <Timer className="h-3 w-3" />
              {inSession ? "In Tonight's Session" : "Add to Tonight's Session"}
            </button>
            {linkedPin && (
              <button
                onClick={() => onShowOnMap(linkedPin.id)}
                className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 border border-sky-500/30 px-3 py-1.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/25 transition"
              >
                <MapPin className="h-3 w-3" />
                Show on Map
              </button>
            )}
            {mapLinks.map((lnk) => (
              <a
                key={lnk.url + lnk.label}
                href={lnk.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium text-sky-600 dark:text-sky-300"
              >
                Open {lnk.label}
                <ExternalLink className="h-3 w-3 opacity-75" />
              </a>
            ))}
          </div>

          {item.tips.length > 0 && (
            <div className="glass-subtle rounded-2xl p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-600 dark:text-sky-300 mb-1">
                <Sparkles className="h-3 w-3" /> Efficiency Tips
              </div>
              <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                {item.tips.map((tip, i) => (
                  <li key={i}>• {tip}</li>
                ))}
              </ul>
            </div>
          )}

          {item.relatedTrophyIds.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Related Trophies
              </div>
              <div className="flex flex-wrap gap-1.5">
                {item.relatedTrophyIds.map((tid) => {
                  const t = TROPHY_MAP[tid];
                  if (!t) return null;
                  return (
                    <button
                      key={tid}
                      onClick={() => onJumpToTrophy(tid)}
                      className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium hover:text-amber-600 dark:hover:text-amber-300"
                    >
                      <Trophy className="h-3 w-3 text-amber-500" />
                      {t.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Custom status & personal notes */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Personal Note (saved locally)
              </label>
              <textarea
                value={progress.note}
                onChange={(e) => onSetNote(e.target.value)}
                aria-label={`Personal notes for ${item.name}`}
                rows={2}
                placeholder="Track specific missing regions, unmarked gang ops, or tips…"
                className="glass-subtle w-full rounded-2xl p-2.5 text-xs outline-none resize-none placeholder:text-slate-400 focus:ring-1 focus:ring-sky-500/40"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Priority Tag
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['default', 'pinned', 'deferred'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => onSetCustomStatus(s)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                      (progress.customStatus ?? 'default') === s
                        ? 'bg-sky-600 text-white'
                        : 'glass-pill text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Sources
            </div>
            <SourceChips sourceIds={item.sourceIds} />
          </div>
        </div>
      )}
    </div>
  );
}
