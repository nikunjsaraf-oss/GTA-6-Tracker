/*
 * ============================================================================
 * FILE: src/lib/firebase.ts — The Bridge to Google Sign-In & Cloud Storage
 * ============================================================================
 * In plain English:
 *   This file connects the app to Google's Firebase service so you can sign in
 *   with your Google account and keep your GTA VI progress synced across your
 *   phone, tablet, and computer in real time.
 *
 *   What it handles:
 *     1. Signing in with Google (tries a popup first, or a redirect on phones).
 *     2. Signing out cleanly.
 *     3. Reading your saved progress from the cloud ("pull").
 *     4. Listening live for updates made on another device ("subscribe").
 *     5. Sending your latest progress to the cloud ("push"), while verifying
 *        the save size fits safely under Firestore's 1 MB document limit.
 *     6. Deleting your cloud save if you choose to wipe it.
 *
 *   Note: The Firebase config values below are public website identifiers (not
 *   passwords). Your actual data is protected by strict owner-only rules in
 *   firestore.rules so only your signed-in Google account can read or edit it.
 * ============================================================================
 */
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import type { TrackerState } from '../types';
import { computeAnalytics } from '../utils/progress';
import { SCHEMA_VERSION, validateBackupJson } from '../utils/storage';

// Public Firebase Web App config (safe in client bundles; protected by strict per-user Firestore rules).
// Can be overridden via VITE_FIREBASE_* env variables if needed.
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

function getFirebase() {
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    authInstance = getAuth(appInstance);
    dbInstance = getFirestore(appInstance);
  }
  return { app: appInstance, auth: authInstance!, db: dbInstance! };
}

export function watchAuthState(cb: (user: User | null) => void): Unsubscribe {
  const { auth } = getFirebase();
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogle(): Promise<User | null> {
  const { auth } = getFirebase();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    // On iOS Safari PWA standalone or popup-blocked browsers, fall back cleanly to redirect sign-in
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function signOutGoogle(): Promise<void> {
  const { auth } = getFirebase();
  await signOut(auth);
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
  const { db } = getFirebase();
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return parseCloudDoc(snap.data() as Record<string, unknown>);
}

export function subscribeCloudState(
  uid: string,
  onUpdate: (payload: CloudSavePayload | null) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const { db } = getFirebase();
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(parseCloudDoc(snap.data() as Record<string, unknown>));
    },
    (err) => onError(err)
  );
}

export async function pushCloudState(uid: string, state: TrackerState): Promise<string> {
  const { db } = getFirebase();
  const analytics = computeAnalytics(state);
  // Strip local milestone snapshots from cloud payload to keep document well under 1 MiB
  const compact: TrackerState = {
    ...state,
    snapshots: [],
  };
  const payloadJson = JSON.stringify(compact);
  const payloadBytes = new TextEncoder().encode(payloadJson).length;
  if (payloadBytes > 790_000) {
    throw new Error('Tracker data exceeds cloud save size limit (800 KB UTF-8).');
  }
  const savedAt = state.lastSavedAt || new Date().toISOString();
  await setDoc(doc(db, 'users', uid), {
    ownerUid: uid,
    payloadJson,
    lastSavedAt: savedAt.slice(0, 40),
    schemaVersion: SCHEMA_VERSION,
    storyPercent: Math.max(0, Math.min(100, analytics.story100WeightedPercent)),
    trophiesUnlocked: Math.max(0, Math.min(55, analytics.trophiesUnlocked)),
    syncedAt: serverTimestamp(),
  });
  return savedAt;
}

export async function deleteCloudState(uid: string): Promise<void> {
  const { db } = getFirebase();
  await deleteDoc(doc(db, 'users', uid));
}
