import { describe, expect, it } from 'vitest';
import {
  analyseCoach, EMPTY_COACH_MEMORY, fatigueFromHistory,
  recordCoachCompletion, recordCoachSkip, type CoachMemory,
} from '../../src/utils/coach';
import { computeAnalytics } from '../../src/utils/progress';
import { createInitialState, sanitizeAndMergeState } from '../../src/utils/storage';
import type { FastHistoryEntry } from '../../src/utils/fastScheduler';

const entry = (over: Partial<FastHistoryEntry> = {}): FastHistoryEntry => ({
  itemId: 'x', category: 'Collectibles', kind: 'collectible',
  minutes: 20, gainPercent: 0.2, at: Date.now(), ...over,
});

describe('coach engine', () => {
  it('analyses fresh state: ETAs, county focus, missable alert, session plan', () => {
    const st = createInitialState();
    const coach = analyseCoach(st, computeAnalytics(st), EMPTY_COACH_MEMORY);
    expect(coach.enabled).toBe(true);
    expect(coach.eta100Minutes).toBeGreaterThan(0);
    expect(coach.etaPlatinumMinutes).toBeGreaterThan(0);
    expect(coach.trophiesRemaining).toBeGreaterThan(0);
    expect(coach.countyFocus?.name).toBeTruthy();
    expect(coach.alerts.some((a) => a.id === 'missable')).toBe(true);
    expect(coach.sessionPlan.summary).toContain('min today');
    expect(coach.fatigueLevel).toBe('fresh');
  });

  it('settings toggle disables coach and persists through sanitize', () => {
    const st = createInitialState();
    st.settings.coachEnabled = false;
    const restored = sanitizeAndMergeState(JSON.parse(JSON.stringify(st)));
    expect(restored.settings.coachEnabled).toBe(false);
    expect(analyseCoach(restored, computeAnalytics(restored), EMPTY_COACH_MEMORY).enabled).toBe(false);
  });

  it('learns pace per category from actual vs estimated, clamped', () => {
    let memory: CoachMemory = EMPTY_COACH_MEMORY;
    memory = recordCoachCompletion(memory, entry(), 40, 20); // 2x slower
    expect(memory.paceByCategory.Collectibles).toBeGreaterThan(1);
    expect(memory.paceByCategory.Collectibles).toBeLessThanOrEqual(2);
    expect(memory.history).toHaveLength(1);
    // No learning from implausibly fast taps.
    const before = memory.paceByCategory.Collectibles;
    memory = recordCoachCompletion(memory, entry(), 1, 20);
    expect(memory.paceByCategory.Collectibles).toBe(before);
  });

  it('fatigue rises with same-kind streaks and skips; burnout forces chill', () => {
    const now = Date.now();
    const grind = Array.from({ length: 6 }, (_, i) =>
      entry({ kind: 'grind', category: 'Robberies', minutes: 25, at: now - (6 - i) * 60000 }));
    const { score } = fatigueFromHistory(grind, [], now);
    expect(score).toBeGreaterThanOrEqual(45);
    const st = createInitialState();
    const memory: CoachMemory = { ...EMPTY_COACH_MEMORY, history: grind };
    const coach = analyseCoach(st, computeAnalytics(st), memory, now);
    expect(coach.recommendedIntensity).toBe('chill');
    expect(coach.alerts.some((a) => a.id === 'inefficient-grind')).toBe(true);

    let skipped = EMPTY_COACH_MEMORY;
    for (let i = 0; i < 3; i++) {
      skipped = recordCoachSkip(skipped, { itemId: `s${i}`, category: 'Races', kind: 'activity', at: now });
    }
    expect(fatigueFromHistory([], skipped.skips, now).score).toBeGreaterThan(0);
  });

  it('pace per hour and ETA react to history and progress', () => {
    const st = createInitialState();
    const memory: CoachMemory = {
      ...EMPTY_COACH_MEMORY,
      history: [entry({ minutes: 30, gainPercent: 0.3 }), entry({ minutes: 30, gainPercent: 0.3 })],
    };
    const coach = analyseCoach(st, computeAnalytics(st), memory);
    expect(coach.pacePercentPerHour).toBeCloseTo(0.6, 5);
    expect(coach.sessionPlan.projectedGainPercent).toBeCloseTo(0.6, 5);

    const before = coach.eta100Minutes;
    for (const item of Object.keys(st.checklist)) {
      st.checklist[item].completed = true;
    }
    const done = analyseCoach(st, computeAnalytics(st), memory);
    expect(done.completionPercent).toBeGreaterThan(99);
    expect(done.eta100Minutes).toBeLessThan(before);
  });
});
