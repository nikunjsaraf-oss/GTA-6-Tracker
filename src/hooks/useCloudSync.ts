/*
 * ============================================================================
 * FILE: src/hooks/useCloudSync.ts — Automatic Instant Cloud Sync Manager
 * ============================================================================
 * In plain English:
 *   Whenever you are signed in with Google, this background helper keeps your
 *   device and your cloud save matching automatically:
 *     - As soon as you sign in, it loads your cloud save immediately (cloud is
 *       always the single source of truth — no confusing conflict popups).
 *     - Every time you check off a task, unlock a trophy, or write a note, it
 *       sends the update to Firebase right away (and queues rapid clicks in
 *       order so nothing gets dropped or saved out of sequence).
 *     - If you sign out or switch to a different Google account, it clears the
 *       previous person's progress from memory right away so data never leaks
 *       into another account.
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
import { clearSwrCache, writeSwrCache } from '../utils/swrCache';

export type CloudSyncStatus =
  | 'signed_out'
  | 'connecting'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'error';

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
  onNotify,
}: {
  state: TrackerState;
  onApplyCloudState: (incoming: TrackerState) => void;
  onResetSessionState: () => void;
  onNotify: (title: string, detail?: string, tone?: 'info' | 'success' | 'warning') => void;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudHydrated, setCloudHydrated] = useState(false);
  const [status, setStatus] = useState<CloudSyncStatus>('connecting');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const stateRef = useRef(state);
  stateRef.current = state;

  const initialHydratedRef = useRef(false);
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
      if (u && initialHydratedRef.current) {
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

  // Watch Firebase Auth session
  useEffect(() => {
    let unsub: (() => void) | undefined;
    try {
      unsub = watchAuthState((u) => {
        const prevUid = lastUidRef.current;
        const nextUid = u?.uid ?? null;
        if (prevUid !== null && prevUid !== nextUid) {
          // Wipe previous user's in-memory progress and SWR mirror on sign-out or account switch
          clearSwrCache(prevUid);
          onResetSessionState();
        } else if (nextUid === null) {
          // Signed out on boot: clear any stale SWR mirror immediately
          clearSwrCache();
          onResetSessionState();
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
          setCloudHydrated(false);
          setStatus(navigator.onLine ? 'connecting' : 'offline');
        }
      });
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
      setStatus('error');
    }
    return () => unsub?.();
  }, [onResetSessionState]);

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

  // Subscribe to real-time cloud updates when signed in (Cloud is always the source of truth)
  useEffect(() => {
    if (!user) return;
    initialHydratedRef.current = false;

    const unsub = subscribeCloudState(
      user.uid,
      (cloud) => {
        const local = stateRef.current;

        // First snapshot after sign-in: always hydrate from cloud if a cloud save exists
        if (!initialHydratedRef.current) {
          initialHydratedRef.current = true;
          setCloudHydrated(true);
          if (!cloud) {
            void doPush(user, local);
            return;
          }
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
        if (!cloud) return;
        // If this tab has unsynced offline edits, let the pending push win instead of overwriting them.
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

  // Instant cloud sync whenever state changes while signed in & hydrated
  useEffect(() => {
    if (!user || !initialHydratedRef.current) return;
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
      onNotify('Signed out', 'Session cleared. Sign back in with Google to resume cloud sync.', 'info');
    } catch (err) {
      onNotify('Sign-out failed', friendlyAuthError(err), 'warning');
    }
  }, [onNotify, onResetSessionState]);

  const syncNow = useCallback(async () => {
    const u = userRef.current;
    if (!u) return;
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
    isOnline,
    signIn,
    signOut,
    syncNow,
    deleteCloudCopy,
  };
}
