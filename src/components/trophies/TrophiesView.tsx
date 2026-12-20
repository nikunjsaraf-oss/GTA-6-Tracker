/*
 * ============================================================================
 * FILE: src/components/trophies/TrophiesView.tsx — All 55 PS5 Trophies Screen
 * ============================================================================
 * In plain English:
 *   Shows the complete GTA VI PS5 trophy list (1 Platinum, 2 Gold, 6 Silver,
 *   46 Bronze). Supports searching, filtering by grade/status/hidden/missable,
 *   Spoiler-Free blurring for the 28 hidden trophies, status tracking
 *   (Not Started / In Progress / Unlocked), expandable walkthrough guides,
 *   personal notes, and direct links to matching checklist items and map pins.
 *   The Platinum trophy unlocks automatically once the other 54 are checked.
 * ============================================================================
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bug,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lock,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { CHECKLIST_MAP } from '../../data/checklist';
import { findPinForTrophy } from '../../data/mapPins';
import { TROPHIES } from '../../data/trophies';
import { TROPHY_SUB_CHECKLISTS } from '../../data/trophySubChecklists';
import { ScrollReveal } from '../common/ScrollReveal';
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
import { GlassBadge } from '../common/GlassBadge';
import { SourceChips } from '../common/SourceChips';

type SortMode = 'order' | 'grade' | 'alpha' | 'missable' | 'incomplete_first' | 'completed_first';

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
  const [sortMode, setSortMode] = useState<SortMode>('order');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (highlightedId) {
      setExpandedIds((prev) => ({ ...prev, [highlightedId]: true }));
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
    state.trophies,
    analytics.platinumUnlocked,
  ]);

  const hasFilters =
    search !== '' ||
    gradeFilter !== 'all' ||
    categoryFilter !== 'All' ||
    statusFilter !== 'all' ||
    hideCompleted ||
    hiddenOnly ||
    missableOnly ||
    storyOnly ||
    postGameOnly;

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header Summary Card */}
      <div className="glass-panel rounded-[26px] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-300">
              Section 02 · Complete PS5 Trophy List
            </div>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight">Platinum Trophy Checklist</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              55 total trophies (1 Platinum · 2 Gold · 6 Silver · 46 Bronze · 28 hidden · 0 online). Platinum unlocks automatically once the other 54 are earned.
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <div className="text-3xl font-bold tracking-tight tabular-nums text-sky-600 dark:text-sky-300">
              {analytics.trophiesUnlocked} / {analytics.trophiesTotal}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {analytics.trophiesPercent.toFixed(1)}% unlocked · {analytics.trophiesInProgress} in progress
            </div>
          </div>
        </div>

        {/* Grade Pill Summary */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {analytics.gradeBreakdown.map((g) => {
            const meta = GRADE_META[g.grade];
            const active = gradeFilter === g.grade;
            return (
              <button
                key={g.grade}
                onClick={() => setGradeFilter(active ? 'all' : g.grade)}
                className={`glass-subtle rounded-2xl p-2.5 text-left transition border ${
                  active ? 'ring-2 ring-sky-500/60' : 'hover:bg-slate-500/8'
                }`}
              >
                <div className={`text-[11px] font-semibold ${meta.color}`}>{meta.label}</div>
                <div className="mt-0.5 text-sm font-bold tabular-nums">
                  {g.unlocked} / {g.total}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel rounded-[24px] p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="glass-subtle flex-1 flex items-center gap-2 rounded-2xl px-3 py-2">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search trophies"
              placeholder="Search trophy names, unlock guides, missions, bugs…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
            {search && (
              <button onClick={() => setSearch('')} className="text-slate-400 hover:text-slate-600">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | TrophyCategory)}
            className="glass-pill rounded-2xl px-3 py-2 text-xs font-medium outline-none"
            aria-label="Filter by trophy category"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-white dark:bg-slate-900">
                {c === 'All' ? 'All Categories' : c}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | TrophyStatus)}
            className="glass-pill rounded-2xl px-3 py-2 text-xs font-medium outline-none"
            aria-label="Filter by trophy status"
          >
            <option value="all" className="bg-white dark:bg-slate-900">All Statuses</option>
            <option value="not_started" className="bg-white dark:bg-slate-900">Not Started</option>
            <option value="in_progress" className="bg-white dark:bg-slate-900">In Progress</option>
            <option value="completed" className="bg-white dark:bg-slate-900">Completed / Unlocked</option>
          </select>
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="glass-pill rounded-2xl px-3 py-2 text-xs font-medium outline-none"
            aria-label="Sort trophies"
          >
            <option value="order" className="bg-white dark:bg-slate-900">Recommended Order</option>
            <option value="grade" className="bg-white dark:bg-slate-900">By Grade</option>
            <option value="incomplete_first" className="bg-white dark:bg-slate-900">Incomplete First</option>
            <option value="completed_first" className="bg-white dark:bg-slate-900">Completed First</option>
            <option value="missable" className="bg-white dark:bg-slate-900">Missable Risk</option>
            <option value="alpha" className="bg-white dark:bg-slate-900">Alphabetical</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', 'All'],
              ['not_started', 'Not Started'],
              ['in_progress', 'In Progress'],
              ['completed', 'Unlocked'],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              onClick={() => setStatusFilter(v)}
              className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                statusFilter === v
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
              hideCompleted ? 'bg-emerald-600 text-white' : 'glass-pill text-slate-600 dark:text-slate-300'
            }`}
          >
            <EyeOff className="h-3 w-3" /> Hide Completed
          </button>
          <button
            onClick={() => setHiddenOnly((v) => !v)}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              hiddenOnly ? 'bg-indigo-600 text-white' : 'glass-pill text-slate-600 dark:text-slate-300'
            }`}
          >
            Hidden (28)
          </button>
          <button
            onClick={() => setMissableOnly((v) => !v)}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              missableOnly ? 'bg-rose-600 text-white' : 'glass-pill text-slate-600 dark:text-slate-300'
            }`}
          >
            Missable Only
          </button>
          <button
            onClick={() => setStoryOnly((v) => !v)}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              storyOnly ? 'bg-amber-600 text-white' : 'glass-pill text-slate-600 dark:text-slate-300'
            }`}
          >
            Story
          </button>
          <button
            onClick={() => setPostGameOnly((v) => !v)}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              postGameOnly ? 'bg-emerald-600 text-white' : 'glass-pill text-slate-600 dark:text-slate-300'
            }`}
          >
            Post-Game
          </button>
          {hasFilters && (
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

      {/* Results count */}
      <div className="px-1 text-[11px] text-slate-500 dark:text-slate-400">
        Showing {filtered.length} of {TROPHIES.length} trophies
      </div>

      {/* Trophy Cards */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-[26px] p-10 text-center">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              No trophies match the current filters.
            </p>
            <button onClick={clearFilters} className="mt-3 glass-pill rounded-full px-4 py-1.5 text-xs font-medium">
              Reset Filters
            </button>
          </div>
        ) : (
          filtered.map((trophy, idx) => (
            <ScrollReveal key={trophy.id} delayMs={Math.min(idx, 5) * 30}>
              <TrophyCard
                trophy={trophy}
                progress={state.trophies[trophy.id]}
                platinumUnlocked={analytics.platinumUnlocked}
                spoilerFree={state.settings.spoilerFree}
                compact={state.settings.compactMode}
                expanded={Boolean(expandedIds[trophy.id])}
                highlighted={highlightedId === trophy.id}
                onToggleExpand={() =>
                  setExpandedIds((prev) => ({ ...prev, [trophy.id]: !prev[trophy.id] }))
                }
                onSetUnlocked={(u) => onSetUnlocked(trophy.id, u)}
                onSetStatus={(s) => onSetStatus(trophy.id, s)}
                onToggleSubItem={(subId) => onToggleSubItem(trophy.id, subId)}
                onSetNote={(note) => onSetNote(trophy.id, note)}
                onToggleSpoiler={() => onToggleSpoiler(trophy.id)}
                onJumpToChecklist={onJumpToChecklist}
                onShowOnMap={onShowOnMap}
              />
            </ScrollReveal>
          ))
        )}
      </div>
    </div>
  );
}

interface TrophyCardProps {
  trophy: TrophyItem;
  progress: TrackerState['trophies'][string];
  platinumUnlocked: boolean;
  spoilerFree: boolean;
  compact: boolean;
  expanded: boolean;
  highlighted: boolean;
  onToggleExpand: () => void;
  onSetUnlocked: (unlocked: boolean) => void;
  onSetStatus: (status: TrophyStatus) => void;
  onToggleSubItem: (subId: string) => void;
  onSetNote: (note: string) => void;
  onToggleSpoiler: () => void;
  onJumpToChecklist: (id: string) => void;
  onShowOnMap: (pinId: string) => void;
}

function TrophyCard({
  trophy,
  progress,
  platinumUnlocked,
  spoilerFree,
  compact,
  expanded,
  highlighted,
  onToggleExpand,
  onSetUnlocked,
  onSetStatus,
  onToggleSubItem,
  onSetNote,
  onToggleSpoiler,
  onJumpToChecklist,
  onShowOnMap,
}: TrophyCardProps) {
  const isPlat = trophy.id === PLATINUM_TROPHY_ID;
  const linkedPin = findPinForTrophy(trophy.id);
  const unlocked = isPlat ? platinumUnlocked : Boolean(progress?.unlocked);
  const status: TrophyStatus = unlocked ? 'completed' : progress?.status ?? 'not_started';
  const gradeMeta = GRADE_META[trophy.grade];
  const riskMeta = MISSABLE_META[trophy.missableRisk];
  const confMeta = CONFIDENCE_META[trophy.confidence];
  const isMasked = spoilerFree && trophy.hidden && !progress?.spoilerRevealed && !unlocked;
  const est = formatDuration(trophy.estimatedMinutes);
  const subChecklist = TROPHY_SUB_CHECKLISTS[trophy.id] ?? [];
  const subChecked = progress?.subChecked ?? [];

  return (
    <div
      id={`trp-${trophy.id}`}
      className={`glass-panel rounded-[24px] transition ${compact ? 'p-3' : 'p-4 sm:p-5'} ${
        highlighted ? 'ring-2 ring-sky-500/70' : ''
      } ${unlocked ? 'border-l-2 border-l-emerald-500' : ''}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          {/* Unlock toggle / Auto-Platinum indicator */}
          <button
            onClick={() => onSetUnlocked(!unlocked)}
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border transition ${
              unlocked
                ? 'bg-emerald-500/18 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                : `${gradeMeta.bg} ${gradeMeta.color} hover:scale-105`
            }`}
            title={
              isPlat
                ? 'Auto-unlocks once all other 54 trophies are earned'
                : unlocked
                  ? 'Unlocked — click to undo'
                  : 'Click to mark trophy unlocked'
            }
            aria-label={isPlat ? 'Platinum trophy auto status' : `Toggle ${trophy.name}`}
          >
            {unlocked ? (
              <Check className="h-4 w-4 stroke-[2.5]" />
            ) : isPlat ? (
              <Lock className="h-4 w-4" />
            ) : (
              <Trophy className="h-4 w-4" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className={`text-sm sm:text-[15px] font-semibold leading-snug ${unlocked ? 'text-slate-800 dark:text-slate-200' : ''}`}>
                {trophy.name}
              </h3>
              <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${gradeMeta.bg} ${gradeMeta.color}`}>
                <Award className="h-2.5 w-2.5" />
                {gradeMeta.label}
              </span>
              <GlassBadge tone="neutral">{trophy.category}</GlassBadge>
              {trophy.hidden && (
                <GlassBadge tone="platinum">Hidden</GlassBadge>
              )}
              {trophy.missableRisk !== 'safe_post_game' && (
                <GlassBadge tone={riskMeta.tone}>{riskMeta.shortLabel}</GlassBadge>
              )}
              {trophy.contributesTo100 && (
                <GlassBadge tone="vice">Counts for 100%</GlassBadge>
              )}
              {trophy.confidence !== 'confirmed' && (
                <GlassBadge tone={confMeta.tone}>{confMeta.label}</GlassBadge>
              )}
              {unlocked && (
                <GlassBadge tone="success">Unlocked</GlassBadge>
              )}
              {trophy.targetCount && typeof progress?.currentCount === 'number' && !unlocked && progress.currentCount > 0 && (
                <GlassBadge tone="info">
                  {trophy.unitLabel === '$' ? `$${progress.currentCount.toLocaleString()}` : progress.currentCount} /{' '}
                  {trophy.unitLabel === '$' ? `$${trophy.targetCount.toLocaleString()}` : trophy.targetCount}
                </GlassBadge>
              )}
            </div>

            {!compact && (
              <div className="mt-1.5">
                {isMasked ? (
                  <button
                    onClick={onToggleSpoiler}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 text-xs text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/15 transition"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Hidden trophy description — tap to reveal
                  </button>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {trophy.officialDescription}
                    {spoilerFree && trophy.hidden && !unlocked && (
                      <button
                        onClick={onToggleSpoiler}
                        className="ml-2 inline-flex items-center gap-0.5 text-[10px] text-indigo-500 hover:underline"
                      >
                        <EyeOff className="h-2.5 w-2.5" /> Hide
                      </button>
                    )}
                  </p>
                )}
              </div>
            )}

            {unlocked && progress?.unlockedAt && !compact && (
              <div className="mt-1 text-[10px] text-emerald-600 dark:text-emerald-400">
                Earned {formatDateTime(progress.unlockedAt)}
              </div>
            )}
          </div>
        </div>

        {/* Status Selector + Expand */}
        <div className="flex items-center justify-between sm:justify-end gap-1.5 pl-12 sm:pl-0 shrink-0">
          {!isPlat && (
            <select
              value={status}
              onChange={(e) => onSetStatus(e.target.value as TrophyStatus)}
              className={`rounded-full border px-2.5 py-1.5 text-[11px] font-medium outline-none cursor-pointer ${
                status === 'completed'
                  ? 'bg-emerald-500/14 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : status === 'in_progress'
                    ? 'bg-sky-500/14 border-sky-500/30 text-sky-700 dark:text-sky-300'
                    : 'glass-pill text-slate-600 dark:text-slate-300'
              }`}
              aria-label={`Status for ${trophy.name}`}
            >
              <option value="not_started" className="bg-white dark:bg-slate-900">Not started</option>
              <option value="in_progress" className="bg-white dark:bg-slate-900">In progress</option>
              <option value="completed" className="bg-white dark:bg-slate-900">Completed</option>
            </select>
          )}
          {est && !compact && (
            <span className="text-[10px] text-slate-400 hidden md:inline px-1">{est}</span>
          )}
          <button
            onClick={onToggleExpand}
            className="glass-pill flex h-8 w-8 items-center justify-center rounded-full"
            aria-label={expanded ? 'Collapse walkthrough' : 'Expand walkthrough'}
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Walkthrough */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-slate-500/15 space-y-4 text-xs animate-fade-up">
          {isMasked ? (
            <div className="glass-subtle rounded-2xl p-4 text-center">
              <p className="text-slate-500 dark:text-slate-400 mb-2">
                Walkthrough is hidden while Spoiler-Free Mode is active.
              </p>
              <button
                onClick={onToggleSpoiler}
                className="rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
              >
                Reveal This Trophy
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="glass-subtle rounded-2xl p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Recommended Stage</div>
                  <div className="mt-0.5 font-medium">{trophy.recommendedStage}</div>
                </div>
                <div className="glass-subtle rounded-2xl p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Post-Game Safe?</div>
                  <div className="mt-0.5 font-medium">{trophy.postGameAvailable ? 'Yes — free roam' : 'Automatic in story'}</div>
                </div>
                <div className="glass-subtle rounded-2xl p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Story 100% Link</div>
                  <div className="mt-0.5 font-medium">{trophy.contributesTo100 ? 'Contributes to 100%' : 'Trophy only'}</div>
                </div>
              </div>

              {trophy.missableNote && (
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 text-rose-800 dark:text-rose-200 leading-relaxed">
                  <strong>Missable Warning:</strong> {trophy.missableNote}
                </div>
              )}

              {trophy.disputedNote && (
                <div className="rounded-2xl border border-orange-500/30 bg-orange-500/10 p-3 text-orange-800 dark:text-orange-200 leading-relaxed">
                  <strong>Disputed Detail:</strong> {trophy.disputedNote}
                </div>
              )}

              {trophy.knownBugs && (
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-900 dark:text-amber-200 leading-relaxed flex items-start gap-2">
                  <Bug className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <strong>Known Bug / Workaround:</strong> {trophy.knownBugs}
                  </div>
                </div>
              )}

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  How to Unlock
                </div>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{trophy.unlockExplanation}</p>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Step-by-Step Walkthrough
                </div>
                <ol className="space-y-1.5 list-decimal list-inside text-slate-600 dark:text-slate-300 leading-relaxed">
                  {trophy.walkthrough.map((stepText, idx) => (
                    <li key={idx}>{stepText}</li>
                  ))}
                </ol>
              </div>

              {subChecklist.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Interactive Trophy Checklist
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      {subChecked.length} / {subChecklist.length} checked
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {subChecklist.map((sub) => {
                      const checked = subChecked.includes(sub.id);
                      return (
                        <button
                          key={sub.id}
                          onClick={() => onToggleSubItem(sub.id)}
                          className={`glass-subtle rounded-xl p-2 text-left flex items-start gap-2 transition ${
                            checked ? 'bg-emerald-500/10 border-emerald-500/25' : 'hover:bg-slate-500/8'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                              checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-400/50'
                            }`}
                          >
                            {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </span>
                          <span className="min-w-0">
                            <span className={`block font-medium ${checked ? 'line-through opacity-70' : ''}`}>
                              {sub.label}
                            </span>
                            {sub.detail && (
                              <span className="block text-[10px] text-slate-400">{sub.detail}</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {trophy.prerequisites.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Prerequisites
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {trophy.prerequisites.map((pre, i) => (
                      <GlassBadge key={i} tone="neutral">{pre}</GlassBadge>
                    ))}
                  </div>
                </div>
              )}

              {trophy.tips.length > 0 && (
                <div className="glass-subtle rounded-2xl p-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-600 dark:text-sky-300 mb-1">
                    <Sparkles className="h-3 w-3" /> Pro Tips
                  </div>
                  <ul className="space-y-1 text-slate-600 dark:text-slate-300">
                    {trophy.tips.map((tip, i) => (
                      <li key={i}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {trophy.relatedChecklistIds.length > 0 && (
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Related Story 100% Checklist Entries
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {trophy.relatedChecklistIds.map((cid) => {
                      const c = CHECKLIST_MAP[cid];
                      if (!c) return null;
                      return (
                        <button
                          key={cid}
                          onClick={() => onJumpToChecklist(cid)}
                          className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium hover:text-rose-600 dark:hover:text-rose-300"
                        >
                          <CheckSquare className="h-3 w-3 text-rose-500" />
                          {c.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Personal Note
                </label>
                <textarea
                  value={progress.note}
                  onChange={(e) => onSetNote(e.target.value)}
                  aria-label={`Personal notes for ${trophy.name}`}
                  rows={2}
                  placeholder="Jot down your progress, manual save slot, or location reminder…"
                  className="glass-subtle w-full rounded-2xl p-2.5 text-xs outline-none resize-none placeholder:text-slate-400 focus:ring-1 focus:ring-sky-500/40"
                />
              </div>

              {linkedPin && (
                <div>
                  <button
                    onClick={() => onShowOnMap(linkedPin.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 px-3 py-1.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-500/25 transition"
                  >
                    <MapPin className="h-3 w-3" />
                    Show on Leonida Map
                  </button>
                </div>
              )}

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Sources
                </div>
                <SourceChips sourceIds={trophy.sourceIds} />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
