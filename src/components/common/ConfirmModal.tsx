/*
 * ============================================================================
 * FILE: src/components/common/ConfirmModal.tsx — Frosted Confirmation Sheet
 * ============================================================================
 */
import { AlertTriangle, X } from 'lucide-react';
import { useShellScaleEffect } from '../ui/LiquidGlass';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  destructive = true,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useShellScaleEffect(open);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-slate-950/38 dark:bg-black/55 backdrop-blur-sm p-3 sm:p-4 drawer-scrim-in"
      onClick={onCancel}
    >
      <div
        className="liquid-glass-sheet w-full max-w-md rounded-[28px] p-6 safe-bottom glass-sheet-in"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                destructive
                  ? 'bg-rose-500/14 text-rose-600 dark:text-rose-400'
                  : 'bg-sky-500/14 text-sky-600 dark:text-sky-400'
              }`}
            >
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold tracking-tight">{title}</h3>
          </div>
          <button
            onClick={onCancel}
            className="rounded-full p-1.5 glass-well text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{message}</p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            onClick={onCancel}
            className="glass-pill px-4 py-2.5 min-h-[42px] text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-full px-5 py-2.5 min-h-[42px] text-sm font-semibold text-white transition active:scale-95 ${
              destructive
                ? 'bg-rose-500 hover:bg-rose-600 shadow-[0_6px_20px_-6px_rgba(244,63,94,0.55)]'
                : 'bg-sky-500 hover:bg-sky-600 shadow-[0_6px_20px_-6px_rgba(14,165,233,0.55)]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
