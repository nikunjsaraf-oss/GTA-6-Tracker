/*
 * ============================================================================
 * FILE: src/hooks/useTrackerState.ts — The Memory Brain of the Tracker
 * ============================================================================
 * In plain English:
 *   Every time you press a button to increment a counter, mark a mission done,
 *   unlock a trophy, add a map pin, write a journal entry, or change a setting,
 *   this file updates the app's live memory safely.
 *
 *   It also handles smart extras automatically:
 *     - Auto-syncs linked trophies when checklist targets are reached.
 *     - Auto-unlocks the Platinum trophy once all other 54 trophies are earned.
 *     - Records recent activity history and progress chart points.
 *     - Supports "Undo" after resets or backup imports.
 *     - Plays subtle Web Audio HUD sound effects for key actions.
 *     - Wipes any old browser local-save data so cloud stays the single source
 *       of truth.
 * ============================================================================
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_VISUAL_THEME, VISUAL_THEME_MAP } from '../constants/themes';
import { CHECKLIST_ITEMS, CHECKLIST_MAP } from '../data/checklist';
import { DRONE_VANS, WAINK_CATEGORIES } from '../data/companion';
import { TROPHIES, TROPHY_MAP } from '../data/trophies';
import { TROPHY_SUB_CHECKLISTS } from '../data/trophySubChecklists';
import type {
  ChapterId,
  HistoryEntry,
  JournalEntry,
  MapPin,
  RegionTag,
  ThemeMode,
  TrackerState,
  TrophyStatus,
} from '../types';
import { computeAnalytics, computeAnalyticsMemoized, PLATINUM_TROPHY_ID } from '../utils/progress';
import {
  createInitialState,
  sanitizeAndMergeState,
  sanitizeCustomPins,
  sanitizePinOverrides,
  STORAGE_KEY,
} from '../utils/storage';
import {
  clearGuestState,
  readGuestState,
  writeGuestState,
} from '../utils/guestStorage';
import { clearSwrCache, readSwrCache } from '../utils/swrCache';
import { applyChecklistToTrophySync } from '../utils/sync';
import { applyAppleStatusBarStyle } from '../utils/pwa';
import { playSfx, setSfxEnabled } from '../utils/sfx';

export interface ToastNotice {
  id: string;
  title: string;
  detail?: string;
  tone: 'info' | 'success' | 'warning' | 'milestone';
  actionLabel?: string;
  onAction?: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function pushHistory(
  history: HistoryEntry[],
  entry: Omit<HistoryEntry, 'id' | 'timestamp'>
): HistoryEntry[] {
  const next: HistoryEntry = {
    ...entry,
    id: makeId('hist'),
    timestamp: new Date().toISOString(),
  };
  return [next, ...history].slice(0, 80);
}

export function useTrackerState() {
  const initialSwrRef = useRef<{ uid: string; state: TrackerState } | null>(null);
  const initialGuestRef = useRef<TrackerState | null>(null);
  if (initialSwrRef.current === null && initialGuestRef.current === null) {
    // Load SWR mirror (signed-in returning user) or durable guest save on boot so reloads never flash 0%.
    initialSwrRef.current = readSwrCache();
    if (!initialSwrRef.current) {
      initialGuestRef.current = readGuestState();
      if (!initialGuestRef.current && typeof window !== 'undefined') {
        // One-time safe migration from legacy STORAGE_KEY so older saves are never discarded.
        try {
          const legacyRaw = window.localStorage.getItem(STORAGE_KEY);
          if (legacyRaw) {
            const migrated = sanitizeAndMergeState(JSON.parse(legacyRaw));
            initialGuestRef.current = migrated;
            writeGuestState(migrated);
            window.localStorage.removeItem(STORAGE_KEY);
          }
        } catch {
          // Ignore unreadable legacy payload
        }
      }
    }
  }
  const [hasSwrCache, setHasSwrCache] = useState<boolean>(() => initialSwrRef.current !== null);
  const [state, setState] = useState<TrackerState>(
    () => initialSwrRef.current?.state ?? initialGuestRef.current ?? createInitialState()
  );
  const isGuestModeRef = useRef<boolean>(initialSwrRef.current === null);
  const [guestStorageError, setGuestStorageError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [celebration, setCelebration] = useState<{ title: string; subtitle: string } | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const undoBufferRef = useRef<TrackerState | null>(null);

  const notify = useCallback(
    (
      title: string,
      detail?: string,
      tone: ToastNotice['tone'] = 'info',
      action?: { label: string; onClick: () => void }
    ) => {
      const id = makeId('toast');
      setToasts((prev) => [
        ...prev.slice(-2),
        { id, title, detail, tone, actionLabel: action?.label, onAction: action?.onClick },
      ]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, action ? 6500 : 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const triggerCelebration = useCallback(
    (title: string, subtitle: string) => {
      playSfx('platinum');
      setCelebration((prev) => {
        if (!state.settings.celebrationsEnabled) return prev;
        return { title, subtitle };
      });
    },
    [state.settings.celebrationsEnabled]
  );

  const recordProgressPoint = (draft: TrackerState): TrackerState => {
    const a = computeAnalytics(draft);
    const now = new Date().toISOString();
    const last = draft.progressHistory[draft.progressHistory.length - 1];
    if (
      last &&
      last.storyPercent === a.story100WeightedPercent &&
      last.trophiesUnlocked === a.trophiesUnlocked
    ) {
      return draft;
    }
    const nextPoint = {
      timestamp: now,
      storyPercent: a.story100WeightedPercent,
      trophiesUnlocked: a.trophiesUnlocked,
    };
    // Coalesce rapid clicks within the same 2 minutes
    if (last && Date.now() - new Date(last.timestamp).getTime() < 120_000) {
      return { ...draft, progressHistory: [...draft.progressHistory.slice(0, -1), nextPoint] };
    }
    return { ...draft, progressHistory: [...draft.progressHistory, nextPoint].slice(-60) };
  };

  // Sync Cyberpunk SFX mute preference
  useEffect(() => {
    setSfxEnabled(state.settings.soundEnabled !== false);
  }, [state.settings.soundEnabled]);

  // Persist guest edits locally whenever signed out so reloads never lose progress.
  useEffect(() => {
    if (!isGuestModeRef.current) return;
    const err = writeGuestState(state);
    setGuestStorageError(err);
  }, [state]);

  // Apply light/dark mode class, visual theme, accessibility attributes, and browser theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    const visualTheme = state.settings.visualTheme ?? DEFAULT_VISUAL_THEME;
    root.setAttribute('data-theme', visualTheme);
    root.setAttribute('data-font-size', state.settings.fontSize ?? 'md');
    root.setAttribute('data-high-contrast', state.settings.highContrast ? 'true' : 'false');
    root.setAttribute('data-reduced-transparency', state.settings.reducedTransparency ? 'true' : 'false');
    const metaMeta = VISUAL_THEME_MAP[visualTheme] ?? VISUAL_THEME_MAP[DEFAULT_VISUAL_THEME];
    const themeColorEl = document.getElementById('theme-color-meta') as HTMLMetaElement | null;

    const apply = (mode: ThemeMode) => {
      const isDark =
        mode === 'dark' ||
        (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', isDark);
      if (themeColorEl) {
        themeColorEl.content = isDark ? metaMeta.themeColorDark : metaMeta.themeColorLight;
      }
      applyAppleStatusBarStyle(isDark);
    };
    apply(state.settings.theme);

    if (state.settings.theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => apply('system');
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [
    state.settings.theme,
    state.settings.visualTheme,
    state.settings.fontSize,
    state.settings.highContrast,
    state.settings.reducedTransparency,
  ]);

  const analytics = useMemo(() => computeAnalyticsMemoized(state), [state]);

  // Helper to sync Platinum trophy automatically
  const withAutoPlatinum = (draft: TrackerState): { next: TrackerState; platinumJustUnlocked: boolean } => {
    const nonPlat = TROPHIES.filter((t) => t.id !== PLATINUM_TROPHY_ID);
    const allUnlocked = nonPlat.every((t) => draft.trophies[t.id]?.unlocked);
    const currentPlat = draft.trophies[PLATINUM_TROPHY_ID];
    let platinumJustUnlocked = false;
    if (allUnlocked && !currentPlat?.unlocked) {
      platinumJustUnlocked = true;
      draft.trophies[PLATINUM_TROPHY_ID] = {
        ...currentPlat,
        status: 'completed',
        unlocked: true,
        unlockedAt: new Date().toISOString(),
      };
      draft.history = pushHistory(draft.history, {
        type: 'milestone',
        targetId: PLATINUM_TROPHY_ID,
        title: 'Platinum Unlocked — Vice Got a Price!',
        detail: 'All 54 required PS5 trophies unlocked.',
      });
    } else if (!allUnlocked && currentPlat?.unlocked) {
      draft.trophies[PLATINUM_TROPHY_ID] = {
        ...currentPlat,
        status: 'not_started',
        unlocked: false,
        unlockedAt: undefined,
      };
    }
    return { next: draft, platinumJustUnlocked };
  };

  const stashUndo = useCallback((snapshot: TrackerState) => {
    undoBufferRef.current = snapshot;
    setCanUndo(true);
  }, []);

  const undoLastAction = useCallback(() => {
    const prev = undoBufferRef.current;
    if (!prev) return;
    undoBufferRef.current = null;
    setCanUndo(false);
    setState({ ...prev, lastSavedAt: new Date().toISOString() });
    notify('Action undone', 'Previous progress restored.', 'info');
  }, [notify]);

  // ---- Trophy Actions ----
  const setTrophyUnlocked = useCallback(
    (trophyId: string, unlocked: boolean) => {
      if (trophyId === PLATINUM_TROPHY_ID) {
        playSfx('warn');
        notify('Platinum unlocks automatically', 'Unlock all other 54 trophies to earn Vice Got a Price!.', 'warning');
        return;
      }
      const meta = TROPHY_MAP[trophyId];
      if (!meta) return;
      playSfx(unlocked ? 'complete' : 'toggleOff');

      let platPopped = false;
      let prevSnapshot: TrackerState | null = null;
      let wasUnlocked = false;
      setState((prev) => {
        const current = prev.trophies[trophyId];
        wasUnlocked = Boolean(current.unlocked);
        if (!unlocked && wasUnlocked) prevSnapshot = prev;
        const now = new Date().toISOString();
        const nextTrophies = {
          ...prev.trophies,
          [trophyId]: {
            ...current,
            unlocked,
            status: (unlocked ? 'completed' : current.status === 'completed' ? 'not_started' : current.status) as TrophyStatus,
            unlockedAt: unlocked ? now : undefined,
            currentCount: unlocked && meta.targetCount ? meta.targetCount : current.currentCount,
          },
        };
        const nextHistory = pushHistory(prev.history, {
          type: 'trophy',
          targetId: trophyId,
          title: unlocked ? `Unlocked: ${meta.name}` : `Unmarked: ${meta.name}`,
          detail: `${meta.grade.toUpperCase()} trophy`,
        });
        const { next, platinumJustUnlocked } = withAutoPlatinum({
          ...prev,
          lastSavedAt: now,
          trophies: nextTrophies,
          history: nextHistory,
        });
        platPopped = platinumJustUnlocked;
        return recordProgressPoint(next);
      });

      if (platPopped) {
        triggerCelebration('PLATINUM ACHIEVED!', 'Vice Got a Price! — Every single GTA VI PS5 trophy is yours.');
      } else if (unlocked) {
        notify('Trophy Unlocked', meta.name, 'success');
      } else if (prevSnapshot) {
        stashUndo(prevSnapshot);
        notify('Trophy unmarked', meta.name, 'info', { label: 'Undo', onClick: undoLastAction });
      }
    },
    [notify, triggerCelebration, stashUndo, undoLastAction]
  );

  const setTrophyStatus = useCallback(
    (trophyId: string, status: TrophyStatus) => {
      if (trophyId === PLATINUM_TROPHY_ID) return;
      const meta = TROPHY_MAP[trophyId];
      if (!meta) return;

      let platPopped = false;
      let prevSnapshot: TrackerState | null = null;
      setState((prev) => {
        const current = prev.trophies[trophyId];
        if (current.unlocked && status !== 'completed') prevSnapshot = prev;
        const now = new Date().toISOString();
        const unlocked = status === 'completed';
        const nextTrophies = {
          ...prev.trophies,
          [trophyId]: {
            ...current,
            status,
            unlocked,
            unlockedAt: unlocked ? current.unlockedAt ?? now : undefined,
            currentCount: unlocked && meta.targetCount ? meta.targetCount : current.currentCount,
          },
        };
        const nextHistory = pushHistory(prev.history, {
          type: 'trophy',
          targetId: trophyId,
          title: `${meta.name} → ${status.replace('_', ' ')}`,
          detail: `${meta.grade.toUpperCase()} status updated`,
        });
        const { next, platinumJustUnlocked } = withAutoPlatinum({
          ...prev,
          lastSavedAt: now,
          trophies: nextTrophies,
          history: nextHistory,
        });
        platPopped = platinumJustUnlocked;
        return recordProgressPoint(next);
      });
      if (platPopped) {
        triggerCelebration('PLATINUM ACHIEVED!', 'Vice Got a Price! — You are officially a Leonida Legend.');
      } else if (prevSnapshot) {
        stashUndo(prevSnapshot);
        notify('Trophy status changed', meta.name, 'info', { label: 'Undo', onClick: undoLastAction });
      }
    },
    [triggerCelebration, stashUndo, undoLastAction, notify]
  );

  const toggleTrophySubItem = useCallback(
    (trophyId: string, subId: string) => {
      const subList = TROPHY_SUB_CHECKLISTS[trophyId] ?? [];
      const meta = TROPHY_MAP[trophyId];
      if (!meta) return;

      let platPopped = false;
      let autoUnlocked = false;
      setState((prev) => {
        const cur = prev.trophies[trophyId];
        const existing = cur.subChecked ?? [];
        const subChecked = existing.includes(subId)
          ? existing.filter((id) => id !== subId)
          : [...existing, subId];
        const allSubDone = subList.length > 0 && subChecked.length >= subList.length;
        const shouldUnlock = prev.settings.autoSyncEnabled && allSubDone && !cur.unlocked;
        autoUnlocked = shouldUnlock;
        const now = new Date().toISOString();

        const nextTrophies = {
          ...prev.trophies,
          [trophyId]: {
            ...cur,
            subChecked,
            currentCount: meta.targetCount ? Math.min(meta.targetCount, subChecked.length) : cur.currentCount,
            status: shouldUnlock
              ? 'completed'
              : !cur.unlocked && subChecked.length > 0 && cur.status === 'not_started'
                ? 'in_progress'
                : cur.status,
            unlocked: shouldUnlock ? true : cur.unlocked,
            unlockedAt: shouldUnlock ? now : cur.unlockedAt,
          },
        };

        const nextHistory = shouldUnlock
          ? pushHistory(prev.history, {
              type: 'trophy',
              targetId: trophyId,
              title: `Auto-Unlocked: ${meta.name}`,
              detail: `Completed all ${subList.length} checklist entries`,
            })
          : prev.history;

        const { next, platinumJustUnlocked } = withAutoPlatinum({
          ...prev,
          lastSavedAt: now,
          trophies: nextTrophies,
          history: nextHistory,
        });
        platPopped = platinumJustUnlocked;
        return next;
      });

      if (platPopped) {
        triggerCelebration('PLATINUM ACHIEVED!', 'Vice Got a Price! — Every single GTA VI PS5 trophy is yours.');
      } else if (autoUnlocked) {
        notify('Trophy Auto-Unlocked', meta.name, 'success');
      }
    },
    [notify, triggerCelebration]
  );

  const setTrophyNote = useCallback((trophyId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      lastSavedAt: new Date().toISOString(),
      trophies: {
        ...prev.trophies,
        [trophyId]: { ...prev.trophies[trophyId], note },
      },
    }));
  }, []);

  const toggleTrophySpoiler = useCallback((trophyId: string) => {
    setState((prev) => ({
      ...prev,
      lastSavedAt: new Date().toISOString(),
      trophies: {
        ...prev.trophies,
        [trophyId]: {
          ...prev.trophies[trophyId],
          spoilerRevealed: !prev.trophies[trophyId].spoilerRevealed,
        },
      },
    }));
  }, []);

  // ---- Checklist Actions ----
  const setChecklistValue = useCallback(
    (itemId: string, nextValue: number) => {
      const meta = CHECKLIST_MAP[itemId];
      if (!meta) return;
      const clamped = Math.max(0, Math.min(meta.requiredCount, Math.round(nextValue)));
      const nowComplete = clamped >= meta.requiredCount;

      let becameComplete = false;
      let becameIncomplete = false;
      let prevSnapshot: TrackerState | null = null;
      let hit100 = false;
      let syncedNames: string[] = [];
      let platPopped = false;

      setState((prev) => {
        const current = prev.checklist[itemId];
        const wasComplete = current.completed;
        becameComplete = nowComplete && !wasComplete;
        becameIncomplete = !nowComplete && wasComplete;
        if (becameIncomplete || becameComplete) prevSnapshot = prev;
        playSfx(becameComplete ? 'complete' : clamped === 0 && wasComplete ? 'toggleOff' : 'increment');
        const now = new Date().toISOString();

        const nextChecklist = {
          ...prev.checklist,
          [itemId]: {
            ...current,
            current: clamped,
            completed: nowComplete,
            updatedAt: now,
          },
        };

        let nextHistory =
          becameComplete || becameIncomplete
            ? pushHistory(prev.history, {
                type: 'checklist',
                targetId: itemId,
                title: becameComplete ? `Completed: ${meta.name}` : `Reopened: ${meta.name}`,
                detail: `${meta.isCurrency ? '$' : ''}${clamped.toLocaleString()} / ${meta.isCurrency ? '$' : ''}${meta.requiredCount.toLocaleString()}`,
              })
            : prev.history;

        let nextState: TrackerState = {
          ...prev,
          lastSavedAt: now,
          checklist: nextChecklist,
          history: nextHistory,
        };

        if (prev.settings.autoSyncEnabled) {
          const synced = applyChecklistToTrophySync(nextState);
          nextState = synced.next;
          syncedNames = synced.unlockedNames;
          for (const nm of synced.unlockedNames) {
            nextHistory = pushHistory(nextState.history, {
              type: 'trophy',
              title: `Auto-Unlocked: ${nm}`,
              detail: `Synced from ${meta.name}`,
            });
            nextState.history = nextHistory;
          }
          const platRes = withAutoPlatinum(nextState);
          nextState = platRes.next;
          platPopped = platRes.platinumJustUnlocked;
        }

        if (becameComplete) {
          const allDone = CHECKLIST_ITEMS.every((c) => nextChecklist[c.id]?.completed);
          if (allDone) {
            hit100 = true;
            nextState.history = pushHistory(nextState.history, {
              type: 'milestone',
              targetId: 'a-long-road',
              title: '100% Story Completion Reached!',
              detail: 'All 35 official checklist requirements completed.',
            });
          }
        }
        return recordProgressPoint(nextState);
      });

      if (platPopped) {
        triggerCelebration('PLATINUM ACHIEVED!', 'Vice Got a Price! — Every single GTA VI PS5 trophy is yours.');
      } else if (hit100) {
        triggerCelebration('100% STORY COMPLETION!', 'Every single one of the 35 official checklist objectives is complete. Go claim "A Long Road"!');
      } else if (syncedNames.length > 0) {
        notify(`Auto-synced ${syncedNames.length} trophy`, syncedNames.join(', '), 'milestone');
      } else if (becameComplete) {
        if (prevSnapshot) stashUndo(prevSnapshot);
        notify('Requirement Complete', meta.name, 'success', prevSnapshot ? { label: 'Undo', onClick: undoLastAction } : undefined);
      } else if (becameIncomplete && prevSnapshot) {
        stashUndo(prevSnapshot);
        notify('Unchecked', meta.name, 'info', { label: 'Undo', onClick: undoLastAction });
      }
    },
    [notify, triggerCelebration, stashUndo, undoLastAction]
  );

  const toggleChecklistComplete = useCallback(
    (itemId: string) => {
      const meta = CHECKLIST_MAP[itemId];
      if (!meta) return;
      const current = state.checklist[itemId];
      if (current.completed) {
        setChecklistValue(itemId, 0);
      } else {
        setChecklistValue(itemId, meta.requiredCount);
      }
    },
    [state.checklist, setChecklistValue]
  );

  const toggleChecklistSubItem = useCallback(
    (itemId: string, subId: string) => {
      let syncedNames: string[] = [];
      let platPopped = false;
      setState((prev) => {
        const cur = prev.checklist[itemId];
        const meta = CHECKLIST_MAP[itemId];
        const exists = cur.subChecked.includes(subId);
        const subChecked = exists
          ? cur.subChecked.filter((id) => id !== subId)
          : [...cur.subChecked, subId];

        // Two-way sync: checking sub-items bumps numerical count automatically when sub-item count exceeds it
        let nextCurrent = cur.current;
        if (
          meta &&
          (itemId === 'vaults-hit' ||
            itemId === 'bank-jobs' ||
            itemId === 'collectible-cards' ||
            itemId === 'unique-playlists' ||
            itemId === 'video-games')
        ) {
          nextCurrent = Math.max(cur.current, Math.min(meta.requiredCount, subChecked.length));
        }

        const nowComplete = meta ? nextCurrent >= meta.requiredCount : cur.completed;
        let nextState: TrackerState = {
          ...prev,
          lastSavedAt: new Date().toISOString(),
          checklist: {
            ...prev.checklist,
            [itemId]: {
              ...cur,
              current: nextCurrent,
              completed: nowComplete,
              subChecked,
              updatedAt: new Date().toISOString(),
            },
          },
        };
        if (prev.settings.autoSyncEnabled) {
          const synced = applyChecklistToTrophySync(nextState);
          nextState = synced.next;
          syncedNames = synced.unlockedNames;
          const platRes = withAutoPlatinum(nextState);
          nextState = platRes.next;
          platPopped = platRes.platinumJustUnlocked;
        }
        return recordProgressPoint(nextState);
      });
      if (platPopped) {
        triggerCelebration('PLATINUM ACHIEVED!', 'Vice Got a Price! — You are officially a Leonida Legend.');
      } else if (syncedNames.length > 0) {
        notify('Trophy Auto-Unlocked', syncedNames.join(', '), 'milestone');
      }
    },
    [notify, triggerCelebration]
  );

  const toggleDroneCell = useCallback(
    (vanId: string, raceNum: 1 | 2 | 3) => {
      let syncedNames: string[] = [];
      let platPopped = false;
      setState((prev) => {
        const key = `${vanId}-${raceNum}`;
        const nextMatrix = { ...prev.droneMatrix };
        if (nextMatrix[key]) delete nextMatrix[key];
        else nextMatrix[key] = true;

        const totalDone = Object.values(nextMatrix).filter(Boolean).length;
        const race1Done = DRONE_VANS.filter((v) => nextMatrix[`${v.id}-1`]).length;
        const now = new Date().toISOString();
        const curChk = prev.checklist['drone-time-trials'];
        let nextState: TrackerState = {
          ...prev,
          lastSavedAt: now,
          droneMatrix: nextMatrix,
          checklist: {
            ...prev.checklist,
            'drone-time-trials': {
              ...curChk,
              current: Math.min(42, totalDone),
              completed: totalDone >= 42,
              updatedAt: now,
            },
          },
        };

        if (prev.settings.autoSyncEnabled) {
          const topFun = nextState.trophies['top-fun'];
          if (topFun) {
            const unlockTopFun = race1Done >= 14 && !topFun.unlocked;
            nextState.trophies = {
              ...nextState.trophies,
              'top-fun': {
                ...topFun,
                currentCount: race1Done,
                unlocked: topFun.unlocked || race1Done >= 14,
                status: race1Done >= 14 ? 'completed' : race1Done > 0 && topFun.status === 'not_started' ? 'in_progress' : topFun.status,
                unlockedAt: unlockTopFun ? now : topFun.unlockedAt,
              },
            };
            if (unlockTopFun) syncedNames.push('Top Fun');
          }
          const synced = applyChecklistToTrophySync(nextState);
          nextState = synced.next;
          syncedNames = [...syncedNames, ...synced.unlockedNames];
          const platRes = withAutoPlatinum(nextState);
          nextState = platRes.next;
          platPopped = platRes.platinumJustUnlocked;
        }
        return recordProgressPoint(nextState);
      });
      if (platPopped) triggerCelebration('PLATINUM ACHIEVED!', 'Vice Got a Price! — Every trophy is yours.');
      else if (syncedNames.length > 0) notify('Trophy Auto-Unlocked', syncedNames.join(', '), 'milestone');
    },
    [notify, triggerCelebration]
  );

  const toggleShootingCell = useCallback(
    (courseId: string, tier: number) => {
      let syncedNames: string[] = [];
      let platPopped = false;
      setState((prev) => {
        const key = `${courseId}-${tier}`;
        const nextMatrix = { ...prev.shootingMatrix };
        if (nextMatrix[key]) delete nextMatrix[key];
        else nextMatrix[key] = true;

        const totalDone = Object.values(nextMatrix).filter(Boolean).length;
        const now = new Date().toISOString();
        const curChk = prev.checklist['shooting-range'];
        let nextState: TrackerState = {
          ...prev,
          lastSavedAt: now,
          shootingMatrix: nextMatrix,
          checklist: {
            ...prev.checklist,
            'shooting-range': {
              ...curChk,
              current: Math.min(42, totalDone),
              completed: totalDone >= 42,
              updatedAt: now,
            },
          },
        };
        if (prev.settings.autoSyncEnabled) {
          const synced = applyChecklistToTrophySync(nextState);
          nextState = synced.next;
          syncedNames = synced.unlockedNames;
          const platRes = withAutoPlatinum(nextState);
          nextState = platRes.next;
          platPopped = platRes.platinumJustUnlocked;
        }
        return recordProgressPoint(nextState);
      });
      if (platPopped) triggerCelebration('PLATINUM ACHIEVED!', 'Vice Got a Price! — Every trophy is yours.');
      else if (syncedNames.length > 0) notify('Trophy Auto-Unlocked', syncedNames.join(', '), 'milestone');
    },
    [notify, triggerCelebration]
  );

  const setWainkCategory = useCallback(
    (catId: string, val: number) => {
      let syncedNames: string[] = [];
      let platPopped = false;
      setState((prev) => {
        const nextCounts = { ...prev.wainkCounts, [catId]: val };
        const sum = WAINK_CATEGORIES.reduce((s, c) => s + (nextCounts[c.id] ?? 0), 0);
        const now = new Date().toISOString();
        const curChk = prev.checklist['waink-locations'];
        let nextState: TrackerState = {
          ...prev,
          lastSavedAt: now,
          wainkCounts: nextCounts,
          checklist: {
            ...prev.checklist,
            'waink-locations': {
              ...curChk,
              current: Math.min(100, sum),
              completed: sum >= 100,
              updatedAt: now,
            },
          },
        };
        if (prev.settings.autoSyncEnabled) {
          const synced = applyChecklistToTrophySync(nextState);
          nextState = synced.next;
          syncedNames = synced.unlockedNames;
          const platRes = withAutoPlatinum(nextState);
          nextState = platRes.next;
          platPopped = platRes.platinumJustUnlocked;
        }
        return recordProgressPoint(nextState);
      });
      if (platPopped) triggerCelebration('PLATINUM ACHIEVED!', 'Vice Got a Price! — Every trophy is yours.');
      else if (syncedNames.length > 0) notify('Trophy Auto-Unlocked', syncedNames.join(', '), 'milestone');
    },
    [notify, triggerCelebration]
  );

  const toggleCompletedRegion = useCallback((regionId: string) => {
    setState((prev) => {
      const exists = prev.completedRegions.includes(regionId);
      const completedRegions = exists
        ? prev.completedRegions.filter((r) => r !== regionId)
        : [...prev.completedRegions, regionId];
      return { ...prev, lastSavedAt: new Date().toISOString(), completedRegions };
    });
  }, []);

  // ---- Interactive Map Pin Actions ----
  const addCustomPin = useCallback(
    (pin: Omit<MapPin, 'id' | 'isCustom'>) => {
      const created: MapPin = {
        ...pin,
        id: makeId('pin'),
        isCustom: true,
        isApprox: false,
      };
      setState((prev) => ({
        ...prev,
        lastSavedAt: new Date().toISOString(),
        customPins: [...prev.customPins, created],
      }));
      notify('Pin placed', created.title, 'success');
    },
    [notify]
  );

  const deleteCustomPin = useCallback(
    (pinId: string) => {
      let removedTitle: string | undefined;
      setState((prev) => {
        const target = prev.customPins.find((p) => p.id === pinId);
        if (!target) return prev;
        removedTitle = target.title;
        stashUndo(prev);
        const nextOverrides = { ...prev.pinOverrides };
        delete nextOverrides[pinId];
        return {
          ...prev,
          lastSavedAt: new Date().toISOString(),
          customPins: prev.customPins.filter((p) => p.id !== pinId),
          pinOverrides: nextOverrides,
        };
      });
      notify('Pin removed', removedTitle, 'info', {
        label: 'Undo',
        onClick: undoLastAction,
      });
    },
    [notify, stashUndo, undoLastAction]
  );

  const clearAllCustomPins = useCallback(() => {
    setState((prev) => {
      if (prev.customPins.length === 0) return prev;
      stashUndo(prev);
      const customIds = new Set(prev.customPins.map((p) => p.id));
      const nextOverrides = { ...prev.pinOverrides };
      for (const id of customIds) delete nextOverrides[id];
      return {
        ...prev,
        lastSavedAt: new Date().toISOString(),
        customPins: [],
        pinOverrides: nextOverrides,
        hiddenPinIds: prev.hiddenPinIds.filter((id) => !customIds.has(id)),
      };
    });
    notify('Custom pins cleared', 'Click Undo to restore.', 'warning', {
      label: 'Undo',
      onClick: undoLastAction,
    });
  }, [notify, stashUndo, undoLastAction]);

  const movePin = useCallback((pinId: string, x: number, y: number) => {
    const rx = Math.round(x * 10) / 10;
    const ry = Math.round(y * 10) / 10;
    setState((prev) => {
      const isCustom = prev.customPins.some((p) => p.id === pinId);
      if (isCustom) {
        return {
          ...prev,
          lastSavedAt: new Date().toISOString(),
          customPins: prev.customPins.map((p) =>
            p.id === pinId ? { ...p, x: rx, y: ry } : p
          ),
        };
      }
      return {
        ...prev,
        lastSavedAt: new Date().toISOString(),
        pinOverrides: { ...prev.pinOverrides, [pinId]: { x: rx, y: ry } },
      };
    });
  }, []);

  const resetPinPositions = useCallback(() => {
    setState((prev) => ({
      ...prev,
      lastSavedAt: new Date().toISOString(),
      pinOverrides: {},
    }));
    notify('Pin positions reset', 'Built-in pins returned to default locations.', 'info');
  }, [notify]);

  const toggleCustomPinDone = useCallback((pinId: string) => {
    setState((prev) => {
      const exists = prev.hiddenPinIds.includes(pinId);
      const hiddenPinIds = exists
        ? prev.hiddenPinIds.filter((id) => id !== pinId)
        : [...prev.hiddenPinIds, pinId];
      return { ...prev, lastSavedAt: new Date().toISOString(), hiddenPinIds };
    });
  }, []);

  /** Rewrite stored pin ids through a migration alias map (map rebuild). */
  const migratePinIds = useCallback((aliases: Record<string, string>) => {
    setState((prev) => {
      const mapId = (id: string) => aliases[id] ?? id;
      const hiddenPinIds = [...new Set(prev.hiddenPinIds.map(mapId))];
      const pinOverrides: Record<string, { x: number; y: number }> = {};
      for (const [id, pos] of Object.entries(prev.pinOverrides)) pinOverrides[mapId(id)] = pos;
      const changed =
        hiddenPinIds.length !== prev.hiddenPinIds.length ||
        hiddenPinIds.some((id, i) => id !== prev.hiddenPinIds[i]) ||
        Object.keys(pinOverrides).some((id) => !(id in prev.pinOverrides));
      if (!changed) return prev;
      return { ...prev, lastSavedAt: new Date().toISOString(), hiddenPinIds, pinOverrides };
    });
  }, []);

  const importPins = useCallback(
    (pins: MapPin[], overrides: Record<string, { x: number; y: number }>) => {
      const safePins = sanitizeCustomPins(pins);
      const safeOverrides = sanitizePinOverrides(overrides);
      setState((prev) => ({
        ...prev,
        lastSavedAt: new Date().toISOString(),
        customPins: safePins,
        pinOverrides: { ...prev.pinOverrides, ...safeOverrides },
      }));
      notify('Map pins imported', `Loaded ${safePins.length} validated custom pin(s).`, 'success');
    },
    [notify]
  );

  const startSession = useCallback(() => {
    setState((prev) => {
      const a = computeAnalytics(prev);
      return {
        ...prev,
        lastSavedAt: new Date().toISOString(),
        session: {
          ...prev.session,
          activeStartedAt: new Date().toISOString(),
          startStoryPercent: a.story100WeightedPercent,
          startTrophiesUnlocked: a.trophiesUnlocked,
        },
      };
    });
    notify('Session started', 'Timer is live — end anytime to auto-log to Journal.', 'success');
  }, [notify]);

  const endSession = useCallback(() => {
    setState((prev) => {
      if (!prev.session.activeStartedAt) return prev;
      const a = computeAnalytics(prev);
      const mins = Math.max(
        1,
        Math.round((Date.now() - new Date(prev.session.activeStartedAt).getTime()) / 60000)
      );
      const pctDelta = Math.round((a.story100WeightedPercent - (prev.session.startStoryPercent ?? a.story100WeightedPercent)) * 10) / 10;
      const trpDelta = a.trophiesUnlocked - (prev.session.startTrophiesUnlocked ?? a.trophiesUnlocked);
      const now = new Date().toISOString();
      const entry: JournalEntry = {
        id: makeId('jrnl'),
        createdAt: now,
        chapter: prev.settings.currentChapter,
        title: `Session (${mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`}) — ${pctDelta >= 0 ? `+${pctDelta}` : pctDelta}% Story`,
        body: `Progress: ${prev.session.startStoryPercent?.toFixed(1) ?? a.story100WeightedPercent.toFixed(1)}% → ${a.story100WeightedPercent.toFixed(1)}%\nTrophies: ${trpDelta >= 0 ? `+${trpDelta}` : trpDelta} (${a.trophiesUnlocked}/55 total)`,
        tags: ['session'],
      };
      return recordProgressPoint({
        ...prev,
        lastSavedAt: now,
        journal: [entry, ...prev.journal],
        history: pushHistory(prev.history, {
          type: 'journal',
          targetId: entry.id,
          title: entry.title,
          detail: 'Auto-logged from Session Timer',
        }),
        session: {
          ...prev.session,
          activeStartedAt: undefined,
          startStoryPercent: undefined,
          startTrophiesUnlocked: undefined,
        },
      });
    });
    notify('Session logged', 'Saved summary to Journal & History.', 'success');
  }, [notify]);

  const toggleFocusItem = useCallback(
    (checklistId: string) => {
      setState((prev) => {
        const exists = prev.session.focusChecklistIds.includes(checklistId);
        const focusChecklistIds = exists
          ? prev.session.focusChecklistIds.filter((id) => id !== checklistId)
          : [...prev.session.focusChecklistIds, checklistId];
        return {
          ...prev,
          lastSavedAt: new Date().toISOString(),
          session: { ...prev.session, focusChecklistIds },
        };
      });
    },
    []
  );

  const autoFillSessionBatch = useCallback(() => {
    setState((prev) => {
      const picks = CHECKLIST_ITEMS.filter((c) => !prev.checklist[c.id]?.completed)
        .sort((a, b) => {
          const aLeft = a.weightPercent * (1 - (prev.checklist[a.id]?.current ?? 0) / a.requiredCount);
          const bLeft = b.weightPercent * (1 - (prev.checklist[b.id]?.current ?? 0) / b.requiredCount);
          const aRoi = aLeft / ((a.estimatedMinutes ?? 120) / 60);
          const bRoi = bLeft / ((b.estimatedMinutes ?? 120) / 60);
          return bRoi - aRoi;
        })
        .slice(0, 5)
        .map((c) => c.id);
      return {
        ...prev,
        lastSavedAt: new Date().toISOString(),
        session: { ...prev.session, focusChecklistIds: picks },
      };
    });
    notify('Focus queue filled', 'Added top 5 highest-ROI tasks.', 'info');
  }, [notify]);

  const setChecklistNote = useCallback((itemId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      lastSavedAt: new Date().toISOString(),
      checklist: {
        ...prev.checklist,
        [itemId]: { ...prev.checklist[itemId], note },
      },
    }));
  }, []);

  const setChecklistCustomStatus = useCallback(
    (itemId: string, customStatus: 'default' | 'pinned' | 'deferred') => {
      setState((prev) => ({
        ...prev,
        lastSavedAt: new Date().toISOString(),
        checklist: {
          ...prev.checklist,
          [itemId]: { ...prev.checklist[itemId], customStatus },
        },
      }));
    },
    []
  );

  const runAutoSyncNow = useCallback(() => {
    let unlocked: string[] = [];
    let updated = 0;
    setState((prev) => {
      const synced = applyChecklistToTrophySync(prev);
      unlocked = synced.unlockedNames;
      updated = synced.updatedCounts;
      const { next } = withAutoPlatinum({ ...synced.next, lastSavedAt: new Date().toISOString() });
      return next;
    });
    if (unlocked.length > 0) {
      notify(`Synced & unlocked ${unlocked.length}`, unlocked.join(', '), 'success');
    } else if (updated > 0) {
      notify('Trophy counters updated', `Updated ${updated} linked counter(s).`, 'info');
    } else {
      notify('Already in sync', 'All linked trophies match your checklist.', 'info');
    }
  }, [notify]);

  // ---- Bookmarks, Manual Saves, Journal, Settings, Snapshots ----
  const toggleBookmarkGuide = useCallback(
    (guideId: string, title?: string) => {
      setState((prev) => {
        const exists = prev.bookmarkedGuideIds.includes(guideId);
        const bookmarkedGuideIds = exists
          ? prev.bookmarkedGuideIds.filter((id) => id !== guideId)
          : [...prev.bookmarkedGuideIds, guideId];
        notify(exists ? 'Bookmark removed' : 'Guide bookmarked', title, 'info');
        return {
          ...prev,
          lastSavedAt: new Date().toISOString(),
          bookmarkedGuideIds,
        };
      });
    },
    [notify]
  );

  const toggleManualSaveSlot = useCallback((slotKey: string) => {
    setState((prev) => {
      const exists = prev.settings.manualSavesCreated.includes(slotKey);
      const manualSavesCreated = exists
        ? prev.settings.manualSavesCreated.filter((s) => s !== slotKey)
        : [...prev.settings.manualSavesCreated, slotKey];
      return {
        ...prev,
        lastSavedAt: new Date().toISOString(),
        settings: { ...prev.settings, manualSavesCreated },
      };
    });
  }, []);

  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
      const now = new Date().toISOString();
      const created: JournalEntry = {
        ...entry,
        id: makeId('jrnl'),
        createdAt: now,
      };
      setState((prev) => ({
        ...prev,
        lastSavedAt: now,
        journal: [created, ...prev.journal],
        history: pushHistory(prev.history, {
          type: 'journal',
          targetId: created.id,
          title: `Journal: ${created.title}`,
          detail: `Chapter ${created.chapter === 6 ? 'Post-Game' : created.chapter}`,
        }),
      }));
      notify('Journal entry saved', entry.title, 'success');
    },
    [notify]
  );

  const deleteJournalEntry = useCallback(
    (id: string) => {
      let removedTitle: string | undefined;
      setState((prev) => {
        const target = prev.journal.find((j) => j.id === id);
        if (!target) return prev;
        removedTitle = target.title;
        stashUndo(prev);
        return {
          ...prev,
          lastSavedAt: new Date().toISOString(),
          journal: prev.journal.filter((j) => j.id !== id),
        };
      });
      notify('Journal entry deleted', removedTitle, 'info', {
        label: 'Undo',
        onClick: undoLastAction,
      });
    },
    [notify, stashUndo, undoLastAction]
  );

  const updateSettings = useCallback(
    (patch: Partial<TrackerState['settings']>) => {
      setState((prev) => ({
        ...prev,
        lastSavedAt: new Date().toISOString(),
        settings: { ...prev.settings, ...patch },
      }));
    },
    []
  );

  const markExported = useCallback(() => {
    updateSettings({ lastExportedAt: new Date().toISOString() });
  }, [updateSettings]);

  const setCurrentChapter = useCallback(
    (chapter: ChapterId) => updateSettings({ currentChapter: chapter }),
    [updateSettings]
  );

  // ---- Import / Reset ----
  const importFullState = useCallback(
    (incoming: TrackerState) => {
      setState((prev) => {
        stashUndo(prev);
        const now = new Date().toISOString();
        let draft: TrackerState = {
          ...incoming,
          lastSavedAt: now,
        };
        if (draft.settings.autoSyncEnabled) {
          draft = applyChecklistToTrophySync(draft).next;
        }
        const { next } = withAutoPlatinum(draft);
        return next;
      });
      notify('Backup restored', 'Your saved progress has been imported locally.', 'success', {
        label: 'Undo',
        onClick: undoLastAction,
      });
    },
    [notify, stashUndo, undoLastAction]
  );

  // Silent cloud-state apply (preserves incoming.lastSavedAt so it never triggers a push-back loop)
  const applyCloudState = useCallback((incoming: TrackerState) => {
    isGuestModeRef.current = false;
    setGuestStorageError(null);
    setHasSwrCache(true);
    setState(() => {
      let draft: TrackerState = {
        ...incoming,
        lastSavedAt: incoming.lastSavedAt,
      };
      if (draft.settings.autoSyncEnabled) {
        draft = applyChecklistToTrophySync(draft).next;
      }
      return withAutoPlatinum(draft).next;
    });
  }, []);

  const setGuestMode = useCallback((enabled: boolean) => {
    isGuestModeRef.current = enabled;
  }, []);

  const clearSessionState = useCallback(() => {
    clearSwrCache();
    setHasSwrCache(false);
    isGuestModeRef.current = true;
    undoBufferRef.current = null;
    setCanUndo(false);
    const fresh = createInitialState();
    clearGuestState();
    setState(fresh);
  }, []);

  const resetSection = useCallback(
    (section: 'checklist' | 'trophies' | 'journal' | 'all') => {
      const fresh = createInitialState();
      setState((prev) => {
        stashUndo(prev);
        if (section === 'all') {
          return fresh;
        }
        if (section === 'checklist') {
          return {
            ...prev,
            lastSavedAt: new Date().toISOString(),
            checklist: fresh.checklist,
            droneMatrix: {},
            shootingMatrix: {},
            wainkCounts: fresh.wainkCounts,
            history: pushHistory(prev.history, {
              type: 'milestone',
              title: 'Story 100% Checklist Reset',
              detail: 'All 35 checklist entries cleared.',
            }),
          };
        }
        if (section === 'trophies') {
          return {
            ...prev,
            lastSavedAt: new Date().toISOString(),
            trophies: fresh.trophies,
            history: pushHistory(prev.history, {
              type: 'milestone',
              title: 'Trophy Checklist Reset',
              detail: 'All 55 trophies cleared.',
            }),
          };
        }
        return {
          ...prev,
          lastSavedAt: new Date().toISOString(),
          journal: [],
        };
      });
      notify(
        section === 'all' ? 'Tracker fully reset' : `${section} reset`,
        'Click Undo to restore immediately.',
        'warning',
        { label: 'Undo', onClick: undoLastAction }
      );
    },
    [notify, stashUndo, undoLastAction]
  );

  const setFastEstimateOverride = useCallback(
    (checklistId: string, minutes: number | null) => {
      if (!CHECKLIST_MAP[checklistId]) return;
      setState((prev) => {
        const nextOverrides = { ...(prev.fastEstimateOverrides ?? {}) };
        if (minutes === null || !Number.isFinite(minutes) || minutes < 1) {
          delete nextOverrides[checklistId];
        } else {
          nextOverrides[checklistId] = Math.max(1, Math.min(10_000, Math.round(minutes)));
        }
        return { ...prev, fastEstimateOverrides: nextOverrides, lastSavedAt: new Date().toISOString() };
      });
    },
    []
  );

  const toggleSnoozeTask = useCallback(
    (checklistId: string) => {
      const meta = CHECKLIST_MAP[checklistId];
      if (!meta) return;
      setState((prev) => {
        stashUndo(prev);
        const cur = prev.snoozedTaskIds ?? [];
        const isSnoozed = cur.includes(checklistId);
        const next = isSnoozed ? cur.filter((id) => id !== checklistId) : [...cur, checklistId];
        notify(
          isSnoozed ? 'Restored to queue' : 'Snoozed',
          meta.name,
          'info',
          { label: 'Undo', onClick: undoLastAction }
        );
        return { ...prev, snoozedTaskIds: next, lastSavedAt: new Date().toISOString() };
      });
    },
    [notify, stashUndo, undoLastAction]
  );

  const clearSnoozedTasks = useCallback(() => {
    setState((prev) => ({
      ...prev,
      snoozedTaskIds: [],
      lastSavedAt: new Date().toISOString(),
    }));
    notify('Snoozed tasks restored', 'All tasks returned to your Fast 100% queue.', 'info');
  }, [notify]);

  const setFastCurrentRegion = useCallback((region: RegionTag) => {
    setState((prev) => ({
      ...prev,
      fastCurrentRegion: region,
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  return {
    state,
    hasSwrCache,
    analytics,
    guestStorageError,
    setGuestMode,
    toasts,
    dismissToast,
    celebration,
    dismissCelebration: () => setCelebration(null),
    canUndo,
    undoLastAction,
    notify,
    setTrophyUnlocked,
    setTrophyStatus,
    toggleTrophySubItem,
    setTrophyNote,
    toggleTrophySpoiler,
    setChecklistValue,
    toggleChecklistComplete,
    toggleChecklistSubItem,
    setFastEstimateOverride,
    toggleSnoozeTask,
    clearSnoozedTasks,
    setFastCurrentRegion,
    toggleDroneCell,
    toggleShootingCell,
    setWainkCategory,
    toggleCompletedRegion,
    addCustomPin,
    deleteCustomPin,
    clearAllCustomPins,
    movePin,
    resetPinPositions,
    toggleCustomPinDone,
    migratePinIds,
    importPins,
    startSession,
    endSession,
    toggleFocusItem,
    autoFillSessionBatch,
    setChecklistNote,
    setChecklistCustomStatus,
    runAutoSyncNow,
    toggleBookmarkGuide,
    toggleManualSaveSlot,
    addJournalEntry,
    deleteJournalEntry,
    updateSettings,
    markExported,
    setCurrentChapter,
    importFullState,
    applyCloudState,
    clearSessionState,
    resetSection,
  };
}
