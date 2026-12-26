import type { FastTaskEntry } from './fastQueue';

export type FastIntensity = 'chill' | 'balanced' | 'grind';
export type ActivityKind = 'story' | 'grind' | 'activity' | 'collectible' | 'exploration';

export interface FastHistoryEntry {
  itemId: string;
  category: string;
  kind: ActivityKind;
  minutes: number;
  gainPercent: number;
  at: number;
}

export interface FastChunk {
  task: FastTaskEntry;
  kind: ActivityKind;
  chunkCount: number;
  remainingCount: number;
  targetCount: number;
  gainPercent: number;
  estimateLow: number;
  estimateHigh: number;
  estimateMid: number;
  score: number;
  reasons: string[];
  label: string;
}

const KIND_BY_CATEGORY: Record<string, ActivityKind> = {
  'Main Story': 'story',
  'Optional Missions & Tasks': 'story',
  Robberies: 'grind',
  'Fencing & Laundering': 'grind',
  Collectibles: 'collectible',
  Exploration: 'exploration',
  Races: 'activity',
  'Shooting Activities': 'activity',
  'Sports & Recreation': 'activity',
  'Strangers & Freaks': 'story',
  'Character-Specific': 'exploration',
};

const CHUNK_CAPS: Record<ActivityKind, number> = {
  story: 2,
  grind: 5,
  activity: 5,
  collectible: 15,
  exploration: 10,
};

export function activityKind(task: FastTaskEntry): ActivityKind {
  return KIND_BY_CATEGORY[task.item.category] ?? 'activity';
}

/** Recalibrated per-unit minutes: total estimate spread over required count,
 *  with floors/caps so one unit never looks absurdly fast or slow. */
export function perUnitMinutes(task: FastTaskEntry): number {
  const raw = task.totalEstMinutes / Math.max(1, task.item.requiredCount);
  if (task.item.isCurrency) return raw;
  return Math.max(1.5, Math.min(50, raw));
}

export function chunkForTask(
  task: FastTaskEntry,
  intensity: FastIntensity,
  rhythmStep: number,
  paceMultiplier = 1,
): Omit<FastChunk, 'score' | 'reasons'> {
  const kind = activityKind(task);
  const remainingCount = Math.max(0, task.item.requiredCount - task.current);
  const baseTarget = intensity === 'chill' ? 12 : intensity === 'grind' ? 28 : 18;
  // Session rhythm: short → medium → short → longer, so no wall of grind.
  const rhythm = [0.65, 1, 0.65, 1.35][rhythmStep % 4];
  const targetMinutes = baseTarget * rhythm;
  const perUnit = perUnitMinutes(task) * paceMultiplier;
  const step = task.item.stepSize && task.item.stepSize > 0 ? task.item.stepSize : 1;

  let chunkCount: number;
  if (task.item.isCurrency) {
    const chunkStep = 25000;
    chunkCount = Math.max(chunkStep, Math.round(targetMinutes / Math.max(perUnit, 0.0001) / chunkStep) * chunkStep);
  } else {
    chunkCount = Math.round(targetMinutes / perUnit);
    chunkCount = Math.max(step, Math.min(CHUNK_CAPS[kind], chunkCount));
    chunkCount = Math.round(chunkCount / step) * step;
  }
  chunkCount = Math.max(step, Math.min(remainingCount, chunkCount));

  const setup = 3 + Math.min(8, task.travelMinutes);
  const mid = Math.max(4, chunkCount * perUnit + setup);
  const gainPercent = task.item.weightPercent * (chunkCount / Math.max(1, task.item.requiredCount));
  const unit = task.item.unit;
  const label = task.item.isCurrency
    ? `Fence $${chunkCount.toLocaleString()} more`
    : chunkCount >= remainingCount
      ? `Finish ${task.item.name} (${remainingCount} ${unit} left)`
      : `Next ${chunkCount} ${unit} — ${task.item.name}`;

  return {
    task,
    kind,
    chunkCount,
    remainingCount,
    targetCount: Math.min(task.item.requiredCount, task.current + chunkCount),
    gainPercent,
    estimateLow: Math.max(3, Math.round(mid * 0.75)),
    estimateHigh: Math.round(mid * 1.4),
    estimateMid: Math.round(mid),
    label,
  };
}

export interface SchedulerOptions {
  intensity: FastIntensity;
  history: FastHistoryEntry[];
  /** itemId -> assignment step until which it is cooled down (skip) */
  cooldownUntil: Record<string, number>;
  step: number;
  paceByKind?: Partial<Record<ActivityKind, number>>;
  /** Learned pace per checklist category (Coach engine); wins over kind pace. */
  paceByCategory?: Record<string, number>;
  excludeItemId?: string;
  /** Platinum focus: checklist ids feeding a locked trophy get priority. */
  platinumIds?: Set<string>;
}

export function pickNextChunk(tasks: FastTaskEntry[], opts: SchedulerOptions): FastChunk | null {
  const recent = opts.history.slice(-6);
  const last = recent[recent.length - 1];
  const fatigueByKind = new Map<ActivityKind, number>();
  const fatigueByCategory = new Map<string, number>();
  recent.forEach((h, i) => {
    const decay = Math.pow(0.65, recent.length - 1 - i);
    fatigueByKind.set(h.kind, (fatigueByKind.get(h.kind) ?? 0) + h.minutes * decay);
    fatigueByCategory.set(h.category, (fatigueByCategory.get(h.category) ?? 0) + h.minutes * decay);
  });

  let best: FastChunk | null = null;
  for (const task of tasks) {
    if (task.item.id === opts.excludeItemId) continue;
    if ((opts.cooldownUntil[task.item.id] ?? -1) > opts.step) continue;
    const pace = opts.paceByCategory?.[task.item.category] ?? opts.paceByKind?.[activityKind(task)] ?? 1;
    const chunk = chunkForTask(task, opts.intensity, opts.step, pace);
    const roi = chunk.gainPercent / chunk.estimateMid; // % per minute
    const reasons: string[] = [];

    let score = Math.log1p(roi * 1000) * 10;
    if (roi > 0.01) reasons.push('Strong % per minute for a short chunk');

    // Variety: reward switching kind, punish repeating category/kind.
    if (last && chunk.kind !== last.kind) {
      score += 6;
      reasons.push(`Switches pace after ${last.kind}`);
    }
    const catFatigue = fatigueByCategory.get(task.item.category) ?? 0;
    const kindFatigue = fatigueByKind.get(chunk.kind) ?? 0;
    score -= Math.min(18, catFatigue * 0.45);
    score -= Math.min(10, kindFatigue * 0.18);
    if (catFatigue > 20) reasons.push('Category cooled down to avoid burnout');

    // Proximity: nearby county wins ties.
    score -= task.travelMinutes * 0.7;
    if (task.travelMinutes === 0) reasons.push(`Already in ${task.primaryRegion}`);

    // Finishing a nearly-done category feels good and clears the board.
    if (chunk.chunkCount >= chunk.remainingCount) {
      score += 5;
      reasons.push('Finishes this requirement completely');
    }
    if (task.item.missableRisk === 'confirmed_missable') {
      score += 8;
      reasons.push('Missable — do it before advancing');
    }
    // Platinum focus: trophy-feeding chunks first, pure 100% grind waits.
    if (opts.platinumIds) {
      if (opts.platinumIds.has(task.item.id)) {
        score += 30;
        reasons.unshift('Feeds a locked trophy — Platinum focus');
      } else {
        score -= 30;
      }
    }
    // Prefer chunks that fit the rhythm slot.
    const target = (opts.intensity === 'chill' ? 12 : opts.intensity === 'grind' ? 28 : 18) *
      [0.65, 1, 0.65, 1.35][opts.step % 4];
    score -= Math.abs(chunk.estimateMid - target) * 0.12;

    if (!best || score > best.score) {
      best = { ...chunk, score, reasons: reasons.slice(0, 3) };
    }
  }
  // If everything is cooled down, ignore cooldown rather than dead-end.
  if (!best && tasks.length) {
    return pickNextChunk(tasks, { ...opts, cooldownUntil: {} });
  }
  return best;
}

/** Learn pace: EMA of actual/estimated ratio, clamped so one outlier can't wreck estimates. */
export function updatePace(current: number, actualMinutes: number, estimatedMinutes: number): number {
  if (!(actualMinutes > 0) || !(estimatedMinutes > 0)) return current;
  const ratio = Math.max(0.5, Math.min(2, actualMinutes / estimatedMinutes));
  return Math.max(0.5, Math.min(2, current * 0.7 + ratio * 0.3));
}
