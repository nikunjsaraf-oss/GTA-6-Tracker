/*
 * ============================================================================
 * FILE: src/components/session/ReferenceModal.tsx — Frosted Quick Reference
 * ============================================================================
 */
import { CHEAT_SHEET_CARDS } from '../../data/companion';
import { GlassBadge } from '../common/GlassBadge';
import { GlassBottomSheet } from '../ui/LiquidGlass';

export function ReferenceModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <GlassBottomSheet
      open={open}
      onClose={onClose}
      title="Quick Reference"
      subtitle="Key thresholds, prerequisites & shortcuts"
      initialSnap="full"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3">
          {CHEAT_SHEET_CARDS.map((card) => (
            <div key={card.id} className="glass-well rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold tracking-tight">{card.title}</h3>
                <GlassBadge tone={card.tone}>{card.badge}</GlassBadge>
              </div>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                {card.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[var(--text-muted)] mt-0.5">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="glass-well rounded-2xl p-4">
          <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-2.5">
            Keyboard Shortcuts
          </h3>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              ['⌘K', 'Search'],
              ['⌘Z', 'Undo'],
              ['D', 'Home'],
              ['1', 'Checklist'],
              ['2', 'Trophies'],
              ['3', 'Guides'],
              ['M', 'Map'],
              ['P', 'Planner'],
              ['C', 'Quick Ref'],
              ['S', 'Session'],
              ['Esc', 'Close'],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center gap-2">
                <kbd className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold">
                  {key}
                </kbd>
                <span className="text-[var(--text-secondary)] truncate">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </GlassBottomSheet>
  );
}
