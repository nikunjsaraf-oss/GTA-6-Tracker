/*
 * ============================================================================
 * FILE: src/components/checklist/GranularTrackers.tsx — Detailed Sub-Trackers
 * ============================================================================
 * In plain English:
 *   Inside certain Story 100% checklist cards, a single number isn't enough.
 *   This file provides mini check-grids for:
 *     - All 14 Drone Race vans (Races 1, 2, and 3 for each van).
 *     - Shooting Range medal tiers across venues.
 *     - WAiNK photography categories (landmarks, sculptures, billboards, etc.).
 *   Updating any cell automatically updates the parent requirement's total.
 * ============================================================================
 */
import { Check, Minus, Plus } from 'lucide-react';
import { DRONE_VANS, SHOOTING_COURSES, WAINK_CATEGORIES } from '../../data/companion';

export function DroneRaceMatrix({
  matrix,
  onToggleCell,
}: {
  matrix: Record<string, boolean>;
  onToggleCell: (vanId: string, raceNum: 1 | 2 | 3) => void;
}) {
  const totalChecked = Object.values(matrix).filter(Boolean).length;
  const race1Checked = DRONE_VANS.filter((v) => matrix[`${v.id}-1`]).length;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold uppercase tracking-wider text-slate-400">
          14 × 3 Drone Race Matrix (Auto-syncs Count &amp; Top Fun)
        </span>
        <span className="tabular-nums font-semibold text-sky-600 dark:text-sky-300">
          R1: {race1Checked}/14 · Total: {totalChecked}/42
        </span>
      </div>
      <div className="glass-subtle rounded-2xl overflow-hidden divide-y divide-slate-500/10">
        {DRONE_VANS.map((van, idx) => (
          <div key={van.id} className="px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">
                {idx + 1}. {van.name}{' '}
                <span className="text-[10px] font-normal text-slate-400">· {van.region}</span>
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                {van.courses.join(' / ')}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {([1, 2, 3] as const).map((r) => {
                const checked = Boolean(matrix[`${van.id}-${r}`]);
                return (
                  <button
                    key={r}
                    onClick={() => onToggleCell(van.id, r)}
                    title={`Race ${r}: ${van.courses[r - 1]}${r === 1 ? ' (Counts for Top Fun)' : ' (100%)'}`}
                    className={`rounded-xl border px-2.5 py-1 text-[10px] font-semibold transition inline-flex items-center gap-1 ${
                      checked
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : r === 1
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                          : 'glass-subtle hover:bg-slate-500/10 text-slate-500 dark:text-slate-300'
                    }`}
                  >
                    {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    R{r}{r === 1 ? '★' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-slate-400">
        ★ Completing all 14 <strong>R1</strong> cells automatically unlocks <strong>Top Fun</strong>. Complete all 42 for Story 100%.
      </p>
    </div>
  );
}

export function ShootingRangeMatrix({
  matrix,
  onToggleCell,
}: {
  matrix: Record<string, boolean>;
  onToggleCell: (courseId: string, tier: number) => void;
}) {
  const totalChecked = Object.values(matrix).filter(Boolean).length;
  const venues = ['Griffin Shooting Range', 'Rodgers Ranch'] as const;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold uppercase tracking-wider text-slate-400">
          42 Gold Medal Tier Matrix (Auto-syncs Count &amp; The Shootist)
        </span>
        <span className="tabular-nums font-semibold text-amber-600 dark:text-amber-300">
          {totalChecked} / 42 Golds
        </span>
      </div>
      {venues.map((venue) => {
        const courses = SHOOTING_COURSES.filter((c) => c.venue === venue);
        const venueMax = courses.reduce((s, c) => s + c.tiers, 0);
        const venueDone = courses.reduce(
          (s, c) =>
            s + Array.from({ length: c.tiers }, (_, i) => (matrix[`${c.id}-${i + 1}`] ? 1 : 0)).reduce<number>((a, b) => a + b, 0),
          0
        );
        return (
          <div key={venue} className="glass-subtle rounded-2xl overflow-hidden">
            <div className="bg-slate-500/8 px-3 py-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-300">
              <span>{venue}</span>
              <span className="tabular-nums">{venueDone}/{venueMax}</span>
            </div>
            <div className="divide-y divide-slate-500/10">
              {courses.map((course) => (
                <div key={course.id} className="px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium">{course.label}</span>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: course.tiers }, (_, idx) => {
                      const tier = idx + 1;
                      const checked = Boolean(matrix[`${course.id}-${tier}`]);
                      return (
                        <button
                          key={tier}
                          onClick={() => onToggleCell(course.id, tier)}
                          className={`rounded-lg border px-2 py-1 text-[10px] font-semibold transition inline-flex items-center gap-0.5 ${
                            checked
                              ? 'bg-amber-500 border-amber-500 text-white'
                              : 'glass-subtle text-slate-500 dark:text-slate-300 hover:bg-amber-500/15'
                          }`}
                        >
                          {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          T{tier}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function WainkCategoryCounters({
  counts,
  onSetCategory,
}: {
  counts: Record<string, number>;
  onSetCategory: (catId: string, val: number) => void;
}) {
  const total = WAINK_CATEGORIES.reduce((s, c) => s + (counts[c.id] ?? 0), 0);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold uppercase tracking-wider text-slate-400">
          5 WAiNK Categories (108 Total · 100 Needed)
        </span>
        <span className="tabular-nums font-semibold text-sky-600 dark:text-sky-300">
          Sum: {total} / 108
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        {WAINK_CATEGORIES.map((cat) => {
          const val = counts[cat.id] ?? 0;
          const done = val >= cat.total;
          return (
            <div
              key={cat.id}
              className={`glass-subtle rounded-2xl px-3 py-2 flex items-center justify-between gap-2 ${
                done ? 'bg-emerald-500/10 border-emerald-500/25' : ''
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">{cat.label}</div>
                <div className="text-[10px] text-slate-400 tabular-nums">Max {cat.total}</div>
              </div>
              <div className="inline-flex items-center gap-1 shrink-0">
                <button
                  onClick={() => onSetCategory(cat.id, Math.max(0, val - 1))}
                  className="h-6 w-6 rounded-full flex items-center justify-center hover:bg-slate-500/15"
                  aria-label={`Decrease ${cat.label}`}
                >
                  <Minus className="h-3 w-3" />
                </button>
                <input
                  type="number"
                  min={0}
                  max={cat.total}
                  value={val}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    onSetCategory(cat.id, Math.max(0, Math.min(cat.total, Number.isNaN(n) ? 0 : n)));
                  }}
                  className="w-10 bg-transparent text-center text-xs font-bold tabular-nums outline-none"
                />
                <button
                  onClick={() => onSetCategory(cat.id, Math.min(cat.total, val + 1))}
                  className="h-6 w-6 rounded-full flex items-center justify-center hover:bg-slate-500/15"
                  aria-label={`Increase ${cat.label}`}
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
