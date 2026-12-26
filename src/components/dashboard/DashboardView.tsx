/*
 * ============================================================================
 * FILE: src/components/dashboard/DashboardView.tsx — Liquid Glass Overview
 * ============================================================================
 */
import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Map as MapIcon,
  RefreshCw,
  Save,
  Share2,
  Sparkles,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react';
import { CHAPTER_MAP, CHAPTERS } from '../../data/chapters';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { MANUAL_SAVE_PLAN } from '../../data/missables';
import { findPinIdForChecklist } from '../../data/pinLinks';
import { TROPHIES } from '../../data/trophies';
import type { ChapterId, NavSection, TrackerState } from '../../types';
import { formatRelativeTime, GRADE_META } from '../../utils/format';
import { getChecklistItemFraction, PLATINUM_TROPHY_ID, type TrackerAnalytics } from '../../utils/progress';
import { shareOrDownloadProgressCard } from '../../utils/shareCard';
import { isPlatinumFocus, platinumStats } from '../../utils/focus';
import { formatMinutesCompact } from '../../utils/fastQueue';
import { GlassBadge } from '../common/GlassBadge';
import { ScrollReveal, useScrollMetrics } from '../common/ScrollReveal';
import { LiquidProgressRing, triggerHaptic } from '../ui/LiquidGlass';
import { AnalyticsCharts } from './AnalyticsCharts';
import { CoachCard } from '../coach/CoachCard';

interface DashboardViewProps {
  state: TrackerState;
  analytics: TrackerAnalytics;
  isHydrating?: boolean;
  handleName?: string;
  onNavigate: (section: NavSection) => void;
  onChangeChapter: (ch: ChapterId) => void;
  onJumpToChecklist: (id: string) => void;
  onJumpToTrophy: (id: string) => void;
  onToggleChecklistComplete?: (id: string) => void;
  onShowOnMap?: (pinId: string) => void;
  onNotify?: (title: string, detail?: string, tone?: 'info' | 'success' | 'warning') => void;
}

export function DashboardView({
  state,
  analytics,
  isHydrating = false,
  handleName,
  onNavigate,
  onChangeChapter,
  onJumpToChecklist,
  onJumpToTrophy,
  onToggleChecklistComplete,
  onShowOnMap,
  onNotify,
}: DashboardViewProps) {
  const currentChapter = CHAPTER_MAP[state.settings.currentChapter];
  const recentHistory = state.history.slice(0, 6);
  const { scrollY } = useScrollMetrics();
  const [nbtIndex, setNbtIndex] = useState(0);
  const [sharingCard, setSharingCard] = useState(false);

  const nextBestOptions = useMemo(() => {
    return CHECKLIST_ITEMS.filter((item) => !state.checklist[item.id]?.completed)
      .map((item) => {
        const cur = state.checklist[item.id]?.current ?? 0;
        const fracLeft = Math.max(0, 1 - getChecklistItemFraction(item, cur));
        const pctLeft = item.weightPercent * fracLeft;
        const estMin = Math.max(10, Math.round((item.estimatedMinutes ?? 90) * fracLeft));
        const roi = pctLeft / (estMin / 60);
        return { item, cur, pctLeft, estMin, roi, pinId: findPinIdForChecklist(item.id) ?? null };
      })
      .sort((a, b) => b.roi - a.roi || b.pctLeft - a.pctLeft)
      .slice(0, 8);
  }, [state.checklist]);

  const activeNbt = nextBestOptions.length > 0 ? nextBestOptions[nbtIndex % nextBestOptions.length] : null;

  const almostThereTrophies = useMemo(() => {
    return TROPHIES.filter((t) => t.id !== PLATINUM_TROPHY_ID && !state.trophies[t.id]?.unlocked && (t.targetCount ?? 0) > 1)
      .map((t) => {
        const cur = state.trophies[t.id]?.currentCount ?? 0;
        const target = t.targetCount ?? 1;
        const left = Math.max(0, target - cur);
        return { trophy: t, cur, target, left, frac: cur / target };
      })
      .filter((x) => x.cur > 0)
      .sort((a, b) => a.left - b.left || b.frac - a.frac)
      .slice(0, 3);
  }, [state.trophies]);

  const paceStats = useMemo(() => {
    const pts = state.progressHistory;
    if (pts.length < 2) return null;
    const first = pts[0];
    const last = pts[pts.length - 1];
    const days = Math.max(0.25, (Date.parse(last.timestamp) - Date.parse(first.timestamp)) / 86_400_000);
    const deltaPct = last.storyPercent - first.storyPercent;
    const deltaTrophies = last.trophiesUnlocked - first.trophiesUnlocked;
    const pctPerWeek = (deltaPct / days) * 7;
    const trophiesPerWeek = (deltaTrophies / days) * 7;
    const leftTrophies = Math.max(0, analytics.nonPlatinumTotal - analytics.nonPlatinumUnlocked);
    const etaDays = trophiesPerWeek > 0.25 ? Math.ceil((leftTrophies / trophiesPerWeek) * 7) : null;
    return {
      pctPerWeek: Math.max(0, pctPerWeek),
      trophiesPerWeek: Math.max(0, trophiesPerWeek),
      etaDate: etaDays
        ? new Date(Date.now() + etaDays * 86_400_000).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
        : null,
    };
  }, [state.progressHistory, analytics.nonPlatinumTotal, analytics.nonPlatinumUnlocked]);

  const handleShareCard = async () => {
    setSharingCard(true);
    try {
      const ok = await shareOrDownloadProgressCard({
        analytics,
        regionsSwept: state.completedRegions.length,
        totalRegions: 7,
        handle: handleName,
      });
      onNotify?.(
        ok ? 'Progress card ready' : 'Could not create card',
        ok ? '1080×1920 image saved for sharing.' : 'Please try again.',
        ok ? 'success' : 'warning'
      );
    } finally {
      setSharingCard(false);
    }
  };

  const parallaxY = Math.min(20, scrollY * 0.08);
  const heroScale = Math.max(0.975, 1 - scrollY * 0.00014);

  return (
    <div className="space-y-5">
      {/* Luminous Frosted Hero Card */}
      <section
        className="relative overflow-hidden rounded-[28px] p-6 sm:p-8 backdrop-blur-2xl animate-fade-up"
        style={{
          background: 'var(--hero-bg)',
          color: 'var(--hero-text)',
          border: '1px solid var(--hero-border)',
          boxShadow: 'var(--hero-shadow)',
          transform: `translate3d(0, ${parallaxY * 0.35}px, 0) scale(${heroScale})`,
          transformOrigin: 'center top',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'var(--hero-glow)' }}
        />

        <div className="relative z-10 flex flex-col justify-between gap-5">
          <div className="space-y-3 max-w-xl">
            <div
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                background: 'var(--hero-chip-bg)',
                border: '1px solid var(--hero-chip-border)',
                color: 'var(--hero-chip-text)',
              }}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{currentChapter.name} · {currentChapter.location}</span>
            </div>

            <h2 className="font-display text-[28px] sm:text-[38px] font-bold leading-[1.08] tracking-[-0.03em]">
              Road to <span style={{ color: 'var(--hero-accent)' }}>100% &amp; Platinum</span>
            </h2>

            <p className="text-[13px] sm:text-sm leading-relaxed" style={{ color: 'var(--hero-muted)' }}>
              {currentChapter.subtitle} — track every Story 100% goal, trophy, and Leonida discovery with instant cloud sync.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={() => onNavigate('checklist')}
                className="glass-primary inline-flex items-center gap-1.5 px-5 py-2.5 min-h-[42px] text-xs sm:text-sm"
              >
                Continue 100%
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onNavigate('map')}
                className="glass-pill inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs font-semibold"
              >
                <MapIcon className="h-3.5 w-3.5 text-[var(--accent-secondary-ink)]" />
                Open Map
              </button>
              <button
                onClick={() => onNavigate('planner')}
                className="glass-pill inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] text-xs font-semibold"
              >
                <TrendingUp className="h-3.5 w-3.5" />
                Planner
              </button>
              <button
                onClick={() => void handleShareCard()}
                disabled={sharingCard}
                className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] text-xs font-semibold disabled:opacity-60"
              >
                <Share2 className="h-3.5 w-3.5" />
                {sharingCard ? 'Saving…' : 'Share'}
              </button>
            </div>
          </div>

          {/* Two-up Glass Summary Readouts */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <button
              onClick={() => onNavigate('checklist')}
              className="rounded-2xl p-4 text-left transition-transform duration-200 active:scale-[0.97] min-w-[140px] backdrop-blur-xl"
              style={{
                background: 'var(--hero-stat-a-bg)',
                border: '1px solid var(--hero-stat-a-border)',
              }}
            >
              <div className="text-[11px] font-semibold" style={{ color: 'var(--hero-red)' }}>
                Story 100%
              </div>
              {isHydrating ? (
                <>
                  <div className="mt-2 hud-skeleton h-8 w-20" />
                  <div className="mt-1.5 hud-skeleton h-3 w-16" />
                </>
              ) : (
                <>
                  <div className="mt-1 text-3xl sm:text-4xl font-bold tabular-nums tracking-tight" style={{ color: 'var(--hero-text)' }}>
                    {analytics.story100WeightedPercent.toFixed(1)}%
                  </div>
                  <div className="mt-0.5 text-[11px] tabular-nums font-medium" style={{ color: 'var(--hero-muted)' }}>
                    {analytics.story100ItemsCompleted} of {analytics.story100ItemsTotal} done
                  </div>
                </>
              )}
            </button>

            <button
              onClick={() => onNavigate('trophies')}
              className="rounded-2xl p-4 text-left transition-transform duration-200 active:scale-[0.97] min-w-[140px] backdrop-blur-xl"
              style={{
                background: 'var(--hero-stat-b-bg)',
                border: '1px solid var(--hero-stat-b-border)',
              }}
            >
              <div className="text-[11px] font-semibold" style={{ color: 'var(--hero-secondary)' }}>
                Trophies
              </div>
              {isHydrating ? (
                <>
                  <div className="mt-2 hud-skeleton h-8 w-16" />
                  <div className="mt-1.5 hud-skeleton h-3 w-14" />
                </>
              ) : (
                <>
                  <div className="mt-1 text-3xl sm:text-4xl font-bold tabular-nums tracking-tight" style={{ color: 'var(--hero-text)' }}>
                    {analytics.trophiesUnlocked}
                    <span className="text-lg font-medium opacity-60">/{analytics.trophiesTotal}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] tabular-nums font-medium" style={{ color: 'var(--hero-muted)' }}>
                    {analytics.platinumUnlocked ? 'Platinum earned' : `${analytics.nonPlatinumTotal - analytics.nonPlatinumUnlocked} remaining`}
                  </div>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {isPlatinumFocus(state) && (() => {
        const ps = platinumStats(state);
        return (
          <section className="glass-card p-5 space-y-3" aria-label="Platinum focus">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-secondary-ink)]">Platinum focus</div>
                <div className="text-2xl font-bold tabular-nums">{ps.percent.toFixed(1)}% <span className="text-sm font-medium text-[var(--text-muted)]">· {ps.remaining} trophies left</span></div>
                <div className="text-xs text-[var(--text-muted)] tabular-nums">
                  ~{formatMinutesCompact(ps.etaMinutes)} estimated to Platinum
                  {ps.missableRemaining > 0 ? ` · ⚠ ${ps.missableRemaining} missable-risk trophies remaining` : ''}
                </div>
              </div>
              <Trophy className="h-8 w-8 shrink-0 text-[var(--accent-secondary-ink)]" />
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
              <div className="h-full rounded-full bg-[var(--accent-secondary)] transition-all" style={{ width: `${ps.percent}%` }} />
            </div>
            <div className="flex gap-2">
              <button onClick={() => onNavigate('trophies')} className="glass-primary min-h-11 flex-1 px-4 text-sm font-bold">Trophy roadmap</button>
              <button onClick={() => onNavigate('fast')} className="glass-pill min-h-11 flex-1 px-4 text-sm font-bold">Next trophy chunk</button>
            </div>
          </section>
        );
      })()}

      <CoachCard state={state} analytics={analytics} onNavigate={onNavigate} />

      {/* Next Best Thing + Pace */}
      {activeNbt && (
        <ScrollReveal>
          <section className="grid grid-cols-1 gap-4">
            <div className="lg:col-span-2 glass-card p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary-ink)]">
                    <Zap className="h-3.5 w-3.5" /> Up Next · Best Value
                  </div>
                  <h3 className="mt-1 text-lg sm:text-xl font-bold tracking-tight truncate">
                    {activeNbt.item.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                    {activeNbt.item.oneLiner}
                  </p>
                </div>
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    setNbtIndex((i) => i + 1);
                  }}
                  className="glass-pill shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
                  aria-label="Show next suggestion"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Next
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums text-[var(--text-muted)]">
                <GlassBadge tone="platinum">+{activeNbt.pctLeft.toFixed(1)}% weight</GlassBadge>
                <span>~{activeNbt.estMin}m left</span>
                <span>·</span>
                <span>{activeNbt.item.regions[0] ?? 'Statewide'}</span>
                <span>·</span>
                <span>{activeNbt.cur}/{activeNbt.item.requiredCount.toLocaleString()}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onToggleChecklistComplete && (
                  <button
                    onClick={() => {
                      triggerHaptic('success');
                      onToggleChecklistComplete(activeNbt.item.id);
                    }}
                    className="glass-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs min-h-[40px]"
                  >
                    <Check className="h-3.5 w-3.5" /> Mark Done
                  </button>
                )}
                <button
                  onClick={() => onJumpToChecklist(activeNbt.item.id)}
                  className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold min-h-[40px]"
                >
                  Details <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {activeNbt.pinId && onShowOnMap && (
                  <button
                    onClick={() => onShowOnMap(activeNbt.pinId!)}
                    className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold min-h-[40px]"
                  >
                    <MapIcon className="h-3.5 w-3.5" /> Map
                  </button>
                )}
                <button
                  onClick={() => onNavigate('play')}
                  className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold min-h-[40px] ml-auto"
                >
                  Play Mode
                </button>
              </div>
            </div>

            <div className="glass-card p-5 space-y-3">
              <div className="text-xs font-semibold text-[var(--accent-secondary-ink)]">
                Pace &amp; Almost There
              </div>
              {paceStats ? (
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="glass-well rounded-2xl p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">Weekly Pace</div>
                    <div className="text-sm font-bold tabular-nums mt-0.5">{paceStats.pctPerWeek.toFixed(1)}% / wk</div>
                  </div>
                  <div className="glass-well rounded-2xl p-3">
                    <div className="text-[11px] text-[var(--text-muted)]">Est. Platinum</div>
                    <div className="text-sm font-bold truncate mt-0.5">{paceStats.etaDate ?? 'Keep going'}</div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Log a couple of sessions to reveal your weekly pace and Platinum ETA.
                </p>
              )}
              {almostThereTrophies.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    Close to Unlocking
                  </div>
                  {almostThereTrophies.map(({ trophy, cur, target, left }) => (
                    <button
                      key={trophy.id}
                      onClick={() => onJumpToTrophy(trophy.id)}
                      className="w-full flex items-center justify-between gap-2 rounded-2xl glass-well px-3 py-2 text-left text-xs hover:bg-[var(--hover-btn-bg)] transition"
                    >
                      <span className="font-semibold truncate">{trophy.name}</span>
                      <span className="tabular-nums font-medium text-[var(--accent-primary-ink)] shrink-0">
                        {cur}/{target} ({left} left)
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </ScrollReveal>
      )}

      {/* Three Separate Liquid Progress Rings */}
      <ScrollReveal>
        <section className="grid grid-cols-1 gap-4">
          <button
            onClick={() => onNavigate('checklist')}
            className="glass-card bento-interactive p-5 text-left flex items-center gap-4 group"
          >
            <LiquidProgressRing
              percent={analytics.story100WeightedPercent}
              strokeColor="var(--accent-tertiary)"
              size={84}
              strokeWidth={7}
              label={`${analytics.story100WeightedPercent.toFixed(1)}%`}
              sublabel="story"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[var(--accent-red-ink)]">
                Story 100%
              </div>
              <div className="mt-0.5 text-base font-bold tracking-tight">
                {analytics.story100ItemsCompleted} / {analytics.story100ItemsTotal} goals
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)] leading-snug">
                Weighted: Story 77% · World 20% · Discovery 3%.
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] group-hover:translate-x-1 transition-transform">
                Open Checklist <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </button>

          <button
            onClick={() => onNavigate('trophies')}
            className="glass-card bento-interactive p-5 text-left flex items-center gap-4 group"
          >
            <LiquidProgressRing
              percent={analytics.trophiesPercent}
              strokeColor="var(--accent-secondary)"
              size={84}
              strokeWidth={7}
              label={`${analytics.trophiesUnlocked}/${analytics.trophiesTotal}`}
              sublabel="trophies"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[var(--accent-secondary-ink)]">
                Platinum Hunt
              </div>
              <div className="mt-0.5 text-base font-bold tracking-tight">
                {analytics.platinumUnlocked ? 'Platinum Earned' : `${analytics.nonPlatinumTotal - analytics.nonPlatinumUnlocked} to Platinum`}
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)] leading-snug">
                {analytics.trophiesPercent.toFixed(1)}% unlocked · zero online trophies.
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] group-hover:translate-x-1 transition-transform">
                Open Trophies <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </button>

          <div className="glass-card bento-interactive p-5 flex items-center gap-4">
            <LiquidProgressRing
              percent={analytics.personalTrackerPercent}
              size={84}
              strokeWidth={7}
              label={`${analytics.personalTrackerPercent}%`}
              sublabel="combined"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[var(--accent-primary-ink)]">
                Overall Index
              </div>
              <div className="mt-0.5 text-base font-bold tracking-tight">
                {analytics.personalTrackerCompleted} / {analytics.personalTrackerTotal} entries
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)] leading-snug">
                Combined count across checklists &amp; trophies.
              </p>
              <div className="mt-2 flex items-center gap-1 text-xs text-[var(--text-muted)]">
                <Clock className="h-3 w-3 shrink-0" />
                Updated {formatRelativeTime(state.lastSavedAt)}
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Active Chapter & Manual Save Plan */}
      <ScrollReveal delayMs={40}>
        <section className="grid grid-cols-1 gap-4">
          <div className="glass-card lg:col-span-3 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[var(--text-muted)]">
                  Current Chapter
                </div>
                <h2 className="mt-0.5 text-lg font-bold tracking-tight">
                  {currentChapter.name}: <span className="font-medium text-[var(--text-secondary)]">{currentChapter.subtitle}</span>
                </h2>
              </div>
              <select
                value={state.settings.currentChapter}
                onChange={(e) => onChangeChapter(Number(e.target.value) as ChapterId)}
                className="glass-pill px-3.5 py-2 text-xs font-semibold outline-none cursor-pointer"
                aria-label="Select current chapter"
              >
                {CHAPTERS.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                    {c.name} — {c.location}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-2.5 text-xs text-[var(--text-secondary)] leading-relaxed">
              {currentChapter.saveAdvice}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-2.5">
              {analytics.story100GroupStats.map((g) => (
                <div key={g.group} className="glass-well rounded-2xl p-3.5">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
                    <span className="truncate">{g.group}</span>
                    <span className="tabular-nums font-bold text-[var(--text-primary)]">{g.percent}%</span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${g.percent}%`, background: 'var(--accent-tertiary)' }}
                    />
                  </div>
                  <div className="mt-1.5 text-[11px] text-[var(--text-muted)] tabular-nums">
                    {g.completed} / {g.total} done
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card lg:col-span-2 p-5 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Save className="h-4 w-4 text-[var(--accent-secondary-ink)]" />
                <h2 className="text-sm font-bold tracking-tight">Save Strategy</h2>
              </div>
              <button
                onClick={() => onNavigate('missables')}
                className="text-xs font-semibold text-[var(--accent-primary-ink)] hover:underline"
              >
                View All
              </button>
            </div>
            <div className="mt-3 glass-well rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>15-Slot Milestones</span>
                <span className="tabular-nums text-[var(--accent-secondary-ink)]">
                  {state.settings.manualSavesCreated.length} / {MANUAL_SAVE_PLAN.length}
                </span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (state.settings.manualSavesCreated.length / MANUAL_SAVE_PLAN.length) * 100)}%`,
                    background: 'var(--accent-secondary)',
                  }}
                />
              </div>
            </div>
            <div className="mt-3 space-y-2 flex-1">
              {MANUAL_SAVE_PLAN.slice(0, 2).map((slot) => (
                <button
                  key={slot.slotRange}
                  onClick={() => onNavigate('missables')}
                  className="w-full glass-well rounded-2xl p-3 text-left hover:bg-[var(--hover-btn-bg)] transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">{slot.label}</span>
                    <GlassBadge tone={state.settings.manualSavesCreated.includes(slot.slotRange) ? 'success' : 'info'}>
                      {slot.slotRange}
                    </GlassBadge>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)] line-clamp-1">
                    {slot.whenToSave}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Analytics Charts */}
      <ScrollReveal delayMs={60}>
        <AnalyticsCharts
          state={state}
          currentStoryPct={analytics.story100WeightedPercent}
          currentTrophies={analytics.trophiesUnlocked}
        />
      </ScrollReveal>

      {/* Trophy Grade Breakdown & Recommended Next */}
      <ScrollReveal delayMs={60}>
        <section className="grid grid-cols-1 gap-4">
          <div className="glass-card p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-bold tracking-tight">Trophy Breakdown</h2>
              </div>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {analytics.hiddenUnlocked}/{analytics.hiddenTotal} hidden
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {analytics.gradeBreakdown.map((g) => {
                const meta = GRADE_META[g.grade];
                const pct = g.total > 0 ? Math.round((g.unlocked / g.total) * 100) : 0;
                return (
                  <div key={g.grade}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className={`font-semibold ${meta.color}`}>{meta.label}</span>
                      <span className="tabular-nums font-semibold text-[var(--text-secondary)]">
                        {g.unlocked} / {g.total}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: meta.ring }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[var(--accent-primary-ink)]" />
                {analytics.dualTrophyCount} advance Story 100%
              </span>
              <button
                onClick={() => onNavigate('journal')}
                className="text-[var(--accent-primary-ink)] font-semibold hover:underline"
              >
                View all
              </button>
            </div>
          </div>

          <div className="glass-card p-5 sm:p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-rose-500" />
              <h2 className="text-sm font-bold tracking-tight">Recommended Next</h2>
            </div>

            {analytics.recommendedChecklist && (
              <button
                onClick={() => onJumpToChecklist(analytics.recommendedChecklist!.id)}
                className="glass-well rounded-2xl p-4 text-left hover:bg-[var(--hover-btn-bg)] transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <GlassBadge tone="vice">Story 100%</GlassBadge>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums">
                    {state.checklist[analytics.recommendedChecklist.id]?.current ?? 0} /{' '}
                    {analytics.recommendedChecklist.requiredCount.toLocaleString()}
                  </span>
                </div>
                <div className="mt-2 text-sm font-bold">{analytics.recommendedChecklist.name}</div>
                <p className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-2">
                  {analytics.recommendedChecklist.oneLiner}
                </p>
              </button>
            )}

            {analytics.recommendedTrophy && (
              <button
                onClick={() => onJumpToTrophy(analytics.recommendedTrophy!.id)}
                className="glass-well rounded-2xl p-4 text-left hover:bg-[var(--hover-btn-bg)] transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <GlassBadge tone="info">Trophy · {analytics.recommendedTrophy.grade}</GlassBadge>
                  <span className="text-xs text-[var(--text-muted)]">
                    {analytics.recommendedTrophy.recommendedStage}
                  </span>
                </div>
                <div className="mt-2 text-sm font-bold flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-amber-500 shrink-0" />
                  {analytics.recommendedTrophy.name}
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-muted)] line-clamp-2">
                  {state.settings.spoilerFree && analytics.recommendedTrophy.hidden
                    ? 'Hidden trophy — open to reveal details.'
                    : analytics.recommendedTrophy.unlockExplanation}
                </p>
              </button>
            )}

            {!analytics.recommendedChecklist && !analytics.recommendedTrophy && (
              <div className="glass-well rounded-2xl p-6 text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
                <div className="mt-2 text-sm font-bold">Everything Completed</div>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Both Story 100% and Platinum are finished.
                </p>
              </div>
            )}
          </div>
        </section>
      </ScrollReveal>

      {/* Recent Activity */}
      <ScrollReveal delayMs={60}>
        <section className="glass-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-tight">Recent Activity</h2>
            <button
              onClick={() => onNavigate('journal')}
              className="text-xs font-semibold text-[var(--accent-primary-ink)] hover:underline"
            >
              View History
            </button>
          </div>
          {recentHistory.length === 0 ? (
            <div className="mt-3 glass-well rounded-2xl p-5 text-center text-xs text-[var(--text-muted)]">
              No progress logged yet. Start checking off goals or unlocking trophies.
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border-hairline)]">
              {recentHistory.map((h) => (
                <div key={h.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{h.title}</div>
                    <div className="text-xs text-[var(--text-muted)] truncate mt-0.5">{h.detail}</div>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] shrink-0 tabular-nums">
                    {formatRelativeTime(h.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </ScrollReveal>
    </div>
  );
}
