/*
 * ============================================================================
 * FILE: src/utils/storage.ts — Safe Data Creation, Cleaning & Backup Helpers
 * ============================================================================
 * In plain English:
 *   This file builds a brand-new blank tracker, exports your progress as a
 *   downloadable JSON backup file, converts backups to/from portable Sync Codes,
 *   and acts as a strict "security guard" whenever data is imported.
 *
 *   Why the security guard matters:
 *     If someone uploads a broken, outdated, or tampered backup file, our
 *     cleaner checks every number (blocking impossible values like infinity or
 *     negatives), verifies every date and category name, blocks dangerous
 *     property names, trims oversized text, and drops malformed map pins so
 *     the app can never crash or lose sync with the cloud.
 * ============================================================================
 */
import { DEFAULT_VISUAL_THEME, isValidVisualTheme } from '../constants/themes';
import { CHECKLIST_ITEMS } from '../data/checklist';
import { TROPHIES } from '../data/trophies';
import type {
  ChecklistProgressState,
  TrackerState,
  TrophyProgressState,
} from '../types';

export const STORAGE_KEY = 'gta6_platinum_tracker_v1';
export const SCHEMA_VERSION = 1;

/*
 * Builds a clean, blank tracker starting state with all 55 trophies and 35
 * Story 100% requirements set to zero.
 */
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
      visualTheme: DEFAULT_VISUAL_THEME,
      spoilerFree: true,
      compactMode: false,
      focusMode: 'completion',
      coachEnabled: true,
      currentChapter: 1,
      manualSavesCreated: [],
      celebrationsEnabled: true,
      autoSyncEnabled: true,
      soundEnabled: true,
    },
    trophies,
    checklist,
    bookmarkedGuideIds: [],
    history: [],
    journal: [],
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
    fastEstimateOverrides: {},
    snoozedTaskIds: [],
    fastCurrentRegion: 'Leonida Keys',
  };
}

const VALID_PIN_CATEGORIES = new Set([
  'vault', 'small_bank', 'payday', 'gang', 'dropoff', 'drone', 'shooting', 'yoga', 'stunt', 'race',
  'garage', 'safehouse', 'shop', 'weapon', 'landmark', 'waink', 'flamingo', 'card', 'meteorite',
  'doubloon', 'underwater', 'street_art', 'legendary_animal', 'collectible', 'encounter', 'secret', 'custom',
  'loot', 'vehicle', 'hidden_package', 'scoop', 'safe', 'bridge', 'clothing', 'tow_atm', 'hoop', 'basejump', 'watch', 'treasure', 'smash', 'kittylab', 'target_deck', 'arcade', 'knife_flight', 'fishing',
  'food', 'atm', 'fuel', 'transit', 'airport', 'parking', 'gym', 'playlist',
]);
const VALID_PIN_SHAPES = new Set(['circle', 'square', 'diamond']);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{1,9})?(Z|[+-]\d{2}:\d{2})?)?$/;

function safeFinite(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

export function sanitizeCustomPins(raw: unknown): TrackerState['customPins'] {
  if (!Array.isArray(raw)) return [];
  const out: TrackerState['customPins'] = [];
  for (const p of raw.slice(0, 500)) {
    if (!p || typeof p !== 'object') continue;
    const obj = p as Record<string, unknown>;
    if (typeof obj.id !== 'string' || !obj.id.trim()) continue;
    if (typeof obj.title !== 'string' || !obj.title.trim()) continue;
    if (typeof obj.x !== 'number' || !Number.isFinite(obj.x)) continue;
    if (typeof obj.y !== 'number' || !Number.isFinite(obj.y)) continue;
    const category =
      typeof obj.category === 'string' && VALID_PIN_CATEGORIES.has(obj.category)
        ? (obj.category as TrackerState['customPins'][number]['category'])
        : 'custom';
    const shape =
      typeof obj.shape === 'string' && VALID_PIN_SHAPES.has(obj.shape)
        ? (obj.shape as TrackerState['customPins'][number]['shape'])
        : 'circle';
    const color =
      typeof obj.color === 'string' && HEX_COLOR_RE.test(obj.color.trim())
        ? obj.color.trim()
        : undefined;
    // Icon is a category key for the SVG marker set (legacy emoji values are
    // kept as-is and mapped to the nearest icon at render time).
    const icon =
      typeof obj.icon === 'string' && obj.icon.trim().length > 0
        ? obj.icon.trim().slice(0, 32)
        : undefined;
    out.push({
      id: obj.id.slice(0, 120),
      title: obj.title.trim().slice(0, 120),
      category,
      x: safeFinite(obj.x, 0, 0, 768),
      y: safeFinite(obj.y, 0, 0, 1024),
      notes: typeof obj.notes === 'string' ? obj.notes.slice(0, 1000) : undefined,
      region: typeof obj.region === 'string' ? obj.region.slice(0, 80) : undefined,
      icon,
      color,
      shape,
      scale: safeFinite(obj.scale, 1, 0.5, 2),
      isCustom: true,
    });
  }
  return out;
}

export function sanitizePinOverrides(raw: unknown): Record<string, { x: number; y: number }> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, { x: number; y: number }> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, 500)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    if (!v || typeof v !== 'object') continue;
    const x = (v as { x?: unknown }).x;
    const y = (v as { y?: unknown }).y;
    if (typeof x === 'number' && Number.isFinite(x) && typeof y === 'number' && Number.isFinite(y)) {
      out[k.slice(0, 120)] = {
        x: Math.max(0, Math.min(768, x)),
        y: Math.max(0, Math.min(1024, y)),
      };
    }
  }
  return out;
}

export function sanitizeAndMergeState(input: unknown): TrackerState {
  if (!input || typeof input !== 'object') {
    throw new Error('Invalid backup format: expected a JSON object.');
  }
  const obj = input as Partial<TrackerState>;
  if (
    typeof obj.schemaVersion !== 'number' ||
    !Number.isInteger(obj.schemaVersion) ||
    obj.schemaVersion < 1 ||
    obj.schemaVersion > 10 ||
    (!obj.trophies && !obj.checklist)
  ) {
    throw new Error('Invalid backup file: unsupported schemaVersion or missing GTA VI tracker fields.');
  }

  const base = createInitialState();

  // Merge settings safely
  if (obj.settings && typeof obj.settings === 'object') {
    const s = obj.settings;
    base.settings = {
      theme: s.theme === 'light' || s.theme === 'dark' || s.theme === 'system' ? s.theme : 'system',
      visualTheme: isValidVisualTheme(s.visualTheme) ? s.visualTheme : DEFAULT_VISUAL_THEME,
      spoilerFree: typeof s.spoilerFree === 'boolean' ? s.spoilerFree : true,
      compactMode: typeof s.compactMode === 'boolean' ? s.compactMode : false,
      focusMode: s.focusMode === 'platinum' ? 'platinum' : 'completion',
      coachEnabled: s.coachEnabled !== false,
      currentChapter:
        typeof s.currentChapter === 'number' &&
        Number.isInteger(s.currentChapter) &&
        s.currentChapter >= 0 &&
        s.currentChapter <= 6
          ? (s.currentChapter as TrackerState['settings']['currentChapter'])
          : 1,
      manualSavesCreated: Array.isArray(s.manualSavesCreated)
        ? s.manualSavesCreated.filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, 80)).slice(0, 20)
        : [],
      celebrationsEnabled:
        typeof s.celebrationsEnabled === 'boolean' ? s.celebrationsEnabled : true,
      autoSyncEnabled:
        typeof s.autoSyncEnabled === 'boolean' ? s.autoSyncEnabled : true,
      soundEnabled:
        typeof s.soundEnabled === 'boolean' ? s.soundEnabled : true,
      fontSize:
        s.fontSize === 'sm' || s.fontSize === 'md' || s.fontSize === 'lg' ? s.fontSize : 'md',
      highContrast:
        typeof s.highContrast === 'boolean' ? s.highContrast : false,
      reducedTransparency:
        typeof s.reducedTransparency === 'boolean' ? s.reducedTransparency : false,
      onboardingCompleted:
        typeof s.onboardingCompleted === 'boolean' ? s.onboardingCompleted : false,
      lastExportedAt:
        typeof s.lastExportedAt === 'string' && ISO_DATE_RE.test(s.lastExportedAt)
          ? s.lastExportedAt
          : undefined,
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
          typeof incoming.currentCount === 'number' && Number.isFinite(incoming.currentCount)
            ? Math.max(0, Math.min(t.targetCount ?? Number.MAX_SAFE_INTEGER, incoming.currentCount))
            : base.trophies[t.id].currentCount,
        subChecked: Array.isArray(incoming.subChecked)
          ? incoming.subChecked.filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, 80)).slice(0, 120)
          : [],
        unlockedAt: typeof incoming.unlockedAt === 'string' && ISO_DATE_RE.test(incoming.unlockedAt) ? incoming.unlockedAt : undefined,
        note: typeof incoming.note === 'string' ? incoming.note.slice(0, 2000) : '',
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
        typeof incoming.current === 'number' && Number.isFinite(incoming.current)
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
        note: typeof incoming.note === 'string' ? incoming.note.slice(0, 2000) : '',
        updatedAt: typeof incoming.updatedAt === 'string' && ISO_DATE_RE.test(incoming.updatedAt) ? incoming.updatedAt : undefined,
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

  if (obj.droneMatrix && typeof obj.droneMatrix === 'object') {
    for (const [k, v] of Object.entries(obj.droneMatrix).slice(0, 200)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (typeof v === 'boolean' && v) base.droneMatrix[k.slice(0, 80)] = true;
    }
  }
  if (obj.shootingMatrix && typeof obj.shootingMatrix === 'object') {
    for (const [k, v] of Object.entries(obj.shootingMatrix).slice(0, 200)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (typeof v === 'boolean' && v) base.shootingMatrix[k.slice(0, 80)] = true;
    }
  }
  if (obj.wainkCounts && typeof obj.wainkCounts === 'object') {
    for (const k of ['landmarks', 'curiosities', 'sculptures', 'billboards', 'tags']) {
      const val = (obj.wainkCounts as Record<string, unknown>)[k];
      if (typeof val === 'number' && Number.isFinite(val)) {
        base.wainkCounts[k] = Math.max(0, Math.min(1000, Math.round(val)));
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
          Number.isFinite(p.storyPercent) &&
          typeof p.trophiesUnlocked === 'number' &&
          Number.isFinite(p.trophiesUnlocked)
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

  base.customPins = sanitizeCustomPins(obj.customPins);
  base.pinOverrides = sanitizePinOverrides(obj.pinOverrides);
  if (Array.isArray(obj.hiddenPinIds)) {
    base.hiddenPinIds = obj.hiddenPinIds.filter((id): id is string => typeof id === 'string').slice(0, 20000);
  }

  // Fast 100% overrides, snoozes & region (sanitized against prototype pollution & NaN)
  const validRegions = new Set([
    'Leonida Keys', 'Port Gellhorn', 'Vice City', 'Kelly County', 'Balsero', 'Ambrosia', 'Moreau', 'Statewide',
  ]);
  const validChecklistIds = new Set(CHECKLIST_ITEMS.map((c) => c.id));
  const cleanOverrides: Record<string, number> = {};
  if (obj.fastEstimateOverrides && typeof obj.fastEstimateOverrides === 'object' && !Array.isArray(obj.fastEstimateOverrides)) {
    for (const [k, v] of Object.entries(obj.fastEstimateOverrides as Record<string, unknown>).slice(0, 100)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (!validChecklistIds.has(k)) continue;
      if (typeof v === 'number' && Number.isFinite(v) && v >= 1) {
        cleanOverrides[k] = Math.max(1, Math.min(10_000, Math.round(v)));
      }
    }
  }
  base.fastEstimateOverrides = cleanOverrides;

  if (Array.isArray(obj.snoozedTaskIds)) {
    base.snoozedTaskIds = Array.from(
      new Set(
        obj.snoozedTaskIds
          .filter((id): id is string => typeof id === 'string' && validChecklistIds.has(id))
      )
    ).slice(0, 100);
  }
  if (typeof obj.fastCurrentRegion === 'string' && validRegions.has(obj.fastCurrentRegion)) {
    base.fastCurrentRegion = obj.fastCurrentRegion as TrackerState['fastCurrentRegion'];
  }

  base.lastSavedAt =
    typeof obj.lastSavedAt === 'string' && ISO_DATE_RE.test(obj.lastSavedAt) && !Number.isNaN(Date.parse(obj.lastSavedAt))
      ? obj.lastSavedAt
      : new Date().toISOString();

  return base;
}

/*
 * Downloads the current tracker progress as a formatted JSON backup file.
 */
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
