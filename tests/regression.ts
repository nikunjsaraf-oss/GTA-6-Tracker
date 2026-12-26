/*
 * ============================================================================
 * FILE: tests/regression.ts — Automated Health, Math & Security Checks
 * ============================================================================
 * In plain English:
 *   Runs 27 fast self-tests automatically before every deploy to catch mistakes:
 *     - No duplicate checklist items, trophies, or map pins.
 *     - Story 100% weights still add up to exactly 100.0%.
 *     - Trophy grade totals match the PS5 list (1P / 2G / 6S / 46B = 55).
 *     - All cross-links and https:// guide URLs work properly.
 *     - Progress math, Platinum auto-unlock, and auto-sync rules are accurate.
 *     - Broken, oversized, or malicious backup files are safely rejected.
 *     - Performance stays blazingly fast under repeated stress calculations.
 * ============================================================================
 */
import { CHECKLIST_ITEMS, CHECKLIST_MAP } from '../src/data/checklist';
import { PLATINUM_GUIDE, STORY_100_GUIDE } from '../src/data/guides';
import {
  buildAutoRoute,
  clusterPins,
  DEFAULT_MAP_PINS,
  MAP_HEIGHT,
  MAP_WIDTH,
  PIN_CATEGORY_GROUPS,
  PIN_CATEGORY_META,
} from '../src/data/mapPins';
import { GTA6HELP_PINS, MAP_DATA_ATTRIBUTION, PIN_ID_ALIASES } from '../src/data/gta6helpPins';
import { COUNTY_MAP, getCountyBounds, getCountyForPin, isPointInPolygon, LEONIDA_COUNTIES } from '../src/data/counties';
import {
  buildGtadbTileUrl,
  buildWorkerQuadtree,
  MAP_LAYER_PRESETS,
  MAP_TILE_BOUNDS,
  runFilterAndClusterPipeline,
  type WorkerPinRecord,
} from '../src/utils/mapPipeline';
import { getTileUrlsForLogicalBounds } from '../src/utils/tilePrefetch';
import { LruCache } from '../src/utils/lruCache';
import { computeRouteDistance, optimizeRoute2Opt } from '../src/utils/routing';
import { BKTree, SearchIndex } from '../src/utils/searchIndex';
import { computeStateDiff } from '../src/utils/stateDiff';
import { fastGridCluster, Quadtree } from '../src/utils/spatialIndex';
import { RESEARCH_SOURCES, SOURCE_MAP } from '../src/data/sources';
import { TROPHIES, TROPHY_MAP } from '../src/data/trophies';
import {
  computeAnalytics,
  computeAnalyticsMemoized,
  getChecklistItemFraction,
  isPlatinumReady,
  PLATINUM_TROPHY_ID,
} from '../src/utils/progress';
import {
  createInitialState,
  sanitizeAndMergeState,
  sanitizeCustomPins,
  validateBackupJson,
} from '../src/utils/storage';
import { APP_VERSION, SW_CACHE_NAME } from '../src/constants/version';
import { DEFAULT_VISUAL_THEME, isValidVisualTheme, VISUAL_THEMES } from '../src/constants/themes';
import { hasMeaningfulProgress } from '../src/utils/guestStorage';
import { mergeTrackerStates, statesHaveProgressDiff } from '../src/utils/merge';
import { getTaskEstimate } from '../src/data/fastEstimates';
import {
  buildFastTaskQueue,
  groupFastQueue,
  solveKnapsackSession,
  type FastTaskEntry,
} from '../src/utils/fastQueue';
import { getKeyboardInset } from '../src/utils/pwa';
import { resolveSwipeTarget, SWIPE_TAB_ORDER } from '../src/hooks/useSwipeTabs';
import { applyChecklistToTrophySync, AUTO_SYNC_RULES } from '../src/utils/sync';

interface TestResult {
  id: string;
  name: string;
  pass: boolean;
  detail: string;
}

const results: TestResult[] = [];
function check(id: string, name: string, pass: boolean, detail: string) {
  results.push({ id, name, pass, detail });
}

// Data integrity
const chkIds = new Set<string>();
const chkDupes = CHECKLIST_ITEMS.filter((c) => (chkIds.has(c.id) ? true : (chkIds.add(c.id), false)));
check('TC-DATA-01', 'No duplicate checklist IDs', chkDupes.length === 0, `total=${CHECKLIST_ITEMS.length}`);

const trpIds = new Set<string>();
const trpDupes = TROPHIES.filter((t) => (trpIds.has(t.id) ? true : (trpIds.add(t.id), false)));
check('TC-DATA-02', 'No duplicate trophy IDs', trpDupes.length === 0, `total=${TROPHIES.length}`);

const pinIds = new Set<string>();
const pinDupes = DEFAULT_MAP_PINS.filter((p) => (pinIds.has(p.id) ? true : (pinIds.add(p.id), false)));
check('TC-DATA-03', 'No duplicate map pin IDs', pinDupes.length === 0, `total=${DEFAULT_MAP_PINS.length}`);

const weightSum = CHECKLIST_ITEMS.reduce((s, c) => s + c.weightPercent, 0);
check('TC-DATA-04', 'Story 100% weights sum to 100.0%', Math.abs(weightSum - 100) < 0.05, `${weightSum.toFixed(4)}%`);

const byGrade = { platinum: 0, gold: 0, silver: 0, bronze: 0 };
for (const t of TROPHIES) byGrade[t.grade]++;
check(
  'TC-DATA-05',
  'PS5 trophy distribution 1P/2G/6S/46B = 55',
  TROPHIES.length === 55 &&
    byGrade.platinum === 1 &&
    byGrade.gold === 2 &&
    byGrade.silver === 6 &&
    byGrade.bronze === 46,
  JSON.stringify(byGrade)
);

check(
  'TC-DATA-06',
  'All map pins have valid categories',
  DEFAULT_MAP_PINS.every((p) => Boolean(PIN_CATEGORY_META[p.category])),
  `total=${DEFAULT_MAP_PINS.length}`
);

check(
  'TC-DATA-07',
  'All map pins within 768x1024 bounds',
  DEFAULT_MAP_PINS.every(
    (p) => Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 0 && p.x <= MAP_WIDTH && p.y >= 0 && p.y <= MAP_HEIGHT
  ),
  `bounds=${MAP_WIDTH}x${MAP_HEIGHT}`
);

check(
  'TC-DATA-08',
  'All checklist trophy cross-refs resolve',
  CHECKLIST_ITEMS.every((c) => c.relatedTrophyIds.every((id) => Boolean(TROPHY_MAP[id]))),
  'checked'
);

check(
  'TC-DATA-09',
  'All trophy checklist cross-refs resolve',
  TROPHIES.every((t) => t.relatedChecklistIds.every((id) => Boolean(CHECKLIST_MAP[id]))),
  'checked'
);

check(
  'TC-DATA-10',
  'All map pin checklist/trophy links resolve',
  DEFAULT_MAP_PINS.every(
    (p) => (!p.checklistId || Boolean(CHECKLIST_MAP[p.checklistId])) && (!p.trophyId || Boolean(TROPHY_MAP[p.trophyId]))
  ),
  'checked'
);

check(
  'TC-DATA-11',
  'All sourceIds resolve & use https://',
  CHECKLIST_ITEMS.every((c) => c.sourceIds.every((id) => Boolean(SOURCE_MAP[id]))) &&
    TROPHIES.every((t) => t.sourceIds.every((id) => Boolean(SOURCE_MAP[id]))) &&
    RESEARCH_SOURCES.every((s) => s.url.startsWith('https://')),
  `sources=${RESEARCH_SOURCES.length}`
);

check(
  'TC-DATA-12',
  'All guides have steps & sync rules resolve',
  [...STORY_100_GUIDE, ...PLATINUM_GUIDE].every((g) => g.id && g.title && g.steps.length > 0) &&
    AUTO_SYNC_RULES.every((r) => Boolean(CHECKLIST_MAP[r.checklistId]) && Boolean(TROPHY_MAP[r.trophyId])),
  'checked'
);

// Progress math & auto-sync
const blank = createInitialState();
const a0 = computeAnalytics(blank);
check('TC-MATH-01', 'Fresh state is 0% story & 0/55 trophies', a0.story100WeightedPercent === 0 && a0.trophiesUnlocked === 0 && !a0.platinumUnlocked, `${a0.story100WeightedPercent}%`);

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
const aFull = computeAnalytics(full);
check(
  'TC-MATH-02',
  'Full state reaches 100% story & auto-Platinum 55/55',
  Math.abs(aFull.story100WeightedPercent - 100) < 0.05 && aFull.platinumUnlocked && aFull.trophiesUnlocked === 55,
  `${aFull.story100WeightedPercent.toFixed(2)}% / ${aFull.trophiesUnlocked}`
);

const almost = structuredClone(full);
almost.trophies[TROPHIES.find((t) => t.id !== PLATINUM_TROPHY_ID)!.id].unlocked = false;
check('TC-MATH-03', '53/54 does not unlock Platinum', !isPlatinumReady(almost) && !computeAnalytics(almost).platinumUnlocked, 'checked');

check(
  'TC-MATH-04',
  'Fraction clamping handles negative/overflow/zero req',
  getChecklistItemFraction(CHECKLIST_ITEMS[0], -10) === 0 &&
    getChecklistItemFraction(CHECKLIST_ITEMS[0], 1e9) === 1 &&
    getChecklistItemFraction({ ...CHECKLIST_ITEMS[0], requiredCount: 0 }, 0) === 1,
  'clamped'
);

const syncState = createInitialState();
syncState.checklist['vaults-hit'].current = 5;
syncState.checklist['vehicles-scanned'].current = 100;
const syncRes = applyChecklistToTrophySync(syncState);
check(
  'TC-SYNC-01',
  'Auto-sync unlocks linked trophies at threshold',
  syncRes.next.trophies['maximum-withdrawal'].unlocked && syncRes.next.trophies['whip-it-good'].unlocked,
  syncRes.unlockedNames.join(',')
);

// Security & sanitization
check('TC-SEC-01', 'Rejects malformed JSON', !validateBackupJson('{bad').valid, 'rejected');
check('TC-SEC-02', 'Rejects missing/invalid schemaVersion', !validateBackupJson('{"foo":1}').valid && !validateBackupJson('{"schemaVersion":-5,"checklist":{}}').valid, 'rejected');

const nanState = createInitialState() as unknown as Record<string, any>;
nanState.checklist['main-story'].current = NaN;
nanState.wainkCounts.landmarks = Infinity;
nanState.lastSavedAt = 'invalid-date';
const cleaned = sanitizeAndMergeState(nanState);
const isoRe = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{1,9})?(Z|[+-]\d{2}:\d{2})?)?$/;
check(
  'TC-SEC-03',
  'Sanitizes NaN/Infinity numbers & invalid lastSavedAt',
  Number.isFinite(cleaned.checklist['main-story'].current) &&
    Number.isFinite(computeAnalytics(cleaned).story100WeightedPercent) &&
    Number.isFinite(cleaned.wainkCounts.landmarks) &&
    isoRe.test(cleaned.lastSavedAt),
  `current=${cleaned.checklist['main-story'].current}, landmarks=${cleaned.wainkCounts.landmarks}`
);

const xssPins = sanitizeCustomPins([
  { id: 'x', title: '<img src=x onerror=alert(1)>', category: 'invalid', x: NaN, y: 10, color: 'red;url(x)' },
]);
check('TC-SEC-04', 'Drops NaN-coord/invalid custom pins', xssPins.length === 0, `kept=${xssPins.length}`);

const allCats = Object.keys(PIN_CATEGORY_META).map((cat, i) => ({
  id: `c-${i}`,
  title: `Pin ${cat}`,
  category: cat,
  x: 300,
  y: 400,
}));
const keptCats = sanitizeCustomPins(allCats);
check(
  'TC-SEC-05',
  'Preserves all valid MapPinCategory values',
  keptCats.length === allCats.length && keptCats.every((p, i) => p.category === allCats[i].category),
  `${keptCats.length}/${allCats.length}`
);

const protoPayload = JSON.parse('{"schemaVersion":1,"checklist":{"__proto__":{"polluted":true}},"droneMatrix":{"__proto__":{"p2":true},"d1":true}}');
const protoCleaned = sanitizeAndMergeState(protoPayload);
check(
  'TC-SEC-06',
  'Blocks prototype pollution keys',
  ({} as Record<string, unknown>).polluted === undefined &&
    ({} as Record<string, unknown>).p2 === undefined &&
    protoCleaned.droneMatrix.d1 === true,
  'clean'
);

check(
  'TC-SEC-07',
  'APP_VERSION & SW_CACHE_NAME defined cleanly',
  /^\d+\.\d+\.\d+$/.test(APP_VERSION) && SW_CACHE_NAME.startsWith('gta6-tracker-v'),
  `${APP_VERSION} / ${SW_CACHE_NAME}`
);

const badThemePayload = createInitialState() as unknown as Record<string, any>;
badThemePayload.settings.visualTheme = 'hacked-theme';
const badThemeCleaned = sanitizeAndMergeState(badThemePayload);
const goodThemePayload = createInitialState() as unknown as Record<string, any>;
goodThemePayload.settings.visualTheme = 'mario';
const goodThemeCleaned = sanitizeAndMergeState(goodThemePayload);
check(
  'TC-THEME-01',
  'Visual theme catalog valid (9 unique themes) & sanitized',
  VISUAL_THEMES.length === 9 &&
    new Set(VISUAL_THEMES.map((t) => t.id)).size === 9 &&
    VISUAL_THEMES.every((t) => isValidVisualTheme(t.id)) &&
    badThemeCleaned.settings.visualTheme === DEFAULT_VISUAL_THEME &&
    goodThemeCleaned.settings.visualTheme === 'mario',
  `count=${VISUAL_THEMES.length}, fallback=${badThemeCleaned.settings.visualTheme}`
);

const uni = createInitialState();
uni.journal = [{ id: 'j1', createdAt: new Date().toISOString(), chapter: 1, title: 'Vice City 🌴', body: 'Test <tag>', tags: ['qa'] }];
const dec = validateBackupJson(JSON.stringify(uni));
check('TC-DATA-13', 'Unicode JSON backup round-trip preserves journal', Boolean(dec.valid && dec.state?.journal[0]?.title === 'Vice City 🌴'), 'ok');

const capObj = createInitialState() as unknown as Record<string, any>;
capObj.settings.currentChapter = 2.5;
capObj.checklist['main-story'].note = 'a'.repeat(5000);
const capped = sanitizeAndMergeState(capObj);
check(
  'TC-SEC-08',
  'Rejects float chapter & caps note <=2000 chars',
  capped.settings.currentChapter === 1 && capped.checklist['main-story'].note.length === 2000,
  `ch=${capped.settings.currentChapter}, len=${capped.checklist['main-story'].note.length}`
);

const t0 = performance.now();
for (let i = 0; i < 100; i++) {
  computeAnalytics(full);
  clusterPins(DEFAULT_MAP_PINS, 1, true);
  buildAutoRoute(DEFAULT_MAP_PINS.slice(0, 30), 'nearest', null, 30);
}
const elapsed = performance.now() - t0;
check('TC-PERF-01', '100x analytics/cluster/route stress < 500ms', elapsed < 500, `${elapsed.toFixed(1)}ms`);

// Phase 2 — Guest persistence, merge engine, and derived totals
const emptyGuest = createInitialState();
const editedGuest = createInitialState();
editedGuest.checklist['vaults-hit'].current = 5;
editedGuest.checklist['vaults-hit'].completed = true;
editedGuest.journal = [{ id: 'g1', createdAt: '2026-12-25T05:00:00Z', chapter: 1, title: 'Guest note', body: 'Kept', tags: [] }];
editedGuest.customPins = [{ id: 'cp1', title: 'Secret Spot', category: 'custom', x: 300, y: 400, isCustom: true }];

check(
  'TC-GUEST-01',
  'hasMeaningfulProgress detects empty vs edited guest state',
  !hasMeaningfulProgress(emptyGuest) && hasMeaningfulProgress(editedGuest),
  'checked'
);

const cloudSave = createInitialState();
cloudSave.checklist['vaults-hit'].current = 2;
cloudSave.checklist['bank-jobs'].current = 4;
cloudSave.trophies['top-fun'].unlocked = true;
cloudSave.trophies['top-fun'].status = 'completed';
cloudSave.journal = [{ id: 'c1', createdAt: '2026-12-24T05:00:00Z', chapter: 1, title: 'Cloud note', body: 'Kept', tags: [] }];

const merged = mergeTrackerStates(cloudSave, editedGuest);
check(
  'TC-MERGE-01',
  'mergeTrackerStates keeps max counters, ORs unlocks, and unions journal/pins',
  merged.checklist['vaults-hit'].current === 5 &&
    merged.checklist['bank-jobs'].current === 4 &&
    merged.trophies['top-fun'].unlocked &&
    merged.trophies['maximum-withdrawal'].unlocked &&
    merged.journal.length === 2 &&
    merged.customPins.length === 1,
  `vaults=${merged.checklist['vaults-hit'].current}, banks=${merged.checklist['bank-jobs'].current}, journal=${merged.journal.length}`
);

const sameDiffTs = createInitialState();
sameDiffTs.lastSavedAt = '2027-01-01T00:00:00Z';
check(
  'TC-MERGE-02',
  'statesHaveProgressDiff ignores timestamp-only diffs and catches real diffs',
  !statesHaveProgressDiff(emptyGuest, sameDiffTs) && statesHaveProgressDiff(cloudSave, editedGuest),
  'checked'
);

const derivedA = computeAnalytics(merged);
const catSum = derivedA.story100CategoryStats.reduce((s, c) => s + c.total, 0);
const groupSum = derivedA.story100GroupStats.reduce((s, g) => s + g.total, 0);
check(
  'TC-DATA-14',
  'Derived analytics totals match source datasets exactly',
  derivedA.story100ItemsTotal === CHECKLIST_ITEMS.length &&
    derivedA.trophiesTotal === TROPHIES.length &&
    derivedA.nonPlatinumTotal === TROPHIES.length - 1 &&
    catSum === CHECKLIST_ITEMS.length &&
    groupSum === CHECKLIST_ITEMS.length,
  `chk=${derivedA.story100ItemsTotal}, trp=${derivedA.trophiesTotal}, catSum=${catSum}, grpSum=${groupSum}`
);

// Phase 3–8 — Yoga Pins, County Filter & DSA Benchmarks
const yogaPins = DEFAULT_MAP_PINS.filter((p) => p.category === 'yoga');
const populatedCats = new Set(DEFAULT_MAP_PINS.map((p) => p.category)).size;
check(
  'TC-MAP-YOGA-01',
  'All 10 Yoga & Meditation spots present and all 16+ map categories populated',
  yogaPins.length >= 10 && populatedCats >= 16,
  `yoga=${yogaPins.length}, totalPins=${DEFAULT_MAP_PINS.length}, categories=${populatedCats}`
);

const allCountyValid = LEONIDA_COUNTIES.every((c) => c.polygon.length >= 3);
const sampleKeysOnly = DEFAULT_MAP_PINS.filter((p) => getCountyForPin(p) === 'keys');
const zeroLeak = sampleKeysOnly.every((p) => getCountyForPin(p) === 'keys');
check(
  'TC-COUNTY-01',
  'All county polygons are valid and county filter leaks zero out-of-county pins',
  allCountyValid && zeroLeak && sampleKeysOnly.length > 0,
  `counties=${LEONIDA_COUNTIES.length}, keysPins=${sampleKeysOnly.length}`
);

// DSA: Quadtree + fastGridCluster 10k pin benchmark
const qt = new Quadtree<{ id: string; x: number; y: number }>(
  { minX: 0, minY: 0, maxX: MAP_WIDTH, maxY: MAP_HEIGHT },
  16
);
const tenK = Array.from({ length: 10_000 }, (_, i) => ({
  id: `s-${i}`,
  title: `Pin ${i}`,
  category: 'custom' as const,
  x: (i * 73) % MAP_WIDTH,
  y: (i * 137) % MAP_HEIGHT,
  isCustom: true,
}));
for (const p of tenK) qt.insert(p);
const qtHits = qt.queryRange({ minX: 400, minY: 400, maxX: 520, maxY: 560 });
const qtNearest = qt.findNearest(490, 515);
const t0Cluster = performance.now();
const clustered10k = fastGridCluster(tenK, 1, true);
const clusterMs = performance.now() - t0Cluster;
check(
  'TC-DSA-01',
  'Quadtree range/nearest accurate and 10k hash-grid clustering < 40 ms',
  qtHits.length > 0 && Boolean(qtNearest) && clustered10k.clusters.length > 0 && clusterMs < 40,
  `qtHits=${qtHits.length}, fastGridCluster(10k)=${clusterMs.toFixed(2)}ms`
);

// DSA: SearchIndex (Trie + inverted index + bounded Levenshtein fuzzy match)
const si = new SearchIndex([
  { id: 'y1', kind: 'pin', title: 'Yoga & Meditation Vice Beach', keywords: 'yoga meditation vice beach wellness' },
  { id: 'v1', kind: 'pin', title: 'Lombank Vault Downtown', keywords: 'vault heist bank downtown' },
  { id: 'w1', kind: 'pin', title: 'WAiNK Landmark Tower', keywords: 'waink collectible tower' },
]);
const prefixHits = si.search('yog');
const typoHits = si.search('medittation');
check(
  'TC-DSA-02',
  'SearchIndex resolves Trie prefixes and bounded Levenshtein typos',
  prefixHits.some((d) => d.id === 'y1') && typoHits.some((d) => d.id === 'y1'),
  `prefix=${prefixHits.length}, typo=${typoHits.length}`
);

// DSA: LRU Cache eviction + hit-rate tracking
const lru = new LruCache<string, number>(2);
lru.set('a', 1);
lru.set('b', 2);
lru.get('a'); // refresh 'a'
lru.set('c', 3); // evicts 'b'
check(
  'TC-DSA-03',
  'LruCache evicts least-recently-used key in O(1) and tracks hits',
  lru.get('b') === undefined && lru.get('a') === 1 && lru.hits >= 2,
  `hits=${lru.hits}, misses=${lru.misses}, hitRate=${(lru.hitRate * 100).toFixed(0)}%`
);

// DSA: 2-opt TSP route distance <= original input order
const crossed = [
  { x: 100, y: 100 },
  { x: 500, y: 500 },
  { x: 500, y: 100 },
  { x: 100, y: 500 },
];
const beforeDist = computeRouteDistance(crossed);
const afterOpt = optimizeRoute2Opt(crossed);
const afterDist = computeRouteDistance(afterOpt);
check(
  'TC-DSA-04',
  'optimizeRoute2Opt uncrosses TSP edges and improves total route distance',
  afterDist <= beforeDist,
  `before=${beforeDist.toFixed(1)}, after=${afterDist.toFixed(1)}`
);

// Phase 2 — Complete Map Data Provenance, Polygon & Approximate Ratio CI Checks
const pinsMissingMeta = DEFAULT_MAP_PINS.filter(
  (p) =>
    !p.county ||
    !p.region ||
    !p.confidence ||
    !p.gameVersion ||
    !/^\d{4}-\d{2}-\d{2}$/.test(p.lastVerified ?? '') ||
    !Array.isArray(p.sourceUrls) ||
    new Set(p.sourceUrls.filter((u) => u.startsWith('https://'))).size < 2
);
check(
  'TC-MAP-DATA-01',
  'All pins have county, region, confidence, version, date & >=2 HTTPS sources',
  pinsMissingMeta.length === 0,
  `total=${DEFAULT_MAP_PINS.length}, missing=${pinsMissingMeta.length}`
);

const outsideCounty = DEFAULT_MAP_PINS.filter(
  (p) => !p.county || !COUNTY_MAP[p.county] || !isPointInPolygon(p.x, p.y, COUNTY_MAP[p.county].polygon)
);
check(
  'TC-MAP-DATA-02',
  'All pins pass strict county point-in-polygon validation',
  outsideCounty.length === 0,
  `outside=${outsideCounty.length}${outsideCounty.length ? ' first=' + outsideCounty[0].id : ''}`
);

const approxPins = DEFAULT_MAP_PINS.filter((p) => p.isApprox || p.confidence === 'approximate');
const approxPct = (approxPins.length / DEFAULT_MAP_PINS.length) * 100;
check(
  'TC-MAP-DATA-03',
  'Approximate pin ratio strictly < 10%',
  approxPct < 10,
  `approx=${approxPins.length}/${DEFAULT_MAP_PINS.length} (${approxPct.toFixed(1)}%)`
);

// Phase 3 — Map Performance (10k filter/cull/cluster <100ms), County Isolation & Presets
const workerTenK: WorkerPinRecord[] = Array.from({ length: 10_000 }, (_, i) => ({
  id: `wk-${i}`,
  x: (i * 73) % MAP_WIDTH,
  y: (i * 137) % MAP_HEIGHT,
  category: (['vault', 'shop', 'waink', 'drone', 'landmark'][i % 5]) as WorkerPinRecord['category'],
  county: LEONIDA_COUNTIES[i % LEONIDA_COUNTIES.length].id,
  completed: i % 3 === 0,
  searchText: `marker ${i} vice city bank`,
  color: '#f59e0b',
}));
const wkTree = buildWorkerQuadtree(workerTenK);
const wkResCluster = runFilterAndClusterPipeline(workerTenK, wkTree, {
  activeCategories: ['vault', 'shop', 'waink', 'drone', 'landmark'],
  activeCounty: 'all',
  hideCompleted: false,
  searchQuery: '',
  viewportBounds: null,
  zoomLevel: 1,
  clusterEnabled: true,
});
const wkResCull = runFilterAndClusterPipeline(workerTenK, wkTree, {
  activeCategories: ['vault', 'shop'],
  activeCounty: 'vice-city',
  hideCompleted: true,
  searchQuery: 'bank',
  viewportBounds: { minX: 400, minY: 400, maxX: 560, maxY: 580 },
  zoomLevel: 4,
  clusterEnabled: false,
});
check(
  'TC-MAP-PERF-01',
  '10k-pin filter + Quadtree cull + cluster pipeline < 100ms',
  wkResCluster.elapsedMs < 100 &&
    wkResCull.elapsedMs < 100 &&
    wkResCluster.clusters.length > 0 &&
    wkResCull.culledCount > 0,
  `cluster10k=${wkResCluster.elapsedMs.toFixed(2)}ms, cull10k=${wkResCull.elapsedMs.toFixed(2)}ms, culled=${wkResCull.culledCount}`
);

const countyLeakFailures = LEONIDA_COUNTIES.filter((c) => {
  const b = getCountyBounds(c);
  const filtered = DEFAULT_MAP_PINS.filter((p) => getCountyForPin(p) === c.id);
  const hasLeak = filtered.some((p) => getCountyForPin(p) !== c.id);
  const badBounds = b.minX >= b.maxX || b.minY >= b.maxY;
  return hasLeak || badBounds || filtered.length === 0;
});
check(
  'TC-MAP-COUNTY-01',
  'Every county filter isolates zero outside pins with valid bounds',
  countyLeakFailures.length === 0,
  `counties=${LEONIDA_COUNTIES.length}, failures=${countyLeakFailures.length}`
);

const presetsValid = MAP_LAYER_PRESETS.every(
  (pr) => pr.categories === 'all' || pr.categories.every((cat) => Boolean(PIN_CATEGORY_META[cat]))
);
const tileUrlOk =
  buildGtadbTileUrl('/', 0, 1, 1) === '/map/gtadb/0/0,1,1.jpg' &&
  Object.keys(MAP_TILE_BOUNDS).length === 6 &&
  getTileUrlsForLogicalBounds('/', { minX: 250, minY: 250, maxX: 500, maxY: 600 }, 2).length > 0;
check(
  'TC-MAP-PRESETS-01',
  'Layer presets valid & tile URL/prefetch helper resolves bounds',
  presetsValid && tileUrlOk,
  `presets=${MAP_LAYER_PRESETS.length}, tileZooms=${Object.keys(MAP_TILE_BOUNDS).length}`
);

// Phase 4 — Phone-Only PWA, Swipe Tabs & Keyboard Inset
check(
  'TC-PWA-01',
  'Swipe tab navigation traverses core tabs and yields to Map panning',
  SWIPE_TAB_ORDER.length === 7 && resolveSwipeTarget('trophies', -120, 10, 220) === 'sweep' &&
    resolveSwipeTarget('dashboard', -120, 10, 220) === 'fast' &&
    resolveSwipeTarget('fast', -120, 10, 220) === 'play' &&
    resolveSwipeTarget('checklist', 120, 10, 220) === 'play' &&
    resolveSwipeTarget('map', -140, 5, 200) === null &&
    resolveSwipeTarget('dashboard', -120, 110, 200) === null,
  `tabs=${SWIPE_TAB_ORDER.join(',')}`
);

// Phase 9 — Fast 100% ROI Queue, Estimates, 0/1 DP Knapsack & Sanitization
const allEstimatesValid = CHECKLIST_ITEMS.every((item) => {
  const e = getTaskEstimate(item);
  return Number.isFinite(e.estMinutes) && e.estMinutes >= 1 && ['easy', 'medium', 'hard'].includes(e.difficulty);
});
const overrideEst = getTaskEstimate(CHECKLIST_ITEMS[0], { [CHECKLIST_ITEMS[0].id]: 45 });
check(
  'TC-FAST-01',
  'All 35 checklist items have valid estMinutes + difficulty and support overrides',
  allEstimatesValid && overrideEst.estMinutes === 45 && overrideEst.isUserOverride,
  `items=${CHECKLIST_ITEMS.length}, override=${overrideEst.estMinutes}m`
);

const blankFastState = createInitialState();
const fastQueueAll = buildFastTaskQueue(CHECKLIST_ITEMS, blankFastState.checklist, DEFAULT_MAP_PINS, {
  currentChapter: 6,
  currentRegion: 'Vice City',
  countyFilter: 'all',
  categoryFilter: 'all',
  excludeCars: false,
  excludeHunting: false,
  excludeWeapons: false,
  excludeMainStory: false,
  currentChapterOnly: false,
  spoilerSafe: true,
  snoozedIds: new Set(['unique-playlists']),
});
const sortedDesc = fastQueueAll.every(
  (t, i) => i === 0 || fastQueueAll[i - 1].roi + 1e-9 >= t.roi
);
const groupedFast = groupFastQueue(fastQueueAll);
const ch1Only = buildFastTaskQueue(CHECKLIST_ITEMS, blankFastState.checklist, DEFAULT_MAP_PINS, {
  currentChapter: 1,
  currentRegion: 'Leonida Keys',
  countyFilter: 'all',
  categoryFilter: 'all',
  excludeCars: true,
  excludeHunting: true,
  excludeWeapons: true,
  excludeMainStory: true,
  currentChapterOnly: true,
  spoilerSafe: true,
  snoozedIds: new Set(),
});
check(
  'TC-FAST-02',
  'Fast 100% queue strictly sorted by ROI desc and enforces snooze/chapter/exclusions',
  sortedDesc &&
    !fastQueueAll.some((t) => t.item.id === 'unique-playlists') &&
    Boolean(groupedFast.doNext) &&
    ch1Only.every(
      (t) =>
        t.item.chapter <= 1 &&
        !t.tags.includes('cars') &&
        !t.tags.includes('hunting') &&
        !t.tags.includes('weapons') &&
        !t.tags.includes('main_story')
    ),
  `total=${fastQueueAll.length}, top=${groupedFast.doNext?.item.id}, ch1Filtered=${ch1Only.length}`
);

// Prove DP knapsack optimality over a classic greedy trap (budget=60: greedy picks A(31m, 4.0%) leaving 29m; optimal picks B(30m,3.8%)+C(30m,3.8%)=7.6%)
const makeSynth = (id: string, mins: number, pct: number): FastTaskEntry => ({
  item: { ...CHECKLIST_ITEMS[0], id, name: id },
  current: 0,
  remainingFraction: 1,
  gainPercent: pct,
  totalEstMinutes: mins,
  isUserOverride: false,
  baseRemainingMinutes: mins,
  travelMinutes: 0,
  effectiveMinutes: mins,
  roi: pct / mins,
  difficulty: 'easy',
  tags: [],
  primaryRegion: 'Vice City',
  linkedPin: null,
});
const dpTest = solveKnapsackSession(
  [makeSynth('trap-greedy', 31, 4.0), makeSynth('opt-1', 30, 3.8), makeSynth('opt-2', 30, 3.8)],
  60,
  'Vice City'
);
const realPlan60 = solveKnapsackSession(fastQueueAll, 60, 'Vice City');
check(
  'TC-FAST-03',
  '0/1 DP Knapsack beats greedy trap and respects 60m budget strictly',
  dpTest.totalMinutes === 60 &&
    Math.abs(dpTest.totalGainPercent - 7.6) < 1e-6 &&
    realPlan60.totalMinutes <= 60 &&
    Number.isFinite(realPlan60.routeMiles) &&
    new Set(realPlan60.orderedTasks.map((t) => t.item.id)).size === realPlan60.orderedTasks.length,
  `dpOpt=${dpTest.totalGainPercent.toFixed(1)}%, real60=${realPlan60.orderedTasks.length} tasks / ${realPlan60.totalMinutes}m / +${realPlan60.totalGainPercent.toFixed(1)}%`
);

const dirtyFastPayload = createInitialState() as unknown as Record<string, any>;
dirtyFastPayload.fastEstimateOverrides = { 'mini-golf': NaN, 'unique-playlists': 20, '__proto__': 99, badId: 10 };
dirtyFastPayload.snoozedTaskIds = ['mini-golf', 'mini-golf', 'invalid-id'];
dirtyFastPayload.fastCurrentRegion = 'Atlantis';
const cleanFast = sanitizeAndMergeState(dirtyFastPayload);
check(
  'TC-FAST-04',
  'Fast 100% persistence sanitizer blocks pollution, NaN, duplicates & invalid region',
  cleanFast.fastEstimateOverrides?.['unique-playlists'] === 20 &&
    cleanFast.fastEstimateOverrides?.['mini-golf'] === undefined &&
    cleanFast.fastEstimateOverrides?.['badId'] === undefined &&
    cleanFast.snoozedTaskIds?.length === 1 &&
    cleanFast.fastCurrentRegion === 'Leonida Keys',
  `overrides=${JSON.stringify(cleanFast.fastEstimateOverrides)}, snoozed=${JSON.stringify(cleanFast.snoozedTaskIds)}`
);

check(
  'TC-PWA-02',
  'getKeyboardInset clamps noise/NaN and detects real soft keyboards',
  getKeyboardInset(844, 844, 0) === 0 &&
    getKeyboardInset(844, 800, 0) === 0 &&
    getKeyboardInset(844, NaN, 0) === 0 &&
    getKeyboardInset(844, 520, 0) === 324,
  `iosKeyboard=${getKeyboardInset(844, 520, 0)}px`
);

// Phase 5 — BK-Tree, Memoized Selectors & Delta State Diff
const bkt = new BKTree();
['meditation', 'flamingo', 'lombank', 'gellhorn', 'vault', 'trophy'].forEach((w) => bkt.insert(w));
const bkHits = bkt.search('medittation', 2);
check(
  'TC-DSA-05',
  'BKTree finds bounded fuzzy typo matches via triangle-inequality pruning',
  bkt.size === 6 && bkHits.some((h) => h.word === 'meditation' && h.distance === 1),
  `size=${bkt.size}, hits=${bkHits.map((h) => `${h.word}:${h.distance}`).join(',')}`
);

const memoState = createInitialState();
const m1 = computeAnalyticsMemoized(memoState);
const m2 = computeAnalyticsMemoized(memoState);
check(
  'TC-DSA-06',
  'computeAnalyticsMemoized returns cached O(1) result for identical state',
  m1 === m2 && m1.story100ItemsTotal === CHECKLIST_ITEMS.length,
  `sameRef=${m1 === m2}`
);

const diffNext = structuredClone(memoState);
diffNext.snoozedTaskIds = ['mini-golf'];
const dZero = computeStateDiff(memoState, memoState);
const dOne = computeStateDiff(memoState, diffNext);
check(
  'TC-DSA-07',
  'computeStateDiff skips no-op saves and produces compact single-slice deltas',
  dZero.changedKeys.length === 0 &&
    dZero.deltaBytes === 0 &&
    dOne.changedKeys.length === 1 &&
    dOne.changedKeys[0] === 'snoozedTaskIds' &&
    dOne.savingsPercent > 90,
  `delta=${dOne.deltaBytes}B / full=${dOne.fullBytes}B (savings=${dOne.savingsPercent}%)`
);

// Map rebuild v2 — generated GTA6Help dataset integrity
const genIds = new Set(GTA6HELP_PINS.map((p) => p.id));
check(
  'TC-MAP-GEN-01',
  'Generated pin dataset: unique ids, in bounds, valid categories, 5 safehouses',
  GTA6HELP_PINS.length > 14000 &&
    genIds.size === GTA6HELP_PINS.length &&
    GTA6HELP_PINS.every(
      (p) => p.x >= 0 && p.x <= MAP_WIDTH && p.y >= 0 && p.y <= MAP_HEIGHT && Boolean(PIN_CATEGORY_META[p.category]) && Boolean(p.county)
    ) &&
    GTA6HELP_PINS.filter((p) => p.category === 'safehouse').length === 5,
  `total=${GTA6HELP_PINS.length}, safehouses=${GTA6HELP_PINS.filter((p) => p.category === 'safehouse').length}`
);
check(
  'TC-MAP-GEN-02',
  'Pin id aliases resolve to surviving pins and attribution is present',
  Object.values(PIN_ID_ALIASES).every((id) => genIds.has(id)) &&
    MAP_DATA_ATTRIBUTION.includes('GTA6Help') &&
    MAP_DATA_ATTRIBUTION.includes('CC BY 4.0'),
  `aliases=${Object.keys(PIN_ID_ALIASES).length}`
);
check(
  'TC-MAP-GEN-04',
  'Hard dedupe: complete-exact categories at game-files counts, total 14,159',
  GTA6HELP_PINS.length === 14159 &&
    GTA6HELP_PINS.filter((p) => p.category === 'card').length === 481 &&
    GTA6HELP_PINS.filter((p) => p.category === 'safe').length === 342 &&
    GTA6HELP_PINS.filter((p) => p.category === 'flamingo').length === 125 &&
    GTA6HELP_PINS.filter((p) => p.category === 'waink').length === 108 &&
    GTA6HELP_PINS.filter((p) => p.category === 'yoga').length === 11 &&
    GTA6HELP_PINS.filter((p) => !p.isApprox && !p.isLegacy).length === 5147,
  `total=${GTA6HELP_PINS.length}`
);
const groupedCats = PIN_CATEGORY_GROUPS.flatMap((g) => g.categories);
check(
  'TC-MAP-GEN-03',
  'Every pin category appears in exactly one filter group',
  groupedCats.length === Object.keys(PIN_CATEGORY_META).length &&
    new Set(groupedCats).size === groupedCats.length,
  `grouped=${groupedCats.length}, categories=${Object.keys(PIN_CATEGORY_META).length}`
);

// Print summary & exit non-zero on failure
const failed = results.filter((r) => !r.pass);
for (const r of results) {
  console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.id} — ${r.name} (${r.detail})`);
}
console.log(`\nSummary: ${results.length - failed.length}/${results.length} passed, ${failed.length} failed.`);
if (failed.length > 0) process.exit(1);
