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
  type CloudSavePayload,
} from '../lib/firebase';
import type { TrackerState } from '../types';
import { computeAnalytics } from '../utils/progress';

export type CloudSyncStatus =
  | 'signed_out'
  | 'connecting'
  | 'syncing'
  | 'synced'
  | 'offline'
  | 'conflict'
  | 'error';

export interface SyncConflictInfo {
  cloud: CloudSavePayload;
  localSummary: {
    trophies: number;
    checklist: number;
    journal: number;
    storyPercent: number;
    savedAt: string;
  };
}

function summarizeLocal(state: TrackerState) {
  const a = computeAnalytics(state);
  return {
    trophies: a.trophiesUnlocked,
    checklist: Object.values(state.checklist).filter((c) => c.completed).length,
    journal: state.journal.length,
    storyPercent: a.story100WeightedPercent,
    savedAt: state.lastSavedAt,
  };
}

function isBlankState(state: TrackerState): boolean {
  const s = summarizeLocal(state);
  return s.trophies === 0 && s.checklist === 0 && s.journal === 0 && s.storyPercent === 0 && state.customPins.length === 0;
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
  onNotify,
}: {
  state: TrackerState;
  onApplyCloudState: (incoming: TrackerState) => void;
  onNotify: (title: string, detail?: string, tone?: 'info' | 'success' | 'warning') => void;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<CloudSyncStatus>('signed_out');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [conflict, setConflict] = useState<SyncConflictInfo | null>(null);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const stateRef = useRef(state);
  stateRef.current = state;

  const initialHydratedRef = useRef(false);
  const lastPushedSavedAtRef = useRef<string | null>(null);
  const lastAppliedCloudSavedAtRef = useRef<string | null>(null);
  const pushTimerRef = useRef<number | null>(null);
  const userRef = useRef<User | null>(null);
  userRef.current = user;

  // Track online/offline transitions
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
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
        setUser(u);
        if (!u) {
          initialHydratedRef.current = false;
          lastPushedSavedAtRef.current = null;
          lastAppliedCloudSavedAtRef.current = null;
          setConflict(null);
          setErrorMsg(null);
          setStatus('signed_out');
        } else {
          setStatus(navigator.onLine ? 'connecting' : 'offline');
        }
      });
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
      setStatus('error');
    }
    return () => unsub?.();
  }, []);

  // Safe cloud push helper
  const doPush = useCallback(async (u: User, targetState: TrackerState) => {
    if (!navigator.onLine) {
      setStatus('offline');
      return;
    }
    setStatus('syncing');
    setErrorMsg(null);
    try {
      const savedAt = await pushCloudState(u.uid, targetState);
      lastPushedSavedAtRef.current = savedAt;
      setLastSyncedAt(new Date().toISOString());
      setStatus('synced');
    } catch (err) {
      setErrorMsg(friendlyAuthError(err));
      setStatus('error');
    }
  }, []);

  // Subscribe to real-time updates when signed in
  useEffect(() => {
    if (!user) return;
    initialHydratedRef.current = false;

    const unsub = subscribeCloudState(
      user.uid,
      (cloud) => {
        const local = stateRef.current;

        // First snapshot after sign-in: handle empty cloud, blank local, or divergence safely!
        if (!initialHydratedRef.current) {
          initialHydratedRef.current = true;
          if (!cloud) {
            void doPush(user, local);
            return;
          }
          if (cloud.summary.savedAt === local.lastSavedAt) {
            lastAppliedCloudSavedAtRef.current = cloud.summary.savedAt;
            setLastSyncedAt(new Date().toISOString());
            setStatus('synced');
            return;
          }
          // Fresh device with zero local progress: silently pull cloud progress!
          if (isBlankState(local)) {
            lastAppliedCloudSavedAtRef.current = cloud.summary.savedAt;
            onApplyCloudState(cloud.state);
            setLastSyncedAt(new Date().toISOString());
            setStatus('synced');
            onNotify(
              'Cloud progress synced',
              `Restored ${cloud.summary.storyPercent.toFixed(1)}% Story · ${cloud.summary.trophies}/55 Trophies.`,
              'success'
            );
            return;
          }
          // Cloud is blank, local has real progress: push local automatically!
          if (isBlankState(cloud.state)) {
            void doPush(user, local);
            return;
          }
          // Both have real progress with different timestamps: ask user cleanly (never silently overwrite!)
          const localTime = new Date(local.lastSavedAt).getTime();
          const cloudTime = new Date(cloud.summary.savedAt).getTime();
          if (Math.abs(localTime - cloudTime) <= 2000) {
            lastAppliedCloudSavedAtRef.current = cloud.summary.savedAt;
            setLastSyncedAt(new Date().toISOString());
            setStatus('synced');
            return;
          }
          setConflict({
            cloud,
            localSummary: summarizeLocal(local),
          });
          setStatus('conflict');
          return;
        }

        // Subsequent live snapshots from another device
        if (!cloud) return;
        if (
          cloud.summary.savedAt === lastPushedSavedAtRef.current ||
          cloud.summary.savedAt === lastAppliedCloudSavedAtRef.current ||
          cloud.summary.savedAt === local.lastSavedAt
        ) {
          return;
        }
        lastAppliedCloudSavedAtRef.current = cloud.summary.savedAt;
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

  // Debounced auto-push whenever local state changes while signed in & hydrated
  useEffect(() => {
    if (!user || !initialHydratedRef.current || conflict) return;
    if (state.lastSavedAt === lastAppliedCloudSavedAtRef.current) return;
    if (state.lastSavedAt === lastPushedSavedAtRef.current) return;

    if (!isOnline) {
      setStatus('offline');
      return;
    }

    if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    setStatus('syncing');
    pushTimerRef.current = window.setTimeout(() => {
      void doPush(user, stateRef.current);
    }, 1200);

    return () => {
      if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    };
  }, [state.lastSavedAt, user, isOnline, conflict, doPush]);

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
      onNotify('Signed out', 'Your progress remains saved locally on this device.', 'info');
    } catch (err) {
      onNotify('Sign-out failed', friendlyAuthError(err), 'warning');
    }
  }, [onNotify]);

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
      onNotify('Cloud save synced', 'All devices will update automatically.', 'success');
    } catch (err) {
      const msg = friendlyAuthError(err);
      setErrorMsg(msg);
      setStatus('error');
      onNotify('Sync failed', msg, 'warning');
    }
  }, [doPush, onApplyCloudState, onNotify]);

  const resolveConflict = useCallback(
    async (choice: 'cloud' | 'local') => {
      const u = userRef.current;
      const cur = conflict;
      if (!u || !cur) return;
      setConflict(null);
      if (choice === 'cloud') {
        lastAppliedCloudSavedAtRef.current = cur.cloud.summary.savedAt;
        onApplyCloudState(cur.cloud.state);
        setLastSyncedAt(new Date().toISOString());
        setStatus('synced');
        onNotify('Applied cloud save', 'This device now matches your Google account.', 'success');
      } else {
        await doPush(u, stateRef.current);
        onNotify('Kept this device', 'Cloud save updated with your local progress.', 'success');
      }
    },
    [conflict, doPush, onApplyCloudState, onNotify]
  );

  const deleteCloudCopy = useCallback(async () => {
    const u = userRef.current;
    if (!u) return;
    try {
      await deleteCloudState(u.uid);
      lastPushedSavedAtRef.current = null;
      lastAppliedCloudSavedAtRef.current = null;
      onNotify('Cloud save deleted', 'Local progress on this device was kept.', 'info');
      setStatus('synced');
    } catch (err) {
      onNotify('Delete failed', friendlyAuthError(err), 'warning');
    }
  }, [onNotify]);

  return {
    user,
    status,
    lastSyncedAt,
    errorMsg,
    conflict,
    isOnline,
    signIn,
    signOut,
    syncNow,
    resolveConflict,
    deleteCloudCopy,
  };
}
