
/*
 * ============================================================================
 * FILE: vite.config.ts — Build Tool Settings
 * ============================================================================
 * In plain English:
 *   Tells Vite (the tool that packages our source files into a fast website)
 *   that this app is hosted under the "/GTA-6-Tracker/" folder on GitHub Pages,
 *   and enables React and Tailwind CSS support.
 * ============================================================================
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/GTA-6-Tracker/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
  },
});
