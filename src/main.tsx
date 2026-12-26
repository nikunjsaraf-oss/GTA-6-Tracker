/*
 * ============================================================================
 * FILE: src/main.tsx — The App's Starting Switch
 * ============================================================================
 * In plain English:
 *   When you open the website in your browser, this is the very first file
 *   that runs. It applies your cached visual theme and Light/Dark mode before
 *   the first frame renders (zero flash), mounts the GTA VI Tracker into the
 *   page, and registers the Service Worker for faster offline-friendly loads
 *   plus graceful "New version ready" update alerts.
 * ============================================================================
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { DEFAULT_VISUAL_THEME, isValidVisualTheme, VISUAL_THEME_MAP } from './constants/themes';
import { applyAppleStatusBarStyle, applyPwaRootAttributes, subscribeAppResume } from './utils/pwa';
import { readSwrCache } from './utils/swrCache';
import './index.css';

// Stamp standalone & iOS attributes immediately before first paint.
applyPwaRootAttributes();

/*
 * Ban page zoom on every tab (owner request: Home Screen PWA became weird
 * when pinch/double-tap scaled the UI). Viewport meta locks scale; iOS
 * Safari can ignore that, so also preventDefault its proprietary gesture
 * events and multi-touch moves. Leaflet still receives touch events first
 * and performs internal map pinch zoom. Accessibility tradeoff: non-map
 * UI cannot be pinch-zoomed; single-finger scroll/taps/inputs are unaffected.
 */
for (const type of ['gesturestart', 'gesturechange', 'gestureend'] as const) {
  document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
}
document.addEventListener(
  'touchmove',
  (e) => {
    if (e.touches.length > 1) e.preventDefault();
  },
  { passive: false },
);

// Synchronously apply cached visual theme, dark/light class & browser chrome color before first paint.
try {
  const cached = readSwrCache();
  const root = document.documentElement;
  const visual = isValidVisualTheme(cached?.state.settings.visualTheme)
    ? cached.state.settings.visualTheme
    : DEFAULT_VISUAL_THEME;
  root.setAttribute('data-theme', visual);
  const mode = cached?.state.settings.theme ?? 'system';
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = mode === 'dark' || (mode === 'system' && prefersDark);
  root.classList.toggle('dark', isDark);
  const metaTheme = VISUAL_THEME_MAP[visual];
  const colorEl = document.getElementById('theme-color-meta') as HTMLMetaElement | null;
  if (colorEl && metaTheme) {
    colorEl.content = isDark ? metaTheme.themeColorDark : metaTheme.themeColorLight;
  }
  applyAppleStatusBarStyle(isDark);
} catch {
  document.documentElement.setAttribute('data-theme', DEFAULT_VISUAL_THEME);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .then((reg) => {
        const announceUpdate = () => {
          window.dispatchEvent(new CustomEvent('gta6-sw-update', { detail: { reg } }));
        };
        if (reg.waiting && navigator.serviceWorker.controller) {
          announceUpdate();
        }
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              announceUpdate();
            }
          });
        });
        // Check for updates automatically when resuming the Home Screen app
        subscribeAppResume(() => {
          reg.update().catch(() => undefined);
        });
      })
      .catch(() => undefined);
  });
}
