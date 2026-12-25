/*
 * ============================================================================
 * FILE: src/components/common/MergeConflictModal.tsx — Sign-In Merge Prompt
 * ============================================================================
 * In plain English:
 *   Shown only when a player has saved guest progress locally AND signs in to
 *   a Google account that already has different cloud progress. Lets them
 *   safely merge both (keeping the highest progress), keep cloud, or keep guest
 *   so progress is never silently overwritten.
 * ============================================================================
 */
import { Cloud, GitMerge, HardDrive } from 'lucide-react';
import { formatDateTime } from '../../utils/format';
import type { StateSummary } from '../../utils/merge';

export type MergeResolution = 'merge' | 'cloud' | 'guest';

interface MergeConflictModalProps {
  open: boolean;
  cloudSummary: StateSummary;
  guestSummary: StateSummary;
  onResolve: (choice: MergeResolution) => void;
}

export function MergeConflictModal({
  open,
  cloudSummary,
  guestSummary,
  onResolve,
}: MergeConflictModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="merge-modal-title"
    >
      <div className="hud-panel-strong w-full max-w-lg rounded-3xl p-5 sm:p-6 space-y-4 animate-fade-up">
        <div>
          <h2 id="merge-modal-title" className="text-lg font-bold tracking-tight">
            Local Guest Progress Found
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            Both your Google cloud save and this device contain progress. Choose how to combine them — nothing is overwritten until you decide.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="hud-well rounded-2xl p-3.5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-secondary-ink)]">
              <Cloud className="h-3.5 w-3.5" />
              Cloud Save
            </div>
            <div className="text-lg font-bold tabular-nums">
              {cloudSummary.storyPercent.toFixed(1)}% Story
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] tabular-nums">
              {cloudSummary.trophiesUnlocked}/55 trophies · {cloudSummary.checklistDone}/35 items
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">
              {formatDateTime(cloudSummary.savedAt)}
            </div>
          </div>

          <div className="hud-well rounded-2xl p-3.5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary-ink)]">
              <HardDrive className="h-3.5 w-3.5" />
              This Device (Guest)
            </div>
            <div className="text-lg font-bold tabular-nums">
              {guestSummary.storyPercent.toFixed(1)}% Story
            </div>
            <div className="text-[11px] text-[var(--text-secondary)] tabular-nums">
              {guestSummary.trophiesUnlocked}/55 trophies · {guestSummary.checklistDone}/35 items
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">
              {formatDateTime(guestSummary.savedAt)}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onResolve('merge')}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] px-4 py-2.5 text-sm font-semibold hover:opacity-95 transition"
          >
            <GitMerge className="h-4 w-4" />
            Merge Both (Keep Highest Progress)
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onResolve('cloud')}
              className="hud-btn min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold"
            >
              Keep Cloud Only
            </button>
            <button
              type="button"
              onClick={() => onResolve('guest')}
              className="hud-btn min-h-[44px] rounded-xl px-3 py-2 text-xs font-semibold"
            >
              Keep Local Only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
