/*
 * ============================================================================
 * FILE: src/App.tsx — The Traffic Controller of the Whole Website
 * ============================================================================
 * In plain English:
 *   Think of this file as the main menu manager. It remembers which screen
 *   you are looking at (Dashboard, Story 100%, Trophies, Map, Guides, Journal,
 *   Settings, etc.), listens for keyboard shortcuts (like Cmd+K to search),
 *   connects your tracker progress to Google Cloud Sync, keeps the web address
 *   (?tab=...) updated when you switch screens, and shows a friendly recovery
 *   screen ("Reload App") if a screen ever hits an unexpected error.
 *
 *   All core screens are bundled directly so switching tabs is instant and
 *   never breaks on an outdated browser cache. Only the large interactive map
 *   loads on demand when you open the Map tab.
 * ============================================================================
 */
import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { MergeConflictModal } from './components/common/MergeConflictModal';
import { CelebrationModal, ToastStack } from './components/common/OverlayFeedback';
import { AppShell } from './components/layout/AppShell';
import { ReferenceModal } from './components/session/ReferenceModal';
import { SessionDrawer } from './components/session/SessionDrawer';
import { useTrackerState } from './hooks/useTrackerState';
import { useCloudSync } from './hooks/useCloudSync';
import { useSwipeTabs } from './hooks/useSwipeTabs';
import { DEFAULT_VISUAL_THEME, VISUAL_THEME_MAP, VISUAL_THEMES } from './constants/themes';
import type { MapPinCategory, NavSection, ThemeMode } from './types';
import { playSfx } from './utils/sfx';

import { DashboardView } from './components/dashboard/DashboardView';

const SearchModal = lazy(() =>
  import('./components/layout/SearchModal').then((m) => ({ default: m.SearchModal }))
);

// Code-split secondary views so initial mobile JS bundle stays lean (<200 kB gzip)
const ChecklistView = lazy(() =>
  import('./components/checklist/ChecklistView').then((m) => ({ default: m.ChecklistView }))
);
const TrophiesView = lazy(() =>
  import('./components/trophies/TrophiesView').then((m) => ({ default: m.TrophiesView }))
);
const GuidesView = lazy(() =>
  import('./components/guides/GuidesView').then((m) => ({ default: m.GuidesView }))
);
const JournalView = lazy(() =>
  import('./components/journal/JournalView').then((m) => ({ default: m.JournalView }))
);
const MissablesView = lazy(() =>
  import('./components/missables/MissablesView').then((m) => ({ default: m.MissablesView }))
);
const PlannerView = lazy(() =>
  import('./components/planner/PlannerView').then((m) => ({ default: m.PlannerView }))
);
const SettingsView = lazy(() =>
  import('./components/settings/SettingsView').then((m) => ({ default: m.SettingsView }))
);
const PlayModeView = lazy(() =>
  import('./components/play/PlayModeView').then((m) => ({ default: m.PlayModeView }))
);
const ComponentGalleryView = lazy(() =>
  import('./components/gallery/ComponentGalleryView').then((m) => ({ default: m.ComponentGalleryView }))
);
const LegalView = lazy(() =>
  import('./components/legal/LegalView').then((m) => ({ default: m.LegalView }))
);
const MapView = lazy(() =>
  import('./components/map/MapView').then((m) => ({ default: m.MapView }))
);
const Fast100View = lazy(() =>
  import('./components/fast/Fast100View').then((m) => ({ default: m.Fast100View }))
);
const CountySweepView = lazy(() =>
  import('./components/sweep/CountySweepView').then((m) => ({ default: m.CountySweepView }))
);

const VALID_SECTIONS: NavSection[] = [
  'dashboard',
  'fast',
  'checklist',
  'trophies',
  'map',
  'sweep',
  'planner',
  'guides',
  'missables',
  'journal',
  'play',
  'gallery',
  'legal',
  'settings',
];

async function hardReloadApp() {
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.unregister()));
    }
  } catch {
    // ignore cleanup failures
  }
  window.location.reload();
}

class ViewErrorBoundary extends Component<
  { children: ReactNode; resetKey: string },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      const isChunkError = /dynamically imported module|Loading chunk/i.test(this.state.message);
      return (
        <div className="glass-card p-8 text-center space-y-3">
          <div className="text-sm font-semibold">
            {isChunkError ? 'A new build is available' : 'This view encountered an error'}
          </div>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
            {isChunkError
              ? 'Please reload the page to clear cached assets and load the latest version.'
              : this.state.message}
          </p>
          <button
            onClick={() => void hardReloadApp()}
            className="glass-primary inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold"
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function ViewFallback() {
  return (
    <div className="glass-card p-8 text-center text-xs text-[var(--text-muted)] space-y-2">
      <div className="mx-auto h-5 w-32 hud-skeleton" />
      <div className="mx-auto h-3 w-48 hud-skeleton" />
    </div>
  );
}

export function App() {
  const tracker = useTrackerState();
  const cloud = useCloudSync({
    state: tracker.state,
    onApplyCloudState: tracker.applyCloudState,
    onResetSessionState: tracker.clearSessionState,
    onSetGuestMode: tracker.setGuestMode,
    onNotify: tracker.notify,
  });
  const [section, setSection] = useState<NavSection>('dashboard');
  const [searchOpen, setSearchOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [highlightedTrophyId, setHighlightedTrophyId] = useState<string | null>(null);
  const [highlightedChecklistId, setHighlightedChecklistId] = useState<string | null>(null);
  const [highlightedGuideId, setHighlightedGuideId] = useState<string | null>(null);
  const [focusedPinId, setFocusedPinId] = useState<string | null>(null);
  const [focusedCategory, setFocusedCategory] = useState<MapPinCategory | null>(null);
  const [guideTrack, setGuideTrack] = useState<'story_100' | 'platinum'>('story_100');
  const [onboardingDismissed, setOnboardingDismissed] = useState(false);
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const sectionRef = useRef<NavSection>('dashboard');
  sectionRef.current = section;

  // Enable manual scroll restoration so switching tabs remembers exact scroll position (§1.7)
  useEffect(() => {
    try {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
    } catch {
      // ignore
    }
  }, []);

  // Parse shareable deep links like ?tab=map&pin=pin-vlt-lombank-dt&category=vault
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab') as NavSection | null;
    const pin = params.get('pin');
    const cat = params.get('category') as MapPinCategory | null;
    if (tab && VALID_SECTIONS.includes(tab)) {
      setSection(tab);
    } else if (pin || cat || params.get('county')) {
      setSection('map');
    }
    if (pin) setFocusedPinId(pin);
    if (cat) setFocusedCategory(cat);

    const onPopState = () => {
      const sp = new URLSearchParams(window.location.search);
      const nextTab = (sp.get('tab') as NavSection | null) ?? 'dashboard';
      if (VALID_SECTIONS.includes(nextTab)) {
        const savedY = scrollPositionsRef.current[nextTab] ?? 0;
        setSection(nextTab);
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => window.scrollTo({ top: savedY, behavior: 'auto' }));
        });
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep URL query parameter + browser history + per-tab scroll memory in sync (§1.4 / §1.7)
  const navigateToSection = useCallback((next: NavSection, pushHistory = true) => {
    const prev = sectionRef.current;
    if (prev !== next) {
      scrollPositionsRef.current[prev] = window.scrollY;
    }
    setSection(next);
    try {
      const url = new URL(window.location.href);
      if (next === 'dashboard') {
        url.searchParams.delete('tab');
      } else {
        url.searchParams.set('tab', next);
      }
      if (next !== 'map') {
        url.searchParams.delete('pin');
        url.searchParams.delete('category');
        url.searchParams.delete('county');
      }
      const nextHref = `${url.pathname}${url.search}${url.hash}`;
      if (pushHistory && prev !== next) {
        window.history.pushState({ section: next }, '', nextHref);
      } else {
        window.history.replaceState({ section: next }, '', nextHref);
      }
    } catch {
      // ignore history errors
    }
    const targetY = scrollPositionsRef.current[next] ?? 0;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => window.scrollTo({ top: targetY, behavior: 'auto' }));
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((open) => !open);
        return;
      }
      if (!isTyping && (e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') {
        if (tracker.canUndo) {
          e.preventDefault();
          tracker.undoLastAction();
        }
        return;
      }
      if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        if (cheatSheetOpen) setCheatSheetOpen(false);
        if (sessionOpen) setSessionOpen(false);
        return;
      }
      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === 'd') navigateToSection('dashboard');
      else if (k === '1') navigateToSection('checklist');
      else if (k === '2') navigateToSection('trophies');
      else if (k === '3') navigateToSection('guides');
      else if (k === 'm') navigateToSection('map');
      else if (k === 'p') navigateToSection('planner');
      else if (k === 'c' || k === '?') setCheatSheetOpen((v) => !v);
      else if (k === 's') setSessionOpen((v) => !v);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, cheatSheetOpen, sessionOpen, tracker.canUndo, tracker.undoLastAction]);

  const navigate = (next: NavSection) => {
    navigateToSection(next);
  };

  const showOnMap = (pinId: string) => {
    navigateToSection('map');
    setFocusedPinId(pinId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const jumpToTrophy = (id: string) => {
    navigateToSection('trophies');
    setHighlightedTrophyId(id);
  };

  const jumpToChecklist = (id: string) => {
    navigateToSection('checklist');
    setHighlightedChecklistId(id);
  };

  const jumpToGuide = (id: string, track: 'story_100' | 'platinum') => {
    setGuideTrack(track);
    navigateToSection('guides');
    setHighlightedGuideId(id);
  };

  // Enable horizontal swipe navigation between core tabs (map excluded so panning never conflicts)
  useSwipeTabs(section, (next) => navigateToSection(next), !searchOpen && !cheatSheetOpen && !sessionOpen);

  // Notify returning users gracefully when a new Service Worker build finishes installing
  useEffect(() => {
    const onSwUpdate = (ev: Event) => {
      const reg = (ev as CustomEvent<{ reg?: ServiceWorkerRegistration }>).detail?.reg;
      tracker.notify(
        'Update ready',
        'A new version of GTA VI Tracker is available.',
        'info',
        {
          label: 'Refresh',
          onClick: () => {
            if (reg?.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
              window.setTimeout(() => window.location.reload(), 600);
            } else {
              void hardReloadApp();
            }
          },
        }
      );
    };
    window.addEventListener('gta6-sw-update', onSwUpdate);
    return () => window.removeEventListener('gta6-sw-update', onSwUpdate);
  }, [tracker.notify]);

  const cycleTheme = () => {
    playSfx('click');
    const order: ThemeMode[] = ['system', 'light', 'dark'];
    const idx = order.indexOf(tracker.state.settings.theme);
    const next = order[(idx + 1) % order.length];
    tracker.updateSettings({ theme: next });
    tracker.notify(`Appearance: ${next}`, undefined, 'info');
  };

  const activeVisualTheme = tracker.state.settings.visualTheme ?? DEFAULT_VISUAL_THEME;
  const cycleVisualTheme = () => {
    playSfx('toggleOn');
    const idx = VISUAL_THEMES.findIndex((t) => t.id === activeVisualTheme);
    const next = VISUAL_THEMES[(idx + 1) % VISUAL_THEMES.length];
    tracker.updateSettings({ visualTheme: next.id });
    tracker.notify(`Theme: ${next.name}`, next.tagline, 'info');
  };

  // Show shimmer skeletons ONLY when there is no instant SWR mirror cache yet and cloud is still resolving.
  const isHydrating =
    (!cloud.authReady || (Boolean(cloud.user) && !cloud.cloudHydrated)) && !tracker.hasSwrCache;

  return (
    <>
      <AppShell
        activeSection={section}
        onNavigate={navigate}
        onOpenSearch={() => {
          playSfx('click');
          setSearchOpen(true);
        }}
        onOpenCheatSheet={() => {
          playSfx('click');
          setCheatSheetOpen(true);
        }}
        onOpenSession={() => {
          playSfx('click');
          setSessionOpen(true);
        }}
        sessionActive={Boolean(tracker.state.session.activeStartedAt)}
        spoilerFree={tracker.state.settings.spoilerFree}
        onToggleSpoilerFree={() =>
          tracker.updateSettings({ spoilerFree: !tracker.state.settings.spoilerFree })
        }
        compactMode={tracker.state.settings.compactMode}
        onToggleCompact={() =>
          tracker.updateSettings({ compactMode: !tracker.state.settings.compactMode })
        }
        theme={tracker.state.settings.theme}
        visualThemeName={VISUAL_THEME_MAP[activeVisualTheme]?.name ?? 'Cyberpunk'}
        isCyberpunkTheme={activeVisualTheme === 'cyberpunk'}
        onCycleTheme={cycleTheme}
        onCycleVisualTheme={cycleVisualTheme}
        soundEnabled={tracker.state.settings.soundEnabled !== false}
        onToggleSound={() =>
          tracker.updateSettings({ soundEnabled: tracker.state.settings.soundEnabled === false })
        }
        analytics={tracker.analytics}
        syncError={cloud.errorMsg ?? tracker.guestStorageError}
        cloudUser={cloud.user}
        authReady={cloud.authReady}
        isHydrating={isHydrating}
        cloudStatus={cloud.status}
        onCloudSignIn={cloud.signIn}
        onCloudSyncNow={cloud.syncNow}
      >
        <ViewErrorBoundary resetKey={section}>
          <Suspense fallback={<ViewFallback />}>
          {section === 'dashboard' && (
            <DashboardView
              state={tracker.state}
              analytics={tracker.analytics}
              isHydrating={isHydrating}
              handleName={cloud.user?.displayName ?? undefined}
              onNavigate={navigate}
              onChangeChapter={tracker.setCurrentChapter}
              onJumpToChecklist={jumpToChecklist}
              onJumpToTrophy={jumpToTrophy}
              onToggleChecklistComplete={tracker.toggleChecklistComplete}
              onShowOnMap={showOnMap}
              onNotify={tracker.notify}
            />
          )}

          {section === 'fast' && (
            <Fast100View
              state={tracker.state}
              analytics={tracker.analytics}
              onToggleChecklistComplete={tracker.toggleChecklistComplete}
              onSetValue={tracker.setChecklistValue}
              onSetEstimateOverride={tracker.setFastEstimateOverride}
              onToggleSnoozeTask={tracker.toggleSnoozeTask}
              onClearSnoozed={tracker.clearSnoozedTasks}
              onSetCurrentRegion={tracker.setFastCurrentRegion}
              onShowOnMap={showOnMap}
              onJumpToChecklist={jumpToChecklist}
            />
          )}

          {section === 'sweep' && (
            <CountySweepView
              state={tracker.state}
              onToggleChecklistSubItem={tracker.toggleChecklistSubItem}
              onToggleTrophySubItem={tracker.toggleTrophySubItem}
              onToggleTrophyUnlocked={tracker.setTrophyUnlocked}
              onToggleDroneCell={tracker.toggleDroneCell}
              onToggleCustomPinDone={tracker.toggleCustomPinDone}
              onSetChecklistValue={tracker.setChecklistValue}
              onMigratePinIds={tracker.migratePinIds}
              onShowOnMap={showOnMap}
            />
          )}

          {section === 'play' && (
            <PlayModeView
              state={tracker.state}
              storyPercent={tracker.analytics.story100WeightedPercent}
              trophiesUnlocked={tracker.analytics.trophiesUnlocked}
              trophiesTotal={tracker.analytics.trophiesTotal}
              canUndo={tracker.canUndo}
              onUndo={tracker.undoLastAction}
              onSetValue={tracker.setChecklistValue}
              onToggleComplete={tracker.toggleChecklistComplete}
              onNavigate={navigate}
              onShowOnMap={showOnMap}
            />
          )}

          {section === 'gallery' && <ComponentGalleryView />}
          {section === 'legal' && <LegalView />}

          {section === 'checklist' && (
            <ChecklistView
              state={tracker.state}
              analytics={tracker.analytics}
              highlightedId={highlightedChecklistId}
              onClearHighlight={() => setHighlightedChecklistId(null)}
              onSetValue={tracker.setChecklistValue}
              onToggleComplete={tracker.toggleChecklistComplete}
              onToggleSubItem={tracker.toggleChecklistSubItem}
              onToggleDroneCell={tracker.toggleDroneCell}
              onToggleShootingCell={tracker.toggleShootingCell}
              onSetWainkCategory={tracker.setWainkCategory}
              onToggleFocusItem={tracker.toggleFocusItem}
              onSetNote={tracker.setChecklistNote}
              onSetCustomStatus={tracker.setChecklistCustomStatus}
              onJumpToTrophy={jumpToTrophy}
              onShowOnMap={showOnMap}
            />
          )}

          {section === 'trophies' && (
            <TrophiesView
              state={tracker.state}
              analytics={tracker.analytics}
              highlightedId={highlightedTrophyId}
              onClearHighlight={() => setHighlightedTrophyId(null)}
              onSetUnlocked={tracker.setTrophyUnlocked}
              onSetStatus={tracker.setTrophyStatus}
              onToggleSubItem={tracker.toggleTrophySubItem}
              onSetNote={tracker.setTrophyNote}
              onToggleSpoiler={tracker.toggleTrophySpoiler}
              onJumpToChecklist={jumpToChecklist}
              onShowOnMap={showOnMap}
            />
          )}

          {section === 'map' && (
            <MapView
              state={tracker.state}
              focusedPinId={focusedPinId}
              focusedCategory={focusedCategory}
              onClearFocusedPin={() => setFocusedPinId(null)}
              onClearFocusedCategory={() => setFocusedCategory(null)}
              onToggleChecklistSubItem={tracker.toggleChecklistSubItem}
              onToggleTrophySubItem={tracker.toggleTrophySubItem}
              onToggleTrophyUnlocked={tracker.setTrophyUnlocked}
              onToggleDroneCell={tracker.toggleDroneCell}
              onToggleCustomPinDone={tracker.toggleCustomPinDone}
              onMigratePinIds={tracker.migratePinIds}
              onAddCustomPin={tracker.addCustomPin}
              onDeleteCustomPin={tracker.deleteCustomPin}
              onClearAllCustomPins={tracker.clearAllCustomPins}
              onMovePin={tracker.movePin}
              onResetPinPositions={tracker.resetPinPositions}
              onImportPins={tracker.importPins}
              onJumpToChecklist={jumpToChecklist}
              onJumpToTrophy={jumpToTrophy}
              onNotify={tracker.notify}
              onExitMap={() => navigateToSection('dashboard')}
              onOpenFast={() => navigateToSection('fast')}
            />
          )}

          {section === 'planner' && (
            <PlannerView
              state={tracker.state}
              analytics={tracker.analytics}
              onToggleCompletedRegion={tracker.toggleCompletedRegion}
              onJumpToChecklist={jumpToChecklist}
              onJumpToTrophy={jumpToTrophy}
            />
          )}

          {section === 'guides' && (
            <GuidesView
              state={tracker.state}
              initialTrack={guideTrack}
              highlightedGuideId={highlightedGuideId}
              onClearHighlight={() => setHighlightedGuideId(null)}
              onToggleBookmark={tracker.toggleBookmarkGuide}
              onJumpToTrophy={jumpToTrophy}
              onJumpToChecklist={jumpToChecklist}
            />
          )}

          {section === 'missables' && (
            <MissablesView
              state={tracker.state}
              analytics={tracker.analytics}
              onToggleSaveSlot={tracker.toggleManualSaveSlot}
              onJumpToTrophy={jumpToTrophy}
              onJumpToChecklist={jumpToChecklist}
            />
          )}

          {section === 'journal' && (
            <JournalView
              state={tracker.state}
              onAddJournal={tracker.addJournalEntry}
              onDeleteJournal={tracker.deleteJournalEntry}
              onJumpToChecklist={jumpToChecklist}
              onJumpToTrophy={jumpToTrophy}
              onJumpToGuide={jumpToGuide}
            />
          )}

          {section === 'settings' && (
            <SettingsView
              state={tracker.state}
              canUndo={tracker.canUndo}
              onUndo={tracker.undoLastAction}
              onUpdateSettings={tracker.updateSettings}
              onRunAutoSync={tracker.runAutoSyncNow}
              onMarkExported={tracker.markExported}
              onImportState={tracker.importFullState}
              onResetSection={tracker.resetSection}
              onNotify={tracker.notify}
              cloudUser={cloud.user}
              cloudStatus={cloud.status}
              cloudLastSyncedAt={cloud.lastSyncedAt}
              cloudError={cloud.errorMsg}
              onCloudSignIn={cloud.signIn}
              onCloudSignOut={cloud.signOut}
              onCloudSyncNow={cloud.syncNow}
              onCloudDeleteCopy={cloud.deleteCloudCopy}
              onNavigate={navigate}
            />
          )}
          </Suspense>
        </ViewErrorBoundary>
      </AppShell>

      {searchOpen && (
        <Suspense fallback={null}>
          <SearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            spoilerFree={tracker.state.settings.spoilerFree}
            onSelectTrophy={jumpToTrophy}
            onSelectChecklist={jumpToChecklist}
            onSelectGuide={jumpToGuide}
            onSelectPin={showOnMap}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      <ReferenceModal open={cheatSheetOpen} onClose={() => setCheatSheetOpen(false)} />

      <SessionDrawer
        open={sessionOpen}
        onClose={() => setSessionOpen(false)}
        state={tracker.state}
        storyPercent={tracker.analytics.story100WeightedPercent}
        trophiesUnlocked={tracker.analytics.trophiesUnlocked}
        onStartSession={tracker.startSession}
        onEndSession={tracker.endSession}
        onAutoFillBatch={tracker.autoFillSessionBatch}
        onToggleFocusItem={tracker.toggleFocusItem}
        onSetChecklistValue={tracker.setChecklistValue}
      />

      <ToastStack toasts={tracker.toasts} onDismiss={tracker.dismissToast} />
      <CelebrationModal celebration={tracker.celebration} onClose={tracker.dismissCelebration} />
      {cloud.mergeConflict && (
        <MergeConflictModal
          open
          cloudSummary={cloud.mergeConflict.cloudSummary}
          guestSummary={cloud.mergeConflict.guestSummary}
          onResolve={(choice) => void cloud.resolveMergeConflict(choice)}
        />
      )}
      {cloud.authReady &&
        !cloud.user &&
        !tracker.hasSwrCache &&
        !tracker.state.settings.onboardingCompleted &&
        !onboardingDismissed &&
        tracker.analytics.story100ItemsCompleted === 0 &&
        tracker.analytics.trophiesUnlocked === 0 && (
          <div className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-slate-950/42 dark:bg-black/58 backdrop-blur-md p-3">
            <div className="liquid-glass-sheet w-full max-w-md rounded-[30px] p-6 space-y-4 safe-bottom glass-sheet-in">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[var(--accent-primary-ink)]">
                  Welcome to GTA VI Tracker
                </div>
                <h2 className="text-2xl font-bold tracking-tight">Quick Setup</h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Progress saves automatically on this device. Sign in anytime to sync across every device.
                </p>
              </div>
              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    tracker.updateSettings({ spoilerFree: true, onboardingCompleted: true });
                    setOnboardingDismissed(true);
                  }}
                  className="w-full glass-primary py-3 text-sm font-semibold"
                >
                  Start Spoiler-Free
                </button>
                <button
                  onClick={() => {
                    tracker.updateSettings({ onboardingCompleted: true });
                    setOnboardingDismissed(true);
                    void cloud.signIn();
                  }}
                  className="w-full glass-pill py-3 text-sm font-semibold"
                >
                  Sign in with Google
                </button>
                <button
                  onClick={() => {
                    tracker.updateSettings({ onboardingCompleted: true });
                    setOnboardingDismissed(true);
                  }}
                  className="w-full text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] pt-1 transition"
                >
                  Skip for now
                </button>
              </div>
            </div>
          </div>
        )}
    </>
  );
}

export default App;
