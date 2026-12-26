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
  if (COMPLETE_EXACT.has(t[2]) || (!COMPLETE_ONLY && bestD <= NEAR_UNITS)) {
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

const catRows = Object.keys(before).sort((a, b) => before[b] - before[a])
  .map((c) => `| ${c} | ${before[c]} | ${after[c] ?? 0} | ${before[c] - (after[c] ?? 0)} |`).join('\n');
writeFileSync(resolve(repoRoot, 'docs/pin-dedupe-hard.md'), `# Hard Pin Dedupe (2026-12-26)

Owner-approved. Exact game-files pins are anchors; legacy/approximate
duplicates merge into the nearest exact pin in the same category.

- Complete-exact categories (${[...COMPLETE_EXACT].join(', ')}):
  every legacy/approximate pin merges (the exact set is the full
  finite set, e.g. cards 481, safes 342, flamingos 125, WAiNK 108).
- Other categories: merge only within 64 game metres of an exact pin,
  one-to-one greedy by distance.
- Categories with no exact pins are untouched; approximate pins with
  no exact counterpart stay flagged Approximate.
- Removed pins become \`PIN_ID_ALIASES\`; stored found-ticks,
  favourites and pin overrides rewrite through aliases on map load,
  and checklist/trophy/sub-item links transfer to the survivor.

| | Pins |
| --- | ---: |
| Before | ${tuples.length} |
| Merged duplicates | ${merges.length} |
| **After** | **${kept.length}** |
| Exact (game-files) | ${exactCount} |
| Approximate (incl. ${legacyCount} legacy) | ${approxCount} |
| Aliases total | ${Object.keys(aliases).length} |

| Category | Before | After | Merged |
| --- | ---: | ---: | ---: |
${catRows}
`);
console.log(JSON.stringify({
  before: tuples.length, merged: merges.length, after: kept.length,
  exact: exactCount, approximate: approxCount, legacy: legacyCount,
  aliases: Object.keys(aliases).length,
  completeMerged: merges.filter((m) => m.complete).length,
  nearMerged: merges.filter((m) => !m.complete).length,
}, null, 1));
