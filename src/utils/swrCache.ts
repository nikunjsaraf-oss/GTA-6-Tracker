/*
 * ============================================================================
 * FILE: src/utils/swrCache.ts — Instant-Display Cloud Mirror Cache (SWR)
 * ============================================================================
 * In plain English:
 *   When you refresh the website, Google's cloud database takes a moment
 *   (usually 0.5–2 seconds) to send back your latest progress. Without a
 *   cache, the screen flashes "0%" during that moment.
 *
 *   This helper uses the exact "Stale-While-Revalidate" (SWR) pattern used by
 *   Meta, Apple, Google, and Netflix:
 *     1. Keeps a lightweight, read-only mirror of your last verified cloud
 *        save in browser storage (keyed strictly to your Google account ID).
 *     2. On refresh, renders your real last-known progress in under 1 ms.
 *     3. As soon as Firebase returns live cloud data, smoothly updates both
 *        the screen and this mirror cache.
 *     4. On sign-out or account switch, immediately deletes the mirror so no
 *        data can ever appear for another user.
 *
 *   Note: We use localStorage instead of browser cookies because cookies are
 *   capped at ~4 KB and sent on every network request, whereas tracker data is
 *   larger (~30–100 KB) and only needed inside your browser.
 * ============================================================================
 */
import type { TrackerState } from '../types';
import { sanitizeAndMergeState } from './storage';

const LAST_UID_KEY = 'gta6_swr_last_uid_v1';
const CACHE_PREFIX = 'gta6_swr_state_v1:';

/** Read the last verified cloud state for instant Frame-0 rendering (returns null if none). */
export function readSwrCache(): { uid: string; state: TrackerState } | null {
  if (typeof window === 'undefined') return null;
  try {
    const uid = window.localStorage.getItem(LAST_UID_KEY);
    if (!uid) return null;
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const state = sanitizeAndMergeState(parsed);
    return { uid, state };
  } catch {
    return null;
  }
}

/** Update the read-only mirror cache for a specific signed-in Google account UID. */
export function writeSwrCache(uid: string, state: TrackerState): void {
  if (typeof window === 'undefined' || !uid) return;
  try {
    const compact: TrackerState = { ...state, snapshots: [] };
    window.localStorage.setItem(LAST_UID_KEY, uid);
    window.localStorage.setItem(`${CACHE_PREFIX}${uid}`, JSON.stringify(compact));
  } catch {
    // Ignore storage quota or private-mode restrictions safely
  }
}

/** Immediately wipe cached cloud mirror data (called on sign-out or account switch). */
export function clearSwrCache(uid?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    const storedUid = uid ?? window.localStorage.getItem(LAST_UID_KEY);
    if (storedUid) {
      window.localStorage.removeItem(`${CACHE_PREFIX}${storedUid}`);
    }
    window.localStorage.removeItem(LAST_UID_KEY);
  } catch {
    // Ignore storage errors safely
  }
}
