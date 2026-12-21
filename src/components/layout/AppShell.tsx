/*
 * ============================================================================
 * FILE: src/components/layout/AppShell.tsx — The App's Frame & Navigation Bar
 * ============================================================================
 * In plain English:
 *   This file draws the permanent outer frame you see on every screen:
 *     - On desktop: the left navigation rail with live Story 100% / Platinum
 *       bars and your Google Cloud Sync badge.
 *     - At the top: the sticky command header with Search, Quick-Reference,
 *       Session timer, Spoiler-Free, Compact Mode, Sound Mute, and Theme switch.
 *     - On phones and tablets: a floating bottom dock plus a clean "More" menu
 *       so the top header stays uncluttered on smaller screens.
 *     - Along the very top edge: a thin scroll-progress laser line showing how
 *       far down the page you have scrolled.
 * ============================================================================
 */
import { useEffect, useState, type ReactNode } from 'react';
import {
  BookOpen,
  CheckSquare,
  Cloud,
  CloudOff,
  Eye,
  EyeOff,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Map as MapIcon,
  Minimize2,
  Maximize2,
  Moon,
  MoreHorizontal,
  NotebookPen,
  RefreshCw,
  Save,
  Search,
  Settings,
  Sun,
  Timer,
  TrendingUp,
  Trophy,
  Volume2,
  VolumeX,
  Monitor,
} from 'lucide-react';
import { playSfx } from '../../utils/sfx';
import type { NavSection, ThemeMode } from '../../types';
import type { TrackerAnalytics } from '../../utils/progress';
import type { CloudSyncStatus } from '../../hooks/useCloudSync';
import type { User } from 'firebase/auth';
import { useScrollMetrics } from '../common/ScrollReveal';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenSearch: () => void;
  onOpenCheatSheet: () => void;
  onOpenSession: () => void;
  sessionActive: boolean;
  spoilerFree: boolean;
  onToggleSpoilerFree: () => void;
  compactMode: boolean;
  onToggleCompact: () => void;
  theme: ThemeMode;
  onCycleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  analytics: TrackerAnalytics;
  storageError: string | null;
  cloudUser: User | null;
  cloudStatus: CloudSyncStatus;
  onCloudSignIn: () => void;
  onCloudSyncNow: () => void;
  children: ReactNode;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  shortLabel: string;
  subtitle: string;
  group: 'core' | 'explore' | 'system';
  sectionTag?: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', subtitle: 'Completion command center', group: 'core', icon: LayoutDashboard },
  { id: 'checklist', label: 'Story 100%', shortLabel: '100%', subtitle: 'Weighted story & world requirements', group: 'core', sectionTag: '01', icon: CheckSquare },
  { id: 'trophies', label: 'Platinum Trophies', shortLabel: 'Trophies', subtitle: 'All 55 PS5 trophies & unlocks', group: 'core', sectionTag: '02', icon: Trophy },
  { id: 'map', label: 'Interactive Map', shortLabel: 'Map', subtitle: 'Leonida landmarks & collectibles', group: 'explore', icon: MapIcon },
  { id: 'planner', label: 'Cleanup Planner', shortLabel: 'Planner', subtitle: 'Post-story optimization', group: 'explore', icon: TrendingUp },
  { id: 'guides', label: 'Complete Guides', shortLabel: 'Guides', subtitle: 'Chronological & trophy walkthroughs', group: 'explore', sectionTag: '03', icon: BookOpen },
  { id: 'missables', label: 'Save Strategy', shortLabel: 'Saves', subtitle: '15-slot manual save plan', group: 'system', icon: Save },
  { id: 'journal', label: 'Journal & History', shortLabel: 'Journal', subtitle: 'Activity feed & personal notes', group: 'system', icon: NotebookPen },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', subtitle: 'Cloud sync, backups & display', group: 'system', icon: Settings },
];

const MOBILE_PRIMARY: NavSection[] = ['dashboard', 'checklist', 'trophies', 'map', 'planner'];

export function AppShell({
  activeSection,
  onNavigate,
  onOpenSearch,
  onOpenCheatSheet,
  onOpenSession,
  sessionActive,
  spoilerFree,
  onToggleSpoilerFree,
  compactMode,
  onToggleCompact,
  theme,
  onCycleTheme,
  soundEnabled,
  onToggleSound,
  analytics,
  storageError,
  cloudUser,
  cloudStatus,
  onCloudSignIn,
  onCloudSyncNow,
  children,
}: AppShellProps) {
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreMenuOpen]);
  const { scrollY, progress } = useScrollMetrics();
  const activeItem = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];

  const renderNavGroup = (group: 'core' | 'explore' | 'system', title: string) => {
    const items = NAV_ITEMS.filter((i) => i.group === group);
    return (
      <div className="space-y-0.5">
        <div className="px-3 pb-1 pt-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#008ca3] dark:text-[#00f0ff]/70">
          // {title}
        </div>
        {items.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const badge =
            item.id === 'checklist'
              ? `${analytics.story100WeightedPercent.toFixed(0)}%`
              : item.id === 'trophies'
                ? `${analytics.trophiesUnlocked}/${analytics.trophiesTotal}`
                : null;

          return (
            <button
              key={item.id}
              onClick={() => {
                playSfx('nav');
                onNavigate(item.id);
              }}
              className={`group relative w-full flex items-center justify-between gap-2 px-3 py-2 text-[13px] font-medium transition-all duration-150 cp-cut-sm ${
                active
                  ? 'bg-[#fcee0a]/12 text-zinc-950 dark:bg-[#fcee0a]/12 dark:text-[#fcee0a] border border-[#c7a800]/50 dark:border-[#fcee0a]/45'
                  : 'border border-transparent text-slate-600 dark:text-slate-400 hover:bg-[#00f0ff]/[0.06] hover:text-slate-900 dark:hover:text-[#00f0ff]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] bg-[#c7a800] dark:bg-[#fcee0a] shadow-[0_0_8px_#fcee0a]"
                />
              )}
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                    active ? 'text-[#c7a800] dark:text-[#fcee0a]' : ''
                  }`}
                />
                <span className={`truncate ${active ? 'font-display font-bold tracking-wide text-[15px]' : ''}`}>
                  {item.label}
                </span>
              </span>
              <span className="flex items-center gap-1.5 shrink-0">
                {item.sectionTag && (
                  <span
                    className={`font-mono text-[10px] font-semibold tabular-nums ${
                      active ? 'text-[#c7a800] dark:text-[#fcee0a]/80' : 'text-zinc-400 dark:text-zinc-600'
                    }`}
                  >
                    {item.sectionTag}
                  </span>
                )}
                {badge && (
                  <span
                    className={`px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums border ${
                      active
                        ? 'border-[#c7a800]/50 dark:border-[#fcee0a]/50 bg-[#fcee0a]/15 text-zinc-900 dark:text-[#fcee0a]'
                        : 'border-[#008ca3]/25 dark:border-[#00f0ff]/20 bg-[#00f0ff]/[0.06] text-[#008ca3] dark:text-[#00f0ff]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="relative min-h-screen">
      <div className="ambient-backdrop" aria-hidden="true" />

      {/* Apple-style Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-[#fcee0a] via-[#ff2a6d] to-[#00f0ff] shadow-[0_0_10px_rgba(0,240,255,0.6)] transition-transform duration-75"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Architectural Navigation Rail */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-[272px] shrink-0 sticky top-0 h-screen bg-[var(--bg-rail)] border-r border-[var(--border-hairline)] px-3.5 py-4">
          {/* Brand */}
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-3 px-2 py-2 text-left rounded-xl hover:bg-slate-500/8 transition"
          >
            <div className="flex h-9 w-9 items-center justify-center cp-cut-sm bg-[#fcee0a] text-[#07080c] font-display font-bold tracking-tight text-lg shadow-[0_0_14px_rgba(252,238,10,0.4)]">
              VI
            </div>
            <div className="min-w-0">
              <div className="font-display text-base font-bold uppercase tracking-wider leading-tight text-zinc-950 dark:text-[#fcee0a]">
                GTA VI // OS
              </div>
              <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-[#008ca3] dark:text-[#00f0ff]">
                LEONIDA NETRUNNER
              </div>
            </div>
          </button>

          {/* Primary Command Search */}
          <button
            onClick={onOpenSearch}
            className="mt-3.5 flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-hairline)] px-3 py-2 text-xs text-slate-500 dark:text-slate-400 hover:border-[var(--border-strong)] transition"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              Search missions, trophies…
            </span>
            <kbd className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-semibold">
              ⌘K
            </kbd>
          </button>

          {/* Grouped Navigation */}
          <nav className="mt-3 flex-1 space-y-2 overflow-y-auto no-scrollbar pr-0.5">
            {renderNavGroup('core', 'Completion')}
            {renderNavGroup('explore', 'World & Guides')}
            {renderNavGroup('system', 'Workspace')}
          </nav>

          {/* Live Progress + Cloud Sync Card */}
          <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] space-y-2.5">
            <div className="rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-hairline)] p-3 space-y-2">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Story 100%</span>
                  <span className="font-bold tabular-nums">
                    {analytics.story100WeightedPercent.toFixed(1)}%
                  </span>
                </div>
                <div className="relative h-1.5 bg-zinc-500/20 overflow-hidden">
                  <div
                    className="relative h-full bg-[#d91c52] dark:bg-[#ff2a6d] shadow-[0_0_8px_rgba(255,42,109,0.55)] transition-all duration-500"
                    style={{ width: `${Math.min(100, analytics.story100WeightedPercent)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Platinum</span>
                  <span className="font-bold tabular-nums">
                    {analytics.trophiesUnlocked}/{analytics.trophiesTotal}
                  </span>
                </div>
                <div className="relative h-1.5 bg-zinc-500/20 overflow-hidden">
                  <div
                    className="relative h-full bg-[#008ca3] dark:bg-[#00f0ff] shadow-[0_0_8px_rgba(0,240,255,0.55)] transition-all duration-500"
                    style={{ width: `${Math.min(100, analytics.trophiesPercent)}%` }}
                  />
                </div>
              </div>
            </div>

            {cloudUser ? (
              <div className="w-full flex items-center gap-1.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-hairline)] px-2.5 py-2">
                <button
                  onClick={() => onNavigate('settings')}
                  className="flex flex-1 items-center gap-2 min-w-0 text-left hover:opacity-85 transition"
                  title="Manage Google Cloud Sync"
                >
                  {cloudUser.photoURL ? (
                    <img
                      src={cloudUser.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-6 w-6 rounded-full shrink-0 ring-1 ring-white/15"
                    />
                  ) : (
                    <Cloud className="h-4 w-4 text-emerald-400 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[11px] font-semibold leading-tight">
                      {cloudUser.displayName || cloudUser.email}
                    </div>
                    <div className="text-[10px] leading-tight text-emerald-500 dark:text-emerald-400 flex items-center gap-1">
                      {cloudStatus === 'syncing' || cloudStatus === 'connecting' ? (
                        <>
                          <Loader2 className="h-2.5 w-2.5 animate-spin" /> Syncing…
                        </>
                      ) : cloudStatus === 'offline' ? (
                        <span className="text-amber-400">Offline</span>
                      ) : cloudStatus === 'error' ? (
                        <span className="text-rose-400">Sync error</span>
                      ) : (
                        'Synced instantly'
                      )}
                    </div>
                  </div>
                </button>
                <button
                  onClick={onCloudSyncNow}
                  disabled={cloudStatus === 'syncing' || cloudStatus === 'connecting'}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-500/15 hover:text-slate-900 dark:hover:text-white transition shrink-0 disabled:opacity-50"
                  title="Sync Now"
                  aria-label="Sync Now"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${cloudStatus === 'syncing' ? 'animate-spin text-sky-400' : ''}`}
                  />
                </button>
              </div>
            ) : (
              <button
                onClick={onCloudSignIn}
                className="w-full flex items-center justify-center gap-1.5 cp-btn-primary px-3 py-2 text-xs"
              >
                <CloudOff className="h-3.5 w-3.5" />
                Sign in with Google
              </button>
            )}
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Sticky Editorial Command Header */}
          <header
            className={`sticky top-0 z-30 border-b transition-all duration-200 ${
              scrollY > 12
                ? 'bg-[var(--bg-elevated)]/95 backdrop-blur-md border-[var(--border-hairline)] shadow-sm'
                : 'bg-[var(--bg-canvas)]/90 backdrop-blur-sm border-[var(--border-hairline)]'
            }`}
          >
            <div className="px-3 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-2 max-w-7xl mx-auto w-full">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="lg:hidden flex h-8 w-8 items-center justify-center cp-cut-sm bg-[#fcee0a] text-[#07080c] font-display text-sm font-bold shrink-0"
                  aria-label="Go to Dashboard"
                >
                  VI
                </button>
                <div className="min-w-0">
                  <h1 className="font-display text-base sm:text-xl font-bold uppercase tracking-wider truncate">
                    {activeItem.label}
                  </h1>
                  <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {activeItem.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                <button
                  onClick={onOpenSearch}
                  className="hud-btn lg:hidden flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300"
                  aria-label="Global search"
                  title="Search"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>

                <button
                  onClick={onOpenCheatSheet}
                  className="hud-btn inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300"
                  title="Quick-Reference Guide"
                  aria-label="Open Reference Guide"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Ref</span>
                </button>

                <button
                  onClick={onOpenSession}
                  className={`relative inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    sessionActive
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                      : 'hud-btn text-slate-600 dark:text-slate-300'
                  }`}
                  title="Tonight's Session Timer & Queue"
                  aria-label="Open Session Queue"
                >
                  <Timer className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{sessionActive ? 'Live' : 'Session'}</span>
                  {sessionActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  )}
                </button>

                <button
                  onClick={onToggleSpoilerFree}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    spoilerFree
                      ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-700 dark:text-indigo-300'
                      : 'hud-btn text-slate-600 dark:text-slate-300'
                  }`}
                  title={spoilerFree ? 'Spoiler-Free Mode ON' : 'Spoiler-Free Mode OFF'}
                >
                  {spoilerFree ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{spoilerFree ? 'Spoiler-Free' : 'Spoilers On'}</span>
                </button>

                <button
                  onClick={onToggleCompact}
                  className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    compactMode
                      ? 'bg-sky-500/15 border-sky-500/30 text-sky-700 dark:text-sky-300'
                      : 'hud-btn text-slate-600 dark:text-slate-300'
                  }`}
                  title={compactMode ? 'Compact Mode ON' : 'Compact Mode OFF'}
                >
                  {compactMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  <span className="hidden md:inline">Compact</span>
                </button>

                <button
                  onClick={() => {
                    const next = !soundEnabled;
                    onToggleSound();
                    if (next) playSfx('toggleOn', true);
                  }}
                  className={`hud-btn flex h-8 w-8 items-center justify-center rounded-xl transition ${
                    soundEnabled
                      ? 'text-[#008ca3] dark:text-[#00f0ff]'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                  aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                  title={soundEnabled ? 'Cyberpunk SFX: ON' : 'Cyberpunk SFX: OFF'}
                >
                  {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>

                <button
                  onClick={onCycleTheme}
                  className="hud-btn flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300"
                  aria-label={`Theme: ${theme}`}
                  title={`Theme: ${theme} (click to cycle)`}
                >
                  <ThemeIcon className="h-3.5 w-3.5" />
                </button>

                {/* Clean overflow menu on mobile & tablet (< lg) so headers never truncate at 768px */}
                <div className="relative lg:hidden">
                  <button
                    onClick={() => setMoreMenuOpen((v) => !v)}
                    className="hud-btn flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300"
                    aria-label="More navigation"
                    title="More"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                  {moreMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMoreMenuOpen(false)} />
                      <div role="menu" aria-label="More navigation" className="hud-panel-strong absolute right-0 mt-2 w-48 rounded-2xl p-1.5 z-50 space-y-0.5 animate-fade-up">
                        {(
                          [
                            ['guides', 'Complete Guides', BookOpen],
                            ['missables', 'Save Strategy', Save],
                            ['journal', 'Journal & History', NotebookPen],
                            ['settings', 'Settings', Settings],
                          ] as const
                        ).map(([id, label, Icon]) => (
                          <button
                            key={id}
                            role="menuitem"
                            onClick={() => {
                              onNavigate(id);
                              setMoreMenuOpen(false);
                            }}
                            className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-left transition ${
                              activeSection === id
                                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                                : 'text-slate-700 dark:text-slate-200 hover:bg-slate-500/10'
                            }`}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{label}</span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {!cloudUser && cloudStatus !== 'connecting' && (
              <div className="mx-3.5 sm:mx-6 mb-2 flex flex-wrap items-center justify-between gap-2 border border-[#c7a800]/50 dark:border-[#fcee0a]/45 bg-[#fcee0a]/10 px-3.5 py-2 text-xs text-zinc-900 dark:text-[#fcee0a]">
                <span className="font-mono text-[11px]">
                  NOT SIGNED IN // Progress is session-only until you sign in with Google.
                </span>
                <button
                  onClick={onCloudSignIn}
                  className="cp-btn-primary px-3 py-1 text-[11px]"
                >
                  Sign in with Google
                </button>
              </div>
            )}

            {storageError && (
              <div className="mx-3.5 sm:mx-6 mb-2 rounded-xl border border-rose-500/30 bg-rose-500/12 px-3.5 py-2 text-xs text-rose-700 dark:text-rose-200">
                {storageError}
              </div>
            )}
          </header>

          {/* Page Content */}
          <main className="flex-1 px-3.5 sm:px-6 lg:px-8 pt-5 pb-28 lg:pb-12 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Floating Dock */}
      <nav className="lg:hidden fixed bottom-2.5 inset-x-3 z-40 safe-bottom">
        <div className="hud-panel-strong rounded-2xl px-1.5 py-1.5 flex items-center justify-around">
          {MOBILE_PRIMARY.map((id) => {
            const item = NAV_ITEMS.find((n) => n.id === id)!;
            const Icon = item.icon;
            const active = activeSection === id;
            return (
              <button
                key={id}
                onClick={() => {
                  playSfx('nav');
                  onNavigate(id);
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 cp-cut-sm px-3 py-1.5 min-w-[58px] transition-all duration-150 active:scale-95 ${
                  active
                    ? 'bg-[#fcee0a] text-[#07080c] shadow-[0_0_12px_rgba(252,238,10,0.4)]'
                    : 'text-zinc-500 dark:text-[#00f0ff]/75'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-[10px] font-semibold leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
