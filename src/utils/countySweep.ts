import { getCountyForPin, LEONIDA_COUNTIES } from '../data/counties';
import { PIN_CATEGORY_META } from '../data/mapPins';
import { CHECKLIST_MAP } from '../data/checklist';
import { TROPHY_MAP } from '../data/trophies';
import type { MapPin, TrackerState } from '../types';

/** Shared found-state: identical rule to Map (hiddenPinIds is the found set
 * for unlinked pins; linked pins derive from checklist/trophy/drone state).
 * Sweep writes through the same toggles, so no duplicate state exists. */
export function isPinFound(pin: MapPin, state: TrackerState, hidden?: Set<string>): boolean {
  const hiddenSet = hidden ?? new Set(state.hiddenPinIds);
  if (hiddenSet.has(pin.id)) return true;
  if (pin.droneVanId) {
    return ([1, 2, 3] as const).every((r) => state.droneMatrix[`${pin.droneVanId}-${r}`]);
  }
  if (pin.checklistId && pin.subItemId) {
    return Boolean(state.checklist[pin.checklistId]?.subChecked?.includes(pin.subItemId));
  }
  if (pin.trophyId && pin.subItemId) {
    return Boolean(state.trophies[pin.trophyId]?.subChecked?.includes(pin.subItemId));
  }
  if (pin.trophyId && !pin.subItemId) return Boolean(state.trophies[pin.trophyId]?.unlocked);
  return false;
}

/** Everything except main missions. */
export function isSweepPin(pin: MapPin): boolean {
  if (pin.checklistId === 'main-story') return false;
  const linked = PIN_CATEGORY_META[pin.category]?.linkedChecklistId;
  if (linked === 'main-story') return false;
  return true;
}

export function isMissablePin(pin: MapPin): boolean {
  const checklistId = pin.checklistId ?? PIN_CATEGORY_META[pin.category]?.linkedChecklistId;
  const risk = checklistId ? CHECKLIST_MAP[checklistId]?.missableRisk : undefined;
  if (risk && risk !== 'safe_post_game') return true;
  const trophyRisk = pin.trophyId ? TROPHY_MAP[pin.trophyId]?.missableRisk : undefined;
  return Boolean(trophyRisk && trophyRisk !== 'safe_post_game');
}

/** South→north serpentine route order within a county: logical y grows
 * southward, so sweep from high y to low y in horizontal bands, alternating
 * x direction per band to avoid zig-zagging across the county. Missables first. */
export function routeOrder(pins: MapPin[]): MapPin[] {
  const band = 28;
  return [...pins].sort((a, b) => {
    const miss = Number(isMissablePin(b)) - Number(isMissablePin(a));
    if (miss) return miss;
    const bandA = Math.floor(a.y / band);
    const bandB = Math.floor(b.y / band);
    if (bandA !== bandB) return bandB - bandA; // south bands first
    const dir = bandA % 2 === 0 ? 1 : -1;
    return (a.x - b.x) * dir || b.y - a.y;
  });
}

export interface CountySweepGroup {
  id: string;
  name: string;
  color: string;
  pins: MapPin[];
  found: number;
  total: number;
  remaining: number;
  percent: number;
}

export function groupPinsByCounty(pins: MapPin[], state: TrackerState): CountySweepGroup[] {
  const hidden = new Set(state.hiddenPinIds);
  const byCounty = new Map<string, MapPin[]>();
  for (const pin of pins) {
    if (!isSweepPin(pin)) continue;
    const countyId = getCountyForPin(pin) ?? 'other';
    const list = byCounty.get(countyId) ?? [];
    list.push(pin);
    byCounty.set(countyId, list);
  }
  const defs = [
    ...[...LEONIDA_COUNTIES].sort((a, b) => a.orderSouthToNorth - b.orderSouthToNorth)
      .map((c) => ({ id: c.id, name: c.name, color: c.color })),
    { id: 'other', name: 'Statewide / Other', color: '#94a3b8' },
  ];
  return defs
    .filter((d) => (byCounty.get(d.id)?.length ?? 0) > 0)
    .map((d) => {
      const list = routeOrder(byCounty.get(d.id) ?? []);
      const found = list.filter((p) => isPinFound(p, state, hidden)).length;
      return {
        ...d,
        pins: list,
        found,
        total: list.length,
        remaining: list.length - found,
        percent: list.length ? Math.round((found / list.length) * 1000) / 10 : 100,
      };
    });
}

/** First county (south→north) with anything remaining. */
export function currentCounty(groups: CountySweepGroup[]): CountySweepGroup | null {
  return groups.find((g) => g.remaining > 0) ?? groups[0] ?? null;
}

/** Nearest remaining pin in the county to `from` (last completed / resume
 * point), else the first remaining in route order. Missables win ties. */
export function nextStop(
  group: CountySweepGroup,
  state: TrackerState,
  from?: { x: number; y: number } | null,
): MapPin | null {
  const hidden = new Set(state.hiddenPinIds);
  const remaining = group.pins.filter((p) => !isPinFound(p, state, hidden));
  if (!remaining.length) return null;
  const missables = remaining.filter(isMissablePin);
  const pool = missables.length ? missables : remaining;
  if (!from) return pool[0];
  return [...pool].sort(
    (a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y),
  )[0];
}
