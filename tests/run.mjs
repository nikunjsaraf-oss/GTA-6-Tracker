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
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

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
