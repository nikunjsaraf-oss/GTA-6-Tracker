/*
 * ============================================================================
 * FILE: src/components/missables/MissablesView.tsx — Liquid Glass Save Strategy
 * ============================================================================
 */
import { useMemo, useState } from 'react';
import {
  CheckSquare,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { CHECKLIST_MAP } from '../../data/checklist';
import { MANUAL_SAVE_PLAN, MISSABLE_ENTRIES } from '../../data/missables';
import { TROPHY_MAP } from '../../data/trophies';
import type { MissableRisk, TrackerState } from '../../types';
import { CONFIDENCE_META, MISSABLE_META } from '../../utils/format';
import type { TrackerAnalytics } from '../../utils/progress';
import { GlassBadge } from '../common/GlassBadge';
import { SourceChips } from '../common/SourceChips';
import { CheckBounce, GlassChip } from '../ui/LiquidGlass';

interface MissablesViewProps {
  state: TrackerState;
  analytics: TrackerAnalytics;
  onToggleSaveSlot: (slotKey: string) => void;
  onJumpToTrophy: (id: string) => void;
  onJumpToChecklist: (id: string) => void;
}

const FILTER_OPTIONS: { id: 'all' | MissableRisk; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'story_decision', label: 'Story Decisions' },
  { id: 'disputed_potential', label: 'Safeguards' },
  { id: 'time_sensitive', label: 'Time-Sensitive' },
  { id: 'safe_post_game', label: 'Post-Game Safe' },
];

export function MissablesView({
  state,
  onToggleSaveSlot,
  onJumpToTrophy,
  onJumpToChecklist,
}: MissablesViewProps) {
  const [filter, setFilter] = useState<'all' | MissableRisk>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return MISSABLE_ENTRIES;
    return MISSABLE_ENTRIES.filter((m) => m.classification === filter);
  }, [filter]);

  const savesChecked = state.settings.manualSavesCreated.length;

  return (
    <div className="space-y-4">
      <section className="glass-card p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Save className="h-4 w-4 text-[var(--accent-secondary-ink)]" />
            <h2 className="text-sm font-bold tracking-tight">15-Slot Manual Save Plan</h2>
          </div>
          <span className="text-xs font-semibold tabular-nums text-[var(--text-muted)]">
            {savesChecked} / {MANUAL_SAVE_PLAN.length} saved
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5">
          {MANUAL_SAVE_PLAN.map((slot) => {
            const key = slot.slotRange;
            const checked = state.settings.manualSavesCreated.includes(key);
            return (
              <div
                key={key}
                onClick={() => onToggleSaveSlot(key)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggleSaveSlot(key); } }}
                className={`glass-well rounded-2xl p-3.5 text-left flex items-start gap-3 cursor-pointer transition ${
                  checked ? 'bg-emerald-500/12 border-emerald-500/25' : 'hover:bg-[var(--hover-btn-bg)]'
                }`}
              >
                <div className="mt-0.5">
                  <CheckBounce
                    size="sm"
                    checked={checked}
                    onClick={() => onToggleSaveSlot(key)}
                    ariaLabel={`Toggle save slot ${slot.label}`}
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[var(--accent-secondary-ink)]">
                    {slot.slotRange}
                  </div>
                  <div className="text-sm font-semibold mt-0.5">{slot.label}</div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-snug">
                    {slot.whenToSave}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1 leading-snug">
                    {slot.whyImportant}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {FILTER_OPTIONS.map((opt) => (
          <GlassChip
            key={opt.id}
            active={filter === opt.id}
            label={opt.label}
            onClick={() => setFilter(opt.id)}
          />
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((entry) => {
          const meta = MISSABLE_META[entry.classification];
          const conf = CONFIDENCE_META[entry.confidence];
          const isSafe = entry.classification === 'safe_post_game';
          return (
            <div key={entry.id} className="glass-card p-5 space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <GlassBadge tone={meta.tone}>
                      {isSafe ? <ShieldCheck className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                      {meta.label}
                    </GlassBadge>
                    <GlassBadge tone={conf.tone}>{conf.label}</GlassBadge>
                    <GlassBadge tone="neutral">
                      {entry.chapter === 0 ? 'All Chapters' : entry.chapter === 6 ? 'Post-Game' : `Chapter ${entry.chapter}`}
                    </GlassBadge>
                  </div>
                  <h3 className="mt-2 text-base font-bold tracking-tight">{entry.title}</h3>
                </div>
                {entry.manualSaveRecommended && (
                  <GlassBadge tone="info">
                    <Save className="h-3 w-3" /> Save Recommended
                  </GlassBadge>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 text-xs">
                <div className="glass-well rounded-2xl p-3.5">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">What Can Be Missed</div>
                  <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">{entry.whatCanBeMissed}</p>
                </div>
                <div className="glass-well rounded-2xl p-3.5">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">When Unavailable</div>
                  <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">{entry.whenUnavailable}</p>
                </div>
                <div className="glass-well rounded-2xl p-3.5">
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">How To Prevent</div>
                  <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">{entry.howToPrevent}</p>
                </div>
              </div>

              {entry.disputeExplanation && (
                <div className="rounded-2xl border border-orange-500/25 bg-orange-500/10 p-3.5 text-xs text-orange-900 dark:text-orange-200 leading-relaxed">
                  <strong>Community Context:</strong> {entry.disputeExplanation}
                </div>
              )}

              <div className="text-xs text-[var(--text-muted)]">
                Post-game recoverable:{' '}
                <strong className={entry.postGameRecoverable ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                  {entry.postGameRecoverable ? 'Yes' : 'No'}
                </strong>
                {entry.saveRecommendation && ` · ${entry.saveRecommendation}`}
              </div>

              {(entry.relatedTrophyIds.length > 0 || entry.relatedChecklistIds.length > 0) && (
                <div className="flex flex-wrap gap-1.5">
                  {entry.relatedTrophyIds.map((tid) => {
                    const t = TROPHY_MAP[tid];
                    if (!t) return null;
                    return (
                      <button
                        key={tid}
                        onClick={() => onJumpToTrophy(tid)}
                        className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                      >
                        <Trophy className="h-3.5 w-3.5 text-amber-500" />
                        {t.name}
                      </button>
                    );
                  })}
                  {entry.relatedChecklistIds.map((cid) => {
                    const c = CHECKLIST_MAP[cid];
                    if (!c) return null;
                    return (
                      <button
                        key={cid}
                        onClick={() => onJumpToChecklist(cid)}
                        className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                      >
                        <CheckSquare className="h-3.5 w-3.5 text-rose-500" />
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              )}

              <SourceChips sourceIds={entry.sourceIds} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
