/*
 * ============================================================================
 * FILE: src/components/layout/AppShell.tsx — Liquid Glass App Shell
 * ============================================================================
 * Phone-first Apple-grade navigation shell:
 *   - Living gradient-mesh ambient background (GPU transform-only drift).
 *   - Large-title collapsing header (34px hero title collapses smoothly into
 *     the compact frosted sticky bar on scroll).
 *   - Floating Liquid Glass bottom tab bar with sliding indicator & spring
 *     deformation, safe-area aware.
 *   - Frosted floating desktop sidebar rail.
 *   - Smooth background scale-down whenever a bottom sheet is open.
 * ============================================================================
 */
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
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
  Route,
  Volume2,
  VolumeX,
  X,
  Zap,
  Monitor,
  Menu,
} from 'lucide-react';
import { playSfx } from '../../utils/sfx';
import type { NavSection, ThemeMode } from '../../types';
import type { TrackerAnalytics } from '../../utils/progress';
import type { CloudSyncStatus } from '../../hooks/useCloudSync';
import type { User } from 'firebase/auth';
import { useScrollMetrics } from '../common/ScrollReveal';
import {
  GlassTabBar,
  triggerHaptic,
  useShellScaleEffect,
  type GlassTabItem,
} from '../ui/LiquidGlass';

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
  isCyberpunkTheme?: boolean;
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
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Overview', shortLabel: 'Home', subtitle: 'Progress & daily highlights', group: 'core', icon: LayoutDashboard },
  { id: 'fast', label: 'Fast 100%', shortLabel: 'Fast', subtitle: 'Highest % per minute optimizer', group: 'core', icon: Zap },
  { id: 'play', label: 'Play Mode', shortLabel: 'Play', subtitle: 'One-hand companion', group: 'core', icon: Smartphone },
  { id: 'checklist', label: 'Story 100%', shortLabel: '100%', subtitle: '35 weighted completion goals', group: 'core', icon: CheckSquare },
  { id: 'trophies', label: 'Trophies', shortLabel: 'Trophies', subtitle: 'All 55 PS5 trophies', group: 'core', icon: Trophy },
  { id: 'sweep', label: 'County Sweep', shortLabel: 'Sweep', subtitle: 'County-by-county, south to north', group: 'core', icon: Route },
  { id: 'map', label: 'Map', shortLabel: 'Map', subtitle: 'Interactive Leonida atlas', group: 'explore', icon: MapIcon },
  { id: 'planner', label: 'Planner', shortLabel: 'Planner', subtitle: 'Fastest path to completion', group: 'explore', icon: TrendingUp },
  { id: 'guides', label: 'Guides', shortLabel: 'Guides', subtitle: 'Story & trophy walkthroughs', group: 'explore', icon: BookOpen },
  { id: 'missables', label: 'Save Strategy', shortLabel: 'Saves', subtitle: '15-slot manual save plan', group: 'system', icon: Save },
  { id: 'journal', label: 'Journal', shortLabel: 'Journal', subtitle: 'Notes, history & bookmarks', group: 'system', icon: NotebookPen },
  { id: 'gallery', label: 'Design System', shortLabel: 'Gallery', subtitle: 'Liquid glass components', group: 'system', icon: Sparkles },
  { id: 'legal', label: 'Legal', shortLabel: 'Legal', subtitle: 'Privacy, licences & info', group: 'system', icon: Scale },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', subtitle: 'Themes, sync & backups', group: 'system', icon: Settings },
];

const MOBILE_TABS: GlassTabItem<NavSection>[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'fast', label: 'Fast', icon: Zap },
  { id: 'play', label: 'Play', icon: Smartphone },
  { id: 'checklist', label: '100%', icon: CheckSquare },
  { id: 'trophies', label: 'Trophy', icon: Trophy },
  { id: 'sweep', label: 'Sweep', icon: Route },
  { id: 'map', label: 'Map', icon: MapIcon },
];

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

  useShellScaleEffect(mobileDrawerOpen);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileDrawerOpen]);

  const { scrollY, progress } = useScrollMetrics();
  const activeItem = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];

  // Smooth large-title collapse metrics (0 → 1 across first 56px of scroll)
  const collapseT = Math.max(0, Math.min(1, (scrollY - 8) / 48));
  const isMapView = activeSection === 'map';

  const menuDrawerNode = mobileDrawerOpen ? (
    <div
      className="fixed inset-0 z-[920] flex justify-center pointer-events-none"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
    >
      <div
        className="pointer-events-auto drawer-scrim-in fixed inset-0 bg-slate-950/38 dark:bg-black/56 backdrop-blur-[3px]"
        onClick={() => {
          playSfx('toggleOff');
          setMobileDrawerOpen(false);
        }}
      />
      <div className="pointer-events-auto relative z-10 w-full max-w-[430px] flex justify-end h-full">
        <div className="drawer-panel-in flex h-full w-[88%] max-w-[348px] flex-col liquid-glass-sheet rounded-l-[30px] shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3.5 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-[12px] glass-primary text-xs font-bold shrink-0">
                VI
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-bold tracking-tight leading-tight">GTA VI Tracker</div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">All sections &amp; controls</div>
              </div>
            </div>
            <button
              onClick={() => {
                playSfx('toggleOff');
                setMobileDrawerOpen(false);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full glass-well text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Close menu"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5 pwa-scroll-contain">
            {/* Compact Progress Overview */}
            <div className="glass-well rounded-2xl p-3.5 grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Story 100%</div>
                <div className="text-xl font-bold tabular-nums mt-0.5">
                  {analytics.story100WeightedPercent.toFixed(1)}%
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(100, analytics.story100WeightedPercent)}%`, background: 'var(--accent-tertiary)' }}
                  />
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[var(--text-muted)]">Trophies</div>
                <div className="text-xl font-bold tabular-nums mt-0.5">
                  {analytics.trophiesUnlocked}/{analytics.trophiesTotal}
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.min(100, analytics.trophiesPercent)}%`, background: 'var(--accent-secondary)' }}
                  />
                </div>
              </div>
            </div>

            {/* Navigation Groups (>=48px targets) */}
            <div className="space-y-4">
              {(['core', 'explore', 'system'] as const).map((group, gi) => {
                const title = group === 'core' ? 'Completion' : group === 'explore' ? 'Explore' : 'Library';
                const items = NAV_ITEMS.filter((i) => i.group === group);
                return (
                  <div key={group} className="space-y-1">
                    <div className="px-2 text-[11px] font-semibold text-[var(--text-muted)]">
                      {title}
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
                          style={{ animationDelay: `${(gi * 3 + idx) * 14}ms` }}
                          onClick={() => {
                            triggerHaptic('light');
                            playSfx('nav');
                            onNavigate(item.id);
                            setMobileDrawerOpen(false);
                          }}
                          className={`drawer-item-stagger w-full min-h-[48px] flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-[14px] font-medium transition ${
                            active
                              ? 'bg-[var(--glass-tab-indicator)] text-[var(--accent-primary-ink)] font-semibold shadow-sm'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--hover-btn-bg)]'
                          }`}
                        >
                          <span className="flex items-center gap-3 min-w-0">
                            <Icon className="h-4.5 w-4.5 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {badge && (
                            <span className="text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-full bg-[var(--glass-well-bg)] text-[var(--text-muted)]">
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

            {/* Quick Controls (>=48px targets) */}
            <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
              <div className="px-2 text-[11px] font-semibold text-[var(--text-muted)]">
                Quick Controls
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onOpenCheatSheet();
                  }}
                  className="glass-well min-h-[48px] rounded-2xl flex items-center gap-2 px-3 py-2.5 text-xs font-semibold text-amber-600 dark:text-amber-300"
                >
                  <KeyRound className="h-4 w-4 shrink-0" />
                  Reference
                </button>
                <button
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    onOpenSession();
                  }}
                  className={`min-h-[48px] rounded-2xl border flex items-center gap-2 px-3 py-2.5 text-xs font-semibold ${
                    sessionActive
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
                      : 'glass-well'
                  }`}
                >
                  <Timer className="h-4 w-4 shrink-0" />
                  {sessionActive ? 'Live' : 'Session'}
                </button>
                <button
                  onClick={() => {
                    playSfx(spoilerFree ? 'toggleOff' : 'toggleOn');
                    onToggleSpoilerFree();
                  }}
                  className={`min-h-[48px] rounded-2xl border flex items-center gap-2 px-3 py-2.5 text-xs font-semibold ${
                    spoilerFree
                      ? 'bg-[var(--accent-soft-primary)] border-[var(--border-strong)] text-[var(--accent-primary-ink)]'
                      : 'glass-well'
                  }`}
                >
                  {spoilerFree ? <EyeOff className="h-4 w-4 shrink-0" /> : <Eye className="h-4 w-4 shrink-0" />}
                  {spoilerFree ? 'Spoiler-Free' : 'Spoilers'}
                </button>
                <button
                  onClick={onCycleTheme}
                  className="glass-well min-h-[48px] rounded-2xl flex items-center gap-2 px-3 py-2.5 text-xs font-semibold capitalize"
                >
                  <ThemeIcon className="h-4 w-4 shrink-0" />
                  {theme}
                </button>
                <button
                  onClick={() => {
                    const next = !soundEnabled;
                    onToggleSound();
                    if (next) playSfx('toggleOn', true);
                  }}
                  className="glass-well min-h-[48px] rounded-2xl flex items-center gap-2 px-3 py-2.5 text-xs font-semibold"
                >
                  {soundEnabled ? <Volume2 className="h-4 w-4 shrink-0" /> : <VolumeX className="h-4 w-4 shrink-0" />}
                  Sound {soundEnabled ? 'On' : 'Off'}
                </button>
                <button
                  onClick={() => {
                    playSfx(compactMode ? 'toggleOff' : 'toggleOn');
                    onToggleCompact();
                  }}
                  className={`min-h-[48px] rounded-2xl border flex items-center gap-2 px-3 py-2.5 text-xs font-semibold ${
                    compactMode
                      ? 'bg-[var(--accent-soft-secondary)] border-sky-500/30 text-[var(--accent-secondary-ink)]'
                      : 'glass-well'
                  }`}
                >
                  {compactMode ? <Minimize2 className="h-4 w-4 shrink-0" /> : <Maximize2 className="h-4 w-4 shrink-0" />}
                  Compact
                </button>
                <button
                  onClick={onCycleVisualTheme}
                  className="col-span-2 min-h-[48px] glass-well rounded-2xl flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold text-[var(--accent-primary-ink)]"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Palette className="h-4 w-4 shrink-0" />
                    <span className="truncate">Theme: {visualThemeName}</span>
                  </span>
                  <span className="text-[11px] font-medium opacity-70">Switch</span>
                </button>
              </div>
            </div>
          </div>

          {/* Cloud Sync Footer */}
          <div className="border-t border-[var(--border-hairline)] p-4 safe-bottom">
            {cloudUser ? (
              <div className="flex items-center gap-2 glass-well rounded-2xl px-3 py-2.5">
                <button
                  onClick={() => {
                    onNavigate('settings');
                    setMobileDrawerOpen(false);
                  }}
                  className="flex flex-1 items-center gap-2.5 min-w-0 text-left"
                >
                  {cloudUser.photoURL ? (
                    <img src={cloudUser.photoURL} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full shrink-0" />
                  ) : (
                    <Cloud className="h-4 w-4 text-emerald-500 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-semibold leading-tight">{cloudUser.displayName || cloudUser.email}</div>
                    <div className="text-[11px] leading-tight text-emerald-600 dark:text-emerald-400">
                      {cloudStatus === 'syncing' || cloudStatus === 'connecting' ? 'Syncing…' : cloudStatus === 'offline' ? 'Offline' : 'Synced'}
                    </div>
                  </div>
                </button>
                <button
                  onClick={onCloudSyncNow}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label="Sync Now"
                >
                  <RefreshCw className={`h-4 w-4 ${cloudStatus === 'syncing' ? 'animate-spin' : ''}`} />
                </button>
              </div>
            ) : !authReady ? (
              <div className="flex items-center justify-center gap-2 rounded-2xl glass-well px-3 py-3 text-xs text-[var(--text-muted)]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Connecting…</span>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileDrawerOpen(false);
                  onCloudSignIn();
                }}
                className="w-full min-h-[48px] glass-primary py-3 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <CloudOff className="h-4 w-4" />
                Sign in with Google
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="relative min-h-[100dvh]">
      {/* Living Gradient-Mesh Ambient Background */}
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="mesh-orb mesh-orb-1" />
        <div className="mesh-orb mesh-orb-2" />
        <div className="mesh-orb mesh-orb-3" />
        <div className="mesh-orb mesh-orb-4" />
      </div>

      {/* Background Cloud Sync Bar */}
      {(cloudStatus === 'connecting' || cloudStatus === 'syncing' || isHydrating) && (
        <div className="sync-pulse-bar" aria-hidden="true" />
      )}

      {/* Subtle Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full origin-left transition-transform duration-100"
          style={{
            transform: `scaleX(${progress})`,
            background: 'var(--scroll-gradient)',
            opacity: scrollY > 12 ? 0.85 : 0,
          }}
        />
      </div>

      {/* Phone-Only Centred Column Frame (desktop renders centred phone column over ambient mesh) */}
      <div className={`app-shell-frame phone-column mx-auto w-full max-w-[430px] flex flex-col md:border-x md:border-[var(--border-hairline)] md:shadow-[0_0_90px_-24px_rgba(15,23,42,0.38)] ${isMapView ? 'h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'}`}>
        {/* Slim header on Map (VI badge + title + menu, no search);
            collapsing large-title bar elsewhere. */}
        <header
          className={`sticky top-0 z-30 shrink-0 pt-[env(safe-area-inset-top)] bg-[var(--bg-canvas)] transition-colors duration-250 ${
            isMapView || collapseT > 0.12
              ? 'border-b border-[var(--border-hairline)] shadow-[0_8px_28px_-16px_rgba(15,23,42,0.22)]'
              : 'border-b border-transparent'
          }`}
        >
          <div className={`px-4 flex items-center justify-between gap-2 w-full ${isMapView ? 'h-12' : 'h-14'}`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => onNavigate('dashboard')}
                className="flex h-10 w-10 items-center justify-center rounded-[13px] glass-primary text-xs font-bold shrink-0 active:scale-95 transition"
                aria-label="Go to Overview"
              >
                VI
              </button>
              <span
                className="font-display text-[16px] font-bold tracking-tight truncate transition-all duration-200"
                style={{
                  opacity: isMapView ? 1 : collapseT,
                  transform: isMapView
                    ? 'translate3d(0,0,0)'
                    : `translate3d(0, ${(1 - collapseT) * 6}px, 0)`,
                }}
              >
                {activeItem.label}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {!isMapView && (
              <button
                onClick={() => {
                  triggerHaptic('light');
                  onOpenSearch();
                }}
                className="glass-pill top-action-btn flex h-11 w-11 items-center justify-center text-[var(--text-primary)]"
                aria-label="Search"
              >
                <Search className="h-4.5 w-4.5" />
              </button>
              )}
              <button
                onClick={() => {
                  triggerHaptic('light');
                  playSfx(mobileDrawerOpen ? 'toggleOff' : 'nav');
                  setMobileDrawerOpen((v) => !v);
                }}
                className="glass-pill top-action-btn flex h-11 w-11 items-center justify-center text-[var(--text-primary)]"
                aria-label={mobileDrawerOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileDrawerOpen}
              >
                {mobileDrawerOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>
        </header>

        {/* Page Content — on Map it fills between header and tab bar,
            edge to edge with no card, margins or rounding. */}
        <main className={isMapView ? 'flex-1 w-full min-h-0 pb-[calc(4.65rem+env(safe-area-inset-bottom))]' : 'flex-1 px-4 pt-1 pb-[calc(6.5rem+env(safe-area-inset-bottom))] w-full'}>
          {/* Collapsing Large Title Block (skipped on full-bleed Map) */}
          {!isMapView && (
            <div
              className="mb-5 pt-1 transition-all duration-200 origin-left"
              style={{
                opacity: 1 - collapseT * 0.85,
                transform: `translate3d(0, ${-collapseT * 10}px, 0) scale(${1 - collapseT * 0.04})`,
              }}
            >
              <h1 className="font-display text-[32px] font-bold leading-[1.08] tracking-[-0.03em] text-[var(--text-primary)]">
                {activeItem.label}
              </h1>
              <p className="mt-1 text-[13px] text-[var(--text-muted)] font-medium">
                {activeItem.subtitle}
              </p>
            </div>
          )}

          {/* Keyed Tab Content Transition */}
          <div key={activeSection} className={isMapView ? 'h-full' : 'tab-view-enter'}>
            {children}
          </div>

          {syncError && !isMapView && (
            <div className="mt-4 rounded-2xl border border-rose-500/25 bg-rose-500/12 backdrop-blur-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-700 dark:text-rose-200">
              <span>{syncError}</span>
              {cloudUser && (
                <button
                  onClick={onCloudSyncNow}
                  className="rounded-full bg-rose-500/20 px-3 py-1 font-semibold hover:bg-rose-500/30 transition"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {/* Slim Guest Mode Notice (rendered below hero content to guarantee zero CLS on auth resolve) */}
          {authReady && !cloudUser && !isMapView && (
            <div className="mt-6 glass-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Saved on this device. Sign in to sync.
                </span>
              </div>
              <button
                onClick={onCloudSignIn}
                className="glass-primary shrink-0 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold"
              >
                Sign In
              </button>
            </div>
          )}

          {!isMapView && (
            <footer className="mt-10 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
              <span>Unofficial fan-made companion · Not affiliated with Rockstar Games.</span>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => onNavigate('gallery')}
                  className="font-medium hover:text-[var(--text-primary)] transition"
                >
                  Design System
                </button>
                <button
                  onClick={() => onNavigate('legal')}
                  className="font-medium hover:text-[var(--text-primary)] transition"
                >
                  Privacy &amp; Legal
                </button>
              </div>
            </footer>
          )}
        </main>
      </div>

      {/* Portaled Menu Drawer */}
      {menuDrawerNode && (typeof document !== 'undefined' ? createPortal(menuDrawerNode, document.body) : menuDrawerNode)}

      {/* Floating Bottom Liquid Glass Tab Bar (visible on Map too) */}
      <GlassTabBar
        items={MOBILE_TABS}
        activeId={activeSection}
        onSelect={(id) => {
          playSfx('nav');
          onNavigate(id);
        }}
      />
    </div>
  );
}
