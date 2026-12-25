/*
 * ============================================================================
 * FILE: tests/run.mjs — Automated Test Launcher
 * ============================================================================
 * In plain English:
 *   When you run "npm test" (or when GitHub builds the website automatically),
 *   this script temporarily prepares our test file (tests/regression.ts) in a
 *   clean scratch folder, runs every automated check, and cleans up after itself.
 * ============================================================================
 */
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

// Validate standalone PWA manifest directly in Node
const manifest = JSON.parse(readFileSync(resolve('public/manifest.webmanifest'), 'utf8'));
const manifestOk =
  manifest.display === 'standalone' &&
  manifest.orientation === 'any' &&
  Array.isArray(manifest.icons) &&
  manifest.icons.some((i) => i.sizes === '192x192') &&
  manifest.icons.some((i) => i.sizes === '512x512');
if (!manifestOk) {
  console.error('FAIL TC-PWA-MANIFEST — Invalid manifest.webmanifest', manifest);
  process.exit(1);
}
console.log(
  `PASS TC-PWA-MANIFEST — manifest.webmanifest valid standalone PWA (display=${manifest.display}, orientation=${manifest.orientation}, icons=${manifest.icons.length})`
);

const outDir = mkdtempSync(join(tmpdir(), 'gta6-qa-'));
try {
  await build({
    configFile: false,
    logLevel: 'error',
    build: {
      lib: {
        entry: resolve('tests/regression.ts'),
        formats: ['es'],
        fileName: () => 'regression.mjs',
      },
      outDir,
      emptyOutDir: true,
    },
  });
  await import(pathToFileURL(join(outDir, 'regression.mjs')).href);
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
