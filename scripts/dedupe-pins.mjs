#!/usr/bin/env node
/*
 * Hard pin dedupe (2026-12-26, owner-approved).
 *
 * Problem: generated data mixed 5,147 game-files exact pins with
 * approximate source pins and 4,230 kept legacy pins, so the same
 * place often appeared twice (cards 600 vs 481 exact, safes 376 vs
 * 342, flamingos 127 vs 125).
 *
 * Rule:
 * - Exact pins (!approx, !legacy) are anchors and never removed.
 * - COMPLETE_EXACT categories: the game-files set is the full finite
 *   set for that category, so every legacy/approximate pin in it is a
 *   duplicate of an exact pin and merges into its nearest exact pin
 *   (one-to-one, greedy by distance).
 * - Other categories: a legacy/approximate pin merges only when its
 *   nearest exact pin in the same category is within 2 logical units
 *   (64 game metres), one-to-one greedy by distance. Approximate pins
 *   with no exact counterpart nearby stay, flagged Approximate.
 * - Categories with no exact pins (landmark, loot, hidden_package…)
 *   are untouched.
 *
 * Removed pins become PIN_ID_ALIASES entries; the app rewrites stored
 * found-ticks (hiddenPinIds), favourites and pin overrides through
 * aliases on map load, and checklist/trophy/sub-item links transfer
 * to the survivor when it has none. No tick is deleted.
 *
 * Idempotent: running again on deduped data merges nothing new
 * (complete categories have no non-exact pins left; the 64 m rule
 * finds no remaining pairs because survivors are exact-only anchors
 * and one-to-one assignment already consumed the closest pairs —
 * a second run may merge a further ring only if a non-exact pin's
 * nearest exact was taken by a closer duplicate; that is intended
 * convergence, still one-to-one per run).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = resolve(repoRoot, 'src/data/gta6helpPins.ts');
const text = readFileSync(dataPath, 'utf8');

const tuplesMatch = text.match(/const TUPLES: PinTuple\[\] = (\[.*\]);/s);
const aliasesMatch = text.match(/export const PIN_ID_ALIASES: Record<string, string> = (\{.*?\});/s);
if (!tuplesMatch || !aliasesMatch) throw new Error('Generated pin data shape not recognised');
const tuples = JSON.parse(tuplesMatch[1]);
const aliases = JSON.parse(aliasesMatch[1]);

/* Tuple: [id,title,category,x,y,county,region,approx,checklistId,subItemId,trophyId,notes,legacy] */
const COMPLETE_EXACT = new Set([
  'card', 'safe', 'flamingo', 'scoop', 'meteorite', 'waink', 'bridge',
  'stunt', 'watch', 'underwater', 'fishing', 'gang', 'dropoff',
  'street_art', 'arcade',
  // Yoga/meditation: game has 10 spots (+1 alternate 'Learn to Meditate
  // Together') = the 11 game-files pins; every legacy yoga pin is a
  // named duplicate 98-1,242 m from its exact spot (Buckskin Swamp
  // showed 5 pins for 2 spots). Verified 2026-12-26.
  'yoga',
]);
const NEAR_UNITS = 2; // 64 game metres
// --complete-only: merge only complete-exact categories (used for the
// yoga follow-up; a full rerun also merges a further 64 m near ring).
const COMPLETE_ONLY = process.argv.includes('--complete-only');


/* Distinctive-name matching: legacy duplicates of named spots can sit
 * closer to a different exact spot than their own (legacy Ascent is
 * 557 m from Jutting Cliff exact, farther from Ascent exact), so a
 * shared distinctive title token beats raw distance. Generic words
 * (meditation, safe, flamingo…) carry no identity. */
const GENERIC_TOKENS = new Set(['yoga','meditation','spot','safe','card','flamingo','meteorite','fragment','scoop','container','watch','luxury','street','art','ahol','bridge','under','the','stunt','jump','fishing','gang','dropoff','arcade','machine','underwater','waink','scan']);
const titleTokens = (title) => new Set(String(title).toLowerCase().replace(/[^a-z0-9]+/g,' ').split(' ').filter((t)=>t.length>2 && !GENERIC_TOKENS.has(t)));
const nameOverlap = (a,b) => { const tb=titleTokens(b); return [...titleTokens(a)].filter((t)=>tb.has(t)).length; };

const isExact = (t) => t[7] === 0 && t[12] === 0;
const exactByCat = new Map();
for (const t of tuples) {
  if (!isExact(t)) continue;
  if (!exactByCat.has(t[2])) exactByCat.set(t[2], []);
  exactByCat.get(t[2]).push(t);
}

const candidates = [];
for (const t of tuples) {
  if (isExact(t)) continue;
  const anchors = exactByCat.get(t[2]);
  if (!anchors?.length) continue;
  let best = null;
  let bestD = Infinity;
  let bestOverlap = 0;
  for (const a of anchors) {
    const d = Math.hypot(a[3] - t[3], a[4] - t[4]);
    const overlap = COMPLETE_EXACT.has(t[2]) ? nameOverlap(t[1], a[1]) : 0;
    if (overlap > bestOverlap || (overlap === bestOverlap && d < bestD)) {
      bestOverlap = overlap; bestD = d; best = a;
    }
  }
  // Near any-name merging only for spot categories; item categories
  // (vehicle/weapon/collectible…) co-locate distinct items within 64 m.
  const SPOT_NEAR_FIRST = new Set(['encounter', 'secret', 'landmark', 'kittylab', 'loot', 'hidden_package']);
  if (COMPLETE_EXACT.has(t[2]) || (!COMPLETE_ONLY && SPOT_NEAR_FIRST.has(t[2]) && bestD <= NEAR_UNITS)) {
    candidates.push({ loser: t, survivor: best, d: bestD, complete: COMPLETE_EXACT.has(t[2]), nameMatched: bestOverlap > 0 });
  }
}
candidates.sort((a, b) => a.d - b.d);

const removed = new Set();
const usedSurvivors = new Set();
const merges = [];
for (const { loser, survivor: nearest, d, complete, nameMatched } of candidates) {
  let survivor = nearest;
  if (removed.has(loser[0])) continue;
  // One-to-one for near merges; complete-category merges also prefer a
  // distinct survivor, but allow reuse if every exact pin is taken
  // (cannot happen while legacy count < exact count).
  if (usedSurvivors.has(survivor[0]) && !complete) continue;
  if (usedSurvivors.has(survivor[0]) && complete && !nameMatched) {
    const free = exactByCat.get(loser[2])
      .filter((a) => !usedSurvivors.has(a[0]))
      .sort((a, b) => Math.hypot(a[3] - loser[3], a[4] - loser[4]) - Math.hypot(b[3] - loser[3], b[4] - loser[4]))[0];
    if (free) survivor = free;
  }
  usedSurvivors.add(survivor[0]);
  removed.add(loser[0]);
  aliases[loser[0]] = survivor[0];
  // Transfer checklist/trophy/sub-item links the survivor lacks.
  for (const idx of [8, 9, 10]) {
    if (!survivor[idx] && loser[idx]) survivor[idx] = loser[idx];
  }
  merges.push({ loser: loser[0], survivor: survivor[0], category: loser[2], metres: Math.round(d * 32), complete });
}

/* ------------------------------------------------------------------ */
/* Category audit pass (2026-12-26, all categories like yoga).        */
/* Legacy pins are mostly genuine content GTA6Help lacks (vehicle     */
/* spawns, weapon pickups, loot, stashes), so any-name near merging   */
/* is wrong there (distinct items co-locate). Merge only:             */
/*  - same distinctive name (exact normalised, or token containment)  */
/*    legacy -> non-legacy, distance-capped per category type;        */
/*  - unique named races/drone courses by exact name (legacy          */
/*    positions can be kilometres off, name is the identity);         */
/*  - spot categories (encounter/secret/landmark) within 64 m,        */
/*    survivor reuse allowed (second duplicate ring);                 */
/*  - kittylab legacy labs (same labs, renamed) nearest source lab;   */
/*  - loot/hidden-package same-family titles within 64 m.             */
/* ------------------------------------------------------------------ */
const normTitle = (s) => String(s).toLowerCase().normalize('NFD')
  .replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const stripCourse = (s) => normTitle(s).replace(/^top fun drones /, '').replace(/^top fun /, '');
const NAME_GENERIC = new Set(['the','and','near','box','yellow','loot','lab','labs','kitty','litter','synthetics','race','garage','shop','store','parachute','base','jump','top','fun','drones','drone','treasure','book','magazine','encounter','vehicle','spawn','pickup','gear','scuba','unique','animal','legendary','stash','package']);
const nameToks = (s) => new Set(normTitle(s).split(' ').filter((t) => t.length > 2 && !NAME_GENERIC.has(t)));
const containment = (a, b) => {
  const ta = nameToks(a); const tb = nameToks(b);
  if (!ta.size || !tb.size) return 0;
  const inter = [...ta].filter((x) => tb.has(x)).length;
  return inter === Math.min(ta.size, tb.size) ? inter : 0;
};
// Distance caps (metres) for name-matched legacy duplicates.
const NAME_CAP = {
  garage: 640, treasure: 640, secret: 640, landmark: 640, shop: 640,
  vehicle: 640, weapon: 640,
  // Multi-copy categories: same title can be a different copy/spawn.
  collectible: 256, legendary_animal: 256, hidden_package: 256, encounter: 256,
};
const SPOT_NEAR = new Set(['encounter', 'secret', 'landmark']); // <=64 m any-name
const GENERIC_SURVIVOR = new Set(['unnamed building', 'landmark', 'bridge', 'building', 'lake', 'parking lot']);
const auditMerges = [];
{
  const alive = () => tuples.filter((t) => !removed.has(t[0]));
  const nonLegacyByCat = new Map();
  for (const t of alive()) {
    if (t[12] === 1) continue;
    if (!nonLegacyByCat.has(t[2])) nonLegacyByCat.set(t[2], []);
    nonLegacyByCat.get(t[2]).push(t);
  }
  const doMerge = (loser, survivor, metres, why) => {
    if (removed.has(loser[0]) || removed.has(survivor[0]) || loser[0] === survivor[0]) return;
    removed.add(loser[0]);
    aliases[loser[0]] = survivor[0];
    for (const idx of [8, 9, 10]) if (!survivor[idx] && loser[idx]) survivor[idx] = loser[idx];
    // Named legacy landmark beats a generic gtadb survivor title.
    if (loser[2] === 'landmark' && GENERIC_SURVIVOR.has(normTitle(survivor[1]))) survivor[1] = loser[1];
    merges.push({ loser: loser[0], survivor: survivor[0], category: loser[2], metres: Math.round(metres), complete: false });
    auditMerges.push({ loser: loser[0], loserTitle: loser[1], survivor: survivor[0], survivorTitle: survivor[1], category: loser[2], metres: Math.round(metres), why });
  };
  const distM = (a, b) => Math.hypot(a[3] - b[3], a[4] - b[4]) * 32;
  for (const loser of alive().filter((t) => t[12] === 1)) {
    const anchors = nonLegacyByCat.get(loser[2]) ?? [];
    if (!anchors.length) continue;
    const cat = loser[2];
    // Unique named races / drone courses: exact name is identity.
    if (cat === 'race' || cat === 'drone') {
      const same = anchors.filter((a) => stripCourse(a[1]) === stripCourse(loser[1]))
        .sort((a, b) => distM(loser, a) - distM(loser, b))[0];
      if (same && distM(loser, same) <= 6000) { doMerge(loser, same, distM(loser, same), 'exact course name'); continue; }
    }
    // Kitty Litter labs are the source Synthetics labs renamed.
    if (cat === 'kittylab') {
      const sorted = [...anchors].sort((a, b) => distM(loser, a) - distM(loser, b));
      const near = sorted[0];
      const area = anchors.filter((a) => containment(loser[1], a[1]) >= 1)
        .sort((a, b) => distM(loser, a) - distM(loser, b))[0];
      const pick = near && distM(loser, near) <= 128 ? near : area;
      if (pick && distM(loser, pick) <= 640) { doMerge(loser, pick, distM(loser, pick), 'same lab renamed'); continue; }
    }
    // Name-matched duplicate within cap.
    const cap = NAME_CAP[cat];
    if (cap) {
      let best = null; let bestD = Infinity;
      for (const a of anchors) {
        const d = distM(loser, a);
        if (d > cap || d >= bestD) continue;
        if (normTitle(loser[1]) === normTitle(a[1]) || containment(loser[1], a[1]) >= 2) { best = a; bestD = d; }
      }
      if (best) { doMerge(loser, best, bestD, 'distinctive name match'); continue; }
    }
    // Spot categories: second duplicate ring within 64 m.
    if (SPOT_NEAR.has(cat)) {
      const near = [...anchors].sort((a, b) => distM(loser, a) - distM(loser, b))[0];
      if (near && distM(loser, near) <= 64) { doMerge(loser, near, distM(loser, near), 'same spot <=64m'); continue; }
    }
    // Loot / hidden packages: same-family title within 64 m.
    if (cat === 'loot' || cat === 'hidden_package') {
      let best = null; let bestD = Infinity;
      for (const a of anchors) {
        const d = distM(loser, a);
        if (d > 64 || d >= bestD) continue;
        const lt = normTitle(loser[1]); const at = normTitle(a[1]);
        const family = (lt.includes('yellow') && at.includes('yellow'))
          || (lt.includes('mailbox') && at.includes('mailbox'))
          || containment(loser[1], a[1]) >= 1 || d <= 16;
        if (family) { best = a; bestD = d; }
      }
      if (best) doMerge(loser, best, bestD, 'same-family <=64m');
    }
  }
}

const kept = tuples.filter((t) => !removed.has(t[0]));
/* Resolve alias chains (old alias -> removed pin -> survivor). */
for (const [from, to] of Object.entries(aliases)) {
  let target = to;
  const seen = new Set();
  while (aliases[target] && !seen.has(target)) { seen.add(target); target = aliases[target]; }
  aliases[from] = target;
}
const keptIds = new Set(kept.map((t) => t[0]));
for (const [from, to] of Object.entries(aliases)) {
  if (!keptIds.has(to)) delete aliases[from];
}

const before = {};
const after = {};
for (const t of tuples) before[t[2]] = (before[t[2]] ?? 0) + 1;
for (const t of kept) after[t[2]] = (after[t[2]] ?? 0) + 1;
const exactCount = kept.filter(isExact).length;
const approxCount = kept.length - exactCount;
const legacyCount = kept.filter((t) => t[12] === 1).length;

let out = text
  .replace(/const TUPLES: PinTuple\[\] = \[.*\];/s, `const TUPLES: PinTuple[] = ${JSON.stringify(kept)};`)
  .replace(/export const PIN_ID_ALIASES: Record<string, string> = \{.*?\};/s,
    `export const PIN_ID_ALIASES: Record<string, string> = ${JSON.stringify(aliases)};`);
out = out.replace(/plus \d+ unmatched legacy pins kept flagged approximate\./,
  `hard-deduped 2026-12-26 (scripts/dedupe-pins.mjs): legacy/approximate\n * duplicates merged into nearest game-files exact pin via PIN_ID_ALIASES.`);
writeFileSync(dataPath, out);

const statsFor = (arr) => {
  const m = {};
  for (const t of arr) {
    const c = m[t[2]] ??= { total: 0, exact: 0, approx: 0, legacy: 0 };
    c.total++; if (isExact(t)) c.exact++; else c.approx++; if (t[12] === 1) c.legacy++;
  }
  return m;
};
const bStats = statsFor(tuples); const aStats = statsFor(kept);
const catRows = Object.keys(bStats).sort((a, b) => bStats[b].total - bStats[a].total)
  .map((c) => { const b = bStats[c]; const a = aStats[c] ?? { total: 0, exact: 0, approx: 0, legacy: 0 };
    return `| ${c} | ${b.total} | ${b.exact} | ${b.approx} | ${b.legacy} | ${a.total} | ${a.exact} | ${a.approx} | ${a.legacy} | ${b.total - a.total} |`; }).join('\n');
const whyCounts = {};
for (const m of auditMerges) whyCounts[m.why] = (whyCounts[m.why] ?? 0) + 1;
if (merges.length) writeFileSync(resolve(repoRoot, 'docs/pin-category-audit.md'), `# Pin Category Audit — All Categories (2026-12-26)

Every category audited like yoga. Sources: GTA6Help places.json
(CC BY 4.0; upstream Open GTA 6 Map / gtadb CC BY 4.0, GTAVIMap
reuse terms). No GTAbase pins or assets used. Exact = game-files
verification; approximate = source-flagged approximate; legacy =
pre-GTA6Help dataset kept to preserve found ticks.

Findings: complete-exact categories (card 481, safe 342, flamingo
125, scoop 309, meteorite 305, waink 108, bridge 202, stunt 130,
watch 39, underwater 33, fishing 34, gang 40, dropoff 21,
street_art 117, arcade 72, yoga 11) were already exact-only.
Legacy pins elsewhere are mostly genuine content the source lacks
(vehicle spawns, weapon pickups, loot, stashes, scuba gear), and
distinct items co-locate within 64 m, so any-name near merging is
wrong there. Duplicates merged only by distinctive name + distance
cap, exact course name (race/drone), same-lab rename (kittylab),
spot-category <=64 m (encounter/secret/landmark), or same-family
<=64 m (loot/hidden_package). Removed pins alias to survivors;
found ticks/favourites/checklist links preserved.

Merges this pass: ${merges.length} (${Object.entries(whyCounts).map(([k, v]) => `${k}: ${v}`).join('; ') || 'none'}).
Total ${tuples.length} -> ${kept.length}; exact ${exactCount};
approximate ${approxCount} (incl. ${legacyCount} legacy);
aliases ${Object.keys(aliases).length}.

| Category | Before | Exact | Approx | Legacy | After | Exact | Approx | Legacy | Merged |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
${catRows}
`);
console.log(JSON.stringify({
  before: tuples.length, merged: merges.length, after: kept.length,
  exact: exactCount, approximate: approxCount, legacy: legacyCount,
  aliases: Object.keys(aliases).length,
  completeMerged: merges.filter((m) => m.complete).length,
  nearMerged: merges.filter((m) => !m.complete).length,
}, null, 1));
