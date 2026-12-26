import { describe, expect, it } from 'vitest';
import { CHECKLIST_ITEMS } from '../../src/data/checklist';
import { DEFAULT_MAP_PINS } from '../../src/data/mapPins';
import { buildFastTaskQueue } from '../../src/utils/fastQueue';
import { chunkForTask, pickNextChunk, updatePace } from '../../src/utils/fastScheduler';
import { createInitialState } from '../../src/utils/storage';

function tasks() {
  const st = createInitialState();
  return buildFastTaskQueue(CHECKLIST_ITEMS, st.checklist, DEFAULT_MAP_PINS, {
    currentChapter: 1, currentRegion: 'Leonida Keys', countyFilter: 'all', categoryFilter: 'all',
    excludeCars: false, excludeHunting: false, excludeWeapons: false, excludeMainStory: false,
    currentChapterOnly: false, spoilerSafe: false, snoozedIds: new Set(),
  });
}

describe('fast scheduler chunking', () => {
  it('breaks big requirements into small chunks with estimate ranges', () => {
    const all = tasks();
    for (const t of all) {
      const c = chunkForTask(t, 'balanced', 1);
      expect(c.chunkCount).toBeLessThanOrEqual(c.remainingCount);
      expect(c.estimateLow).toBeLessThanOrEqual(c.estimateHigh);
      expect(c.estimateMid).toBeLessThanOrEqual(90);
      if (!t.item.isCurrency && t.item.requiredCount > 20) {
        expect(c.chunkCount).toBeLessThan(t.item.requiredCount);
      }
    }
    const robberies = all.find((t) => t.item.id === 'stick-ups')!;
    expect(chunkForTask(robberies, 'balanced', 1).chunkCount).toBeLessThanOrEqual(5);
  });

  it('rotates kinds and cools down skipped tasks', () => {
    const all = tasks();
    const first = pickNextChunk(all, { intensity: 'balanced', history: [], cooldownUntil: {}, step: 0 })!;
    expect(first).toBeTruthy();
    const second = pickNextChunk(all, {
      intensity: 'balanced',
      history: [{ itemId: first.task.item.id, category: first.task.item.category, kind: first.kind, minutes: 30, gainPercent: 1, at: 0 }],
      cooldownUntil: { [first.task.item.id]: 5 },
      step: 1,
    })!;
    expect(second.task.item.id).not.toBe(first.task.item.id);
    expect(second.kind).not.toBe(first.kind);
  });

  it('learns pace with clamping', () => {
    expect(updatePace(1, 30, 15)).toBeCloseTo(1.3);
    expect(updatePace(1, 1000, 10)).toBeLessThanOrEqual(1.3);
    expect(updatePace(1, 0, 10)).toBe(1);
  });
});
