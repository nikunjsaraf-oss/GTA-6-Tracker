/*
 * ============================================================================
 * FILE: src/components/settings/SettingsView.tsx — App Settings, Backups & Reset
 * ============================================================================
 * In plain English:
 *   Controls how the app looks, sounds, and manages your cloud-synced data:
 *     - Google Sign-In & instant Firebase Cloud Sync card.
 *     - Theme (Light / Dark / System), Auto-Sync, Spoiler-Free, Compact Mode,
 *       Milestone Celebrations, and Cyberpunk HUD Sound Effects (+ Test button).
 *     - Export/Import JSON backups (safely validated and capped at 2 MB).
 *     - Printable PDF summary of remaining Story 100% & Trophy items.
 *     - Reset buttons (with confirmation dialogs and instant Undo support).
 *     - Session Milestone Snapshots (save/restore quick checkpoints).
 * ============================================================================
 */
import { useRef, useState } from 'react';
import {
  Camera,
  Download,
  HardDrive,
  Monitor,
  Moon,
  Printer,
  RefreshCw,
  RotateCcw,
  Sun,
  Trash2,
  Undo2,
  Upload,
  Volume2,
} from 'lucide-react';
import { playSfx } from '../../utils/sfx';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { TROPHIES } from '../../data/trophies';
import type { ThemeMode, TrackerState } from '../../types';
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
  storageError: string | null;
  canUndo: boolean;
  onUndo: () => void;
  onUpdateSettings: (patch: Partial<TrackerState['settings']>) => void;
  onRunAutoSync: () => void;
  onSaveSnapshot: (name: string) => void;
  onRestoreSnapshot: (id: string) => void;
  onDeleteSnapshot: (id: string) => void;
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
}

export function SettingsView({
  state,
  storageError,
  canUndo,
  onUndo,
  onUpdateSettings,
  onRunAutoSync,
  onSaveSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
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
}: SettingsViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [resetTarget, setResetTarget] = useState<'checklist' | 'trophies' | 'journal' | 'all' | null>(null);
  const [snapshotName, setSnapshotName] = useState('');
  const [restoreTargetId, setRestoreTargetId] = useState<string | null>(null);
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
      <section className="glass-panel rounded-[26px] p-5 space-y-4">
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
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-sky-600 dark:text-sky-300"
            >
              <Undo2 className="h-3.5 w-3.5" /> Undo Last Reset/Import
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium">Theme</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Choose Light, Dark, or follow system.</div>
          </div>
          <div className="glass-subtle inline-flex rounded-full p-1 gap-1">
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
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  state.settings.theme === mode
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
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
            label="Cyberpunk HUD Sound Effects"
            description="Synthesized Web Audio UI feedback for tabs, counters, trophy unlocks, and contract completions (zero external downloads)."
            checked={state.settings.soundEnabled !== false}
            onChange={(val) => {
              onUpdateSettings({ soundEnabled: val });
              if (val) playSfx('toggleOn', true);
            }}
          />
        </div>

        <div className="pt-1 flex flex-wrap gap-2">
          <button
            onClick={() => playSfx('complete', true)}
            className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-[#008ca3] dark:text-[#00f0ff]"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Test Cyberpunk SFX
          </button>
          <button
            onClick={onRunAutoSync}
            className="glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold text-sky-600 dark:text-sky-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync Checklist → Trophies Now
          </button>
        </div>
      </section>

      {/* Local Storage, Backup & Cross-Device Transfer */}
      <section className="glass-panel rounded-[26px] p-5 space-y-4">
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
          <GlassBadge tone={storageError ? 'danger' : 'success'}>
            {storageError ? 'Storage Issue' : `Saved · ${formatDateTime(state.lastSavedAt)}`}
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
            className="inline-flex items-center gap-2 rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-950 px-4 py-2 text-xs font-semibold hover:opacity-90 transition"
          >
            <Download className="h-3.5 w-3.5" />
            Export Backup (JSON)
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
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
            className="glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Remaining (PDF)
          </button>
        </div>

        <div className="pt-3 border-t border-slate-500/12">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Reset Controls
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setResetTarget('checklist')}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium hover:text-rose-600"
            >
              <RotateCcw className="h-3 w-3" /> Reset Story 100%
            </button>
            <button
              onClick={() => setResetTarget('trophies')}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium hover:text-rose-600"
            >
              <RotateCcw className="h-3 w-3" /> Reset Trophies
            </button>
            <button
              onClick={() => setResetTarget('journal')}
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium hover:text-rose-600"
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

      {/* Milestone Snapshots */}
      <section className="glass-panel rounded-[26px] p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <Camera className="h-5 w-5 text-indigo-500" />
          <div>
            <h2 className="text-base font-bold tracking-tight">Milestone Snapshots</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Save up to 10 session checkpoints before big cleanup sessions or edits.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveSnapshot(snapshotName);
            setSnapshotName('');
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            value={snapshotName}
            onChange={(e) => setSnapshotName(e.target.value)}
            aria-label="Snapshot label"
            placeholder="Snapshot label (e.g., 70.6% Post-Story Start)"
            className="glass-subtle flex-1 rounded-2xl px-3 py-2 text-xs outline-none placeholder:text-slate-400"
          />
          <button
            type="submit"
            className="rounded-full bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition shrink-0"
          >
            Save Snapshot
          </button>
        </form>

        {state.snapshots.length === 0 ? (
          <div className="glass-subtle rounded-2xl p-4 text-center text-xs text-slate-500 dark:text-slate-400">
            No snapshots saved yet.
          </div>
        ) : (
          <div className="space-y-2">
            {state.snapshots.map((sn) => (
              <div
                key={sn.id}
                className="glass-subtle rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{sn.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {sn.storyPercent.toFixed(1)}% Story · {sn.trophiesUnlocked}/55 Trophies · {formatDateTime(sn.createdAt)}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setRestoreTargetId(sn.id)}
                    className="glass-pill rounded-full px-3 py-1 text-[11px] font-medium text-sky-600 dark:text-sky-300"
                  >
                    Restore
                  </button>
                  <button
                    onClick={() => onDeleteSnapshot(sn.id)}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-rose-500/12 hover:text-rose-500"
                    aria-label={`Delete snapshot ${sn.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="text-center text-[11px] font-mono text-zinc-400 dark:text-[#00f0ff]/60 py-1">
        GTA VI // OS · Build v1.0.24 · Cache <code>gta6-tracker-v24</code>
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

      {/* Confirm Restore Snapshot Modal */}
      <ConfirmModal
        open={restoreTargetId !== null}
        title="Restore this snapshot?"
        message="This will replace your current active progress with the selected snapshot. You can still click Undo right after."
        confirmLabel="Restore Snapshot"
        destructive={false}
        onConfirm={() => {
          if (restoreTargetId) onRestoreSnapshot(restoreTargetId);
          setRestoreTargetId(null);
        }}
        onCancel={() => setRestoreTargetId(null)}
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
