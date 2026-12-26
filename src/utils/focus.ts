/*
 * Focus mode: one Settings toggle switches the whole app between
 * 100% Completion focus and Platinum Trophy focus. Progress itself is
 * never duplicated — both modes read/write the same checklist, trophy
 * and pin-found state; only prioritisation and presentation change.
 */
import { CHECKLIST_ITEMS } from '../data/checklist';
import { TROPHIES } from '../data/trophies';
import type { FocusMode, MapPin, TrackerState, TrophyItem } from '../types';
import { PLATINUM_TROPHY_ID } from './progress';

export function focusMode(state: TrackerState): FocusMode {
  return state.settings.focusMode === 'platinum' ? 'platinum' : 'completion';
}

export function isPlatinumFocus(state: TrackerState): boolean {
  return focusMode(state) === 'platinum';
}

/**
 * Checklist items that feed at least one still-locked trophy (excluding the
 * Platinum itself). These are the chunks Fast/Sweep/Map prioritise in
 * Platinum mode; everything else is grind the platinum does not need yet.
 */
export function platinumChecklistIds(state: TrackerState): Set<string> {
  const ids = new Set<string>();
  for (const item of CHECKLIST_ITEMS) {
    const feedsLockedTrophy = item.relatedTrophyIds.some(
      (id) => id !== PLATINUM_TROPHY_ID && !state.trophies[id]?.unlocked,
    );
    if (feedsLockedTrophy) ids.add(item.id);
  }
  // Trophies also declare their checklist links; union both directions.
  for (const trophy of TROPHIES) {
    if (trophy.id === PLATINUM_TROPHY_ID || state.trophies[trophy.id]?.unlocked) continue;
    for (const id of trophy.relatedChecklistIds) ids.add(id);
  }
  return ids;
}

/** Is this pin needed for the platinum? Direct trophy link, checklist link,
 *  or its category's linked checklist item feeds a locked trophy. */
export function isPlatinumPin(
  pin: MapPin,
  platinumIds: Set<string>,
  categoryLinkedChecklistId?: string,
): boolean {
  if (pin.trophyId && pin.trophyId !== PLATINUM_TROPHY_ID) return true;
  if (pin.checklistId && platinumIds.has(pin.checklistId)) return true;
  if (categoryLinkedChecklistId && platinumIds.has(categoryLinkedChecklistId)) return true;
  return false;
}

export interface PlatinumStats {
  unlocked: number;
  total: number;
  remaining: number;
  percent: number;
  /** Rough remaining playtime from per-trophy estimates, scaled by progress. */
  etaMinutes: number;
  missableRemaining: number;
}

export function platinumStats(state: TrackerState): PlatinumStats {
  const nonPlat = TROPHIES.filter((t) => t.id !== PLATINUM_TROPHY_ID);
  let unlocked = 0;
  let etaMinutes = 0;
  let missableRemaining = 0;
  for (const trophy of nonPlat) {
    const progress = state.trophies[trophy.id];
    if (progress?.unlocked) {
      unlocked += 1;
      continue;
    }
    if (trophy.missableRisk !== 'safe_post_game') missableRemaining += 1;
    const estimate = trophy.estimatedMinutes ?? 60;
    const target = trophy.targetCount ?? 0;
    const done = progress?.currentCount ?? 0;
    const fractionLeft = target > 1 ? Math.max(0, 1 - done / target) : 1;
    etaMinutes += estimate * fractionLeft;
  }
  const total = nonPlat.length;
  return {
    unlocked,
    total,
    remaining: total - unlocked,
    percent: total ? Math.round((unlocked / total) * 1000) / 10 : 0,
    etaMinutes: Math.round(etaMinutes),
    missableRemaining,
  };
}

export type RoadmapStage = 'story' | 'missables' | 'collectibles' | 'grind';

export const ROADMAP_STAGE_LABEL: Record<RoadmapStage, string> = {
  story: '1 · Story',
  missables: '2 · Missables',
  collectibles: '3 · Collectibles',
  grind: '4 · Grind',
};

/** Platinum roadmap order: story first, then anything missable before it
 *  can be lost, then collectibles, then the remaining grind. */
export function roadmapStage(trophy: TrophyItem): RoadmapStage {
  if (trophy.category === 'Story') return 'story';
  if (trophy.missableRisk !== 'safe_post_game') return 'missables';
  if (trophy.category === 'Collectibles') return 'collectibles';
  return 'grind';
}

const STAGE_RANK: Record<RoadmapStage, number> = {
  story: 0,
  missables: 1,
  collectibles: 2,
  grind: 3,
};

export function sortRoadmap(trophies: TrophyItem[], state: TrackerState): TrophyItem[] {
  return [...trophies].sort((a, b) => {
    // The Platinum itself always sits at the very end of the road.
    const aPlat = a.id === PLATINUM_TROPHY_ID ? 1 : 0;
    const bPlat = b.id === PLATINUM_TROPHY_ID ? 1 : 0;
    if (aPlat !== bPlat) return aPlat - bPlat;
    const stage = STAGE_RANK[roadmapStage(a)] - STAGE_RANK[roadmapStage(b)];
    if (stage !== 0) return stage;
    const aDone = state.trophies[a.id]?.unlocked ? 1 : 0;
    const bDone = state.trophies[b.id]?.unlocked ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return a.order - b.order;
  });
}
