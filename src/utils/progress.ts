/*
 * ============================================================================
 * FILE: src/utils/progress.ts — The Calculator Behind All Percentages & Stats
 * ============================================================================
 * In plain English:
 *   This file turns your raw checkmarks and counters into the numbers you see
 *   on the Dashboard and sidebars:
 *     1. Story 100% progress (weighted to match the actual GTA VI game menu:
 *        Story & Tasks 77%, Exploration 20%, Discovery 3%).
 *     2. Platinum Trophy progress (counts unlocked trophies out of 55 and
 *        knows Platinum unlocks only after the other 54 are done).
 *     3. Overall Tracker Index (a simple combined count across both lists).
 *     4. Grade breakdowns, save-strategy stats, and "Recommended Next Up" tips.
 * ============================================================================
 */
import { CHECKLIST_ITEMS } from '../data/checklist';
import { MISSABLE_ENTRIES } from '../data/missables';
import { TROPHIES } from '../data/trophies';
import { LruCache } from './lruCache';
import type {
  ChecklistItem,
  TrackerState,
  TrophyGrade,
  TrophyItem,
} from '../types';

export const PLATINUM_TROPHY_ID = 'vice-got-a-price';

export interface GradeStat {
  grade: TrophyGrade;
  unlocked: number;
  total: number;
}

export interface CategoryStat {
  category: string;
  completed: number;
  total: number;
  percent: number;
}

export interface TrackerAnalytics {
  // 1. Actual Story 100% checklist progress (weighted: Main Story 50% + remaining 34 share 50%)
  story100WeightedPercent: number;
  story100ItemsCompleted: number;
  story100ItemsTotal: number;
  story100GroupStats: { group: string; completed: number; total: number; percent: number }[];
  story100CategoryStats: CategoryStat[];
  story100CompletedActivitiesSum: number;
  story100RemainingActivitiesSum: number;

  // 2. Trophy unlock progress (55 total; Platinum auto-unlocks when other 54 are unlocked)
  trophiesUnlocked: number;
  trophiesInProgress: number;
  trophiesNotStarted: number;
  trophiesTotal: number;
  trophiesPercent: number;
  nonPlatinumUnlocked: number;
  nonPlatinumTotal: number;
  platinumUnlocked: boolean;
  gradeBreakdown: GradeStat[];
  hiddenUnlocked: number;
  hiddenTotal: number;

  // 3. Overall personal tracker progress (simple average of completed items across both tracks — clearly labeled)
  personalTrackerCompleted: number;
  personalTrackerTotal: number;
  personalTrackerPercent: number;

  // 4. Missable watch
  missableTotal: number;
  missableResolved: number;
  missableRemaining: number;
  highRiskRemaining: number;
  upcomingChapterRisks: typeof MISSABLE_ENTRIES;

  // 5. Dual-contribution items (contribute to BOTH Story 100% and Trophies)
  dualChecklistCount: number;
  dualTrophyCount: number;

  // 6. Recommended next items
  recommendedChecklist: ChecklistItem | null;
  recommendedTrophy: TrophyItem | null;
}

export function isPlatinumReady(state: TrackerState): boolean {
  return TROPHIES.filter((t) => t.id !== PLATINUM_TROPHY_ID).every(
    (t) => state.trophies[t.id]?.unlocked
  );
}

export function getChecklistItemFraction(item: ChecklistItem, current: number): number {
  if (item.requiredCount <= 0) return 1;
  return Math.max(0, Math.min(1, current / item.requiredCount));
}

export function computeAnalytics(state: TrackerState): TrackerAnalytics {
  // ---- Story 100% ----
  let story100WeightedPercent = 0;
  let story100ItemsCompleted = 0;
  const groupMap = new Map<string, { completed: number; total: number; earnedWeight: number; totalWeight: number }>();
  const catMap = new Map<string, { completed: number; total: number; fractionSum: number }>();

  for (const item of CHECKLIST_ITEMS) {
    const prog = state.checklist[item.id];
    const current = prog?.current ?? 0;
    const isComplete = Boolean(prog?.completed || current >= item.requiredCount);
    const frac = isComplete ? 1 : getChecklistItemFraction(item, current);

    story100WeightedPercent += frac * item.weightPercent;
    if (isComplete) story100ItemsCompleted += 1;

    const g = groupMap.get(item.officialGroup) ?? { completed: 0, total: 0, earnedWeight: 0, totalWeight: 0 };
    g.total += 1;
    g.earnedWeight += frac * item.weightPercent;
    g.totalWeight += item.weightPercent;
    if (isComplete) g.completed += 1;
    groupMap.set(item.officialGroup, g);

    const c = catMap.get(item.category) ?? { completed: 0, total: 0, fractionSum: 0 };
    c.total += 1;
    c.fractionSum += frac;
    if (isComplete) c.completed += 1;
    catMap.set(item.category, c);
  }

  const story100GroupStats = Array.from(groupMap.entries()).map(([group, data]) => ({
    group,
    completed: data.completed,
    total: data.total,
    percent: data.totalWeight > 0 ? Math.round((data.earnedWeight / data.totalWeight) * 100) : 0,
  }));

  const story100CategoryStats: CategoryStat[] = Array.from(catMap.entries()).map(
    ([category, data]) => ({
      category,
      completed: data.completed,
      total: data.total,
      percent: data.total > 0 ? Math.round((data.fractionSum / data.total) * 100) : 0,
    })
  );

  // ---- Trophies ----
  const nonPlat = TROPHIES.filter((t) => t.id !== PLATINUM_TROPHY_ID);
  const nonPlatinumUnlocked = nonPlat.filter((t) => state.trophies[t.id]?.unlocked).length;
  const platinumUnlocked = nonPlatinumUnlocked === nonPlat.length;
  const trophiesUnlocked = nonPlatinumUnlocked + (platinumUnlocked ? 1 : 0);

  let trophiesInProgress = 0;
  let trophiesNotStarted = 0;
  let hiddenUnlocked = 0;
  let hiddenTotal = 0;

  const grades: TrophyGrade[] = ['platinum', 'gold', 'silver', 'bronze'];
  const gradeCounts: Record<TrophyGrade, { unlocked: number; total: number }> = {
    platinum: { unlocked: 0, total: 0 },
    gold: { unlocked: 0, total: 0 },
    silver: { unlocked: 0, total: 0 },
    bronze: { unlocked: 0, total: 0 },
  };

  for (const t of TROPHIES) {
    const p = state.trophies[t.id];
    const unlocked = t.id === PLATINUM_TROPHY_ID ? platinumUnlocked : Boolean(p?.unlocked);
    gradeCounts[t.grade].total += 1;
    if (unlocked) gradeCounts[t.grade].unlocked += 1;

    if (t.hidden) {
      hiddenTotal += 1;
      if (unlocked) hiddenUnlocked += 1;
    }

    if (!unlocked) {
      if (p?.status === 'in_progress') trophiesInProgress += 1;
      else trophiesNotStarted += 1;
    }
  }

  const gradeBreakdown: GradeStat[] = grades.map((grade) => ({
    grade,
    unlocked: gradeCounts[grade].unlocked,
    total: gradeCounts[grade].total,
  }));

  // ---- Missables ----
  const activeRiskEntries = MISSABLE_ENTRIES.filter((m) => m.classification !== 'safe_post_game');
  let missableResolved = 0;
  const upcomingChapterRisks: typeof MISSABLE_ENTRIES = [];
  let highRiskRemaining = 0;

  for (const entry of activeRiskEntries) {
    const linkedTrophiesDone =
      entry.relatedTrophyIds.length > 0 &&
      entry.relatedTrophyIds.every((id) => state.trophies[id]?.unlocked);
    const linkedChecklistDone =
      entry.relatedChecklistIds.length > 0 &&
      entry.relatedChecklistIds.every((id) => state.checklist[id]?.completed);
    const resolved =
      (entry.relatedTrophyIds.length > 0 || entry.relatedChecklistIds.length > 0) &&
      (linkedTrophiesDone || linkedChecklistDone) &&
      entry.id !== 'miss-no-replay';

    if (resolved) {
      missableResolved += 1;
    } else {
      if (
        entry.classification === 'confirmed_missable' ||
        entry.classification === 'story_decision' ||
        entry.classification === 'disputed_potential'
      ) {
        highRiskRemaining += 1;
      }
      if (
        entry.chapter === 0 ||
        entry.chapter >= state.settings.currentChapter
      ) {
        upcomingChapterRisks.push(entry);
      }
    }
  }

  // ---- Dual Contribution ----
  const dualChecklistCount = CHECKLIST_ITEMS.filter(
    (c) => c.relatedTrophyIds.some((id) => id !== 'a-long-road')
  ).length;
  const dualTrophyCount = TROPHIES.filter(
    (t) => t.contributesTo100 && t.id !== 'a-long-road'
  ).length;

  // ---- Overall Personal Tracker ----
  const personalTrackerCompleted = story100ItemsCompleted + trophiesUnlocked;
  const personalTrackerTotal = CHECKLIST_ITEMS.length + TROPHIES.length;
  const personalTrackerPercent =
    personalTrackerTotal > 0
      ? Math.round((personalTrackerCompleted / personalTrackerTotal) * 100)
      : 0;

  // ---- Recommended Next Activity (contextual to current chapter) ----
  const priorityRank: Record<string, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
  };
  const chapter = state.settings.currentChapter;

  const remainingChecklist = CHECKLIST_ITEMS.filter((c) => !state.checklist[c.id]?.completed).sort(
    (a, b) => {
      const aMatch = a.chapter === chapter ? 0 : a.chapter < chapter ? 1 : 2;
      const bMatch = b.chapter === chapter ? 0 : b.chapter < chapter ? 1 : 2;
      if (aMatch !== bMatch) return aMatch - bMatch;
      const pa = priorityRank[a.priority] ?? 3;
      const pb = priorityRank[b.priority] ?? 3;
      if (pa !== pb) return pa - pb;
      return a.order - b.order;
    }
  );

  const remainingTrophies = TROPHIES.filter(
    (t) => t.id !== PLATINUM_TROPHY_ID && !state.trophies[t.id]?.unlocked
  ).sort((a, b) => {
    const aRisk = a.missableRisk === 'disputed_potential' || a.missableRisk === 'time_sensitive' ? 0 : 1;
    const bRisk = b.missableRisk === 'disputed_potential' || b.missableRisk === 'time_sensitive' ? 0 : 1;
    if (aRisk !== bRisk) return aRisk - bRisk;
    const aMatch = a.chapter === chapter ? 0 : a.chapter < chapter ? 1 : 2;
    const bMatch = b.chapter === chapter ? 0 : b.chapter < chapter ? 1 : 2;
    if (aMatch !== bMatch) return aMatch - bMatch;
    return a.order - b.order;
  });

  return {
    story100WeightedPercent: Math.round(story100WeightedPercent * 10) / 10,
    story100ItemsCompleted,
    story100ItemsTotal: CHECKLIST_ITEMS.length,
    story100GroupStats,
    story100CategoryStats,
    story100CompletedActivitiesSum: story100ItemsCompleted,
    story100RemainingActivitiesSum: CHECKLIST_ITEMS.length - story100ItemsCompleted,
    trophiesUnlocked,
    trophiesInProgress,
    trophiesNotStarted,
    trophiesTotal: TROPHIES.length,
    trophiesPercent: Math.round((trophiesUnlocked / TROPHIES.length) * 1000) / 10,
    nonPlatinumUnlocked,
    nonPlatinumTotal: nonPlat.length,
    platinumUnlocked,
    gradeBreakdown,
    hiddenUnlocked,
    hiddenTotal,
    personalTrackerCompleted,
    personalTrackerTotal,
    personalTrackerPercent,
    missableTotal: activeRiskEntries.length,
    missableResolved,
    missableRemaining: activeRiskEntries.length - missableResolved,
    highRiskRemaining,
    upcomingChapterRisks: upcomingChapterRisks.slice(0, 4),
    dualChecklistCount,
    dualTrophyCount,
    recommendedChecklist: remainingChecklist[0] ?? null,
    recommendedTrophy: remainingTrophies[0] ?? null,
  };
}

const analyticsWeakCache = new WeakMap<TrackerState, TrackerAnalytics>();
const analyticsLruCache = new LruCache<string, TrackerAnalytics>(16);

/**
 * Memoized analytics selector: O(1) WeakMap hit for identical state reference,
 * O(1) LRU fallback keyed by saved timestamp + completion summary.
 */
export function computeAnalyticsMemoized(state: TrackerState): TrackerAnalytics {
  const refHit = analyticsWeakCache.get(state);
  if (refHit) return refHit;
  const key = `${state.lastSavedAt}|${state.settings.currentChapter}|${state.settings.spoilerFree ? 1 : 0}`;
  const lruHit = analyticsLruCache.get(key);
  if (lruHit) {
    analyticsWeakCache.set(state, lruHit);
    return lruHit;
  }
  const computed = computeAnalytics(state);
  analyticsWeakCache.set(state, computed);
  analyticsLruCache.set(key, computed);
  return computed;
}
