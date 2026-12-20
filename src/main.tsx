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
import './index.css';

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
