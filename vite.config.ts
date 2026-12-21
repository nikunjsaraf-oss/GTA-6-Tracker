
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
  build: {
    chunkSizeWarningLimit: 550,
    rolldownOptions: {
      output: {
        // Split heavy libraries into dedicated cacheable chunks for faster initial mobile loads.
        manualChunks(id) {
          if (id.includes('node_modules/firebase')) return 'vendor-firebase';
          if (id.includes('node_modules/leaflet')) return 'vendor-leaflet';
          if (id.includes('node_modules/react') || id.includes('node_modules/lucide-react')) {
            return 'vendor-react';
          }
          if (id.includes('/src/data/')) return 'game-data';
        },
      },
    },
  },
});
