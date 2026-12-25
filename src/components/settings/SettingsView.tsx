/*
 * ============================================================================
 * FILE: src/components/settings/SettingsView.tsx — App Settings, Backups & Reset
 * ============================================================================
 * In plain English:
 *   Controls how the app looks, sounds, and manages your cloud-synced data:
 *     - Google Sign-In & instant Firebase Cloud Sync card.
 *     - Appearance (Light / Dark / System), 9 Visual Themes, Auto-Sync,
 *       Spoiler-Free, Compact Mode, Celebrations, and HUD Sound Effects.
 *     - Export/Import JSON backups (safely validated and capped at 2 MB).
 *     - Printable PDF summary of remaining Story 100% & Trophy items.
 *     - Reset buttons (with confirmation dialogs and instant Undo support).
 *     - Creator attribution (Nikunj Saraf · Instagram & GitHub).
 * ============================================================================
 */
import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  HardDrive,
  Monitor,
  Moon,
  Palette,
  Printer,
  RefreshCw,
  RotateCcw,
  Scale,
  Sparkles,
  Sun,
  Trash2,
  Undo2,
  Upload,
  Volume2,
} from 'lucide-react';
import type { NavSection } from '../../types';
import {
  DEFAULT_VISUAL_THEME,
  VISUAL_THEME_MAP,
  VISUAL_THEMES,
  type VisualThemeMeta,
} from '../../constants/themes';
import { APP_VERSION, SW_CACHE_NAME } from '../../constants/version';
import { playSfx } from '../../utils/sfx';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { TROPHIES } from '../../data/trophies';
import type { ThemeMode, TrackerState, VisualThemeId } from '../../types';
import { formatDateTime, formatNumber } from '../../utils/format';
import {
  exportStateAsJson,
  validateBackupJson,
} from '../../utils/storage';
import { ConfirmModal } from '../common/ConfirmModal';
import { GlassBadge } from '../common/GlassBadge';
import { CloudSyncCard } from './CloudSyncCard';
import type { CloudSyncStatus } from '../../hooks/useCloudSync';
import type { User } from 'firebase/auth';

interface SettingsViewProps {
  state: TrackerState;
  canUndo: boolean;
  onUndo: () => void;
  onUpdateSettings: (patch: Partial<TrackerState['settings']>) => void;
  onRunAutoSync: () => void;
  onMarkExported: () => void;
  onImportState: (incoming: TrackerState) => void;
  onResetSection: (section: 'checklist' | 'trophies' | 'journal' | 'all') => void;
  onNotify: (title: string, detail?: string, tone?: 'info' | 'success' | 'warning') => void;
  cloudUser: User | null;
  cloudStatus: CloudSyncStatus;
  cloudLastSyncedAt: string | null;
  cloudError: string | null;
  onCloudSignIn: () => void;
  onCloudSignOut: () => void;
  onCloudSyncNow: () => void;
  onCloudDeleteCopy: () => void;
  onNavigate?: (section: NavSection) => void;
}

export function SettingsView({
  state,
  canUndo,
  onUndo,
  onUpdateSettings,
  onRunAutoSync,
  onMarkExported,
  onImportState,
  onResetSection,
  onNotify,
  cloudUser,
  cloudStatus,
  cloudLastSyncedAt,
  cloudError,
  onCloudSignIn,
  onCloudSignOut,
  onCloudSyncNow,
  onCloudDeleteCopy,
  onNavigate,
}: SettingsViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [themeFilter, setThemeFilter] = useState<'All' | VisualThemeMeta['group']>('All');
  const [tileCacheStats, setTileCacheStats] = useState<{ count: number; max: number } | null>(null);
  const [resetTarget, setResetTarget] = useState<'checklist' | 'trophies' | 'journal' | 'all' | null>(null);

  useEffect(() => {
    const sw = navigator.serviceWorker?.controller;
    if (!sw) return;
    const ch = new MessageChannel();
    ch.port1.onmessage = (e) => {
      if (e.data?.ok && typeof e.data.count === 'number') {
        setTileCacheStats({ count: e.data.count, max: e.data.max ?? 2500 });
      }
    };
    sw.postMessage({ type: 'GET_TILE_CACHE_STATS' }, [ch.port2]);
  }, []);

  const handleClearTileCache = async () => {
    try {
      const sw = navigator.serviceWorker?.controller;
      if (sw) {
        await new Promise<void>((resolve) => {
          const ch = new MessageChannel();
          ch.port1.onmessage = () => resolve();
          sw.postMessage({ type: 'CLEAR_TILE_CACHE' }, [ch.port2]);
          window.setTimeout(resolve, 600);
        });
      }
      if ('caches' in window) {
        await caches.delete('gta6-tiles-v1');
      }
      setTileCacheStats({ count: 0, max: tileCacheStats?.max ?? 2500 });
      onNotify('Map cache cleared', 'Cached map tiles were removed safely. Your progress is untouched.', 'info');
    } catch {
      onNotify('Could not clear cache', 'Please try again.', 'warning');
    }
  };
  const activeVisualTheme: VisualThemeId = state.settings.visualTheme ?? DEFAULT_VISUAL_THEME;
  const activeThemeMeta = VISUAL_THEME_MAP[activeVisualTheme] ?? VISUAL_THEMES[0];
  const isDarkActive =
    state.settings.theme === 'dark' ||
    (state.settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
  const filteredThemes =
    themeFilter === 'All'
      ? VISUAL_THEMES
      : VISUAL_THEMES.filter((t) => t.group === themeFilter);
  const [pendingImport, setPendingImport] = useState<{
    state: TrackerState;
    summary: { trophies: number; checklist: number; journal: number; savedAt: string };
  } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      onNotify('File too large', 'Backup JSON must be 2 MB or smaller.', 'warning');
      e.target.value = '';
      return;
    }
    try {
      const text = await file.text();
      const result = validateBackupJson(text);
      if (!result.valid || !result.state || !result.summary) {
        onNotify('Invalid backup file', result.error ?? 'JSON validation failed.', 'warning');
      } else {
        setPendingImport({ state: result.state, summary: result.summary });
      }
    } catch {
      onNotify('Failed to read file', 'Please choose a valid JSON backup.', 'warning');
    } finally {
      e.target.value = '';
    }
  };

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const handlePrintRemaining = () => {
    const remainingChecklist = [...CHECKLIST_ITEMS]
      .sort((a, b) => a.officialOrder - b.officialOrder)
      .filter((c) => !state.checklist[c.id]?.completed);
    const remainingTrophies = TROPHIES.filter((t) => !state.trophies[t.id]?.unlocked);

    const html = `<!doctype html><html><head><title>GTA VI — Remaining Checklist</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; color: #0f172a; padding: 28px; max-width: 820px; margin: 0 auto; }
  h1 { font-size: 20px; margin-bottom: 4px; }
  .meta { font-size: 12px; color: #64748b; margin-bottom: 18px; }
  h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top: 22px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #e2e8f0; }
  th { font-size: 11px; color: #475569; }
  .box { display:inline-block; width:12px; height:12px; border:1px solid #64748b; border-radius:2px; vertical-align:middle; }
</style></head><body>
<h1>GTA VI — Remaining Completion Checklist</h1>
<div class="meta">Generated ${new Date().toLocaleString()} · ${remainingChecklist.length} Story 100% items remaining · ${remainingTrophies.length} Trophies remaining</div>
<h2>Remaining Story 100% (${remainingChecklist.length})</h2>
<table><thead><tr><th></th><th>#</th><th>Requirement</th><th>Progress</th><th>Weight</th></tr></thead><tbody>
${remainingChecklist
  .map(
    (c) =>
      `<tr><td><span class="box"></span></td><td>${c.officialOrder}</td><td>${escapeHtml(c.name)}</td><td>${formatNumber(state.checklist[c.id]?.current ?? 0, c.isCurrency)} / ${formatNumber(c.requiredCount, c.isCurrency)}</td><td>${c.weightPercent}%</td></tr>`
  )
  .join('')}
</tbody></table>
<h2>Remaining PS5 Trophies (${remainingTrophies.length})</h2>
<table><thead><tr><th></th><th>Grade</th><th>Trophy</th><th>How to Unlock</th></tr></thead><tbody>
${remainingTrophies
  .map(
    (t) =>
      `<tr><td><span class="box"></span></td><td style="text-transform:uppercase;font-weight:600">${escapeHtml(t.grade)}</td><td><strong>${escapeHtml(t.name)}</strong></td><td>${escapeHtml(t.unlockExplanation)}</td></tr>`
  )
  .join('')}
</tbody></table>
</body></html>`;

    const win = window.open('', '_blank', 'width=900,height=720');
    if (!win) {
      onNotify('Popup blocked', 'Allow popups to open the printable PDF summary.', 'warning');
      return;
    }
    win.opener = null;
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    window.setTimeout(() => win.print(), 250);
  };

  const unsavedChangesSinceExport =
    !state.settings.lastExportedAt ||
    new Date(state.lastSavedAt).getTime() - new Date(state.settings.lastExportedAt).getTime() > 5000;

  return (
    <div className="space-y-4 animate-fade-up">
      <CloudSyncCard
        user={cloudUser}
        status={cloudStatus}
        lastSyncedAt={cloudLastSyncedAt}
        errorMsg={cloudError}
        onSignIn={onCloudSignIn}
        onSignOut={onCloudSignOut}
        onSyncNow={onCloudSyncNow}
        onDeleteCloudCopy={onCloudDeleteCopy}
      />

      {/* Appearance & Preferences */}
      <section className="hud-panel rounded-[26px] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Appearance &amp; Preferences</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All preferences sync instantly with your Google Cloud save.
            </p>
          </div>
          {canUndo && (
            <button
              onClick={onUndo}
              className="hud-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-sky-600 dark:text-sky-300"
            >
              <Undo2 className="h-3.5 w-3.5" /> Undo Last Reset/Import
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium">Appearance</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Choose Light, Dark, or follow system.</div>
          </div>
          <div className="hud-well inline-flex rounded-full p-1 gap-1">
            {(
              [
                ['light', 'Light', Sun],
                ['dark', 'Dark', Moon],
                ['system', 'System', Monitor],
              ] as [ThemeMode, string, typeof Sun][]
            ).map(([mode, label, Icon]) => (
              <button
                key={mode}
                onClick={() => onUpdateSettings({ theme: mode })}
                className={`inline-flex items-center gap-1.5 rounded-[var(--radius-btn)] px-3 py-1.5 text-xs font-medium transition ${
                  state.settings.theme === mode
                    ? 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Theme Gallery */}
        <div className="pt-3 border-t border-[var(--border-hairline)] space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-[var(--accent-primary-ink)]" />
              <div>
                <div className="text-sm font-medium">Visual Theme</div>
                <div className="text-xs text-[var(--text-muted)]">
                  Transforms colors, typography, card corners, shadows, and textures across every screen.
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-[var(--radius-well)] border border-[var(--border-strong)] bg-[var(--accent-soft-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-primary-ink)]">
              <Check className="h-3 w-3" />
              {activeThemeMeta.name}
            </span>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Gaming', 'Retro', 'Clean'] as const).map((grp) => {
              const selected = themeFilter === grp;
              const count = grp === 'All' ? VISUAL_THEMES.length : VISUAL_THEMES.filter((t) => t.group === grp).length;
              return (
                <button
                  key={grp}
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    setThemeFilter(grp);
                  }}
                  className={`rounded-[var(--radius-btn)] border px-2.5 py-1 text-[11px] font-semibold transition ${
                    selected
                      ? 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] border-transparent'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {grp} <span className="opacity-70">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Theme Swatch Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3" role="radiogroup" aria-label="Visual Theme">
            {filteredThemes.map((t) => {
              const active = activeVisualTheme === t.id;
              const p = t.preview;
              const bg = isDarkActive ? p.bgDark : p.bgLight;
              const surface = isDarkActive ? p.surfaceDark : p.surfaceLight;
              const border = isDarkActive ? p.borderDark : p.borderLight;
              const cutClip = p.cut
                ? 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))'
                : undefined;

              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    playSfx('toggleOn');
                    onUpdateSettings({ visualTheme: t.id });
                    onNotify(`Theme: ${t.name}`, t.tagline, 'info');
                  }}
                  className={`group text-left p-2.5 transition-all duration-150 rounded-[var(--radius-well)] border ${
                    active
                      ? 'border-[var(--border-strong)] bg-[var(--accent-soft-primary)] ring-2 ring-[var(--cp-yellow)]/40'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)]/60 hover:border-[var(--border-strong)] hover:-translate-y-0.5'
                  }`}
                >
                  {/* Miniature Live Preview */}
                  <div
                    className="relative h-20 w-full overflow-hidden p-2.5 flex flex-col justify-between transition-transform duration-150 group-hover:scale-[1.01]"
                    style={{
                      background: bg,
                      border: `${p.borderWidth ?? '1px'} solid ${border}`,
                      borderRadius: p.radius,
                      clipPath: cutClip,
                      boxShadow: p.shadow,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="inline-flex h-5 w-5 items-center justify-center text-[9px] font-bold"
                          style={{
                            background: p.primary,
                            color: t.id === 'minimalistic' || t.id === 'mario' || t.id === 'gta' || t.id === 'synthwave' || t.id === 'professional' || t.id === 'standard' ? '#ffffff' : '#0b0e14',
                            borderRadius: p.radius === '0px' ? '0px' : '4px',
                            fontFamily: p.fontFamily,
                          }}
                        >
                          VI
                        </span>
                        <span
                          className="text-[11px] font-bold tracking-tight"
                          style={{
                            color: isDarkActive ? '#f8fafc' : '#0f172a',
                            fontFamily: p.fontFamily,
                          }}
                        >
                          {t.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.primary }} />
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.secondary }} />
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.accent }} />
                      </div>
                    </div>

                    <div
                      className="p-1.5 space-y-1"
                      style={{
                        background: surface,
                        border: `1px solid ${border}`,
                        borderRadius: p.radius === '0px' ? '0px' : '6px',
                      }}
                    >
                      <div className="h-1.5 w-4/5 overflow-hidden" style={{ background: isDarkActive ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)', borderRadius: p.radius === '0px' ? '0px' : '999px' }}>
                        <div className="h-full w-3/4" style={{ background: p.primary }} />
                      </div>
                      <div className="h-1.5 w-3/5 overflow-hidden" style={{ background: isDarkActive ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)', borderRadius: p.radius === '0px' ? '0px' : '999px' }}>
                        <div className="h-full w-2/3" style={{ background: p.secondary }} />
                      </div>
                    </div>

                    {active && (
                      <span
                        className="absolute bottom-2 right-2 inline-flex h-4 w-4 items-center justify-center rounded-full shadow"
                        style={{ background: p.primary, color: t.id === 'mario' || t.id === 'gta' || t.id === 'synthwave' || t.id === 'professional' || t.id === 'standard' || t.id === 'minimalistic' ? '#ffffff' : '#0b0e14' }}
                        aria-hidden="true"
                      >
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  {/* Card Caption */}
                  <div className="mt-2 px-0.5 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate" style={{ fontFamily: p.fontFamily }}>
                        {t.name}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)] line-clamp-1">
                        {t.tagline}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-[var(--radius-well)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[9px] text-[var(--text-muted)]">
                      {t.group}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-slate-500/12">
          <ToggleRow
            label="Checklist ↔ Trophy Auto-Sync"
            description="Automatically updates linked trophy counters and unlocks trophies (e.g., Whip It Good, The Shootist, Maximum Withdrawal, A Long Road) as checklist numbers reach targets."
            checked={state.settings.autoSyncEnabled}
            onChange={(val) => onUpdateSettings({ autoSyncEnabled: val })}
          />
          <ToggleRow
            label="Spoiler-Free Mode"
            description="Blurs descriptions and walkthroughs for the 28 hidden trophies until you reveal each one."
            checked={state.settings.spoilerFree}
            onChange={(val) => onUpdateSettings({ spoilerFree: val })}
          />
          <ToggleRow
            label="Compact Mode"
            description="Tighter cards for fast one-handed updates while actively playing."
            checked={state.settings.compactMode}
            onChange={(val) => onUpdateSettings({ compactMode: val })}
          />
          <ToggleRow
            label="Milestone Celebrations"
            description="Show celebration modal upon achieving 100% Story Completion or the Platinum trophy."
            checked={state.settings.celebrationsEnabled}
            onChange={(val) => onUpdateSettings({ celebrationsEnabled: val })}
          />
          <ToggleRow
            label="HUD Sound Effects"
            description="Synthesized Web Audio UI feedback for tabs, counters, trophy unlocks, and contract completions (zero external downloads)."
            checked={state.settings.soundEnabled !== false}
            onChange={(val) => {
              onUpdateSettings({ soundEnabled: val });
              if (val) playSfx('toggleOn', true);
            }}
          />
          <ToggleRow
            label="High Contrast Mode"
            description="Strengthens borders and text contrast across every theme for easier sunlit or couch readability."
            checked={Boolean(state.settings.highContrast)}
            onChange={(val) => onUpdateSettings({ highContrast: val })}
          />
          <ToggleRow
            label="Reduced Transparency"
            description="Replaces frosted-glass blurs with crisp solid surfaces (also respects your device setting automatically)."
            checked={Boolean(state.settings.reducedTransparency)}
            onChange={(val) => onUpdateSettings({ reducedTransparency: val })}
          />
          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium">Text Size</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Scales typography independently of Compact Mode.
              </div>
            </div>
            <div className="inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] p-1 gap-1">
              {(['sm', 'md', 'lg'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onUpdateSettings({ fontSize: sz })}
                  className={`rounded-lg px-3 py-1 text-xs font-bold uppercase transition ${
                    (state.settings.fontSize ?? 'md') === sz
                      ? 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--hover-btn-bg)]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-2">
          {onNavigate && (
            <>
              <button
                onClick={() => onNavigate('gallery')}
                className="hud-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5" /> Design Gallery
              </button>
              <button
                onClick={() => onNavigate('legal')}
                className="hud-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold"
              >
                <Scale className="h-3.5 w-3.5" /> Legal &amp; Policies
              </button>
            </>
          )}
        </div>

        <div className="mt-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] p-3 text-xs text-[var(--text-secondary)] space-y-1">
          <div className="font-bold text-[var(--text-primary)]">What&apos;s New in v{APP_VERSION}</div>
          <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
            <li><strong>Complete Map Overhaul:</strong> 10 Yoga/Meditation spots, 29 WAiNK locations, Stunts, Underwater, regional hubs, County Filter with polygon highlight &amp; camera persistence.</li>
            <li><strong>Liquid Glass UI &amp; Play Mode:</strong> One-thumb iPhone companion, frosted-glass design gallery, S/M/L font size, high-contrast &amp; reduced-transparency modes.</li>
            <li><strong>DSA &amp; Speed:</strong> Quadtree/hash-grid clustering, 2-opt TSP routing, fuzzy Trie Cmd+K search, LRU cache, and lazy-loaded route bundles.</li>
            <li><strong>Co-Pilot &amp; Compliance:</strong> Next Best Thing card, Almost There trophies, Weekly Pace ETA, 1080×1920 Share Card, Legal page &amp; <code>security.txt</code>.</li>
          </ul>
        </div>

        <div className="pt-1 flex flex-wrap gap-2">
          <button
            onClick={() => playSfx('complete', true)}
            className="hud-btn inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-[var(--accent-secondary-ink)]"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Test HUD SFX
          </button>
          <button
            onClick={onRunAutoSync}
            className="hud-btn inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-sky-600 dark:text-sky-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync Checklist → Trophies Now
          </button>
        </div>
      </section>

      {/* Local Storage, Backup & Cross-Device Transfer */}
      <section className="hud-panel rounded-[26px] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <HardDrive className="h-5 w-5 text-sky-500" />
            <div>
              <h2 className="text-base font-bold tracking-tight">Cloud Backups, Print &amp; Reset</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Progress is synced instantly with Firebase Cloud. Export JSON backups or print your remaining checklist anytime.
              </p>
            </div>
          </div>
          <GlassBadge tone={cloudError ? 'danger' : 'success'}>
            {cloudError ? 'Sync Issue' : `Saved · ${formatDateTime(state.lastSavedAt)}`}
          </GlassBadge>
        </div>

        {unsavedChangesSinceExport && state.history.length > 0 && (
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <span>
              You have changes since your last JSON export{state.settings.lastExportedAt ? ` (${formatDateTime(state.settings.lastExportedAt)})` : ''}.
            </span>
            <button
              onClick={() => {
                exportStateAsJson(state);
                onMarkExported();
                onNotify('Backup exported', 'Saved JSON snapshot to your downloads.', 'success');
              }}
              className="font-semibold underline"
            >
              Export now
            </button>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              exportStateAsJson(state);
              onMarkExported();
              onNotify('Backup exported', 'Saved JSON snapshot to your downloads.', 'success');
            }}
            className="inline-flex items-center gap-2 rounded-[var(--radius-btn)] bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] px-4 py-2 text-xs font-semibold hover:opacity-90 transition"
          >
            <Download className="h-3.5 w-3.5" />
            Export Backup (JSON)
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="hud-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Upload className="h-3.5 w-3.5" />
            Import Backup (JSON)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            onClick={handlePrintRemaining}
            className="hud-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Remaining (PDF)
          </button>

          <button
            onClick={() => void handleClearTileCache()}
            className="hud-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[var(--text-secondary)]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Map Cache{tileCacheStats ? ` (${tileCacheStats.count}/${tileCacheStats.max})` : ''}
          </button>
        </div>

        <div className="pt-3 border-t border-slate-500/12">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Reset Controls
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setResetTarget('checklist')}
              className="hud-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium hover:text-rose-600"
            >
              <RotateCcw className="h-3 w-3" /> Reset Story 100%
            </button>
            <button
              onClick={() => setResetTarget('trophies')}
              className="hud-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium hover:text-rose-600"
            >
              <RotateCcw className="h-3 w-3" /> Reset Trophies
            </button>
            <button
              onClick={() => setResetTarget('journal')}
              className="hud-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium hover:text-rose-600"
            >
              <RotateCcw className="h-3 w-3" /> Clear Journal
            </button>
            <button
              onClick={() => setResetTarget('all')}
              className="rounded-full border border-rose-500/35 bg-rose-500/12 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition"
            >
              Reset Entire Tracker
            </button>
          </div>
        </div>
      </section>

      <div className="text-center space-y-1.5 py-2 text-[11px] font-mono text-[var(--text-muted)]">
        <div>
          GTA VI Tracker · Build v{APP_VERSION} · Theme <code>{activeVisualTheme}</code> · Cache <code>{SW_CACHE_NAME}</code>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>Created by <strong className="text-[var(--text-primary)] font-semibold">Nikunj Saraf</strong></span>
          <a
            href="https://www.instagram.com/nikunj.saraf.22/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-secondary-ink)] hover:underline"
          >
            Instagram (@nikunj.saraf.22)
          </a>
          <a
            href="https://github.com/nikunjsaraf-oss/GTA-6-Tracker"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-secondary-ink)] hover:underline"
          >
            GitHub
          </a>
        </div>
      </div>

      {/* Confirm Reset Modal */}
      <ConfirmModal
        open={resetTarget !== null}
        title={
          resetTarget === 'all'
            ? 'Reset entire tracker?'
            : `Reset ${resetTarget ?? ''}?`
        }
        message={
          resetTarget === 'all'
            ? 'This will clear all Story 100% progress, Trophy unlocks, notes, bookmarks, history, and journal entries and sync the reset to your cloud save. You can click Undo right after.'
            : `This will clear all progress in your ${resetTarget} section and sync the reset to your cloud save. You can click Undo right after if needed.`
        }
        confirmLabel="Yes, Reset"
        onConfirm={() => {
          if (resetTarget) onResetSection(resetTarget);
          setResetTarget(null);
        }}
        onCancel={() => setResetTarget(null)}
      />

      {/* Confirm Import Overwrite Modal */}
      <ConfirmModal
        open={pendingImport !== null}
        title="Overwrite current progress?"
        message={
          pendingImport
            ? `This valid backup (saved ${formatDateTime(pendingImport.summary.savedAt)}) contains ${pendingImport.summary.trophies}/55 unlocked trophies, ${pendingImport.summary.checklist}/35 completed Story 100% requirements, and ${pendingImport.summary.journal} journal entries. Importing will replace your current cloud-synced progress.`
            : ''
        }
        confirmLabel="Restore Backup"
        destructive={false}
        onConfirm={() => {
          if (pendingImport) onImportState(pendingImport.state);
          setPendingImport(null);
        }}
        onCancel={() => setPendingImport(null)}
      />
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="py-3 flex items-center justify-between gap-4">
      <div>
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ${
          checked ? 'bg-sky-500' : 'bg-slate-400/35'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
