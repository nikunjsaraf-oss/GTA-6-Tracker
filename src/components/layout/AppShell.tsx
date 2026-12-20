import { useState, type ReactNode } from 'react';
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
  Monitor,
} from 'lucide-react';
import type { NavSection, ThemeMode } from '../../types';
import type { TrackerAnalytics } from '../../utils/progress';
import type { CloudSyncStatus } from '../../hooks/useCloudSync';
import type { User } from 'firebase/auth';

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
  sectionTag?: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'checklist', label: 'Story 100%', shortLabel: '100%', sectionTag: '01', icon: CheckSquare },
  { id: 'trophies', label: 'Platinum Trophies', shortLabel: 'Trophies', sectionTag: '02', icon: Trophy },
  { id: 'map', label: 'Interactive Map', shortLabel: 'Map', icon: MapIcon },
  { id: 'planner', label: 'Cleanup Planner', shortLabel: 'Planner', icon: TrendingUp },
  { id: 'guides', label: 'Complete Guides', shortLabel: 'Guides', sectionTag: '03', icon: BookOpen },
  { id: 'missables', label: 'Save Strategy', shortLabel: 'Saves', icon: Save },
  { id: 'journal', label: 'Journal & History', shortLabel: 'Journal', icon: NotebookPen },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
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

  return (
    <div className="relative min-h-screen">
      <div className="ambient-backdrop" aria-hidden="true" />

      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Glass Sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-68 xl:w-72 shrink-0 p-4 pr-0 sticky top-0 h-screen">
          <div className="glass-panel flex flex-col h-full rounded-[28px] p-4">
            {/* Brand */}
            <button
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-3 px-2 py-2 text-left rounded-2xl hover:bg-slate-500/8 transition"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500/20 via-fuchsia-500/20 to-sky-500/25 border border-white/25 font-black tracking-tighter text-base text-rose-500 dark:text-rose-300">
                VI
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold tracking-tight leading-tight">GTA VI Companion</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Platinum & 100% Tracker</div>
              </div>
            </button>

            {/* Primary Search Trigger */}
            <button
              onClick={onOpenSearch}
              className="glass-pill mt-4 flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400"
            >
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                Search anything…
              </span>
              <kbd className="rounded-md border border-slate-500/20 bg-slate-500/8 px-1.5 py-0.5 text-[10px] font-medium">
                ⌘K
              </kbd>
            </button>

            {/* Navigation */}
            <nav className="mt-5 flex-1 space-y-1 overflow-y-auto no-scrollbar">
              {NAV_ITEMS.map((item) => {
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
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-500/10'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      {item.sectionTag && (
                        <span
                          className={`text-[10px] font-semibold opacity-60 tabular-nums ${
                            active ? 'text-white/75 dark:text-slate-950/60' : ''
                          }`}
                        >
                          {item.sectionTag}
                        </span>
                      )}
                      {badge && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                            active
                              ? 'bg-white/20 text-white dark:bg-slate-950/12 dark:text-slate-900'
                              : item.id === 'missables'
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                                : 'bg-slate-500/12 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Quick Stats Footer */}
            <div className="mt-3 pt-3 border-t border-slate-500/15 space-y-2">
              <div className="flex items-center justify-between px-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>Story 100%</span>
                <span className="font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                  {analytics.story100WeightedPercent.toFixed(1)}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-500/15 overflow-hidden mx-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-500"
                  style={{ width: `${Math.min(100, analytics.story100WeightedPercent)}%` }}
                />
              </div>
              <div className="flex items-center justify-between px-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                <span>Platinum</span>
                <span className="font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                  {analytics.trophiesUnlocked}/{analytics.trophiesTotal}
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-500/15 overflow-hidden mx-2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 transition-all duration-500"
                  style={{ width: `${Math.min(100, analytics.trophiesPercent)}%` }}
                />
              </div>
              <div className="pt-2 px-1">
                {cloudUser ? (
                  <div className="w-full flex items-center gap-1.5 rounded-2xl bg-white/5 border border-white/10 px-2.5 py-2">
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
                          className="h-6 w-6 rounded-full shrink-0"
                        />
                      ) : (
                        <Cloud className="h-4 w-4 text-emerald-400 shrink-0" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[11px] font-semibold leading-tight">
                          {cloudUser.displayName || cloudUser.email}
                        </div>
                        <div className="text-[10px] leading-tight text-emerald-400 flex items-center gap-1">
                          {cloudStatus === 'syncing' || cloudStatus === 'connecting' ? (
                            <>
                              <Loader2 className="h-2.5 w-2.5 animate-spin" /> Syncing…
                            </>
                          ) : cloudStatus === 'offline' ? (
                            <span className="text-amber-400">Offline (local)</span>
                          ) : cloudStatus === 'error' ? (
                            <span className="text-rose-400">Sync error</span>
                          ) : cloudStatus === 'conflict' ? (
                            <span className="text-amber-300">Resolve conflict</span>
                          ) : (
                            'Cloud synced'
                          )}
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={onCloudSyncNow}
                      disabled={cloudStatus === 'syncing' || cloudStatus === 'connecting'}
                      className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition shrink-0 disabled:opacity-50"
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
                    className="w-full flex items-center justify-center gap-1.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 px-2.5 py-2 text-[11px] font-semibold transition"
                  >
                    <CloudOff className="h-3.5 w-3.5 text-sky-400" />
                    Sign in to Sync
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Glass Header */}
          <header className="sticky top-0 z-30 px-3 sm:px-6 pt-3">
            <div className="glass-panel rounded-2xl px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="lg:hidden flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500/20 to-sky-500/20 border border-white/20 text-xs font-black text-rose-500 dark:text-rose-300 shrink-0"
                  aria-label="Go to Dashboard"
                >
                  VI
                </button>
                <div className="min-w-0">
                  <h1 className="text-sm sm:text-base font-semibold tracking-tight truncate">
                    {NAV_ITEMS.find((n) => n.id === activeSection)?.label ?? 'Dashboard'}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  onClick={onOpenSearch}
                  className="glass-pill lg:hidden flex h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300"
                  aria-label="Global search"
                  title="Search"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>

                <button
                  onClick={onOpenCheatSheet}
                  className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-300"
                  title="Quick-Reference Guide"
                  aria-label="Open Reference Guide"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Codes</span>
                </button>

                <button
                  onClick={onOpenSession}
                  className={`relative inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition ${
                    sessionActive
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-700 dark:text-emerald-300'
                      : 'glass-pill text-slate-600 dark:text-slate-300'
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
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition ${
                    spoilerFree
                      ? 'bg-indigo-500/15 border-indigo-500/25 text-indigo-700 dark:text-indigo-300'
                      : 'glass-pill text-slate-600 dark:text-slate-300'
                  }`}
                  title={spoilerFree ? 'Spoiler-Free Mode ON' : 'Spoiler-Free Mode OFF'}
                >
                  {spoilerFree ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{spoilerFree ? 'Spoiler-Free' : 'Spoilers On'}</span>
                </button>

                <button
                  onClick={onToggleCompact}
                  className={`hidden sm:inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition ${
                    compactMode
                      ? 'bg-sky-500/15 border-sky-500/25 text-sky-700 dark:text-sky-300'
                      : 'glass-pill text-slate-600 dark:text-slate-300'
                  }`}
                  title={compactMode ? 'Compact Mode ON' : 'Compact Mode OFF'}
                >
                  {compactMode ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  <span className="hidden md:inline">Compact</span>
                </button>

                <button
                  onClick={onCycleTheme}
                  className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300"
                  aria-label={`Theme: ${theme}`}
                  title={`Theme: ${theme} (click to cycle)`}
                >
                  <ThemeIcon className="h-3.5 w-3.5" />
                </button>

                {/* Tablet-only inline quick links (sm..lg) */}
                <button
                  onClick={() => onNavigate('guides')}
                  className="glass-pill hidden sm:flex lg:hidden h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300"
                  aria-label="Complete Guides"
                  title="Complete Guides"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                </button>

                <button
                  onClick={() => onNavigate('missables')}
                  className="glass-pill hidden sm:flex lg:hidden h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300"
                  aria-label="Save Strategy"
                  title="Manual Save Strategy"
                >
                  <Save className="h-3.5 w-3.5" />
                </button>

                <button
                  onClick={() => onNavigate('journal')}
                  className="glass-pill hidden sm:flex lg:hidden h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300"
                  aria-label="Journal"
                  title="Journal & History"
                >
                  <NotebookPen className="h-3.5 w-3.5" />
                </button>

                <button
                  onClick={() => onNavigate('settings')}
                  className="glass-pill hidden sm:flex lg:hidden h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300"
                  aria-label="Settings"
                  title="Settings"
                >
                  <Settings className="h-3.5 w-3.5" />
                </button>

                {/* Mobile-only clean overflow menu (< sm) so header never crowds or collides */}
                <div className="relative sm:hidden">
                  <button
                    onClick={() => setMoreMenuOpen((v) => !v)}
                    className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-slate-600 dark:text-slate-300"
                    aria-label="More navigation"
                    title="More"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                  {moreMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMoreMenuOpen(false)} />
                      <div className="glass-panel-strong absolute right-0 mt-2 w-48 rounded-2xl p-1.5 z-50 space-y-0.5 animate-fade-up">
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

            {storageError && (
              <div className="mt-2 rounded-2xl border border-rose-500/30 bg-rose-500/12 px-3.5 py-2 text-xs text-rose-700 dark:text-rose-200 backdrop-blur-md">
                {storageError}
              </div>
            )}
          </header>

          {/* Page Content */}
          <main className="flex-1 px-3 sm:px-6 pt-4 pb-28 lg:pb-10 max-w-6xl w-full mx-auto">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Floating Glass Bottom Tab Bar */}
      <nav className="lg:hidden fixed bottom-2.5 inset-x-3 z-40 safe-bottom">
        <div className="glass-panel-strong rounded-[26px] px-1.5 py-1.5 flex items-center justify-around">
          {MOBILE_PRIMARY.map((id) => {
            const item = NAV_ITEMS.find((n) => n.id === id)!;
            const Icon = item.icon;
            const active = activeSection === id;
            return (
              <button
                key={id}
                onClick={() => onNavigate(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-2xl px-3 py-1.5 min-w-[58px] transition ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-[10px] font-medium leading-none">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
