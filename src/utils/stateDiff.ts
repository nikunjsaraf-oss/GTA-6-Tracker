/*
 * ============================================================================
 * FILE: src/utils/stateDiff.ts — Diff / CRDT-Style Delta Sync Helper
 * ============================================================================
 * Computes minimal changed slices between two TrackerState snapshots so sync
 * can skip no-op writes and report exact delta byte savings vs full JSON.
 * ============================================================================
 */
import type { TrackerState } from '../types';

export interface StateDiffSummary {
  changedKeys: (keyof TrackerState)[];
  changedPatch: Partial<TrackerState>;
  fullBytes: number;
  deltaBytes: number;
  savingsPercent: number;
}

const SYNC_SLICE_KEYS: (keyof TrackerState)[] = [
  'settings',
  'trophies',
  'checklist',
  'bookmarkedGuideIds',
  'history',
  'journal',
  'droneMatrix',
  'shootingMatrix',
  'wainkCounts',
  'progressHistory',
  'completedRegions',
  'session',
  'customPins',
  'pinOverrides',
  'hiddenPinIds',
  'fastEstimateOverrides',
  'snoozedTaskIds',
  'fastCurrentRegion',
];

function slicesEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a == null || b == null) return a === b;
  if (typeof a !== typeof b) return false;
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Computes a minimal slice-level patch comparing `prev` and `next`. */
export function computeStateDiff(
  prev: TrackerState | null,
  next: TrackerState
): StateDiffSummary {
  const fullJson = JSON.stringify(next);
  const fullBytes = fullJson.length;
  if (!prev) {
    return {
      changedKeys: [...SYNC_SLICE_KEYS],
      changedPatch: next,
      fullBytes,
      deltaBytes: fullBytes,
      savingsPercent: 0,
    };
  }

  const changedKeys: (keyof TrackerState)[] = [];
  const changedPatch: Partial<TrackerState> = {};

  for (const key of SYNC_SLICE_KEYS) {
    if (!slicesEqual(prev[key], next[key])) {
      changedKeys.push(key);
      (changedPatch as Record<string, unknown>)[key] = next[key];
    }
  }

  const deltaBytes = changedKeys.length === 0 ? 0 : JSON.stringify(changedPatch).length;
  const savingsPercent =
    fullBytes > 0 ? Math.max(0, Math.round((1 - deltaBytes / fullBytes) * 100)) : 0;

  return {
    changedKeys,
    changedPatch,
    fullBytes,
    deltaBytes,
    savingsPercent,
  };
}
