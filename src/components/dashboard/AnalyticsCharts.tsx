/*
 * ============================================================================
 * FILE: src/components/dashboard/AnalyticsCharts.tsx — Visual Progress Graphs
 * ============================================================================
 * In plain English:
 *   Draws the lightweight built-in charts shown on the Dashboard:
 *     - A line graph tracking your Story 100% and Trophy climb over time.
 *     - A donut chart estimating how much remaining time falls into each
 *       major category (Robberies, Collectibles, Skill/Races, Discovery).
 *   Drawn with simple SVG shapes so no heavy charting library is needed.
 * ============================================================================
 */
import { useMemo } from 'react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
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
  // Build timeline from recorded progressHistory + snapshots + current state
  const points = useMemo(() => {
    const merged = [
      ...state.progressHistory,
      ...state.snapshots.map((s) => ({
        timestamp: s.createdAt,
        storyPercent: s.storyPercent,
        trophiesUnlocked: s.trophiesUnlocked,
      })),
      {
        timestamp: new Date().toISOString(),
        storyPercent: currentStoryPct,
        trophiesUnlocked: currentTrophies,
      },
    ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    // Keep last 12 meaningful points (add baseline 0% if only 1 point exists)
    const trimmed = merged.slice(-12);
    if (trimmed.length === 1) {
      return [
        { timestamp: trimmed[0].timestamp, storyPercent: 0, trophiesUnlocked: 0 },
        trimmed[0],
      ];
    }
    return trimmed;
  }, [state.progressHistory, state.snapshots, currentStoryPct, currentTrophies]);

  // Remaining hours donut breakdown across 4 clean buckets
  const buckets = useMemo(() => {
    const acc = [
      { key: 'Robberies & Ops', color: '#fb7185', mins: 0 },
      { key: 'Collectibles', color: '#a78bfa', mins: 0 },
      { key: 'Skill & Races', color: '#f59e0b', mins: 0 },
      { key: 'Discovery & Misc', color: '#38bdf8', mins: 0 },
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

  // SVG line chart coords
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
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i).toFixed(1)},${toY((p.trophiesUnlocked / 55) * 100).toFixed(1)}`)
    .join(' ');

  // Donut segments
  const R = 36;
  const C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-4">
      {/* Progress Curve */}
      <div className="glass-panel rounded-[26px] p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold tracking-tight">Progress Trajectory</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Recorded automatically as you update tasks &amp; snapshots.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-medium">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-400" /> Story %
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> Trophies %
            </span>
          </div>
        </div>
        <div className="mt-3 glass-subtle rounded-2xl p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-28 overflow-visible">
            {[0, 50, 100].map((v) => (
              <line
                key={v}
                x1={pad}
                x2={W - pad}
                y1={toY(v)}
                y2={toY(v)}
                stroke="rgba(148,163,184,0.18)"
                strokeDasharray="3 3"
              />
            ))}
            <path d={storyPath} fill="none" stroke="#fb7185" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d={trophyPath} fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {points.map((p, i) => (
              <circle key={i} cx={toX(i)} cy={toY(p.storyPercent)} r="2.6" fill="#fb7185" />
            ))}
          </svg>
        </div>
      </div>

      {/* Remaining Effort Donut */}
      <div className="glass-panel rounded-[26px] p-5">
        <div>
          <h2 className="text-sm font-bold tracking-tight">Remaining Work Breakdown</h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Estimated effort left across Story 100% categories.
          </p>
        </div>
        <div className="mt-3 flex flex-col sm:flex-row items-center gap-4">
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
                      strokeDasharray={`${len} ${C - len}`}
                      strokeDashoffset={-offset}
                    />
                  );
                  offset += len;
                  return seg;
                })}
            </svg>
            <div className="absolute text-center">
              <div className="text-sm font-bold tabular-nums">~{(totalMins / 60).toFixed(0)}h</div>
              <div className="text-[9px] text-slate-400 uppercase">Left</div>
            </div>
          </div>

          <div className="flex-1 w-full space-y-2">
            {buckets.map((b) => {
              const pct = totalMins > 0 ? Math.round((b.mins / totalMins) * 100) : 0;
              return (
                <div key={b.key} className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: b.color }} />
                    <span className="truncate text-slate-600 dark:text-slate-300">{b.key}</span>
                  </span>
                  <span className="tabular-nums font-semibold shrink-0">
                    ~{(b.mins / 60).toFixed(1)}h <span className="text-[10px] text-slate-400">({pct}%)</span>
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
