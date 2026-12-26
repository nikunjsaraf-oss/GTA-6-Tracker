import { useMemo } from 'react';
import { AlertTriangle, BrainCircuit, Compass, Sparkles } from 'lucide-react';
import type { NavSection, TrackerState } from '../../types';
import { analyseCoach, loadCoachMemory } from '../../utils/coach';
import { formatMinutesCompact } from '../../utils/fastQueue';
import type { TrackerAnalytics } from '../../utils/progress';

/** On-device Coach card: live analysis, ETA, fatigue, alerts, session plan.
 *  No LLM/API — pure local rules over tracker state + learned pace. */
export function CoachCard({
  state, analytics, onNavigate, compact = false,
}: {
  state: TrackerState;
  analytics: TrackerAnalytics;
  onNavigate?: (section: NavSection) => void;
  compact?: boolean;
}) {
  const coach = useMemo(
    () => analyseCoach(state, analytics, loadCoachMemory()),
    [state, analytics],
  );
  if (!coach.enabled) return null;

  return (
    <section className="glass-card p-5 space-y-3" aria-label="Coach">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary-ink)]">
            <BrainCircuit className="h-3.5 w-3.5" /> Coach · on-device
          </div>
          <div className="mt-1 text-lg font-bold tracking-tight leading-snug">{coach.headline}</div>
          <p className="mt-0.5 text-xs text-[var(--text-muted)] leading-relaxed">{coach.sessionPlan.summary}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-[10px] font-medium text-[var(--text-muted)]">Fatigue</div>
          <div className="text-sm font-bold tabular-nums">{coach.fatigueScore}/100</div>
          <div className="text-[10px] font-semibold text-[var(--accent-secondary-ink)]">{coach.fatigueLevel}</div>
        </div>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10" aria-hidden>
        <div
          className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
          style={{ width: `${coach.fatigueScore}%` }}
        />
      </div>
      <p className="text-[11px] text-[var(--text-muted)]">{coach.fatigueReason}</p>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="glass-well rounded-2xl px-3 py-2">
          <div className="text-[10px] text-[var(--text-muted)]">ETA 100% · {coach.completionPercent.toFixed(1)}%</div>
          <div className="font-bold tabular-nums">~{formatMinutesCompact(coach.eta100Minutes)}</div>
        </div>
        <div className="glass-well rounded-2xl px-3 py-2">
          <div className="text-[10px] text-[var(--text-muted)]">ETA Platinum · {coach.platinumPercent.toFixed(1)}%</div>
          <div className="font-bold tabular-nums">~{formatMinutesCompact(coach.etaPlatinumMinutes)} · {coach.trophiesRemaining} left</div>
        </div>
        {!compact && (
          <>
            <div className="glass-well rounded-2xl px-3 py-2">
              <div className="text-[10px] text-[var(--text-muted)]">Your pace</div>
              <div className="font-bold tabular-nums">
                {coach.pacePercentPerHour !== null ? `${coach.pacePercentPerHour.toFixed(2)}%/hour` : 'Learning…'}
              </div>
            </div>
            <div className="glass-well rounded-2xl px-3 py-2">
              <div className="text-[10px] text-[var(--text-muted)]">County focus</div>
              <div className="font-bold truncate">
                {coach.countyFocus ? `${coach.countyFocus.name} · ${coach.countyFocus.remaining} left` : 'All swept'}
              </div>
            </div>
          </>
        )}
      </div>

      {coach.alerts.length > 0 && (
        <ul className="space-y-1.5">
          {coach.alerts.map((alert) => (
            <li key={alert.id} className="flex items-start gap-2 rounded-2xl glass-well px-3 py-2 text-xs">
              {alert.tone === 'warning'
                ? <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--accent-secondary-ink)]" />
                : <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--accent-primary-ink)]" />}
              <span><span className="font-semibold">{alert.title}. </span>
                <span className="text-[var(--text-muted)]">{alert.detail}</span></span>
            </li>
          ))}
        </ul>
      )}

      {onNavigate && (
        <div className="flex gap-2">
          <button onClick={() => onNavigate('fast')} className="glass-primary min-h-11 flex-1 px-4 text-sm font-bold">
            Do next chunk
          </button>
          <button onClick={() => onNavigate('sweep')} className="glass-pill min-h-11 flex-1 px-4 text-sm font-bold inline-flex items-center justify-center gap-1.5">
            <Compass className="h-4 w-4" /> County sweep
          </button>
        </div>
      )}
    </section>
  );
}
