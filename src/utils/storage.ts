import { CHECKLIST_ITEMS } from '../data/checklist';
import { TROPHIES } from '../data/trophies';
import type {
  ChecklistProgressState,
  TrackerState,
  TrophyProgressState,
} from '../types';

export const STORAGE_KEY = 'gta6_platinum_tracker_v1';
export const SCHEMA_VERSION = 1;

export function createInitialState(): TrackerState {
  const trophies: Record<string, TrophyProgressState> = {};
  for (const t of TROPHIES) {
    trophies[t.id] = {
      status: 'not_started',
      unlocked: false,
      currentCount: t.targetCount ? 0 : undefined,
      note: '',
      spoilerRevealed: false,
    };
  }

  const checklist: Record<string, ChecklistProgressState> = {};
  for (const c of CHECKLIST_ITEMS) {
    checklist[c.id] = {
      current: 0,
      completed: false,
      subChecked: [],
      customStatus: 'default',
      note: '',
    };
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    lastSavedAt: new Date().toISOString(),
    settings: {
      theme: 'system',
      spoilerFree: true,
      compactMode: false,
      currentChapter: 1,
      manualSavesCreated: [],
      celebrationsEnabled: true,
      autoSyncEnabled: true,
    },
    trophies,
    checklist,
    bookmarkedGuideIds: [],
    history: [],
    journal: [],
    snapshots: [],
    droneMatrix: {},
    shootingMatrix: {},
    wainkCounts: {
      landmarks: 0,
      curiosities: 0,
      sculptures: 0,
      billboards: 0,
      tags: 0,
    },
    progressHistory: [],
    completedRegions: [],
    session: {
      focusChecklistIds: [],
    },
    customPins: [],
    pinOverrides: {},
    hiddenPinIds: [],
  };
}

export function loadTrackerState(): { state: TrackerState; error: string | null } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: createInitialState(), error: null };
    }
    const parsed = JSON.parse(raw);
    const merged = sanitizeAndMergeState(parsed);
    return { state: merged, error: null };
  } catch (err) {
    console.error('Failed to load tracker state:', err);
    return {
      state: createInitialState(),
      error: 'Local storage could not be read. Starting with a fresh session (your browser may restrict storage).',
    };
  }
}

export function saveTrackerState(state: TrackerState): { ok: boolean; error: string | null } {
  try {
    const payload = JSON.stringify(state);
    window.localStorage.setItem(STORAGE_KEY, payload);
    return { ok: true, error: null };
  } catch (err) {
    console.error('Failed to save tracker state:', err);
    return {
      ok: false,
      error: 'Unable to save locally (storage full or blocked). Export a JSON backup immediately.',
    };
  }
}

export function sanitizeAndMergeState(input: unknown): TrackerState {
  if (!input || typeof input !== 'object') {
    throw new Error('Invalid backup format: expected a JSON object.');
  }
  const obj = input as Partial<TrackerState>;
  if (typeof obj.schemaVersion !== 'number' || (!obj.trophies && !obj.checklist)) {
    throw new Error('Invalid backup file: missing GTA VI tracker schema fields.');
  }

  const base = createInitialState();

  // Merge settings safely
  if (obj.settings && typeof obj.settings === 'object') {
    const s = obj.settings;
    base.settings = {
      theme: s.theme === 'light' || s.theme === 'dark' || s.theme === 'system' ? s.theme : 'system',
      spoilerFree: typeof s.spoilerFree === 'boolean' ? s.spoilerFree : true,
      compactMode: typeof s.compactMode === 'boolean' ? s.compactMode : false,
      currentChapter:
        typeof s.currentChapter === 'number' && s.currentChapter >= 0 && s.currentChapter <= 6
          ? (s.currentChapter as TrackerState['settings']['currentChapter'])
          : 1,
      manualSavesCreated: Array.isArray(s.manualSavesCreated)
        ? s.manualSavesCreated.filter((x): x is string => typeof x === 'string')
        : [],
      celebrationsEnabled:
        typeof s.celebrationsEnabled === 'boolean' ? s.celebrationsEnabled : true,
      autoSyncEnabled:
        typeof s.autoSyncEnabled === 'boolean' ? s.autoSyncEnabled : true,
      lastExportedAt: typeof s.lastExportedAt === 'string' ? s.lastExportedAt : undefined,
    };
  }

  // Merge trophies strictly against known trophy IDs
  if (obj.trophies && typeof obj.trophies === 'object') {
    for (const t of TROPHIES) {
      const incoming = obj.trophies[t.id];
      if (!incoming || typeof incoming !== 'object') continue;
      const status =
        incoming.status === 'not_started' ||
        incoming.status === 'in_progress' ||
        incoming.status === 'completed'
          ? incoming.status
          : incoming.unlocked
            ? 'completed'
            : 'not_started';
      base.trophies[t.id] = {
        status,
        unlocked: Boolean(incoming.unlocked),
        currentCount:
          typeof incoming.currentCount === 'number'
            ? Math.max(0, Math.min(t.targetCount ?? Number.MAX_SAFE_INTEGER, incoming.currentCount))
            : base.trophies[t.id].currentCount,
        subChecked: Array.isArray(incoming.subChecked)
          ? incoming.subChecked.filter((x): x is string => typeof x === 'string')
          : [],
        unlockedAt: typeof incoming.unlockedAt === 'string' ? incoming.unlockedAt : undefined,
        note: typeof incoming.note === 'string' ? incoming.note : '',
        spoilerRevealed: Boolean(incoming.spoilerRevealed),
      };
    }
  }

  // Merge checklist strictly against known checklist IDs
  if (obj.checklist && typeof obj.checklist === 'object') {
    for (const c of CHECKLIST_ITEMS) {
      const incoming = obj.checklist[c.id];
      if (!incoming || typeof incoming !== 'object') continue;
      const current =
        typeof incoming.current === 'number'
          ? Math.max(0, Math.min(c.requiredCount, incoming.current))
          : 0;
      base.checklist[c.id] = {
        current,
        completed: Boolean(incoming.completed || current >= c.requiredCount),
        subChecked: Array.isArray(incoming.subChecked)
          ? incoming.subChecked.filter((x): x is string => typeof x === 'string')
          : [],
        customStatus:
          incoming.customStatus === 'pinned' ||
          incoming.customStatus === 'deferred' ||
          incoming.customStatus === 'default'
            ? incoming.customStatus
            : 'default',
        note: typeof incoming.note === 'string' ? incoming.note : '',
        updatedAt: typeof incoming.updatedAt === 'string' ? incoming.updatedAt : undefined,
      };
    }
  }

  base.bookmarkedGuideIds = Array.isArray(obj.bookmarkedGuideIds)
    ? obj.bookmarkedGuideIds.filter((x): x is string => typeof x === 'string')
    : [];

  base.history = Array.isArray(obj.history)
    ? obj.history
        .filter((h) => h && typeof h === 'object' && typeof h.id === 'string' && typeof h.title === 'string')
        .slice(0, 100)
    : [];

  base.journal = Array.isArray(obj.journal)
    ? obj.journal
        .filter((j) => j && typeof j === 'object' && typeof j.id === 'string' && typeof j.title === 'string')
        .slice(0, 200)
    : [];

  base.snapshots = Array.isArray(obj.snapshots)
    ? obj.snapshots
        .filter(
          (sn) =>
            sn &&
            typeof sn === 'object' &&
            typeof sn.id === 'string' &&
            typeof sn.name === 'string' &&
            typeof sn.stateJson === 'string'
        )
        .slice(0, 12)
    : [];

  if (obj.droneMatrix && typeof obj.droneMatrix === 'object') {
    for (const [k, v] of Object.entries(obj.droneMatrix)) {
      if (typeof v === 'boolean' && v) base.droneMatrix[k] = true;
    }
  }
  if (obj.shootingMatrix && typeof obj.shootingMatrix === 'object') {
    for (const [k, v] of Object.entries(obj.shootingMatrix)) {
      if (typeof v === 'boolean' && v) base.shootingMatrix[k] = true;
    }
  }
  if (obj.wainkCounts && typeof obj.wainkCounts === 'object') {
    for (const k of ['landmarks', 'curiosities', 'sculptures', 'billboards', 'tags']) {
      const val = (obj.wainkCounts as Record<string, unknown>)[k];
      if (typeof val === 'number' && !Number.isNaN(val)) {
        base.wainkCounts[k] = Math.max(0, Math.round(val));
      }
    }
  }
  if (Array.isArray(obj.progressHistory)) {
    base.progressHistory = obj.progressHistory
      .filter(
        (p) =>
          p &&
          typeof p === 'object' &&
          typeof p.timestamp === 'string' &&
          typeof p.storyPercent === 'number' &&
          typeof p.trophiesUnlocked === 'number'
      )
      .slice(-60);
  }
  if (Array.isArray(obj.completedRegions)) {
    base.completedRegions = obj.completedRegions.filter((r): r is string => typeof r === 'string');
  }
  if (obj.session && typeof obj.session === 'object') {
    base.session = {
      activeStartedAt: typeof obj.session.activeStartedAt === 'string' ? obj.session.activeStartedAt : undefined,
      startStoryPercent: typeof obj.session.startStoryPercent === 'number' ? obj.session.startStoryPercent : undefined,
      startTrophiesUnlocked: typeof obj.session.startTrophiesUnlocked === 'number' ? obj.session.startTrophiesUnlocked : undefined,
      focusChecklistIds: Array.isArray(obj.session.focusChecklistIds)
        ? obj.session.focusChecklistIds.filter((id): id is string => typeof id === 'string')
        : [],
    };
  }

  if (Array.isArray(obj.customPins)) {
    base.customPins = obj.customPins.filter(
      (p) =>
        p &&
        typeof p === 'object' &&
        typeof p.id === 'string' &&
        typeof p.title === 'string' &&
        typeof p.x === 'number' &&
        typeof p.y === 'number'
    );
  }
  if (obj.pinOverrides && typeof obj.pinOverrides === 'object') {
    for (const [k, v] of Object.entries(obj.pinOverrides)) {
      if (v && typeof v === 'object' && typeof (v as { x?: unknown }).x === 'number' && typeof (v as { y?: unknown }).y === 'number') {
        base.pinOverrides[k] = {
          x: (v as { x: number }).x,
          y: (v as { y: number }).y,
        };
      }
    }
  }
  if (Array.isArray(obj.hiddenPinIds)) {
    base.hiddenPinIds = obj.hiddenPinIds.filter((id): id is string => typeof id === 'string');
  }

  base.lastSavedAt = typeof obj.lastSavedAt === 'string' ? obj.lastSavedAt : new Date().toISOString();

  return base;
}

export function encodeSyncCode(state: TrackerState): string {
  // Strip nested snapshots so the shareable code stays compact
  const lean: TrackerState = { ...state, snapshots: [] };
  const json = JSON.stringify(lean);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `GTA6V1:${btoa(binary)}`;
}

export function decodeSyncCode(code: string): ReturnType<typeof validateBackupJson> {
  const trimmed = code.trim();
  if (!trimmed) {
    return { valid: false, error: 'Sync code is empty.' };
  }
  const payload = trimmed.startsWith('GTA6V1:') ? trimmed.slice(7) : trimmed;
  try {
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const text = new TextDecoder().decode(bytes);
    return validateBackupJson(text);
  } catch {
    return { valid: false, error: 'Invalid sync code format. Paste a code generated by Copy Sync Code.' };
  }
}

export function exportStateAsJson(state: TrackerState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `gta-vi-tracker-backup-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function validateBackupJson(rawText: string): {
  valid: boolean;
  state?: TrackerState;
  summary?: { trophies: number; checklist: number; journal: number; savedAt: string };
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawText);
    const merged = sanitizeAndMergeState(parsed);
    const trophiesDone = Object.entries(merged.trophies).filter(([, v]) => v.unlocked).length;
    const checklistDone = Object.entries(merged.checklist).filter(([, v]) => v.completed).length;
    return {
      valid: true,
      state: merged,
      summary: {
        trophies: trophiesDone,
        checklist: checklistDone,
        journal: merged.journal.length,
        savedAt: merged.lastSavedAt,
      },
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Could not parse JSON backup file.',
    };
  }
}
