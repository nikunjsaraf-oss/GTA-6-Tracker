import { useMemo, useState } from 'react';
import {
  Check,
  CheckSquare,
  Save,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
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

interface MissablesViewProps {
  state: TrackerState;
  analytics: TrackerAnalytics;
  onToggleSaveSlot: (slotKey: string) => void;
  onJumpToTrophy: (id: string) => void;
  onJumpToChecklist: (id: string) => void;
}

const FILTER_OPTIONS: { id: 'all' | MissableRisk; label: string }[] = [
  { id: 'all', label: 'All Entries' },
  { id: 'confirmed_missable', label: 'Confirmed Missable' },
  { id: 'story_decision', label: 'Story Decisions' },
  { id: 'disputed_potential', label: 'Disputed / Potential' },
  { id: 'time_sensitive', label: 'Time-Sensitive' },
  { id: 'safe_post_game', label: 'Post-Game Safe' },
];

export function MissablesView({
  state,
  analytics,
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
    <div className="space-y-4 animate-fade-up">
      {/* Header Dashboard */}
      <div className="glass-panel rounded-[26px] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-rose-500 dark:text-rose-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              Missable Protection System
            </div>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight">Missable & Save Safeguard</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Disputed risks are never silently marked safe. Use the 15-slot manual save strategy since GTA VI has no mission replay.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 shrink-0">
            <div className="glass-subtle rounded-2xl px-3 py-2 text-center">
              <div className="text-lg font-bold tabular-nums text-rose-500">{analytics.highRiskRemaining}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">High Risk</div>
            </div>
            <div className="glass-subtle rounded-2xl px-3 py-2 text-center">
              <div className="text-lg font-bold tabular-nums">{analytics.missableRemaining}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Active</div>
            </div>
            <div className="glass-subtle rounded-2xl px-3 py-2 text-center">
              <div className="text-lg font-bold tabular-nums text-emerald-500">{analytics.missableResolved}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Cleared</div>
            </div>
          </div>
        </div>

        {/* High-Risk Cheat Code Banner */}
        <div className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-200">
          <TriangleAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <strong>Permanent Lockout Rule:</strong> Activating any cheat code disables trophies and saving for the active session. Never overwrite Slots 1–10 after entering a cheat.
          </div>
        </div>
      </div>

      {/* 15-Slot Manual Save Planner */}
      <section className="glass-panel rounded-[26px] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Save className="h-4 w-4 text-sky-500" />
            <h3 className="text-sm font-bold tracking-tight">Recommended 15-Slot Manual Save Strategy</h3>
          </div>
          <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
            {savesChecked} / {MANUAL_SAVE_PLAN.length} milestones saved
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {MANUAL_SAVE_PLAN.map((slot) => {
            const key = slot.slotRange;
            const checked = state.settings.manualSavesCreated.includes(key);
            return (
              <button
                key={key}
                onClick={() => onToggleSaveSlot(key)}
                className={`glass-subtle rounded-2xl p-3 text-left flex items-start gap-2.5 transition ${
                  checked ? 'bg-emerald-500/10 border-emerald-500/30' : 'hover:bg-slate-500/8'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    checked
                      ? 'bg-emerald-500 border-emerald-500 text-white'
                      : 'border-slate-400/50'
                  }`}
                >
                  {checked && <Check className="h-3 w-3 stroke-[3]" />}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-300">
                      {slot.slotRange}
                    </span>
                  </div>
                  <div className="text-xs font-semibold mt-0.5">{slot.label}</div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {slot.whenToSave}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                    {slot.whyImportant}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Classification Filters */}
      <div className="flex flex-wrap gap-1.5">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            onClick={() => setFilter(opt.id)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              filter === opt.id
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                : 'glass-pill text-slate-600 dark:text-slate-300'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Missable Entries */}
      <div className="space-y-3">
        {filtered.map((entry) => {
          const meta = MISSABLE_META[entry.classification];
          const conf = CONFIDENCE_META[entry.confidence];
          const isSafe = entry.classification === 'safe_post_game';
          return (
            <div key={entry.id} className="glass-panel rounded-[26px] p-5 space-y-3">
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

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                <div className="glass-subtle rounded-2xl p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">What Can Be Missed</div>
                  <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">{entry.whatCanBeMissed}</p>
                </div>
                <div className="glass-subtle rounded-2xl p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">When Unavailable</div>
                  <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">{entry.whenUnavailable}</p>
                </div>
                <div className="glass-subtle rounded-2xl p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">How To Prevent</div>
                  <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">{entry.howToPrevent}</p>
                </div>
              </div>

              {entry.disputeExplanation && (
                <div className="rounded-2xl border border-orange-500/25 bg-orange-500/10 p-3 text-xs text-orange-900 dark:text-orange-200 leading-relaxed">
                  <strong>Why Disputed / Community Context:</strong> {entry.disputeExplanation}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Post-game recoverable:{' '}
                  <strong className={entry.postGameRecoverable ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                    {entry.postGameRecoverable ? 'Yes' : 'No'}
                  </strong>
                  {entry.saveRecommendation && ` · ${entry.saveRecommendation}`}
                </span>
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
                        className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
                      >
                        <Trophy className="h-3 w-3 text-amber-500" />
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
                        className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
                      >
                        <CheckSquare className="h-3 w-3 text-rose-500" />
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
