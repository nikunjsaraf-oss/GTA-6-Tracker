/*
 * On-device Coach engine — no LLM, no API, no server.
 * Pure rules/statistics over tracker state + locally learned pace.
 * Runs offline, private: memory lives only in localStorage on this device.
 * Recomputed from state on every tick/skip, so Home/Fast/Sweep/Map
 * priorities always reflect the latest progress.
 */
import { CHECKLIST_ITEMS } from '../data/checklist';
import { DEFAULT_MAP_PINS } from '../data/mapPins';
import { TROPHIES } from '../data/trophies';
import type { TrackerState } from '../types';
import { groupPinsByCounty, currentCounty } from './countySweep';
import { platinumStats, isPlatinumFocus } from './focus';
import type { ActivityKind, FastHistoryEntry } from './fastScheduler';
import { updatePace } from './fastScheduler';
import { getChecklistItemFraction, PLATINUM_TROPHY_ID, type TrackerAnalytics } from './progress';

export interface CoachSkip { itemId: string; category: string; kind: ActivityKind; at: number }

export interface CoachMemory {
  history: FastHistoryEntry[];
  skips: CoachSkip[];
  /** Learned actual/estimated pace multiplier per checklist category. */
  paceByCategory: Record<string, number>;
  paceByKind: Partial<Record<ActivityKind, number>>;
  sessionMinutesTarget: number;
}

export const EMPTY_COACH_MEMORY: CoachMemory = {
  history: [], skips: [], paceByCategory: {}, paceByKind: {}, sessionMinutesTarget: 60,
};

const COACH_KEY = 'coach-engine-v1';
const LEGACY_FAST_KEY = 'fast-coach-v1';

export function loadCoachMemory(): CoachMemory {
  try {
    const raw = localStorage.getItem(COACH_KEY);
    if (raw) return { ...EMPTY_COACH_MEMORY, ...(JSON.parse(raw) as Partial<CoachMemory>) };
    // Seed from the Fast tab's existing local coach state so nothing learned is lost.
    const legacy = localStorage.getItem(LEGACY_FAST_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as Partial<CoachMemory> & { sessionMinutes?: number };
      return {
        ...EMPTY_COACH_MEMORY,
        history: parsed.history ?? [],
        paceByKind: parsed.paceByKind ?? {},
        sessionMinutesTarget: parsed.sessionMinutes ?? 60,
      };
    }
  } catch { /* private mode / corrupt */ }
  return EMPTY_COACH_MEMORY;
}

export function saveCoachMemory(memory: CoachMemory): void {
  try { localStorage.setItem(COACH_KEY, JSON.stringify(memory)); } catch { /* private mode */ }
}

/** Pure: record a completed chunk; learn pace for its category + kind. */
export function recordCoachCompletion(
  memory: CoachMemory,
  entry: FastHistoryEntry,
  actualMinutes?: number,
  estimatedMinutes?: number,
): CoachMemory {
  const learn = actualMinutes !== undefined && estimatedMinutes !== undefined
    && actualMinutes > 2 && estimatedMinutes > 0;
  return {
    ...memory,
    history: [...memory.history.slice(-49), entry],
    paceByCategory: learn
      ? { ...memory.paceByCategory, [entry.category]: updatePace(memory.paceByCategory[entry.category] ?? 1, actualMinutes, estimatedMinutes) }
      : memory.paceByCategory,
    paceByKind: learn
      ? { ...memory.paceByKind, [entry.kind]: updatePace(memory.paceByKind[entry.kind] ?? 1, actualMinutes, estimatedMinutes) }
      : memory.paceByKind,
  };
}

export function recordCoachSkip(memory: CoachMemory, skip: CoachSkip): CoachMemory {
  return { ...memory, skips: [...memory.skips.slice(-29), skip] };
}

export type CoachAlertTone = 'warning' | 'opportunity' | 'info';
export interface CoachAlert { id: string; tone: CoachAlertTone; title: string; detail: string }

export interface CoachAnalysis {
  enabled: boolean;
  platinumFocus: boolean;
  completionPercent: number;
  platinumPercent: number;
  trophiesRemaining: number;
  /** Remaining playtime at learned pace. */
  eta100Minutes: number;
  etaPlatinumMinutes: number;
  /** Observed % gained per hour from completed chunks (null until history exists). */
  pacePercentPerHour: number | null;
  fatigueScore: number; // 0 fresh … 100 burnt out
  fatigueLevel: 'fresh' | 'steady' | 'tired' | 'burnout-risk';
  fatigueReason: string;
  /** Effective intensity after burnout protection. */
  recommendedIntensity: 'chill' | 'balanced' | 'grind';
  countyFocus: { name: string; percent: number; remaining: number } | null;
  trophyClose: { name: string; left: number; target: number } | null;
  sessionPlan: { minutes: number; projectedGainPercent: number; summary: string };
  alerts: CoachAlert[];
  headline: string;
}

const KIND_FATIGUE_WEIGHT: Record<ActivityKind, number> = {
  grind: 1.4, collectible: 1.15, activity: 0.9, story: 0.7, exploration: 0.6,
};

export function fatigueFromHistory(history: FastHistoryEntry[], skips: CoachSkip[], now = Date.now()): {
  score: number; reason: string;
} {
  const recent = history.filter((h) => now - h.at < 6 * 3_600_000).slice(-8);
  let score = 0;
  recent.forEach((h, i) => {
    const decay = Math.pow(0.75, recent.length - 1 - i);
    score += h.minutes * KIND_FATIGUE_WEIGHT[h.kind] * decay * 0.55;
  });
  // Same kind back-to-back is the classic burnout pattern.
  let streak = 0;
  for (let i = recent.length - 1; i > 0; i--) {
    if (recent[i].kind === recent[i - 1].kind) streak += 1; else break;
  }
  score += streak * 9;
  const recentSkips = skips.filter((s) => now - s.at < 3_600_000).length;
  score += Math.min(24, recentSkips * 8);
  score = Math.round(Math.max(0, Math.min(100, score)));
  const reason = score >= 70
    ? 'Long same-kind streak — rotating to a lighter kind and shorter chunks.'
    : score >= 45
      ? 'Fatigue building — mixing kinds and easing chunk size.'
      : recentSkips >= 2
        ? 'Recent skips noted — cooled those tasks down.'
        : 'Fresh — normal rhythm.';
  return { score, reason };
}

export function analyseCoach(
  state: TrackerState,
  analytics: TrackerAnalytics,
  memory: CoachMemory,
  now = Date.now(),
): CoachAnalysis {
  const enabled = state.settings.coachEnabled !== false;
  const platinumFocus = isPlatinumFocus(state);
  const ps = platinumStats(state);

  // Remaining 100% time: per-item estimate × fraction left × learned category pace.
  let eta100 = 0;
  for (const item of CHECKLIST_ITEMS) {
    const cur = state.checklist[item.id]?.current ?? 0;
    if (state.checklist[item.id]?.completed || cur >= item.requiredCount) continue;
    const fracLeft = 1 - getChecklistItemFraction(item, cur);
    const pace = memory.paceByCategory[item.category] ?? 1;
    eta100 += (item.estimatedMinutes ?? 90) * fracLeft * pace;
  }
  const avgPace = Object.values(memory.paceByCategory);
  const paceFactor = avgPace.length ? avgPace.reduce((a, b) => a + b, 0) / avgPace.length : 1;
  const etaPlatinum = ps.etaMinutes * paceFactor;

  const histMinutes = memory.history.reduce((s, h) => s + h.minutes, 0);
  const histGain = memory.history.reduce((s, h) => s + h.gainPercent, 0);
  const pacePercentPerHour = histMinutes >= 20 && histGain > 0
    ? Math.round((histGain / histMinutes) * 60 * 100) / 100
    : null;

  const { score: fatigueScore, reason: fatigueReason } = fatigueFromHistory(memory.history, memory.skips, now);
  const fatigueLevel = fatigueScore >= 70 ? 'burnout-risk'
    : fatigueScore >= 45 ? 'tired' : fatigueScore >= 20 ? 'steady' : 'fresh';
  const recommendedIntensity = fatigueScore >= 45 ? 'chill' : 'balanced';

  const groups = groupPinsByCounty(DEFAULT_MAP_PINS, state);
  const county = currentCounty(groups);
  const countyFocus = county && county.remaining > 0
    ? { name: county.name, percent: county.percent, remaining: county.remaining }
    : null;

  let trophyClose: CoachAnalysis['trophyClose'] = null;
  for (const t of TROPHIES) {
    if (t.id === PLATINUM_TROPHY_ID || state.trophies[t.id]?.unlocked) continue;
    const target = t.targetCount ?? 0;
    const cur = state.trophies[t.id]?.currentCount ?? 0;
    if (target > 1 && cur > 0) {
      const left = target - cur;
      if (left <= Math.max(3, target * 0.1) && (!trophyClose || left < trophyClose.left)) {
        trophyClose = { name: t.name, left, target };
      }
    }
  }

  const alerts: CoachAlert[] = [];
  if (analytics.highRiskRemaining > 0) {
    alerts.push({
      id: 'missable', tone: 'warning', title: 'Missable risk',
      detail: `${analytics.highRiskRemaining} high-risk missable${analytics.highRiskRemaining === 1 ? '' : 's'} still open — clear before advancing the story.`,
    });
  }
  const nearlyDoneCounty = groups.find((g) => g.remaining > 0 && g.remaining <= 25 && g.percent >= 80);
  if (nearlyDoneCounty) {
    alerts.push({
      id: 'county-close', tone: 'opportunity', title: `${nearlyDoneCounty.name} nearly swept`,
      detail: `Only ${nearlyDoneCounty.remaining} left (${nearlyDoneCounty.percent.toFixed(0)}% done) — finish it for a clean county.`,
    });
  }
  if (trophyClose) {
    alerts.push({
      id: 'trophy-close', tone: 'opportunity', title: `Trophy close: ${trophyClose.name}`,
      detail: `${trophyClose.left} of ${trophyClose.target} left — a short chunk could unlock it.`,
    });
  }
  const last3 = memory.history.slice(-3);
  if (last3.length === 3 && last3.every((h) => h.kind === last3[0].kind)) {
    alerts.push({
      id: 'inefficient-grind', tone: 'warning', title: 'Inefficient grind pattern',
      detail: `Last 3 chunks were all ${last3[0].kind}. Coach is rotating kind to protect pace.`,
    });
  }
  if (fatigueLevel === 'burnout-risk') {
    alerts.push({
      id: 'burnout', tone: 'warning', title: 'Burnout risk',
      detail: 'Shorter, lighter chunks until fatigue drops — or take a break; progress is saved.',
    });
  }

  const sessionMinutes = memory.sessionMinutesTarget || 60;
  const projectedGainPercent = pacePercentPerHour !== null
    ? Math.round(pacePercentPerHour * (sessionMinutes / 60) * 100) / 100
    : Math.round(Math.min(100 - analytics.story100WeightedPercent, sessionMinutes / 60 * 0.6) * 100) / 100;
  const sessionPlan = {
    minutes: sessionMinutes,
    projectedGainPercent,
    summary: `${sessionMinutes} min today → ~+${projectedGainPercent.toFixed(2)}%`
      + (countyFocus ? `, sweeping ${countyFocus.name}` : '')
      + (platinumFocus ? ', trophy chunks first' : ', mixed kinds'),
  };

  const headline = fatigueLevel === 'burnout-risk'
    ? 'Ease off — light chunks only'
    : trophyClose
      ? `${trophyClose.name} is within reach`
      : nearlyDoneCounty
        ? `Finish ${nearlyDoneCounty.name}`
        : countyFocus
          ? `Sweep ${countyFocus.name} next`
          : 'Steady progress — keep the rhythm';

  return {
    enabled, platinumFocus,
    completionPercent: analytics.story100WeightedPercent,
    platinumPercent: ps.percent,
    trophiesRemaining: ps.remaining,
    eta100Minutes: Math.round(eta100),
    etaPlatinumMinutes: Math.round(etaPlatinum),
    pacePercentPerHour, fatigueScore, fatigueLevel, fatigueReason, recommendedIntensity,
    countyFocus, trophyClose, sessionPlan, alerts: alerts.slice(0, 4), headline,
  };
}
