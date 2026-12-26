/*
 * ============================================================================
 * FILE: src/components/checklist/ChecklistView.tsx — Liquid Glass 100% Checklist
 * ============================================================================
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  ExternalLink,
  EyeOff,
  LayoutList,
  MapPin,
  Minus,
  Pin,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Table2,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import { CHECKLIST_ITEMS, CHECKLIST_MAP } from '../../data/checklist';
import { CHAPTERS } from '../../data/chapters';
import { INTERACTIVE_MAP_LINKS } from '../../data/companion';
import { findPinIdForChecklist } from '../../data/pinLinks';
import { TROPHY_MAP } from '../../data/trophies';
import type { ChecklistCategory, ChecklistItem, RegionTag, TrackerState } from '../../types';
import { CONFIDENCE_META, formatDuration, formatNumber, MISSABLE_META } from '../../utils/format';
import { getChecklistItemFraction, type TrackerAnalytics } from '../../utils/progress';
import { GlassBadge } from '../common/GlassBadge';
import { ScrollReveal } from '../common/ScrollReveal';
import { SourceChips } from '../common/SourceChips';
import {
  CheckBounce,
  GlassBottomSheet,
  GlassChip,
  GlassSegmentedControl,
  triggerHaptic,
} from '../ui/LiquidGlass';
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
  const [viewMode, setViewMode] = useState<'cards' | 'mirror'>('cards');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (highlightedId) {
      setSelectedId(highlightedId);
      const el = document.getElementById(`chk-${highlightedId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const timer = window.setTimeout(onClearHighlight, 2500);
      return () => window.clearTimeout(timer);
    }
  }, [highlightedId, onClearHighlight]);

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

  const activeFilterCount =
    (category !== 'All' ? 1 : 0) +
    (region !== 'All' ? 1 : 0) +
    (chapter !== 'all' ? 1 : 0) +
    (sortMode !== 'official' ? 1 : 0) +
    (hideCompleted ? 1 : 0) +
    (missableOnly ? 1 : 0) +
    (numericalOnly ? 1 : 0);

  const officialOrderedAll = useMemo(
    () => [...CHECKLIST_ITEMS].sort((a, b) => a.officialOrder - b.officialOrder),
    []
  );

  const selectedItem = selectedId ? CHECKLIST_MAP[selectedId] ?? null : null;

  return (
    <div className="space-y-4">
      {/* Frosted Summary Card */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums" style={{ color: 'var(--accent-tertiary)' }}>
                {analytics.story100WeightedPercent.toFixed(1)}%
              </span>
              <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                {analytics.story100ItemsCompleted} / {analytics.story100ItemsTotal} complete
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Story &amp; Tasks 77% · Exploration 20% · Discovery 3%
            </p>
          </div>
          <GlassSegmentedControl
            ariaLabel="Checklist view mode"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: 'cards', label: 'Cards', icon: <LayoutList className="h-3.5 w-3.5" /> },
              { value: 'mirror', label: 'Game Mirror', icon: <Table2 className="h-3.5 w-3.5" /> },
            ]}
          />
        </div>
        <div className="h-2 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(100, analytics.story100WeightedPercent)}%`,
              background: 'var(--scroll-gradient)',
            }}
          />
        </div>
      </div>

      {viewMode === 'mirror' ? (
        <div className="glass-card overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span>PS5 Stats → 100% Completion order</span>
            <span className="font-bold tabular-nums text-[var(--text-primary)]">{analytics.story100WeightedPercent.toFixed(1)}%</span>
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {officialOrderedAll.map((item, idx) => {
              const showGrp = idx === 0 || officialOrderedAll[idx - 1].officialGroup !== item.officialGroup;
              const cur = state.checklist[item.id]?.current ?? 0;
              const done = Boolean(state.checklist[item.id]?.completed);
              return (
                <div key={item.id}>
                  {showGrp && (
                    <div className="bg-[var(--glass-well-bg)] px-4 py-2 text-[11px] font-semibold text-[var(--text-muted)]">
                      {item.officialGroup}
                    </div>
                  )}
                  <div className={`px-4 py-2.5 flex items-center justify-between gap-3 ${done ? 'bg-emerald-500/6' : ''}`}>
                    <button
                      onClick={() => setSelectedId(item.id)}
                      className="flex items-center gap-2.5 min-w-0 text-left"
                    >
                      <span className="text-[11px] text-[var(--text-muted)] tabular-nums w-5 shrink-0">{item.officialOrder}</span>
                      <span className={`text-xs sm:text-sm font-medium truncate ${done ? 'text-emerald-700 dark:text-emerald-300' : ''}`}>
                        {item.name}
                      </span>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="number"
                        min={0}
                        max={item.requiredCount}
                        value={cur}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          onSetValue(item.id, Number.isNaN(v) ? 0 : v);
                        }}
                        className="glass-well w-16 sm:w-20 rounded-xl px-2 py-1.5 text-right text-xs font-semibold tabular-nums outline-none"
                        aria-label={`${item.name} value`}
                      />
                      <span className="hidden sm:inline text-xs text-[var(--text-muted)] tabular-nums w-16">
                        / {formatNumber(item.requiredCount, item.isCurrency)}
                      </span>
                      <CheckBounce
                        checked={done}
                        onClick={() => onToggleComplete(item.id)}
                        ariaLabel={done ? `Mark ${item.name} incomplete` : `Mark ${item.name} complete`}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* Compact Glass Search + Filter Sheet Trigger */}
          <div className="flex items-center gap-2">
            <div className="glass-card flex-1 flex items-center gap-2.5 rounded-full px-4 py-2.5 min-h-[44px]">
              <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Filter Story 100% checklist"
                placeholder="Search 35 requirements…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
              />
              {search && (
                <button onClick={() => setSearch('')} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className={`glass-pill shrink-0 inline-flex items-center gap-1.5 px-4 min-h-[44px] text-xs font-semibold ${
                activeFilterCount > 0 ? 'text-[var(--accent-primary-ink)] border-[var(--border-strong)]' : ''
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="inline-flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[var(--accent-primary)] px-1 text-[10px] font-bold text-white tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Quick Chip Rail */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                ['all', 'All'],
                ['incomplete', 'Remaining'],
                ['completed', 'Done'],
                ['pinned', 'Pinned'],
                ['post_game', 'Post-Game'],
              ] as [StatusFilter, string][]
            ).map(([val, label]) => (
              <GlassChip
                key={val}
                active={statusFilter === val}
                label={label}
                onClick={() => setStatusFilter(val)}
              />
            ))}
            <GlassChip
              active={hideCompleted}
              icon={<EyeOff className="h-3.5 w-3.5" />}
              label="Hide Done"
              onClick={() => setHideCompleted((v) => !v)}
            />
            <GlassChip
              active={missableOnly}
              label="Missable"
              onClick={() => setMissableOnly((v) => !v)}
            />
            {(activeFilterCount > 0 || statusFilter !== 'all' || search) && (
              <GlassChip
                icon={<RotateCcw className="h-3.5 w-3.5" />}
                label="Reset"
                onClick={clearFilters}
              />
            )}
          </div>

          {/* Checklist Cards */}
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="glass-card p-10 text-center space-y-3">
                <p className="text-sm font-medium text-[var(--text-secondary)]">
                  No requirements match your filters.
                </p>
                <button onClick={clearFilters} className="glass-pill px-4 py-2 text-xs font-semibold">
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
                return (
                  <div key={item.id} className="space-y-2.5">
                    {showGroupHeader && (
                      <div className="flex items-center justify-between px-1 pt-2">
                        <span className="text-xs font-semibold text-[var(--text-muted)]">
                          {item.officialGroup}
                        </span>
                        {groupStat && (
                          <span className="text-xs font-semibold tabular-nums text-[var(--text-muted)]">
                            {groupStat.completed}/{groupStat.total} · {groupStat.percent}%
                          </span>
                        )}
                      </div>
                    )}
                    <ScrollReveal delayMs={Math.min(idx, 5) * 24}>
                      <ChecklistCardRow
                        item={item}
                        progress={state.checklist[item.id]}
                        compact={state.settings.compactMode}
                        highlighted={highlightedId === item.id}
                        onOpenDetail={() => setSelectedId(item.id)}
                        onSetValue={(v) => onSetValue(item.id, v)}
                        onToggleComplete={() => onToggleComplete(item.id)}
                      />
                    </ScrollReveal>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* Filters Bottom Sheet */}
      <GlassBottomSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filter & Sort"
        subtitle={`${filtered.length} of ${CHECKLIST_ITEMS.length} shown`}
        initialSnap="half"
        headerRight={
          activeFilterCount > 0 ? (
            <button
              onClick={clearFilters}
              className="text-xs font-semibold text-[var(--accent-primary-ink)] px-2 py-1"
            >
              Reset
            </button>
          ) : undefined
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Category</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as 'All' | ChecklistCategory)}
                className="glass-well w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-white dark:bg-slate-900">
                    {c === 'All' ? 'All Categories' : c}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Region</span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as 'All' | RegionTag)}
                className="glass-well w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r} className="bg-white dark:bg-slate-900">
                    {r === 'All' ? 'All Regions' : r}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Chapter</span>
              <select
                value={chapter}
                onChange={(e) => setChapter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="glass-well w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none"
              >
                <option value="all" className="bg-white dark:bg-slate-900">All Chapters</option>
                {CHAPTERS.filter((c) => c.id > 0).map((c) => (
                  <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-muted)]">Sort By</span>
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="glass-well w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none"
              >
                <option value="official" className="bg-white dark:bg-slate-900">Game Official Order</option>
                <option value="order" className="bg-white dark:bg-slate-900">Recommended Order</option>
                <option value="incomplete_first" className="bg-white dark:bg-slate-900">Remaining First</option>
                <option value="completed_first" className="bg-white dark:bg-slate-900">Completed First</option>
                <option value="priority" className="bg-white dark:bg-slate-900">Priority</option>
                <option value="missable" className="bg-white dark:bg-slate-900">Missable Risk</option>
                <option value="alpha" className="bg-white dark:bg-slate-900">Alphabetical</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <GlassChip active={hideCompleted} label="Hide Completed" onClick={() => setHideCompleted((v) => !v)} />
            <GlassChip active={missableOnly} label="Missable Only" onClick={() => setMissableOnly((v) => !v)} />
            <GlassChip active={numericalOnly} label="Numerical Only" onClick={() => setNumericalOnly((v) => !v)} />
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="w-full glass-primary py-3 text-sm font-semibold"
          >
            Show {filtered.length} Results
          </button>
        </div>
      </GlassBottomSheet>

      {/* Checklist Item Detail Bottom Sheet */}
      {selectedItem && (
        <ChecklistDetailSheet
          item={selectedItem}
          progress={state.checklist[selectedItem.id]}
          droneMatrix={state.droneMatrix}
          shootingMatrix={state.shootingMatrix}
          wainkCounts={state.wainkCounts}
          inSession={state.session.focusChecklistIds.includes(selectedItem.id)}
          onClose={() => setSelectedId(null)}
          onSetValue={(v) => onSetValue(selectedItem.id, v)}
          onToggleComplete={() => onToggleComplete(selectedItem.id)}
          onToggleSubItem={(subId) => onToggleSubItem(selectedItem.id, subId)}
          onToggleDroneCell={onToggleDroneCell}
          onToggleShootingCell={onToggleShootingCell}
          onSetWainkCategory={onSetWainkCategory}
          onToggleFocus={() => onToggleFocusItem(selectedItem.id)}
          onSetNote={(note) => onSetNote(selectedItem.id, note)}
          onSetCustomStatus={(s) => onSetCustomStatus(selectedItem.id, s)}
          onJumpToTrophy={(tid) => {
            setSelectedId(null);
            onJumpToTrophy(tid);
          }}
          onShowOnMap={(pinId) => {
            setSelectedId(null);
            onShowOnMap(pinId);
          }}
        />
      )}
    </div>
  );
}

function ChecklistCardRow({
  item,
  progress,
  compact,
  highlighted,
  onOpenDetail,
  onSetValue,
  onToggleComplete,
}: {
  item: ChecklistItem;
  progress: TrackerState['checklist'][string];
  compact: boolean;
  highlighted: boolean;
  onOpenDetail: () => void;
  onSetValue: (val: number) => void;
  onToggleComplete: () => void;
}) {
  const current = progress?.current ?? 0;
  const done = Boolean(progress?.completed || current >= item.requiredCount);
  const pct = Math.round(getChecklistItemFraction(item, current) * 100);
  const step = item.stepSize ?? 1;
  const riskMeta = MISSABLE_META[item.missableRisk];

  return (
    <div
      id={`chk-${item.id}`}
      className={`glass-card ${compact ? 'p-3.5' : 'p-4'} ${
        highlighted ? 'ring-2 ring-[var(--accent-primary)]' : ''
      } ${done ? 'opacity-85' : ''}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          <CheckBounce
            checked={done}
            onClick={onToggleComplete}
            ariaLabel={done ? `Mark ${item.name} incomplete` : `Mark ${item.name} complete`}
          />
        </div>

        <button
          type="button"
          onClick={onOpenDetail}
          className="min-w-0 flex-1 text-left group"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className={`text-[15px] font-semibold tracking-tight leading-snug ${done ? 'line-through text-[var(--text-muted)]' : ''}`}>
                  {item.name}
                </h3>
                {item.missableRisk !== 'safe_post_game' && (
                  <GlassBadge tone={riskMeta.tone}>{riskMeta.shortLabel}</GlassBadge>
                )}
                {progress?.customStatus === 'pinned' && (
                  <GlassBadge tone="info">
                    <Pin className="h-2.5 w-2.5" /> Pinned
                  </GlassBadge>
                )}
              </div>
              {!compact && (
                <p className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-1">
                  {item.oneLiner}
                </p>
              )}
            </div>
            <ChevronRight className="h-4 w-4 text-[var(--text-muted)] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
          </div>

          <div className="mt-2.5 flex items-center gap-2.5">
            <div className="flex-1 h-1.5 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  background: done ? '#10b981' : 'var(--scroll-gradient)',
                }}
              />
            </div>
            <span className="text-[11px] font-semibold tabular-nums text-[var(--text-secondary)] shrink-0">
              {formatNumber(current, item.isCurrency)}/{formatNumber(item.requiredCount, item.isCurrency)}
            </span>
          </div>
        </button>
      </div>

      {/* Inline Quick Stepper */}
      <div className="mt-3 pl-9 flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[var(--text-muted)] truncate">
          {item.category} · {item.weightPercent}%
        </span>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="glass-well inline-flex items-center rounded-full p-0.5">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onSetValue(current - step);
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[var(--hover-btn-bg)] transition active:scale-90"
              aria-label={`Decrease ${item.name} by ${formatNumber(step, item.isCurrency)}, currently ${formatNumber(current, item.isCurrency)} of ${formatNumber(item.requiredCount, item.isCurrency)}`}
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span
              className="min-w-[52px] text-center text-xs font-bold tabular-nums px-1"
              role="status"
              aria-label={`${item.name} progress: ${formatNumber(current, item.isCurrency)} of ${formatNumber(item.requiredCount, item.isCurrency)}`}
            >
              {formatNumber(current, item.isCurrency)}/{formatNumber(item.requiredCount, item.isCurrency)}
            </span>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onSetValue(current + step);
              }}
              className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-[var(--hover-btn-bg)] transition active:scale-90"
              aria-label={`Increase ${item.name} by ${formatNumber(step, item.isCurrency)}, currently ${formatNumber(current, item.isCurrency)} of ${formatNumber(item.requiredCount, item.isCurrency)}`}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          {!done && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('success');
                onSetValue(item.requiredCount);
              }}
              className="glass-pill px-2.5 h-8 text-[11px] font-semibold"
              aria-label={`Set ${item.name} to maximum ${formatNumber(item.requiredCount, item.isCurrency)} of ${formatNumber(item.requiredCount, item.isCurrency)}`}
            >
              Max
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ChecklistDetailSheet({
  item,
  progress,
  droneMatrix,
  shootingMatrix,
  wainkCounts,
  inSession,
  onClose,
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
}: {
  item: ChecklistItem;
  progress: TrackerState['checklist'][string];
  droneMatrix: Record<string, boolean>;
  shootingMatrix: Record<string, boolean>;
  wainkCounts: Record<string, number>;
  inSession: boolean;
  onClose: () => void;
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
}) {
  const mapLinks = INTERACTIVE_MAP_LINKS[item.id] ?? [];
  const linkedPinId = findPinIdForChecklist(item.id);
  const current = progress?.current ?? 0;
  const done = Boolean(progress?.completed || current >= item.requiredCount);
  const pct = Math.round(getChecklistItemFraction(item, current) * 100);
  const step = item.stepSize ?? 1;
  const confMeta = CONFIDENCE_META[item.confidence];
  const est = formatDuration(item.estimatedMinutes);

  return (
    <GlassBottomSheet
      open
      onClose={onClose}
      title={item.name}
      subtitle={`${item.officialGroup} · ${item.weightPercent}% weight${est ? ` · ${est}` : ''}`}
      initialSnap="full"
      headerRight={
        <CheckBounce
          checked={done}
          onClick={onToggleComplete}
          ariaLabel={done ? `Mark ${item.name} incomplete` : `Mark ${item.name} complete`}
        />
      }
    >
      <div className="space-y-4 text-xs">
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{item.oneLiner}</p>

        {/* Big Touch Counter */}
        <div className="glass-well rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Progress</span>
            <span className="text-sm font-bold tabular-nums">
              {formatNumber(current, item.isCurrency)}/{formatNumber(item.requiredCount, item.isCurrency)}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, background: done ? '#10b981' : 'var(--scroll-gradient)' }}
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onSetValue(current - step);
              }}
              className="glass-pill h-11 w-11 flex items-center justify-center"
              aria-label={`Decrease ${item.name} by ${formatNumber(step, item.isCurrency)}, currently ${formatNumber(current, item.isCurrency)} of ${formatNumber(item.requiredCount, item.isCurrency)}`}
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              min={0}
              max={item.requiredCount}
              value={current}
              aria-label={`${item.name} count, out of ${formatNumber(item.requiredCount, item.isCurrency)}`}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                onSetValue(Number.isNaN(parsed) ? 0 : parsed);
              }}
              className="flex-1 h-11 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-center text-sm font-bold tabular-nums outline-none"
            />
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onSetValue(current + step);
              }}
              className="glass-primary h-11 px-4 text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus className="h-4 w-4" /> +{formatNumber(step, item.isCurrency)}
            </button>
          </div>
        </div>

        {/* Metadata Pills */}
        <div className="flex flex-wrap gap-1.5">
          <GlassBadge tone="neutral">{item.category}</GlassBadge>
          <GlassBadge tone="info">{item.recommendedStage}</GlassBadge>
          {item.confidence !== 'confirmed' && <GlassBadge tone={confMeta.tone}>{confMeta.label}</GlassBadge>}
        </div>

        {item.missableNote && (
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-amber-800 dark:text-amber-200 leading-relaxed">
            <strong>Warning:</strong> {item.missableNote}
          </div>
        )}

        {item.disputedNote && (
          <div className="rounded-2xl border border-orange-500/25 bg-orange-500/10 p-3.5 text-orange-800 dark:text-orange-200 leading-relaxed">
            <strong>Note:</strong> {item.disputedNote}
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onToggleFocus}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold border transition ${
              inSession
                ? 'bg-rose-500/14 border-rose-500/30 text-rose-600 dark:text-rose-300'
                : 'glass-pill text-[var(--text-primary)]'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            {inSession ? 'In Session' : 'Add to Session'}
          </button>
          {linkedPinId && (
            <button
              onClick={() => onShowOnMap(linkedPinId)}
              className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--accent-secondary-ink)]"
            >
              <MapPin className="h-3.5 w-3.5" />
              Show on Map
            </button>
          )}
          {mapLinks.map((lnk) => (
            <a
              key={lnk.url + lnk.label}
              href={lnk.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold"
            >
              {lnk.label}
              <ExternalLink className="h-3 w-3 opacity-70" />
            </a>
          ))}
        </div>

        {/* Instructions */}
        <div>
          <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">How to Complete</div>
          <ul className="space-y-1.5 list-disc list-inside text-[var(--text-secondary)] leading-relaxed">
            {item.instructions.map((stepText, idx) => (
              <li key={idx}>{stepText}</li>
            ))}
          </ul>
        </div>

        {/* Granular Trackers */}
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
                  <span className="text-xs font-semibold text-[var(--text-muted)]">Sub-Checklist</span>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums">
                    {progress.subChecked.length} / {item.subItems.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {item.subItems.map((sub, sIdx) => {
                    const showSubGroup =
                      Boolean(sub.group) &&
                      (sIdx === 0 || item.subItems![sIdx - 1].group !== sub.group);
                    const checked = progress.subChecked.includes(sub.id);
                    return (
                      <div key={sub.id} className="contents">
                        {showSubGroup && (
                          <div className="sm:col-span-2 pt-2 text-[11px] font-semibold text-[var(--accent-secondary-ink)]">
                            {sub.group}
                          </div>
                        )}
                        <button
                          onClick={() => {
                            triggerHaptic(checked ? 'light' : 'success');
                            onToggleSubItem(sub.id);
                          }}
                          className={`glass-well rounded-2xl p-2.5 text-left flex items-start gap-2.5 transition ${
                            checked ? 'bg-emerald-500/12 border-emerald-500/25' : ''
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                              checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-[var(--text-muted)]/45'
                            }`}
                          >
                            {checked && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={`font-medium ${checked ? 'line-through opacity-70' : ''}`}>
                              {sub.label}
                            </span>
                            {sub.detail && (
                              <span className="block text-[11px] text-[var(--text-muted)]">{sub.detail}</span>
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

        {item.tips.length > 0 && (
          <div className="glass-well rounded-2xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-secondary-ink)] mb-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Tips
            </div>
            <ul className="space-y-1 text-[var(--text-secondary)]">
              {item.tips.map((tip, i) => (
                <li key={i}>• {tip}</li>
              ))}
            </ul>
          </div>
        )}

        {item.relatedTrophyIds.length > 0 && (
          <div>
            <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">Related Trophies</div>
            <div className="flex flex-wrap gap-1.5">
              {item.relatedTrophyIds.map((tid) => {
                const t = TROPHY_MAP[tid];
                if (!t) return null;
                return (
                  <button
                    key={tid}
                    onClick={() => onJumpToTrophy(tid)}
                    className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                  >
                    <Trophy className="h-3.5 w-3.5 text-amber-500" />
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Priority Tag</div>
          <div className="flex flex-wrap gap-1.5">
            {(['default', 'pinned', 'deferred'] as const).map((s) => (
              <GlassChip
                key={s}
                active={(progress.customStatus ?? 'default') === s}
                label={s.charAt(0).toUpperCase() + s.slice(1)}
                onClick={() => onSetCustomStatus(s)}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
            Personal Note
          </label>
          <textarea
            value={progress.note}
            onChange={(e) => onSetNote(e.target.value)}
            rows={3}
            placeholder="Track missing areas, unmarked ops, or personal reminders…"
            className="glass-well w-full rounded-2xl p-3 text-xs outline-none resize-none placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div>
          <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">Sources</div>
          <SourceChips sourceIds={item.sourceIds} />
        </div>
      </div>
    </GlassBottomSheet>
  );
}
