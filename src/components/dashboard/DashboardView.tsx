import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Layers,
  ShieldAlert,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { CHAPTER_MAP, CHAPTERS } from '../../data/chapters';
import type { ChapterId, NavSection, TrackerState } from '../../types';
import { formatRelativeTime, GRADE_META, MISSABLE_META } from '../../utils/format';
import type { TrackerAnalytics } from '../../utils/progress';
import { GlassBadge } from '../common/GlassBadge';
import { ProgressRing } from '../common/ProgressRing';
import { AnalyticsCharts } from './AnalyticsCharts';

interface DashboardViewProps {
  state: TrackerState;
  analytics: TrackerAnalytics;
  onNavigate: (section: NavSection) => void;
  onChangeChapter: (ch: ChapterId) => void;
  onJumpToChecklist: (id: string) => void;
  onJumpToTrophy: (id: string) => void;
}

export function DashboardView({
  state,
  analytics,
  onNavigate,
  onChangeChapter,
  onJumpToChecklist,
  onJumpToTrophy,
}: DashboardViewProps) {
  const currentChapter = CHAPTER_MAP[state.settings.currentChapter];
  const recentHistory = state.history.slice(0, 6);

  return (
    <div className="space-y-4 sm:space-y-5 animate-fade-up">
      {/* Hero Trio — Strictly Separate Progress Measurements */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-3.5 sm:gap-4">
        {/* 1. Story 100% Weighted */}
        <button
          onClick={() => onNavigate('checklist')}
          className="glass-panel rounded-[26px] p-5 text-left hover:translate-y-[-1px] transition flex items-center gap-4 group"
        >
          <ProgressRing
            percent={analytics.story100WeightedPercent}
            strokeColor="#fb7185"
            size={92}
            strokeWidth={8}
            label={`${analytics.story100WeightedPercent.toFixed(1)}%`}
            sublabel="weighted"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-500 dark:text-rose-300">
              <span>01</span>
              <span>Story 100%</span>
            </div>
            <div className="mt-1 text-base font-bold tracking-tight">
              {analytics.story100ItemsCompleted} / {analytics.story100ItemsTotal} items
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-snug">
              Weighted: Story &amp; Tasks 77% · Exploration 20% · Discovery 3%.
            </p>
            <span className="mt-2 inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium text-rose-600 dark:text-rose-300 group-hover:translate-x-0.5 transition">
              Open Checklist <ArrowRight className="h-3 w-3 shrink-0" />
            </span>
          </div>
        </button>

        {/* 2. Trophy Unlock Progress */}
        <button
          onClick={() => onNavigate('trophies')}
          className="glass-panel rounded-[26px] p-5 text-left hover:translate-y-[-1px] transition flex items-center gap-4 group"
        >
          <ProgressRing
            percent={analytics.trophiesPercent}
            strokeColor="#38bdf8"
            size={92}
            strokeWidth={8}
            label={`${analytics.trophiesUnlocked}/${analytics.trophiesTotal}`}
            sublabel="trophies"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-300">
              <span>02</span>
              <span>Platinum Hunt</span>
            </div>
            <div className="mt-1 text-base font-bold tracking-tight">
              {analytics.platinumUnlocked ? 'Platinum Earned' : `${analytics.nonPlatinumTotal - analytics.nonPlatinumUnlocked} to Platinum`}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-snug">
              {analytics.trophiesPercent.toFixed(1)}% unlocked · 0 online required.
            </p>
            <span className="mt-2 inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium text-sky-600 dark:text-sky-300 group-hover:translate-x-0.5 transition">
              Open Trophies <ArrowRight className="h-3 w-3 shrink-0" />
            </span>
          </div>
        </button>

        {/* 3. Overall Personal Tracker */}
        <div className="glass-panel rounded-[26px] p-5 flex items-center gap-4">
          <ProgressRing
            percent={analytics.personalTrackerPercent}
            strokeColor="#818cf8"
            size={92}
            strokeWidth={8}
            label={`${analytics.personalTrackerPercent}%`}
            sublabel="combined"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
              <span>Tracker Index</span>
            </div>
            <div className="mt-1 text-base font-bold tracking-tight">
              {analytics.personalTrackerCompleted} / {analytics.personalTrackerTotal} entries
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-snug">
              Personal count across both lists (distinct from in-game %).
            </p>
            <div className="mt-2 flex items-center gap-1 whitespace-nowrap text-[11px] text-slate-500 dark:text-slate-400">
              <Clock className="h-3 w-3 shrink-0" />
              Saved {formatRelativeTime(state.lastSavedAt)}
            </div>
          </div>
        </div>
      </section>

      {/* Current Chapter & Missable Shield */}
      <section className="grid grid-cols-1 lg:grid-cols-5 gap-3.5 sm:gap-4">
        <div className="glass-panel lg:col-span-3 rounded-[26px] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Active Campaign Stage
              </div>
              <h2 className="mt-0.5 text-lg font-bold tracking-tight">
                {currentChapter.name}: <span className="font-medium text-slate-500 dark:text-slate-400">{currentChapter.subtitle}</span>
              </h2>
            </div>
            <select
              value={state.settings.currentChapter}
              onChange={(e) => onChangeChapter(Number(e.target.value) as ChapterId)}
              className="glass-pill rounded-full px-3 py-1.5 text-xs font-medium outline-none cursor-pointer"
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
              <div key={g.group} className="glass-subtle rounded-2xl p-3">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="truncate">{g.group}</span>
                  <span className="tabular-nums font-semibold text-slate-800 dark:text-slate-200">{g.percent}%</span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-slate-500/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-500"
                    style={{ width: `${g.percent}%` }}
                  />
                </div>
                <div className="mt-1 text-[10px] text-slate-400 tabular-nums">
                  {g.completed} / {g.total} done
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Missable Risk Snapshot */}
        <div className="glass-panel lg:col-span-2 rounded-[26px] p-5 flex flex-col">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-500" />
              <h2 className="text-sm font-bold tracking-tight">Missable Watch</h2>
            </div>
            <button
              onClick={() => onNavigate('missables')}
              className="text-xs font-medium text-sky-600 dark:text-sky-300 hover:underline"
            >
              View All
            </button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="glass-subtle rounded-2xl py-2.5 px-1">
              <div className="text-lg font-bold tabular-nums text-rose-500">{analytics.highRiskRemaining}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">High Risk</div>
            </div>
            <div className="glass-subtle rounded-2xl py-2.5 px-1">
              <div className="text-lg font-bold tabular-nums">{analytics.missableRemaining}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Remaining</div>
            </div>
            <div className="glass-subtle rounded-2xl py-2.5 px-1">
              <div className="text-lg font-bold tabular-nums text-emerald-500">{analytics.missableResolved}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Resolved</div>
            </div>
          </div>
          <div className="mt-3 space-y-2 flex-1">
            {analytics.upcomingChapterRisks.slice(0, 2).map((m) => (
              <button
                key={m.id}
                onClick={() => onNavigate('missables')}
                className="w-full glass-subtle rounded-2xl p-2.5 text-left hover:bg-slate-500/8 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold truncate">{m.title}</span>
                  <GlassBadge tone={MISSABLE_META[m.classification].tone}>
                    {MISSABLE_META[m.classification].shortLabel}
                  </GlassBadge>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                  {m.howToPrevent}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Trophy Grade Breakdown & Recommended Next */}
      <AnalyticsCharts
        state={state}
        currentStoryPct={analytics.story100WeightedPercent}
        currentTrophies={analytics.trophiesUnlocked}
      />

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
        {/* Trophy Grade Distribution */}
        <div className="glass-panel rounded-[26px] p-5">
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
                    <span className="tabular-nums text-slate-600 dark:text-slate-300 font-medium">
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
          <div className="mt-4 pt-3 border-t border-slate-500/15 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-indigo-400" />
              {analytics.dualTrophyCount} trophies also advance Story 100%
            </span>
            <button
              onClick={() => onNavigate('journal')}
              className="text-sky-600 dark:text-sky-300 font-medium hover:underline"
            >
              See dual items
            </button>
          </div>
        </div>

        {/* Recommended Next Activities */}
        <div className="glass-panel rounded-[26px] p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-pink-500" />
            <h2 className="text-sm font-bold tracking-tight">Recommended Next Up</h2>
          </div>

          {analytics.recommendedChecklist && (
            <button
              onClick={() => onJumpToChecklist(analytics.recommendedChecklist!.id)}
              className="glass-subtle rounded-2xl p-3.5 text-left hover:bg-slate-500/8 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <GlassBadge tone="vice">Story 100%</GlassBadge>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {state.checklist[analytics.recommendedChecklist.id]?.current ?? 0} /{' '}
                  {analytics.recommendedChecklist.requiredCount.toLocaleString()}
                </span>
              </div>
              <div className="mt-1.5 text-sm font-semibold">{analytics.recommendedChecklist.name}</div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {analytics.recommendedChecklist.oneLiner}
              </p>
            </button>
          )}

          {analytics.recommendedTrophy && (
            <button
              onClick={() => onJumpToTrophy(analytics.recommendedTrophy!.id)}
              className="glass-subtle rounded-2xl p-3.5 text-left hover:bg-slate-500/8 transition"
            >
              <div className="flex items-center justify-between gap-2">
                <GlassBadge tone="info">Next Trophy · {analytics.recommendedTrophy.grade}</GlassBadge>
                <span className="text-[11px] text-slate-400">
                  {analytics.recommendedTrophy.recommendedStage}
                </span>
              </div>
              <div className="mt-1.5 text-sm font-semibold flex items-center gap-1.5">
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
            <div className="glass-subtle rounded-2xl p-6 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
              <div className="mt-2 text-sm font-bold">Everything Completed!</div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Both Story 100% and Platinum are finished. Legend of Leonida.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Recently Completed / Activity Feed */}
      <section className="glass-panel rounded-[26px] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold tracking-tight">Recent Activity</h2>
          <button
            onClick={() => onNavigate('journal')}
            className="text-xs font-medium text-sky-600 dark:text-sky-300 hover:underline"
          >
            Full History & Journal
          </button>
        </div>
        {recentHistory.length === 0 ? (
          <div className="mt-3 glass-subtle rounded-2xl p-5 text-center text-xs text-slate-500 dark:text-slate-400">
            No progress logged yet. Start checking off Story 100% tasks or unlocking trophies — everything saves automatically on this device.
          </div>
        ) : (
          <div className="mt-3 divide-y divide-slate-500/12">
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
    </div>
  );
}
