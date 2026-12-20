/*
 * ============================================================================
 * FILE: src/components/planner/PlannerView.tsx — Post-Story Cleanup Planner
 * ============================================================================
 * In plain English:
 *   Helps you finish remaining activities efficiently after the main story.
 *   Groups incomplete requirements and trophies by map region (like Vice City,
 *   Port Gellhorn, Leonida Keys) and highlights "high efficiency" tasks that
 *   advance both Story 100% and a trophy at the same time.
 * ============================================================================
 */
import { useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Clock,
  Compass,
  MapPin,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { COUNTY_SWEEP_ORDER } from '../../data/companion';
import { TROPHIES } from '../../data/trophies';
import type { RegionTag, TrackerState } from '../../types';
import { formatDuration, formatNumber, GRADE_META } from '../../utils/format';
import { getChecklistItemFraction, PLATINUM_TROPHY_ID, type TrackerAnalytics } from '../../utils/progress';
import { GlassBadge } from '../common/GlassBadge';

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

// Fallback effort estimates (minutes) strictly for ROI ordering when exact guide time isn't listed
function estimateRemainingMinutes(
  id: string,
  remainingFrac: number,
  explicitMinutes?: number
): number {
  const base =
    explicitMinutes ??
    (id === 'unique-playlists' ? 20
      : id === 'mini-golf' ? 25
      : id === 'video-games' ? 30
      : id === 'pool-opponents' ? 60
      : id === 'meditation-spots' ? 60
      : id === 'kenton-sets' ? 120
      : id === 'payday-loan-jobs' ? 75
      : id === 'styles-discovered' ? 60
      : id === 'weapons-found' ? 90
      : id === 'vaults-hit' ? 120
      : id === 'bank-jobs' ? 240
      : id === 'gang-operations' ? 300
      : id === 'smash-n-grabs' ? 210
      : id === 'stick-ups' ? 150
      : id === 'underwater-discoveries' ? 180
      : id === 'magazines-books-comics' ? 150
      : id === 'cocaine-flamingos' ? 240
      : id === 'bret-target-decks' ? 240
      : id === 'unique-races' ? 240
      : id === 'race-challenges' ? 150
      : id === 'vehicles-scanned' ? 180
      : id === 'animals-studied' ? 180
      : id === 'challenges' ? 360
      : 120);
  return Math.max(5, Math.round(base * remainingFrac));
}

interface PlannerViewProps {
  state: TrackerState;
  analytics: TrackerAnalytics;
  onToggleCompletedRegion: (regionId: string) => void;
  onJumpToChecklist: (id: string) => void;
  onJumpToTrophy: (id: string) => void;
}

export function PlannerView({
  state,
  analytics,
  onToggleCompletedRegion,
  onJumpToChecklist,
  onJumpToTrophy,
}: PlannerViewProps) {
  const [region, setRegion] = useState<'All' | RegionTag>('All');
  const [viewMode, setViewMode] = useState<'roi' | 'plat_only'>('roi');

  const roiItems = useMemo(() => {
    return CHECKLIST_ITEMS.filter((item) => {
      const done = state.checklist[item.id]?.completed;
      if (done) return false;
      if (region !== 'All' && !item.regions.includes(region)) return false;
      return true;
    })
      .map((item) => {
        const cur = state.checklist[item.id]?.current ?? 0;
        const fracDone = getChecklistItemFraction(item, cur);
        const fracLeft = Math.max(0, 1 - fracDone);
        const percentLeft = item.weightPercent * fracLeft;
        const estMins = estimateRemainingMinutes(item.id, fracLeft, item.estimatedMinutes);
        const pctPerHour = estMins > 0 ? percentLeft / (estMins / 60) : 0;
        return {
          item,
          cur,
          fracLeft,
          percentLeft,
          estMins,
          pctPerHour,
        };
      })
      .sort((a, b) => b.pctPerHour - a.pctPerHour || b.percentLeft - a.percentLeft);
  }, [state.checklist, region]);

  // Platinum-only trophies NOT covered by Story 100% checklist
  const platinumOnlyTrophies = useMemo(() => {
    return TROPHIES.filter((t) => {
      if (t.id === PLATINUM_TROPHY_ID) return false;
      if (t.contributesTo100) return false;
      return !state.trophies[t.id]?.unlocked;
    });
  }, [state.trophies]);

  const totalRemainingPct = Math.max(0, 100 - analytics.story100WeightedPercent);
  const totalEstMinutes = roiItems.reduce((sum, r) => sum + r.estMins, 0);
  const totalEstHours = (totalEstMinutes / 60).toFixed(1);

  // Simple session pace from completed history items in the last 7 days
  const recent7Days = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = state.history.filter((h) => new Date(h.timestamp).getTime() >= cutoff);
    return {
      trophies: recent.filter((h) => h.type === 'trophy').length,
      checklist: recent.filter((h) => h.type === 'checklist').length,
    };
  }, [state.history]);

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header Summary */}
      <div className="glass-panel rounded-[26px] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-300">
              <TrendingUp className="h-3.5 w-3.5" />
              Cleanup Planner · Best ROI
            </div>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight">Fastest Path to 100% &amp; Platinum</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Ranks remaining checklist rows by exact official <strong>% gained per hour</strong> and separates Platinum-only trophies so you waste zero effort.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 shrink-0">
            <div className="glass-subtle rounded-2xl px-3 py-2 text-center">
              <div className="text-base font-bold tabular-nums text-rose-500">
                {totalRemainingPct.toFixed(1)}%
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">100% Left</div>
            </div>
            <div className="glass-subtle rounded-2xl px-3 py-2 text-center">
              <div className="text-base font-bold tabular-nums text-sky-500">
                {platinumOnlyTrophies.length}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Plat-Only</div>
            </div>
            <div className="glass-subtle rounded-2xl px-3 py-2 text-center">
              <div className="text-base font-bold tabular-nums">~{totalEstHours}h</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Est. Time</div>
            </div>
          </div>
        </div>

        {/* Pace + Mode Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-500/12">
          <div className="glass-subtle inline-flex rounded-full p-1 gap-1">
            <button
              onClick={() => setViewMode('roi')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                viewMode === 'roi'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Story 100% ROI ({roiItems.length})
            </button>
            <button
              onClick={() => setViewMode('plat_only')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                viewMode === 'plat_only'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Platinum-Only ({platinumOnlyTrophies.length})
            </button>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            Last 7d: <strong className="text-slate-700 dark:text-slate-200">{recent7Days.checklist}</strong> checklist ·{' '}
            <strong className="text-slate-700 dark:text-slate-200">{recent7Days.trophies}</strong> trophies
          </div>
        </div>
      </div>

      {viewMode === 'roi' ? (
        <>
          {/* Region Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 pr-1">
              <MapPin className="h-3.5 w-3.5" /> Region:
            </span>
            {REGIONS.map((r) => (
              <button
                key={r}
                onClick={() => setRegion(r)}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                  region === r
                    ? 'bg-sky-600 text-white'
                    : 'glass-pill text-slate-600 dark:text-slate-300'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {roiItems.length === 0 ? (
            <div className="glass-panel rounded-[26px] p-10 text-center">
              <Sparkles className="h-7 w-7 text-emerald-500 mx-auto" />
              <p className="mt-2 text-sm font-semibold">Nothing left in {region === 'All' ? 'Story 100%' : region}!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {roiItems.map((entry, idx) => {
                const { item, cur, percentLeft, estMins, pctPerHour } = entry;
                const estLabel = formatDuration(estMins);
                return (
                  <button
                    key={item.id}
                    onClick={() => onJumpToChecklist(item.id)}
                    className="glass-panel w-full rounded-[22px] p-4 text-left hover:translate-y-[-1px] transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-500/12 text-xs font-bold tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold">{item.name}</span>
                          <GlassBadge tone={item.weightPercent >= 3 ? 'vice' : item.weightPercent === 2 ? 'amber' : 'neutral'}>
                            {item.weightPercent}% weight
                          </GlassBadge>
                          {item.regions.slice(0, 2).map((reg) => (
                            <GlassBadge key={reg} tone="info">{reg}</GlassBadge>
                          ))}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {formatNumber(cur, item.isCurrency)} / {formatNumber(item.requiredCount, item.isCurrency)} ({formatNumber(item.requiredCount - cur, item.isCurrency)} remaining)
                          {estLabel && ` · est. ${estLabel}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pl-10 sm:pl-0 shrink-0">
                      <div className="text-left sm:text-right">
                        <div className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                          +{percentLeft.toFixed(2)}%
                        </div>
                        <div className="text-[10px] text-slate-400 tabular-nums">
                          {pctPerHour.toFixed(2)}% / hr
                        </div>
                      </div>
                      <CheckSquare className="h-4 w-4 text-rose-500 shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-2.5">
          <div className="glass-subtle rounded-2xl p-3.5 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
            <Compass className="h-4 w-4 text-sky-500 shrink-0 mt-0.5" />
            <span>
              These remaining trophies are <strong>NOT</strong> checked off by reaching Story 100% — sweep them separately to unlock the Platinum trophy.
            </span>
          </div>
          {platinumOnlyTrophies.length === 0 ? (
            <div className="glass-panel rounded-[26px] p-10 text-center">
              <Sparkles className="h-7 w-7 text-emerald-500 mx-auto" />
              <p className="mt-2 text-sm font-semibold">Every Platinum-only trophy is already unlocked!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {platinumOnlyTrophies.map((t) => {
                const gradeMeta = GRADE_META[t.grade];
                return (
                  <button
                    key={t.id}
                    onClick={() => onJumpToTrophy(t.id)}
                    className="glass-panel rounded-[22px] p-4 text-left hover:translate-y-[-1px] transition flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold flex items-center gap-1.5">
                        <Trophy className={`h-3.5 w-3.5 ${gradeMeta.color}`} />
                        {t.name}
                      </span>
                      <GlassBadge tone="neutral">{gradeMeta.label}</GlassBadge>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                      {t.unlockExplanation}
                    </p>
                    <div className="text-[10px] text-sky-600 dark:text-sky-300 font-medium mt-0.5">
                      {t.recommendedStage}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
      {/* County-by-County Sweep Sheet */}
      <section className="glass-panel rounded-[26px] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-rose-500" />
            <h3 className="text-sm font-bold tracking-tight">County-by-County Sweep Sheet</h3>
          </div>
          <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
            {state.completedRegions.length} / {COUNTY_SWEEP_ORDER.length} swept
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {COUNTY_SWEEP_ORDER.map((c) => {
            const checked = state.completedRegions.includes(c.id);
            return (
              <button
                key={c.id}
                onClick={() => onToggleCompletedRegion(c.id)}
                className={`glass-subtle rounded-2xl p-3 text-left flex items-start gap-2.5 transition ${
                  checked ? 'bg-emerald-500/10 border-emerald-500/30' : 'hover:bg-slate-500/8'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border ${
                    checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-400/50'
                  }`}
                >
                  {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                </span>
                <span className="min-w-0">
                  <span className={`block text-xs font-bold ${checked ? 'line-through opacity-75' : ''}`}>
                    {c.id}
                  </span>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                    {c.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
