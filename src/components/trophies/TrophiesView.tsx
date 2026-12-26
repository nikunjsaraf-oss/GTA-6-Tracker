/*
 * ============================================================================
 * FILE: src/components/trophies/TrophiesView.tsx — Liquid Glass Trophy Tracker
 * ============================================================================
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bug,
  Check,
  CheckSquare,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { CHECKLIST_MAP } from '../../data/checklist';
import { findPinIdForTrophy } from '../../data/pinLinks';
import { TROPHIES, TROPHY_MAP } from '../../data/trophies';
import { TROPHY_SUB_CHECKLISTS } from '../../data/trophySubChecklists';
import type {
  TrackerState,
  TrophyCategory,
  TrophyGrade,
  TrophyItem,
  TrophyStatus,
} from '../../types';
import {
  CONFIDENCE_META,
  formatDateTime,
  formatDuration,
  GRADE_META,
  MISSABLE_META,
} from '../../utils/format';
import { PLATINUM_TROPHY_ID, type TrackerAnalytics } from '../../utils/progress';
import { isPlatinumFocus, platinumStats, roadmapStage, ROADMAP_STAGE_LABEL, sortRoadmap } from '../../utils/focus';
import { GlassBadge } from '../common/GlassBadge';
import { ScrollReveal } from '../common/ScrollReveal';
import { SourceChips } from '../common/SourceChips';
import {
  GlassBottomSheet,
  GlassChip,
  GlassSegmentedControl,
  triggerHaptic,
} from '../ui/LiquidGlass';

type SortMode = 'order' | 'grade' | 'alpha' | 'missable' | 'incomplete_first' | 'completed_first' | 'roadmap';

interface TrophiesViewProps {
  state: TrackerState;
  analytics: TrackerAnalytics;
  highlightedId: string | null;
  onClearHighlight: () => void;
  onSetUnlocked: (id: string, unlocked: boolean) => void;
  onSetStatus: (id: string, status: TrophyStatus) => void;
  onToggleSubItem: (trophyId: string, subId: string) => void;
  onSetNote: (id: string, note: string) => void;
  onToggleSpoiler: (id: string) => void;
  onJumpToChecklist: (checklistId: string) => void;
  onShowOnMap: (pinId: string) => void;
}

const CATEGORIES: ('All' | TrophyCategory)[] = [
  'All',
  'Platinum',
  'Story',
  'Side Missions',
  'Activities',
  'Collectibles',
  'Miscellaneous',
];

export function TrophiesView({
  state,
  analytics,
  highlightedId,
  onClearHighlight,
  onSetUnlocked,
  onSetStatus,
  onToggleSubItem,
  onSetNote,
  onToggleSpoiler,
  onJumpToChecklist,
  onShowOnMap,
}: TrophiesViewProps) {
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState<'all' | TrophyGrade>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | TrophyCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | TrophyStatus>('all');
  const [hideCompleted, setHideCompleted] = useState(false);
  const [hiddenOnly, setHiddenOnly] = useState(false);
  const [missableOnly, setMissableOnly] = useState(false);
  const [storyOnly, setStoryOnly] = useState(false);
  const [postGameOnly, setPostGameOnly] = useState(false);
  const platinum = isPlatinumFocus(state);
  const [sortMode, setSortMode] = useState<SortMode>(platinum ? 'roadmap' : 'order');
  useEffect(() => { setSortMode(platinum ? 'roadmap' : 'order'); }, [platinum]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (highlightedId) {
      setSelectedId(highlightedId);
      const el = document.getElementById(`trp-${highlightedId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const timer = window.setTimeout(onClearHighlight, 2500);
      return () => window.clearTimeout(timer);
    }
  }, [highlightedId, onClearHighlight]);

  const clearFilters = () => {
    setSearch('');
    setGradeFilter('all');
    setCategoryFilter('All');
    setStatusFilter('all');
    setHideCompleted(false);
    setHiddenOnly(false);
    setMissableOnly(false);
    setStoryOnly(false);
    setPostGameOnly(false);
    setSortMode('order');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const gradeRank: Record<TrophyGrade, number> = { platinum: 0, gold: 1, silver: 2, bronze: 3 };
    const riskRank: Record<string, number> = {
      confirmed_missable: 0,
      story_decision: 1,
      disputed_potential: 2,
      time_sensitive: 3,
      safe_post_game: 4,
    };

    const items = TROPHIES.filter((t) => {
      const p = state.trophies[t.id];
      const unlocked = t.id === PLATINUM_TROPHY_ID ? analytics.platinumUnlocked : Boolean(p?.unlocked);
      const status = unlocked ? 'completed' : p?.status ?? 'not_started';

      if (gradeFilter !== 'all' && t.grade !== gradeFilter) return false;
      if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (hideCompleted && unlocked) return false;
      if (hiddenOnly && !t.hidden) return false;
      if (missableOnly && t.missableRisk === 'safe_post_game') return false;
      if (storyOnly && t.category !== 'Story') return false;
      if (postGameOnly && !t.postGameAvailable) return false;

      if (q) {
        const hay = `${t.name} ${t.officialDescription} ${t.unlockExplanation} ${t.category} ${t.walkthrough.join(' ')} ${t.relatedMissions.join(' ')} ${t.tips.join(' ')} ${t.knownBugs ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === 'roadmap') return sortRoadmap(items, state);
    items.sort((a, b) => {
      const aDone = a.id === PLATINUM_TROPHY_ID ? analytics.platinumUnlocked : Boolean(state.trophies[a.id]?.unlocked);
      const bDone = b.id === PLATINUM_TROPHY_ID ? analytics.platinumUnlocked : Boolean(state.trophies[b.id]?.unlocked);
      if (sortMode === 'alpha') return a.name.localeCompare(b.name);
      if (sortMode === 'grade') return gradeRank[a.grade] - gradeRank[b.grade] || a.order - b.order;
      if (sortMode === 'missable') return riskRank[a.missableRisk] - riskRank[b.missableRisk];
      if (sortMode === 'incomplete_first') return Number(aDone) - Number(bDone) || a.order - b.order;
      if (sortMode === 'completed_first') return Number(bDone) - Number(aDone) || a.order - b.order;
      return a.order - b.order;
    });

    return items;
  }, [
    search,
    gradeFilter,
    categoryFilter,
    statusFilter,
    hideCompleted,
    hiddenOnly,
    missableOnly,
    storyOnly,
    postGameOnly,
    sortMode,
    state,
    analytics.platinumUnlocked,
  ]);

  const activeFilterCount =
    (categoryFilter !== 'All' ? 1 : 0) +
    (sortMode !== 'order' ? 1 : 0) +
    (hideCompleted ? 1 : 0) +
    (hiddenOnly ? 1 : 0) +
    (missableOnly ? 1 : 0) +
    (storyOnly ? 1 : 0) +
    (postGameOnly ? 1 : 0);

  const selectedTrophy = selectedId ? TROPHY_MAP[selectedId] ?? null : null;

  return (
    <div className="space-y-4">
      {/* Frosted Summary Card */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-[var(--accent-secondary-ink)]">
                {analytics.trophiesUnlocked}
              </span>
              <span className="text-lg font-medium text-[var(--text-muted)] tabular-nums">
                / {analytics.trophiesTotal}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
              {analytics.trophiesPercent.toFixed(1)}% unlocked · {analytics.trophiesInProgress} in progress · 0 online
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {analytics.gradeBreakdown.map((g) => {
            const meta = GRADE_META[g.grade];
            const active = gradeFilter === g.grade;
            return (
              <button
                key={g.grade}
                onClick={() => {
                  triggerHaptic('light');
                  setGradeFilter(active ? 'all' : g.grade);
                }}
                className={`rounded-2xl p-3 text-left transition-all border active:scale-[0.97] ${
                  active
                    ? 'bg-[var(--accent-soft-primary)] border-[var(--border-strong)] shadow-sm'
                    : 'glass-well'
                }`}
              >
                <div className={`text-[11px] font-semibold ${meta.color}`}>{meta.label}</div>
                <div className="mt-0.5 text-base font-bold tabular-nums">
                  {g.unlocked}<span className="text-xs font-medium text-[var(--text-muted)]">/{g.total}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {platinum && (() => {
        const ps = platinumStats(state);
        return (
          <div className="glass-card p-4 space-y-1" aria-label="Platinum roadmap">
            <div className="text-sm font-bold">🏆 Platinum roadmap · {ps.percent.toFixed(1)}% · {ps.remaining} left</div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Order: Story → Missables → Collectibles → Grind.
              {ps.missableRemaining > 0 && <> ⚠ <strong>{ps.missableRemaining} missable-risk trophies</strong> still locked — grab those before advancing the story.</>}
            </p>
          </div>
        );
      })()}

      {/* Compact Search + Filter Sheet Trigger */}
      <div className="flex items-center gap-2">
        <div className="glass-card flex-1 flex items-center gap-2.5 rounded-full px-4 py-2.5 min-h-[44px]">
          <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search trophies"
            placeholder="Search 55 trophies…"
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

      {/* Quick Filter Chip Rail */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {(
          [
            ['all', 'All'],
            ['not_started', 'Remaining'],
            ['in_progress', 'In Progress'],
            ['completed', 'Unlocked'],
          ] as const
        ).map(([val, label]) => (
          <GlassChip
            key={val}
            active={statusFilter === val}
            label={label}
            onClick={() => setStatusFilter(val)}
          />
        ))}
        <GlassChip active={hiddenOnly} label="Hidden" count="28" onClick={() => setHiddenOnly((v) => !v)} />
        <GlassChip active={missableOnly} label="Missable" onClick={() => setMissableOnly((v) => !v)} />
        <GlassChip active={hideCompleted} icon={<EyeOff className="h-3.5 w-3.5" />} label="Hide Done" onClick={() => setHideCompleted((v) => !v)} />
        {(activeFilterCount > 0 || gradeFilter !== 'all' || statusFilter !== 'all' || search) && (
          <GlassChip icon={<RotateCcw className="h-3.5 w-3.5" />} label="Reset" onClick={clearFilters} />
        )}
      </div>

      {/* Trophy Rows */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="glass-card p-10 text-center space-y-3">
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              No trophies match the current filters.
            </p>
            <button onClick={clearFilters} className="glass-pill px-4 py-2 text-xs font-semibold">
              Reset Filters
            </button>
          </div>
        ) : (
          filtered.map((trophy, idx) => (
            <ScrollReveal key={trophy.id} delayMs={Math.min(idx, 5) * 20}>
              <TrophyCardRow
                trophy={trophy}
                progress={state.trophies[trophy.id]}
                platinumUnlocked={analytics.platinumUnlocked}
                spoilerFree={state.settings.spoilerFree}
                compact={state.settings.compactMode}
                highlighted={highlightedId === trophy.id}
                onOpenDetail={() => setSelectedId(trophy.id)}
                onToggleUnlock={() => {
                  const isPlat = trophy.id === PLATINUM_TROPHY_ID;
                  const unlocked = isPlat ? analytics.platinumUnlocked : Boolean(state.trophies[trophy.id]?.unlocked);
                  triggerHaptic(unlocked ? 'light' : 'success');
                  onSetUnlocked(trophy.id, !unlocked);
                }}
              />
            </ScrollReveal>
          ))
        )}
      </div>

      {/* Filters Bottom Sheet */}
      <GlassBottomSheet
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filter & Sort Trophies"
        subtitle={`${filtered.length} of ${TROPHIES.length} shown`}
        initialSnap="half"
        headerRight={
          activeFilterCount > 0 ? (
            <button onClick={clearFilters} className="text-xs font-semibold text-[var(--accent-primary-ink)] px-2 py-1">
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
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'All' | TrophyCategory)}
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
              <span className="text-xs font-semibold text-[var(--text-muted)]">Sort By</span>
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="glass-well w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none"
              >
                <option value="order" className="bg-white dark:bg-slate-900">Recommended Order</option>
                <option value="grade" className="bg-white dark:bg-slate-900">By Grade</option>
                <option value="incomplete_first" className="bg-white dark:bg-slate-900">Remaining First</option>
                <option value="completed_first" className="bg-white dark:bg-slate-900">Unlocked First</option>
                <option value="missable" className="bg-white dark:bg-slate-900">Missable Risk</option>
                <option value="roadmap" className="bg-white dark:bg-slate-900">Platinum Roadmap</option>
                <option value="alpha" className="bg-white dark:bg-slate-900">Alphabetical</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <GlassChip active={hiddenOnly} label="Hidden (28)" onClick={() => setHiddenOnly((v) => !v)} />
            <GlassChip active={missableOnly} label="Missable Only" onClick={() => setMissableOnly((v) => !v)} />
            <GlassChip active={storyOnly} label="Story Only" onClick={() => setStoryOnly((v) => !v)} />
            <GlassChip active={postGameOnly} label="Post-Game Safe" onClick={() => setPostGameOnly((v) => !v)} />
            <GlassChip active={hideCompleted} label="Hide Unlocked" onClick={() => setHideCompleted((v) => !v)} />
          </div>
          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="w-full glass-primary py-3 text-sm font-semibold"
          >
            Show {filtered.length} Trophies
          </button>
        </div>
      </GlassBottomSheet>

      {/* Trophy Detail Bottom Sheet */}
      {selectedTrophy && (
        <TrophyDetailSheet
          trophy={selectedTrophy}
          progress={state.trophies[selectedTrophy.id]}
          platinumUnlocked={analytics.platinumUnlocked}
          spoilerFree={state.settings.spoilerFree}
          onClose={() => setSelectedId(null)}
          onSetUnlocked={(u) => onSetUnlocked(selectedTrophy.id, u)}
          onSetStatus={(s) => onSetStatus(selectedTrophy.id, s)}
          onToggleSubItem={(subId) => onToggleSubItem(selectedTrophy.id, subId)}
          onSetNote={(note) => onSetNote(selectedTrophy.id, note)}
          onToggleSpoiler={() => onToggleSpoiler(selectedTrophy.id)}
          onJumpToChecklist={(cid) => {
            setSelectedId(null);
            onJumpToChecklist(cid);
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

function TrophyCardRow({
  trophy,
  progress,
  platinumUnlocked,
  spoilerFree,
  compact,
  highlighted,
  onOpenDetail,
  onToggleUnlock,
}: {
  trophy: TrophyItem;
  progress: TrackerState['trophies'][string];
  platinumUnlocked: boolean;
  spoilerFree: boolean;
  compact: boolean;
  highlighted: boolean;
  onOpenDetail: () => void;
  onToggleUnlock: () => void;
}) {
  const isPlat = trophy.id === PLATINUM_TROPHY_ID;
  const unlocked = isPlat ? platinumUnlocked : Boolean(progress?.unlocked);
  const gradeMeta = GRADE_META[trophy.grade];
  const riskMeta = MISSABLE_META[trophy.missableRisk];
  const isMasked = spoilerFree && trophy.hidden && !progress?.spoilerRevealed && !unlocked;

  return (
    <div
      id={`trp-${trophy.id}`}
      className={`glass-card flex items-center gap-3 ${compact ? 'p-3' : 'p-4'} ${
        highlighted ? 'ring-2 ring-[var(--accent-secondary)]' : ''
      } ${unlocked ? 'opacity-90' : ''}`}
    >
      <button
        type="button"
        onClick={onToggleUnlock}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border transition-all active:scale-90 ${
          unlocked
            ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_6px_16px_-4px_rgba(16,185,129,0.5)]'
            : `${gradeMeta.bg} ${gradeMeta.color}`
        }`}
        aria-label={isPlat ? 'Platinum trophy status' : `Toggle ${trophy.name}`}
      >
        {unlocked ? (
          <Check className="h-5 w-5 stroke-[2.6] check-pop" />
        ) : isPlat ? (
          <Lock className="h-4.5 w-4.5" />
        ) : (
          <Trophy className="h-4.5 w-4.5" />
        )}
      </button>

      <button type="button" onClick={onOpenDetail} className="min-w-0 flex-1 text-left group">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="text-[15px] font-semibold tracking-tight leading-snug">{trophy.name}</h3>
              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${gradeMeta.bg} ${gradeMeta.color}`}>
                <Award className="h-2.5 w-2.5" />
                {gradeMeta.label}
              </span>
              {trophy.missableRisk !== 'safe_post_game' && (
                <GlassBadge tone={riskMeta.tone}>{riskMeta.shortLabel}</GlassBadge>
              )}
              {trophy.hidden && !unlocked && <GlassBadge tone="platinum">Hidden</GlassBadge>}
              {!isPlat && <GlassBadge tone="neutral">{ROADMAP_STAGE_LABEL[roadmapStage(trophy)]}</GlassBadge>}
            </div>
            {!compact && (
              <p className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-1">
                {isMasked ? 'Hidden description — tap to reveal' : trophy.officialDescription}
              </p>
            )}
          </div>
          <ChevronRight className="h-4 w-4 text-[var(--text-muted)] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
        </div>
        {trophy.targetCount && typeof progress?.currentCount === 'number' && !unlocked && progress.currentCount > 0 && (
          <div className="mt-1.5 text-[11px] font-semibold tabular-nums text-[var(--accent-secondary-ink)]">
            {trophy.unitLabel === '$' ? `$${progress.currentCount.toLocaleString()}` : progress.currentCount} /{' '}
            {trophy.unitLabel === '$' ? `$${trophy.targetCount.toLocaleString()}` : trophy.targetCount}
          </div>
        )}
      </button>
    </div>
  );
}

function TrophyDetailSheet({
  trophy,
  progress,
  platinumUnlocked,
  spoilerFree,
  onClose,
  onSetUnlocked,
  onSetStatus,
  onToggleSubItem,
  onSetNote,
  onToggleSpoiler,
  onJumpToChecklist,
  onShowOnMap,
}: {
  trophy: TrophyItem;
  progress: TrackerState['trophies'][string];
  platinumUnlocked: boolean;
  spoilerFree: boolean;
  onClose: () => void;
  onSetUnlocked: (u: boolean) => void;
  onSetStatus: (s: TrophyStatus) => void;
  onToggleSubItem: (subId: string) => void;
  onSetNote: (note: string) => void;
  onToggleSpoiler: () => void;
  onJumpToChecklist: (id: string) => void;
  onShowOnMap: (pinId: string) => void;
}) {
  const isPlat = trophy.id === PLATINUM_TROPHY_ID;
  const linkedPinId = findPinIdForTrophy(trophy.id);
  const unlocked = isPlat ? platinumUnlocked : Boolean(progress?.unlocked);
  const status: TrophyStatus = unlocked ? 'completed' : progress?.status ?? 'not_started';
  const gradeMeta = GRADE_META[trophy.grade];
  const confMeta = CONFIDENCE_META[trophy.confidence];
  const isMasked = spoilerFree && trophy.hidden && !progress?.spoilerRevealed && !unlocked;
  const est = formatDuration(trophy.estimatedMinutes);
  const subChecklist = TROPHY_SUB_CHECKLISTS[trophy.id] ?? [];
  const subChecked = progress?.subChecked ?? [];

  return (
    <GlassBottomSheet
      open
      onClose={onClose}
      title={trophy.name}
      subtitle={`${gradeMeta.label} · ${trophy.category}${est ? ` · ${est}` : ''}`}
      initialSnap="full"
    >
      <div className="space-y-4 text-xs">
        {/* Unlock Status Segmented Control */}
        {!isPlat ? (
          <GlassSegmentedControl
            fullWidth
            ariaLabel="Trophy status"
            value={status}
            onChange={(val) => {
              triggerHaptic(val === 'completed' ? 'success' : 'light');
              onSetStatus(val);
            }}
            options={[
              { value: 'not_started', label: 'Not Started' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'completed', label: 'Unlocked' },
            ]}
          />
        ) : (
          <button
            type="button"
            onClick={() => onSetUnlocked(!unlocked)}
            className="w-full glass-well rounded-2xl p-3 text-center text-xs font-semibold"
          >
            {unlocked ? 'Platinum Unlocked!' : 'Auto-unlocks once the other 54 trophies are earned.'}
          </button>
        )}

        {unlocked && progress?.unlockedAt && (
          <div className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            Earned {formatDateTime(progress.unlockedAt)}
          </div>
        )}

        {isMasked ? (
          <div className="glass-well rounded-2xl p-6 text-center space-y-3">
            <Eye className="h-6 w-6 text-[var(--accent-primary-ink)] mx-auto" />
            <p className="text-sm text-[var(--text-secondary)]">
              Hidden trophy details are blurred while Spoiler-Free Mode is on.
            </p>
            <button onClick={onToggleSpoiler} className="glass-primary px-5 py-2.5 text-xs font-semibold">
              Reveal Details
            </button>
          </div>
        ) : (
          <>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {trophy.officialDescription}
            </p>

            <div className="flex flex-wrap gap-1.5">
              <GlassBadge tone="info">{trophy.recommendedStage}</GlassBadge>
              <GlassBadge tone="neutral">{trophy.postGameAvailable ? 'Post-game safe' : 'Story progression'}</GlassBadge>
              {trophy.contributesTo100 && <GlassBadge tone="vice">Counts for 100%</GlassBadge>}
              {trophy.confidence !== 'confirmed' && <GlassBadge tone={confMeta.tone}>{confMeta.label}</GlassBadge>}
            </div>

            {trophy.missableNote && (
              <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-rose-800 dark:text-rose-200 leading-relaxed">
                <strong>Missable Warning:</strong> {trophy.missableNote}
              </div>
            )}

            {trophy.knownBugs && (
              <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-amber-900 dark:text-amber-200 leading-relaxed flex items-start gap-2">
                <Bug className="h-4 w-4 shrink-0 mt-0.5" />
                <div><strong>Known Bug:</strong> {trophy.knownBugs}</div>
              </div>
            )}

            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-1">How to Unlock</div>
              <p className="text-[var(--text-primary)] leading-relaxed">{trophy.unlockExplanation}</p>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">Walkthrough</div>
              <ol className="space-y-2 list-decimal list-inside text-[var(--text-secondary)] leading-relaxed">
                {trophy.walkthrough.map((stepText, idx) => (
                  <li key={idx}>{stepText}</li>
                ))}
              </ol>
            </div>

            {subChecklist.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[var(--text-muted)]">Sub-Checklist</span>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums">
                    {subChecked.length} / {subChecklist.length}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {subChecklist.map((sub) => {
                    const checked = subChecked.includes(sub.id);
                    return (
                      <button
                        key={sub.id}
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
                        <span className="min-w-0">
                          <span className={`block font-medium ${checked ? 'line-through opacity-70' : ''}`}>
                            {sub.label}
                          </span>
                          {sub.detail && <span className="block text-[11px] text-[var(--text-muted)]">{sub.detail}</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {trophy.tips.length > 0 && (
              <div className="glass-well rounded-2xl p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-secondary-ink)] mb-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> Tips
                </div>
                <ul className="space-y-1 text-[var(--text-secondary)]">
                  {trophy.tips.map((tip, i) => (
                    <li key={i}>• {tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {(linkedPinId || trophy.relatedChecklistIds.length > 0) && (
              <div className="flex flex-wrap gap-2">
                {linkedPinId && (
                  <button
                    onClick={() => onShowOnMap(linkedPinId)}
                    className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--accent-secondary-ink)]"
                  >
                    <MapPin className="h-3.5 w-3.5" /> Show on Map
                  </button>
                )}
                {trophy.relatedChecklistIds.map((cid) => {
                  const c = CHECKLIST_MAP[cid];
                  if (!c) return null;
                  return (
                    <button
                      key={cid}
                      onClick={() => onJumpToChecklist(cid)}
                      className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium"
                    >
                      <CheckSquare className="h-3.5 w-3.5 text-rose-500" />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">Personal Note</label>
              <textarea
                value={progress.note}
                onChange={(e) => onSetNote(e.target.value)}
                rows={3}
                placeholder="Save slot, location reminder, or progress notes…"
                className="glass-well w-full rounded-2xl p-3 text-xs outline-none resize-none placeholder:text-[var(--text-muted)]"
              />
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">Sources</div>
              <SourceChips sourceIds={trophy.sourceIds} />
            </div>
          </>
        )}
      </div>
    </GlassBottomSheet>
  );
}
