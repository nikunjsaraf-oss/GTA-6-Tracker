/*
 * ============================================================================
 * FILE: src/hooks/useCloudSync.ts — Cloud Sync Manager + Safe Guest Merge
 * ============================================================================
 * In plain English:
 *   - Signed-out guests keep all progress durably in localStorage (no data loss
 *     on reload).
 *   - When signing in with Google:
 *       1. If cloud is empty and guest has progress -> uploads guest progress.
 *       2. If both cloud and guest have different progress -> pauses auto-push
 *          and opens the Merge Conflict prompt (Merge Both / Cloud / Guest).
 *       3. Otherwise -> hydrates directly from cloud.
 *   - When signed in, every edit pushes immediately with serialized queuing.
 *   - On sign-out or account switch, wipes the previous account's SWR mirror
 *     immediately so data never leaks into another account.
 * ============================================================================
 */
import type { User } from 'firebase/auth';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  deleteCloudState,
  pullCloudState,
  pushCloudState,
  signInWithGoogle,
  signOutGoogle,
  subscribeCloudState,
  watchAuthState,
} from '../lib/firebase';
import type { TrackerState } from '../types';
import {
  clearGuestState,
  hasMeaningfulProgress,
  readGuestState,
} from '../utils/guestStorage';
import {
  mergeTrackerStates,
  statesHaveProgressDiff,
  summarizeState,
  type StateSummary,
} from '../utils/merge';
import { clearSwrCache, writeSwrCache } from '../utils/swrCache';
import type { MergeResolution } from '../components/common/MergeConflictModal';

export type CloudSyncStatus =
  | 'signed_out'
  | 'connecting'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'error';

export interface MergeConflict {
  cloud: TrackerState;
  guest: TrackerState;
  cloudSummary: StateSummary;
  guestSummary: StateSummary;
}

function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  if (code === 'auth/popup-closed-by-user') return 'Sign-in window was closed.';
  if (code === 'auth/unauthorized-domain') return 'This domain is not authorized in Firebase Auth.';
  if (code === 'auth/network-request-failed') return 'Network error — check your connection.';
  if (code === 'permission-denied') return 'Firestore permission denied. Check security rules.';
  return (err as Error)?.message || 'Cloud sync error.';
}

export function useCloudSync({
  state,
  onApplyCloudState,
  onResetSessionState,
  onSetGuestMode,
  onNotify,
}: {
  state: TrackerState;
  onApplyCloudState: (incoming: TrackerState) => void;
  onResetSessionState: () => void;
  onSetGuestMode: (enabled: boolean) => void;
  onNotify: (title: string, detail?: string, tone?: 'info' | 'success' | 'warning') => void;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudHydrated, setCloudHydrated] = useState(false);
  const [status, setStatus] = useState<CloudSyncStatus>('connecting');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mergeConflict, setMergeConflict] = useState<MergeConflict | null>(null);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const stateRef = useRef(state);
  stateRef.current = state;

  const initialHydratedRef = useRef(false);
  const pendingMergeRef = useRef(false);
  const lastPushedSavedAtRef = useRef<string | null>(null);
  const lastAppliedCloudSavedAtRef = useRef<string | null>(null);
  const pushInFlightRef = useRef(false);
  const queuedPushStateRef = useRef<TrackerState | null>(null);
  const userRef = useRef<User | null>(null);
  userRef.current = user;
  const lastUidRef = useRef<string | null>(null);
  // Tracks edits made while offline so reconnecting pushes them before accepting an older cloud snapshot.
  const dirtyOfflineRef = useRef(false);

  // Track online/offline transitions
  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      const u = userRef.current;
      if (u && initialHydratedRef.current && !pendingMergeRef.current) {
        setStatus('syncing');
      }
    };
    const onOffline = () => {
      setIsOnline(false);
      if (userRef.current) setStatus('offline');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Watch Firebase Auth session (NEVER wipe guest progress on signed-out boot!)
  useEffect(() => {
    let unsub: (() => void) | undefined;
    try {
      unsub = watchAuthState((u) => {
        const prevUid = lastUidRef.current;
        const nextUid = u?.uid ?? null;
        if (prevUid !== null && prevUid !== nextUid) {
          // Account switch or sign-out: wipe previous user's SWR mirror so data never leaks
          clearSwrCache(prevUid);
          setMergeConflict(null);
          pendingMergeRef.current = false;
          if (nextUid === null) {
            onResetSessionState();
          }
        } else if (nextUid === null) {
          // Signed-out boot: keep durable local guest save intact; only clear stale SWR mirror
          clearSwrCache();
          onSetGuestMode(true);
        }
        lastUidRef.current = nextUid;
        setUser(u);
        setAuthReady(true);
        if (!u) {
          initialHydratedRef.current = false;
          setCloudHydrated(false);
          lastPushedSavedAtRef.current = null;
          lastAppliedCloudSavedAtRef.current = null;
          queuedPushStateRef.current = null;
          dirtyOfflineRef.current = false;
          setErrorMsg(null);
          setStatus('signed_out');
        } else {
          onSetGuestMode(false);
          setCloudHydrated(false);
          setStatus(navigator.onLine ? 'connecting' : 'offline');
        }
      });
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
      setStatus('error');
    }
    return () => unsub?.();
  }, [onResetSessionState, onSetGuestMode]);

  // Instant queued cloud push helper (serializes rapid clicks so nothing is dropped or out-of-order)
  const doPush = useCallback(async (u: User, targetState: TrackerState) => {
    if (!navigator.onLine) {
      setStatus('offline');
      return;
    }
    if (pushInFlightRef.current) {
      queuedPushStateRef.current = targetState;
      return;
    }
    pushInFlightRef.current = true;
    setStatus('syncing');
    setErrorMsg(null);

    let current: TrackerState | null = targetState;
    try {
      while (current) {
        queuedPushStateRef.current = null;
        const savedAt = await pushCloudState(u.uid, current);
        lastPushedSavedAtRef.current = savedAt;
        // Keep the instant-load SWR mirror cache synced with the latest verified cloud write.
        writeSwrCache(u.uid, current);
        current = queuedPushStateRef.current;
      }
      setLastSyncedAt(new Date().toISOString());
      setStatus('synced');
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
      setStatus('error');
    } finally {
      pushInFlightRef.current = false;
    }
  }, []);

  // Subscribe to real-time cloud updates when signed in
  useEffect(() => {
    if (!user) return;
    initialHydratedRef.current = false;

    const unsub = subscribeCloudState(
      user.uid,
      (cloud) => {
        const local = stateRef.current;

        // First snapshot after sign-in: check for local guest progress before overwriting
        if (!initialHydratedRef.current) {
          initialHydratedRef.current = true;
          const guest = readGuestState();
          const guestHasData = guest !== null && hasMeaningfulProgress(guest);

          if (!cloud) {
            setCloudHydrated(true);
            const seed = guestHasData ? guest! : local;
            clearGuestState();
            void doPush(user, seed);
            if (guestHasData) {
              onApplyCloudState(seed);
              onNotify('Guest progress synced', 'Your local progress is now backed up to Google Cloud.', 'success');
            }
            return;
          }

          if (guestHasData && guest && statesHaveProgressDiff(cloud.state, guest)) {
            pendingMergeRef.current = true;
            setCloudHydrated(true);
            setMergeConflict({
              cloud: cloud.state,
              guest,
              cloudSummary: summarizeState(cloud.state),
              guestSummary: summarizeState(guest),
            });
            setStatus('synced');
            return;
          }

          clearGuestState();
          setCloudHydrated(true);
          lastAppliedCloudSavedAtRef.current = cloud.summary.savedAt;
          writeSwrCache(user.uid, cloud.state);
          if (cloud.summary.savedAt !== local.lastSavedAt) {
            onApplyCloudState(cloud.state);
          }
          setLastSyncedAt(new Date().toISOString());
          setStatus('synced');
          return;
        }

        // Subsequent live snapshots from another device
        if (!cloud || pendingMergeRef.current) return;
        if (dirtyOfflineRef.current) return;
        if (
          cloud.summary.savedAt === lastPushedSavedAtRef.current ||
          cloud.summary.savedAt === lastAppliedCloudSavedAtRef.current ||
          cloud.summary.savedAt === local.lastSavedAt
        ) {
          return;
        }
        lastAppliedCloudSavedAtRef.current = cloud.summary.savedAt;
        writeSwrCache(user.uid, cloud.state);
        onApplyCloudState(cloud.state);
        setLastSyncedAt(new Date().toISOString());
        setStatus('synced');
        onNotify(
          'Synced from cloud',
          `${cloud.summary.storyPercent.toFixed(1)}% Story · ${cloud.summary.trophies}/55 Trophies`,
          'info'
        );
      },
      (err) => {
        if (!navigator.onLine) {
          setStatus('offline');
          return;
        }
        setErrorMsg(friendlyAuthError(err));
        setStatus('error');
      }
    );

    return () => unsub();
  }, [user, doPush, onApplyCloudState, onNotify]);

  // Resolve guest vs cloud conflict safely
  const resolveMergeConflict = useCallback(
    async (choice: MergeResolution) => {
      const u = userRef.current;
      const conflict = mergeConflict;
      if (!u || !conflict) return;

      const resolved =
        choice === 'merge'
          ? mergeTrackerStates(conflict.cloud, conflict.guest)
          : choice === 'guest'
            ? { ...conflict.guest, lastSavedAt: new Date().toISOString() }
            : conflict.cloud;

      pendingMergeRef.current = false;
      setMergeConflict(null);
      clearGuestState();
      onApplyCloudState(resolved);

      if (choice === 'cloud') {
        lastAppliedCloudSavedAtRef.current = conflict.cloud.lastSavedAt;
        writeSwrCache(u.uid, conflict.cloud);
        setLastSyncedAt(new Date().toISOString());
        setStatus('synced');
        onNotify('Kept cloud save', 'Loaded your existing Google cloud progress.', 'info');
      } else {
        await doPush(u, resolved);
        onNotify(
          choice === 'merge' ? 'Progress merged' : 'Kept local progress',
          'Synced safely to your Google cloud account.',
          'success'
        );
      }
    },
    [mergeConflict, doPush, onApplyCloudState, onNotify]
  );

  // Instant cloud sync whenever state changes while signed in & hydrated
  useEffect(() => {
    if (!user || !initialHydratedRef.current || pendingMergeRef.current) return;
    if (state.lastSavedAt === lastAppliedCloudSavedAtRef.current) return;
    if (state.lastSavedAt === lastPushedSavedAtRef.current) return;

    if (!isOnline) {
      dirtyOfflineRef.current = true;
      setStatus('offline');
      return;
    }

    dirtyOfflineRef.current = false;
    void doPush(user, stateRef.current);
  }, [state.lastSavedAt, user, isOnline, doPush]);

  const signIn = useCallback(async () => {
    setErrorMsg(null);
    setStatus('connecting');
    try {
      const u = await signInWithGoogle();
      if (u) {
        onNotify('Signed in with Google', u.email ?? u.displayName ?? undefined, 'success');
      }
    } catch (err) {
      const msg = friendlyAuthError(err);
      setErrorMsg(msg);
      setStatus('error');
      onNotify('Google sign-in failed', msg, 'warning');
    }
  }, [onNotify]);

  const signOut = useCallback(async () => {
    try {
      await signOutGoogle();
      onResetSessionState();
      onNotify('Signed out', 'Cloud mirror cleared. Future edits save locally as guest.', 'info');
    } catch (err) {
      onNotify('Sign-out failed', friendlyAuthError(err), 'warning');
    }
  }, [onNotify, onResetSessionState]);

  const syncNow = useCallback(async () => {
    const u = userRef.current;
    if (!u || pendingMergeRef.current) return;
    if (!navigator.onLine) {
      setStatus('offline');
      onNotify('Offline', 'Reconnect to sync with your Google account.', 'warning');
      return;
    }
    setStatus('syncing');
    try {
      const cloud = await pullCloudState(u.uid);
      const local = stateRef.current;
      if (cloud && cloud.summary.savedAt !== local.lastSavedAt) {
        const cloudTime = new Date(cloud.summary.savedAt).getTime();
        const localTime = new Date(local.lastSavedAt).getTime();
        if (cloudTime > localTime + 1500) {
          lastAppliedCloudSavedAtRef.current = cloud.summary.savedAt;
          onApplyCloudState(cloud.state);
          setLastSyncedAt(new Date().toISOString());
          setStatus('synced');
          onNotify('Pulled latest cloud save', undefined, 'success');
          return;
        }
      }
      await doPush(u, local);
      onNotify('Cloud save synced', 'All devices are up to date.', 'success');
    } catch (err) {
      const msg = friendlyAuthError(err);
      setErrorMsg(msg);
      setStatus('error');
      onNotify('Sync failed', msg, 'warning');
    }
  }, [doPush, onApplyCloudState, onNotify]);

  const deleteCloudCopy = useCallback(async () => {
    const u = userRef.current;
    if (!u) return;
    try {
      await deleteCloudState(u.uid);
      lastPushedSavedAtRef.current = null;
      lastAppliedCloudSavedAtRef.current = null;
      onNotify('Cloud save deleted', 'Your cloud save has been removed from Firebase.', 'info');
      setStatus('synced');
    } catch (err) {
      onNotify('Delete failed', friendlyAuthError(err), 'warning');
    }
  }, [onNotify]);

  return {
    user,
    authReady,
    cloudHydrated,
    status,
    lastSyncedAt,
    errorMsg,
    mergeConflict,
    isOnline,
    signIn,
    signOut,
    syncNow,
    resolveMergeConflict,
    deleteCloudCopy,
  };
}
