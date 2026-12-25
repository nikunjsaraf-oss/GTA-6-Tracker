/*
 * ============================================================================
 * FILE: src/data/counties.ts — Leonida County Polygons & Spatial Filtering
 * ============================================================================
 * In plain English:
 *   Defines approximate map boundary polygons for each Leonida county/region
 *   in logical map coordinates (768x1024) matching the official map layout.
 *   Used for the interactive County Filter on the map, boundary highlights,
 *   frosted out-of-county dimming, South-to-North Sweep order, and CI checks.
 * ============================================================================
 */

export interface CountyDef {
  id: string;
  name: string;
  regionLabel: string;
  orderSouthToNorth: number;
  color: string;
  /** Closed polygon ring [[x, y], ...] in 768x1024 top-down logical map coordinates. */
  polygon: [number, number][];
}

export const LEONIDA_COUNTIES: CountyDef[] = [
  {
    id: 'keys',
    name: 'Leonida Keys',
    regionLabel: 'Leonida Keys',
    orderSouthToNorth: 1,
    color: '#0ea5e9',
    polygon: [
      [220, 600],
      [350, 580],
      [410, 595],
      [460, 605],
      [505, 650],
      [475, 760],
      [250, 760],
      [215, 665],
    ],
  },
  {
    id: 'port-gellhorn',
    name: 'Port Gellhorn',
    regionLabel: 'Port Gellhorn',
    orderSouthToNorth: 2,
    color: '#f59e0b',
    polygon: [
      [230, 315],
      [360, 315],
      [365, 455],
      [330, 535],
      [245, 535],
      [225, 415],
    ],
  },
  {
    id: 'kelly',
    name: 'Kelly County',
    regionLabel: 'Kelly County',
    orderSouthToNorth: 3,
    color: '#22c55e',
    polygon: [
      [345, 360],
      [418, 360],
      [422, 515],
      [345, 520],
    ],
  },
  {
    id: 'balsero',
    name: 'Balsero',
    regionLabel: 'Balsero',
    orderSouthToNorth: 4,
    color: '#f97316',
    polygon: [
      [418, 445],
      [462, 445],
      [462, 515],
      [418, 515],
    ],
  },
  {
    id: 'vice-city',
    name: 'Vice City',
    regionLabel: 'Vice City',
    orderSouthToNorth: 5,
    color: '#ec4899',
    polygon: [
      [462, 340],
      [605, 340],
      [605, 600],
      [430, 600],
      [425, 515],
      [462, 515],
    ],
  },
  {
    id: 'ambrosia',
    name: 'Ambrosia',
    regionLabel: 'Ambrosia',
    orderSouthToNorth: 6,
    color: '#8b5cf6',
    polygon: [
      [415, 345],
      [495, 345],
      [495, 448],
      [415, 448],
    ],
  },
  {
    id: 'moreau',
    name: 'Moreau / Lummox',
    regionLabel: 'Moreau',
    orderSouthToNorth: 7,
    color: '#06b6d4',
    polygon: [
      [320, 210],
      [530, 210],
      [530, 345],
      [320, 345],
    ],
  },
];

export const COUNTY_MAP: Record<string, CountyDef> = Object.fromEntries(
  LEONIDA_COUNTIES.map((c) => [c.id, c])
);

export const COUNTY_BY_REGION: Record<string, CountyDef> = Object.fromEntries(
  LEONIDA_COUNTIES.map((c) => [c.regionLabel, c])
);

/** Ray-casting point-in-polygon check in O(v) where v is polygon vertices. */
export function isPointInPolygon(
  x: number,
  y: number,
  polygon: [number, number][]
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function getCountyBounds(county: CountyDef): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
} {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of county.polygon) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY };
}

/** Resolves a pin's county ID using explicit county, region label, or polygon ray-casting. */
export function getCountyForPin(pin: {
  x: number;
  y: number;
  county?: string;
  region?: string;
}): string | null {
  if (pin.county && COUNTY_MAP[pin.county]) return pin.county;
  if (pin.region && COUNTY_BY_REGION[pin.region]) return COUNTY_BY_REGION[pin.region].id;
  for (const c of LEONIDA_COUNTIES) {
    if (isPointInPolygon(pin.x, pin.y, c.polygon)) return c.id;
  }
  return null;
}
