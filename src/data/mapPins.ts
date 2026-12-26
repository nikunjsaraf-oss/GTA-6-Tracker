/*
 * ============================================================================
 * FILE: src/data/mapPins.ts — Map Pin Coordinates, Categories & Route Logic
 * ============================================================================
 * In plain English:
 *   Contains the verified Leonida map pins (core + gtadb.org CC BY 4.0) (calibrated to real in-game
 *   positions using CC BY 4.0 data from gtadb.org), category icons/colors,
 *   region zoom presets (Vice City, Port Gellhorn, Keys, etc.), pin clustering
 *   for clean zoomed-out views, and the shortest-path route builder.
 * ============================================================================
 */
import type { MapPin, MapPinCategory, TrackerState } from '../types';
import { optimizeRoute2Opt } from '../utils/routing';
import { fastGridCluster } from '../utils/spatialIndex';
import { VERIFIED_GTADB_PINS } from './verifiedGtadbPins';

export const MAP_WIDTH = 768;
export const MAP_HEIGHT = 1024;

export interface PinCategoryMeta {
  label: string;
  color: string;
  short: string;
  linkedChecklistId?: string;
  linkedTrophyId?: string;
  isWaink?: boolean;
}

export const PIN_CATEGORY_META: Record<MapPinCategory, PinCategoryMeta> = {
  vault: { label: 'Large Bank Vaults', color: '#f59e0b', short: 'Vaults', linkedChecklistId: 'vaults-hit' },
  small_bank: { label: 'Small Banks', color: '#22c55e', short: 'Banks', linkedChecklistId: 'bank-jobs' },
  payday: { label: 'Payday Loan Jobs', color: '#84cc16', short: 'Payday', linkedChecklistId: 'payday-loan-jobs' },
  gang: { label: 'Gang Operations', color: '#f97316', short: 'Gang Ops', linkedChecklistId: 'gang-operations' },
  dropoff: { label: 'Fencing & Drop-Offs', color: '#eab308', short: 'Drop-Offs', linkedChecklistId: 'fenced-narcotics' },
  drone: { label: 'Top Fun Drone Vans', color: '#38bdf8', short: 'Drones', linkedChecklistId: 'drone-time-trials' },
  shooting: { label: 'Shooting Ranges', color: '#fb7185', short: 'Ranges', linkedChecklistId: 'shooting-range' },
  yoga: { label: 'Yoga & Meditation', color: '#10b981', short: 'Yoga', linkedChecklistId: 'meditation-spots', linkedTrophyId: 'positive-mental-attitude' },
  stunt: { label: 'Stunt Jumps', color: '#06b6d4', short: 'Stunts', linkedChecklistId: 'stunts' },
  race: { label: 'Races & Tracks', color: '#f43f5e', short: 'Races', linkedChecklistId: 'unique-races' },
  garage: { label: 'Garages & Mod Shops', color: '#a78bfa', short: 'Garages', linkedTrophyId: 'little-boxes' },
  safehouse: { label: 'Safehouses', color: '#6366f1', short: 'Safehouses' },
  shop: { label: 'Shops & Services', color: '#64748b', short: 'Shops', linkedChecklistId: 'styles-discovered' },
  weapon: { label: 'Gun Stores & Weapons', color: '#ef4444', short: 'Weapons', linkedChecklistId: 'weapons-found' },
  landmark: { label: 'Landmarks', color: '#0284c7', short: 'Landmarks', linkedChecklistId: 'waink-locations', isWaink: true },
  waink: { label: 'WAiNK Locations', color: '#60a5fa', short: 'WAiNK', linkedChecklistId: 'waink-locations', isWaink: true },
  flamingo: { label: 'Cocaine Flamingos', color: '#f472b6', short: 'Flamingos', linkedChecklistId: 'cocaine-flamingos' },
  card: { label: 'Collectible Cards', color: '#c084fc', short: 'Cards', linkedChecklistId: 'collectible-cards' },
  meteorite: { label: 'Meteorites', color: '#7c3aed', short: 'Meteorites' },
  doubloon: { label: 'Gold Doubloons', color: '#d97706', short: 'Doubloons' },
  underwater: { label: 'Underwater', color: '#0ea5e9', short: 'Underwater', linkedChecklistId: 'underwater-discoveries' },
  street_art: { label: 'Street Art & Murals', color: '#ec4899', short: 'Street Art' },
  legendary_animal: { label: 'Legendary Animals', color: '#16a34a', short: 'Wildlife', linkedChecklistId: 'animals-studied' },
  collectible: { label: 'Books & Magazines', color: '#818cf8', short: 'Books', linkedChecklistId: 'magazines-books-comics' },
  encounter: { label: 'Encounters', color: '#94a3b8', short: 'Encounters', linkedChecklistId: 'optional-tasks' },
  secret: { label: 'Secrets & Trophies', color: '#ec4899', short: 'Secrets' },
  loot: { label: 'Yellow Loot Boxes', color: '#eab308', short: 'Loot' },
  vehicle: { label: 'Standout Vehicles', color: '#38bdf8', short: 'Vehicles', linkedChecklistId: 'vehicles-scanned' },
  hidden_package: { label: 'Hidden Packages', color: '#a3e635', short: 'Packages' },
  scoop: { label: 'Scoop Containers', color: '#fb923c', short: 'Scoop', linkedChecklistId: 'kenton-sets' },
  safe: { label: 'Safes', color: '#facc15', short: 'Safes' },
  bridge: { label: 'Under the Bridge', color: '#22d3ee', short: 'Bridges', linkedChecklistId: 'stunts' },
  clothing: { label: 'Clothing Pickups', color: '#f472b6', short: 'Clothing', linkedChecklistId: 'styles-discovered' },
  tow_atm: { label: 'Towable ATMs', color: '#4ade80', short: 'Tow ATMs', linkedChecklistId: 'fenced-narcotics' },
  hoop: { label: 'Basketball Hoops', color: '#fb923c', short: 'Hoops', linkedChecklistId: 'basketball-hoops' },
  basejump: { label: 'BASE Jumps & Parachuting', color: '#60a5fa', short: 'BASE', linkedChecklistId: 'stunts' },
  watch: { label: 'Luxury Watches', color: '#fde68a', short: 'Watches' },
  treasure: { label: 'Treasures', color: '#f59e0b', short: 'Treasure', linkedChecklistId: 'kenton-sets' },
  smash: { label: 'Smash and Grabs', color: '#f87171', short: 'Smash', linkedChecklistId: 'smash-n-grabs' },
  kittylab: { label: 'Kitty Litter Labs', color: '#c084fc', short: 'Kitty Labs', linkedChecklistId: 'gang-operations' },
  target_deck: { label: 'Bret Target Decks', color: '#fda4af', short: 'Target Decks', linkedChecklistId: 'bret-target-decks' },
  arcade: { label: 'Arcade, Pool & Mini Golf', color: '#818cf8', short: 'Arcade', linkedChecklistId: 'video-games' },
  knife_flight: { label: 'Knife Flights', color: '#94a3b8', short: 'Knife Flights', linkedChecklistId: 'stunts' },
  fishing: { label: 'Fishing Spots', color: '#2dd4bf', short: 'Fishing' },
  food: { label: 'Food & Drink', color: '#fb7185', short: 'Food' },
  atm: { label: 'ATMs', color: '#4ade80', short: 'ATMs' },
  fuel: { label: 'Gas & EV Charging', color: '#f97316', short: 'Fuel' },
  transit: { label: 'Transit & Marinas', color: '#38bdf8', short: 'Transit' },
  airport: { label: 'Airports & Helipads', color: '#60a5fa', short: 'Airports' },
  parking: { label: 'Parking Garages', color: '#94a3b8', short: 'Parking' },
  gym: { label: 'Gyms', color: '#34d399', short: 'Gyms' },
  playlist: { label: 'Unique Playlists', color: '#e879f9', short: 'Playlists', linkedChecklistId: 'unique-playlists' },
  custom: { label: 'Custom Pins', color: '#14b8a6', short: 'Custom' },
};

export interface PinCategoryGroup {
  id: string;
  label: string;
  categories: MapPinCategory[];
}

export const PIN_CATEGORY_GROUPS: PinCategoryGroup[] = [
  { id: 'places', label: 'Places', categories: ['safehouse', 'landmark', 'encounter', 'secret'] },
  { id: 'robberies', label: 'Robberies & Crime', categories: ['vault', 'small_bank', 'payday', 'gang', 'dropoff', 'smash', 'kittylab', 'tow_atm', 'safe'] },
  { id: 'collectibles', label: 'Collectibles', categories: ['waink', 'flamingo', 'card', 'meteorite', 'doubloon', 'underwater', 'street_art', 'collectible', 'hidden_package', 'loot', 'scoop', 'clothing', 'watch', 'treasure', 'target_deck', 'playlist'] },
  { id: 'activities', label: 'Activities & Races', categories: ['drone', 'shooting', 'yoga', 'gym', 'stunt', 'race', 'bridge', 'basejump', 'knife_flight', 'hoop', 'arcade', 'fishing', 'legendary_animal'] },
  { id: 'shops', label: 'Shops, Food & Services', categories: ['shop', 'food', 'weapon', 'atm'] },
  { id: 'travel', label: 'Travel & Vehicles', categories: ['vehicle', 'garage', 'fuel', 'transit', 'airport', 'parking'] },
  { id: 'custom', label: 'Personal Markers', categories: ['custom'] },
];

// Custom-pin icon choices are category keys rendered as original SVG glyphs
// (see components/map/categoryIcons.tsx); legacy emoji values on old pins are
// mapped to the nearest icon at render time.
export const CUSTOM_PIN_ICONS: MapPinCategory[] = [
  'custom', 'secret', 'vault', 'payday', 'vehicle', 'gang', 'shooting', 'drone',
  'waink', 'flamingo', 'card', 'underwater', 'smash', 'treasure', 'encounter', 'safehouse',
];

export const CUSTOM_PIN_COLORS = [
  '#14b8a6', '#f59e0b', '#22c55e', '#38bdf8', '#a78bfa',
  '#ec4899', '#f97316', '#f43f5e', '#eab308', '#64748b',
];

export type MapBaseStyle = 'day' | 'night' | 'tactical';

export type FoundMarkerMode = 'dim' | 'check' | 'hide' | 'only';
export type MarkerOrder = 'game' | 'route' | 'name';
export type CountyBorderMode = 'always' | 'hover' | 'never';
export type CityLabelMode = 'all' | 'main' | 'off';

export interface MapPreferences {
  baseStyle: MapBaseStyle;
  showGrid: boolean;
  separateOverlaps: boolean;
  markerScale: number; // 0.7..2.0
  markerOpacity: number; // 0.35..1
  clustering: boolean; // group nearby markers (default OFF, clean map)
  foundMode: FoundMarkerMode;
  markerOrder: MarkerOrder;
  detailMode: 'popup' | 'panel';
  showMarkerNames: boolean;
  countyBorders: CountyBorderMode;
  countyLabels: boolean;
  cityLabels: CityLabelMode;
  openWhereLeftOff: boolean;
}

const MAP_PREFS_KEY = 'gta6-map-prefs-v4'; // v4: map rebuild — group nearby Auto + found Dim by default

export const DEFAULT_MAP_PREFS: MapPreferences = {
  baseStyle: 'day',
  showGrid: true,
  separateOverlaps: false,
  markerScale: 1.0,
  markerOpacity: 1.0,
  clustering: true, // Group nearby: Auto (only when >=150 pins on screen)
  foundMode: 'dim',
  markerOrder: 'game',
  detailMode: 'panel',
  showMarkerNames: false,
  countyBorders: 'hover',
  countyLabels: true,
  cityLabels: 'main',
  openWhereLeftOff: true,
};

export function loadMapPrefs(): MapPreferences {
  try {
    const raw = window.localStorage.getItem(MAP_PREFS_KEY);
    if (!raw) return DEFAULT_MAP_PREFS;
    const parsed = JSON.parse(raw) as Partial<MapPreferences>;
    return {
      baseStyle:
        parsed.baseStyle === 'day' || parsed.baseStyle === 'night' || parsed.baseStyle === 'tactical'
          ? parsed.baseStyle
          : DEFAULT_MAP_PREFS.baseStyle,
      showGrid: typeof parsed.showGrid === 'boolean' ? parsed.showGrid : DEFAULT_MAP_PREFS.showGrid,
      separateOverlaps:
        typeof parsed.separateOverlaps === 'boolean'
          ? parsed.separateOverlaps
          : DEFAULT_MAP_PREFS.separateOverlaps,
      markerScale:
        typeof parsed.markerScale === 'number' && Number.isFinite(parsed.markerScale)
          ? Math.max(0.7, Math.min(2.0, parsed.markerScale))
          : DEFAULT_MAP_PREFS.markerScale,
      markerOpacity:
        typeof parsed.markerOpacity === 'number' && Number.isFinite(parsed.markerOpacity)
          ? Math.max(0.35, Math.min(1, parsed.markerOpacity))
          : DEFAULT_MAP_PREFS.markerOpacity,
      clustering:
        typeof parsed.clustering === 'boolean' ? parsed.clustering : DEFAULT_MAP_PREFS.clustering,
      foundMode:
        parsed.foundMode === 'dim' || parsed.foundMode === 'check' || parsed.foundMode === 'hide' || parsed.foundMode === 'only'
          ? parsed.foundMode : DEFAULT_MAP_PREFS.foundMode,
      markerOrder:
        parsed.markerOrder === 'game' || parsed.markerOrder === 'route' || parsed.markerOrder === 'name'
          ? parsed.markerOrder : DEFAULT_MAP_PREFS.markerOrder,
      detailMode: parsed.detailMode === 'popup' ? 'popup' : 'panel',
      showMarkerNames: typeof parsed.showMarkerNames === 'boolean' ? parsed.showMarkerNames : DEFAULT_MAP_PREFS.showMarkerNames,
      countyBorders:
        parsed.countyBorders === 'always' || parsed.countyBorders === 'hover' || parsed.countyBorders === 'never'
          ? parsed.countyBorders : DEFAULT_MAP_PREFS.countyBorders,
      countyLabels: typeof parsed.countyLabels === 'boolean' ? parsed.countyLabels : DEFAULT_MAP_PREFS.countyLabels,
      cityLabels:
        parsed.cityLabels === 'all' || parsed.cityLabels === 'main' || parsed.cityLabels === 'off'
          ? parsed.cityLabels : DEFAULT_MAP_PREFS.cityLabels,
      openWhereLeftOff: typeof parsed.openWhereLeftOff === 'boolean' ? parsed.openWhereLeftOff : DEFAULT_MAP_PREFS.openWhereLeftOff,
    };
  } catch {
    return DEFAULT_MAP_PREFS;
  }
}

export function saveMapPrefs(prefs: MapPreferences): void {
  try {
    window.localStorage.setItem(MAP_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCategoryTrackerProgress(
  cat: MapPinCategory,
  state: TrackerState
): { done: number; total: number } | null {
  const meta = PIN_CATEGORY_META[cat];
  if (meta.isWaink) {
    const done = Object.values(state.wainkCounts ?? {}).reduce((a, b) => a + b, 0);
    return { done, total: 100 };
  }
  if (meta.linkedChecklistId) {
    const entry = state.checklist[meta.linkedChecklistId];
    if (!entry) return null;
    if (cat === 'card') return { done: entry.subChecked?.length ?? entry.current, total: 18 };
    if (cat === 'flamingo') return { done: entry.current, total: 125 };
    if (cat === 'underwater') return { done: entry.current, total: 33 };
    if (cat === 'collectible') return { done: entry.current, total: 27 };
    if (cat === 'stunt') return { done: entry.current, total: 50 };
    if (cat === 'encounter') return { done: entry.current, total: 15 };
    if (cat === 'vault') return { done: entry.subChecked?.length ?? entry.current, total: 8 };
    if (cat === 'small_bank') return { done: entry.subChecked?.length ?? entry.current, total: 14 };
    if (cat === 'gang') return { done: entry.subChecked?.length ?? entry.current, total: 9 };
    if (cat === 'drone') {
      const done = Object.values(state.droneMatrix ?? {}).filter(Boolean).length;
      return { done, total: 42 };
    }
    if (cat === 'shooting') {
      const done = Object.values(state.shootingMatrix ?? {}).filter(Boolean).length;
      return { done, total: 42 };
    }
    if (cat === 'yoga') {
      return { done: entry.current, total: 18 };
    }
  }
  if (meta.linkedTrophyId) {
    const tr = state.trophies[meta.linkedTrophyId];
    if (tr && cat === 'garage') {
      return { done: tr.subChecked?.length ?? 0, total: 8 };
    }
  }
  return null;
}

/**
 * Deterministic spiral offset for overlapping pins at the current zoom level.
 * Returns a map of pinId -> [displayX, displayY] in logical map coords.
 */
export function computeOverlapOffsets(
  pins: MapPin[],
  zoomLevel: number,
  enabled: boolean
): Map<string, [number, number]> {
  const result = new Map<string, [number, number]>();
  for (const p of pins) {
    result.set(p.id, [p.x, p.y]);
  }
  if (!enabled || pins.length <= 1 || zoomLevel < 2.0) return result;

  const scale = Math.pow(2, zoomLevel);
  // Gentle separation threshold in logical map units (~22 screen px apart)
  const threshold = Math.min(18, Math.max(2.5, 22 / Math.max(1, scale)));
  const used: { id: string; x: number; y: number }[] = [];

  for (const p of pins) {
    let cx = p.x;
    let cy = p.y;
    let colliding = used.some((u) => Math.hypot(u.x - cx, u.y - cy) < threshold);
    if (colliding) {
      let angle = 0;
      let step = 1;
      // Cap displacement at ~1 threshold: larger spirals pushed coastal land
      // pins visibly into water (up to ~33 logical units at zoom 2).
      while (colliding && step <= 6) {
        const radius = threshold * (0.55 + step * 0.09);
        angle += 1.05; // golden-ish angle spread
        cx = Math.max(8, Math.min(MAP_WIDTH - 8, p.x + Math.cos(angle) * radius));
        cy = Math.max(8, Math.min(MAP_HEIGHT - 8, p.y + Math.sin(angle) * radius));
        colliding = used.some((u) => Math.hypot(u.x - cx, u.y - cy) < threshold * 0.85);
        step += 1;
      }
    }
    used.push({ id: p.id, x: cx, y: cy });
    result.set(p.id, [cx, cy]);
  }
  return result;
}

export type RouteStrategy = 'nearest' | 'region';
export const ROUTE_PX_PER_MILE = 48;

export function buildAutoRoute(
  pins: MapPin[],
  strategy: RouteStrategy,
  startPoint: { x: number; y: number } | null,
  maxStops: number | null
): { ordered: MapPin[]; totalMiles: number } {
  if (pins.length === 0) return { ordered: [], totalMiles: 0 };

  const orderGroup = (group: MapPin[], origin: { x: number; y: number }): MapPin[] => {
    const remaining = [...group];
    const out: MapPin[] = [];
    let cur = origin;
    while (remaining.length > 0) {
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < remaining.length; i++) {
        const d = Math.hypot(remaining[i].x - cur.x, remaining[i].y - cur.y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      const next = remaining.splice(bestIdx, 1)[0];
      out.push(next);
      cur = { x: next.x, y: next.y };
    }
    return out;
  };

  let ordered: MapPin[];
  const origin = startPoint ?? { x: pins[0].x, y: pins[0].y };

  if (strategy === 'region') {
    const buckets = new Map<string, MapPin[]>();
    for (const p of pins) {
      const key = p.region ?? 'Other';
      const list = buckets.get(key) ?? [];
      list.push(p);
      buckets.set(key, list);
    }
    // Order regions by distance of centroid to start point
    const regionEntries = [...buckets.entries()].map(([name, list]) => {
      const avgX = list.reduce((s, p) => s + p.x, 0) / list.length;
      const avgY = list.reduce((s, p) => s + p.y, 0) / list.length;
      return { name, list, dist: Math.hypot(avgX - origin.x, avgY - origin.y) };
    });
    regionEntries.sort((a, b) => a.dist - b.dist);
    ordered = [];
    let cur = origin;
    for (const r of regionEntries) {
      const chunk = orderGroup(r.list, cur);
      ordered.push(...chunk);
      if (chunk.length > 0) {
        const last = chunk[chunk.length - 1];
        cur = { x: last.x, y: last.y };
      }
    }
  } else {
    ordered = optimizeRoute2Opt(orderGroup(pins, origin));
  }

  if (maxStops && maxStops > 0) {
    ordered = ordered.slice(0, maxStops);
  }

  let px = 0;
  for (let i = 1; i < ordered.length; i++) {
    px += Math.hypot(ordered[i].x - ordered[i - 1].x, ordered[i].y - ordered[i - 1].y);
  }
  return { ordered, totalMiles: px / ROUTE_PX_PER_MILE };
}

// Pre-seeded interactive pins aligned to the official Visit Leonida map (1408×1948 edge-to-edge cropped).
// District-level placements carry isApprox: true; toggle "Move Pins" to fine-tune any pin's exact spot.
let allPinsCache: MapPin[] | null = null;
let pinAliasesCache: Record<string, string> = {};
/**
 * Lazily loads the generated GTA6Help pin dataset (15k pins, keeps initial
 * JS under budget). Matched pins carry legacy ids/links; unmatched legacy
 * pins are included flagged approximate. See docs/pin-coordinate-diagnosis.md.
 */
export async function loadAllMapPins(): Promise<{ pins: MapPin[]; aliases: Record<string, string> }> {
  if (!allPinsCache) {
    const mod = await import('./gta6helpPins');
    allPinsCache = mod.GTA6HELP_PINS;
    pinAliasesCache = mod.PIN_ID_ALIASES;
  }
  return { pins: allPinsCache, aliases: pinAliasesCache };
}
/** @deprecated Use loadAllMapPins. */
export async function loadCollectiblePins(): Promise<MapPin[]> {
  return (await loadAllMapPins()).pins;
}

export const DEFAULT_MAP_PINS: MapPin[] = [
  {"id":"pin-vlt-lombank-obn","title":"Lombank — Ocean Beach (North)","category":"vault","region":"Vice City","x":566.7,"y":471.1,"notes":"Take: $75k–$135k · Gruppe Sechs ping via Yasmani ($10k)","checklistId":"vaults-hit","subItemId":"vlt-lombank-obn","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-vlt-lombank-obs","title":"Lombank — Ocean Beach (South)","category":"vault","region":"Vice City","x":562.9,"y":510.8,"notes":"Take: $75k–$135k · Separate vault job","checklistId":"vaults-hit","subItemId":"vlt-lombank-obs","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-vlt-shorefront-ob","title":"ShoreFront — Ocean Beach","category":"vault","region":"Vice City","x":563.6,"y":472,"notes":"Take: ~$65k–$130k · Dye Pack Jammer recommended","checklistId":"vaults-hit","subItemId":"vlt-shorefront-ob","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-vlt-fleeca-ob","title":"Fleeca — Ocean Beach","category":"vault","region":"Vice City","x":565.3,"y":510.2,"notes":"Take: ~$80k–$140k","checklistId":"vaults-hit","subItemId":"vlt-fleeca-ob","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-vlt-fleeca-teq","title":"Fleeca — Tequesta","category":"vault","region":"Vice City","x":482.5,"y":546,"notes":"Take: $65k–$120k (lowest baseline)","checklistId":"vaults-hit","subItemId":"vlt-fleeca-teq","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-vlt-fleeca-vcia","title":"Fleeca — VCIA (by X Hotel)","category":"vault","region":"Vice City","x":458.1,"y":527.7,"notes":"Take: $100k–$150k · Near airport corridor · Verified L6314 (gtadb.org CC BY 4.0)","checklistId":"vaults-hit","subItemId":"vlt-fleeca-vcia","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-vlt-fleeca-dt","title":"Fleeca — Downtown","category":"vault","region":"Vice City","x":488.8,"y":517.3,"notes":"Take: $100k–$150k","checklistId":"vaults-hit","subItemId":"vlt-fleeca-dt","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-vlt-lombank-dt","title":"Lombank — Downtown","category":"vault","region":"Vice City","x":493.2,"y":521.1,"notes":"Take: $135k–$205k (Highest payout!)","checklistId":"vaults-hit","subItemId":"vlt-lombank-dt","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-1","title":"Fleeca — Bounty Plaza Mall (Peacock Bay)","category":"small_bank","region":"Vice City","x":472.2,"y":565,"notes":"Low/Med security · $5k–$15k (easiest starter bank) · Verified L6312 (gtadb.org CC BY 4.0)","checklistId":"bank-jobs","subItemId":"bnk-sm-1","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-2","title":"Lombank — Ocean Beach (West Small)","category":"small_bank","region":"Vice City","x":556.1,"y":501,"notes":"High security · $15k–$45k · Verified L6265 (gtadb.org CC BY 4.0)","checklistId":"bank-jobs","subItemId":"bnk-sm-2","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-3","title":"Fleeca — Huevo St (Ocean Beach)","category":"small_bank","region":"Vice City","x":568.1,"y":496.1,"notes":"Med security · $5k–$20k · Verified L5937 (gtadb.org CC BY 4.0)","checklistId":"bank-jobs","subItemId":"bnk-sm-3","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-4","title":"ShoreFront — Sixth & Harper (Ocean Beach)","category":"small_bank","region":"Vice City","x":562.6,"y":504.8,"notes":"Med/High · $10k–$30k · Verified L6258 (gtadb.org CC BY 4.0)","checklistId":"bank-jobs","subItemId":"bnk-sm-4","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-5","title":"ShoreFront — Thompson Ave & D St (Ocean Beach)","category":"small_bank","region":"Vice City","x":567.3,"y":476.1,"notes":"Med security · $5k–$20k · Verified L5081 (gtadb.org CC BY 4.0)","checklistId":"bank-jobs","subItemId":"bnk-sm-5","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-6","title":"Fleeca — Oldby Island / Washington Beach","category":"small_bank","region":"Vice City","x":559.1,"y":455.3,"notes":"Med security · $5k–$20k · Verified L1786 (gtadb.org CC BY 4.0)","checklistId":"bank-jobs","subItemId":"bnk-sm-6","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-7","title":"Lombank — Bayside","category":"small_bank","region":"Vice City","x":501,"y":461.7,"notes":"Med security · $5k–$20k","checklistId":"bank-jobs","subItemId":"bnk-sm-7","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-8","title":"Shorefront — Rockridge","category":"small_bank","region":"Vice City","x":469.7,"y":486.9,"notes":"Med security · $10k–$30k","checklistId":"bank-jobs","subItemId":"bnk-sm-8","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-9","title":"ShoreFront — Downtown (Small)","category":"small_bank","region":"Vice City","x":488,"y":519.4,"notes":"Med security · $10k–$30k · Verified L6313 (gtadb.org CC BY 4.0)","checklistId":"bank-jobs","subItemId":"bnk-sm-9","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-10","title":"Lombank — Peacock Bay (Small)","category":"small_bank","region":"Vice City","x":470.6,"y":568.2,"notes":"Med security · $5k–$20k · Verified L1644 (gtadb.org CC BY 4.0)","checklistId":"bank-jobs","subItemId":"bnk-sm-10","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-11","title":"Fleeca — Key Lento","category":"small_bank","region":"Leonida Keys","x":427.8,"y":704.1,"notes":"Med security · $5k–$20k · Mariana County","checklistId":"bank-jobs","subItemId":"bnk-sm-11","isApprox":false,"confidence":"verified","county":"keys","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-12","title":"Shorefront — Watson Bay","category":"small_bank","region":"Leonida Keys","x":353.9,"y":614.5,"notes":"Med security · $10k–$30k","checklistId":"bank-jobs","subItemId":"bnk-sm-12","isApprox":false,"confidence":"verified","county":"keys","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-13","title":"Shorefront — Ambrosia","category":"small_bank","region":"Ambrosia","x":425.6,"y":375.2,"notes":"Med security · $10k–$30k · Kelly County","checklistId":"bank-jobs","subItemId":"bnk-sm-13","isApprox":false,"confidence":"verified","county":"ambrosia","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-bnk-sm-14","title":"Druthers State Bank — Belville","category":"small_bank","region":"Ambrosia","x":468.5,"y":424.8,"notes":"High security · $15k–$45k · Leonard County","checklistId":"bank-jobs","subItemId":"bnk-sm-14","isApprox":false,"confidence":"verified","county":"ambrosia","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-1","title":"Top Fun: Hamlet","category":"drone","region":"Leonida Keys","x":430.3,"y":620.1,"notes":"Deep Roots · Power Station S · Power Station N ($500) · Verified L257 (gtadb.org CC BY 4.0)","checklistId":"drone-time-trials","droneVanId":"tf-1","isApprox":false,"confidence":"verified","county":"keys","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-2","title":"Top Fun: Watson Bay","category":"drone","region":"Leonida Keys","x":356,"y":618,"notes":"RC Raceway · Watson Bay · Marshland Animal Park","checklistId":"drone-time-trials","droneVanId":"tf-2","isApprox":true,"confidence":"approximate","county":"keys","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-3","title":"Top Fun: Capri","category":"drone","region":"Port Gellhorn","x":298.3,"y":488,"notes":"Capri Train Station · Ravella Dr · Capri Lake · Verified L672 (gtadb.org CC BY 4.0)","checklistId":"drone-time-trials","droneVanId":"tf-3","isApprox":false,"confidence":"verified","county":"port-gellhorn","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-4","title":"Top Fun: Buckskin Swamp","category":"drone","region":"Kelly County","x":385.1,"y":490.7,"notes":"Kowaachobee · Swampy Sal's · Camp Moonflower","checklistId":"drone-time-trials","droneVanId":"tf-4","isApprox":false,"confidence":"verified","county":"kelly","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-5","title":"Top Fun: Balsero","category":"drone","region":"Balsero","x":440,"y":480,"notes":"Navitrak · Apollo Aggregates · Tisha-Wocka","checklistId":"drone-time-trials","droneVanId":"tf-5","isApprox":true,"confidence":"approximate","county":"balsero","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-6","title":"Top Fun: Port Gellhorn","category":"drone","region":"Port Gellhorn","x":329.8,"y":347.3,"notes":"Manifest Canyon · Red Apple Orchard · Port Gellhorn · Verified L3815 (gtadb.org CC BY 4.0)","checklistId":"drone-time-trials","droneVanId":"tf-6","isApprox":false,"confidence":"verified","county":"port-gellhorn","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-7","title":"Top Fun: Draper Island","category":"drone","region":"Port Gellhorn","x":287.2,"y":355.1,"notes":"Terminal · Refinery East · Refinery West · Verified L536 (gtadb.org CC BY 4.0)","checklistId":"drone-time-trials","droneVanId":"tf-7","isApprox":false,"confidence":"verified","county":"port-gellhorn","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-8","title":"Top Fun: Downtown","category":"drone","region":"Vice City","x":491.5,"y":520,"notes":"Art Museum · Shoreline Market · Wildland Zoo","checklistId":"drone-time-trials","droneVanId":"tf-8","isApprox":true,"confidence":"approximate","county":"vice-city","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-9","title":"Top Fun: Dalton Island","category":"drone","region":"Vice City","x":566,"y":558,"notes":"Avarice Petroleum · The Jamaica · Ivory Tower","checklistId":"drone-time-trials","droneVanId":"tf-9","isApprox":true,"confidence":"approximate","county":"vice-city","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-10","title":"Top Fun: Vice Beach","category":"drone","region":"Vice City","x":534.7,"y":439.5,"notes":"Leaf Links · Vice Regal Hotel · St. Vitus Medical · Verified L431 (gtadb.org CC BY 4.0)","checklistId":"drone-time-trials","droneVanId":"tf-10","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-11","title":"Top Fun: Waning Sands","category":"drone","region":"Vice City","x":508,"y":379.3,"notes":"Hot Skidz · Thundergolf · Evergreen Mall · Verified L158 (gtadb.org CC BY 4.0)","checklistId":"drone-time-trials","droneVanId":"tf-11","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-12","title":"Top Fun: Ambrosia","category":"drone","region":"Ambrosia","x":440.2,"y":389.5,"notes":"O'Malley Marina · Allied Crystal · Waste Transfer","checklistId":"drone-time-trials","droneVanId":"tf-12","isApprox":false,"confidence":"verified","county":"ambrosia","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-13","title":"Top Fun: Millport","category":"drone","region":"Moreau","x":487.4,"y":294.8,"notes":"Millport · Rushwood Logging · Tallaloko Resort · Verified L1984 (gtadb.org CC BY 4.0)","checklistId":"drone-time-trials","droneVanId":"tf-13","isApprox":false,"confidence":"verified","county":"moreau","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-tf-14","title":"Top Fun: Moreau","category":"drone","region":"Moreau","x":415,"y":255,"notes":"Mining Pit · Adler Creek · MacAlister Gold Mine","checklistId":"drone-time-trials","droneVanId":"tf-14","isApprox":true,"confidence":"approximate","county":"moreau","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gar-mitchel","title":"Mitchel Auto Center","category":"garage","region":"Port Gellhorn","x":341.9,"y":399.7,"notes":"$5,000 ($4,000 discounted) · Verified L4079 (gtadb.org CC BY 4.0)","subItemId":"gar-mitchel","trophyId":"little-boxes","isApprox":false,"confidence":"verified","county":"port-gellhorn","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gar-persistence","title":"Persistence Road Garage","category":"garage","region":"Ambrosia","x":458.5,"y":429.6,"notes":"$9,500 ($7,600 discounted) · Belville / Ambrosia · Verified L5566 (gtadb.org CC BY 4.0)","subItemId":"gar-persistence","trophyId":"little-boxes","isApprox":false,"confidence":"verified","county":"ambrosia","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gar-7th","title":"7th Avenue Garage","category":"garage","region":"Vice City","x":468.1,"y":533.3,"notes":"$15,000 ($12,000 discounted) · Salton · Verified L1268 (gtadb.org CC BY 4.0)","subItemId":"gar-7th","trophyId":"little-boxes","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gar-store-n-bolt","title":"Store 'n' Bolt","category":"garage","region":"Ambrosia","x":420.7,"y":380.3,"notes":"$21,000 · After Ch 3 \"Dubious Provenance\" · Verified L5922 (gtadb.org CC BY 4.0)","subItemId":"gar-store-n-bolt","trophyId":"little-boxes","isApprox":false,"confidence":"verified","county":"ambrosia","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gar-wyatt","title":"Wyatt Motors","category":"garage","region":"Ambrosia","x":428.2,"y":386.2,"notes":"$27,000 ($21,600 discounted) · Verified L5921 (gtadb.org CC BY 4.0)","subItemId":"gar-wyatt","trophyId":"little-boxes","isApprox":false,"confidence":"verified","county":"ambrosia","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gar-vela","title":"Vela Rota Drive Garage","category":"garage","region":"Port Gellhorn","x":298.2,"y":511.5,"notes":"$30,000 ($24,000 discounted) · Capri · Verified L5923 (gtadb.org CC BY 4.0)","subItemId":"gar-vela","trophyId":"little-boxes","isApprox":false,"confidence":"verified","county":"port-gellhorn","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gar-bonita","title":"Bonita Court Garage","category":"garage","region":"Vice City","x":559.2,"y":447.8,"notes":"$42,500 ($34,000 discounted) · Washington Beach","subItemId":"gar-bonita","trophyId":"little-boxes","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gar-atlantic","title":"Atlantic Court Garage","category":"garage","region":"Vice City","x":568.9,"y":480.1,"notes":"$50,000 ($40,000 discounted) · Ocean Beach · Verified L5918 (gtadb.org CC BY 4.0)","subItemId":"gar-atlantic","trophyId":"little-boxes","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-sr-griffin","title":"Griffin Shooting Range (18 Golds)","category":"shooting","region":"Balsero","x":439.4,"y":473,"notes":"6 mobile timed obstacle courses × 3 tiers (north Balsero) · Verified L2392 (gtadb.org CC BY 4.0)","checklistId":"shooting-range","isApprox":false,"confidence":"verified","county":"balsero","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-sr-rodgers","title":"Rodgers Ranch Range (24 Golds)","category":"shooting","region":"Kelly County","x":362,"y":392,"notes":"6 themed courses × 4 tiers (NE of Port Gellhorn)","checklistId":"shooting-range","isApprox":true,"confidence":"approximate","county":"kelly","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gang-kingpin","title":"Kingpin Bowling (Safe: 0300)","category":"gang","region":"Port Gellhorn","x":312.4,"y":411.4,"notes":"Let's Go Bowling! Crowex watch (SE), Gutterball shotgun (NE), Safe code 0300 · Verified L297 (gtadb.org CC BY 4.0)","checklistId":"gang-operations","subItemId":"gang-kolt","trophyId":"lets-go-bowling","isApprox":false,"confidence":"verified","county":"port-gellhorn","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gang-sound","title":"San4San — Sound4Sound Studio","category":"gang","region":"Vice City","x":499.6,"y":452,"notes":"Stockyard · Safe / San4San K17 Pistol · Verified L2238 (gtadb.org CC BY 4.0)","checklistId":"gang-operations","subItemId":"gang-san4san","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-sec-ufo","title":"UFO Abduction Site (2:00 AM+)","category":"secret","region":"Port Gellhorn","x":321,"y":376.2,"notes":"Past 2:00 AM · Flashing red car at crossroads NE of Port Gellhorn","trophyId":"the-truth-is-out-there","isApprox":true,"confidence":"approximate","county":"port-gellhorn","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-sec-tank","title":"Mile Zero Air Base (Rhino Tank)","category":"secret","region":"Leonida Keys","x":294.9,"y":711.8,"notes":"South perimeter Rhino Tank · Survive instant 4★ heat for Challenging Tank · Verified L354 (gtadb.org CC BY 4.0)","trophyId":"challenging-tank","isApprox":false,"confidence":"verified","county":"keys","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-sec-vcia","title":"VCIA Boarding Bridge Jet","category":"secret","region":"Vice City","x":437.5,"y":536.1,"notes":"Take off in a passenger jet for Catch Me If You Can · Verified L345 (gtadb.org CC BY 4.0)","trophyId":"catch-me-if-you-can","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-sec-ocean-view","title":"Ocean View Rooftop Bar","category":"secret","region":"Vice City","x":572.8,"y":491.6,"notes":"Order an Apple Martini for In The Beginning… · Verified L36 (gtadb.org CC BY 4.0)","trophyId":"in-the-beginning","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-sec-bad-luck","title":"Little Cuba Payday Loans","category":"payday","region":"Vice City","x":471.6,"y":498.1,"notes":"After Ch 3 \"Credit Check\" · Solo Lucia · Escape strictly ON FOOT · Verified L6315 (gtadb.org CC BY 4.0)","trophyId":"bad-luck-i-guess","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-sec-sunrise","title":"Sunrise Premium Autos","category":"secret","region":"Vice City","x":461.4,"y":568.6,"notes":"Smash showroom glass in a display car for Capitol Offense · Verified L1593 (gtadb.org CC BY 4.0)","trophyId":"capital-offense","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-sec-richardson","title":"Richardson Jewelry & Diamonds","category":"secret","region":"Vice City","x":490.6,"y":515.1,"notes":"Snap Gun back door + wipe CCTV box + dial safe + back door exit = Sneakthief","trophyId":"sneakthief","isApprox":false,"confidence":"verified","county":"vice-city","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gang-kingfishers","title":"Kingfishers — Sunrise RV Park","category":"gang","region":"Leonida Keys","x":402.8,"y":652.2,"notes":"Cottonmouth Lake north shore · Key valuable: Kingfishers Akulus Revolver","checklistId":"gang-operations","subItemId":"gang-kingfishers","isApprox":false,"confidence":"verified","county":"keys","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gang-final-chapter","title":"Final Chapter MC — Farm Fix Meth Lab","category":"gang","region":"Ambrosia","x":424,"y":378,"notes":"Ambrosia biker operation · Loot all key valuables","checklistId":"gang-operations","subItemId":"gang-final-chapter","isApprox":true,"confidence":"approximate","county":"ambrosia","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gang-guardia","title":"Guardia Brothers — Casa Guardia","category":"gang","region":"Balsero","x":445,"y":478,"notes":"Balsero / Little Cuba district · Key valuables inside","checklistId":"gang-operations","subItemId":"gang-guardia","isApprox":true,"confidence":"approximate","county":"balsero","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gang-ptt","title":"PTT Youngin$ — Southside Trap House","category":"gang","region":"Vice City","x":465,"y":574,"notes":"Southside Vice City · Base operation (excl. Ultimate Ed. bonus)","checklistId":"gang-operations","subItemId":"gang-ptt","isApprox":true,"confidence":"approximate","county":"vice-city","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gang-m7","title":"M7 — Hamlet Compound","category":"gang","region":"Leonida Keys","x":432.4,"y":615.9,"notes":"Hamlet area · Clear & loot key valuables","checklistId":"gang-operations","subItemId":"gang-m7","isApprox":true,"confidence":"approximate","county":"keys","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gang-polilla","title":"La Polilla Negra — Kelly Depot","category":"gang","region":"Kelly County","x":380,"y":435,"notes":"Kelly County cartel-backed stash front","checklistId":"gang-operations","subItemId":"gang-polilla","isApprox":true,"confidence":"approximate","county":"kelly","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-gang-other","title":"Independent — Carter Mining Boathouse","category":"gang","region":"Moreau","x":390.4,"y":243.5,"notes":"Representative independent operation (Other Criminals)","checklistId":"gang-operations","subItemId":"gang-other","isApprox":false,"confidence":"verified","county":"moreau","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-kenton-hub","title":"Kenton Shipwreck Dive Hub","category":"secret","region":"Leonida Keys","x":395,"y":695,"notes":"Starts after Ch 1 \"Island Dreams\" · Complete 5/7 Kenton sets + 33 Underwater Discoveries","checklistId":"kenton-sets","trophyId":"this-was-no-boat-accident","isApprox":true,"confidence":"approximate","county":"keys","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-playlist-hub","title":"Unique Playlists Posters (Vice City)","category":"secret","region":"Vice City","x":495,"y":508,"notes":"Scan hidden musical posters in Vice City nightlife alleys (2/2 required)","checklistId":"unique-playlists","isApprox":true,"confidence":"approximate","county":"vice-city","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},

  // ===================== YOGA & MEDITATION SPOTS (10/10 — 18 sessions) =====================
  {"id":"pin-yoga-jasons-house","title":"Yoga / Meditation: Jason's House (Key Lento)","category":"yoga","region":"Leonida Keys","county":"keys","x":438.5,"y":684.8,"notes":"Ch 1 tutorial balcony/dock after \"Down to Earth\". Backup triggers east of Port Gellhorn in Ch 2. Sources: GTA Base, RadioTimes, Beebom. · Verified L266 (gtadb.org CC BY 4.0)","checklistId":"meditation-spots","trophyId":"positive-mental-attitude","isApprox":false,"confidence":"verified","gameVersion":"1.0","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"lastVerified":"2026-12-25"},
  {"id":"pin-yoga-smooth-sand","title":"Yoga / Meditation: Smooth Sand (Capri)","category":"yoga","region":"Port Gellhorn","county":"port-gellhorn","x":296,"y":496,"notes":"Small sandbar off west coast of Capri / Belpoint. Do as both Jason & Lucia for Focus stat + Positive Mental Attitude.","checklistId":"meditation-spots","trophyId":"positive-mental-attitude","isApprox":true,"confidence":"approximate","gameVersion":"1.0","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"lastVerified":"2026-12-25"},
  {"id":"pin-yoga-swamp","title":"Yoga / Meditation: Swamp (Buckskin Swamp)","category":"yoga","region":"Kelly County","county":"kelly","x":382,"y":474,"notes":"Wooden dock next to the central lookout tower in Buckskin Swamp. Both Jason & Lucia.","checklistId":"meditation-spots","trophyId":"positive-mental-attitude","isApprox":true,"confidence":"approximate","gameVersion":"1.0","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"lastVerified":"2026-12-25"},
  {"id":"pin-yoga-worn-stone","title":"Yoga / Meditation: Worn Stone (Camp Moonflower)","category":"yoga","region":"Kelly County","county":"kelly","x":368,"y":444,"notes":"Banks of Emerald River inside Camp Moonflower, NW of Buckskin Swamp. Both Jason & Lucia.","checklistId":"meditation-spots","trophyId":"positive-mental-attitude","isApprox":true,"confidence":"approximate","gameVersion":"1.0","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"lastVerified":"2026-12-25"},
  {"id":"pin-yoga-red-rocks","title":"Yoga / Meditation: Red Rocks (Manifest Canyon)","category":"yoga","region":"Port Gellhorn","county":"port-gellhorn","x":356.1,"y":351.8,"notes":"Near Lummox County border where railway tracks cross the highway. Both Jason & Lucia. · Verified L1341 (gtadb.org CC BY 4.0)","checklistId":"meditation-spots","trophyId":"positive-mental-attitude","isApprox":false,"confidence":"verified","gameVersion":"1.0","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"lastVerified":"2026-12-25"},
  {"id":"pin-yoga-water-wheel","title":"Yoga / Meditation: Water Wheel (South Moreau)","category":"yoga","region":"Moreau","county":"moreau","x":384.6,"y":281,"notes":"By the old water wheel at Lawton Co. Paper Mill ruins in southern Moreau. Both Jason & Lucia. · Verified L3640 (gtadb.org CC BY 4.0)","checklistId":"meditation-spots","trophyId":"positive-mental-attitude","isApprox":false,"confidence":"verified","gameVersion":"1.0","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"lastVerified":"2026-12-25"},
  {"id":"pin-yoga-jutting-cliff","title":"Yoga / Meditation: Jutting Cliff (Mount Kalaga)","category":"yoga","region":"Moreau","county":"moreau","x":383.6,"y":311.2,"notes":"Cliff next to lookout tower overlooking the mine north of Kalaga Reservoir. Both Jason & Lucia. · Verified L4778 (gtadb.org CC BY 4.0)","checklistId":"meditation-spots","trophyId":"positive-mental-attitude","isApprox":false,"confidence":"verified","gameVersion":"1.0","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"lastVerified":"2026-12-25"},
  {"id":"pin-yoga-waterfall","title":"Yoga / Meditation: Waterfall (Frampton Islands)","category":"yoga","region":"Moreau","county":"moreau","x":471.6,"y":249.7,"notes":"Stone circle on river island overlooking waterfall NW of Tallaloko. Both Jason & Lucia. · Verified L3424 (gtadb.org CC BY 4.0)","checklistId":"meditation-spots","trophyId":"positive-mental-attitude","isApprox":false,"confidence":"verified","gameVersion":"1.0","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"lastVerified":"2026-12-25"},
  {"id":"pin-yoga-seaside","title":"Yoga / Meditation: Seaside (Waning Sands)","category":"yoga","region":"Vice City","county":"vice-city","x":526,"y":362,"notes":"Rocky outcrop on the beach east of Waning Sands (north tip of Vinewood Beach). Both Jason & Lucia.","checklistId":"meditation-spots","trophyId":"positive-mental-attitude","isApprox":true,"confidence":"approximate","gameVersion":"1.0","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"lastVerified":"2026-12-25"},
  {"id":"pin-yoga-ascent-mountain","title":"Yoga / Meditation: Ascent Mountain (Summit — Final)","category":"yoga","region":"Moreau","county":"moreau","x":412,"y":272,"notes":"HIDDEN FINAL SPOT: Appears at Mount Kalaga summit only after finishing all 17 other sessions as Jason & Lucia.","checklistId":"meditation-spots","trophyId":"positive-mental-attitude","isApprox":true,"confidence":"approximate","gameVersion":"1.0","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"lastVerified":"2026-12-25"},

  // ===================== MINI-GOLF ACTIVITIES (3/3) =====================
  {"id":"pin-golf-king-gator","title":"King Gator Adventure Golf","category":"secret","region":"Kelly County","county":"kelly","x":390.8,"y":489.9,"notes":"Mini-Golf course 1/3 for Story 100% completion (source: GTA Base). · Verified L3785 (gtadb.org CC BY 4.0)","checklistId":"mini-golf","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-golf-frontier","title":"Frontier Adventure Golf","category":"secret","region":"Vice City","county":"vice-city","x":503.3,"y":395.2,"notes":"Mini-Golf course 2/3 for Story 100% completion (source: GTA Base). · Verified L823 (gtadb.org CC BY 4.0)","checklistId":"mini-golf","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-golf-dino","title":"Dino Golf Challenge","category":"secret","region":"Kelly County","county":"kelly","x":371.4,"y":392.1,"notes":"Mini-Golf course 3/3 for Story 100% completion (source: GTA Base). · Verified L5455 (gtadb.org CC BY 4.0)","checklistId":"mini-golf","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},

  // ===================== WAiNK LANDMARKS, SCULPTURES & CURIOSITIES (29 named spots) =====================
  {"id":"pin-wk-badger-tower","title":"WAiNK Landmark: Badger R&D Tower","category":"waink","region":"Leonida Keys","county":"keys","x":429.3,"y":700.5,"notes":"Key Lento / Mariana County · Verified name (source: Mobalytics, IGN). · Verified L330 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-riquezas-radome","title":"WAiNK Landmark: Riquezas Keys Radome","category":"waink","region":"Leonida Keys","county":"keys","x":259.4,"y":724.6,"notes":"Riquezas Keys · Iconic dome radar landmark. · Verified L4000 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-thicc-herbie","title":"WAiNK Landmark: Thicc Herbie","category":"waink","region":"Leonida Keys","county":"keys","x":373.7,"y":724.8,"notes":"Abismo Key · WAiNK Landmark. · Verified L274 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-bobcat-home","title":"WAiNK Landmark: Bobcat Key Experimental Home","category":"waink","region":"Leonida Keys","county":"keys","x":307.5,"y":586.8,"notes":"Bobcat Key · WAiNK Landmark. · Verified L430 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-vc-sign","title":"WAiNK Landmark: Vice City Sign","category":"waink","region":"Kelly County","county":"kelly","x":394.3,"y":526.3,"notes":"West Vice-Dale County · Iconic highway sign. · Verified L456 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-bonanza-giant","title":"WAiNK Landmark: Bonanza Giant","category":"waink","region":"Moreau","county":"moreau","x":383.1,"y":257.4,"notes":"Bonanza / Lummox County · Roadside giant statue. · Verified L7006 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-old-goliath","title":"WAiNK Landmark: Old Goliath","category":"waink","region":"Ambrosia","county":"ambrosia","x":438,"y":374,"notes":"Ambrosia / Kelly County · Quarry/industrial landmark.","checklistId":"waink-locations","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-gellhorn-fair","title":"WAiNK Landmark: Gellhorn Fun Fair","category":"waink","region":"Port Gellhorn","county":"port-gellhorn","x":307.7,"y":411.7,"notes":"Port Gellhorn boardwalk amusement landmark. · Verified L7214 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-st-lucia-lh","title":"WAiNK Landmark: St. Lucia Lighthouse","category":"waink","region":"Moreau","county":"moreau","x":532.8,"y":314.1,"notes":"Coastline lighthouse (source: Eurogamer). · Verified L3422 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-belpoint-lh","title":"WAiNK Landmark: Belpoint Lighthouse","category":"waink","region":"Port Gellhorn","county":"port-gellhorn","x":262.7,"y":527.6,"notes":"Belpoint peninsula westernmost lighthouse. · Verified L1067 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-wonder-whale","title":"WAiNK Sculpture: The Wonder Whale","category":"waink","region":"Leonida Keys","county":"keys","x":420.2,"y":712.9,"notes":"Key Lento sculpture (source: GTA Base). · Verified L1039 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-fatal-plaque","title":"WAiNK Sculpture: Fatal Incursion Plaque","category":"waink","region":"Leonida Keys","county":"keys","x":405.9,"y":726,"notes":"Maroon Key memorial plaque. · Verified L3757 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-grassrivers-statue","title":"WAiNK Sculpture: Grassrivers Visitor Center Statue","category":"waink","region":"Leonida Keys","county":"keys","x":427.4,"y":659.6,"notes":"Shoeless Keys / Grassrivers visitor center. · Verified L3117 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-triangler","title":"WAiNK Sculpture: Triangler Sculpture","category":"waink","region":"Vice City","county":"vice-city","x":492,"y":626,"notes":"Corsair Key sculpture.","checklistId":"waink-locations","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-colossus","title":"WAiNK Sculpture: Colossus","category":"waink","region":"Vice City","county":"vice-city","x":484,"y":572,"notes":"Peacock Bay coastal sculpture.","checklistId":"waink-locations","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-pixel-fountain","title":"WAiNK Sculpture: Pixel Fountain","category":"waink","region":"Vice City","county":"vice-city","x":488.4,"y":539.2,"notes":"Tequesta plaza sculpture. · Verified L5134 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-leonida-snow","title":"WAiNK Sculpture: Leonida Snow","category":"waink","region":"Vice City","county":"vice-city","x":504,"y":548,"notes":"Tequesta Retreat sculpture.","checklistId":"waink-locations","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-flam-gummies","title":"WAiNK Sculpture: Flam Gummies","category":"waink","region":"Vice City","county":"vice-city","x":509.4,"y":490.8,"notes":"Rialto Islands / Vice City. · Verified L2944 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-prb-statue","title":"WAiNK Sculpture: Princess Robot Bubblegum Statue","category":"waink","region":"Vice City","county":"vice-city","x":560,"y":440,"notes":"Washington Beach sculpture.","checklistId":"waink-locations","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-grand-turkey","title":"WAiNK Sculpture: Grand Turkey of Capri","category":"waink","region":"Port Gellhorn","county":"port-gellhorn","x":304.8,"y":499.6,"notes":"Capri roadside novelty sculpture. · Verified L5736 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-thrillbilly","title":"WAiNK Sculpture: Thrillbilly Mascot","category":"waink","region":"Kelly County","county":"kelly","x":386.8,"y":363.4,"notes":"Kelly County / Ambrosia mud club mascot. · Verified L512 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-spy-vessel","title":"WAiNK Curiosity: Derelict Spy Vessel","category":"waink","region":"Leonida Keys","county":"keys","x":274,"y":668,"notes":"Abandoned offshore spy ship curiosity.","checklistId":"waink-locations","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-goose-carcass","title":"WAiNK Curiosity: Goose Key Carcass","category":"waink","region":"Leonida Keys","county":"keys","x":282,"y":694,"notes":"Goose Key shoreline curiosity.","checklistId":"waink-locations","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-christmas-house","title":"WAiNK Curiosity: The Christmas House","category":"waink","region":"Leonida Keys","county":"keys","x":424.9,"y":704.1,"notes":"Year-round holiday house curiosity. · Verified L871 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-halloween-house","title":"WAiNK Curiosity: The Halloween House","category":"waink","region":"Port Gellhorn","county":"port-gellhorn","x":304.4,"y":510.6,"notes":"Spooky decorated house curiosity. · Verified L3844 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-uap-pen","title":"WAiNK Curiosity: Unidentified Animal Pen (UAP)","category":"waink","region":"Kelly County","county":"kelly","x":374,"y":412,"notes":"Rural Kelly County curiosity.","checklistId":"waink-locations","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-spaceship-house","title":"WAiNK Curiosity: Spaceship House","category":"waink","region":"Kelly County","county":"kelly","x":412,"y":384.8,"notes":"Sci-fi dome house near Waning Sands. · Verified L4205 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-no-flusher-hub","title":"WAiNK: No Flusher Homestead (15 Tags Statewide)","category":"waink","region":"Leonida Keys","county":"keys","x":361.4,"y":644.7,"notes":"15 small ground-painted tags primarily on Vice Beach sidewalks. Approximate cluster hub. · Verified L7139 (gtadb.org CC BY 4.0)","checklistId":"waink-locations","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-wk-peewee-hub","title":"WAiNK: Peewee Billboards Hub (4 Total)","category":"waink","region":"Vice City","county":"vice-city","x":476,"y":500,"notes":"4 promotional billboards framed through the WAiNK scanner app.","checklistId":"waink-locations","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},

  // ===================== UNDERWATER DISCOVERIES (3 named + regional guide) =====================
  {"id":"pin-uw-leviathan","title":"Underwater: Aquatic Bones (Leviathan Skeleton)","category":"underwater","region":"Leonida Keys","county":"keys","x":318,"y":632,"notes":"WSW of Bobcat Key toward Watson Bay (~20m depth). Bring scuba gear (33 total in-game).","checklistId":"underwater-discoveries","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-uw-bobcat-carcass","title":"Underwater: Bobcat Key Carcass (Meteorite)","category":"underwater","region":"Leonida Keys","county":"keys","x":306,"y":616,"notes":"Shallow water off Bobcat Key (~5m depth). Contains a Meteorite collectible.","checklistId":"underwater-discoveries","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-uw-burg-1","title":"Underwater: Burg Facility 1 (Safe + Meteorite)","category":"underwater","region":"Leonida Keys","county":"keys","x":268,"y":716,"notes":"West of Mile Zero Air Station beneath yellow Burg platform. Safe code on station email.","checklistId":"underwater-discoveries","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},

  // ===================== STUNT JUMPS (8 iconic verified spots of 130 total) =====================
  {"id":"pin-st-key-lento-e","title":"Stunt Jump: Key Lento Bridge (East)","category":"stunt","region":"Leonida Keys","county":"keys","x":444,"y":682,"notes":"Connected bridge jump chain. 130 total stunt jumps in-game (source: Mobalytics, IGN).","checklistId":"stunts","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-st-key-lento-w","title":"Stunt Jump: Key Lento Bridge (West)","category":"stunt","region":"Leonida Keys","county":"keys","x":416,"y":690,"notes":"Connected bridge jump chain.","checklistId":"stunts","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-st-mile-zero-s","title":"Stunt Jump: Mile Zero Air Station (South)","category":"stunt","region":"Leonida Keys","county":"keys","x":298,"y":726,"notes":"Airfield perimeter ramp jump.","checklistId":"stunts","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-st-saltrock","title":"Stunt Jump: Saltrock Bridge","category":"stunt","region":"Leonida Keys","county":"keys","x":468,"y":656,"notes":"Bridge ramp jump along Keys highway.","checklistId":"stunts","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-st-lake-leonida-nw","title":"Stunt Jump: Lake Leonida Lock (NW)","category":"stunt","region":"Ambrosia","county":"ambrosia","x":422,"y":356,"notes":"Lock canal jump near Lake Leonida.","checklistId":"stunts","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-st-apollo-quarry","title":"Stunt Jump: Apollo Aggregates Quarry","category":"stunt","region":"Leonida Keys","county":"keys","x":454.6,"y":601.9,"notes":"Industrial quarry ramp jump. · Verified L2453 (gtadb.org CC BY 4.0)","checklistId":"stunts","isApprox":false,"confidence":"verified","sourceUrls":["https://map.gtadb.org/","https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json","https://www.powerpyx.com/gta-6-100-completion-checklist-guide/"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-st-vcia-concourse","title":"Stunt Jump: VCIA Concourse","category":"stunt","region":"Vice City","county":"vice-city","x":444,"y":544,"notes":"Airport concourse urban jump.","checklistId":"stunts","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-st-tequesta-park","title":"Stunt Jump: Tequesta Park","category":"stunt","region":"Vice City","county":"vice-city","x":492,"y":552,"notes":"Urban park stunt jump (source: IGN).","checklistId":"stunts","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},

  // ===================== REGIONAL HUBS FOR EMPTY CATEGORIES (Honest approx markers) =====================
  {"id":"pin-drop-vc-hub","title":"Fencing Drop-Off — Vice City Stash Lock","category":"dropoff","region":"Vice City","county":"vice-city","x":478,"y":474,"notes":"Fence narcotics, jewelry, marked bills & boosted vehicles for Story 100%.","checklistId":"fenced-narcotics","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-drop-pg-hub","title":"Fencing Drop-Off — Port Gellhorn Dock","category":"dropoff","region":"Port Gellhorn","county":"port-gellhorn","x":300,"y":432,"notes":"Western county drop-off hub for stolen loot.","checklistId":"fenced-narcotics","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-enc-pg-hub","title":"Random Encounters — Port Gellhorn Corridor","category":"encounter","region":"Port Gellhorn","county":"port-gellhorn","x":334,"y":374,"notes":"Dynamic road events & stranger encounters (15 required; 100+ total optional tasks).","checklistId":"optional-tasks","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  {"id":"pin-enc-amb-hub","title":"Random Encounters — Ambrosia Highway","category":"encounter","region":"Ambrosia","county":"ambrosia","x":446,"y":368,"notes":"Securicor armored vans & dynamic highway encounters.","checklistId":"optional-tasks","isApprox":true,"confidence":"approximate","sourceUrls":["https://www.powerpyx.com/gta-6-100-completion-checklist-guide/","https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist","https://gta.fandom.com/wiki/Grand_Theft_Auto_VI"],"gameVersion":"1.0","lastVerified":"2026-12-25"},
  ...VERIFIED_GTADB_PINS,
];

export interface MapRegionPreset {
  id: string;
  label: string;
  // [x, y] in top-down image coords, plus target zoom level
  center?: [number, number];
  zoom?: number;
}

export const MAP_REGION_PRESETS: MapRegionPreset[] = [
  { id: 'all', label: 'All' },
  { id: 'vice-city', label: 'Vice City', center: [485, 515], zoom: 3 },
  { id: 'vice-beach', label: 'Vice Beach', center: [565, 500], zoom: 4 },
  { id: 'port-gellhorn', label: 'Port Gellhorn', center: [315, 400], zoom: 3 },
  { id: 'ambrosia', label: 'Ambrosia', center: [440, 385], zoom: 3 },
  { id: 'moreau', label: 'Moreau', center: [435, 290], zoom: 2 },
  { id: 'keys', label: 'Keys', center: [405, 665], zoom: 2 },
];

export const VAULT_ROUTE_PIN_IDS = [
  'pin-vlt-fleeca-vcia',
  'pin-vlt-fleeca-teq',
  'pin-vlt-lombank-dt',
  'pin-vlt-fleeca-dt',
  'pin-vlt-lombank-obn',
  'pin-vlt-shorefront-ob',
  'pin-vlt-lombank-obs',
  'pin-vlt-fleeca-ob',
];

export const DRONE_ROUTE_PIN_IDS = [
  'pin-tf-3',
  'pin-tf-1',
  'pin-tf-2',
  'pin-tf-4',
  'pin-tf-6',
  'pin-tf-7',
  'pin-tf-14',
  'pin-tf-13',
  'pin-tf-12',
  'pin-tf-11',
  'pin-tf-5',
  'pin-tf-8',
  'pin-tf-9',
  'pin-tf-10',
];

export function findPinForTrophy(trophyId: string): MapPin | undefined {
  return DEFAULT_MAP_PINS.find((p) => p.trophyId === trophyId);
}

export function findPinForChecklist(checklistId: string): MapPin | undefined {
  return DEFAULT_MAP_PINS.find((p) => p.checklistId === checklistId);
}

export function toGtadbWorldCoords(x: number, y: number): { wx: number; wy: number; grid: string } {
  const wx = Math.round(x * 32 - 16384);
  const wy = Math.round(16384 - y * 32);
  const col = Math.max(1, Math.min(6, Math.floor((x - 212) / ((582 - 212) / 6)) + 1));
  const rowIdx = Math.max(0, Math.min(7, Math.floor((y - 216) / ((743 - 216) / 8))));
  const rowChar = 'ABCDEFGH'[rowIdx] ?? 'A';
  return { wx, wy, grid: `${rowChar}${col}` };
}

export interface PinCluster {
  id: string;
  x: number;
  y: number;
  pins: MapPin[];
}

/**
 * O(n) spatial hash-grid clustering at overview zooms (z < 3).
 * Replaces O(n^2) pairwise scan — 10,000 pins cluster in <5 ms.
 */
export function clusterPins(
  pins: MapPin[],
  zoomLevel: number,
  enabled: boolean
): { singles: MapPin[]; clusters: PinCluster[] } {
  return fastGridCluster(pins, zoomLevel, enabled);
}