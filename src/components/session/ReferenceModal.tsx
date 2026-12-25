/*
 * ============================================================================
 * FILE: src/components/session/ReferenceModal.tsx — Quick-Reference Popup
 * ============================================================================
 * In plain English:
 *   A fast popup card (opened via the "Ref" button in the top bar or mobile
 *   drawer) summarizing handy GTA VI mechanics, thresholds, and completion
 *   reminders so you don't have to leave your current screen to check them.
 * ============================================================================
 */
import { KeyRound, X } from 'lucide-react';
import { CHEAT_SHEET_CARDS } from '../../data/companion';
import { GlassBadge } from '../common/GlassBadge';

export function ReferenceModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="hud-panel-strong w-full max-w-3xl max-h-[85vh] rounded-[28px] overflow-hidden flex flex-col animate-fade-up"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="px-5 py-4 border-b border-slate-500/15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">Quick-Reference Guide</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Fast mid-game thresholds, prerequisites &amp; bug reminders.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-500/10"
            aria-label="Close reference guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CHEAT_SHEET_CARDS.map((card) => (
              <div key={card.id} className="hud-well rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold tracking-tight">{card.title}</h3>
                  <GlassBadge tone={card.tone}>{card.badge}</GlassBadge>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {card.points.map((pt, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-slate-400 mt-0.5">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="hud-well rounded-2xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Keyboard Shortcuts
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              {[
                ['⌘K / Ctrl+K', 'Global Search'],
                ['⌘Z / Ctrl+Z', 'Undo Last Action'],
                ['D', 'Dashboard'],
                ['1', 'Story 100%'],
                ['2', 'Trophies'],
                ['3', 'Guides'],
                ['M', 'Interactive Map'],
                ['P', 'Cleanup Planner'],
                ['C', 'Quick Ref'],
                ['S', 'Session Timer'],
                ['Esc', 'Close Modal / FS'],
              ].map(([key, label]) => (
                <div key={key} className="flex items-center gap-1.5">
                  <kbd className="rounded-md border border-slate-500/25 bg-slate-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                    {key}
                  </kbd>
                  <span className="text-slate-500 dark:text-slate-300 truncate">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
