/*
 * ============================================================================
 * FILE: public/sw.js — Offline Speed Helper with Bounded Tile Cache (LRU)
 * ============================================================================
 * In plain English:
 *   Runs quietly in the background of your browser so previously viewed map
 *   tiles load instantaneously without re-downloading them. Keeps map tiles in
 *   a dedicated, strictly bounded cache (max 2,500 tiles ≈ 14 MB average) so
 *   iOS Safari never evicts your saved progress mirror due to runaway storage.
 *   Also responds to Settings' "Clear Map Cache" button and tile count checks.
 * ============================================================================
 */
const CACHE_NAME = 'gta6-tracker-v34';
const TILE_CACHE_NAME = 'gta6-tiles-v1';
const MAX_MAP_TILES = 2500;
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg'];

async function trimTileCache() {
  try {
    const cache = await caches.open(TILE_CACHE_NAME);
    const keys = await cache.keys();
    if (keys.length <= MAX_MAP_TILES) return;
    const overflow = keys.length - MAX_MAP_TILES;
    await Promise.all(keys.slice(0, overflow).map((req) => cache.delete(req)));
  } catch {
    // Ignore cache trim errors safely
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== TILE_CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (data.type === 'CLEAR_TILE_CACHE') {
    event.waitUntil(
      caches.delete(TILE_CACHE_NAME).then(() => {
        event.ports[0]?.postMessage({ ok: true, count: 0 });
      })
    );
  } else if (data.type === 'GET_TILE_CACHE_STATS') {
    event.waitUntil(
      caches.open(TILE_CACHE_NAME).then((cache) =>
        cache.keys().then((keys) => {
          event.ports[0]?.postMessage({ ok: true, count: keys.length, max: MAX_MAP_TILES });
        })
      )
    );
  } else if (data.type === 'PREFETCH_TILES' && Array.isArray(data.urls)) {
    const safeUrls = data.urls
      .filter((u) => typeof u === 'string' && u.includes('/map/gtadb/'))
      .slice(0, 64);
    event.waitUntil(
      caches.open(TILE_CACHE_NAME).then(async (cache) => {
        for (const rawUrl of safeUrls) {
          try {
            const parsed = new URL(rawUrl, self.location.origin);
            if (parsed.origin !== self.location.origin) continue;
            const req = new Request(parsed.toString(), { method: 'GET' });
            const exists = await cache.match(req);
            if (exists) continue;
            const res = await fetch(req);
            const ct = res.headers.get('content-type') || '';
            if (res.status === 200 && res.type === 'basic' && ct.startsWith('image/')) {
              await cache.put(req, res);
            }
          } catch {
            // Skip failed prefetch silently
          }
        }
        await trimTileCache();
      })
    );
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // Never intercept Firebase Auth handlers or tokenized requests
  if (url.pathname.startsWith('/__/auth/') || url.search.includes('token=')) return;

  const isMapTile = url.pathname.includes('/map/gtadb/');

  // Cache-first for immutable same-origin map image tiles with strict LRU bound
  if (isMapTile) {
    event.respondWith(
      caches.open(TILE_CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) {
            // True LRU touch: delete then re-insert so the entry moves to the tail.
            const touched = cached.clone();
            cache
              .delete(event.request)
              .then(() => cache.put(event.request, touched))
              .catch(() => undefined);
            return cached;
          }
          return fetch(event.request).then((response) => {
            const ct = response.headers.get('content-type') || '';
            if (response && response.status === 200 && response.type === 'basic' && ct.startsWith('image/')) {
              const copy = response.clone();
              cache
                .put(event.request, copy)
                .then(() => trimTileCache())
                .catch(() => undefined);
            }
            return response;
          });
        })
      )
    );
    return;
  }

  // Network-first for app shell & assets; only cache valid basic 200 responses.
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return Response.error();
        })
      )
  );
});
