/*
 * ============================================================================
 * FILE: src/utils/merge.ts — Conflict-Safe Cloud ↔ Guest State Merge Engine
 * ============================================================================
 * In plain English:
 *   When a user checks items off as a guest and then signs in with Google, we
 *   never want to silently throw away either set of progress. This helper
 *   compares the cloud save and the local guest save, summarizes both clearly,
 *   and offers a safe "Merge (keep highest progress)" operation that unions
 *   unlocked trophies, takes max counters, preserves notes, and deduplicates
 *   custom pins and journal entries.
 * ============================================================================
 */
import { CHECKLIST_ITEMS } from '../data/checklist';
import { TROPHIES } from '../data/trophies';
import type { HistoryEntry, JournalEntry, MapPin, ProgressPoint, TrackerState, TrophyStatus } from '../types';
import { computeAnalytics, PLATINUM_TROPHY_ID } from './progress';
import { applyChecklistToTrophySync } from './sync';

export interface StateSummary {
  storyPercent: number;
  checklistDone: number;
  trophiesUnlocked: number;
  journalCount: number;
  customPinCount: number;
  savedAt: string;
}

export function summarizeState(state: TrackerState): StateSummary {
  const a = computeAnalytics(state);
  return {
    storyPercent: a.story100WeightedPercent,
    checklistDone: a.story100ItemsCompleted,
    trophiesUnlocked: a.trophiesUnlocked,
    journalCount: state.journal.length,
    customPinCount: state.customPins.length,
    savedAt: state.lastSavedAt,
  };
}

const STATUS_RANK: Record<TrophyStatus, number> = {
  not_started: 0,
  in_progress: 1,
  completed: 2,
};

function dedupeStrings(a: string[], b: string[]): string[] {
  return Array.from(new Set([...a, ...b]));
}

function dedupeById<T extends { id: string }>(primary: T[], secondary: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of secondary) map.set(item.id, item);
  for (const item of primary) map.set(item.id, item);
  return Array.from(map.values());
}

/**
 * Returns true if two states have meaningfully different user progress
 * (ignoring timestamps or minor UI prefs).
 */
export function statesHaveProgressDiff(a: TrackerState, b: TrackerState): boolean {
  for (const c of CHECKLIST_ITEMS) {
    const ca = a.checklist[c.id];
    const cb = b.checklist[c.id];
    if (!ca || !cb) continue;
    if (ca.current !== cb.current || ca.completed !== cb.completed) return true;
    if (ca.subChecked.length !== cb.subChecked.length) return true;
    if (ca.note !== cb.note) return true;
  }
  for (const t of TROPHIES) {
    const ta = a.trophies[t.id];
    const tb = b.trophies[t.id];
    if (!ta || !tb) continue;
    if (ta.unlocked !== tb.unlocked || ta.status !== tb.status) return true;
    if ((ta.currentCount ?? 0) !== (tb.currentCount ?? 0)) return true;
    if (ta.note !== tb.note) return true;
  }
  if (a.journal.length !== b.journal.length) return true;
  if (a.customPins.length !== b.customPins.length) return true;
  if (Object.keys(a.droneMatrix).length !== Object.keys(b.droneMatrix).length) return true;
  if (Object.keys(a.shootingMatrix).length !== Object.keys(b.shootingMatrix).length) return true;
  for (const k of Object.keys({ ...a.wainkCounts, ...b.wainkCounts })) {
    if ((a.wainkCounts[k] ?? 0) !== (b.wainkCounts[k] ?? 0)) return true;
  }
  return false;
}

/**
 * Non-destructive union merge: keeps maximum counters, ORs completions/unlocks,
 * unions checklists/pins/journal/history, and runs trophy auto-sync + Platinum check.
 */
export function mergeTrackerStates(cloud: TrackerState, guest: TrackerState): TrackerState {
  const cloudTime = Date.parse(cloud.lastSavedAt) || 0;
  const guestTime = Date.parse(guest.lastSavedAt) || 0;
  const newer = guestTime > cloudTime ? guest : cloud;
  const older = guestTime > cloudTime ? cloud : guest;

  const checklist: TrackerState['checklist'] = {};
  for (const c of CHECKLIST_ITEMS) {
    const ca = cloud.checklist[c.id];
    const ga = guest.checklist[c.id];
    const current = Math.max(ca?.current ?? 0, ga?.current ?? 0);
    const subChecked = dedupeStrings(ca?.subChecked ?? [], ga?.subChecked ?? []);
    const note =
      ca?.note && ga?.note && ca.note !== ga.note
        ? `${ca.note}\n---\n${ga.note}`.slice(0, 2000)
        : (ca?.note || ga?.note || '');
    const customStatus =
      ca?.customStatus && ca.customStatus !== 'default'
        ? ca.customStatus
        : (ga?.customStatus ?? 'default');
    const updatedAt =
      (ca?.updatedAt ?? '') >= (ga?.updatedAt ?? '') ? ca?.updatedAt : ga?.updatedAt;

    checklist[c.id] = {
      current,
      completed: Boolean(ca?.completed || ga?.completed || current >= c.requiredCount),
      subChecked,
      customStatus,
      note,
      updatedAt,
    };
  }

  const trophies: TrackerState['trophies'] = {};
  for (const t of TROPHIES) {
    const ta = cloud.trophies[t.id];
    const tb = guest.trophies[t.id];
    const unlocked = Boolean(ta?.unlocked || tb?.unlocked);
    const bestStatus: TrophyStatus =
      STATUS_RANK[ta?.status ?? 'not_started'] >= STATUS_RANK[tb?.status ?? 'not_started']
        ? (ta?.status ?? 'not_started')
        : (tb?.status ?? 'not_started');
    const subChecked = dedupeStrings(ta?.subChecked ?? [], tb?.subChecked ?? []);
    const currentCount = t.targetCount
      ? Math.max(ta?.currentCount ?? 0, tb?.currentCount ?? 0)
      : undefined;
    const note =
      ta?.note && tb?.note && ta.note !== tb.note
        ? `${ta.note}\n---\n${tb.note}`.slice(0, 2000)
        : (ta?.note || tb?.note || '');
    const unlockedAt =
      ta?.unlockedAt && tb?.unlockedAt
        ? (ta.unlockedAt <= tb.unlockedAt ? ta.unlockedAt : tb.unlockedAt)
        : (ta?.unlockedAt ?? tb?.unlockedAt);

    trophies[t.id] = {
      status: unlocked ? 'completed' : bestStatus,
      unlocked,
      currentCount,
      subChecked,
      unlockedAt,
      note,
      spoilerRevealed: Boolean(ta?.spoilerRevealed || tb?.spoilerRevealed),
    };
  }

  const wainkCounts: Record<string, number> = {};
  for (const k of new Set([...Object.keys(cloud.wainkCounts), ...Object.keys(guest.wainkCounts)])) {
    wainkCounts[k] = Math.max(cloud.wainkCounts[k] ?? 0, guest.wainkCounts[k] ?? 0);
  }

  const droneMatrix: Record<string, boolean> = {};
  for (const k of new Set([...Object.keys(cloud.droneMatrix), ...Object.keys(guest.droneMatrix)])) {
    if (cloud.droneMatrix[k] || guest.droneMatrix[k]) droneMatrix[k] = true;
  }

  const shootingMatrix: Record<string, boolean> = {};
  for (const k of new Set([...Object.keys(cloud.shootingMatrix), ...Object.keys(guest.shootingMatrix)])) {
    if (cloud.shootingMatrix[k] || guest.shootingMatrix[k]) shootingMatrix[k] = true;
  }

  const history: HistoryEntry[] = dedupeById(newer.history, older.history)
    .sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))
    .slice(0, 80);

  const journal: JournalEntry[] = dedupeById(newer.journal, older.journal)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 200);

  const customPins: MapPin[] = dedupeById(newer.customPins, older.customPins).slice(0, 500);

  const progressMap = new Map<string, ProgressPoint>();
  for (const p of [...older.progressHistory, ...newer.progressHistory]) {
    progressMap.set(p.timestamp, p);
  }
  const progressHistory = Array.from(progressMap.values())
    .sort((a, b) => Date.parse(a.timestamp) - Date.parse(b.timestamp))
    .slice(-60);

  const now = new Date().toISOString();
  const base: TrackerState = {
    schemaVersion: Math.max(cloud.schemaVersion, guest.schemaVersion),
    lastSavedAt: now,
    settings: {
      ...newer.settings,
      currentChapter: Math.max(cloud.settings.currentChapter, guest.settings.currentChapter) as TrackerState['settings']['currentChapter'],
      manualSavesCreated: dedupeStrings(
        cloud.settings.manualSavesCreated,
        guest.settings.manualSavesCreated
      ),
    },
    trophies,
    checklist,
    bookmarkedGuideIds: dedupeStrings(cloud.bookmarkedGuideIds, guest.bookmarkedGuideIds),
    history,
    journal,
    droneMatrix,
    shootingMatrix,
    wainkCounts,
    progressHistory,
    completedRegions: dedupeStrings(cloud.completedRegions, guest.completedRegions),
    session: {
      ...newer.session,
      focusChecklistIds: dedupeStrings(
        cloud.session.focusChecklistIds,
        guest.session.focusChecklistIds
      ),
    },
    customPins,
    pinOverrides: { ...older.pinOverrides, ...newer.pinOverrides },
    hiddenPinIds: dedupeStrings(cloud.hiddenPinIds, guest.hiddenPinIds),
    fastEstimateOverrides: {
      ...(older.fastEstimateOverrides ?? {}),
      ...(newer.fastEstimateOverrides ?? {}),
    },
    snoozedTaskIds: dedupeStrings(cloud.snoozedTaskIds ?? [], guest.snoozedTaskIds ?? []),
    fastCurrentRegion: newer.fastCurrentRegion ?? older.fastCurrentRegion ?? 'Leonida Keys',
  };

  const synced = base.settings.autoSyncEnabled ? applyChecklistToTrophySync(base).next : base;
  const allNonPlat = TROPHIES.filter((t) => t.id !== PLATINUM_TROPHY_ID).every(
    (t) => synced.trophies[t.id]?.unlocked
  );
  if (allNonPlat && synced.trophies[PLATINUM_TROPHY_ID]) {
    synced.trophies[PLATINUM_TROPHY_ID] = {
      ...synced.trophies[PLATINUM_TROPHY_ID],
      status: 'completed',
      unlocked: true,
      unlockedAt: synced.trophies[PLATINUM_TROPHY_ID].unlockedAt ?? now,
    };
  }
  return synced;
}
