/*
 * ============================================================================
 * FILE: src/utils/guestStorage.ts — Durable Local Guest Progress Storage
 * ============================================================================
 * In plain English:
 *   When someone uses the tracker without signing in, every check-off, note,
 *   custom pin, journal entry, and preference is saved safely inside the
 *   browser (localStorage). Reloading or closing the tab never loses progress.
 *   When they later sign in with Google, this guest save is compared against
 *   their cloud save so they can merge both, keep cloud, or keep local.
 * ============================================================================
 */
import type { TrackerState } from '../types';
import { sanitizeAndMergeState } from './storage';

export const GUEST_STORAGE_KEY = 'gta6_guest_state_v1';

/** Read saved guest progress from localStorage (returns null if absent or invalid). */
export function readGuestState(): TrackerState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return sanitizeAndMergeState(parsed);
  } catch {
    return null;
  }
}

/** Persist guest progress locally. Returns an error message on quota/access failure. */
export function writeGuestState(state: TrackerState): string | null {
  if (typeof window === 'undefined') return null;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : 'Unable to save guest progress locally.';
  }
}

/** Remove saved guest progress (used after explicit merge or full reset). */
export function clearGuestState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}

/** True if the user has recorded any real progress, notes, pins, or journal entries. */
export function hasMeaningfulProgress(state: TrackerState): boolean {
  const anyChecklist = Object.values(state.checklist).some(
    (c) => c.current > 0 || c.completed || c.subChecked.length > 0 || c.note.trim().length > 0
  );
  if (anyChecklist) return true;
  const anyTrophy = Object.values(state.trophies).some(
    (t) => t.unlocked || t.status !== 'not_started' || (t.currentCount ?? 0) > 0 || t.note.trim().length > 0
  );
  if (anyTrophy) return true;
  if (state.journal.length > 0 || state.customPins.length > 0) return true;
  if (state.bookmarkedGuideIds.length > 0 || state.completedRegions.length > 0) return true;
  if (Object.values(state.droneMatrix).some(Boolean)) return true;
  if (Object.values(state.shootingMatrix).some(Boolean)) return true;
  if (Object.values(state.wainkCounts).some((v) => v > 0)) return true;
  return false;
}
