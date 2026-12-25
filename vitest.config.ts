import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/vitest.setup.ts'],
    include: ['tests/unit/**/*.test.ts', 'tests/components/**/*.test.tsx'],
    exclude: ['tests/e2e/**', 'node_modules/**', 'dist/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: [
        'src/utils/format.ts',
        'src/utils/fastQueue.ts',
        'src/utils/guestStorage.ts',
        'src/utils/lruCache.ts',
        'src/utils/mapPipeline.ts',
        'src/utils/merge.ts',
        'src/utils/progress.ts',
        'src/utils/pwa.ts',
        'src/utils/routing.ts',
        'src/utils/searchIndex.ts',
        'src/utils/spatialIndex.ts',
        'src/utils/stateDiff.ts',
        'src/utils/storage.ts',
        'src/utils/swrCache.ts',
        'src/utils/sync.ts',
        'src/utils/tilePrefetch.ts',
        'src/data/counties.ts',
        'src/data/fastEstimates.ts',
        'src/data/pinLinks.ts',
        'src/hooks/useSwipeTabs.ts',
      ],
    },
  },
});
