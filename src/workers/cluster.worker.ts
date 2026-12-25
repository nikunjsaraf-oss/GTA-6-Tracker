/*
 * ============================================================================
 * FILE: src/workers/cluster.worker.ts — Off-Thread Spatial Index & Clustering
 * ============================================================================
 * Caches the pin dataset and Quadtree in worker memory so pan/zoom/filter
 * messages stay tiny and never block the 60fps UI thread.
 * ============================================================================
 */
import {
  buildWorkerQuadtree,
  type PipelineFilterQuery,
  type PipelineResult,
  runFilterAndClusterPipeline,
  type WorkerPinRecord,
} from '../utils/mapPipeline';
import type { Quadtree } from '../utils/spatialIndex';

export type ClusterWorkerRequest =
  | { type: 'LOAD_PINS'; version: number; pins: WorkerPinRecord[] }
  | { type: 'QUERY'; requestId: number; query: PipelineFilterQuery };

export type ClusterWorkerResponse =
  | { type: 'LOADED'; version: number; count: number }
  | { type: 'RESULT'; requestId: number; result: PipelineResult };

let cachedPins: WorkerPinRecord[] = [];
let cachedTree: Quadtree<WorkerPinRecord> | null = null;

self.onmessage = (event: MessageEvent<ClusterWorkerRequest>) => {
  const msg = event.data;
  if (!msg) return;

  if (msg.type === 'LOAD_PINS') {
    cachedPins = msg.pins;
    cachedTree = buildWorkerQuadtree(cachedPins);
    const reply: ClusterWorkerResponse = {
      type: 'LOADED',
      version: msg.version,
      count: cachedPins.length,
    };
    self.postMessage(reply);
    return;
  }

  if (msg.type === 'QUERY') {
    const result = runFilterAndClusterPipeline(cachedPins, cachedTree, msg.query);
    const reply: ClusterWorkerResponse = {
      type: 'RESULT',
      requestId: msg.requestId,
      result,
    };
    self.postMessage(reply);
  }
};
