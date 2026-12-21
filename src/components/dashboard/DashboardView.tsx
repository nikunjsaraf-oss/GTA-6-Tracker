/*
 * ============================================================================
 * FILE: src/components/dashboard/DashboardView.tsx — The Home Command Center
 * ============================================================================
 * In plain English:
 *   This is the main home screen you see first. It displays:
 *     - A Cyberpunk-styled hero banner with quick buttons to jump into Story
 *       100%, the Leonida Map, or the Cleanup Planner.
 *     - Three separate progress rings (Story 100% weighted, Platinum Hunt out
 *       of 55, and overall Tracker Index) so numbers are never mixed together.
 *     - Your current story chapter selector and 15-slot manual save snapshot.
 *     - Progress charts, trophy grade breakdown, recommended next tasks, and
 *       your most recent activity log.
 * ============================================================================
 */
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Map as MapIcon,
  Save,
  Sparkles,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { CHAPTER_MAP, CHAPTERS } from '../../data/chapters';
import { MANUAL_SAVE_PLAN } from '../../data/missables';
import type { ChapterId, NavSection, TrackerState } from '../../types';
import { formatRelativeTime, GRADE_META } from '../../utils/format';
import type { TrackerAnalytics } from '../../utils/progress';
import { GlassBadge } from '../common/GlassBadge';
import { ProgressRing } from '../common/ProgressRing';
import { ScrollReveal, useScrollMetrics } from '../common/ScrollReveal';
import { AnalyticsCharts } from './AnalyticsCharts';

interface DashboardViewProps {
  state: TrackerState;
  analytics: TrackerAnalytics;
  isHydrating?: boolean;
  onNavigate: (section: NavSection) => void;
  onChangeChapter: (ch: ChapterId) => void;
  onJumpToChecklist: (id: string) => void;
  onJumpToTrophy: (id: string) => void;
}

export function DashboardView({
  state,
  analytics,
  isHydrating = false,
  onNavigate,
  onChangeChapter,
  onJumpToChecklist,
  onJumpToTrophy,
}: DashboardViewProps) {
  const currentChapter = CHAPTER_MAP[state.settings.currentChapter];
  const recentHistory = state.history.slice(0, 6);
  const { scrollY } = useScrollMetrics();

  // Subtle Apple/GTA-style hero parallax as the user scrolls down
  const parallaxY = Math.min(28, scrollY * 0.12);
  const heroScale = Math.max(0.97, 1 - scrollY * 0.00018);

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Cyberpunk 2077 Night City Telemetry Hero */}
      <section
        className="relative overflow-hidden cp-cut cp-bracket border border-[#00f0ff]/35 bg-[#090c12] text-[#f4f7fb] p-6 sm:p-8 shadow-[0_0_40px_-16px_rgba(0,240,255,0.3)] animate-fade-up"
        style={{
          transform: `translate3d(0, ${parallaxY * 0.22}px, 0) scale(${heroScale})`,
          transformOrigin: 'center top',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(0,240,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,240,255,0.06)_1px,transparent_1px)] bg-[size:32px_32px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_circle_at_95%_0%,rgba(252,238,10,0.14),transparent_55%),radial-gradient(500px_circle_at_0%_100%,rgba(255,42,109,0.12),transparent_55%)]"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 border border-[#fcee0a]/45 bg-[#fcee0a]/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#fcee0a]">
              <Compass className="h-3.5 w-3.5 text-[#fcee0a]" />
              <span>SYS.ACT // {currentChapter.name} · {currentChapter.location}</span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-wider leading-[0.98] text-white">
              Road to <span className="text-[#fcee0a] drop-shadow-[0_0_16px_rgba(252,238,10,0.35)]">100% &amp; Platinum</span>
            </h2>

            <p className="text-xs sm:text-sm text-[#9aa7b8] leading-relaxed max-w-xl">
              {currentChapter.subtitle} — track every Story 100% contract, PS5 trophy, and Leonida grid sector with instant cloud telemetry.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                onClick={() => onNavigate('checklist')}
                className="cp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm"
              >
                Continue 100%
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onNavigate('map')}
                className="cp-cut-sm inline-flex items-center gap-2 border border-[#00f0ff]/45 bg-[#00f0ff]/10 px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#00f0ff] hover:bg-[#00f0ff]/20 active:scale-[0.98] transition"
              >
                <MapIcon className="h-3.5 w-3.5" />
                Leonida Map
              </button>
              <button
                onClick={() => onNavigate('planner')}
                className="cp-cut-sm inline-flex items-center gap-2 border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-mono font-semibold uppercase tracking-wider text-zinc-200 hover:border-[#fcee0a]/60 hover:text-[#fcee0a] active:scale-[0.98] transition"
              >
                <TrendingUp className="h-3.5 w-3.5" />
                Cleanup Planner
              </button>
            </div>
          </div>

          {/* Hero Live Telemetry Readouts */}
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <button
              onClick={() => onNavigate('checklist')}
              className="cp-cut-sm border border-[#ff2a6d]/40 bg-[#ff2a6d]/[0.08] p-4 text-left hover:bg-[#ff2a6d]/[0.14] transition min-w-[144px]"
            >
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#ff2a6d]">
                01 // Story 100%
              </div>
              {isHydrating ? (
                <>
                  <div className="mt-2 hud-skeleton h-8 w-24" aria-label="Syncing Story 100%" />
                  <div className="mt-1.5 hud-skeleton h-3 w-20" />
                </>
              ) : (
                <>
                  <div className="mt-1 font-display text-3xl sm:text-4xl font-bold tabular-nums tracking-tight text-white">
                    {analytics.story100WeightedPercent.toFixed(1)}%
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-[#9aa7b8] tabular-nums">
                    {analytics.story100ItemsCompleted} / {analytics.story100ItemsTotal} DONE
                  </div>
                </>
              )}
            </button>

            <button
              onClick={() => onNavigate('trophies')}
              className="cp-cut-sm border border-[#00f0ff]/40 bg-[#00f0ff]/[0.08] p-4 text-left hover:bg-[#00f0ff]/[0.14] transition min-w-[144px]"
            >
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#00f0ff]">
                02 // Platinum
              </div>
              {isHydrating ? (
                <>
                  <div className="mt-2 hud-skeleton h-8 w-20" aria-label="Syncing Platinum progress" />
                  <div className="mt-1.5 hud-skeleton h-3 w-16" />
                </>
              ) : (
                <>
                  <div className="mt-1 font-display text-3xl sm:text-4xl font-bold tabular-nums tracking-tight text-white">
                    {analytics.trophiesUnlocked}
                    <span className="text-lg font-semibold text-[#00f0ff]/60">/{analytics.trophiesTotal}</span>
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-[#9aa7b8] tabular-nums">
                    {analytics.platinumUnlocked ? 'PLATINUM EARNED' : `${analytics.nonPlatinumTotal - analytics.nonPlatinumUnlocked} LEFT`}
                  </div>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Hero Trio — Strictly Separate Progress Measurements */}
      <ScrollReveal>
        <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {/* 1. Story 100% Weighted */}
          <button
            onClick={() => onNavigate('checklist')}
            className="hud-panel bento-interactive cp-bracket p-5 text-left flex items-center gap-4 group"
          >
            <ProgressRing
              percent={analytics.story100WeightedPercent}
              strokeColor="#ff2a6d"
              size={88}
              strokeWidth={7}
              label={`${analytics.story100WeightedPercent.toFixed(1)}%`}
              sublabel="weighted"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#d91c52] dark:text-[#ff2a6d]">
                <span>01 //</span>
                <span>Story 100%</span>
              </div>
              <div className="mt-1 text-base font-bold tracking-tight">
                {analytics.story100ItemsCompleted} / {analytics.story100ItemsTotal} items
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 leading-snug">
                Weighted: Story &amp; Tasks 77% · Exploration 20% · Discovery 3%.
              </p>
              <span className="mt-2 inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium text-zinc-700 dark:text-zinc-300 group-hover:translate-x-1 transition-transform">
                Open Checklist <ArrowRight className="h-3 w-3 shrink-0" />
              </span>
            </div>
          </button>

          {/* 2. Trophy Unlock Progress */}
          <button
            onClick={() => onNavigate('trophies')}
            className="hud-panel bento-interactive cp-bracket p-5 text-left flex items-center gap-4 group"
          >
            <ProgressRing
              percent={analytics.trophiesPercent}
              strokeColor="#00f0ff"
              size={88}
              strokeWidth={7}
              label={`${analytics.trophiesUnlocked}/${analytics.trophiesTotal}`}
              sublabel="trophies"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#008ca3] dark:text-[#00f0ff]">
                <span>02 //</span>
                <span>Platinum Hunt</span>
              </div>
              <div className="mt-1 text-base font-bold tracking-tight">
                {analytics.platinumUnlocked ? 'Platinum Earned' : `${analytics.nonPlatinumTotal - analytics.nonPlatinumUnlocked} to Platinum`}
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 leading-snug">
                {analytics.trophiesPercent.toFixed(1)}% unlocked · 0 online required.
              </p>
              <span className="mt-2 inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium text-zinc-700 dark:text-zinc-300 group-hover:translate-x-1 transition-transform">
                Open Trophies <ArrowRight className="h-3 w-3 shrink-0" />
              </span>
            </div>
          </button>

          {/* 3. Overall Personal Tracker */}
          <div className="hud-panel bento-interactive cp-bracket p-5 flex items-center gap-4">
            <ProgressRing
              percent={analytics.personalTrackerPercent}
              strokeColor="#fcee0a"
              size={88}
              strokeWidth={7}
              label={`${analytics.personalTrackerPercent}%`}
              sublabel="combined"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#c7a800] dark:text-[#fcee0a]">
                <span>03 // Tracker Index</span>
              </div>
              <div className="mt-1 text-base font-bold tracking-tight">
                {analytics.personalTrackerCompleted} / {analytics.personalTrackerTotal} entries
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-snug">
                Personal count across both lists (distinct from in-game %).
              </p>
              <div className="mt-2 flex items-center gap-1 whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">
                <Clock className="h-3 w-3 shrink-0" />
                Synced {formatRelativeTime(state.lastSavedAt)}
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Current Chapter & Manual Save Strategy */}
      <ScrollReveal delayMs={60}>
        <section className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <div className="hud-panel lg:col-span-3 rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Active Campaign Stage
                </div>
                <h2 className="mt-0.5 text-lg font-bold tracking-tight">
                  {currentChapter.name}: <span className="font-medium text-slate-500 dark:text-slate-400">{currentChapter.subtitle}</span>
                </h2>
              </div>
              <select
                value={state.settings.currentChapter}
                onChange={(e) => onChangeChapter(Number(e.target.value) as ChapterId)}
                className="hud-btn rounded-xl px-3 py-1.5 text-xs font-semibold outline-none cursor-pointer"
                aria-label="Select current chapter"
              >
                {CHAPTERS.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                    {c.name} — {c.location}
                  </option>
                ))}
              </select>
            </div>
            <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {currentChapter.saveAdvice}
            </p>

            {/* Story 100% Official Groups */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {analytics.story100GroupStats.map((g) => (
                <div key={g.group} className="hud-well rounded-xl p-3.5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    <span className="truncate">{g.group}</span>
                    <span className="tabular-nums font-bold text-slate-800 dark:text-slate-100">{g.percent}%</span>
                  </div>
                  <div className="mt-2 h-1.5 bg-zinc-500/20 overflow-hidden">
                    <div
                      className="h-full bg-[#ff2a6d] shadow-[0_0_8px_rgba(255,42,109,0.5)] transition-all duration-500"
                      style={{ width: `${g.percent}%` }}
                    />
                  </div>
                  <div className="mt-1.5 text-[10px] text-slate-400 tabular-nums">
                    {g.completed} / {g.total} done
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Manual Save Strategy Snapshot */}
          <div className="hud-panel lg:col-span-2 rounded-2xl p-5 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Save className="h-4 w-4 text-sky-500" />
                <h2 className="text-sm font-bold tracking-tight">Manual Save Strategy</h2>
              </div>
              <button
                onClick={() => onNavigate('missables')}
                className="text-xs font-semibold text-sky-600 dark:text-cyan-400 hover:underline"
              >
                View All
              </button>
            </div>
            <div className="mt-3 hud-well rounded-xl p-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>15-Slot Save Milestones</span>
                <span className="tabular-nums text-sky-500">
                  {state.settings.manualSavesCreated.length} / {MANUAL_SAVE_PLAN.length}
                </span>
              </div>
              <div className="mt-2 h-1.5 bg-zinc-500/20 overflow-hidden">
                <div
                  className="h-full bg-[#00f0ff] shadow-[0_0_8px_rgba(0,240,255,0.5)] transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (state.settings.manualSavesCreated.length / MANUAL_SAVE_PLAN.length) * 100)}%`,
                  }}
                />
              </div>
            </div>
            <div className="mt-3 space-y-2 flex-1">
              {MANUAL_SAVE_PLAN.slice(0, 2).map((slot) => (
                <button
                  key={slot.slotRange}
                  onClick={() => onNavigate('missables')}
                  className="w-full hud-well rounded-xl p-3 text-left hover:border-[var(--border-strong)] transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">{slot.label}</span>
                    <GlassBadge tone={state.settings.manualSavesCreated.includes(slot.slotRange) ? 'success' : 'info'}>
                      {slot.slotRange}
                    </GlassBadge>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                    {slot.whenToSave}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Analytics Charts */}
      <ScrollReveal delayMs={80}>
        <AnalyticsCharts
          state={state}
          currentStoryPct={analytics.story100WeightedPercent}
          currentTrophies={analytics.trophiesUnlocked}
        />
      </ScrollReveal>

      {/* Trophy Grade Breakdown & Recommended Next */}
      <ScrollReveal delayMs={80}>
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Trophy Grade Distribution */}
          <div className="hud-panel rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                <h2 className="text-sm font-bold tracking-tight">Trophy Grade Distribution</h2>
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                {analytics.hiddenUnlocked}/{analytics.hiddenTotal} hidden
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {analytics.gradeBreakdown.map((g) => {
                const meta = GRADE_META[g.grade];
                const pct = g.total > 0 ? Math.round((g.unlocked / g.total) * 100) : 0;
                return (
                  <div key={g.grade}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className={`font-semibold ${meta.color}`}>{meta.label}</span>
                      <span className="tabular-nums text-slate-600 dark:text-slate-300 font-semibold">
                        {g.unlocked} / {g.total}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-500/15 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: meta.ring }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-indigo-400" />
                {analytics.dualTrophyCount} trophies also advance Story 100%
              </span>
              <button
                onClick={() => onNavigate('journal')}
                className="text-sky-600 dark:text-cyan-400 font-semibold hover:underline"
              >
                See dual items
              </button>
            </div>
          </div>

          {/* Recommended Next Activities */}
          <div className="hud-panel rounded-2xl p-5 sm:p-6 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-rose-500" />
              <h2 className="text-sm font-bold tracking-tight">Recommended Next Up</h2>
            </div>

            {analytics.recommendedChecklist && (
              <button
                onClick={() => onJumpToChecklist(analytics.recommendedChecklist!.id)}
                className="hud-well rounded-xl p-3.5 text-left hover:border-[var(--border-strong)] transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <GlassBadge tone="vice">Story 100%</GlassBadge>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {state.checklist[analytics.recommendedChecklist.id]?.current ?? 0} /{' '}
                    {analytics.recommendedChecklist.requiredCount.toLocaleString()}
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-bold">{analytics.recommendedChecklist.name}</div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {analytics.recommendedChecklist.oneLiner}
                </p>
              </button>
            )}

            {analytics.recommendedTrophy && (
              <button
                onClick={() => onJumpToTrophy(analytics.recommendedTrophy!.id)}
                className="hud-well rounded-xl p-3.5 text-left hover:border-[var(--border-strong)] transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <GlassBadge tone="info">Next Trophy · {analytics.recommendedTrophy.grade}</GlassBadge>
                  <span className="text-[11px] text-slate-400">
                    {analytics.recommendedTrophy.recommendedStage}
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-bold flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  {analytics.recommendedTrophy.name}
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {state.settings.spoilerFree && analytics.recommendedTrophy.hidden
                    ? 'Hidden trophy — open to reveal details when ready.'
                    : analytics.recommendedTrophy.unlockExplanation}
                </p>
              </button>
            )}

            {!analytics.recommendedChecklist && !analytics.recommendedTrophy && (
              <div className="hud-well rounded-xl p-6 text-center">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
                <div className="mt-2 text-sm font-bold">Everything Completed!</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Both Story 100% and Platinum are finished. Legend of Leonida.
                </p>
              </div>
            )}
          </div>
        </section>
      </ScrollReveal>

      {/* Recently Completed / Activity Feed */}
      <ScrollReveal delayMs={80}>
        <section className="hud-panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-tight">Recent Activity</h2>
            <button
              onClick={() => onNavigate('journal')}
              className="text-xs font-semibold text-sky-600 dark:text-cyan-400 hover:underline"
            >
              Full History &amp; Journal
            </button>
          </div>
          {recentHistory.length === 0 ? (
            <div className="mt-3 hud-well rounded-xl p-5 text-center text-xs text-slate-500 dark:text-slate-400">
              No progress logged yet. Start checking off Story 100% tasks or unlocking trophies — everything syncs instantly with your cloud save.
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border-hairline)]">
              {recentHistory.map((h) => (
                <div key={h.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{h.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{h.detail}</div>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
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
