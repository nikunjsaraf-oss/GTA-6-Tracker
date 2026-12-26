/*
 * ============================================================================
 * FILE: src/utils/mapPipeline.ts — Shared Tile Bounds, Presets & Clustering
 * ============================================================================
 * Single source of truth shared by MapView, cluster.worker.ts, tilePrefetch,
 * and automated regression tests so worker and fallback behavior stay identical.
 * ============================================================================
 */
import type { MapPinCategory } from '../types';
import { type BoundingBox, buildQuadtree, type Quadtree } from './spatialIndex';

export const MAP_TILE_BOUNDS: Record<
  number,
  { minX: number; maxX: number; minY: number; maxY: number }
> = {
  0: { minX: 0, maxX: 2, minY: 0, maxY: 3 },
  1: { minX: 1, maxX: 5, minY: 1, maxY: 6 },
  2: { minX: 2, maxX: 10, minY: 2, maxY: 12 },
  3: { minX: 4, maxX: 20, minY: 4, maxY: 25 },
  4: { minX: 8, maxX: 41, minY: 8, maxY: 51 },
  5: { minX: 17, maxX: 83, minY: 17, maxY: 103 },
};

// WebP-ready extension switch: defaults to 'jpg' matching git-tracked gtadb.org tiles.
export const MAP_TILE_EXT: 'jpg' | 'webp' = 'jpg';

export function buildGtadbTileUrl(
  baseUrl: string,
  z: number,
  fileRow: number,
  fileCol: number,
  ext: 'jpg' | 'webp' = MAP_TILE_EXT
): string {
  return `${baseUrl}map/gtadb/${z}/${z},${fileRow},${fileCol}.${ext}`;
}

export interface MapLayerPreset {
  id: string;
  label: string;
  categories: MapPinCategory[] | 'all';
  hideCompleted?: boolean;
}

export const MAP_LAYER_PRESETS: MapLayerPreset[] = [
  { id: 'all', label: 'All', categories: 'all' },
  {
    id: 'core',
    label: '100% Core',
    categories: ['vault', 'small_bank', 'payday', 'gang', 'drone', 'shooting', 'yoga', 'stunt', 'garage', 'secret'],
  },
  {
    id: 'robberies',
    label: 'Robberies',
    categories: ['vault', 'small_bank', 'payday', 'gang', 'dropoff'],
  },
  {
    id: 'collectibles',
    label: 'Collectibles',
    categories: ['landmark', 'waink', 'secret', 'flamingo', 'card', 'meteorite', 'doubloon', 'underwater', 'street_art', 'legendary_animal', 'collectible', 'hidden_package', 'loot', 'scoop', 'watch', 'treasure', 'target_deck', 'clothing'],
  },
  {
    id: 'services',
    label: 'Services',
    categories: ['safehouse', 'garage', 'weapon', 'shop', 'encounter'],
  },
  { id: 'unfinished', label: 'Unfinished', categories: 'all', hideCompleted: true },
];

export interface WorkerPinRecord {
  id: string;
  x: number;
  y: number;
  category: MapPinCategory;
  county: string | null;
  completed: boolean;
  searchText: string;
  color: string;
}

export interface ClusterResultItem {
  id: string;
  x: number;
  y: number;
  count: number;
  completedCount: number;
  dominantColor: string;
  pinIds: string[];
}

export interface PipelineFilterQuery {
  activeCategories: MapPinCategory[];
  activeCounty: string;
  hideCompleted: boolean;
  onlyCompleted?: boolean;
  searchQuery: string;
  viewportBounds: BoundingBox | null;
  zoomLevel: number;
  clusterEnabled: boolean;
}

export interface PipelineResult {
  singleIds: string[];
  clusters: ClusterResultItem[];
  totalFiltered: number;
  culledCount: number;
  elapsedMs: number;
}

/**
 * Pure filtering + Quadtree viewport culling + O(n) spatial hash-grid clustering.
 * Runs inside cluster.worker.ts off the main thread, with identical sync fallback.
 */
export function runFilterAndClusterPipeline(
  pins: WorkerPinRecord[],
  tree: Quadtree<WorkerPinRecord> | null,
  query: PipelineFilterQuery
): PipelineResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const catSet = new Set<MapPinCategory>(query.activeCategories);
  const q = query.searchQuery.trim().toLowerCase();
  const checkCounty = query.activeCounty !== 'all';

  // Step 1: Viewport culling via Quadtree when zoomed in or bounds provided
  let candidates: WorkerPinRecord[];
  if (tree && query.viewportBounds) {
    const bw = query.viewportBounds.maxX - query.viewportBounds.minX;
    const bh = query.viewportBounds.maxY - query.viewportBounds.minY;
    const padX = Math.max(24, bw * 0.14);
    const padY = Math.max(24, bh * 0.14);
    candidates = tree.queryRange({
      minX: query.viewportBounds.minX - padX,
      minY: query.viewportBounds.minY - padY,
      maxX: query.viewportBounds.maxX + padX,
      maxY: query.viewportBounds.maxY + padY,
    });
  } else {
    candidates = pins;
  }

  // Step 2: Fast category, county, completion & text filtering
  const filtered: WorkerPinRecord[] = [];
  for (let i = 0; i < candidates.length; i++) {
    const p = candidates[i];
    if (!catSet.has(p.category)) continue;
    if (checkCounty && p.county !== query.activeCounty) continue;
    if (query.hideCompleted && p.completed) continue;
    if (query.onlyCompleted && !p.completed) continue;
    if (q && !p.searchText.includes(q)) continue;
    filtered.push(p);
  }

  const totalFiltered = filtered.length;
  const culledCount = Math.max(0, pins.length - candidates.length);

  // Step 3: O(n) spatial hash-grid clustering with completion stats
  if (!query.clusterEnabled || query.zoomLevel >= 3 || filtered.length <= 1) {
    const elapsedMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return {
      singleIds: filtered.map((p) => p.id),
      clusters: [],
      totalFiltered,
      culledCount,
      elapsedMs,
    };
  }

  const scale = Math.pow(2, query.zoomLevel);
  const cellSize = Math.max(8, 38 / Math.max(0.4, scale));
  const invCell = 1 / cellSize;
  const buckets = new Map<number, WorkerPinRecord[]>();

  for (let i = 0; i < filtered.length; i++) {
    const p = filtered[i];
    const gx = Math.floor(p.x * invCell);
    const gy = Math.floor(p.y * invCell);
    const key = ((gx + 32768) << 16) | (gy + 32768);
    let list = buckets.get(key);
    if (!list) {
      list = [p];
      buckets.set(key, list);
    } else {
      list.push(p);
    }
  }

  const singleIds: string[] = [];
  const clusters: ClusterResultItem[] = [];

  for (const [, group] of buckets) {
    if (group.length === 1) {
      singleIds.push(group[0].id);
      continue;
    }
    let sx = 0;
    let sy = 0;
    let completedCount = 0;
    const colorCounts = new Map<string, number>();
    const pinIds: string[] = [];
    for (let i = 0; i < group.length; i++) {
      const item = group[i];
      sx += item.x;
      sy += item.y;
      if (item.completed) completedCount += 1;
      pinIds.push(item.id);
      colorCounts.set(item.color, (colorCounts.get(item.color) ?? 0) + 1);
    }
    let dominantColor = '#eab308';
    let maxColorCount = 0;
    for (const [col, cnt] of colorCounts) {
      if (cnt > maxColorCount) {
        maxColorCount = cnt;
        dominantColor = col;
      }
    }
    // Medoid (real pin nearest centroid) so coastal clusters sit on land,
    // not at a centroid averaged into water.
    const cxAvg = sx / group.length;
    const cyAvg = sy / group.length;
    let medoid = group[0];
    let bestD = Infinity;
    for (const item of group) {
      const d = (item.x - cxAvg) ** 2 + (item.y - cyAvg) ** 2;
      if (d < bestD) { bestD = d; medoid = item; }
    }
    clusters.push({
      id: `cluster-${group[0].id}`,
      x: medoid.x,
      y: medoid.y,
      count: group.length,
      completedCount,
      dominantColor,
      pinIds,
    });
  }

  const elapsedMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
  return {
    singleIds,
    clusters,
    totalFiltered,
    culledCount,
    elapsedMs,
  };
}

export function buildWorkerQuadtree(pins: WorkerPinRecord[]): Quadtree<WorkerPinRecord> {
  return buildQuadtree(pins, { minX: -64, minY: -64, maxX: 832, maxY: 1088 });
}
