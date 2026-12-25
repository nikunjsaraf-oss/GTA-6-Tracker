/*
 * ============================================================================
 * FILE: src/utils/tilePrefetch.ts — Idle-Time County & Adjacent-Zoom Prefetch
 * ============================================================================
 * Warms the Service Worker's bounded LRU tile cache without blocking user
 * gestures or burning cellular data when Save-Data / 2G is active.
 * ============================================================================
 */
import { buildGtadbTileUrl, MAP_TILE_BOUNDS } from './mapPipeline';

const prefetchedUrls = new Set<string>();
const MAX_PREFETCH_PER_PASS = 48;

function isConstrainedNetwork(): boolean {
  try {
    const conn = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (!conn) return false;
    if (conn.saveData) return true;
    return conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g';
  } catch {
    return false;
  }
}

function scheduleIdle(task: () => void): void {
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };
  if (typeof win.requestIdleCallback === 'function') {
    win.requestIdleCallback(task, { timeout: 1200 });
  } else {
    window.setTimeout(task, 250);
  }
}

function dispatchPrefetch(urls: string[]): void {
  const fresh = urls.filter((u) => !prefetchedUrls.has(u)).slice(0, MAX_PREFETCH_PER_PASS);
  if (fresh.length === 0) return;
  for (const u of fresh) prefetchedUrls.add(u);

  const sw = navigator.serviceWorker?.controller;
  if (sw) {
    sw.postMessage({ type: 'PREFETCH_TILES', urls: fresh });
    return;
  }
  for (const url of fresh) {
    fetch(url, { priority: 'low', cache: 'force-cache' } as RequestInit).catch(() => undefined);
  }
}

/** Collects valid gtadb tile URLs overlapping a logical [minX..maxX, minY..maxY] box at zoom `z`. */
export function getTileUrlsForLogicalBounds(
  baseUrl: string,
  bounds: { minX: number; minY: number; maxX: number; maxY: number },
  z: number,
  mapHeight = 1024
): string[] {
  const b = MAP_TILE_BOUNDS[z];
  if (!b) return [];
  const scale = Math.pow(2, z);
  // In Leaflet CRS.Simple with tileSize=256, each tile covers 256 / 2^z logical units.
  const tileWorldSize = 256 / scale;
  const rowsAtZ = (mapHeight / 256) * scale;

  const minCol = Math.max(b.minX, Math.floor(bounds.minX / tileWorldSize));
  const maxCol = Math.min(b.maxX, Math.floor(bounds.maxX / tileWorldSize));
  // Leaflet y increases north (lat), whereas fileRow increases south (top-down y).
  const minFileRow = Math.max(b.minY, Math.floor(bounds.minY / tileWorldSize));
  const maxFileRow = Math.min(b.maxY, Math.floor(bounds.maxY / tileWorldSize));

  const urls: string[] = [];
  for (let row = minFileRow; row <= maxFileRow && row < rowsAtZ; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      urls.push(buildGtadbTileUrl(baseUrl, z, row, col));
      if (urls.length >= MAX_PREFETCH_PER_PASS) return urls;
    }
  }
  return urls;
}

/** Prefetches base z=0..1 island overview tiles once when idle (~28 tiny tiles). */
export function prefetchBaseTiles(baseUrl: string): void {
  if (typeof window === 'undefined' || isConstrainedNetwork()) return;
  scheduleIdle(() => {
    const urls: string[] = [];
    for (const z of [0, 1]) {
      const b = MAP_TILE_BOUNDS[z];
      for (let r = b.minY; r <= b.maxY; r++) {
        for (let c = b.minX; c <= b.maxX; c++) {
          urls.push(buildGtadbTileUrl(baseUrl, z, r, c));
        }
      }
    }
    dispatchPrefetch(urls);
  });
}

/** Prefetches tiles for a logical bounds box at `zoom` and the adjacent higher zoom (`zoom + 1`). */
export function prefetchRegionAndAdjacentZoom(
  baseUrl: string,
  bounds: { minX: number; minY: number; maxX: number; maxY: number },
  zoom: number
): void {
  if (typeof window === 'undefined' || isConstrainedNetwork()) return;
  const clampedZ = Math.max(0, Math.min(5, Math.round(zoom)));
  scheduleIdle(() => {
    const urls = getTileUrlsForLogicalBounds(baseUrl, bounds, clampedZ);
    if (clampedZ < 5) {
      urls.push(...getTileUrlsForLogicalBounds(baseUrl, bounds, clampedZ + 1));
    }
    dispatchPrefetch(urls);
  });
}
