/*
 * ============================================================================
 * FILE: src/utils/routing.ts — Nearest-Neighbor + 2-Opt TSP Route Optimizer
 * ============================================================================
 * In plain English:
 *   Builds shorter, smarter sweep routes across Leonida pins:
 *     1. Starts with a fast nearest-neighbor path.
 *     2. Runs 2-opt local improvement to untangle crossing segments and trim
 *        unnecessary backtracking across the map.
 * ============================================================================
 */
import type { SpatialPoint } from './spatialIndex';

function dist(a: SpatialPoint, b: SpatialPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function computeRouteDistance(points: SpatialPoint[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += dist(points[i - 1], points[i]);
  }
  return total;
}

/**
 * 2-opt TSP route polish (open path). Untangles crossing edges until
 * no improving swap remains or `maxIterations` is reached.
 */
export function optimizeRoute2Opt<T extends SpatialPoint>(
  input: T[],
  maxIterations = 40
): T[] {
  const n = input.length;
  if (n <= 3) return [...input];
  const route = [...input];
  let improved = true;
  let iter = 0;

  while (improved && iter < maxIterations) {
    improved = false;
    iter++;
    for (let i = 1; i < n - 1; i++) {
      for (let k = i + 1; k < n; k++) {
        const dBefore =
          dist(route[i - 1], route[i]) +
          (k + 1 < n ? dist(route[k], route[k + 1]) : 0);
        const dAfter =
          dist(route[i - 1], route[k]) +
          (k + 1 < n ? dist(route[i], route[k + 1]) : 0);
        if (dAfter + 1e-6 < dBefore) {
          // Reverse segment [i..k] in place
          let l = i;
          let r = k;
          while (l < r) {
            const tmp = route[l];
            route[l] = route[r];
            route[r] = tmp;
            l++;
            r--;
          }
          improved = true;
        }
      }
    }
  }
  return route;
}
