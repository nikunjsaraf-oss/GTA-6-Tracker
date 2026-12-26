
/*
 * ============================================================================
 * FILE: vite.config.ts — Build Tool Settings
 * ============================================================================
 * In plain English:
 *   Tells Vite (the tool that packages our source files into a fast website)
 *   that this app is hosted at the root "/" on Cloudflare Pages, enables
 *   React and Tailwind CSS support, and splits heavy vendor chunks.
 * ============================================================================
 */
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/',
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
          if (id.includes('/src/data/gta6helpPins')) return 'map-pins-gta6help';
          if (id.includes('/src/data/verifiedGtadbPins')) return 'map-pins-verified';
          if (id.includes('/src/data/collectiblePins')) return 'map-pins-collectible';
          if (id.includes('/src/data/remainingPins')) return 'map-pins-remaining';
          if (id.includes('/src/data/')) return 'game-data';
        },
      },
    },
  },
});
