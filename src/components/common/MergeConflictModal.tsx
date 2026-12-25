/*
 * ============================================================================
 * FILE: src/components/common/MergeConflictModal.tsx — Sign-In Merge Sheet
 * ============================================================================
 */
import { Cloud, GitMerge, HardDrive } from 'lucide-react';
import { formatDateTime } from '../../utils/format';
import type { StateSummary } from '../../utils/merge';
import { useShellScaleEffect } from '../ui/LiquidGlass';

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
  useShellScaleEffect(open);
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-slate-950/42 dark:bg-black/58 backdrop-blur-md p-3 sm:p-4 drawer-scrim-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="merge-modal-title"
    >
      <div className="liquid-glass-sheet w-full max-w-lg rounded-[30px] p-6 space-y-5 safe-bottom glass-sheet-in">
        <div>
          <h2 id="merge-modal-title" className="text-lg font-bold tracking-tight">
            Local Progress Found
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            Both your Google cloud save and this device contain progress. Choose how to combine them — nothing is overwritten until you decide.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <div className="glass-well rounded-2xl p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-secondary-ink)]">
              <Cloud className="h-3.5 w-3.5" />
              Cloud Save
            </div>
            <div className="text-xl font-bold tabular-nums">
              {cloudSummary.storyPercent.toFixed(1)}%
            </div>
            <div className="text-xs text-[var(--text-secondary)] tabular-nums">
              {cloudSummary.trophiesUnlocked}/55 trophies · {cloudSummary.checklistDone}/35 items
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {formatDateTime(cloudSummary.savedAt)}
            </div>
          </div>

          <div className="glass-well rounded-2xl p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary-ink)]">
              <HardDrive className="h-3.5 w-3.5" />
              This Device
            </div>
            <div className="text-xl font-bold tabular-nums">
              {guestSummary.storyPercent.toFixed(1)}%
            </div>
            <div className="text-xs text-[var(--text-secondary)] tabular-nums">
              {guestSummary.trophiesUnlocked}/55 trophies · {guestSummary.checklistDone}/35 items
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {formatDateTime(guestSummary.savedAt)}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onResolve('merge')}
            className="w-full min-h-[48px] glass-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold"
          >
            <GitMerge className="h-4 w-4" />
            Merge Both (Keep Highest)
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onResolve('cloud')}
              className="glass-pill min-h-[44px] px-3 py-2 text-xs font-semibold"
            >
              Keep Cloud Only
            </button>
            <button
              type="button"
              onClick={() => onResolve('guest')}
              className="glass-pill min-h-[44px] px-3 py-2 text-xs font-semibold"
            >
              Keep Local Only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
