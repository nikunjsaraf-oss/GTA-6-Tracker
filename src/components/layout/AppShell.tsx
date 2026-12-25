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
  NotebookPen,
  Palette,
  RefreshCw,
  Save,
  Scale,
  Search,
  Settings,
  Smartphone,
  Sparkles,
  Sun,
  Timer,
  TrendingUp,
  Trophy,
  Volume2,
  VolumeX,
  X,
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
  visualThemeName: string;
  isCyberpunkTheme: boolean;
  onCycleTheme: () => void;
  onCycleVisualTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  analytics: TrackerAnalytics;
  syncError: string | null;
  cloudUser: User | null;
  authReady: boolean;
  isHydrating: boolean;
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
  { id: 'play', label: 'Play Mode', shortLabel: 'Play', subtitle: 'One-thumb iPhone companion', group: 'core', icon: Smartphone },
  { id: 'gallery', label: 'Design Gallery', shortLabel: 'Gallery', subtitle: 'Liquid Glass UI components', group: 'system', icon: Sparkles },
  { id: 'legal', label: 'Legal & Policies', shortLabel: 'Legal', subtitle: 'Disclaimer, privacy & licences', group: 'system', icon: Scale },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', subtitle: 'Cloud sync, backups & display', group: 'system', icon: Settings },
];

const MOBILE_PRIMARY: NavSection[] = ['dashboard', 'play', 'checklist', 'trophies', 'map'];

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
  visualThemeName,
  isCyberpunkTheme,
  onCycleTheme,
  onCycleVisualTheme,
  soundEnabled,
  onToggleSound,
  analytics,
  syncError,
  cloudUser,
  authReady,
  isHydrating,
  cloudStatus,
  onCloudSignIn,
  onCloudSyncNow,
  children,
}: AppShellProps) {
  const ThemeIcon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Close the mobile drawer on Escape and lock background scrolling while open
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileDrawerOpen]);
  const { scrollY, progress } = useScrollMetrics();
  const activeItem = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];

  const renderNavGroup = (group: 'core' | 'explore' | 'system', title: string) => {
    const items = NAV_ITEMS.filter((i) => i.group === group);
    return (
      <div className="space-y-0.5">
        <div className="px-3 pb-1 pt-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-secondary-ink)] opacity-80">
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
                  ? 'bg-[var(--accent-soft-primary)] text-[var(--accent-primary-ink)] border border-[var(--border-strong)]'
                  : 'border border-transparent text-slate-600 dark:text-slate-400 hover:bg-[var(--accent-soft-secondary)] hover:text-[var(--accent-secondary-ink)]'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] bg-[var(--cp-yellow)] shadow-[0_0_8px_var(--cp-glow-yellow)]"
                />
              )}
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                    active ? 'text-[var(--accent-primary-ink)]' : ''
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
                      active ? 'text-[var(--accent-primary-ink)] opacity-80' : 'text-zinc-400 dark:text-zinc-600'
                    }`}
                  >
                    {item.sectionTag}
                  </span>
                )}
                {badge && (
                  <span
                    className={`px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums border rounded-[var(--radius-well)] ${
                      active
                        ? 'border-[var(--border-strong)] bg-[var(--accent-soft-primary)] text-[var(--accent-primary-ink)]'
                        : 'border-[var(--border-hairline)] bg-[var(--accent-soft-secondary)] text-[var(--accent-secondary-ink)]'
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

      {/* Subtle Apple/Netflix-style background revalidation bar while syncing live cloud data */}
      {(cloudStatus === 'connecting' || cloudStatus === 'syncing' || isHydrating) && (
        <div className="sync-pulse-bar" aria-hidden="true" />
      )}

      {/* Apple-style Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full origin-left shadow-[0_0_10px_var(--cp-glow-cyan)] transition-transform duration-75"
          style={{ transform: `scaleX(${progress})`, background: 'var(--scroll-gradient)' }}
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
            <div className="flex h-9 w-9 items-center justify-center cp-cut-sm rounded-[var(--radius-btn)] bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] font-display font-bold tracking-tight text-lg shadow-[0_0_14px_var(--cp-glow-yellow)]">
              VI
            </div>
            <div className="min-w-0">
              <div className="font-display text-base font-bold uppercase tracking-wider leading-tight text-[var(--accent-primary-ink)]">
                GTA VI // OS
              </div>
              <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-secondary-ink)]">
                {isCyberpunkTheme ? 'LEONIDA NETRUNNER' : 'COMPLETION COMPANION'}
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
                  {isHydrating ? (
                    <span className="hud-skeleton h-3.5 w-11" aria-label="Loading Story 100%" />
                  ) : (
                    <span className="font-bold tabular-nums">
                      {analytics.story100WeightedPercent.toFixed(1)}%
                    </span>
                  )}
                </div>
                <div className="relative h-1.5 rounded-[var(--radius-well)] bg-zinc-500/20 overflow-hidden">
                  <div
                    className={`relative h-full bg-[var(--cp-red)] transition-all duration-500 ${isHydrating ? 'opacity-40' : ''}`}
                    style={{ width: `${isHydrating ? 100 : Math.min(100, analytics.story100WeightedPercent)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Platinum</span>
                  {isHydrating ? (
                    <span className="hud-skeleton h-3.5 w-11" aria-label="Loading Platinum progress" />
                  ) : (
                    <span className="font-bold tabular-nums">
                      {analytics.trophiesUnlocked}/{analytics.trophiesTotal}
                    </span>
                  )}
                </div>
                <div className="relative h-1.5 rounded-[var(--radius-well)] bg-zinc-500/20 overflow-hidden">
                  <div
                    className="relative h-full bg-[var(--cp-cyan)] transition-all duration-500"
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
            ) : !authReady ? (
              <div className="w-full flex items-center justify-center gap-2 rounded-[var(--radius-well)] bg-[var(--bg-surface-subtle)] border border-[var(--border-hairline)] px-3 py-2 text-xs text-[var(--text-muted)]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Connecting…</span>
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
                  className="lg:hidden flex h-8 w-8 items-center justify-center cp-cut-sm rounded-[var(--radius-btn)] bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] font-display text-sm font-bold shrink-0"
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

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Search button (mobile/tablet only; desktop rail already has Cmd+K search) */}
                <button
                  onClick={onOpenSearch}
                  className="hud-btn top-action-btn lg:hidden flex h-9 w-9 items-center justify-center text-[var(--accent-secondary-ink)]"
                  aria-label="Global search"
                  title="Search"
                >
                  <Search className="h-4 w-4" />
                </button>

                {/* Animated Hamburger menu trigger (mobile & tablet < lg) */}
                <button
                  onClick={() => {
                    playSfx(mobileDrawerOpen ? 'toggleOff' : 'nav');
                    setMobileDrawerOpen((v) => !v);
                  }}
                  className={`top-action-btn lg:hidden relative flex h-9 w-9 flex-col items-center justify-center gap-[5px] cp-cut-sm rounded-[var(--radius-btn)] border ${
                    mobileDrawerOpen
                      ? 'bg-[var(--accent-primary-btn)] border-[var(--border-strong)] text-[var(--accent-on-primary)] shadow-[0_0_14px_var(--cp-glow-yellow)]'
                      : 'hud-btn text-[var(--accent-primary-ink)] border-[var(--border-hairline)]'
                  }`}
                  aria-label={mobileDrawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  aria-expanded={mobileDrawerOpen}
                  aria-controls="mobile-hud-drawer"
                >
                  <span
                    className={`cp-hamburger-line h-[2px] w-4 rounded-full bg-current ${
                      mobileDrawerOpen ? 'translate-y-[7px] rotate-45' : ''
                    }`}
                  />
                  <span
                    className={`cp-hamburger-line h-[2px] w-3 self-end mr-[10px] rounded-full bg-current ${
                      mobileDrawerOpen ? 'opacity-0 scale-x-0' : ''
                    }`}
                  />
                  <span
                    className={`cp-hamburger-line h-[2px] w-4 rounded-full bg-current ${
                      mobileDrawerOpen ? '-translate-y-[7px] -rotate-45' : ''
                    }`}
                  />
                </button>

                {/* Desktop command bar quick actions (hidden on mobile/tablet; housed inside Hamburger Drawer instead!) */}
                <button
                  onClick={onOpenCheatSheet}
                  className="hud-btn top-action-btn hidden lg:inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300"
                  title="Quick-Reference Guide"
                  aria-label="Open Reference Guide"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Ref</span>
                </button>

                <button
                  onClick={onOpenSession}
                  className={`top-action-btn relative hidden lg:inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold ${
                    sessionActive
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                      : 'hud-btn text-slate-600 dark:text-slate-300'
                  }`}
                  title="Tonight's Session Timer & Queue"
                  aria-label="Open Session Queue"
                >
                  <Timer className="h-3.5 w-3.5" />
                  <span>{sessionActive ? 'Live' : 'Session'}</span>
                  {sessionActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  )}
                </button>

                <button
                  onClick={onToggleSpoilerFree}
                  className={`top-action-btn hidden lg:inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold ${
                    spoilerFree
                      ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-700 dark:text-indigo-300'
                      : 'hud-btn text-slate-600 dark:text-slate-300'
                  }`}
                  title={spoilerFree ? 'Spoiler-Free Mode ON' : 'Spoiler-Free Mode OFF'}
                >
                  {spoilerFree ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{spoilerFree ? 'Spoiler-Free' : 'Spoilers On'}</span>
                </button>

                <button
                  onClick={onToggleCompact}
                  className={`top-action-btn hidden lg:inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold ${
                    compactMode
                      ? 'bg-sky-500/15 border-sky-500/30 text-sky-700 dark:text-sky-300'
                      : 'hud-btn text-slate-600 dark:text-slate-300'
                  }`}
                  title={compactMode ? 'Compact Mode ON' : 'Compact Mode OFF'}
                >
                  {compactMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  <span>Compact</span>
                </button>

                <button
                  onClick={() => {
                    const next = !soundEnabled;
                    onToggleSound();
                    if (next) playSfx('toggleOn', true);
                  }}
                  className={`hud-btn top-action-btn hidden lg:flex h-8 w-8 items-center justify-center rounded-xl ${
                    soundEnabled
                      ? 'text-[var(--accent-secondary-ink)]'
                      : 'text-slate-400 dark:text-slate-600'
                  }`}
                  aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                  title={soundEnabled ? 'HUD SFX: ON' : 'HUD SFX: OFF'}
                >
                  {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                </button>

                <button
                  onClick={onCycleTheme}
                  className="hud-btn top-action-btn hidden lg:flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 dark:text-slate-300"
                  aria-label={`Theme: ${theme}`}
                  title={`Theme: ${theme} (click to cycle)`}
                >
                  <ThemeIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {authReady && !cloudUser && (
              <div className="mx-3.5 sm:mx-6 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-well)] border border-[var(--border-strong)] bg-[var(--accent-soft-primary)] px-3.5 py-2 text-xs text-[var(--accent-primary-ink)]">
                <span className="font-mono text-[11px]">
                  GUEST MODE // Saved locally on this device. Sign in to sync across devices.
                </span>
                <button
                  onClick={onCloudSignIn}
                  className="cp-btn-primary px-3 py-1 text-[11px]"
                >
                  Sign in with Google
                </button>
              </div>
            )}

            {syncError && (
              <div className="mx-3.5 sm:mx-6 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-2 text-xs text-rose-700 dark:text-rose-200">
                <span>{syncError}</span>
                {cloudUser && (
                  <button
                    onClick={onCloudSyncNow}
                    className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold hover:bg-rose-500/25 transition"
                  >
                    Retry Sync
                  </button>
                )}
              </div>
            )}
          </header>

          {/* Page Content */}
          <main className="flex-1 px-3.5 sm:px-6 lg:px-8 pt-5 pb-28 lg:pb-12 max-w-7xl w-full mx-auto">
            {children}
            <footer className="mt-10 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
              <span>Unofficial fan-made GTA VI tracker · Not affiliated with Rockstar Games.</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onNavigate('gallery')}
                  className="hover:text-[var(--accent-secondary-ink)] hover:underline"
                >
                  Design Gallery
                </button>
                <button
                  onClick={() => onNavigate('legal')}
                  className="hover:text-[var(--accent-secondary-ink)] hover:underline"
                >
                  Legal, Privacy &amp; Licences
                </button>
              </div>
            </footer>
          </main>
        </div>
      </div>

      {/* Animated Mobile / Tablet Slide-Over Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end" role="dialog" aria-modal="true" aria-label="Mobile navigation menu" id="mobile-hud-drawer">
          {/* Dark Scrim */}
          <div
            className="drawer-scrim-in fixed inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={() => {
              playSfx('toggleOff');
              setMobileDrawerOpen(false);
            }}
          />

          {/* Slide-Over HUD Panel */}
          <div className="drawer-panel-in relative z-10 flex h-full w-[86vw] max-w-[330px] flex-col bg-[var(--bg-rail)] border-l border-[var(--border-strong)] shadow-[-12px_0_40px_rgba(0,0,0,0.5)]">
            {/* Drawer Header */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-hairline)] px-4 py-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 items-center justify-center cp-cut-sm rounded-[var(--radius-btn)] bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] font-display text-sm font-bold shrink-0">
                  VI
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold uppercase tracking-wider text-[var(--accent-primary-ink)] leading-tight">
                    GTA VI // OS
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--accent-secondary-ink)]">
                    MENU TELEMETRY
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  playSfx('toggleOff');
                  setMobileDrawerOpen(false);
                }}
                className="hud-btn top-action-btn flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 dark:text-slate-300"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Drawer Body */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-4">
              {/* Live Progress Summary Card */}
              <div className="hud-well cp-cut-sm p-3 space-y-2 border border-[var(--border-hairline)]">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono text-[var(--accent-red-ink)] font-bold">01 // STORY 100%</span>
                  <span className="font-mono font-bold tabular-nums">{analytics.story100WeightedPercent.toFixed(1)}%</span>
                </div>
                <div className="h-1.5 rounded-[var(--radius-well)] bg-zinc-500/20 overflow-hidden">
                  <div className="h-full bg-[var(--cp-red)] transition-all duration-500" style={{ width: `${Math.min(100, analytics.story100WeightedPercent)}%` }} />
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="font-mono text-[var(--accent-secondary-ink)] font-bold">02 // PLATINUM</span>
                  <span className="font-mono font-bold tabular-nums">{analytics.trophiesUnlocked}/{analytics.trophiesTotal}</span>
                </div>
                <div className="h-1.5 rounded-[var(--radius-well)] bg-zinc-500/20 overflow-hidden">
                  <div className="h-full bg-[var(--cp-cyan)] transition-all duration-500" style={{ width: `${Math.min(100, analytics.trophiesPercent)}%` }} />
                </div>
              </div>

              {/* Full Navigation List with Staggered Entrance */}
              <div className="space-y-3">
                {(['core', 'explore', 'system'] as const).map((group, gi) => {
                  const title = group === 'core' ? 'Completion' : group === 'explore' ? 'World & Guides' : 'Workspace';
                  const items = NAV_ITEMS.filter((i) => i.group === group);
                  return (
                    <div key={group} className="space-y-0.5">
                      <div className="px-2 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-secondary-ink)] opacity-80">
                        // {title}
                      </div>
                      {items.map((item, idx) => {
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
                            style={{ animationDelay: `${(gi * 3 + idx) * 12}ms` }}
                            onClick={() => {
                              playSfx('nav');
                              onNavigate(item.id);
                              setMobileDrawerOpen(false);
                            }}
                            className={`drawer-item-stagger relative w-full flex items-center justify-between gap-2 px-3 py-2.5 text-[13px] font-medium cp-cut-sm rounded-[var(--radius-btn)] transition ${
                              active
                                ? 'bg-[var(--accent-soft-primary)] text-[var(--accent-primary-ink)] border border-[var(--border-strong)]'
                                : 'border border-transparent text-slate-700 dark:text-slate-300 hover:bg-[var(--accent-soft-secondary)]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[var(--accent-primary-ink)]' : ''}`} />
                              <span className="truncate">{item.label}</span>
                            </span>
                            {badge && (
                              <span className="font-mono text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded-[var(--radius-well)] border border-[var(--border-hairline)] bg-[var(--accent-soft-secondary)] text-[var(--accent-secondary-ink)]">
                                {badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>

              {/* Quick Controls Grid (Replaces crowded top bar buttons!) */}
              <div className="space-y-1.5 pt-1 border-t border-[var(--border-hairline)]">
                <div className="px-1 pt-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--accent-secondary-ink)] opacity-80">
                  // Quick Controls
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      onOpenCheatSheet();
                    }}
                    className="hud-btn top-action-btn flex items-center gap-2 px-3 py-2.5 text-left text-[11px] font-semibold text-amber-600 dark:text-amber-300"
                  >
                    <KeyRound className="h-3.5 w-3.5 shrink-0" />
                    <span>Ref Guide</span>
                  </button>

                  <button
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      onOpenSession();
                    }}
                    className={`top-action-btn flex items-center gap-2 border px-3 py-2.5 text-left text-[11px] font-semibold ${
                      sessionActive
                        ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-600 dark:text-emerald-300'
                        : 'hud-btn text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <Timer className="h-3.5 w-3.5 shrink-0" />
                    <span>{sessionActive ? 'Session Live' : 'Session'}</span>
                  </button>

                  <button
                    onClick={() => {
                      playSfx(spoilerFree ? 'toggleOff' : 'toggleOn');
                      onToggleSpoilerFree();
                    }}
                    className={`top-action-btn flex items-center gap-2 border px-3 py-2.5 text-left text-[11px] font-semibold ${
                      spoilerFree
                        ? 'bg-indigo-500/15 border-indigo-500/35 text-indigo-600 dark:text-indigo-300'
                        : 'hud-btn text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {spoilerFree ? <EyeOff className="h-3.5 w-3.5 shrink-0" /> : <Eye className="h-3.5 w-3.5 shrink-0" />}
                    <span>{spoilerFree ? 'Spoiler-Free' : 'Spoilers On'}</span>
                  </button>

                  <button
                    onClick={() => {
                      playSfx(compactMode ? 'toggleOff' : 'toggleOn');
                      onToggleCompact();
                    }}
                    className={`top-action-btn flex items-center gap-2 border px-3 py-2.5 text-left text-[11px] font-semibold ${
                      compactMode
                        ? 'bg-sky-500/15 border-sky-500/35 text-sky-600 dark:text-sky-300'
                        : 'hud-btn text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {compactMode ? <Minimize2 className="h-3.5 w-3.5 shrink-0" /> : <Maximize2 className="h-3.5 w-3.5 shrink-0" />}
                    <span>Compact</span>
                  </button>

                  <button
                    onClick={() => {
                      const next = !soundEnabled;
                      onToggleSound();
                      if (next) playSfx('toggleOn', true);
                    }}
                    className={`top-action-btn flex items-center gap-2 border rounded-[var(--radius-btn)] px-3 py-2.5 text-left text-[11px] font-semibold ${
                      soundEnabled
                        ? 'bg-[var(--accent-soft-secondary)] border-[var(--border-hairline)] text-[var(--accent-secondary-ink)]'
                        : 'hud-btn text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {soundEnabled ? <Volume2 className="h-3.5 w-3.5 shrink-0" /> : <VolumeX className="h-3.5 w-3.5 shrink-0" />}
                    <span>SFX: {soundEnabled ? 'ON' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={onCycleTheme}
                    className="hud-btn top-action-btn flex items-center gap-2 px-3 py-2.5 text-left text-[11px] font-semibold text-slate-700 dark:text-slate-200 capitalize"
                  >
                    <ThemeIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{theme}</span>
                  </button>

                  <button
                    onClick={onCycleVisualTheme}
                    className="col-span-2 hud-btn top-action-btn flex items-center justify-between gap-2 px-3 py-2.5 text-left text-[11px] font-semibold text-[var(--accent-primary-ink)]"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Palette className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">Theme: {visualThemeName}</span>
                    </span>
                    <span className="font-mono text-[9px] opacity-75 uppercase shrink-0">Tap to switch</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Cloud Sync Footer */}
            <div className="border-t border-[var(--border-hairline)] p-3.5 safe-bottom">
              {cloudUser ? (
                <div className="flex items-center gap-2 hud-well px-2.5 py-2">
                  <button
                    onClick={() => {
                      playSfx('nav');
                      onNavigate('settings');
                      setMobileDrawerOpen(false);
                    }}
                    className="flex flex-1 items-center gap-2 min-w-0 text-left"
                  >
                    {cloudUser.photoURL ? (
                      <img src={cloudUser.photoURL} alt="" referrerPolicy="no-referrer" className="h-6 w-6 rounded-full shrink-0" />
                    ) : (
                      <Cloud className="h-4 w-4 text-emerald-400 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[11px] font-semibold leading-tight">{cloudUser.displayName || cloudUser.email}</div>
                      <div className="text-[10px] leading-tight text-emerald-500 dark:text-emerald-400">
                        {cloudStatus === 'syncing' || cloudStatus === 'connecting' ? 'Syncing…' : cloudStatus === 'offline' ? 'Offline' : cloudStatus === 'error' ? 'Sync error' : 'Synced instantly'}
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={onCloudSyncNow}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-white transition"
                    aria-label="Sync Now"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${cloudStatus === 'syncing' ? 'animate-spin text-[var(--accent-secondary-ink)]' : ''}`} />
                  </button>
                </div>
              ) : !authReady ? (
                <div className="w-full flex items-center justify-center gap-2 rounded-[var(--radius-well)] bg-[var(--bg-surface-subtle)] border border-[var(--border-hairline)] py-2.5 text-xs text-[var(--text-muted)]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Connecting…</span>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onCloudSignIn();
                  }}
                  className="w-full cp-btn-primary py-2.5 text-xs flex items-center justify-center gap-2"
                >
                  <CloudOff className="h-3.5 w-3.5" />
                  Sign in with Google
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Floating Dock (safe-area aware for iPhone Safari & standalone PWA) */}
      <nav className="lg:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-40">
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
                className={`relative flex flex-col items-center justify-center gap-0.5 cp-cut-sm rounded-[var(--radius-btn)] px-3 py-1.5 min-w-[58px] transition-all duration-150 active:scale-95 ${
                  active
                    ? 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] shadow-[0_0_12px_var(--cp-glow-yellow)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--accent-secondary-ink)]'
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
