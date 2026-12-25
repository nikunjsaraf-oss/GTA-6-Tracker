/*
 * ============================================================================
 * FILE: src/utils/workerPool.ts — Bounded Round-Robin Web Worker Pool
 * ============================================================================
 * Schedules CPU-heavy tasks across up to `maxWorkers` module Web Workers
 * (default min(2, hardwareConcurrency - 1)), with transparent synchronous
 * fallback when Workers are unavailable (tests / SSR / restricted webviews).
 * ============================================================================
 */

export interface PoolJob<TPayload, TResult> {
  payload: TPayload;
  fallback: (payload: TPayload) => TResult;
}

export class WorkerPool<TPayload, TResult> {
  private readonly workers: Worker[] = [];
  private readonly inflight = new Map<
    number,
    { resolve: (value: TResult) => void; reject: (err: unknown) => void }
  >();
  private nextWorkerIdx = 0;
  private nextJobId = 1;
  private disposed = false;

  constructor(createWorker: () => Worker, maxWorkers?: number) {
    if (typeof Worker === 'undefined') return;
    const hw = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 2 : 2;
    const count = Math.max(1, Math.min(maxWorkers ?? Math.max(1, Math.min(2, hw - 1)), 4));

    for (let i = 0; i < count; i++) {
      try {
        const w = createWorker();
        w.onmessage = (ev: MessageEvent<{ id?: number; result?: TResult; error?: string }>) => {
          const data = ev.data;
          if (!data || typeof data.id !== 'number') return;
          const pending = this.inflight.get(data.id);
          if (!pending) return;
          this.inflight.delete(data.id);
          if (data.error) pending.reject(new Error(data.error));
          else pending.resolve(data.result as TResult);
        };
        w.onerror = () => {
          // Reject pending cleanly if a worker crashes
          for (const [id, pending] of this.inflight) {
            pending.reject(new Error('Worker execution failed'));
            this.inflight.delete(id);
          }
        };
        this.workers.push(w);
      } catch {
        break;
      }
    }
  }

  get size(): number {
    return this.workers.length;
  }

  run(job: PoolJob<TPayload, TResult>): Promise<TResult> {
    if (this.disposed || this.workers.length === 0) {
      return Promise.resolve(job.fallback(job.payload));
    }
    const id = this.nextJobId++;
    const worker = this.workers[this.nextWorkerIdx];
    this.nextWorkerIdx = (this.nextWorkerIdx + 1) % this.workers.length;

    return new Promise<TResult>((resolve, reject) => {
      this.inflight.set(id, { resolve, reject });
      worker.postMessage({ id, payload: job.payload });
    });
  }

  dispose(): void {
    this.disposed = true;
    for (const w of this.workers) w.terminate();
    this.workers.length = 0;
    this.inflight.clear();
  }
}
