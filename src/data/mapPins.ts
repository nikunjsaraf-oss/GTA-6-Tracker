/*
 * ============================================================================
 * FILE: src/data/mapPins.ts — Map Pin Coordinates, Categories & Route Logic
 * ============================================================================
 * In plain English:
 *   Contains the 64 built-in Leonida map pins (calibrated to real in-game
 *   positions using CC BY 4.0 data from gtadb.org), category icons/colors,
 *   region zoom presets (Vice City, Port Gellhorn, Keys, etc.), pin clustering
 *   for clean zoomed-out views, and the shortest-path route builder.
 * ============================================================================
 */
import type { MapPin, MapPinCategory, TrackerState } from '../types';
import { optimizeRoute2Opt } from '../utils/routing';
import { fastGridCluster } from '../utils/spatialIndex';

export const MAP_WIDTH = 768;
export const MAP_HEIGHT = 1024;

export interface PinCategoryMeta {
  label: string;
  color: string;
  short: string;
  glyph: string;
  linkedChecklistId?: string;
  linkedTrophyId?: string;
  isWaink?: boolean;
}

export const PIN_CATEGORY_META: Record<MapPinCategory, PinCategoryMeta> = {
  vault: { label: 'Large Bank Vaults', color: '#f59e0b', short: 'Vaults', glyph: '🏦', linkedChecklistId: 'vaults-hit' },
  small_bank: { label: 'Small Banks', color: '#22c55e', short: 'Banks', glyph: '💵', linkedChecklistId: 'bank-jobs' },
  gang: { label: 'Gang Operations', color: '#f97316', short: 'Gang Ops', glyph: '💀', linkedChecklistId: 'gang-operations' },
  dropoff: { label: 'Fencing & Drop-Offs', color: '#eab308', short: 'Drop-Offs', glyph: '📦', linkedChecklistId: 'fenced-narcotics' },
  drone: { label: 'Top Fun Drone Vans', color: '#38bdf8', short: 'Drones', glyph: '🛸', linkedChecklistId: 'drone-time-trials' },
  shooting: { label: 'Shooting Ranges', color: '#fb7185', short: 'Ranges', glyph: '🎯', linkedChecklistId: 'shooting-range' },
  yoga: { label: 'Yoga & Meditation Spots', color: '#10b981', short: 'Yoga', glyph: '🧘', linkedChecklistId: 'meditation-spots', linkedTrophyId: 'positive-mental-attitude' },
  stunt: { label: 'Stunts & Challenges', color: '#06b6d4', short: 'Stunts', glyph: '⚡', linkedChecklistId: 'stunts' },
  garage: { label: 'Little Boxes Garages', color: '#a78bfa', short: 'Garages', glyph: '🚗', linkedTrophyId: 'little-boxes' },
  waink: { label: 'WAiNK Locations', color: '#60a5fa', short: 'WAiNK', glyph: '📸', linkedChecklistId: 'waink-locations', isWaink: true },
  flamingo: { label: 'Cocaine Flamingos', color: '#f472b6', short: 'Flamingos', glyph: '🦩', linkedChecklistId: 'cocaine-flamingos' },
  card: { label: 'Collectible Card Sets', color: '#c084fc', short: 'Cards', glyph: '🃏', linkedChecklistId: 'collectible-cards' },
  underwater: { label: 'Underwater Discoveries', color: '#0ea5e9', short: 'Underwater', glyph: '🤿', linkedChecklistId: 'underwater-discoveries' },
  collectible: { label: 'Other Collectibles', color: '#818cf8', short: 'Collectibles', glyph: '⭐', linkedChecklistId: 'magazines-books-comics' },
  encounter: { label: 'Random Encounters', color: '#94a3b8', short: 'Encounters', glyph: '❗', linkedChecklistId: 'optional-tasks' },
  secret: { label: 'Secrets & Trophy Spots', color: '#ec4899', short: 'Secrets', glyph: '✨' },
  custom: { label: 'Custom Pins', color: '#14b8a6', short: 'Custom', glyph: '📍' },
};

export interface PinCategoryGroup {
  id: string;
  label: string;
  categories: MapPinCategory[];
}

export const PIN_CATEGORY_GROUPS: PinCategoryGroup[] = [
  { id: 'robberies', label: 'Robberies & Ops', categories: ['vault', 'small_bank', 'gang', 'dropoff'] },
  { id: 'activities', label: 'Activities & Races', categories: ['drone', 'shooting', 'yoga', 'stunt'] },
  { id: 'services', label: 'Garages & Spots', categories: ['garage', 'encounter'] },
  { id: 'collections', label: 'Collectibles & Secrets', categories: ['secret', 'waink', 'flamingo', 'card', 'underwater', 'collectible'] },
  { id: 'custom', label: 'Personal Markers', categories: ['custom'] },
];

export const CUSTOM_PIN_ICONS = [
  '📍', '★', '🏦', '💰', '🚗', '💀', '🎯', '🛸',
  '📸', '🦩', '🃏', '🤿', '🔥', '🗝', '💎', '⚠',
];

export const CUSTOM_PIN_COLORS = [
  '#14b8a6', '#f59e0b', '#22c55e', '#38bdf8', '#a78bfa',
  '#ec4899', '#f97316', '#f43f5e', '#eab308', '#64748b',
];

export type MapBaseStyle = 'day' | 'night' | 'tactical';

export interface MapPreferences {
  baseStyle: MapBaseStyle;
  showGrid: boolean;
  separateOverlaps: boolean;
  markerScale: number; // 0.7..2.0
}

const MAP_PREFS_KEY = 'gta6-map-prefs-v1';

export const DEFAULT_MAP_PREFS: MapPreferences = {
  baseStyle: 'tactical',
  showGrid: true,
  separateOverlaps: true,
  markerScale: 1.0,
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
      while (colliding && step <= 24) {
        const radius = threshold * (0.68 + step * 0.22);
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
export const DEFAULT_MAP_PINS: MapPin[] = [
  { id: "pin-vlt-lombank-obn", title: "Lombank \u2014 Ocean Beach (North)", category: "vault", region: "Vice City", x: 566.7, y: 471.1, notes: "Take: $75k\u2013$135k \u00b7 Gruppe Sechs ping via Yasmani ($10k)", checklistId: "vaults-hit", subItemId: "vlt-lombank-obn", isApprox: false },
  { id: "pin-vlt-lombank-obs", title: "Lombank \u2014 Ocean Beach (South)", category: "vault", region: "Vice City", x: 562.9, y: 510.8, notes: "Take: $75k\u2013$135k \u00b7 Separate vault job", checklistId: "vaults-hit", subItemId: "vlt-lombank-obs", isApprox: false },
  { id: "pin-vlt-shorefront-ob", title: "ShoreFront \u2014 Ocean Beach", category: "vault", region: "Vice City", x: 563.6, y: 472.0, notes: "Take: ~$65k\u2013$130k \u00b7 Dye Pack Jammer recommended", checklistId: "vaults-hit", subItemId: "vlt-shorefront-ob", isApprox: false },
  { id: "pin-vlt-fleeca-ob", title: "Fleeca \u2014 Ocean Beach", category: "vault", region: "Vice City", x: 565.3, y: 510.2, notes: "Take: ~$80k\u2013$140k", checklistId: "vaults-hit", subItemId: "vlt-fleeca-ob", isApprox: false },
  { id: "pin-vlt-fleeca-teq", title: "Fleeca \u2014 Tequesta", category: "vault", region: "Vice City", x: 482.5, y: 546.0, notes: "Take: $65k\u2013$120k (lowest baseline)", checklistId: "vaults-hit", subItemId: "vlt-fleeca-teq", isApprox: false },
  { id: "pin-vlt-fleeca-vcia", title: "Fleeca \u2014 VCIA (by X Hotel)", category: "vault", region: "Vice City", x: 457.2, y: 527.6, notes: "Take: $100k\u2013$150k \u00b7 Near airport corridor", checklistId: "vaults-hit", subItemId: "vlt-fleeca-vcia", isApprox: false },
  { id: "pin-vlt-fleeca-dt", title: "Fleeca \u2014 Downtown", category: "vault", region: "Vice City", x: 488.8, y: 517.3, notes: "Take: $100k\u2013$150k", checklistId: "vaults-hit", subItemId: "vlt-fleeca-dt", isApprox: false },
  { id: "pin-vlt-lombank-dt", title: "Lombank \u2014 Downtown", category: "vault", region: "Vice City", x: 493.2, y: 521.1, notes: "Take: $135k\u2013$205k (Highest payout!)", checklistId: "vaults-hit", subItemId: "vlt-lombank-dt", isApprox: false },
  { id: "pin-bnk-sm-1", title: "Shorefront \u2014 Ocean Beach (Small)", category: "small_bank", region: "Vice City", x: 562.4, y: 499.2, notes: "Low/Med security \u00b7 $5k\u2013$15k (easiest starter bank)", checklistId: "bank-jobs", subItemId: "bnk-sm-1", isApprox: false },
  { id: "pin-bnk-sm-2", title: "Lombank \u2014 Ocean Beach (North Small)", category: "small_bank", region: "Vice City", x: 567.2, y: 470.5, notes: "High security \u00b7 $15k\u2013$45k", checklistId: "bank-jobs", subItemId: "bnk-sm-2", isApprox: true },
  { id: "pin-bnk-sm-3", title: "Shorefront \u2014 Ocean Beach (Strip)", category: "small_bank", region: "Vice City", x: 568.1, y: 496.1, notes: "Med security \u00b7 $5k\u2013$20k", checklistId: "bank-jobs", subItemId: "bnk-sm-3", isApprox: false },
  { id: "pin-bnk-sm-4", title: "Lombank \u2014 Ocean Beach (West)", category: "small_bank", region: "Vice City", x: 561.5, y: 492.0, notes: "Med/High \u00b7 $10k\u2013$30k", checklistId: "bank-jobs", subItemId: "bnk-sm-4", isApprox: true },
  { id: "pin-bnk-sm-5", title: "Fleeca \u2014 Ocean Beach (Small)", category: "small_bank", region: "Vice City", x: 564.2, y: 504.5, notes: "Med security \u00b7 $5k\u2013$20k", checklistId: "bank-jobs", subItemId: "bnk-sm-5", isApprox: true },
  { id: "pin-bnk-sm-6", title: "Fleeca \u2014 Washington Beach", category: "small_bank", region: "Vice City", x: 558.6, y: 429.7, notes: "Med security \u00b7 $5k\u2013$20k", checklistId: "bank-jobs", subItemId: "bnk-sm-6", isApprox: false },
  { id: "pin-bnk-sm-7", title: "Lombank \u2014 Bayside", category: "small_bank", region: "Vice City", x: 501.0, y: 461.7, notes: "Med security \u00b7 $5k\u2013$20k", checklistId: "bank-jobs", subItemId: "bnk-sm-7", isApprox: false },
  { id: "pin-bnk-sm-8", title: "Shorefront \u2014 Rockridge", category: "small_bank", region: "Vice City", x: 469.7, y: 486.9, notes: "Med security \u00b7 $10k\u2013$30k", checklistId: "bank-jobs", subItemId: "bnk-sm-8", isApprox: false },
  { id: "pin-bnk-sm-9", title: "Shorefront \u2014 Downtown (Small)", category: "small_bank", region: "Vice City", x: 499.5, y: 528.0, notes: "Med security \u00b7 $10k\u2013$30k", checklistId: "bank-jobs", subItemId: "bnk-sm-9", isApprox: false },
  { id: "pin-bnk-sm-10", title: "Lombank \u2014 Peacock Bay", category: "small_bank", region: "Vice City", x: 477.3, y: 557.5, notes: "Med security \u00b7 $5k\u2013$20k", checklistId: "bank-jobs", subItemId: "bnk-sm-10", isApprox: false },
  { id: "pin-bnk-sm-11", title: "Fleeca \u2014 Key Lento", category: "small_bank", region: "Leonida Keys", x: 427.8, y: 704.1, notes: "Med security \u00b7 $5k\u2013$20k \u00b7 Mariana County", checklistId: "bank-jobs", subItemId: "bnk-sm-11", isApprox: false },
  { id: "pin-bnk-sm-12", title: "Shorefront \u2014 Watson Bay", category: "small_bank", region: "Leonida Keys", x: 353.9, y: 614.5, notes: "Med security \u00b7 $10k\u2013$30k", checklistId: "bank-jobs", subItemId: "bnk-sm-12", isApprox: false },
  { id: "pin-bnk-sm-13", title: "Shorefront \u2014 Ambrosia", category: "small_bank", region: "Ambrosia", x: 425.6, y: 375.2, notes: "Med security \u00b7 $10k\u2013$30k \u00b7 Kelly County", checklistId: "bank-jobs", subItemId: "bnk-sm-13", isApprox: false },
  { id: "pin-bnk-sm-14", title: "Druthers State Bank \u2014 Belville", category: "small_bank", region: "Ambrosia", x: 468.5, y: 424.8, notes: "High security \u00b7 $15k\u2013$45k \u00b7 Leonard County", checklistId: "bank-jobs", subItemId: "bnk-sm-14", isApprox: false },
  { id: "pin-tf-1", title: "Top Fun: Hamlet", category: "drone", region: "Leonida Keys", x: 430.3, y: 620.1, notes: "Deep Roots \u00b7 Power Station S \u00b7 Power Station N ($500)", checklistId: "drone-time-trials", droneVanId: "tf-1", isApprox: true },
  { id: "pin-tf-2", title: "Top Fun: Watson Bay", category: "drone", region: "Leonida Keys", x: 356.0, y: 618.0, notes: "RC Raceway \u00b7 Watson Bay \u00b7 Marshland Animal Park", checklistId: "drone-time-trials", droneVanId: "tf-2", isApprox: true },
  { id: "pin-tf-3", title: "Top Fun: Capri", category: "drone", region: "Leonida Keys", x: 298.3, y: 488.0, notes: "Capri Train Station \u00b7 Ravella Dr \u00b7 Capri Lake", checklistId: "drone-time-trials", droneVanId: "tf-3", isApprox: true },
  { id: "pin-tf-4", title: "Top Fun: Buckskin Swamp", category: "drone", region: "Kelly County", x: 385.1, y: 490.7, notes: "Kowaachobee \u00b7 Swampy Sal's \u00b7 Camp Moonflower", checklistId: "drone-time-trials", droneVanId: "tf-4", isApprox: false },
  { id: "pin-tf-5", title: "Top Fun: Balsero", category: "drone", region: "Balsero", x: 440.0, y: 480.0, notes: "Navitrak \u00b7 Apollo Aggregates \u00b7 Tisha-Wocka", checklistId: "drone-time-trials", droneVanId: "tf-5", isApprox: true },
  { id: "pin-tf-6", title: "Top Fun: Port Gellhorn", category: "drone", region: "Port Gellhorn", x: 340.8, y: 359.6, notes: "Manifest Canyon \u00b7 Red Apple Orchard \u00b7 Port Gellhorn", checklistId: "drone-time-trials", droneVanId: "tf-6", isApprox: true },
  { id: "pin-tf-7", title: "Top Fun: Draper Island", category: "drone", region: "Port Gellhorn", x: 287.2, y: 355.1, notes: "Terminal \u00b7 Refinery East \u00b7 Refinery West", checklistId: "drone-time-trials", droneVanId: "tf-7", isApprox: false },
  { id: "pin-tf-8", title: "Top Fun: Downtown", category: "drone", region: "Vice City", x: 491.5, y: 520.0, notes: "Art Museum \u00b7 Shoreline Market \u00b7 Wildland Zoo", checklistId: "drone-time-trials", droneVanId: "tf-8", isApprox: true },
  { id: "pin-tf-9", title: "Top Fun: Dalton Island", category: "drone", region: "Vice City", x: 566.0, y: 558.0, notes: "Avarice Petroleum \u00b7 The Jamaica \u00b7 Ivory Tower", checklistId: "drone-time-trials", droneVanId: "tf-9", isApprox: true },
  { id: "pin-tf-10", title: "Top Fun: Vice Beach", category: "drone", region: "Vice City", x: 534.7, y: 439.5, notes: "Leaf Links \u00b7 Vice Regal Hotel \u00b7 St. Vitus Medical", checklistId: "drone-time-trials", droneVanId: "tf-10", isApprox: false },
  { id: "pin-tf-11", title: "Top Fun: Waning Sands", category: "drone", region: "Vice City", x: 508.0, y: 379.3, notes: "Hot Skidz \u00b7 Thundergolf \u00b7 Evergreen Mall", checklistId: "drone-time-trials", droneVanId: "tf-11", isApprox: false },
  { id: "pin-tf-12", title: "Top Fun: Ambrosia", category: "drone", region: "Ambrosia", x: 440.2, y: 389.5, notes: "O'Malley Marina \u00b7 Allied Crystal \u00b7 Waste Transfer", checklistId: "drone-time-trials", droneVanId: "tf-12", isApprox: false },
  { id: "pin-tf-13", title: "Top Fun: Millport", category: "drone", region: "Moreau", x: 487.4, y: 294.8, notes: "Millport \u00b7 Rushwood Logging \u00b7 Tallaloko Resort", checklistId: "drone-time-trials", droneVanId: "tf-13", isApprox: false },
  { id: "pin-tf-14", title: "Top Fun: Moreau", category: "drone", region: "Moreau", x: 415.0, y: 255.0, notes: "Mining Pit \u00b7 Adler Creek \u00b7 MacAlister Gold Mine", checklistId: "drone-time-trials", droneVanId: "tf-14", isApprox: true },
  { id: "pin-gar-mitchel", title: "Mitchel Auto Center", category: "garage", region: "Port Gellhorn", x: 341.9, y: 399.7, notes: "$5,000 ($4,000 discounted)", subItemId: "gar-mitchel", trophyId: "little-boxes", isApprox: false },
  { id: "pin-gar-persistence", title: "Persistence Road Garage", category: "garage", region: "Ambrosia", x: 458.5, y: 429.6, notes: "$9,500 ($7,600 discounted) \u00b7 Belville / Ambrosia", subItemId: "gar-persistence", trophyId: "little-boxes", isApprox: false },
  { id: "pin-gar-7th", title: "7th Avenue Garage", category: "garage", region: "Vice City", x: 468.1, y: 533.3, notes: "$15,000 ($12,000 discounted) \u00b7 Salton", subItemId: "gar-7th", trophyId: "little-boxes", isApprox: false },
  { id: "pin-gar-store-n-bolt", title: "Store 'n' Bolt", category: "garage", region: "Ambrosia", x: 420.7, y: 380.3, notes: "$21,000 \u00b7 After Ch 3 \"Dubious Provenance\"", subItemId: "gar-store-n-bolt", trophyId: "little-boxes", isApprox: false },
  { id: "pin-gar-wyatt", title: "Wyatt Motors", category: "garage", region: "Ambrosia", x: 427.8, y: 386.4, notes: "$27,000 ($21,600 discounted)", subItemId: "gar-wyatt", trophyId: "little-boxes", isApprox: false },
  { id: "pin-gar-vela", title: "Vela Rota Drive Garage", category: "garage", region: "Leonida Keys", x: 298.2, y: 511.5, notes: "$30,000 ($24,000 discounted) \u00b7 Capri", subItemId: "gar-vela", trophyId: "little-boxes", isApprox: false },
  { id: "pin-gar-bonita", title: "Bonita Court Garage", category: "garage", region: "Vice City", x: 559.2, y: 447.8, notes: "$42,500 ($34,000 discounted) \u00b7 Washington Beach", subItemId: "gar-bonita", trophyId: "little-boxes", isApprox: false },
  { id: "pin-gar-atlantic", title: "Atlantic Court Garage", category: "garage", region: "Vice City", x: 568.9, y: 480.1, notes: "$50,000 ($40,000 discounted) \u00b7 Ocean Beach", subItemId: "gar-atlantic", trophyId: "little-boxes", isApprox: false },
  { id: "pin-sr-griffin", title: "Griffin Shooting Range (18 Golds)", category: "shooting", region: "Balsero", x: 439.4, y: 473.0, notes: "6 mobile timed obstacle courses \u00d7 3 tiers (north Balsero)", checklistId: "shooting-range", isApprox: false },
  { id: "pin-sr-rodgers", title: "Rodgers Ranch Range (24 Golds)", category: "shooting", region: "Kelly County", x: 362.0, y: 392.0, notes: "6 themed courses \u00d7 4 tiers (NE of Port Gellhorn)", checklistId: "shooting-range", isApprox: true },
  { id: "pin-gang-kingpin", title: "Kingpin Bowling (Safe: 0300)", category: "gang", region: "Port Gellhorn", x: 306.7, y: 416.6, notes: "Let's Go Bowling! Crowex watch (SE), Gutterball shotgun (NE), Safe code 0300", checklistId: "gang-operations", subItemId: "gang-kolt", trophyId: "lets-go-bowling", isApprox: true },
  { id: "pin-gang-sound", title: "San4San \u2014 Sound4Sound Studio", category: "gang", region: "Vice City", x: 499.6, y: 452.1, notes: "Stockyard \u00b7 Safe / San4San K17 Pistol", checklistId: "gang-operations", subItemId: "gang-san4san", isApprox: false },
  { id: "pin-sec-ufo", title: "UFO Abduction Site (2:00 AM+)", category: "secret", region: "Port Gellhorn", x: 321.0, y: 376.2, notes: "Past 2:00 AM \u00b7 Flashing red car at crossroads NE of Port Gellhorn", trophyId: "the-truth-is-out-there", isApprox: true },
  { id: "pin-sec-tank", title: "Mile Zero Air Base (Rhino Tank)", category: "secret", region: "Leonida Keys", x: 294.6, y: 712.1, notes: "South perimeter Rhino Tank \u00b7 Survive instant 4\u2605 heat for Challenging Tank", trophyId: "challenging-tank", isApprox: false },
  { id: "pin-sec-vcia", title: "VCIA Boarding Bridge Jet", category: "secret", region: "Vice City", x: 437.5, y: 536.2, notes: "Take off in a passenger jet for Catch Me If You Can", trophyId: "catch-me-if-you-can", isApprox: false },
  { id: "pin-sec-ocean-view", title: "Ocean View Rooftop Bar", category: "secret", region: "Vice City", x: 572.8, y: 491.7, notes: "Order an Apple Martini for In The Beginning\u2026", trophyId: "in-the-beginning", isApprox: false },
  { id: "pin-sec-bad-luck", title: "Little Cuba Payday Loans", category: "secret", region: "Vice City", x: 471.6, y: 498.1, notes: "After Ch 3 \"Credit Check\" \u00b7 Solo Lucia \u00b7 Escape strictly ON FOOT", trophyId: "bad-luck-i-guess", isApprox: false },
  { id: "pin-sec-sunrise", title: "Sunrise Premium Autos", category: "secret", region: "Vice City", x: 461.4, y: 568.6, notes: "Smash showroom glass in a display car for Capitol Offense", trophyId: "capital-offense", isApprox: false },
  { id: "pin-sec-richardson", title: "Richardson Jewelry & Diamonds", category: "secret", region: "Vice City", x: 490.6, y: 515.1, notes: "Snap Gun back door + wipe CCTV box + dial safe + back door exit = Sneakthief", trophyId: "sneakthief", isApprox: false },
  { id: "pin-gang-kingfishers", title: "Kingfishers \u2014 Sunrise RV Park", category: "gang", region: "Leonida Keys", x: 402.8, y: 652.2, notes: "Cottonmouth Lake north shore \u00b7 Key valuable: Kingfishers Akulus Revolver", checklistId: "gang-operations", subItemId: "gang-kingfishers", isApprox: false },
  { id: "pin-gang-final-chapter", title: "Final Chapter MC \u2014 Farm Fix Meth Lab", category: "gang", region: "Ambrosia", x: 424.0, y: 378.0, notes: "Ambrosia biker operation \u00b7 Loot all key valuables", checklistId: "gang-operations", subItemId: "gang-final-chapter", isApprox: true },
  { id: "pin-gang-guardia", title: "Guardia Brothers \u2014 Casa Guardia", category: "gang", region: "Balsero", x: 445.0, y: 478.0, notes: "Balsero / Little Cuba district \u00b7 Key valuables inside", checklistId: "gang-operations", subItemId: "gang-guardia", isApprox: true },
  { id: "pin-gang-ptt", title: "PTT Youngin$ \u2014 Southside Trap House", category: "gang", region: "Vice City", x: 465.0, y: 574.0, notes: "Southside Vice City \u00b7 Base operation (excl. Ultimate Ed. bonus)", checklistId: "gang-operations", subItemId: "gang-ptt", isApprox: true },
  { id: "pin-gang-m7", title: "M7 \u2014 Hamlet Compound", category: "gang", region: "Leonida Keys", x: 432.4, y: 615.9, notes: "Hamlet area \u00b7 Clear & loot key valuables", checklistId: "gang-operations", subItemId: "gang-m7", isApprox: true },
  { id: "pin-gang-polilla", title: "La Polilla Negra \u2014 Kelly Depot", category: "gang", region: "Kelly County", x: 380.0, y: 435.0, notes: "Kelly County cartel-backed stash front", checklistId: "gang-operations", subItemId: "gang-polilla", isApprox: true },
  { id: "pin-gang-other", title: "Independent \u2014 Carter Mining Boathouse", category: "gang", region: "Kelly County", x: 390.4, y: 243.5, notes: "Representative independent operation (Other Criminals)", checklistId: "gang-operations", subItemId: "gang-other", isApprox: false },
  { id: "pin-kenton-hub", title: "Kenton Shipwreck Dive Hub", category: "secret", region: "Leonida Keys", x: 395.0, y: 695.0, notes: "Starts after Ch 1 \"Island Dreams\" · Complete 5/7 Kenton sets + 33 Underwater Discoveries", checklistId: "kenton-sets", trophyId: "this-was-no-boat-accident", isApprox: true },
  { id: "pin-playlist-hub", title: "Unique Playlists Posters (Vice City)", category: "secret", region: "Vice City", x: 495.0, y: 508.0, notes: "Scan hidden musical posters in Vice City nightlife alleys (2/2 required)", checklistId: "unique-playlists", isApprox: true },

  // ===================== YOGA & MEDITATION SPOTS (10/10 — 18 sessions) =====================
  { id: "pin-yoga-jasons-house", title: "Yoga / Meditation: Jason's House (Key Lento)", category: "yoga", region: "Leonida Keys", county: "keys", x: 428.0, y: 696.0, notes: "Ch 1 tutorial balcony/dock after \"Down to Earth\". Backup triggers east of Port Gellhorn in Ch 2. Sources: GTA Base, RadioTimes, Beebom.", checklistId: "meditation-spots", trophyId: "positive-mental-attitude", isApprox: true, confidence: "approximate", gameVersion: "1.0" },
  { id: "pin-yoga-smooth-sand", title: "Yoga / Meditation: Smooth Sand (Capri)", category: "yoga", region: "Leonida Keys", county: "keys", x: 296.0, y: 496.0, notes: "Small sandbar off west coast of Capri / Belpoint. Do as both Jason & Lucia for Focus stat + Positive Mental Attitude.", checklistId: "meditation-spots", trophyId: "positive-mental-attitude", isApprox: true, confidence: "approximate", gameVersion: "1.0" },
  { id: "pin-yoga-swamp", title: "Yoga / Meditation: Swamp (Buckskin Swamp)", category: "yoga", region: "Kelly County", county: "kelly", x: 382.0, y: 474.0, notes: "Wooden dock next to the central lookout tower in Buckskin Swamp. Both Jason & Lucia.", checklistId: "meditation-spots", trophyId: "positive-mental-attitude", isApprox: true, confidence: "approximate", gameVersion: "1.0" },
  { id: "pin-yoga-worn-stone", title: "Yoga / Meditation: Worn Stone (Camp Moonflower)", category: "yoga", region: "Kelly County", county: "kelly", x: 368.0, y: 444.0, notes: "Banks of Emerald River inside Camp Moonflower, NW of Buckskin Swamp. Both Jason & Lucia.", checklistId: "meditation-spots", trophyId: "positive-mental-attitude", isApprox: true, confidence: "approximate", gameVersion: "1.0" },
  { id: "pin-yoga-red-rocks", title: "Yoga / Meditation: Red Rocks (Manifest Canyon)", category: "yoga", region: "Port Gellhorn", county: "port-gellhorn", x: 354.0, y: 344.0, notes: "Near Lummox County border where railway tracks cross the highway. Both Jason & Lucia.", checklistId: "meditation-spots", trophyId: "positive-mental-attitude", isApprox: true, confidence: "approximate", gameVersion: "1.0" },
  { id: "pin-yoga-water-wheel", title: "Yoga / Meditation: Water Wheel (South Moreau)", category: "yoga", region: "Moreau", county: "moreau", x: 404.0, y: 286.0, notes: "By the old water wheel at Lawton Co. Paper Mill ruins in southern Moreau. Both Jason & Lucia.", checklistId: "meditation-spots", trophyId: "positive-mental-attitude", isApprox: true, confidence: "approximate", gameVersion: "1.0" },
  { id: "pin-yoga-jutting-cliff", title: "Yoga / Meditation: Jutting Cliff (Mount Kalaga)", category: "yoga", region: "Moreau", county: "moreau", x: 422.0, y: 266.0, notes: "Cliff next to lookout tower overlooking the mine north of Kalaga Reservoir. Both Jason & Lucia.", checklistId: "meditation-spots", trophyId: "positive-mental-attitude", isApprox: true, confidence: "approximate", gameVersion: "1.0" },
  { id: "pin-yoga-waterfall", title: "Yoga / Meditation: Waterfall (Frampton Islands)", category: "yoga", region: "Moreau", county: "moreau", x: 472.0, y: 250.0, notes: "Stone circle on river island overlooking waterfall NW of Tallaloko. Both Jason & Lucia.", checklistId: "meditation-spots", trophyId: "positive-mental-attitude", isApprox: true, confidence: "approximate", gameVersion: "1.0" },
  { id: "pin-yoga-seaside", title: "Yoga / Meditation: Seaside (Waning Sands)", category: "yoga", region: "Vice City", county: "vice-city", x: 526.0, y: 362.0, notes: "Rocky outcrop on the beach east of Waning Sands (north tip of Vinewood Beach). Both Jason & Lucia.", checklistId: "meditation-spots", trophyId: "positive-mental-attitude", isApprox: true, confidence: "approximate", gameVersion: "1.0" },
  { id: "pin-yoga-ascent-mountain", title: "Yoga / Meditation: Ascent Mountain (Summit — Final)", category: "yoga", region: "Moreau", county: "moreau", x: 412.0, y: 272.0, notes: "HIDDEN FINAL SPOT: Appears at Mount Kalaga summit only after finishing all 17 other sessions as Jason & Lucia.", checklistId: "meditation-spots", trophyId: "positive-mental-attitude", isApprox: true, confidence: "approximate", gameVersion: "1.0" },

  // ===================== MINI-GOLF ACTIVITIES (3/3) =====================
  { id: "pin-golf-king-gator", title: "King Gator Adventure Golf", category: "secret", region: "Vice City", county: "vice-city", x: 522.0, y: 476.0, notes: "Mini-Golf course 1/3 for Story 100% completion (source: GTA Base).", checklistId: "mini-golf", isApprox: true, confidence: "approximate" },
  { id: "pin-golf-frontier", title: "Frontier Adventure Golf", category: "secret", region: "Port Gellhorn", county: "port-gellhorn", x: 325.0, y: 396.0, notes: "Mini-Golf course 2/3 for Story 100% completion (source: GTA Base).", checklistId: "mini-golf", isApprox: true, confidence: "approximate" },
  { id: "pin-golf-dino", title: "Dino Golf Challenge", category: "secret", region: "Ambrosia", county: "ambrosia", x: 452.0, y: 394.0, notes: "Mini-Golf course 3/3 for Story 100% completion (source: GTA Base).", checklistId: "mini-golf", isApprox: true, confidence: "approximate" },

  // ===================== WAiNK LANDMARKS, SCULPTURES & CURIOSITIES (29 named spots) =====================
  { id: "pin-wk-badger-tower", title: "WAiNK Landmark: Badger R&D Tower", category: "waink", region: "Leonida Keys", county: "keys", x: 434.0, y: 710.0, notes: "Key Lento / Mariana County · Verified name (source: Mobalytics, IGN).", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-riquezas-radome", title: "WAiNK Landmark: Riquezas Keys Radome", category: "waink", region: "Leonida Keys", county: "keys", x: 256.0, y: 696.0, notes: "Riquezas Keys · Iconic dome radar landmark.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-thicc-herbie", title: "WAiNK Landmark: Thicc Herbie", category: "waink", region: "Leonida Keys", county: "keys", x: 368.0, y: 734.0, notes: "Abismo Key · WAiNK Landmark.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-bobcat-home", title: "WAiNK Landmark: Bobcat Key Experimental Home", category: "waink", region: "Leonida Keys", county: "keys", x: 304.0, y: 604.0, notes: "Bobcat Key · WAiNK Landmark.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-vc-sign", title: "WAiNK Landmark: Vice City Sign", category: "waink", region: "Vice City", county: "vice-city", x: 448.0, y: 518.0, notes: "West Vice-Dale County · Iconic highway sign.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-bonanza-giant", title: "WAiNK Landmark: Bonanza Giant", category: "waink", region: "Moreau", county: "moreau", x: 396.0, y: 234.0, notes: "Bonanza / Lummox County · Roadside giant statue.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-old-goliath", title: "WAiNK Landmark: Old Goliath", category: "waink", region: "Ambrosia", county: "ambrosia", x: 438.0, y: 374.0, notes: "Ambrosia / Kelly County · Quarry/industrial landmark.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-gellhorn-fair", title: "WAiNK Landmark: Gellhorn Fun Fair", category: "waink", region: "Port Gellhorn", county: "port-gellhorn", x: 308.0, y: 406.0, notes: "Port Gellhorn boardwalk amusement landmark.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-st-lucia-lh", title: "WAiNK Landmark: St. Lucia Lighthouse", category: "waink", region: "Vice City", county: "vice-city", x: 576.0, y: 552.0, notes: "Coastline lighthouse (source: Eurogamer).", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-belpoint-lh", title: "WAiNK Landmark: Belpoint Lighthouse", category: "waink", region: "Port Gellhorn", county: "port-gellhorn", x: 244.0, y: 492.0, notes: "Belpoint peninsula westernmost lighthouse.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-wonder-whale", title: "WAiNK Sculpture: The Wonder Whale", category: "waink", region: "Leonida Keys", county: "keys", x: 418.0, y: 702.0, notes: "Key Lento sculpture (source: GTA Base).", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-fatal-plaque", title: "WAiNK Sculpture: Fatal Incursion Plaque", category: "waink", region: "Leonida Keys", county: "keys", x: 364.0, y: 720.0, notes: "Maroon Key memorial plaque.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-grassrivers-statue", title: "WAiNK Sculpture: Grassrivers Visitor Center Statue", category: "waink", region: "Leonida Keys", county: "keys", x: 452.0, y: 646.0, notes: "Shoeless Keys / Grassrivers visitor center.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-triangler", title: "WAiNK Sculpture: Triangler Sculpture", category: "waink", region: "Vice City", county: "vice-city", x: 492.0, y: 626.0, notes: "Corsair Key sculpture.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-colossus", title: "WAiNK Sculpture: Colossus", category: "waink", region: "Vice City", county: "vice-city", x: 484.0, y: 572.0, notes: "Peacock Bay coastal sculpture.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-pixel-fountain", title: "WAiNK Sculpture: Pixel Fountain", category: "waink", region: "Vice City", county: "vice-city", x: 488.0, y: 540.0, notes: "Tequesta plaza sculpture.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-leonida-snow", title: "WAiNK Sculpture: Leonida Snow", category: "waink", region: "Vice City", county: "vice-city", x: 504.0, y: 548.0, notes: "Tequesta Retreat sculpture.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-flam-gummies", title: "WAiNK Sculpture: Flam Gummies", category: "waink", region: "Vice City", county: "vice-city", x: 528.0, y: 468.0, notes: "Rialto Islands / Vice City.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-prb-statue", title: "WAiNK Sculpture: Princess Robot Bubblegum Statue", category: "waink", region: "Vice City", county: "vice-city", x: 560.0, y: 440.0, notes: "Washington Beach sculpture.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-grand-turkey", title: "WAiNK Sculpture: Grand Turkey of Capri", category: "waink", region: "Port Gellhorn", county: "port-gellhorn", x: 306.0, y: 498.0, notes: "Capri roadside novelty sculpture.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-thrillbilly", title: "WAiNK Sculpture: Thrillbilly Mascot", category: "waink", region: "Kelly County", county: "kelly", x: 396.0, y: 382.0, notes: "Kelly County / Ambrosia mud club mascot.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-spy-vessel", title: "WAiNK Curiosity: Derelict Spy Vessel", category: "waink", region: "Leonida Keys", county: "keys", x: 274.0, y: 668.0, notes: "Abandoned offshore spy ship curiosity.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-goose-carcass", title: "WAiNK Curiosity: Goose Key Carcass", category: "waink", region: "Leonida Keys", county: "keys", x: 282.0, y: 694.0, notes: "Goose Key shoreline curiosity.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-christmas-house", title: "WAiNK Curiosity: The Christmas House", category: "waink", region: "Vice City", county: "vice-city", x: 514.0, y: 410.0, notes: "Year-round holiday house curiosity.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-halloween-house", title: "WAiNK Curiosity: The Halloween House", category: "waink", region: "Ambrosia", county: "ambrosia", x: 472.0, y: 414.0, notes: "Spooky decorated house curiosity.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-uap-pen", title: "WAiNK Curiosity: Unidentified Animal Pen (UAP)", category: "waink", region: "Kelly County", county: "kelly", x: 374.0, y: 412.0, notes: "Rural Kelly County curiosity.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-spaceship-house", title: "WAiNK Curiosity: Spaceship House", category: "waink", region: "Vice City", county: "vice-city", x: 536.0, y: 392.0, notes: "Sci-fi dome house near Waning Sands.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-no-flusher-hub", title: "WAiNK: No Flusher Tags Cluster (15 Total)", category: "waink", region: "Vice City", county: "vice-city", x: 558.0, y: 484.0, notes: "15 small ground-painted tags primarily on Vice Beach sidewalks. Approximate cluster hub.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },
  { id: "pin-wk-peewee-hub", title: "WAiNK: Peewee Billboards Hub (4 Total)", category: "waink", region: "Vice City", county: "vice-city", x: 476.0, y: 500.0, notes: "4 promotional billboards framed through the WAiNK scanner app.", checklistId: "waink-locations", isApprox: true, confidence: "approximate" },

  // ===================== UNDERWATER DISCOVERIES (3 named + regional guide) =====================
  { id: "pin-uw-leviathan", title: "Underwater: Aquatic Bones (Leviathan Skeleton)", category: "underwater", region: "Leonida Keys", county: "keys", x: 318.0, y: 632.0, notes: "WSW of Bobcat Key toward Watson Bay (~20m depth). Bring scuba gear (33 total in-game).", checklistId: "underwater-discoveries", isApprox: true, confidence: "approximate" },
  { id: "pin-uw-bobcat-carcass", title: "Underwater: Bobcat Key Carcass (Meteorite)", category: "underwater", region: "Leonida Keys", county: "keys", x: 306.0, y: 616.0, notes: "Shallow water off Bobcat Key (~5m depth). Contains a Meteorite collectible.", checklistId: "underwater-discoveries", isApprox: true, confidence: "approximate" },
  { id: "pin-uw-burg-1", title: "Underwater: Burg Facility 1 (Safe + Meteorite)", category: "underwater", region: "Leonida Keys", county: "keys", x: 268.0, y: 716.0, notes: "West of Mile Zero Air Station beneath yellow Burg platform. Safe code on station email.", checklistId: "underwater-discoveries", isApprox: true, confidence: "approximate" },

  // ===================== STUNT JUMPS (8 iconic verified spots of 130 total) =====================
  { id: "pin-st-key-lento-e", title: "Stunt Jump: Key Lento Bridge (East)", category: "stunt", region: "Leonida Keys", county: "keys", x: 444.0, y: 682.0, notes: "Connected bridge jump chain. 130 total stunt jumps in-game (source: Mobalytics, IGN).", checklistId: "stunts", isApprox: true, confidence: "approximate" },
  { id: "pin-st-key-lento-w", title: "Stunt Jump: Key Lento Bridge (West)", category: "stunt", region: "Leonida Keys", county: "keys", x: 416.0, y: 690.0, notes: "Connected bridge jump chain.", checklistId: "stunts", isApprox: true, confidence: "approximate" },
  { id: "pin-st-mile-zero-s", title: "Stunt Jump: Mile Zero Air Station (South)", category: "stunt", region: "Leonida Keys", county: "keys", x: 298.0, y: 726.0, notes: "Airfield perimeter ramp jump.", checklistId: "stunts", isApprox: true, confidence: "approximate" },
  { id: "pin-st-saltrock", title: "Stunt Jump: Saltrock Bridge", category: "stunt", region: "Leonida Keys", county: "keys", x: 468.0, y: 656.0, notes: "Bridge ramp jump along Keys highway.", checklistId: "stunts", isApprox: true, confidence: "approximate" },
  { id: "pin-st-lake-leonida-nw", title: "Stunt Jump: Lake Leonida Lock (NW)", category: "stunt", region: "Ambrosia", county: "ambrosia", x: 422.0, y: 356.0, notes: "Lock canal jump near Lake Leonida.", checklistId: "stunts", isApprox: true, confidence: "approximate" },
  { id: "pin-st-apollo-quarry", title: "Stunt Jump: Apollo Aggregates Quarry", category: "stunt", region: "Balsero", county: "balsero", x: 432.0, y: 492.0, notes: "Industrial quarry ramp jump.", checklistId: "stunts", isApprox: true, confidence: "approximate" },
  { id: "pin-st-vcia-concourse", title: "Stunt Jump: VCIA Concourse", category: "stunt", region: "Vice City", county: "vice-city", x: 444.0, y: 544.0, notes: "Airport concourse urban jump.", checklistId: "stunts", isApprox: true, confidence: "approximate" },
  { id: "pin-st-tequesta-park", title: "Stunt Jump: Tequesta Park", category: "stunt", region: "Vice City", county: "vice-city", x: 492.0, y: 552.0, notes: "Urban park stunt jump (source: IGN).", checklistId: "stunts", isApprox: true, confidence: "approximate" },

  // ===================== REGIONAL HUBS FOR EMPTY CATEGORIES (Honest approx markers) =====================
  { id: "pin-flam-vc-hub", title: "Cocaine Flamingos — Vice City Sweep Zone", category: "flamingo", region: "Vice City", county: "vice-city", x: 544.0, y: 462.0, notes: "125 total across Leonida. Look for pink flamingos with BLACK-AND-WHITE beaks (source: PowerPyx).", checklistId: "cocaine-flamingos", isApprox: true, confidence: "approximate" },
  { id: "pin-flam-keys-hub", title: "Cocaine Flamingos — Leonida Keys Sweep Zone", category: "flamingo", region: "Leonida Keys", county: "keys", x: 410.0, y: 716.0, notes: "High density around Key Lento & resort lawns (125 total statewide).", checklistId: "cocaine-flamingos", isApprox: true, confidence: "approximate" },
  { id: "pin-card-vc-hub", title: "Collectible Cards — Vice City Hub (18 Sets)", category: "card", region: "Vice City", county: "vice-city", x: 502.0, y: 500.0, notes: "18 decks (481 total cards) across comic shops, beaches & apartments for \"Don't Touch My Deck\" (source: Mobalytics, Reddit).", checklistId: "collectible-cards", isApprox: true, confidence: "approximate" },
  { id: "pin-drop-vc-hub", title: "Fencing Drop-Off — Vice City Stash Lock", category: "dropoff", region: "Vice City", county: "vice-city", x: 478.0, y: 474.0, notes: "Fence narcotics, jewelry, marked bills & boosted vehicles for Story 100%.", checklistId: "fenced-narcotics", isApprox: true, confidence: "approximate" },
  { id: "pin-drop-pg-hub", title: "Fencing Drop-Off — Port Gellhorn Dock", category: "dropoff", region: "Port Gellhorn", county: "port-gellhorn", x: 300.0, y: 432.0, notes: "Western county drop-off hub for stolen loot.", checklistId: "fenced-narcotics", isApprox: true, confidence: "approximate" },
  { id: "pin-col-vc-hub", title: "Magazines, Books & Comics — Vice City Hub", category: "collectible", region: "Vice City", county: "vice-city", x: 482.0, y: 528.0, notes: "Track magazines/books/comics collectibles (27 required for Story 100%).", checklistId: "magazines-books-comics", isApprox: true, confidence: "approximate" },
  { id: "pin-enc-pg-hub", title: "Random Encounters — Port Gellhorn Corridor", category: "encounter", region: "Port Gellhorn", county: "port-gellhorn", x: 334.0, y: 374.0, notes: "Dynamic road events & stranger encounters (15 required; 100+ total optional tasks).", checklistId: "optional-tasks", isApprox: true, confidence: "approximate" },
  { id: "pin-enc-amb-hub", title: "Random Encounters — Ambrosia Highway", category: "encounter", region: "Ambrosia", county: "ambrosia", x: 446.0, y: 368.0, notes: "Securicor armored vans & dynamic highway encounters.", checklistId: "optional-tasks", isApprox: true, confidence: "approximate" },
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