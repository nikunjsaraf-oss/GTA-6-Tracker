/*
 * ============================================================================
 * FILE: src/components/checklist/GranularTrackers.tsx — Frosted Sub-Trackers
 * ============================================================================
 */
import { Check, Minus, Plus } from 'lucide-react';
import { DRONE_VANS, SHOOTING_COURSES, WAINK_CATEGORIES } from '../../data/companion';
import { triggerHaptic } from '../ui/LiquidGlass';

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
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[var(--text-muted)]">
          14 × 3 Drone Race Matrix
        </span>
        <span className="tabular-nums font-semibold text-[var(--accent-secondary-ink)]">
          R1: {race1Checked}/14 · Total: {totalChecked}/42
        </span>
      </div>
      <div className="glass-well rounded-2xl overflow-hidden divide-y divide-[var(--border-hairline)]">
        {DRONE_VANS.map((van, idx) => (
          <div key={van.id} className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">
                {idx + 1}. {van.name}{' '}
                <span className="font-normal text-[var(--text-muted)]">· {van.region}</span>
              </div>
              <div className="text-[11px] text-[var(--text-muted)] truncate">
                {van.courses.join(' / ')}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {([1, 2, 3] as const).map((r) => {
                const checked = Boolean(matrix[`${van.id}-${r}`]);
                return (
                  <button
                    key={r}
                    onClick={() => {
                      triggerHaptic(checked ? 'light' : 'success');
                      onToggleCell(van.id, r);
                    }}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 inline-flex items-center gap-1 ${
                      checked
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : r === 1
                          ? 'bg-amber-500/12 border-amber-500/25 text-amber-700 dark:text-amber-300'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 stroke-[3]" />}
                    R{r}{r === 1 ? '★' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-[var(--text-muted)]">
        Completing all 14 R1 cells unlocks <strong>Top Fun</strong> automatically.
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
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[var(--text-muted)]">
          42 Gold Medal Tiers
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
          <div key={venue} className="glass-well rounded-2xl overflow-hidden">
            <div className="px-3.5 py-2 border-b border-[var(--border-hairline)] flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)]">
              <span>{venue}</span>
              <span className="tabular-nums">{venueDone}/{venueMax}</span>
            </div>
            <div className="divide-y divide-[var(--border-hairline)]">
              {courses.map((course) => (
                <div key={course.id} className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium">{course.label}</span>
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: course.tiers }, (_, idx) => {
                      const tier = idx + 1;
                      const checked = Boolean(matrix[`${course.id}-${tier}`]);
                      return (
                        <button
                          key={tier}
                          onClick={() => {
                            triggerHaptic(checked ? 'light' : 'success');
                            onToggleCell(course.id, tier);
                          }}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 inline-flex items-center gap-0.5 ${
                            checked
                              ? 'bg-amber-500 border-amber-500 text-white'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3 stroke-[3]" />}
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
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[var(--text-muted)]">
          5 WAiNK Categories (100 Needed)
        </span>
        <span className="tabular-nums font-semibold text-[var(--accent-secondary-ink)]">
          {total} / 108
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2">
        {WAINK_CATEGORIES.map((cat) => {
          const val = counts[cat.id] ?? 0;
          const done = val >= cat.total;
          return (
            <div
              key={cat.id}
              className={`glass-well rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                done ? 'bg-emerald-500/12 border-emerald-500/25' : ''
              }`}
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate">{cat.label}</div>
                <div className="text-[11px] text-[var(--text-muted)] tabular-nums">Max {cat.total}</div>
              </div>
              <div className="inline-flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    onSetCategory(cat.id, Math.max(0, val - 1));
                  }}
                  className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[var(--hover-btn-bg)]"
                  aria-label={`Decrease ${cat.label}`}
                >
                  <Minus className="h-3.5 w-3.5" />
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
                  aria-label={`${cat.label} count, out of ${cat.total}`}
                />
                <span className="text-xs font-bold tabular-nums text-[var(--text-muted)]" aria-hidden="true">/{cat.total}</span>
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    onSetCategory(cat.id, Math.min(cat.total, val + 1));
                  }}
                  className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[var(--hover-btn-bg)]"
                  aria-label={`Increase ${cat.label}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
