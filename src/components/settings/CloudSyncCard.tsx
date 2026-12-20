import { useState } from 'react';
import {
  AlertTriangle,
  Cloud,
  CloudOff,
  Loader2,
  LogOut,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type { CloudSyncStatus, SyncConflictInfo } from '../../hooks/useCloudSync';
import type { User } from 'firebase/auth';
import { formatDateTime } from '../../utils/format';

interface CloudSyncCardProps {
  user: User | null;
  status: CloudSyncStatus;
  lastSyncedAt: string | null;
  errorMsg: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSyncNow: () => void;
  onDeleteCloudCopy: () => void;
}

export function GoogleGLogo({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function CloudSyncCard({
  user,
  status,
  lastSyncedAt,
  errorMsg,
  onSignIn,
  onSignOut,
  onSyncNow,
  onDeleteCloudCopy,
}: CloudSyncCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const badge = (() => {
    switch (status) {
      case 'synced':
        return { label: 'Synced', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', icon: Cloud };
      case 'syncing':
      case 'connecting':
        return { label: status === 'connecting' ? 'Connecting…' : 'Syncing…', cls: 'bg-sky-500/15 text-sky-400 border-sky-500/30', icon: Loader2 };
      case 'offline':
        return { label: 'Offline (local)', cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30', icon: CloudOff };
      case 'conflict':
        return { label: 'Action needed', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30', icon: AlertTriangle };
      case 'error':
        return { label: 'Sync error', cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30', icon: AlertTriangle };
      default:
        return { label: 'Local only', cls: 'bg-slate-500/15 text-slate-400 border-slate-500/25', icon: CloudOff };
    }
  })();

  const BadgeIcon = badge.icon;

  return (
    <section className="glass-panel rounded-[26px] p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-400">
            <Cloud className="h-3.5 w-3.5" />
            Firebase Cloud Sync
          </div>
          <h3 className="mt-0.5 text-base font-bold">Google Sign-In &amp; Auto-Sync</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Automatically syncs Story 100%, trophies, notes, pins, and journal across iPhone, Android, and desktop — while staying 100% offline-capable.
          </p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${badge.cls}`}>
          <BadgeIcon className={`h-3 w-3 ${status === 'syncing' || status === 'connecting' ? 'animate-spin' : ''}`} />
          {badge.label}
        </span>
      </div>

      {!user ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-slate-500/8 border border-slate-500/15 p-4">
          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Sign in once on each device to replace manual JSON backups and sync codes with live real-time syncing.
          </div>
          <button
            onClick={onSignIn}
            disabled={status === 'connecting'}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-slate-900 border border-slate-200 px-4 py-2.5 text-xs font-semibold shadow-sm hover:scale-[1.02] transition shrink-0 disabled:opacity-60"
          >
            <GoogleGLogo className="h-4 w-4" />
            {status === 'connecting' ? 'Opening Google…' : 'Sign in with Google'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-slate-500/8 border border-slate-500/15 p-3.5">
            <div className="flex items-center gap-3 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border border-white/20 shrink-0"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500/20 text-sm font-bold text-sky-300 shrink-0">
                  {(user.displayName ?? user.email ?? 'U')[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{user.displayName || 'Google Account'}</div>
                <div className="truncate text-[11px] text-slate-400">
                  {user.email}
                  {lastSyncedAt ? ` · Last synced ${formatDateTime(lastSyncedAt)}` : ''}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                onClick={onSyncNow}
                disabled={status === 'syncing'}
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold hover:bg-white/15 transition"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${status === 'syncing' ? 'animate-spin' : ''}`} />
                Sync Now
              </button>
              <button
                onClick={onSignOut}
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          </div>

          {confirmDelete ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs">
              <span className="text-rose-200">
                Delete your cloud copy from Firebase? Progress on this device stays intact.
              </span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => {
                    onDeleteCloudCopy();
                    setConfirmDelete(false);
                  }}
                  className="rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white"
                >
                  Delete Cloud Copy
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="glass-pill rounded-full px-3 py-1 text-[11px]"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:underline"
              >
                <Trash2 className="h-3 w-3" /> Delete cloud save
              </button>
            </div>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}
    </section>
  );
}

export function CloudConflictModal({
  conflict,
  onChoose,
}: {
  conflict: SyncConflictInfo | null;
  onChoose: (choice: 'cloud' | 'local') => void;
}) {
  if (!conflict) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 backdrop-blur-md p-4">
      <div className="glass-panel-strong w-full max-w-md rounded-3xl p-5 border border-white/20 space-y-4 animate-fade-up">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold">Two different saves found</h3>
            <p className="mt-0.5 text-xs text-slate-400 leading-relaxed">
              Both this device and your Google account have saved progress. Choose which one to keep — the other will be updated to match.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-2xl bg-sky-500/10 border border-sky-500/30 p-3 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
              Google Cloud Save
            </div>
            <div className="text-sm font-bold tabular-nums">
              {conflict.cloud.summary.storyPercent.toFixed(1)}% Story · {conflict.cloud.summary.trophies}/55
            </div>
            <div className="text-[10px] text-slate-400">
              {formatDateTime(conflict.cloud.summary.savedAt)}
            </div>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/15 p-3 space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              This Device
            </div>
            <div className="text-sm font-bold tabular-nums">
              {conflict.localSummary.storyPercent.toFixed(1)}% Story · {conflict.localSummary.trophies}/55
            </div>
            <div className="text-[10px] text-slate-400">
              {formatDateTime(conflict.localSummary.savedAt)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={() => onChoose('cloud')}
            className="rounded-full bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition"
          >
            Use Cloud Save
          </button>
          <button
            onClick={() => onChoose('local')}
            className="glass-pill rounded-full px-3 py-2 text-xs font-semibold hover:bg-white/15 transition"
          >
            Keep This Device
          </button>
        </div>
      </div>
    </div>
  );
}
