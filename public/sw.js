/*
 * ============================================================================
 * FILE: public/sw.js — Offline Speed Helper (Service Worker)
 * ============================================================================
 * In plain English:
 *   Runs quietly in the background of your browser so previously viewed map
 *   tiles load instantaneously without re-downloading them, and cleans out old
 *   cached versions whenever we bump CACHE_NAME. For safety, it only caches
 *   valid same-site responses, checks that map tiles are real images, and
 *   never interferes with Google Sign-In pages.
 * ============================================================================
 */
const CACHE_NAME = 'gta6-tracker-v26';
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  // Never intercept Firebase Auth handlers or tokenized requests
  if (url.pathname.startsWith('/__/auth/') || url.search.includes('token=')) return;

  const isMapTile = url.pathname.includes('/map/gtadb/');

  // Cache-first for immutable same-origin map image tiles (verify content-type to prevent poisoning)
  if (isMapTile) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request).then((response) => {
            const ct = response.headers.get('content-type') || '';
            if (response && response.status === 200 && response.type === 'basic' && ct.startsWith('image/')) {
              cache.put(event.request, response.clone());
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
