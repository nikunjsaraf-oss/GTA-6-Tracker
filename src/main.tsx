/*
 * ============================================================================
 * FILE: src/main.tsx — The App's Starting Switch
 * ============================================================================
 * In plain English:
 *   When you open the website in your browser, this is the very first file
 *   that runs. It finds the empty box on the web page named "root", puts our
 *   entire GTA VI Tracker inside it, loads the visual Cyberpunk 2077 styling,
 *   and turns on the background helper (Service Worker) that lets the live
 *   website load faster and remember map tiles.
 * ============================================================================
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { DEFAULT_VISUAL_THEME, isValidVisualTheme } from './constants/themes';
import { readSwrCache } from './utils/swrCache';
import './index.css';

// Synchronously apply cached visual theme & dark/light class before first paint (zero flash).
try {
  const cached = readSwrCache();
  const root = document.documentElement;
  const visual = cached?.state.settings.visualTheme;
  root.setAttribute('data-theme', isValidVisualTheme(visual) ? visual : DEFAULT_VISUAL_THEME);
  const mode = cached?.state.settings.theme ?? 'system';
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.classList.toggle('dark', mode === 'dark' || (mode === 'system' && prefersDark));
} catch {
  document.documentElement.setAttribute('data-theme', DEFAULT_VISUAL_THEME);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  });
}
