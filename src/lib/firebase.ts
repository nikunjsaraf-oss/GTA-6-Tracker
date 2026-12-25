/*
 * ============================================================================
 * FILE: src/lib/firebase.ts — Lazy-Loaded Firebase Auth & Firestore Bridge
 * ============================================================================
 * Dynamically imports firebase/app, firebase/auth, and firebase/firestore so
 * the ~170 kB gzip vendor-firebase SDK NEVER blocks initial paint or guest
 * users. Loads cleanly on idle / auth check / Sign-In tap.
 * ============================================================================
 */
import type { FirebaseApp } from 'firebase/app';
import type { Auth, User } from 'firebase/auth';
import type { Firestore, Unsubscribe } from 'firebase/firestore';
import type { TrackerState } from '../types';
import { computeAnalytics } from '../utils/progress';
import { SCHEMA_VERSION, validateBackupJson } from '../utils/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyA2MY5cmy86eZTrEXWkM7p56y4zoMcTWqM',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'gta6-tracker-ns26.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'gta6-tracker-ns26',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'gta6-tracker-ns26.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '745766173759',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:745766173759:web:e23a4d10fa14c169884c8a',
};

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let sdkPromise: Promise<{
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  authMod: typeof import('firebase/auth');
  fsMod: typeof import('firebase/firestore');
}> | null = null;

async function loadFirebase() {
  if (!sdkPromise) {
    sdkPromise = Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore'),
    ]).then(([appMod, authMod, fsMod]) => {
      if (!appInstance) {
        appInstance =
          appMod.getApps().length > 0 ? appMod.getApps()[0] : appMod.initializeApp(firebaseConfig);
        authInstance = authMod.getAuth(appInstance);
        dbInstance = fsMod.getFirestore(appInstance);
      }
      return {
        app: appInstance!,
        auth: authInstance!,
        db: dbInstance!,
        authMod,
        fsMod,
      };
    });
  }
  return sdkPromise;
}

export function watchAuthState(cb: (user: User | null) => void): Unsubscribe {
  let cancelled = false;
  let innerUnsub: Unsubscribe | null = null;

  void loadFirebase()
    .then(({ auth, authMod }) => {
      if (cancelled) return;
      innerUnsub = authMod.onAuthStateChanged(auth, cb);
    })
    .catch(() => {
      if (!cancelled) cb(null);
    });

  return () => {
    cancelled = true;
    innerUnsub?.();
  };
}

export async function signInWithGoogle(): Promise<User | null> {
  const { auth, authMod } = await loadFirebase();
  const provider = new authMod.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await authMod.signInWithPopup(auth, provider);
    return result.user;
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await authMod.signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function signOutGoogle(): Promise<void> {
  const { auth, authMod } = await loadFirebase();
  await authMod.signOut(auth);
}

export interface CloudSavePayload {
  state: TrackerState;
  summary: {
    trophies: number;
    checklist: number;
    journal: number;
    storyPercent: number;
    savedAt: string;
  };
}

function parseCloudDoc(data: Record<string, unknown> | undefined): CloudSavePayload | null {
  if (!data || typeof data.payloadJson !== 'string') return null;
  const validated = validateBackupJson(data.payloadJson);
  if (!validated.valid || !validated.state || !validated.summary) return null;
  const storyPercent =
    typeof data.storyPercent === 'number'
      ? data.storyPercent
      : computeAnalytics(validated.state).story100WeightedPercent;
  return {
    state: validated.state,
    summary: {
      ...validated.summary,
      storyPercent,
    },
  };
}

export async function pullCloudState(uid: string): Promise<CloudSavePayload | null> {
  const { db, fsMod } = await loadFirebase();
  const snap = await fsMod.getDoc(fsMod.doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return parseCloudDoc(snap.data() as Record<string, unknown>);
}

export function subscribeCloudState(
  uid: string,
  onUpdate: (payload: CloudSavePayload | null) => void,
  onError: (err: Error) => void
): Unsubscribe {
  let cancelled = false;
  let innerUnsub: Unsubscribe | null = null;

  void loadFirebase()
    .then(({ db, fsMod }) => {
      if (cancelled) return;
      innerUnsub = fsMod.onSnapshot(
        fsMod.doc(db, 'users', uid),
        (snap) => {
          if (!snap.exists()) {
            onUpdate(null);
            return;
          }
          onUpdate(parseCloudDoc(snap.data() as Record<string, unknown>));
        },
        (err) => onError(err)
      );
    })
    .catch((err) => {
      if (!cancelled) onError(err instanceof Error ? err : new Error('Firebase load failed'));
    });

  return () => {
    cancelled = true;
    innerUnsub?.();
  };
}

export async function pushCloudState(uid: string, state: TrackerState): Promise<string> {
  const { db, fsMod } = await loadFirebase();
  const analytics = computeAnalytics(state);
  const payloadJson = JSON.stringify(state);
  const payloadBytes = new TextEncoder().encode(payloadJson).length;
  if (payloadBytes > 790_000) {
    throw new Error('Tracker data exceeds cloud save size limit (800 KB UTF-8).');
  }
  const savedAt = state.lastSavedAt || new Date().toISOString();
  await fsMod.setDoc(fsMod.doc(db, 'users', uid), {
    ownerUid: uid,
    payloadJson,
    lastSavedAt: savedAt.slice(0, 40),
    schemaVersion: SCHEMA_VERSION,
    storyPercent: Math.max(0, Math.min(100, analytics.story100WeightedPercent)),
    trophiesUnlocked: Math.max(0, Math.min(55, analytics.trophiesUnlocked)),
    syncedAt: fsMod.serverTimestamp(),
  });
  return savedAt;
}

export async function deleteCloudState(uid: string): Promise<void> {
  const { db, fsMod } = await loadFirebase();
  await fsMod.deleteDoc(fsMod.doc(db, 'users', uid));
}
