import { describe, expect, it, beforeEach } from 'vitest';
import { CHECKLIST_ITEMS } from '../../src/data/checklist';
import { COUNTY_MAP, getCountyBounds, getCountyForPin, isPointInPolygon, LEONIDA_COUNTIES } from '../../src/data/counties';
import { getTaskEstimate } from '../../src/data/fastEstimates';
import { DEFAULT_MAP_PINS, MAP_HEIGHT, MAP_WIDTH } from '../../src/data/mapPins';
import { findPinIdForChecklist, findPinIdForTrophy } from '../../src/data/pinLinks';
import { TROPHIES } from '../../src/data/trophies';
import { resolveSwipeTarget, SWIPE_TAB_ORDER } from '../../src/hooks/useSwipeTabs';
import { buildFastTaskQueue, formatMinutesCompact, groupFastQueue, solveKnapsackSession, estimateTravelMinutes } from '../../src/utils/fastQueue';
import { formatDateTime, formatDuration, formatNumber, formatRelativeTime } from '../../src/utils/format';
import { clearGuestState, hasMeaningfulProgress, readGuestState, writeGuestState } from '../../src/utils/guestStorage';
import { LruCache } from '../../src/utils/lruCache';
import { buildGtadbTileUrl, buildWorkerQuadtree, MAP_LAYER_PRESETS, runFilterAndClusterPipeline } from '../../src/utils/mapPipeline';
import { mergeTrackerStates, statesHaveProgressDiff, summarizeState } from '../../src/utils/merge';
import { computeAnalytics, computeAnalyticsMemoized, getChecklistItemFraction, isPlatinumReady, PLATINUM_TROPHY_ID } from '../../src/utils/progress';
import { applyPwaRootAttributes, getDisplayMode, getKeyboardInset, isIosDevice, isStandalonePwa, subscribeAppResume } from '../../src/utils/pwa';
import { computeRouteDistance, optimizeRoute2Opt } from '../../src/utils/routing';
import { BKTree, boundedLevenshtein, SearchIndex } from '../../src/utils/searchIndex';
import { buildQuadtree, fastGridCluster } from '../../src/utils/spatialIndex';
import { computeStateDiff } from '../../src/utils/stateDiff';
import { createInitialState, sanitizeAndMergeState, sanitizeCustomPins, sanitizePinOverrides, validateBackupJson } from '../../src/utils/storage';
import { clearSwrCache, readSwrCache, writeSwrCache } from '../../src/utils/swrCache';
import { applyChecklistToTrophySync } from '../../src/utils/sync';
import { getTileUrlsForLogicalBounds } from '../../src/utils/tilePrefetch';

describe('progress & analytics', () => {
  it('computes 0% fresh and 100% full with auto-Platinum', () => {
    const fresh = createInitialState();
    const a0 = computeAnalytics(fresh);
    expect(a0.story100WeightedPercent).toBe(0);
    expect(a0.trophiesUnlocked).toBe(0);
    expect(isPlatinumReady(fresh)).toBe(false);

    const full = createInitialState();
    for (const c of CHECKLIST_ITEMS) {
      full.checklist[c.id].current = c.requiredCount;
      full.checklist[c.id].completed = true;
    }
    for (const t of TROPHIES) {
      if (t.id !== PLATINUM_TROPHY_ID) {
        full.trophies[t.id].unlocked = true;
        full.trophies[t.id].status = 'completed';
      }
    }
    expect(isPlatinumReady(full)).toBe(true);
    const aFull = computeAnalytics(full);
    expect(Math.abs(aFull.story100WeightedPercent - 100)).toBeLessThan(0.05);
    expect(aFull.platinumUnlocked).toBe(true);
    expect(getChecklistItemFraction(CHECKLIST_ITEMS[0], -5)).toBe(0);
    expect(getChecklistItemFraction(CHECKLIST_ITEMS[0], 1e9)).toBe(1);
    expect(getChecklistItemFraction({ ...CHECKLIST_ITEMS[0], requiredCount: 0 }, 0)).toBe(1);
  });

  it('memoizes analytics by reference and cache key', () => {
    const st = createInitialState();
    const first = computeAnalyticsMemoized(st);
    expect(computeAnalyticsMemoized(st)).toBe(first);
    const clone = { ...st };
    expect(computeAnalyticsMemoized(clone)).toBe(first);
  });
});

describe('storage, merge, guestStorage & swrCache', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips guest storage and detects meaningful progress', () => {
    const empty = createInitialState();
    expect(hasMeaningfulProgress(empty)).toBe(false);
    expect(writeGuestState(empty)).toBeNull();
    expect(readGuestState()?.schemaVersion).toBe(1);

    const edited = createInitialState();
    edited.checklist['vaults-hit'].current = 3;
    expect(hasMeaningfulProgress(edited)).toBe(true);
    clearGuestState();
    expect(readGuestState()).toBeNull();
  });

  it('round-trips SWR cache and clears safely', () => {
    const st = createInitialState();
    writeSwrCache('uid-123', st);
    expect(readSwrCache()?.uid).toBe('uid-123');
    clearSwrCache('uid-123');
    expect(readSwrCache()).toBeNull();
  });

  it('sanitizes malformed pins, overrides, pollution, and invalid backups', () => {
    expect(validateBackupJson('{oops').valid).toBe(false);
    expect(validateBackupJson('{"schemaVersion":1,"checklist":{}}').valid).toBe(true);
    expect(sanitizeCustomPins([null, { id: 'x', title: 't', x: NaN, y: 1 }])).toHaveLength(0);
    expect(sanitizeCustomPins([{ id: 'ok', title: 'Spot', category: 'vault', x: 100, y: 200, color: '#ffffff' }])).toHaveLength(1);
    const ov = sanitizePinOverrides({ __proto__: { x: 1, y: 2 }, good: { x: 5000, y: -5 } });
    expect(ov.good).toEqual({ x: 768, y: 0 });
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    const dirty = createInitialState() as unknown as Record<string, unknown>;
    dirty.lastSavedAt = 'not-a-date';
    dirty.fastCurrentRegion = 'Atlantis';
    dirty.fastEstimateOverrides = { 'mini-golf': 25, bad: 10 };
    const clean = sanitizeAndMergeState(dirty);
    expect(clean.fastCurrentRegion).toBe('Leonida Keys');
    expect(clean.fastEstimateOverrides?.['mini-golf']).toBe(25);
    expect(clean.fastEstimateOverrides?.bad).toBeUndefined();
  });

  it('merges cloud + guest keeping max counters & unioning unlocks/journal', () => {
    const a = createInitialState();
    a.checklist['vaults-hit'].current = 5;
    a.journal = [{ id: 'j1', createdAt: '2026-01-01T00:00:00Z', chapter: 1, title: 'A', body: 'B', tags: [] }];
    const b = createInitialState();
    b.checklist['bank-jobs'].current = 4;
    b.trophies['top-fun'].unlocked = true;
    b.trophies['top-fun'].status = 'completed';
    expect(statesHaveProgressDiff(a, b)).toBe(true);
    const merged = mergeTrackerStates(a, b);
    expect(merged.checklist['vaults-hit'].current).toBe(5);
    expect(merged.checklist['bank-jobs'].current).toBe(4);
    expect(merged.trophies['top-fun'].unlocked).toBe(true);
    expect(merged.journal).toHaveLength(1);
    expect(summarizeState(merged).trophiesUnlocked).toBeGreaterThanOrEqual(2);
  });

  it('auto-syncs linked trophies and computes minimal state diff', () => {
    const st = createInitialState();
    st.checklist['vaults-hit'].current = 5;
    const synced = applyChecklistToTrophySync(st);
    expect(synced.next.trophies['maximum-withdrawal'].unlocked).toBe(true);
    expect(computeStateDiff(st, st).changedKeys).toHaveLength(0);
    const next = structuredClone(st);
    next.snoozedTaskIds = ['mini-golf'];
    const diff = computeStateDiff(st, next);
    expect(diff.changedKeys).toEqual(['snoozedTaskIds']);
    expect(diff.savingsPercent).toBeGreaterThan(90);
  });
});

describe('spatial, search, routing, LRU & format utils', () => {
  it('runs Quadtree range/nearest and O(n) hash-grid clustering', () => {
    const pts = DEFAULT_MAP_PINS.map((p) => ({ id: p.id, x: p.x, y: p.y }));
    const qt = buildQuadtree(pts, { minX: 0, minY: 0, maxX: MAP_WIDTH, maxY: MAP_HEIGHT });
    expect(qt.queryRange({ minX: 400, minY: 400, maxX: 550, maxY: 600 }).length).toBeGreaterThan(0);
    expect(qt.findNearest(494, 514)).not.toBeNull();
    expect(fastGridCluster(pts, 1, true).clusters.length).toBeGreaterThan(0);
    expect(fastGridCluster(pts, 4, true).clusters).toHaveLength(0);
  });

  it('handles mapPipeline filtering, culling, tile URLs & prefetch bounds', () => {
    const recs = DEFAULT_MAP_PINS.map((p) => ({
      id: p.id,
      x: p.x,
      y: p.y,
      category: p.category,
      county: p.county ?? null,
      completed: false,
      searchText: p.title.toLowerCase(),
      color: '#fff',
    }));
    const tree = buildWorkerQuadtree(recs);
    const out = runFilterAndClusterPipeline(recs, tree, {
      activeCategories: ['vault', 'shop'],
      activeCounty: 'vice-city',
      hideCompleted: false,
      searchQuery: '',
      viewportBounds: { minX: 420, minY: 450, maxX: 580, maxY: 590 },
      zoomLevel: 4,
      clusterEnabled: false,
    });
    expect(out.totalFiltered).toBeGreaterThan(0);
    expect(out.culledCount).toBeGreaterThan(0);
    const clustered = runFilterAndClusterPipeline(recs, tree, {
      activeCategories: ['vault', 'shop', 'waink'],
      activeCounty: 'all',
      hideCompleted: false,
      searchQuery: '',
      viewportBounds: null,
      zoomLevel: 1,
      clusterEnabled: true,
    });
    expect(clustered.clusters.length).toBeGreaterThan(0);
    expect(buildGtadbTileUrl('/', 0, 1, 1)).toBe('/map/gtadb/0/0,1,1.jpg');
    expect(MAP_LAYER_PRESETS.length).toBeGreaterThan(3);
    expect(getTileUrlsForLogicalBounds('/', { minX: 250, minY: 250, maxX: 500, maxY: 600 }, 2).length).toBeGreaterThan(0);
  });

  it('indexes Trie + BK-Tree fuzzy search with LRU caching', () => {
    const bk = new BKTree();
    ['meditation', 'flamingo', 'lombank'].forEach((w) => bk.insert(w));
    expect(bk.search('medittation', 2).some((h) => h.word === 'meditation')).toBe(true);
    expect(boundedLevenshtein('abc', 'abc')).toBe(0);
    expect(boundedLevenshtein('abcdef', 'a', 2)).toBe(3);

    const si = new SearchIndex([
      { id: '1', kind: 'pin', title: 'Yoga Vice Beach', keywords: 'meditation wellness' },
      { id: '2', kind: 'pin', title: 'Lombank Vault', keywords: 'bank heist' },
    ]);
    expect(si.search('yog')[0]?.id).toBe('1');
    expect(si.search('medittation')[0]?.id).toBe('1');
    expect(si.search('yog')[0]?.id).toBe('1'); // LRU hit
    expect(si.cacheHitRate).toBeGreaterThan(0);
  });

  it('evicts LRU entries, uncrosses 2-opt routes, formats values & checks pinLinks/counties', () => {
    const lru = new LruCache<string, number>(2);
    lru.set('a', 1);
    lru.set('b', 2);
    expect(lru.get('a')).toBe(1);
    lru.set('c', 3);
    expect(lru.get('b')).toBeUndefined();
    expect(lru.size).toBe(2);

    const crossed = [
      { id: '1', x: 0, y: 0 },
      { id: '2', x: 100, y: 100 },
      { id: '3', x: 100, y: 0 },
      { id: '4', x: 0, y: 100 },
    ];
    expect(computeRouteDistance(optimizeRoute2Opt(crossed))).toBeLessThanOrEqual(computeRouteDistance(crossed));

    expect(formatNumber(12345)).toBe('12,345');
    expect(formatNumber(500, true)).toBe('$500');
    expect(formatDuration(45)).toBe('~45m');
    expect(formatDuration(120)).toBe('~2h');
    expect(formatDuration(0)).toBeNull();
    expect(formatDateTime('2026-12-25T12:00:00Z')).not.toBe('—');
    expect(formatDateTime('bad')).toBe('—');
    expect(formatRelativeTime()).toBe('Never');
    expect(formatRelativeTime('invalid')).toBe('Unknown');
    expect(formatRelativeTime(new Date().toISOString())).toBe('Just now');
    expect(formatRelativeTime(new Date(Date.now() - 30_000).toISOString())).toMatch(/s ago$/);
    expect(formatRelativeTime(new Date(Date.now() - 300_000).toISOString())).toMatch(/m ago$/);
    expect(formatRelativeTime(new Date(Date.now() - 7_200_000).toISOString())).toMatch(/h ago$/);
    expect(formatRelativeTime(new Date(Date.now() - 172_800_000).toISOString())).not.toBe('Never');
    expect(typeof formatRelativeTime(new Date().toISOString())).toBe('string');
    expect(findPinIdForChecklist('vaults-hit')).toBeTruthy();
    expect(findPinIdForTrophy('little-boxes')).toBeTruthy();
    for (const c of LEONIDA_COUNTIES) {
      const b = getCountyBounds(c);
      expect(b.maxX).toBeGreaterThan(b.minX);
      expect(isPointInPolygon(b.minX + 10, b.minY + 10, c.polygon)).toBeDefined();
    }
    expect(getCountyForPin({ x: 494, y: 514, county: 'vice-city' })).toBe('vice-city');
    expect(COUNTY_MAP.keys.name).toBe('Leonida Keys');
  });
});

describe('Fast 100%, PWA & swipe hooks', () => {
  it('ranks tasks by ROI, groups queue, runs DP knapsack, and formats durations', () => {
    expect(estimateTravelMinutes('Vice City', ['Vice City'])).toBe(0);
    expect(estimateTravelMinutes('Vice City', ['Leonida Keys'])).toBeGreaterThan(0);
    expect(formatMinutesCompact(45)).toBe('45m');
    expect(formatMinutesCompact(125)).toBe('2h 5m');
    expect(getTaskEstimate(CHECKLIST_ITEMS[0]).estMinutes).toBeGreaterThan(0);

    const st = createInitialState();
    const queue = buildFastTaskQueue(CHECKLIST_ITEMS, st.checklist, DEFAULT_MAP_PINS, {
      currentChapter: 6,
      currentRegion: 'Leonida Keys',
      countyFilter: 'all',
      categoryFilter: 'all',
      excludeCars: false,
      excludeHunting: false,
      excludeWeapons: false,
      excludeMainStory: false,
      currentChapterOnly: false,
      spoilerSafe: true,
      snoozedIds: new Set(),
    });
    expect(queue.length).toBe(CHECKLIST_ITEMS.length);
    const groups = groupFastQueue(queue);
    expect(groups.doNext).toBeTruthy();
    const plan = solveKnapsackSession(queue, 120, 'Leonida Keys');
    expect(plan.totalMinutes).toBeLessThanOrEqual(120);
    const filtered = buildFastTaskQueue(CHECKLIST_ITEMS, st.checklist, DEFAULT_MAP_PINS, {
      currentChapter: 2,
      currentRegion: 'Vice City',
      countyFilter: 'all',
      categoryFilter: 'all',
      excludeCars: true,
      excludeHunting: true,
      excludeWeapons: true,
      excludeMainStory: true,
      currentChapterOnly: true,
      spoilerSafe: true,
      snoozedIds: new Set(['mini-golf']),
    });
    expect(filtered.every((t) => t.item.chapter <= 2 && t.item.id !== 'mini-golf')).toBe(true);
    const unsub = subscribeAppResume(() => undefined);
    unsub();
  });

  it('handles PWA helpers and swipe tab resolution safely', () => {
    const attrs = applyPwaRootAttributes();
    expect(typeof attrs.standalone).toBe('boolean');
    expect(typeof isStandalonePwa()).toBe('boolean');
    expect(typeof isIosDevice()).toBe('boolean');
    expect(['standalone', 'browser']).toContain(getDisplayMode());
    expect(getKeyboardInset(844, 520, 0)).toBe(324);
    expect(getKeyboardInset(844, 830, 0)).toBe(0);
    expect(SWIPE_TAB_ORDER).toContain('fast');
    expect(resolveSwipeTarget('dashboard', -100, 5, 200)).toBe('fast');
    expect(resolveSwipeTarget('map', -100, 5, 200)).toBeNull();
  });
});
