#!/usr/bin/env node
/*
 * scripts/import-gta6help.mjs — Regenerate map pin data from a local
 * GTA6Help places.json download. No network access: pass the file path.
 *
 *   node scripts/import-gta6help.mjs /path/to/places.json
 *
 * Outputs (all committed):
 *   src/data/gta6helpPins.ts        generated pins + attribution + id aliases
 *   docs/pin-coordinate-diagnosis.md
 *   docs/pin-check-10.md
 *   docs/pin-migration-uncertain.md
 *
 * Licence: places.json declares CC BY 4.0 for GTA6Help's own data, with
 * upstream rows keeping their terms (Open GTA 6 Map CC BY 4.0, GTAVIMap
 * reuse terms, gtadb CC BY 4.0). The file's attribution string is carried
 * verbatim into the generated data and shown in the map UI.
 *
 * Progress preservation: a new place that confidently matches a legacy pin
 * (mapped-category compatible + normalised-name similarity + nearest
 * position) inherits the legacy pin id and its checklist/trophy/sub-item
 * links, so existing ticks keep working. Unmatched legacy pins are kept in
 * the dataset flagged approximate, except near-duplicates of a kept pin,
 * which become entries in PIN_ID_ALIASES so a stored found-tick
 * (hiddenPinIds) migrates to the surviving pin instead of being deleted.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const placesPath = process.argv[2];
if (!placesPath) {
  console.error('Usage: node scripts/import-gta6help.mjs <path-to-places.json>');
  process.exit(1);
}
const placesDoc = JSON.parse(readFileSync(resolve(placesPath), 'utf8'));
const places = placesDoc.items;
if (!Array.isArray(places) || places.length === 0) {
  console.error('places.json has no items array');
  process.exit(1);
}

/* ------------------------------------------------------------------ */
/* Category mapping: GTA6Help category slug -> app MapPinCategory      */
/* ------------------------------------------------------------------ */
const CATEGORY_MAP = {
  'casual-street': 'shop', sportswear: 'shop', formal: 'shop',
  'souvenir-swimwear': 'shop', thrift: 'shop', footwear: 'shop',
  'car-meets': 'vehicle', 'easter-eggs': 'secret', 'unique-weapons': 'weapon',
  'standout-vehicles': 'vehicle', 'rare-animals': 'legendary_animal',
  'clothing-pickups': 'clothing', helipads: 'airport',
  'hidden-packages': 'hidden_package', 'messages-in-bottles': 'collectible',
  'parking-garages': 'parking', 'vehicle-rentals': 'garage',
  'yellow-loot-boxes': 'loot', meteorites: 'meteorite',
  'cocaine-flamingos': 'flamingo', 'scoop-containers': 'scoop',
  doubloons: 'doubloon', 'ahol-street-art': 'street_art', murals: 'street_art',
  underwater: 'underwater', 'waink-scans': 'waink', reading: 'collectible',
  'style-magazines': 'collectible', 'tattoo-magazines': 'collectible',
  'book-swaps': 'collectible', 'luxury-watches': 'watch', playlists: 'playlist',
  'kenton-treasures': 'treasure', 'kenton-relics': 'treasure',
  meditations: 'yoga', 'stunt-jumps': 'stunt', 'under-the-bridge': 'bridge',
  'knife-flights': 'knife_flight', 'base-jumps': 'basejump',
  'drone-races': 'drone', races: 'race', 'race-challenges': 'race',
  'random-events': 'encounter', basketball: 'hoop', pool: 'arcade',
  arcade: 'arcade', 'mini-golf': 'arcade', golf: 'arcade', fishing: 'fishing',
  'shooting-ranges': 'shooting', gyms: 'gym', safes: 'safe',
  'towable-atms': 'tow_atm', banks: 'small_bank', 'jewelry-stores': 'smash',
  'payday-loans': 'payday', 'illegal-operations': 'gang',
  'criminal-compounds': 'gang', contacts: 'encounter', 'pawn-shops': 'dropoff',
  'bars-clubs': 'food', cafes: 'food', 'fast-food': 'food', 'street-food': 'food',
  'convenience-stores': 'shop', 'liquor-stores': 'shop', electronics: 'shop',
  barbers: 'shop', tattoos: 'shop', 'gun-stores': 'weapon', atms: 'atm',
  'gas-stations': 'fuel', 'ev-chargers': 'fuel', 'mod-shops': 'garage',
  'pay-n-spray': 'garage', 'car-washes': 'garage', garages: 'garage',
  'contact-cars': 'vehicle', 'train-stations': 'transit',
  'ferry-terminals': 'transit', 'bus-stops': 'transit', marinas: 'transit',
  'kitty-litter-labs': 'kittylab', 'kirk-effigies': 'secret',
  'landmark-named': 'landmark', 'landmark-real': 'landmark',
  'landmark-unnamed': 'landmark', sights: 'landmark', airports: 'airport',
  'public-services': 'shop', safehouses: 'safehouse',
};
function mapCategory(slug) {
  if (slug.startsWith('cards-')) return 'card';
  const mapped = CATEGORY_MAP[slug];
  if (!mapped) throw new Error(`Unmapped GTA6Help category: ${slug}`);
  return mapped;
}

/* Legacy categories that may legitimately be the same place as a pin in
 * the mapped app category (legacy data used coarser buckets). */
const CATEGORY_EQUIV = {
  vault: ['vault', 'small_bank'],
  small_bank: ['small_bank', 'vault', 'safe'],
  safehouse: ['safehouse', 'garage', 'yoga', 'landmark'],
  garage: ['garage', 'safehouse', 'shop', 'vehicle'],
  shop: ['shop', 'clothing', 'smash', 'dropoff', 'arcade'],
  weapon: ['weapon', 'shooting', 'shop'],
  shooting: ['shooting', 'weapon'],
  encounter: ['encounter', 'secret', 'dropoff', 'gang'],
  secret: ['secret', 'encounter', 'landmark', 'hidden_package', 'waink'],
  hidden_package: ['hidden_package', 'loot', 'secret', 'treasure'],
  loot: ['loot', 'hidden_package'],
  vehicle: ['vehicle', 'garage', 'shop'],
  collectible: ['collectible', 'card', 'secret'],
  card: ['card', 'collectible'],
  landmark: ['landmark', 'waink', 'secret', 'shop', 'encounter'],
  waink: ['waink', 'landmark', 'secret'],
  gang: ['gang', 'encounter', 'kittylab', 'safe'],
  dropoff: ['dropoff', 'shop', 'smash', 'encounter'],
  smash: ['smash', 'shop', 'dropoff'],
  yoga: ['yoga', 'safehouse', 'landmark'],
  arcade: ['arcade', 'shop', 'secret', 'waink'],
  race: ['race', 'vehicle', 'landmark', 'secret'],
  drone: ['drone', 'vehicle'],
  treasure: ['treasure', 'underwater', 'hidden_package', 'secret'],
  underwater: ['underwater', 'treasure', 'meteorite', 'doubloon', 'fishing'],
  legendary_animal: ['legendary_animal', 'encounter', 'secret'],
  food: ['shop', 'arcade', 'encounter'],
  atm: ['tow_atm', 'small_bank', 'vault', 'payday'],
  fuel: ['shop', 'vehicle'],
  transit: ['shop', 'vehicle', 'encounter', 'landmark'],
  airport: ['vehicle', 'shop', 'secret', 'basejump', 'landmark'],
  parking: ['stunt', 'garage', 'vehicle', 'shop'],
  gym: ['shop', 'yoga', 'arcade'],
  playlist: ['collectible', 'secret'],
};
const catCompat = (appCat, legacyCat) =>
  appCat === legacyCat || (CATEGORY_EQUIV[appCat] ?? []).includes(legacyCat);

/* ------------------------------------------------------------------ */
/* Counties (polygons mirrored from src/data/counties.ts)              */
/* ------------------------------------------------------------------ */
const COUNTIES = [
  { id: 'keys', name: 'Leonida Keys', polygon: [[200,560],[345,540],[425,540],[515,605],[515,780],[200,780]] },
  { id: 'port-gellhorn', name: 'Port Gellhorn', polygon: [[200,315],[362,315],[362,465],[345,550],[200,555]] },
  { id: 'kelly', name: 'Kelly County', polygon: [[340,345],[422,345],[422,555],[340,555]] },
  { id: 'balsero', name: 'Balsero', polygon: [[415,445],[475,445],[475,515],[415,515]] },
  { id: 'vice-city', name: 'Vice City', polygon: [[455,338],[620,338],[620,638],[422,638],[422,515],[455,515]] },
  { id: 'ambrosia', name: 'Ambrosia', polygon: [[405,340],[505,340],[505,450],[405,450]] },
  { id: 'moreau', name: 'Moreau / Lummox', polygon: [[250,205],[555,205],[555,345],[250,345]] },
];
function inPolygon(x, y, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi) inside = !inside;
  }
  return inside;
}
const polyArea = (p) => Math.abs(p.reduce((s, [x, y], i) => {
  const [nx, ny] = p[(i + 1) % p.length];
  return s + x * ny - nx * y;
}, 0) / 2);
/* Explicit area text is authoritative for county: the app polygons are
 * coarse overlapping approximations, and the 2026-12-26 pin audit found
 * ~800 pins where polygon-first assignment contradicted the source area
 * (Capri/Hamlet/Watson Bay are Mariana County towns, Ambrosia is in
 * Leonard County, Balsero is its own app county inside Vice City).
 * Order matters: Balsero before Vice City, Mariana towns before Kelly. */
const COUNTY_TEXT_RULES = [
  [/balsero/i, 'balsero'],
  [/port gellhorn|gellhorn international/i, 'port-gellhorn'],
  [/ambrosia|leonard county/i, 'ambrosia'],
  [/moreau|lummox/i, 'moreau'],
  [/mariana|key lento|hamlet|watson bay|capri|leonida keys|gloriana key|catalan key/i, 'keys'],
  [/kelly county/i, 'kelly'],
  [/vice-dale|vice city|vice beach/i, 'vice-city'],
];
function countyFor(x, y, area, near) {
  // 1. Explicit source area (district/county as named by the source).
  if (area) {
    for (const [re, id] of COUNTY_TEXT_RULES) if (re.test(area)) return id;
  }
  // 2. Nearest-district text: `near` is the district of the closest
  // gtadb building within 400 m, a stronger county signal than the
  // coarse overlapping polygons (which put Little Cuba in "Balsero"
  // and Corsair Key in "Vice City").
  if (near) {
    for (const [re, id] of COUNTY_TEXT_RULES) {
      if (!re.test(near)) continue;
      const c = COUNTIES.find((k) => k.id === id);
      // Guard: offshore Crude Islands pins say near "Kelly County" but
      // sit far west of Kelly's polygon; polygon assignment is better.
      if (inPolygon(x, y, c.polygon)) return id;
      break;
    }
  }
  // 3. Smallest containing polygon.
  const containing = COUNTIES.filter((c) => inPolygon(x, y, c.polygon))
    .sort((a, b) => polyArea(a.polygon) - polyArea(b.polygon));
  if (containing.length) return containing[0].id;
  // Nearest polygon centroid as a last resort (offshore pins).
  let best = null; let bestD = Infinity;
  for (const c of COUNTIES) {
    const cx = c.polygon.reduce((s, p) => s + p[0], 0) / c.polygon.length;
    const cy = c.polygon.reduce((s, p) => s + p[1], 0) / c.polygon.length;
    const d = Math.hypot(cx - x, cy - y);
    if (d < bestD) { bestD = d; best = c.id; }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Legacy pins (existing dataset)                                      */
/* ------------------------------------------------------------------ */
function readLegacyArray(file, marker) {
  const text = readFileSync(resolve(repoRoot, file), 'utf8');
  const start = text.indexOf('= [', text.indexOf(marker)) + 2;
  let slice = text.slice(start, text.lastIndexOf(']') + 1);
  try { return JSON.parse(slice); } catch {
    const cut = slice.lastIndexOf('},');
    return JSON.parse(`${slice.slice(0, cut + 1)}]`);
  }
}
const coreLines = readFileSync(resolve(repoRoot, 'src/data/mapPins.ts'), 'utf8')
  .split('\n').filter((l) => l.trim().startsWith('{"id"'));
const legacy = [
  ...coreLines.map((l) => JSON.parse(l.trim().replace(/,$/, ''))),
  ...readLegacyArray('src/data/verifiedGtadbPins.ts', 'VERIFIED_GTADB_PINS'),
  ...readLegacyArray('src/data/collectiblePins.ts', 'COLLECTIBLE_PINS'),
  ...readLegacyArray('src/data/remainingPins.ts', 'REMAINING_PINS'),
];

/* ------------------------------------------------------------------ */
/* Name normalisation + similarity                                     */
/* ------------------------------------------------------------------ */
const STOP = new Set(['the', 'a', 'an', 'of', 'and', 'card', 'cards', 'pin', 'location']);
function normName(s) {
  return (s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
const stem = (t) => (t.length > 3 && t.endsWith('s') ? t.slice(0, -1) : t);
function tokens(s) {
  return new Set(normName(s).split(' ').filter((t) => t && !STOP.has(t)).map(stem));
}
const GENERIC = new Set(('safe yellow loot box meteorite fragment cocaine flamingo gold doubloon ' +
  'luxury watch scoop container crate towable atm ahol street art hidden package stunt jump under bridge ' +
  'basketball hoop base knife flight bus stop gas station convenience store liquor ' +
  'clothing pickup easter egg random event collectible magazine book swap playlist meditation spot ' +
  'fishing shooting range drone race top fun garage safehouse landmark building unnamed ' +
  'electric charger arcade machine pool golf mini unique effigy bottle airfield marina ' +
  'geographies trash geographies').split(' ').map(stem));
const isGenericTitle = (s) => {
  const t = [...tokens(s)];
  return t.length > 0 && t.every((x) => GENERIC.has(x) || /^\d+$/.test(x));
};
function rawNameScore(a, b) {
  const na = normName(a); const nb = normName(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (isGenericTitle(a) && isGenericTitle(b)) return 0.5; // identity: category + position
  if ((na.length >= 5 && nb.includes(na)) || (nb.length >= 5 && na.includes(nb))) return 0.9;
  const ta = tokens(a); const tb = tokens(b);
  const inter = [...ta].filter((t) => tb.has(t)).length;
  const union = new Set([...ta, ...tb]).size;
  return union ? inter / union : 0;
}
function nameScore(a, b) {
  // Compare whole titles and their segments ("Set card: Name",
  // "Name - Bronze", "Safe - Ocean Beach Liquor Store").
  const seg = (s) => [s, ...String(s).split(/\s+[-—:]\s+|:\s+/)].filter((x) => x && x.trim().length >= 3);
  let best = 0;
  for (const sa of seg(a)) for (const sb of seg(b)) best = Math.max(best, rawNameScore(sa, sb));
  return best;
}

/* ------------------------------------------------------------------ */
/* Convert + match                                                     */
/* ------------------------------------------------------------------ */
const toLogical = (gx, gy) => ({ x: (gx + 16384) / 32, y: (16384 - gy) / 32 });
const round3 = (n) => Math.round(n * 1000) / 1000;

const CELL = 4;
const grid = new Map();
legacy.forEach((p, i) => {
  const k = `${Math.floor(p.x / CELL)},${Math.floor(p.y / CELL)}`;
  if (!grid.has(k)) grid.set(k, []);
  grid.get(k).push(i);
});
function legacyNear(x, y, r) {
  const out = [];
  for (let gx = Math.floor((x - r) / CELL); gx <= Math.floor((x + r) / CELL); gx++) {
    for (let gy = Math.floor((y - r) / CELL); gy <= Math.floor((y + r) / CELL); gy++) {
      for (const i of grid.get(`${gx},${gy}`) ?? []) {
        const p = legacy[i];
        const d = Math.hypot(p.x - x, p.y - y);
        if (d <= r) out.push({ i, d });
      }
    }
  }
  return out.sort((a, b) => a.d - b.d);
}

const converted = places.map((pl) => {
  const { x, y } = toLogical(pl.x, pl.y);
  return { pl, x, y, category: mapCategory(pl.category) };
});

/* Candidate pairs, greedy one-to-one by confidence score. */
const pairs = [];
converted.forEach((c, ci) => {
  for (const { i, d } of legacyNear(c.x, c.y, 3)) {
    const lp = legacy[i];
    const compat = catCompat(c.category, lp.category);
    let ns = nameScore(c.pl.name, lp.title);
    // One generic title ("Ahol Street Art") vs a specific name for the same
    // collectible: category + nearest position carries the identity.
    if (compat && (isGenericTitle(c.pl.name) || isGenericTitle(lp.title))) ns = Math.max(ns, 0.5);
    // Categories with no legacy equivalent must not steal a nearby legacy
    // tick on generic-name + proximity alone; require a real name match.
    const newCategory = ['food', 'atm', 'fuel', 'transit', 'parking', 'gym', 'playlist', 'airport']
      .includes(c.category);
    // Collectible-style categories: same spot (<=0.35 units ≈ 11 m) in a
    // compatible category is the same item even when the two datasets
    // name it differently (card character vs dancer, scoop crate vs box).
    const sameSpotCats = ['card', 'scoop', 'safe', 'loot', 'meteorite', 'flamingo',
      'doubloon', 'watch', 'hidden_package', 'collectible', 'clothing', 'street_art',
      'waink', 'treasure', 'underwater', 'hoop', 'bridge', 'stunt', 'basejump',
      'knife_flight', 'fishing', 'tow_atm', 'kittylab', 'drone', 'race', 'yoga',
      'legendary_animal', 'target_deck'];
    const confident = newCategory
      ? ns >= 0.85 && d <= 2.0
      : (compat && d <= 0.35 && sameSpotCats.includes(c.category)) ||
        (compat && d <= 1.25 && ns >= 0.5) ||
        (compat && d <= 2.0 && ns >= 0.5) ||
        (compat && d <= 0.75 && ns >= 0.34) ||
        (ns >= 0.9 && d <= 3.0) ||
        (compat && d <= 0.25 && ns >= 0.2);
    if (confident) {
      pairs.push({ ci, li: i, d, ns, score: ns * 2 - d * 0.35 + (compat ? 0.5 : 0) });
    }
  }
});
pairs.sort((a, b) => b.score - a.score);
const matchByPlace = new Map();
const matchedLegacy = new Set();
const matchDistances = [];
for (const pair of pairs) {
  if (matchByPlace.has(pair.ci) || matchedLegacy.has(pair.li)) continue;
  matchByPlace.set(pair.ci, pair);
  matchedLegacy.add(pair.li);
  matchDistances.push(pair.d);
}

function stableId(key) {
  let h = 5381;
  for (let i = 0; i < key.length; i++) h = ((h << 5) + h + key.charCodeAt(i)) >>> 0;
  const slug = normName(key).replace(/ /g, '-').slice(0, 44).replace(/-+$/, '');
  return `pin-g6h-${slug}-${h.toString(36)}`;
}

/* Clarifications for pins whose bare source name looks like a data error
 * on the map (verified against co-located records, 2026-12-26). */
const PIN_OVERRIDES = {
  // Safe inside the Burg Facility 1 underwater base, west of the Keys:
  // game_files position, co-located with the underwater discovery and
  // legacy "Underwater Base — reinforced safe" pin. Ocean is correct.
  'game:safes-458c08b6': {
    title: 'Safe (underwater facility)',
    notes: 'Reinforced safe inside the Burg Facility 1 underwater base. The ocean position is correct — dive to the facility.',
  },
};

const pins = [];
const usedIds = new Set();
converted.forEach((c, ci) => {
  const match = matchByPlace.get(ci);
  const lp = match ? legacy[match.li] : null;
  let id = lp ? lp.id : stableId(c.pl.key);
  if (usedIds.has(id)) id = stableId(c.pl.key);
  usedIds.add(id);
  const approx = c.pl.verification !== 'game_files';
  pins.push({
    id,
    title: PIN_OVERRIDES[c.pl.key]?.title ?? c.pl.name,
    // A matched vault stays a vault even though the source says "banks".
    category: lp && (lp.category === 'vault' || lp.category === 'small_bank') && c.category === 'small_bank'
      ? lp.category : c.category,
    x: round3(c.x), y: round3(c.y),
    county: countyFor(c.x, c.y, c.pl.area, c.pl.near),
    region: c.pl.area || c.pl.near || '',
    approx,
    checklistId: lp?.checklistId ?? '',
    subItemId: lp?.subItemId ?? '',
    trophyId: lp?.trophyId ?? '',
    notes: PIN_OVERRIDES[c.pl.key]?.notes ?? c.pl.note ?? '',
    legacy: false,
    sourceKey: c.pl.key,
    verification: c.pl.verification,
    gameX: c.pl.x, gameY: c.pl.y,
  });
});

/* Unmatched legacy: keep flagged approximate, except near-duplicates of a
 * kept pin (same/compatible category, same name, <1.5 logical units),
 * which alias so stored ticks migrate instead of vanishing. */
const aliases = {};
const uncertain = [];
const keptLegacy = [];
const pinGrid = new Map();
pins.forEach((p, i) => {
  const k = `${Math.floor(p.x / CELL)},${Math.floor(p.y / CELL)}`;
  if (!pinGrid.has(k)) pinGrid.set(k, []);
  pinGrid.get(k).push(i);
});
function pinsNear(x, y, r) {
  const out = [];
  for (let gx = Math.floor((x - r) / CELL); gx <= Math.floor((x + r) / CELL); gx++) {
    for (let gy = Math.floor((y - r) / CELL); gy <= Math.floor((y + r) / CELL); gy++) {
      for (const i of pinGrid.get(`${gx},${gy}`) ?? []) {
        const p = pins[i];
        const d = Math.hypot(p.x - x, p.y - y);
        if (d <= r) out.push({ p, d });
      }
    }
  }
  return out.sort((a, b) => a.d - b.d);
}
legacy.forEach((lp, li) => {
  if (matchedLegacy.has(li)) return;
  const near = pinsNear(lp.x, lp.y, 4);
  const dupe = near.find(({ p, d }) =>
    d < 1.5 && catCompat(p.category, lp.category) && nameScore(p.title, lp.title) >= 0.9);
  const nearest = near[0] ?? null;
  if (dupe && !lp.subItemId) {
    aliases[lp.id] = dupe.p.id;
    uncertain.push({ lp, action: `aliased to ${dupe.p.id} (near-duplicate)`, nearest });
    return;
  }
  // Legacy "safehouse" bucket was mostly garages; only the five source
  // safehouses should show on first visit, so unmatched ones move to
  // Garages (id and ticks unchanged).
  const category = lp.category === 'safehouse' ? 'garage' : lp.category;
  const kept = {
    id: lp.id, title: lp.title, category,
    x: round3(lp.x), y: round3(lp.y),
    // Explicit legacy region text beats the stored coarse county, same
    // rule as source pins; generic "Leonida" falls through to polygon.
    county: countyFor(lp.x, lp.y, lp.region, null),
    region: lp.region ?? '', approx: true,
    checklistId: lp.checklistId ?? '', subItemId: lp.subItemId ?? '',
    trophyId: lp.trophyId ?? '', notes: (lp.notes ?? '').slice(0, 240),
    legacy: true, sourceKey: '', verification: 'legacy', gameX: null, gameY: null,
  };
  if (usedIds.has(kept.id)) { aliases[lp.id] = kept.id; return; }
  usedIds.add(kept.id);
  pins.push(kept);
  keptLegacy.push(kept);
  uncertain.push({ lp, action: 'kept as approximate legacy pin', nearest });
});

/* ------------------------------------------------------------------ */
/* Audit dedupe (2026-12-26): merge only strong duplicates.            */
/* Co-located distinct items are common (card + weapon in one room),   */
/* so merging requires same category, <=16 m, and a real name match,   */
/* or an exact-coordinate generic landmark pair. Removed pins become  */
/* PIN_ID_ALIASES and their checklist/trophy/sub links transfer to     */
/* the survivor, so no found-tick is lost.                             */
/* ------------------------------------------------------------------ */
const auditMerged = [];
{
  const removed = new Set();
  const transferLinks = (from, to) => {
    for (const f of ['checklistId', 'subItemId', 'trophyId']) {
      if (!to[f] && from[f]) to[f] = from[f];
    }
  };
  const mergeInto = (loser, survivor, why) => {
    if (removed.has(loser.id) || removed.has(survivor.id) || loser.id === survivor.id) return;
    transferLinks(loser, survivor);
    aliases[loser.id] = survivor.id;
    removed.add(loser.id);
    auditMerged.push({ loser: loser.id, survivor: survivor.id, why });
  };
  // Exact-coordinate unnamed-building duplicates from gtadb rows.
  const exactGroups = new Map();
  for (const p of pins) {
    const k = `${p.category}|${p.x}|${p.y}|${normName(p.title)}`;
    if (!exactGroups.has(k)) exactGroups.set(k, []);
    exactGroups.get(k).push(p);
  }
  for (const group of exactGroups.values()) {
    if (group.length < 2) continue;
    const [first, ...rest] = group;
    if (first.category === 'landmark' && normName(first.title) === 'unnamed building') {
      for (const p of rest) mergeInto(p, first, 'exact duplicate unnamed building');
    }
  }
  // Same-category near pairs with a real name match.
  const cell = 1;
  const grid2 = new Map();
  pins.forEach((p, i) => {
    const k = `${Math.floor(p.x / cell)},${Math.floor(p.y / cell)}`;
    if (!grid2.has(k)) grid2.set(k, []);
    grid2.get(k).push(i);
  });
  for (let i = 0; i < pins.length; i++) {
    const p = pins[i];
    if (removed.has(p.id)) continue;
    for (let gx = Math.floor(p.x / cell) - 1; gx <= Math.floor(p.x / cell) + 1; gx++) {
      for (let gy = Math.floor(p.y / cell) - 1; gy <= Math.floor(p.y / cell) + 1; gy++) {
        for (const j of grid2.get(`${gx},${gy}`) ?? []) {
          if (j <= i) continue;
          const q = pins[j];
          if (removed.has(q.id) || p.category !== q.category) continue;
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d > 0.5) continue;
          const ns = nameScore(p.title, q.title);
          const legacyNew = p.legacy !== q.legacy;
          const legacyLegacy = p.legacy && q.legacy;
          if (legacyNew && ns >= 0.5) {
            const [loser, survivor] = p.legacy ? [p, q] : [q, p];
            mergeInto(loser, survivor, `legacy duplicate of source pin (${Math.round(d * 32)} m, name score ${ns.toFixed(2)})`);
          } else if (legacyLegacy) {
            // Full-title score only: segment scoring treats shared
            // prefixes ("Top Fun Drones - …", card set names) as
            // identical, but those are distinct courses/cards. Generic
            // titles (loot boxes) are distinct items in one dataset.
            const raw = rawNameScore(p.title, q.title);
            if (raw >= 0.85 && !isGenericTitle(p.title) && !isGenericTitle(q.title)) {
              mergeInto(q, p, `legacy duplicate (${Math.round(d * 32)} m, full-name score ${raw.toFixed(2)})`);
            }
          }
        }
      }
    }
  }
  // Exact-coordinate lighthouse pair under two legacy names.
  const lighthouse = pins.filter((p) => p.legacy && /lighthouse/i.test(p.title));
  for (const a of lighthouse) {
    for (const b of lighthouse) {
      if (a.id < b.id && a.x === b.x && a.y === b.y && a.category === b.category) {
        mergeInto(b, a, 'exact duplicate lighthouse');
      }
    }
  }
  for (let i = pins.length - 1; i >= 0; i--) {
    if (removed.has(pins[i].id)) pins.splice(i, 1);
  }
  // keptLegacy count must reflect merges.
  for (let i = keptLegacy.length - 1; i >= 0; i--) {
    if (removed.has(keptLegacy[i].id)) keptLegacy.splice(i, 1);
  }
  console.log(`Audit dedupe merged ${auditMerged.length} pins`, auditMerged);
}

/* ------------------------------------------------------------------ */
/* Hard dedupe (2026-12-26, owner-approved; mirrors                    */
/* scripts/dedupe-pins.mjs so regeneration does not reintroduce       */
/* duplicates). Exact game-files pins are anchors. Complete-exact     */
/* categories merge every legacy/approximate pin into its nearest     */
/* exact pin; other categories merge within 2 units (64 m),           */
/* one-to-one greedy by distance. Removed pins alias to survivors.    */
/* ------------------------------------------------------------------ */
{
  const COMPLETE_EXACT = new Set([
    'card', 'safe', 'flamingo', 'scoop', 'meteorite', 'waink', 'bridge',
    'stunt', 'watch', 'underwater', 'fishing', 'gang', 'dropoff',
    'street_art', 'arcade', 'yoga', // 10 spots +1 alternate = 11 exact
  ]);
  const isExact = (p) => !p.approx && !p.legacy;
  const exactByCat = new Map();
  for (const p of pins) {
    if (!isExact(p)) continue;
    if (!exactByCat.has(p.category)) exactByCat.set(p.category, []);
    exactByCat.get(p.category).push(p);
  }
  const candidates = [];
  for (const p of pins) {
    if (isExact(p)) continue;
    const anchors = exactByCat.get(p.category);
    if (!anchors?.length) continue;
    // Distinctive-name match beats raw distance in complete categories
    // (legacy Ascent sits closer to Jutting Cliff exact than Ascent).
    const GENERIC = new Set(['yoga','meditation','spot','safe','card','flamingo','meteorite','fragment','scoop','container','watch','luxury','street','art','ahol','bridge','under','the','stunt','jump','fishing','gang','dropoff','arcade','machine','underwater','waink','scan']);
    const toks = (t) => new Set(String(t).toLowerCase().replace(/[^a-z0-9]+/g,' ').split(' ').filter((x)=>x.length>2 && !GENERIC.has(x)));
    let best = null; let bestD = Infinity; let bestOverlap = 0;
    for (const a of anchors) {
      const d = Math.hypot(a.x - p.x, a.y - p.y);
      const tb = toks(a.title);
      const overlap = COMPLETE_EXACT.has(p.category) ? [...toks(p.title)].filter((x)=>tb.has(x)).length : 0;
      if (overlap > bestOverlap || (overlap === bestOverlap && d < bestD)) {
        bestOverlap = overlap; bestD = d; best = a;
      }
    }
    const SPOT_NEAR_FIRST = new Set(['encounter','secret','landmark','kittylab','loot','hidden_package']);
    if (COMPLETE_EXACT.has(p.category) || (SPOT_NEAR_FIRST.has(p.category) && bestD <= 2)) {
      candidates.push({ loser: p, survivor: best, d: bestD, complete: COMPLETE_EXACT.has(p.category), nameMatched: bestOverlap > 0 });
    }
  }
  candidates.sort((a, b) => a.d - b.d);
  const removed = new Set();
  const usedSurvivors = new Set();
  let merged = 0;
  for (const { loser, survivor: nearest, complete, nameMatched } of candidates) {
    let survivor = nearest;
    if (removed.has(loser.id)) continue;
    if (usedSurvivors.has(survivor.id) && !complete) continue;
    if (usedSurvivors.has(survivor.id) && complete && !nameMatched) {
      const free = exactByCat.get(loser.category)
        .filter((a) => !usedSurvivors.has(a.id))
        .sort((a, b) => Math.hypot(a.x - loser.x, a.y - loser.y) - Math.hypot(b.x - loser.x, b.y - loser.y))[0];
      if (free) survivor = free;
    }
    usedSurvivors.add(survivor.id);
    removed.add(loser.id);
    aliases[loser.id] = survivor.id;
    for (const f of ['checklistId', 'subItemId', 'trophyId']) {
      if (!survivor[f] && loser[f]) survivor[f] = loser[f];
    }
    merged++;
  }
  for (let i = pins.length - 1; i >= 0; i--) if (removed.has(pins[i].id)) pins.splice(i, 1);
  for (let i = keptLegacy.length - 1; i >= 0; i--) if (removed.has(keptLegacy[i].id)) keptLegacy.splice(i, 1);
  for (const [from, to] of Object.entries(aliases)) {
    let target = to; const seen = new Set();
    while (aliases[target] && !seen.has(target)) { seen.add(target); target = aliases[target]; }
    aliases[from] = target;
  }
  console.log(`Hard dedupe merged ${merged} pins`);
}

/* Category audit pass (mirrors scripts/dedupe-pins.mjs): distinctive
 * name + distance cap, exact course name, same-lab rename, spot
 * <=64 m, same-family <=64 m. Legacy item pins otherwise kept. */
{
  const normTitle = (s) => String(s).toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const stripCourse = (s) => normTitle(s).replace(/^top fun drones /, '').replace(/^top fun /, '');
  const NAME_GENERIC = new Set(['the','and','near','box','yellow','loot','lab','labs','kitty','litter','synthetics','race','garage','shop','store','parachute','base','jump','top','fun','drones','drone','treasure','book','magazine','encounter','vehicle','spawn','pickup','gear','scuba','unique','animal','legendary','stash','package']);
  const nameToks = (s) => new Set(normTitle(s).split(' ').filter((t) => t.length > 2 && !NAME_GENERIC.has(t)));
  const containment = (a, b) => { const ta = nameToks(a); const tb = nameToks(b);
    if (!ta.size || !tb.size) return 0;
    const inter = [...ta].filter((x) => tb.has(x)).length;
    return inter === Math.min(ta.size, tb.size) ? inter : 0; };
  const NAME_CAP = { garage: 640, treasure: 640, secret: 640, landmark: 640, shop: 640,
    vehicle: 640, weapon: 640, collectible: 256, legendary_animal: 256,
    hidden_package: 256, encounter: 256 };
  const SPOT_NEAR = new Set(['encounter', 'secret', 'landmark']);
  const GENERIC_SURVIVOR = new Set(['unnamed building', 'landmark', 'bridge', 'building', 'lake', 'parking lot']);
  const removed = new Set();
  const distM = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * 32;
  const nonLegacyByCat = new Map();
  for (const p of pins) { if (p.legacy) continue;
    if (!nonLegacyByCat.has(p.category)) nonLegacyByCat.set(p.category, []);
    nonLegacyByCat.get(p.category).push(p); }
  const doMerge = (loser, survivor) => {
    if (removed.has(loser.id) || removed.has(survivor.id) || loser.id === survivor.id) return;
    removed.add(loser.id); aliases[loser.id] = survivor.id;
    for (const f of ['checklistId', 'subItemId', 'trophyId']) if (!survivor[f] && loser[f]) survivor[f] = loser[f];
    if (loser.category === 'landmark' && GENERIC_SURVIVOR.has(normTitle(survivor.title))) survivor.title = loser.title;
  };
  for (const loser of pins.filter((p) => p.legacy)) {
    const anchors = nonLegacyByCat.get(loser.category) ?? [];
    if (!anchors.length) continue;
    const cat = loser.category;
    if (cat === 'race' || cat === 'drone') {
      const same = anchors.filter((a) => stripCourse(a.title) === stripCourse(loser.title))
        .sort((a, b) => distM(loser, a) - distM(loser, b))[0];
      if (same && distM(loser, same) <= 6000) { doMerge(loser, same); continue; }
    }
    if (cat === 'kittylab') {
      const near = [...anchors].sort((a, b) => distM(loser, a) - distM(loser, b))[0];
      const area = anchors.filter((a) => containment(loser.title, a.title) >= 1)
        .sort((a, b) => distM(loser, a) - distM(loser, b))[0];
      const pick = near && distM(loser, near) <= 128 ? near : area;
      if (pick && distM(loser, pick) <= 640) { doMerge(loser, pick); continue; }
    }
    const cap = NAME_CAP[cat];
    if (cap) {
      let best = null; let bestD = Infinity;
      for (const a of anchors) { const d = distM(loser, a);
        if (d > cap || d >= bestD) continue;
        if (normTitle(loser.title) === normTitle(a.title) || containment(loser.title, a.title) >= 2) { best = a; bestD = d; } }
      if (best) { doMerge(loser, best); continue; }
    }
    if (SPOT_NEAR.has(cat)) {
      const near = [...anchors].sort((a, b) => distM(loser, a) - distM(loser, b))[0];
      if (near && distM(loser, near) <= 64) { doMerge(loser, near); continue; }
    }
    if (cat === 'loot' || cat === 'hidden_package') {
      let best = null; let bestD = Infinity;
      for (const a of anchors) { const d = distM(loser, a);
        if (d > 64 || d >= bestD) continue;
        const lt = normTitle(loser.title); const at = normTitle(a.title);
        const family = (lt.includes('yellow') && at.includes('yellow'))
          || (lt.includes('mailbox') && at.includes('mailbox'))
          || containment(loser.title, a.title) >= 1 || d <= 16;
        if (family) { best = a; bestD = d; } }
      if (best) doMerge(loser, best);
    }
  }
  for (let i = pins.length - 1; i >= 0; i--) if (removed.has(pins[i].id)) pins.splice(i, 1);
  for (let i = keptLegacy.length - 1; i >= 0; i--) if (removed.has(keptLegacy[i].id)) keptLegacy.splice(i, 1);
  for (const [from, to] of Object.entries(aliases)) {
    let target = to; const seen = new Set();
    while (aliases[target] && !seen.has(target)) { seen.add(target); target = aliases[target]; }
    aliases[from] = target;
  }
  console.log(`Category audit merged ${removed.size} pins`);
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */
const byCategory = {};
const byVerification = {};
const byCounty = {};
for (const p of pins) {
  byCategory[p.category] = (byCategory[p.category] ?? 0) + 1;
  byVerification[p.verification] = (byVerification[p.verification] ?? 0) + 1;
  byCounty[p.county] = (byCounty[p.county] ?? 0) + 1;
}
matchDistances.sort((a, b) => a - b);
const distStats = {
  count: matchDistances.length,
  median: matchDistances[Math.floor(matchDistances.length / 2)] ?? 0,
  p90: matchDistances[Math.floor(matchDistances.length * 0.9)] ?? 0,
  max: matchDistances[matchDistances.length - 1] ?? 0,
  within1: matchDistances.filter((d) => d <= 1).length,
};
const stats = {
  sourceItems: places.length,
  sourceUpdated: placesDoc.updated,
  totalPins: pins.length,
  matched: matchByPlace.size,
  keptLegacy: keptLegacy.length,
  aliased: Object.keys(aliases).length,
  legacyTotal: legacy.length,
  byCategory, byVerification, byCounty, distStats,
};
console.log(JSON.stringify(stats, null, 1));

/* ------------------------------------------------------------------ */
/* Generated data file (compact tuples, decoded lazily with the map)   */
/* ------------------------------------------------------------------ */
const tuples = pins.map((p) => [
  p.id, p.title, p.category, p.x, p.y, p.county, p.region,
  p.approx ? 1 : 0, p.checklistId, p.subItemId, p.trophyId, p.notes,
  p.legacy ? 1 : 0,
]);
const attribution = placesDoc.attribution;
const dataTs = `/*
 * GENERATED by scripts/import-gta6help.mjs — do not edit by hand.
 * Source: GTA6Help places.json (updated ${placesDoc.updated}), ${places.length} places,
 * plus ${keptLegacy.length} unmatched legacy pins kept flagged approximate.
 * Licence: CC BY 4.0 for GTA6Help data; upstream rows keep their terms
 * (Open GTA 6 Map CC BY 4.0, GTAVIMap reuse terms, gtadb CC BY 4.0).
 * Tuple: [id, title, category, x, y, county, region, approx, checklistId,
 *         subItemId, trophyId, notes, legacy]
 */
import type { MapPin, MapPinCategory } from '../types';

export const MAP_DATA_ATTRIBUTION = ${JSON.stringify(attribution)};
export const MAP_DATA_CITE_AS = ${JSON.stringify(placesDoc.cite_as ?? '')};
export const MAP_DATA_UPDATED = ${JSON.stringify(placesDoc.updated)};

/** Legacy pin id -> surviving pin id, applied to stored found-ticks. */
export const PIN_ID_ALIASES: Record<string, string> = ${JSON.stringify(aliases)};

type PinTuple = [string, string, string, number, number, string, string, number, string, string, string, string, number];
const TUPLES: PinTuple[] = ${JSON.stringify(tuples)};

export const GTA6HELP_PINS: MapPin[] = TUPLES.map((t) => ({
  id: t[0],
  title: t[1],
  category: t[2] as MapPinCategory,
  x: t[3],
  y: t[4],
  county: t[5],
  region: t[6] || undefined,
  isApprox: t[7] === 1,
  confidence: t[7] === 1 ? 'approximate' : 'verified',
  checklistId: t[8] || undefined,
  subItemId: t[9] || undefined,
  trophyId: t[10] || undefined,
  notes: t[11] || undefined,
  isLegacy: t[12] === 1,
  sourceUrls: t[12] === 1
    ? ['https://gta6help.com/map/data/']
    : ['https://gta6help.com/map/data/', 'https://creativecommons.org/licenses/by/4.0/'],
  gameVersion: '1.0',
  lastVerified: ${JSON.stringify(placesDoc.updated)},
}));
`;
writeFileSync(resolve(repoRoot, 'src/data/gta6helpPins.ts'), dataTs);

/* ------------------------------------------------------------------ */
/* Docs                                                                */
/* ------------------------------------------------------------------ */
const catRows = Object.entries(byCategory).sort((a, b) => b[1] - a[1])
  .map(([c, n]) => `| ${c} | ${n} |`).join('\n');
const verRows = Object.entries(byVerification).sort((a, b) => b[1] - a[1])
  .map(([c, n]) => `| ${c} | ${n} |`).join('\n');
const countyRows = COUNTIES.map((c) => `| ${c.name} (${c.id}) | ${byCounty[c.id] ?? 0} |`).join('\n');

writeFileSync(resolve(repoRoot, 'docs/pin-coordinate-diagnosis.md'), `# Pin Coordinate Diagnosis — GTA6Help import

Generated by \`scripts/import-gta6help.mjs\` from a local \`places.json\`
(no network in the build). Regenerate with:

\`\`\`
node scripts/import-gta6help.mjs /path/to/places.json
\`\`\`

## Source

- GTA6Help map data, version **${placesDoc.updated}**, ${places.length} places.
- Licence: ${placesDoc.license_name} (${placesDoc.license}) for GTA6Help's own
  data; upstream rows keep their terms — Open GTA 6 Map by fbritoferreira
  (CC BY 4.0), GTAVIMap by jeanropke (reuse permitted subject to the game
  owners' rights), GTA VI Landmarks Data / gtadb (CC BY 4.0).
- Attribution (shown in the map UI): ${attribution}
- Cite as: ${placesDoc.cite_as ?? ''}

## Coordinate conversion

Source positions are game-world metres (x east, y north, origin at the
centre of the 32768×32768 m world grid — the same system as map.gtadb.org).
The app's logical map space is 768×1024, and the existing
\`toGtadbWorldCoords\` defines \`wx = x*32 - 16384\`, \`wy = 16384 - y*32\`.
Inverting it:

- \`logicalX = (gameX + 16384) / 32\`
- \`logicalY = (16384 - gameY) / 32\`

One logical unit is 32 game metres. At Leaflet zoom z the screen position
is \`logical * 2^z\` pixels (CRS.Simple, tile size 256, gtadb tiles z0–5
cropped to the 768×1024 logical extent). Pin glyphs are anchored at their
centre: the canvas renderer draws the disc centred on the projected point
with no tip offset, so the centre of the glyph is the coordinate.

## Verification levels

\`game_files\` positions come from the game files and are treated as exact.
Every other level (\`external_dataset\`, \`screenshot_derived\`,
\`description_derived\`, and kept legacy pins) is flagged
\`isApprox: true\` / \`confidence: 'approximate'\` and the pin card shows
"Approximate".

| Verification | Pins |
| --- | ---: |
${verRows}

## Counts

- Source places: ${places.length}
- Legacy pins before import: ${legacy.length}
- Confident legacy matches (legacy id + checklist/trophy links retained): ${matchByPlace.size}
- Unmatched legacy kept as approximate pins: ${keptLegacy.length}
- Unmatched legacy near-duplicates aliased (ticks migrate): ${Object.keys(aliases).length}
- **Total pins in generated data: ${pins.length}**

Matched-pair distance (logical units, 1 unit = 32 m): median
${distStats.median.toFixed(2)}, p90 ${distStats.p90.toFixed(2)}, max
${distStats.max.toFixed(2)}; ${distStats.within1}/${distStats.count} within
1 unit. Legacy positions were already close; the import mainly replaces
coarse categories and adds the places the old dataset lacked (ATMs, bus
stops, food, fuel, transit, unnamed buildings).

| Category | Pins |
| --- | ---: |
${catRows}

| County | Pins |
| --- | ---: |
${countyRows}

County assignment: explicit source area text first (Mariana towns ->
Leonida Keys, Ambrosia/Leonard, Balsero), then guarded nearest-district
text, then the smallest containing polygon (src/data/counties.ts),
otherwise the nearest county centroid (offshore pins). See
docs/pin-audit-summary.md for the 2026-12-26 every-pin audit, including
27 strong-duplicate merges with found-tick aliases.

## Progress preservation

- Matched pins keep the legacy id, \`checklistId\`, \`subItemId\` and
  \`trophyId\`, so checklist/trophy sub-ticks and \`hiddenPinIds\` found-ticks
  carry over untouched.
- Unmatched legacy pins stay in the data flagged approximate (legacy
  "safehouse" bucket, which was mostly garages, moves to Garages so first
  visit shows only the five source safehouses; ids unchanged).
- Near-duplicate legacy pins are dropped only with a \`PIN_ID_ALIASES\`
  entry; the map applies aliases to stored \`hiddenPinIds\`/pin overrides on
  load, and View → Export progress backup downloads the full state JSON.
- New pins get a stable id derived from the source \`key\`
  (\`pin-g6h-<slug>-<hash>\`), so re-imports keep found-ticks.
`);

/* 10 game_files pins spread across counties */
const gameFilePins = pins.filter((p) => p.verification === 'game_files');
const picked = [];
const seenCounty = new Set();
const seenCategory = new Set();
// Prefer a new county AND a new category each time, then relax.
for (const relax of [0, 1, 2]) {
  for (const p of gameFilePins) {
    if (picked.length >= 10) break;
    if (picked.includes(p)) continue;
    if (relax === 0 && (seenCounty.has(p.county) || seenCategory.has(p.category))) continue;
    if (relax === 1 && seenCategory.has(p.category)) continue;
    picked.push(p); seenCounty.add(p.county); seenCategory.add(p.category);
  }
}
writeFileSync(resolve(repoRoot, 'docs/pin-check-10.md'), `# Pin Check — 10 game_files pins

Spot-check set from the GTA6Help import (verification \`game_files\`, i.e.
positions from the game files). Logical coords use
\`x = (gameX + 16384) / 32\`, \`y = (16384 - gameY) / 32\` on the 768×1024 map.

| # | Name | Category | County | Game coords (m) | Logical (x, y) |
| ---: | --- | --- | --- | --- | --- |
${picked.map((p, i) => `| ${i + 1} | ${p.title.replace(/\|/g, '/')} | ${p.category} | ${p.county} | ${p.gameX}, ${p.gameY} | ${p.x}, ${p.y} |`).join('\n')}
`);

const uncertainRows = uncertain
  .sort((a, b) => a.lp.category.localeCompare(b.lp.category) || a.lp.title.localeCompare(b.lp.title))
  .map(({ lp, action, nearest }) =>
    `| ${lp.id} | ${lp.title.replace(/\|/g, '/')} | ${lp.category} | ${lp.x}, ${lp.y} | ${action} | ${nearest ? `${nearest.p.title.replace(/\|/g, '/')} (${nearest.d.toFixed(2)})` : '—'} |`)
  .join('\n');
writeFileSync(resolve(repoRoot, 'docs/pin-migration-uncertain.md'), `# Pin Migration — Uncertain / Unmatched Legacy Pins

${uncertain.length} of ${legacy.length} legacy pins did not confidently match a
GTA6Help place (mapped category + normalised name + nearest position).
None were silently deleted:

- **Kept** pins remain in the generated data flagged approximate, with
  their original id and checklist/trophy links, so every existing tick
  still resolves. Legacy safehouse-bucket pins move to the Garages
  category (that bucket was mostly garages).
- **Aliased** pins were near-duplicates of a kept pin (same name and
  compatible category within 1.5 logical units ≈ 48 m); \`PIN_ID_ALIASES\`
  migrates any stored found-tick to the surviving pin on map load.

| Legacy id | Title | Category | Logical (x, y) | Action | Nearest new pin (distance) |
| --- | --- | --- | --- | --- | --- |
${uncertainRows}
`);
console.log('Wrote src/data/gta6helpPins.ts and docs/pin-*.md');
