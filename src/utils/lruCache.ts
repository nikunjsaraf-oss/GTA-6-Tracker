/*
 * ============================================================================
 * FILE: src/utils/lruCache.ts — O(1) LRU Cache with Optional TTL & Metrics
 * ============================================================================
 * In plain English:
 *   Remembers recently computed results (analytics, clusters, search queries)
 *   and automatically drops the oldest unused entry once full. Uses JS Map
 *   insertion ordering for true O(1) get/set/eviction and exposes hit-rate
 *   metrics for benchmarking.
 * ============================================================================
 */

interface CacheEntry<V> {
  value: V;
  expiresAt: number;
}

export class LruCache<K, V> {
  private readonly maxSize: number;
  private readonly ttlMs: number;
  private readonly map = new Map<K, CacheEntry<V>>();
  public hits = 0;
  public misses = 0;

  constructor(maxSize = 64, ttlMs = 0) {
    this.maxSize = Math.max(1, maxSize);
    this.ttlMs = ttlMs;
  }

  get(key: K): V | undefined {
    const entry = this.map.get(key);
    if (!entry) {
      this.misses++;
      return undefined;
    }
    if (this.ttlMs > 0 && Date.now() > entry.expiresAt) {
      this.map.delete(key);
      this.misses++;
      return undefined;
    }
    // Refresh recency in O(1)
    this.map.delete(key);
    this.map.set(key, entry);
    this.hits++;
    return entry.value;
  }

  set(key: K, value: V): void {
    if (this.map.has(key)) this.map.delete(key);
    else if (this.map.size >= this.maxSize) {
      const oldest = this.map.keys().next().value;
      if (oldest !== undefined) this.map.delete(oldest);
    }
    this.map.set(key, {
      value,
      expiresAt: this.ttlMs > 0 ? Date.now() + this.ttlMs : Infinity,
    });
  }

  clear(): void {
    this.map.clear();
  }

  get size(): number {
    return this.map.size;
  }

  get hitRate(): number {
    const total = this.hits + this.misses;
    return total === 0 ? 0 : this.hits / total;
  }
}
