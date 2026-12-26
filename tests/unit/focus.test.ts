import { describe, expect, it } from 'vitest';
import { CHECKLIST_ITEMS } from '../../src/data/checklist';
import { DEFAULT_MAP_PINS } from '../../src/data/mapPins';
import { TROPHIES } from '../../src/data/trophies';
import { buildFastTaskQueue } from '../../src/utils/fastQueue';
import { pickNextChunk } from '../../src/utils/fastScheduler';
import {
  focusMode, isPlatinumPin, platinumChecklistIds, platinumStats,
  roadmapStage, sortRoadmap,
} from '../../src/utils/focus';
import { PLATINUM_TROPHY_ID } from '../../src/utils/progress';
import { createInitialState, sanitizeAndMergeState } from '../../src/utils/storage';

describe('focus mode toggle', () => {
  it('defaults to completion and persists platinum through sanitize', () => {
    const st = createInitialState();
    expect(focusMode(st)).toBe('completion');
    st.settings.focusMode = 'platinum';
    const restored = sanitizeAndMergeState(JSON.parse(JSON.stringify(st)));
    expect(focusMode(restored)).toBe('platinum');
    // Shared progress: checklist/trophy state untouched by the toggle.
    expect(restored.checklist).toEqual(st.checklist);
  });

  it('platinum checklist ids feed locked trophies and shrink as they unlock', () => {
    const st = createInitialState();
    const ids = platinumChecklistIds(st);
    expect(ids.size).toBeGreaterThan(0);
    for (const id of ids) {
      const item = CHECKLIST_ITEMS.find((c) => c.id === id);
      const trophy = TROPHIES.find((t) => t.relatedChecklistIds.includes(id));
      expect(item || trophy).toBeTruthy();
    }
    for (const t of TROPHIES) if (st.trophies[t.id]) st.trophies[t.id].unlocked = true;
    expect(platinumChecklistIds(st).size).toBe(0);
  });

  it('platinum stats count remaining, percent, eta and missables', () => {
    const st = createInitialState();
    const stats = platinumStats(st);
    expect(stats.total).toBe(TROPHIES.length - 1);
    expect(stats.remaining).toBe(stats.total);
    expect(stats.percent).toBe(0);
    expect(stats.etaMinutes).toBeGreaterThan(0);
    expect(stats.missableRemaining).toBeGreaterThan(0);
    const first = TROPHIES.find((t) => t.id !== PLATINUM_TROPHY_ID)!;
    st.trophies[first.id].unlocked = true;
    expect(platinumStats(st).remaining).toBe(stats.total - 1);
  });

  it('roadmap orders story, missables, collectibles, grind, platinum last', () => {
    const st = createInitialState();
    const sorted = sortRoadmap(TROPHIES, st);
    expect(sorted[sorted.length - 1].id).toBe(PLATINUM_TROPHY_ID);
    const rank = { story: 0, missables: 1, collectibles: 2, grind: 3 } as const;
    const ranks = sorted.slice(0, -1).map((t) => rank[roadmapStage(t)]);
    expect([...ranks].sort((a, b) => a - b)).toEqual(ranks);
  });

  it('isPlatinumPin matches trophy/checklist/category links only', () => {
    const st = createInitialState();
    const ids = platinumChecklistIds(st);
    const linked = [...ids][0];
    const base = DEFAULT_MAP_PINS[0];
    expect(isPlatinumPin({ ...base, trophyId: 'x', checklistId: undefined }, ids)).toBe(true);
    expect(isPlatinumPin({ ...base, trophyId: undefined, checklistId: linked }, ids)).toBe(true);
    expect(isPlatinumPin({ ...base, trophyId: undefined, checklistId: 'nope' }, ids, linked)).toBe(true);
    expect(isPlatinumPin({ ...base, trophyId: undefined, checklistId: 'nope' }, ids)).toBe(false);
  });

  it('fast scheduler prioritises trophy chunks in platinum focus', () => {
    const st = createInitialState();
    const tasks = buildFastTaskQueue(CHECKLIST_ITEMS, st.checklist, DEFAULT_MAP_PINS, {
      currentChapter: 1, currentRegion: 'Leonida Keys', countyFilter: 'all', categoryFilter: 'all',
      excludeCars: false, excludeHunting: false, excludeWeapons: false, excludeMainStory: false,
      currentChapterOnly: false, spoilerSafe: false, snoozedIds: new Set(),
    });
    const ids = platinumChecklistIds(st);
    const pick = pickNextChunk(tasks, {
      intensity: 'balanced', history: [], cooldownUntil: {}, step: 0, platinumIds: ids,
    })!;
    expect(ids.has(pick.task.item.id)).toBe(true);
    expect(pick.reasons[0]).toContain('Platinum focus');
  });
});
