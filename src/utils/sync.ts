/*
 * ============================================================================
 * FILE: src/utils/sync.ts — Smart Link Between Story 100% and Trophies
 * ============================================================================
 * In plain English:
 *   Many GTA VI activities count toward BOTH Story 100% and a PS5 trophy at
 *   the same time (for example: scanning 100 vehicles unlocks "Whip It Good",
 *   clearing 5 bank vaults unlocks "Maximum Withdrawal", and completing all
 *   35 checklist requirements unlocks "A Long Road").
 *
 *   This file holds those exact rules and automatically updates or unlocks
 *   the matching trophy so you don't have to mark the same work twice.
 * ============================================================================
 */
import { CHECKLIST_ITEMS } from '../data/checklist';
import { TROPHY_MAP } from '../data/trophies';
import type { TrackerState } from '../types';

export interface AutoSyncRule {
  trophyId: string;
  checklistId: string;
  target: number;
  label: string;
  useSubItemsPrefix?: string; // e.g. 'gang-' for Pest Control
}

// Strict 1-to-1 / threshold-accurate sync rules (never falsely unlocks partial trophies
// like Positive Mental Attitude at 15/18 or Top Fun before all 14 vans' Race 1 are done).
export const AUTO_SYNC_RULES: AutoSyncRule[] = [
  { trophyId: 'you-gotta-know', checklistId: 'main-story', target: 91, label: 'Main Story 91/91' },
  { trophyId: 'whip-it-good', checklistId: 'vehicles-scanned', target: 100, label: 'Vehicles Scanned 100+' },
  { trophyId: 'you-wainker', checklistId: 'waink-locations', target: 100, label: 'WAiNK Locations 100/100' },
  { trophyId: 'maximum-withdrawal', checklistId: 'vaults-hit', target: 5, label: 'Bank Vaults 5+' },
  { trophyId: 'the-shootist', checklistId: 'shooting-range', target: 42, label: 'Shooting Range 42/42' },
  { trophyId: 'one-last-thing', checklistId: 'challenges', target: 50, label: 'Challenges 50+' },
  { trophyId: 'cunning-stunts', checklistId: 'stunts', target: 250, label: 'Stunts 250+' },
  { trophyId: 'dont-touch-my-deck', checklistId: 'collectible-cards', target: 3, label: 'Card Sets 3+' },
  { trophyId: 'earn-cash-not-kudos', checklistId: 'unique-races', target: 20, label: 'Unique Races 20+' },
  { trophyId: 'dime-on-the-dollar', checklistId: 'laundered-marked-bills', target: 250000, label: 'Marked Bills $250k' },
];

export interface AutoSyncResult {
  next: TrackerState;
  unlockedNames: string[];
  updatedCounts: number;
}

export function applyChecklistToTrophySync(state: TrackerState): AutoSyncResult {
  const nextTrophies = { ...state.trophies };
  const unlockedNames: string[] = [];
  let updatedCounts = 0;
  const now = new Date().toISOString();

  for (const rule of AUTO_SYNC_RULES) {
    const chk = state.checklist[rule.checklistId];
    const trp = nextTrophies[rule.trophyId];
    const meta = TROPHY_MAP[rule.trophyId];
    if (!chk || !trp || !meta) continue;

    const currentCount = Math.min(rule.target, chk.current);
    if (meta.targetCount && trp.currentCount !== currentCount) {
      updatedCounts += 1;
    }

    if (chk.current >= rule.target && !trp.unlocked) {
      nextTrophies[rule.trophyId] = {
        ...trp,
        status: 'completed',
        unlocked: true,
        currentCount: meta.targetCount ? currentCount : trp.currentCount,
        unlockedAt: trp.unlockedAt ?? now,
      };
      unlockedNames.push(meta.name);
    } else if (meta.targetCount && trp.currentCount !== currentCount) {
      nextTrophies[rule.trophyId] = {
        ...trp,
        status: !trp.unlocked && chk.current > 0 && trp.status === 'not_started' ? 'in_progress' : trp.status,
        currentCount,
      };
    }
  }

  // Sync Drone Race vans -> Top Fun when all 14 van sub-items are checked
  const droneChk = state.checklist['drone-time-trials'];
  const topFunTrp = nextTrophies['top-fun'];
  if (droneChk && topFunTrp) {
    const vanCount = droneChk.subChecked.filter((id) => id.startsWith('tf-')).length;
    if (topFunTrp.currentCount !== vanCount) {
      updatedCounts += 1;
      nextTrophies['top-fun'] = {
        ...topFunTrp,
        currentCount: Math.min(14, vanCount),
        status: vanCount >= 14 ? 'completed' : vanCount > 0 && topFunTrp.status === 'not_started' ? 'in_progress' : topFunTrp.status,
        unlocked: topFunTrp.unlocked || vanCount >= 14,
        unlockedAt: vanCount >= 14 ? topFunTrp.unlockedAt ?? now : topFunTrp.unlockedAt,
      };
      if (vanCount >= 14 && !topFunTrp.unlocked) {
        unlockedNames.push('Top Fun');
      }
    }
  }

  // Sync Gang Ops 9 gangs -> Pest Control when all 9 gang sub-items checked
  const gangChk = state.checklist['gang-operations'];
  const pestTrp = nextTrophies['pest-control'];
  if (gangChk && pestTrp) {
    const gangCount = gangChk.subChecked.filter((id) => id.startsWith('gang-')).length;
    if (pestTrp.currentCount !== gangCount) {
      updatedCounts += 1;
      nextTrophies['pest-control'] = {
        ...pestTrp,
        currentCount: Math.min(9, gangCount),
        status: gangCount >= 9 ? 'completed' : gangCount > 0 && pestTrp.status === 'not_started' ? 'in_progress' : pestTrp.status,
        unlocked: pestTrp.unlocked || gangCount >= 9,
        unlockedAt: gangCount >= 9 ? pestTrp.unlockedAt ?? now : pestTrp.unlockedAt,
      };
      if (gangCount >= 9 && !pestTrp.unlocked) {
        unlockedNames.push('Pest Control');
      }
    }
  }

  // Sync 35/35 complete -> "A Long Road" Gold trophy
  const all35Done = CHECKLIST_ITEMS.every((c) => state.checklist[c.id]?.completed);
  const doneCount = CHECKLIST_ITEMS.filter((c) => state.checklist[c.id]?.completed).length;
  const longRoad = nextTrophies['a-long-road'];
  if (longRoad) {
    if (longRoad.currentCount !== doneCount) {
      updatedCounts += 1;
    }
    if (all35Done && !longRoad.unlocked) {
      nextTrophies['a-long-road'] = {
        ...longRoad,
        status: 'completed',
        unlocked: true,
        currentCount: 35,
        unlockedAt: now,
      };
      unlockedNames.push('A Long Road');
    } else if (longRoad.currentCount !== doneCount) {
      nextTrophies['a-long-road'] = {
        ...longRoad,
        currentCount: doneCount,
        status: !longRoad.unlocked && doneCount > 0 && longRoad.status === 'not_started' ? 'in_progress' : longRoad.status,
      };
    }
  }

  return {
    next: { ...state, trophies: nextTrophies },
    unlockedNames,
    updatedCounts,
  };
}
