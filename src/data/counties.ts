/*
 * ============================================================================
 * FILE: src/data/counties.ts — Leonida County Polygons & Spatial Filtering
 * ============================================================================
 * Boundary polygons in logical 768x1024 map coordinates aligned to verified
 * gtadb.org CC BY 4.0 district extents (Mariana/Keys, Port Gellhorn, Kelly,
 * Balsero, Vice-Dale/Vice City, Leonard/Ambrosia, Lummox/Moreau).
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
      [200, 560],
      [345, 540],
      [425, 540],
      [515, 605],
      [515, 780],
      [200, 780],
    ],
  },
  {
    id: 'port-gellhorn',
    name: 'Port Gellhorn',
    regionLabel: 'Port Gellhorn',
    orderSouthToNorth: 2,
    color: '#f59e0b',
    polygon: [
      [200, 315],
      [362, 315],
      [362, 465],
      [345, 550],
      [200, 555],
    ],
  },
  {
    id: 'kelly',
    name: 'Kelly County',
    regionLabel: 'Kelly County',
    orderSouthToNorth: 3,
    color: '#22c55e',
    polygon: [
      [340, 345],
      [422, 345],
      [422, 555],
      [340, 555],
    ],
  },
  {
    id: 'balsero',
    name: 'Balsero',
    regionLabel: 'Balsero',
    orderSouthToNorth: 4,
    color: '#f97316',
    polygon: [
      [415, 445],
      [475, 445],
      [475, 515],
      [415, 515],
    ],
  },
  {
    id: 'vice-city',
    name: 'Vice City',
    regionLabel: 'Vice City',
    orderSouthToNorth: 5,
    color: '#ec4899',
    polygon: [
      [455, 338],
      [620, 338],
      [620, 638],
      [422, 638],
      [422, 515],
      [455, 515],
    ],
  },
  {
    id: 'ambrosia',
    name: 'Ambrosia',
    regionLabel: 'Ambrosia',
    orderSouthToNorth: 6,
    color: '#8b5cf6',
    polygon: [
      [405, 340],
      [505, 340],
      [505, 450],
      [405, 450],
    ],
  },
  {
    id: 'moreau',
    name: 'Moreau / Lummox',
    regionLabel: 'Moreau',
    orderSouthToNorth: 7,
    color: '#06b6d4',
    polygon: [
      [250, 205],
      [555, 205],
      [555, 345],
      [250, 345],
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

/**
 * Resolves a pin's county ID. The stored county is authoritative: the
 * import assigns it from explicit source area text (Mariana towns,
 * Ambrosia/Leonard, Balsero) because these polygons are coarse and
 * overlapping — polygon-first resolution contradicted the source area
 * for ~800 pins (2026-12-26 pin audit). Polygons are only a fallback
 * for pins with no stored county (e.g. custom pins).
 */
export function getCountyForPin(pin: {
  x: number;
  y: number;
  county?: string;
  region?: string;
}): string | null {
  if (pin.county && COUNTY_MAP[pin.county]) return pin.county;
  if (pin.region && COUNTY_BY_REGION[pin.region]) return COUNTY_BY_REGION[pin.region].id;
  let best: CountyDef | null = null;
  let bestArea = Infinity;
  for (const c of LEONIDA_COUNTIES) {
    if (!isPointInPolygon(pin.x, pin.y, c.polygon)) continue;
    const b = getCountyBounds(c);
    const area = (b.maxX - b.minX) * (b.maxY - b.minY);
    if (area < bestArea) {
      bestArea = area;
      best = c;
    }
  }
  return best?.id ?? null;
}
