/*
 * ============================================================================
 * FILE: src/utils/spatialIndex.ts — Quadtree Spatial Index & Grid Clustering
 * ============================================================================
 * In plain English:
 *   Instead of scanning every single pin on the map one-by-one every time you
 *   pan, zoom, or filter (slow O(n)), a Quadtree splits Leonida into smaller
 *   boxes so we only inspect the box you're actually looking at — O(log n).
 *
 *   Also provides O(n) spatial hash-grid clustering (instead of the old O(n^2)
 *   double loop), making 10,000+ pins cluster in a few milliseconds.
 * ============================================================================
 */

export interface SpatialPoint {
  id: string;
  x: number;
  y: number;
}

export interface BoundingBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function intersects(a: BoundingBox, b: BoundingBox): boolean {
  return !(b.minX > a.maxX || b.maxX < a.minX || b.minY > a.maxY || b.maxY < a.minY);
}

function contains(box: BoundingBox, x: number, y: number): boolean {
  return x >= box.minX && x <= box.maxX && y >= box.minY && y <= box.maxY;
}

const DEFAULT_CAPACITY = 16;
const MAX_DEPTH = 10;

export class Quadtree<T extends SpatialPoint> {
  private points: T[] = [];
  private children: [Quadtree<T>, Quadtree<T>, Quadtree<T>, Quadtree<T>] | null = null;
  private readonly bounds: BoundingBox;
  private readonly capacity: number;
  private readonly depth: number;

  constructor(bounds: BoundingBox, capacity = DEFAULT_CAPACITY, depth = 0) {
    this.bounds = bounds;
    this.capacity = capacity;
    this.depth = depth;
  }

  insert(point: T): boolean {
    if (!contains(this.bounds, point.x, point.y)) return false;
    if (this.children === null && (this.points.length < this.capacity || this.depth >= MAX_DEPTH)) {
      this.points.push(point);
      return true;
    }
    if (this.children === null) {
      this.subdivide();
    }
    for (const child of this.children!) {
      if (child.insert(point)) return true;
    }
    return false;
  }

  private subdivide(): void {
    const { minX, minY, maxX, maxY } = this.bounds;
    const midX = (minX + maxX) * 0.5;
    const midY = (minY + maxY) * 0.5;
    const d = this.depth + 1;
    this.children = [
      new Quadtree<T>({ minX, minY, maxX: midX, maxY: midY }, this.capacity, d),
      new Quadtree<T>({ minX: midX, minY, maxX, maxY: midY }, this.capacity, d),
      new Quadtree<T>({ minX, minY: midY, maxX: midX, maxY }, this.capacity, d),
      new Quadtree<T>({ minX: midX, minY: midY, maxX, maxY }, this.capacity, d),
    ];
    for (const p of this.points) {
      for (const child of this.children) {
        if (child.insert(p)) break;
      }
    }
    this.points = [];
  }

  /** Range query returning all items inside `range` in average O(log n + k). */
  queryRange(range: BoundingBox, out: T[] = []): T[] {
    if (!intersects(this.bounds, range)) return out;
    if (this.children === null) {
      for (const p of this.points) {
        if (contains(range, p.x, p.y)) out.push(p);
      }
      return out;
    }
    for (const child of this.children) {
      child.queryRange(range, out);
    }
    return out;
  }

  /** Nearest neighbor search in average O(log n) via expanding bounding box. */
  findNearest(x: number, y: number, maxRadius = Infinity): { item: T; distance: number } | null {
    let best: T | null = null;
    let bestDistSq = maxRadius === Infinity ? Infinity : maxRadius * maxRadius;

    const minDistSqToBox = (box: BoundingBox): number => {
      const dx = x < box.minX ? box.minX - x : x > box.maxX ? x - box.maxX : 0;
      const dy = y < box.minY ? box.minY - y : y > box.maxY ? y - box.maxY : 0;
      return dx * dx + dy * dy;
    };

    const visit = (node: Quadtree<T>) => {
      if (minDistSqToBox(node.bounds) > bestDistSq) return;
      if (node.children === null) {
        for (const p of node.points) {
          const dx = p.x - x;
          const dy = p.y - y;
          const dSq = dx * dx + dy * dy;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            best = p;
          }
        }
        return;
      }
      // Visit closer quadrants first to prune aggressively
      const sorted = [...node.children].sort(
        (a, b) => minDistSqToBox(a.bounds) - minDistSqToBox(b.bounds)
      );
      for (const child of sorted) visit(child);
    };

    visit(this);
    return best ? { item: best, distance: Math.sqrt(bestDistSq) } : null;
  }
}

export function buildQuadtree<T extends SpatialPoint>(
  points: T[],
  bounds: BoundingBox = { minX: 0, minY: 0, maxX: 768, maxY: 1024 }
): Quadtree<T> {
  const tree = new Quadtree<T>(bounds);
  for (const p of points) tree.insert(p);
  return tree;
}

export interface GridCluster<T extends SpatialPoint> {
  id: string;
  x: number;
  y: number;
  pins: T[];
}

/**
 * O(n) spatial hash-grid clustering (geohash-style cell bucketing).
 * Replaces O(n^2) pairwise clustering — handles 10,000+ pins in <5 ms.
 */
export function fastGridCluster<T extends SpatialPoint>(
  pins: T[],
  zoomLevel: number,
  enabled: boolean
): { singles: T[]; clusters: GridCluster<T>[] } {
  if (!enabled || zoomLevel >= 3 || pins.length <= 1) {
    return { singles: pins, clusters: [] };
  }
  const scale = Math.pow(2, zoomLevel);
  const cellSize = Math.max(8, 38 / Math.max(0.4, scale));
  const invCell = 1 / cellSize;
  const buckets = new Map<number, T[]>();

  for (let i = 0; i < pins.length; i++) {
    const p = pins[i];
    const gx = Math.floor(p.x * invCell);
    const gy = Math.floor(p.y * invCell);
    // Pack integer cell coords into a unique numeric key (safe for [-32k..32k] grid cells)
    const key = ((gx + 32768) << 16) | (gy + 32768);
    let list = buckets.get(key);
    if (!list) {
      list = [p];
      buckets.set(key, list);
    } else {
      list.push(p);
    }
  }

  const singles: T[] = [];
  const clusters: GridCluster<T>[] = [];
  for (const [, group] of buckets) {
    if (group.length === 1) {
      singles.push(group[0]);
    } else {
      let sx = 0;
      let sy = 0;
      for (let i = 0; i < group.length; i++) {
        sx += group[i].x;
        sy += group[i].y;
      }
      clusters.push({
        id: `cluster-${group[0].id}`,
        x: sx / group.length,
        y: sy / group.length,
        pins: group,
      });
    }
  }
  return { singles, clusters };
}
