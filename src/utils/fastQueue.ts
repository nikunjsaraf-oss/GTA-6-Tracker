/*
 * ============================================================================
 * FILE: src/utils/fastQueue.ts — ROI Ranking, Smart Queue & 0/1 DP Knapsack
 * ============================================================================
 * Pure, deterministic optimization engine for the "Fast 100%" tab:
 *   - ROI = remaining weighted % gain / (remaining minutes + travel overhead)
 *   - Smart queue grouping (Do next, Next 5, <15m, <1h, Big % chunks)
 *   - True 0/1 dynamic programming knapsack session planner (30m/1h/2h/4h)
 *     maximising total % gain strictly within the chosen minute budget
 *   - Route-aware stop ordering reusing nearest-neighbor + 2-opt TSP polish
 * ============================================================================
 */
import { getTaskEstimate, type TaskExcludeTag } from '../data/fastEstimates';
import type {
  ChapterId,
  ChecklistItem,
  ChecklistProgressState,
  MapPin,
  RegionTag,
  TaskDifficulty,
} from '../types';
import { getChecklistItemFraction } from './progress';
import { computeRouteDistance, optimizeRoute2Opt } from './routing';

const PX_PER_MILE = 48;

// Logical centroids on the 768x1024 Leonida map for region travel-time estimates
const REGION_CENTROIDS: Record<RegionTag, { x: number; y: number }> = {
  'Leonida Keys': { x: 380, y: 675 },
  'Port Gellhorn': { x: 300, y: 425 },
  'Kelly County': { x: 380, y: 455 },
  Balsero: { x: 445, y: 480 },
  'Vice City': { x: 515, y: 515 },
  Ambrosia: { x: 455, y: 395 },
  Moreau: { x: 410, y: 270 },
  Statewide: { x: 420, y: 470 },
};

export interface FastTaskEntry {
  item: ChecklistItem;
  current: number;
  remainingFraction: number;
  gainPercent: number; // Remaining weighted % gain if completed
  totalEstMinutes: number;
  isUserOverride: boolean;
  baseRemainingMinutes: number;
  travelMinutes: number;
  effectiveMinutes: number; // Integer minutes >= 1 used by ROI & knapsack
  roi: number; // weighted % gain per minute
  difficulty: TaskDifficulty;
  tags: TaskExcludeTag[];
  primaryRegion: RegionTag;
  linkedPin: MapPin | null;
}

export interface FastFilterOptions {
  currentChapter: ChapterId;
  currentRegion: RegionTag;
  countyFilter: RegionTag | 'all';
  categoryFilter: string;
  excludeCars: boolean;
  excludeHunting: boolean;
  excludeWeapons: boolean;
  excludeMainStory: boolean;
  currentChapterOnly: boolean;
  spoilerSafe: boolean;
  snoozedIds: Set<string>;
  overrides?: Record<string, number>;
}

export interface FastQueueGroups {
  doNext: FastTaskEntry | null;
  next5: FastTaskEntry[];
  under15: FastTaskEntry[];
  under60: FastTaskEntry[];
  bigChunks: FastTaskEntry[];
}

export interface SessionPlanResult {
  budgetMinutes: number;
  orderedTasks: FastTaskEntry[];
  totalMinutes: number;
  unusedMinutes: number;
  totalGainPercent: number;
  routeMiles: number;
}

/** Estimates travel overhead (in minutes) from current region to a task's nearest region. */
export function estimateTravelMinutes(
  currentRegion: RegionTag,
  taskRegions: RegionTag[]
): number {
  if (!taskRegions.length || taskRegions.includes(currentRegion)) return 0;
  if (currentRegion === 'Statewide') return 4;
  if (taskRegions.includes('Statewide')) return 6;
  const from = REGION_CENTROIDS[currentRegion];
  let minPx = Infinity;
  for (const r of taskRegions) {
    const to = REGION_CENTROIDS[r];
    if (!to) continue;
    const d = Math.hypot(from.x - to.x, from.y - to.y);
    if (d < minPx) minPx = d;
  }
  if (!Number.isFinite(minPx)) return 5;
  // Scale map pixels (~100-450px across Leonida) into ~2..12 minutes fast-travel/drive time
  return Math.max(2, Math.min(12, Math.round(minPx / 38)));
}

export function buildFastTaskQueue(
  items: ChecklistItem[],
  progressMap: Record<string, ChecklistProgressState>,
  pins: MapPin[],
  options: FastFilterOptions
): FastTaskEntry[] {
  const firstPinByChecklist = new Map<string, MapPin>();
  for (const p of pins) {
    if (p.checklistId && !firstPinByChecklist.has(p.checklistId)) {
      firstPinByChecklist.set(p.checklistId, p);
    }
  }

  const out: FastTaskEntry[] = [];
  for (const item of items) {
    const prog = progressMap[item.id];
    const current = prog?.current ?? 0;
    if (prog?.completed) continue;
    const doneFraction = getChecklistItemFraction(item, current);
    const remainingFraction = Math.max(0, 1 - doneFraction);
    if (remainingFraction <= 0.0001) continue;

    if (options.snoozedIds.has(item.id)) continue;
    if (options.currentChapterOnly && item.chapter > options.currentChapter && item.chapter !== 0) {
      continue;
    }
    if (options.countyFilter !== 'all' && !item.regions.includes(options.countyFilter)) {
      continue;
    }
    if (options.categoryFilter !== 'all' && item.category !== options.categoryFilter) {
      continue;
    }

    const est = getTaskEstimate(item, options.overrides);
    if (options.excludeCars && est.tags.includes('cars')) continue;
    if (options.excludeHunting && est.tags.includes('hunting')) continue;
    if (options.excludeWeapons && est.tags.includes('weapons')) continue;
    if (options.excludeMainStory && est.tags.includes('main_story')) continue;

    const gainPercent = item.weightPercent * remainingFraction;
    const baseRemainingMinutes = Math.max(2, Math.round(est.estMinutes * remainingFraction));
    const travelMinutes = estimateTravelMinutes(options.currentRegion, item.regions);
    const effectiveMinutes = Math.max(1, baseRemainingMinutes + travelMinutes);
    const roi = gainPercent / effectiveMinutes;
    const primaryRegion: RegionTag =
      item.regions.includes(options.currentRegion)
        ? options.currentRegion
        : item.regions[0] ?? 'Statewide';

    out.push({
      item,
      current,
      remainingFraction,
      gainPercent,
      totalEstMinutes: est.estMinutes,
      isUserOverride: est.isUserOverride,
      baseRemainingMinutes,
      travelMinutes,
      effectiveMinutes,
      roi,
      difficulty: est.difficulty,
      tags: est.tags,
      primaryRegion,
      linkedPin: firstPinByChecklist.get(item.id) ?? null,
    });
  }

  // Primary sort: ROI descending; tie-breaker: higher % gain, then shorter duration
  out.sort((a, b) => {
    if (Math.abs(b.roi - a.roi) > 1e-9) return b.roi - a.roi;
    if (Math.abs(b.gainPercent - a.gainPercent) > 1e-9) return b.gainPercent - a.gainPercent;
    return a.effectiveMinutes - b.effectiveMinutes;
  });
  return out;
}

export function groupFastQueue(sorted: FastTaskEntry[]): FastQueueGroups {
  const doNext = sorted[0] ?? null;
  const next5 = sorted.slice(1, 6);
  const under15 = sorted.filter((t) => t.effectiveMinutes <= 15);
  const under60 = sorted.filter((t) => t.effectiveMinutes > 15 && t.effectiveMinutes <= 60);
  const bigChunks = sorted.filter((t) => t.gainPercent >= 2 && t.effectiveMinutes > 60);
  return { doNext, next5, under15, under60, bigChunks };
}

function orderTasksByRoute(tasks: FastTaskEntry[], startRegion: RegionTag): {
  ordered: FastTaskEntry[];
  routeMiles: number;
} {
  if (tasks.length <= 1) return { ordered: [...tasks], routeMiles: 0 };

  const startCoord = REGION_CENTROIDS[startRegion] ?? REGION_CENTROIDS.Statewide;
  const nodes = tasks.map((task) => {
    const coord = task.linkedPin
      ? { x: task.linkedPin.x, y: task.linkedPin.y }
      : REGION_CENTROIDS[task.primaryRegion] ?? REGION_CENTROIDS.Statewide;
    return { id: task.item.id, x: coord.x, y: coord.y, task };
  });

  // Nearest-neighbor seed starting closest to user's current region
  const remaining = [...nodes];
  const nn: typeof nodes = [];
  let cursor = startCoord;
  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestD = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = Math.hypot(remaining[i].x - cursor.x, remaining[i].y - cursor.y);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    const [picked] = remaining.splice(bestIdx, 1);
    nn.push(picked);
    cursor = picked;
  }

  const polished = optimizeRoute2Opt(nn, 30);
  const routePx = computeRouteDistance(polished);
  return {
    ordered: polished.map((n) => n.task),
    routeMiles: routePx / PX_PER_MILE,
  };
}

/**
 * Exact 0/1 Dynamic Programming Knapsack maximizing total weighted % gain
 * strictly within `budgetMinutes`, then ordering picked tasks by shortest route.
 */
export function solveKnapsackSession(
  tasks: FastTaskEntry[],
  budgetMinutes: number,
  startRegion: RegionTag = 'Statewide'
): SessionPlanResult {
  const B = Math.max(0, Math.floor(budgetMinutes));
  const feasible = tasks.filter((t) => t.effectiveMinutes <= B && t.effectiveMinutes > 0);
  const n = feasible.length;

  if (B === 0 || n === 0) {
    return {
      budgetMinutes: B,
      orderedTasks: [],
      totalMinutes: 0,
      unusedMinutes: B,
      totalGainPercent: 0,
      routeMiles: 0,
    };
  }

  // Integer basis points (1% = 1000) prevent floating-point DP drift
  const values = feasible.map((t) => Math.round(t.gainPercent * 1000));
  const weights = feasible.map((t) => Math.max(1, Math.round(t.effectiveMinutes)));

  // DP table stored compactly (Uint8Array take-matrix for exact reconstruction)
  const dp = new Int32Array(B + 1);
  const take = Array.from({ length: n }, () => new Uint8Array(B + 1));

  for (let i = 0; i < n; i++) {
    const w = weights[i];
    const v = values[i];
    for (let c = B; c >= w; c--) {
      const candidate = dp[c - w] + v;
      if (candidate > dp[c]) {
        dp[c] = candidate;
        take[i][c] = 1;
      }
    }
  }

  const chosen: FastTaskEntry[] = [];
  let rem = B;
  for (let i = n - 1; i >= 0; i--) {
    if (take[i][rem] === 1) {
      chosen.push(feasible[i]);
      rem -= weights[i];
    }
  }

  const { ordered, routeMiles } = orderTasksByRoute(chosen, startRegion);
  const totalMinutes = chosen.reduce((s, t) => s + t.effectiveMinutes, 0);
  const totalGainPercent = chosen.reduce((s, t) => s + t.gainPercent, 0);

  return {
    budgetMinutes: B,
    orderedTasks: ordered,
    totalMinutes,
    unusedMinutes: Math.max(0, B - totalMinutes),
    totalGainPercent,
    routeMiles,
  };
}

export function formatMinutesCompact(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem === 0 ? `${h}h` : `${h}h ${rem}m`;
}
