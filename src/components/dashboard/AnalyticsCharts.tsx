/*
 * ============================================================================
 * FILE: src/components/dashboard/AnalyticsCharts.tsx — Frosted Progress Graphs
 * ============================================================================
 */
import { useMemo } from 'react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { TROPHIES } from '../../data/trophies';
import type { TrackerState } from '../../types';
import { getChecklistItemFraction } from '../../utils/progress';

export function AnalyticsCharts({
  state,
  currentStoryPct,
  currentTrophies,
}: {
  state: TrackerState;
  currentStoryPct: number;
  currentTrophies: number;
}) {
  const points = useMemo(() => {
    const merged = [
      ...state.progressHistory,
      {
        timestamp: new Date().toISOString(),
        storyPercent: currentStoryPct,
        trophiesUnlocked: currentTrophies,
      },
    ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const trimmed = merged.slice(-12);
    if (trimmed.length === 1) {
      return [
        { timestamp: trimmed[0].timestamp, storyPercent: 0, trophiesUnlocked: 0 },
        trimmed[0],
      ];
    }
    return trimmed;
  }, [state.progressHistory, currentStoryPct, currentTrophies]);

  const buckets = useMemo(() => {
    const acc = [
      { key: 'Robberies & Ops', color: '#f43f5e', mins: 0 },
      { key: 'Collectibles', color: '#8b5cf6', mins: 0 },
      { key: 'Skill & Races', color: '#f59e0b', mins: 0 },
      { key: 'Discovery & Misc', color: '#0ea5e9', mins: 0 },
    ];
    for (const item of CHECKLIST_ITEMS) {
      const cur = state.checklist[item.id]?.current ?? 0;
      const done = Boolean(state.checklist[item.id]?.completed);
      if (done) continue;
      const fracLeft = Math.max(0, 1 - getChecklistItemFraction(item, cur));
      const baseMins = item.estimatedMinutes ?? 120;
      const leftMins = Math.round(baseMins * fracLeft);
      if (item.category === 'Robberies' || item.category === 'Fencing & Laundering') acc[0].mins += leftMins;
      else if (item.category === 'Collectibles' || item.category === 'Exploration') acc[1].mins += leftMins;
      else if (item.category === 'Shooting Activities' || item.category === 'Races' || item.category === 'Challenges') acc[2].mins += leftMins;
      else acc[3].mins += leftMins;
    }
    return acc;
  }, [state.checklist]);

  const totalMins = buckets.reduce((s, b) => s + b.mins, 0);

  const W = 320;
  const H = 110;
  const pad = 10;
  const toX = (i: number) =>
    points.length <= 1 ? pad : pad + (i / (points.length - 1)) * (W - pad * 2);
  const toY = (pct: number) => H - pad - (Math.max(0, Math.min(100, pct)) / 100) * (H - pad * 2);

  const storyPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY(p.storyPercent).toFixed(1)}`)
    .join(' ');
  const trophyPath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY((p.trophiesUnlocked / Math.max(1, TROPHIES.length)) * 100).toFixed(1)}`)
    .join(' ');

  const R = 36;
  const C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <section className="grid grid-cols-1 gap-4">
      <div className="glass-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Progress Trajectory</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Updated automatically as you log progress.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" /> Story
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-500" /> Trophies
            </span>
          </div>
        </div>
        <div className="mt-3 glass-well rounded-2xl p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-28 overflow-visible">
            {[0, 50, 100].map((v) => (
              <line
                key={v}
                x1={pad}
                x2={W - pad}
                y1={toY(v)}
                y2={toY(v)}
                stroke="rgba(148,163,184,0.2)"
                strokeDasharray="3 4"
              />
            ))}
            <path d={storyPath} fill="none" stroke="#f43f5e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d={trophyPath} fill="none" stroke="#0ea5e9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {points.map((p, i) => (
              <circle key={i} cx={toX(i)} cy={toY(p.storyPercent)} r="3" fill="#f43f5e" />
            ))}
          </svg>
        </div>
      </div>

      <div className="glass-card p-5 sm:p-6">
        <div>
          <h2 className="text-sm font-bold tracking-tight">Remaining Effort</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Estimated time left across Story 100% categories.
          </p>
        </div>
        <div className="mt-4 flex flex-col sm:flex-row items-center gap-5">
          <div className="relative h-28 w-28 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
              <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="11" />
              {totalMins > 0 &&
                buckets.map((b) => {
                  const len = (b.mins / totalMins) * C;
                  const seg = (
                    <circle
                      key={b.key}
                      cx="50"
                      cy="50"
                      r={R}
                      fill="none"
                      stroke={b.color}
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray={`${Math.max(0, len - 2)} ${C - Math.max(0, len - 2)}`}
                      strokeDashoffset={-offset}
                    />
                  );
                  offset += len;
                  return seg;
                })}
            </svg>
            <div className="absolute text-center">
              <div className="text-base font-bold tabular-nums">~{(totalMins / 60).toFixed(0)}h</div>
              <div className="text-[10px] text-[var(--text-muted)] font-medium">Left</div>
            </div>
          </div>

          <div className="flex-1 w-full space-y-2.5">
            {buckets.map((b) => {
              const pct = totalMins > 0 ? Math.round((b.mins / totalMins) * 100) : 0;
              return (
                <div key={b.key} className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: b.color }} />
                    <span className="truncate text-[var(--text-secondary)]">{b.key}</span>
                  </span>
                  <span className="tabular-nums font-semibold shrink-0">
                    ~{(b.mins / 60).toFixed(1)}h <span className="text-[11px] font-medium text-[var(--text-muted)]">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
