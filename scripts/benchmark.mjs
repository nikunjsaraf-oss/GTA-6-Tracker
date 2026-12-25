/*
 * ============================================================================
 * FILE: scripts/benchmark.mjs — CI Performance Benchmark & Bundle Budget Gate
 * ============================================================================
 * Fails CI with exit code 1 if any DSA latency threshold or initial JS gzip
 * budget (< 200 kB gzip) regresses.
 * ============================================================================
 */
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

// 1) Initial preloaded JS gzip budget check (< 200 kB gzip)
const indexHtml = readFileSync(resolve('dist/index.html'), 'utf8');
const assetMatches = Array.from(
  indexHtml.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g),
  (m) => m[1]
);
const uniqueAssets = Array.from(new Set(assetMatches));
let totalInitialGzipBytes = 0;
const chunkBreakdown = [];
for (const assetPath of uniqueAssets) {
  const full = resolve('dist', assetPath.replace(/^\//, ''));
  const raw = readFileSync(full);
  const gz = gzipSync(raw).length;
  totalInitialGzipBytes += gz;
  chunkBreakdown.push({ file: assetPath, gzipKB: Number((gz / 1024).toFixed(2)) });
}
const totalInitialGzipKB = totalInitialGzipBytes / 1024;
const JS_BUDGET_KB = 200;

// 2) Bundle & run DSA benchmarks cleanly in Node via Vite library build
const benchSrc = `
import { CHECKLIST_ITEMS } from ${JSON.stringify(resolve('src/data/checklist.ts'))};
import { DEFAULT_MAP_PINS, MAP_WIDTH, MAP_HEIGHT } from ${JSON.stringify(resolve('src/data/mapPins.ts'))};
import { buildQuadtree, fastGridCluster } from ${JSON.stringify(resolve('src/utils/spatialIndex.ts'))};
import { BKTree, SearchIndex } from ${JSON.stringify(resolve('src/utils/searchIndex.ts'))};
import { optimizeRoute2Opt } from ${JSON.stringify(resolve('src/utils/routing.ts'))};
import { computeAnalyticsMemoized } from ${JSON.stringify(resolve('src/utils/progress.ts'))};
import { createInitialState } from ${JSON.stringify(resolve('src/utils/storage.ts'))};
import { computeStateDiff } from ${JSON.stringify(resolve('src/utils/stateDiff.ts'))};
import { buildFastTaskQueue, solveKnapsackSession } from ${JSON.stringify(resolve('src/utils/fastQueue.ts'))};

export function runBench() {
  const results = [];
  const rec = (name, valueMs, budgetMs, extra = '') =>
    results.push({ name, valueMs: Number(valueMs.toFixed(2)), budgetMs, pass: valueMs < budgetMs, extra });

  // Quadtree build + range query (10k pins)
  const tenK = Array.from({ length: 10000 }, (_, i) => ({
    id: 'p-' + i,
    x: (i * 73) % MAP_WIDTH,
    y: (i * 137) % MAP_HEIGHT,
  }));
  let t0 = performance.now();
  const qt = buildQuadtree(tenK, { minX: 0, minY: 0, maxX: MAP_WIDTH, maxY: MAP_HEIGHT });
  const hits = qt.queryRange({ minX: 380, minY: 420, maxX: 540, maxY: 580 });
  rec('Quadtree build+query (10k)', performance.now() - t0, 50, 'hits=' + hits.length);

  // Hash-grid clustering (10k pins)
  t0 = performance.now();
  const cl = fastGridCluster(tenK, 1, true);
  rec('fastGridCluster (10k)', performance.now() - t0, 40, 'clusters=' + cl.clusters.length);

  // BK-tree + Trie SearchIndex (5k docs)
  const docs = Array.from({ length: 5000 }, (_, i) => ({
    id: 'd-' + i,
    kind: 'pin',
    title: 'Landmark ' + i + ' Vice Beach',
    keywords: 'meditation flamingo vault lombank bank gellhorn key lento ' + i,
  }));
  const si = new SearchIndex(docs);
  t0 = performance.now();
  for (let i = 0; i < 50; i++) {
    si.search('medittation');
    si.search('flam');
  }
  rec('SearchIndex 100x Trie+BK-tree (5k docs)', performance.now() - t0, 120, 'hitRate=' + (si.cacheHitRate * 100).toFixed(0) + '%');

  // 2-opt TSP route polish (100 stops)
  const pts = Array.from({ length: 100 }, (_, i) => ({
    id: 'r-' + i,
    x: (i * 97) % MAP_WIDTH,
    y: (i * 53) % MAP_HEIGHT,
  }));
  t0 = performance.now();
  optimizeRoute2Opt(pts, 30);
  rec('optimizeRoute2Opt (100 stops)', performance.now() - t0, 50);

  // Memoized analytics selector (1000x reads)
  const st = createInitialState();
  computeAnalyticsMemoized(st);
  t0 = performance.now();
  for (let i = 0; i < 1000; i++) computeAnalyticsMemoized(st);
  rec('computeAnalyticsMemoized (1000x hit)', performance.now() - t0, 10);

  // 0/1 DP Knapsack (35 tasks, 240m budget)
  const q = buildFastTaskQueue(CHECKLIST_ITEMS, st.checklist, DEFAULT_MAP_PINS, {
    currentChapter: 6, currentRegion: 'Vice City', countyFilter: 'all', categoryFilter: 'all',
    excludeCars: false, excludeHunting: false, excludeWeapons: false, excludeMainStory: false,
    currentChapterOnly: false, spoilerSafe: true, snoozedIds: new Set(),
  });
  t0 = performance.now();
  const plan = solveKnapsackSession(q, 240, 'Vice City');
  rec('solveKnapsackSession (35 items, 240m)', performance.now() - t0, 25, 'gain=+' + plan.totalGainPercent.toFixed(1) + '%');

  // State diff payload savings
  const st2 = structuredClone(st);
  st2.snoozedTaskIds = ['mini-golf'];
  t0 = performance.now();
  const diff = computeStateDiff(st, st2);
  rec('computeStateDiff (1 slice)', performance.now() - t0, 15, 'savings=' + diff.savingsPercent + '%');

  return results;
}
`;

const outDir = mkdtempSync(join(tmpdir(), 'gta6-bench-'));
try {
  const entryPath = join(outDir, 'bench-entry.ts');
  const { writeFileSync } = await import('node:fs');
  writeFileSync(entryPath, benchSrc);
  await build({
    configFile: false,
    logLevel: 'error',
    build: {
      lib: { entry: entryPath, formats: ['es'], fileName: () => 'bench.mjs' },
      outDir,
      emptyOutDir: false,
    },
  });
  const mod = await import(pathToFileURL(join(outDir, 'bench.mjs')).href);
  const benchResults = mod.runBench();

  const bundlePass = totalInitialGzipKB < JS_BUDGET_KB;
  console.log(`\n=== Initial Preloaded JS Budget (< ${JS_BUDGET_KB} kB gzip) ===`);
  for (const c of chunkBreakdown) {
    console.log(`  ${c.file}: ${c.gzipKB.toFixed(2)} kB gzip`);
  }
  console.log(
    `${bundlePass ? 'PASS' : 'FAIL'} Initial JS total: ${totalInitialGzipKB.toFixed(2)} kB gzip (budget < ${JS_BUDGET_KB} kB)`
  );

  console.log('\n=== DSA Performance Benchmarks ===');
  for (const r of benchResults) {
    console.log(
      `${r.pass ? 'PASS' : 'FAIL'} ${r.name}: ${r.valueMs}ms (budget < ${r.budgetMs}ms)${r.extra ? ' [' + r.extra + ']' : ''}`
    );
  }

  const allPass = bundlePass && benchResults.every((r) => r.pass);
  if (!allPass) process.exit(1);
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
