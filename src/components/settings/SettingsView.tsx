/*
 * ============================================================================
 * FILE: src/components/settings/SettingsView.tsx — Liquid Glass Settings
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
import type { NavSection, ThemeMode, TrackerState, VisualThemeId } from '../../types';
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
import { formatDateTime, formatNumber } from '../../utils/format';
import { exportStateAsJson, validateBackupJson } from '../../utils/storage';
import { ConfirmModal } from '../common/ConfirmModal';
import { GlassBadge } from '../common/GlassBadge';
import {
  GlassChip,
  GlassSegmentedControl,
  GlassToggle,
  triggerHaptic,
} from '../ui/LiquidGlass';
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
  const [pendingImport, setPendingImport] = useState<{
    state: TrackerState;
    summary: { trophies: number; checklist: number; journal: number; savedAt: string };
  } | null>(null);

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
      if ('caches' in window) await caches.delete('gta6-tiles-v1');
      setTileCacheStats({ count: 0, max: tileCacheStats?.max ?? 2500 });
      onNotify('Map cache cleared', 'Cached map tiles were removed safely.', 'info');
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
    themeFilter === 'All' ? VISUAL_THEMES : VISUAL_THEMES.filter((t) => t.group === themeFilter);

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
    str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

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
  h2 { font-size: 14px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top: 22px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #e2e8f0; }
  .box { display:inline-block; width:12px; height:12px; border:1px solid #64748b; border-radius:3px; vertical-align:middle; }
</style></head><body>
<h1>GTA VI — Remaining Completion Checklist</h1>
<div class="meta">Generated ${new Date().toLocaleString()} · ${remainingChecklist.length} Story 100% items remaining · ${remainingTrophies.length} Trophies remaining</div>
<h2>Remaining Story 100% (${remainingChecklist.length})</h2>
<table><thead><tr><th></th><th>#</th><th>Requirement</th><th>Progress</th><th>Weight</th></tr></thead><tbody>
${remainingChecklist.map((c) => `<tr><td><span class="box"></span></td><td>${c.officialOrder}</td><td>${escapeHtml(c.name)}</td><td>${formatNumber(state.checklist[c.id]?.current ?? 0, c.isCurrency)} / ${formatNumber(c.requiredCount, c.isCurrency)}</td><td>${c.weightPercent}%</td></tr>`).join('')}
</tbody></table>
<h2>Remaining PS5 Trophies (${remainingTrophies.length})</h2>
<table><thead><tr><th></th><th>Grade</th><th>Trophy</th><th>How to Unlock</th></tr></thead><tbody>
${remainingTrophies.map((t) => `<tr><td><span class="box"></span></td><td style="text-transform:uppercase;font-weight:600">${escapeHtml(t.grade)}</td><td><strong>${escapeHtml(t.name)}</strong></td><td>${escapeHtml(t.unlockExplanation)}</td></tr>`).join('')}
</tbody></table>
</body></html>`;

    const win = window.open('', '_blank', 'width=900,height=720');
    if (!win) {
      onNotify('Popup blocked', 'Allow popups to open the printable summary.', 'warning');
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
    <div className="space-y-4">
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

      {/* Focus: 100% Completion vs Platinum Trophy — one toggle, shared progress */}
      <section className="glass-card p-5">
        <h2 className="text-base font-bold tracking-tight">Focus</h2>
        <p className="text-xs text-[var(--text-muted)]">
          One switch reprioritises the whole app. Progress is shared either way — nothing is lost switching.
        </p>
        <div className="divide-y divide-[var(--border-hairline)]">
          <GlassToggle
            label="Platinum Trophy focus"
            description={
              state.settings.focusMode === 'platinum'
                ? 'On: Home, Fast, Sweep, Map & Trophies guide you to the Platinum first.'
                : 'Off: app focuses on 100% completion. Turn on to chase trophies first.'
            }
            checked={state.settings.focusMode === 'platinum'}
            onChange={(val) => {
              onUpdateSettings({ focusMode: val ? 'platinum' : 'completion' });
              onNotify(
                val ? 'Platinum focus on' : '100% completion focus on',
                val
                  ? 'Fast, Sweep, Map and Trophies now prioritise trophy progress.'
                  : 'Back to full 100% completion prioritisation.',
                'info',
              );
            }}
          />
        </div>
      </section>

      <section className="glass-card p-5">
        <h2 className="text-base font-bold tracking-tight">Coach</h2>
        <p className="text-xs text-[var(--text-muted)]">
          On-device analysis only — no AI service, no API, works offline. Learns your pace per category,
          watches fatigue/burnout, predicts ETAs and reprioritises Fast, Sweep and Map as you tick or skip.
        </p>
        <div className="divide-y divide-[var(--border-hairline)]">
          <GlassToggle
            label="Coach engine"
            description={state.settings.coachEnabled !== false
              ? 'On: Coach card, alerts, session plan and burnout protection active.'
              : 'Off: no Coach analysis or automatic reprioritising.'}
            checked={state.settings.coachEnabled !== false}
            onChange={(val) => {
              onUpdateSettings({ coachEnabled: val });
              onNotify(val ? 'Coach on' : 'Coach off', val ? 'Live on-device analysis resumed.' : 'Coach card and alerts hidden.', 'info');
            }}
          />
        </div>
      </section>

      {/* Appearance & Glass Tint Presets */}
      <section className="glass-card p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold tracking-tight">Appearance</h2>
            <p className="text-xs text-[var(--text-muted)]">
              First-class light &amp; dark frosted glass across every screen.
            </p>
          </div>
          {canUndo && (
            <button onClick={onUndo} className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[var(--accent-primary-ink)]">
              <Undo2 className="h-3.5 w-3.5" /> Undo
            </button>
          )}
        </div>

        <GlassSegmentedControl<ThemeMode>
          fullWidth
          ariaLabel="Color scheme"
          value={state.settings.theme}
          onChange={(mode) => onUpdateSettings({ theme: mode })}
          options={[
            { value: 'light', label: 'Light', icon: <Sun className="h-3.5 w-3.5" /> },
            { value: 'dark', label: 'Dark', icon: <Moon className="h-3.5 w-3.5" /> },
            { value: 'system', label: 'System', icon: <Monitor className="h-3.5 w-3.5" /> },
          ]}
        />

        {/* Gradient / Tint Presets */}
        <div className="pt-3 border-t border-[var(--border-hairline)] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-[var(--accent-primary-ink)]" />
              <span className="text-sm font-semibold">Glass Tint Preset</span>
            </div>
            <GlassBadge tone="platinum">
              <Check className="h-3 w-3" /> {activeThemeMeta.name}
            </GlassBadge>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(['All', 'Vibrant', 'Warm', 'Minimal'] as const).map((grp) => (
              <GlassChip
                key={grp}
                active={themeFilter === grp}
                label={grp}
                count={grp === 'All' ? VISUAL_THEMES.length : VISUAL_THEMES.filter((t) => t.group === grp).length}
                onClick={() => setThemeFilter(grp)}
              />
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Glass Tint Presets">
            {filteredThemes.map((t) => {
              const active = activeVisualTheme === t.id;
              const p = t.preview;
              const bg = isDarkActive ? p.bgDark : p.bgLight;
              const mesh = isDarkActive ? p.meshDark : p.meshLight;
              const border = isDarkActive ? p.borderDark : p.borderLight;

              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    triggerHaptic('light');
                    playSfx('toggleOn');
                    onUpdateSettings({ visualTheme: t.id });
                    onNotify(`Preset: ${t.name}`, t.tagline, 'info');
                  }}
                  className={`group text-left p-2 rounded-[22px] border transition-all active:scale-[0.97] ${
                    active
                      ? 'border-[var(--border-strong)] bg-[var(--accent-soft-primary)] shadow-sm'
                      : 'border-[var(--border-hairline)] bg-[var(--glass-well-bg)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div
                    className="relative h-20 w-full overflow-hidden rounded-[16px] p-2.5 flex flex-col justify-between"
                    style={{
                      backgroundColor: bg,
                      backgroundImage: mesh,
                      border: `1px solid ${border}`,
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="h-5 w-5 rounded-full shadow-sm border border-white/40"
                        style={{ background: p.primary }}
                      />
                      <div className="flex -space-x-1">
                        <span className="h-3.5 w-3.5 rounded-full border border-white/40" style={{ background: p.secondary }} />
                        <span className="h-3.5 w-3.5 rounded-full border border-white/40" style={{ background: p.accent }} />
                      </div>
                    </div>
                    <div
                      className="h-6 rounded-xl backdrop-blur-md px-2 flex items-center justify-between"
                      style={{
                        background: isDarkActive ? p.surfaceDark : p.surfaceLight,
                        border: `1px solid ${border}`,
                      }}
                    >
                      <span
                        className="text-[11px] font-semibold truncate"
                        style={{ color: isDarkActive ? '#f8fafc' : '#0f172a' }}
                      >
                        {t.name}
                      </span>
                      {active && (
                        <Check
                          className="h-3 w-3 shrink-0"
                          style={{ color: isDarkActive ? '#ffffff' : p.primary }}
                        />
                      )}
                    </div>
                  </div>
                  <div className="mt-1.5 px-1">
                    <div className="text-[11px] text-[var(--text-muted)] line-clamp-1">{t.tagline}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preferences Toggles */}
        <div className="divide-y divide-[var(--border-hairline)] pt-1 border-t border-[var(--border-hairline)]">
          <GlassToggle
            label="Checklist ↔ Trophy Auto-Sync"
            description="Automatically updates linked trophies when checklist targets are met."
            checked={state.settings.autoSyncEnabled}
            onChange={(val) => onUpdateSettings({ autoSyncEnabled: val })}
          />
          <GlassToggle
            label="Spoiler-Free Mode"
            description="Blurs hidden trophy details until you tap to reveal."
            checked={state.settings.spoilerFree}
            onChange={(val) => onUpdateSettings({ spoilerFree: val })}
          />
          <GlassToggle
            label="Compact Mode"
            description="Tighter spacing for fast one-handed updates."
            checked={state.settings.compactMode}
            onChange={(val) => onUpdateSettings({ compactMode: val })}
          />
          <GlassToggle
            label="Celebrations"
            description="Confetti modal when completing 100% or earning Platinum."
            checked={state.settings.celebrationsEnabled}
            onChange={(val) => onUpdateSettings({ celebrationsEnabled: val })}
          />
          <GlassToggle
            label="Sound Effects"
            description="Subtle synthesized UI audio feedback."
            checked={state.settings.soundEnabled !== false}
            onChange={(val) => {
              onUpdateSettings({ soundEnabled: val });
              if (val) playSfx('toggleOn', true);
            }}
          />
          <GlassToggle
            label="High Contrast"
            description="Strengthens borders and label contrast across all presets."
            checked={Boolean(state.settings.highContrast)}
            onChange={(val) => onUpdateSettings({ highContrast: val })}
          />
          <GlassToggle
            label="Reduced Transparency"
            description="Uses solid frosted surfaces instead of backdrop blur."
            checked={Boolean(state.settings.reducedTransparency)}
            onChange={(val) => onUpdateSettings({ reducedTransparency: val })}
          />
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-medium">Text Size</div>
              <div className="text-xs text-[var(--text-muted)]">Scales typography cleanly.</div>
            </div>
            <GlassSegmentedControl<'sm' | 'md' | 'lg'>
              ariaLabel="Text size"
              value={state.settings.fontSize ?? 'md'}
              onChange={(sz) => onUpdateSettings({ fontSize: sz })}
              options={[
                { value: 'sm', label: 'S' },
                { value: 'md', label: 'M' },
                { value: 'lg', label: 'L' },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {onNavigate && (
            <>
              <button onClick={() => onNavigate('gallery')} className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5" /> Design System
              </button>
              <button onClick={() => onNavigate('legal')} className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold">
                <Scale className="h-3.5 w-3.5" /> Legal &amp; Privacy
              </button>
            </>
          )}
          <button onClick={() => playSfx('complete', true)} className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold">
            <Volume2 className="h-3.5 w-3.5" /> Test Sound
          </button>
          <button onClick={onRunAutoSync} className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[var(--accent-secondary-ink)]">
            <RefreshCw className="h-3.5 w-3.5" /> Sync Trophies
          </button>
        </div>
      </section>

      {/* Backups, Print & Reset */}
      <section className="glass-card p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <HardDrive className="h-5 w-5 text-[var(--accent-secondary-ink)]" />
            <div>
              <h2 className="text-base font-bold tracking-tight">Backups &amp; Data</h2>
              <p className="text-xs text-[var(--text-muted)]">Export JSON snapshots, print remaining items, or reset.</p>
            </div>
          </div>
          <GlassBadge tone={cloudError ? 'danger' : 'success'}>
            {cloudError ? 'Sync issue' : `Saved ${formatDateTime(state.lastSavedAt)}`}
          </GlassBadge>
        </div>

        {unsavedChangesSinceExport && state.history.length > 0 && (
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
            <span>New changes since your last JSON export.</span>
            <button
              onClick={() => {
                exportStateAsJson(state);
                onMarkExported();
                onNotify('Backup exported', 'Saved JSON snapshot to downloads.', 'success');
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
              onNotify('Backup exported', 'Saved JSON snapshot to downloads.', 'success');
            }}
            className="glass-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
          <button onClick={() => fileRef.current?.click()} className="glass-pill inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold">
            <Upload className="h-3.5 w-3.5" /> Import JSON
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleFileChange} className="hidden" />
          <button onClick={handlePrintRemaining} className="glass-pill inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold">
            <Printer className="h-3.5 w-3.5" /> Print PDF
          </button>
          <button onClick={() => void handleClearTileCache()} className="glass-pill inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)]">
            <Trash2 className="h-3.5 w-3.5" /> Clear Map Cache{tileCacheStats ? ` (${tileCacheStats.count})` : ''}
          </button>
        </div>

        <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Reset</div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setResetTarget('checklist')} className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium hover:text-rose-500">
              <RotateCcw className="h-3.5 w-3.5" /> Story 100%
            </button>
            <button onClick={() => setResetTarget('trophies')} className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium hover:text-rose-500">
              <RotateCcw className="h-3.5 w-3.5" /> Trophies
            </button>
            <button onClick={() => setResetTarget('journal')} className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium hover:text-rose-500">
              <RotateCcw className="h-3.5 w-3.5" /> Journal
            </button>
            <button
              onClick={() => setResetTarget('all')}
              className="rounded-full border border-rose-500/30 bg-rose-500/12 px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 transition"
            >
              Reset Everything
            </button>
          </div>
        </div>
      </section>

      <div className="text-center space-y-1 py-2 text-xs text-[var(--text-muted)]">
        <div>GTA VI Tracker · v{APP_VERSION} · {activeThemeMeta.name} · {SW_CACHE_NAME}</div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span>Created by <strong className="text-[var(--text-primary)] font-semibold">Nikunj Saraf</strong></span>
          <a href="https://www.instagram.com/nikunj.saraf.22/" target="_blank" rel="noopener noreferrer" className="text-[var(--accent-primary-ink)] hover:underline">Instagram</a>
          <a href="https://github.com/nikunjsaraf-oss/GTA-6-Tracker" target="_blank" rel="noopener noreferrer" className="text-[var(--accent-primary-ink)] hover:underline">GitHub</a>
        </div>
      </div>

      <ConfirmModal
        open={resetTarget !== null}
        title={resetTarget === 'all' ? 'Reset entire tracker?' : `Reset ${resetTarget ?? ''}?`}
        message={
          resetTarget === 'all'
            ? 'This clears all Story 100% progress, Trophy unlocks, notes, bookmarks, history, and journal entries. You can click Undo right after.'
            : `This clears all progress in your ${resetTarget} section. You can click Undo right after.`
        }
        confirmLabel="Yes, Reset"
        onConfirm={() => {
          if (resetTarget) onResetSection(resetTarget);
          setResetTarget(null);
        }}
        onCancel={() => setResetTarget(null)}
      />

      <ConfirmModal
        open={pendingImport !== null}
        title="Restore backup?"
        message={
          pendingImport
            ? `Backup from ${formatDateTime(pendingImport.summary.savedAt)} contains ${pendingImport.summary.trophies}/55 trophies, ${pendingImport.summary.checklist}/35 Story 100% goals, and ${pendingImport.summary.journal} journal entries.`
            : ''
        }
        confirmLabel="Restore"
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
