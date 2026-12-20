import { lazy, Suspense, useEffect, useState } from 'react';
import { CelebrationModal, ToastStack } from './components/common/OverlayFeedback';
import { AppShell } from './components/layout/AppShell';
import { SearchModal } from './components/layout/SearchModal';
import { CheatSheetModal } from './components/session/CheatSheetModal';
import { SessionDrawer } from './components/session/SessionDrawer';
import { useTrackerState } from './hooks/useTrackerState';
import { useCloudSync } from './hooks/useCloudSync';
import { CloudConflictModal } from './components/settings/CloudSyncCard';
import type { MapPinCategory, NavSection, ThemeMode } from './types';

// Code-split views so initial mobile load stays fast and lean
const DashboardView = lazy(() =>
  import('./components/dashboard/DashboardView').then((m) => ({ default: m.DashboardView }))
);
const ChecklistView = lazy(() =>
  import('./components/checklist/ChecklistView').then((m) => ({ default: m.ChecklistView }))
);
const TrophiesView = lazy(() =>
  import('./components/trophies/TrophiesView').then((m) => ({ default: m.TrophiesView }))
);
const MapView = lazy(() =>
  import('./components/map/MapView').then((m) => ({ default: m.MapView }))
);
const PlannerView = lazy(() =>
  import('./components/planner/PlannerView').then((m) => ({ default: m.PlannerView }))
);
const GuidesView = lazy(() =>
  import('./components/guides/GuidesView').then((m) => ({ default: m.GuidesView }))
);
const MissablesView = lazy(() =>
  import('./components/missables/MissablesView').then((m) => ({ default: m.MissablesView }))
);
const JournalView = lazy(() =>
  import('./components/journal/JournalView').then((m) => ({ default: m.JournalView }))
);
const SettingsView = lazy(() =>
  import('./components/settings/SettingsView').then((m) => ({ default: m.SettingsView }))
);

function ViewFallback() {
  return (
    <div className="glass-panel rounded-[26px] p-10 text-center text-xs text-slate-400">
      Loading view…
    </div>
  );
}

export function App() {
  const tracker = useTrackerState();
  const cloud = useCloudSync({
    state: tracker.state,
    onApplyCloudState: tracker.applyCloudState,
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

  // Parse shareable deep links like ?tab=map&pin=pin-vlt-lombank-dt&category=vault
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab') as NavSection | null;
    const pin = params.get('pin');
    const cat = params.get('category') as MapPinCategory | null;
    if (tab && ['dashboard', 'checklist', 'trophies', 'map', 'planner', 'guides', 'missables', 'journal', 'settings'].includes(tab)) {
      setSection(tab);
    } else if (pin || cat) {
      setSection('map');
    }
    if (pin) setFocusedPinId(pin);
    if (cat) setFocusedCategory(cat);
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
      if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        if (cheatSheetOpen) setCheatSheetOpen(false);
        if (sessionOpen) setSessionOpen(false);
        return;
      }
      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === 'd') setSection('dashboard');
      else if (k === '1') setSection('checklist');
      else if (k === '2') setSection('trophies');
      else if (k === '3') setSection('guides');
      else if (k === 'm') setSection('map');
      else if (k === 'p') setSection('planner');
      else if (k === 'c' || k === '?') setCheatSheetOpen((v) => !v);
      else if (k === 's') setSessionOpen((v) => !v);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, cheatSheetOpen, sessionOpen]);

  const navigate = (next: NavSection) => {
    setSection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showOnMap = (pinId: string) => {
    setSection('map');
    setFocusedPinId(pinId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToTrophy = (id: string) => {
    setSection('trophies');
    setHighlightedTrophyId(id);
  };

  const jumpToChecklist = (id: string) => {
    setSection('checklist');
    setHighlightedChecklistId(id);
  };

  const jumpToGuide = (id: string, track: 'story_100' | 'platinum') => {
    setGuideTrack(track);
    setSection('guides');
    setHighlightedGuideId(id);
  };

  const cycleTheme = () => {
    const order: ThemeMode[] = ['system', 'light', 'dark'];
    const idx = order.indexOf(tracker.state.settings.theme);
    const next = order[(idx + 1) % order.length];
    tracker.updateSettings({ theme: next });
    tracker.notify(`Theme: ${next}`, undefined, 'info');
  };

  return (
    <>
      <AppShell
        activeSection={section}
        onNavigate={navigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCheatSheet={() => setCheatSheetOpen(true)}
        onOpenSession={() => setSessionOpen(true)}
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
        onCycleTheme={cycleTheme}
        analytics={tracker.analytics}
        storageError={tracker.storageError}
        cloudUser={cloud.user}
        cloudStatus={cloud.status}
        onCloudSignIn={cloud.signIn}
        onCloudSyncNow={cloud.syncNow}
      >
        <Suspense fallback={<ViewFallback />}>
          {section === 'dashboard' && (
            <DashboardView
              state={tracker.state}
              analytics={tracker.analytics}
              onNavigate={navigate}
              onChangeChapter={tracker.setCurrentChapter}
              onJumpToChecklist={jumpToChecklist}
              onJumpToTrophy={jumpToTrophy}
            />
          )}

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
              onAddCustomPin={tracker.addCustomPin}
              onDeleteCustomPin={tracker.deleteCustomPin}
              onClearAllCustomPins={tracker.clearAllCustomPins}
              onMovePin={tracker.movePin}
              onResetPinPositions={tracker.resetPinPositions}
              onImportPins={tracker.importPins}
              onJumpToChecklist={jumpToChecklist}
              onJumpToTrophy={jumpToTrophy}
              onNotify={tracker.notify}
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
              storageError={tracker.storageError}
              canUndo={tracker.canUndo}
              onUndo={tracker.undoLastAction}
              onUpdateSettings={tracker.updateSettings}
              onRunAutoSync={tracker.runAutoSyncNow}
              onSaveSnapshot={tracker.saveSnapshot}
              onRestoreSnapshot={tracker.restoreSnapshot}
              onDeleteSnapshot={tracker.deleteSnapshot}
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
            />
          )}
        </Suspense>
      </AppShell>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        spoilerFree={tracker.state.settings.spoilerFree}
        onSelectTrophy={jumpToTrophy}
        onSelectChecklist={jumpToChecklist}
        onSelectGuide={jumpToGuide}
        onNavigate={navigate}
      />

      <CheatSheetModal open={cheatSheetOpen} onClose={() => setCheatSheetOpen(false)} />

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
      <CloudConflictModal conflict={cloud.conflict} onChoose={cloud.resolveConflict} />
    </>
  );
}

export default App;
