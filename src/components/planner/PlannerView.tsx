/*
 * ============================================================================
 * FILE: src/components/planner/PlannerView.tsx — Liquid Glass Cleanup Planner
 * ============================================================================
 */
import { useMemo, useState } from 'react';
import {
  Clock,
  Compass,
  MapPin,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { COUNTY_SWEEP_ORDER } from '../../data/companion';
import { TROPHIES } from '../../data/trophies';
import type { RegionTag, TrackerState } from '../../types';
import { formatDuration, formatNumber, GRADE_META } from '../../utils/format';
import { getChecklistItemFraction, PLATINUM_TROPHY_ID, type TrackerAnalytics } from '../../utils/progress';
import { GlassBadge } from '../common/GlassBadge';
import { CheckBounce, GlassChip, GlassSegmentedControl } from '../ui/LiquidGlass';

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

function estimateRemainingMinutes(id: string, remainingFrac: number, explicitMinutes?: number): number {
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
      if (state.checklist[item.id]?.completed) return false;
      if (region !== 'All' && !item.regions.includes(region)) return false;
      return true;
    })
      .map((item) => {
        const cur = state.checklist[item.id]?.current ?? 0;
        const fracLeft = Math.max(0, 1 - getChecklistItemFraction(item, cur));
        const percentLeft = item.weightPercent * fracLeft;
        const estMins = estimateRemainingMinutes(item.id, fracLeft, item.estimatedMinutes);
        const pctPerHour = estMins > 0 ? percentLeft / (estMins / 60) : 0;
        return { item, cur, percentLeft, estMins, pctPerHour };
      })
      .sort((a, b) => b.pctPerHour - a.pctPerHour || b.percentLeft - a.percentLeft);
  }, [state.checklist, region]);

  const platinumOnlyTrophies = useMemo(() => {
    return TROPHIES.filter((t) => {
      if (t.id === PLATINUM_TROPHY_ID || t.contributesTo100) return false;
      return !state.trophies[t.id]?.unlocked;
    });
  }, [state.trophies]);

  const totalRemainingPct = Math.max(0, 100 - analytics.story100WeightedPercent);
  const totalEstHours = (roiItems.reduce((sum, r) => sum + r.estMins, 0) / 60).toFixed(1);

  const recent7Days = useMemo(() => {
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = state.history.filter((h) => new Date(h.timestamp).getTime() >= cutoff);
    return {
      trophies: recent.filter((h) => h.type === 'trophy').length,
      checklist: recent.filter((h) => h.type === 'checklist').length,
    };
  }, [state.history]);

  return (
    <div className="space-y-4">
      <div className="glass-card p-5 space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="glass-well rounded-2xl p-3 text-center">
            <div className="text-lg sm:text-xl font-bold tabular-nums text-[var(--accent-red-ink)]">
              {totalRemainingPct.toFixed(1)}%
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">100% Left</div>
          </div>
          <div className="glass-well rounded-2xl p-3 text-center">
            <div className="text-lg sm:text-xl font-bold tabular-nums text-[var(--accent-secondary-ink)]">
              {platinumOnlyTrophies.length}
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">Plat-Only</div>
          </div>
          <div className="glass-well rounded-2xl p-3 text-center">
            <div className="text-lg sm:text-xl font-bold tabular-nums">~{totalEstHours}h</div>
            <div className="text-[11px] text-[var(--text-muted)]">Est. Time</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
          <GlassSegmentedControl
            ariaLabel="Planner view"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: 'roi', label: `Best ROI (${roiItems.length})` },
              { value: 'plat_only', label: `Platinum-Only (${platinumOnlyTrophies.length})` },
            ]}
          />
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <Clock className="h-3.5 w-3.5" />
            7d: <strong className="text-[var(--text-primary)]">{recent7Days.checklist}</strong> tasks ·{' '}
            <strong className="text-[var(--text-primary)]">{recent7Days.trophies}</strong> trophies
          </div>
        </div>
      </div>

      {viewMode === 'roi' ? (
        <>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {REGIONS.map((r) => (
              <GlassChip key={r} active={region === r} label={r} onClick={() => setRegion(r)} />
            ))}
          </div>

          {roiItems.length === 0 ? (
            <div className="glass-card p-10 text-center space-y-2">
              <Sparkles className="h-7 w-7 text-emerald-500 mx-auto" />
              <p className="text-sm font-semibold">Nothing left in {region === 'All' ? 'Story 100%' : region}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {roiItems.map((entry, idx) => {
                const { item, cur, percentLeft, estMins, pctPerHour } = entry;
                const estLabel = formatDuration(estMins);
                return (
                  <button
                    key={item.id}
                    onClick={() => onJumpToChecklist(item.id)}
                    className="glass-card bento-interactive w-full p-4 text-left flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full glass-well text-xs font-bold tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold truncate">{item.name}</span>
                          <GlassBadge tone={item.weightPercent >= 3 ? 'vice' : item.weightPercent === 2 ? 'amber' : 'neutral'}>
                            {item.weightPercent}%
                          </GlassBadge>
                        </div>
                        <p className="mt-0.5 text-xs text-[var(--text-muted)] tabular-nums truncate">
                          {formatNumber(cur, item.isCurrency)} / {formatNumber(item.requiredCount, item.isCurrency)}
                          {estLabel && ` · ${estLabel}`}
                          {item.regions[0] ? ` · ${item.regions[0]}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        +{percentLeft.toFixed(1)}%
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)] tabular-nums">
                        {pctPerHour.toFixed(1)}%/hr
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-3">
          <div className="glass-well rounded-2xl p-3.5 text-xs text-[var(--text-secondary)] flex items-start gap-2.5">
            <Compass className="h-4 w-4 text-[var(--accent-secondary-ink)] shrink-0 mt-0.5" />
            <span>These remaining trophies are separate from Story 100% — sweep them to earn Platinum.</span>
          </div>
          {platinumOnlyTrophies.length === 0 ? (
            <div className="glass-card p-10 text-center space-y-2">
              <Sparkles className="h-7 w-7 text-emerald-500 mx-auto" />
              <p className="text-sm font-semibold">All Platinum-only trophies unlocked!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {platinumOnlyTrophies.map((t) => {
                const gradeMeta = GRADE_META[t.grade];
                return (
                  <button
                    key={t.id}
                    onClick={() => onJumpToTrophy(t.id)}
                    className="glass-card bento-interactive p-4 text-left flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold flex items-center gap-1.5 truncate">
                        <Trophy className={`h-4 w-4 shrink-0 ${gradeMeta.color}`} />
                        <span className="truncate">{t.name}</span>
                      </span>
                      <GlassBadge tone="neutral">{gradeMeta.label}</GlassBadge>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-snug line-clamp-2">
                      {t.unlockExplanation}
                    </p>
                    <div className="text-[11px] font-medium text-[var(--accent-secondary-ink)] mt-0.5">
                      {t.recommendedStage}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Region Sweep Sheet */}
      <section className="glass-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[var(--accent-red-ink)]" />
            <h3 className="text-sm font-bold tracking-tight">County Sweep Checklist</h3>
          </div>
          <span className="text-xs font-semibold tabular-nums text-[var(--text-muted)]">
            {state.completedRegions.length} / {COUNTY_SWEEP_ORDER.length}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {COUNTY_SWEEP_ORDER.map((c) => {
            const checked = state.completedRegions.includes(c.id);
            return (
              <div
                key={c.id}
                onClick={() => onToggleCompletedRegion(c.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggleCompletedRegion(c.id); } }}
                className={`glass-well rounded-2xl p-3.5 text-left flex items-start gap-2.5 cursor-pointer transition ${
                  checked ? 'bg-emerald-500/12 border-emerald-500/25' : 'hover:bg-[var(--hover-btn-bg)]'
                }`}
              >
                <CheckBounce
                  size="sm"
                  checked={checked}
                  onClick={() => onToggleCompletedRegion(c.id)}
                  ariaLabel={`Toggle ${c.id}`}
                />
                <span className="min-w-0">
                  <span className={`block text-xs font-bold ${checked ? 'line-through opacity-75' : ''}`}>
                    {c.id}
                  </span>
                  <span className="block text-[11px] text-[var(--text-muted)] leading-snug mt-0.5">
                    {c.subtitle}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
