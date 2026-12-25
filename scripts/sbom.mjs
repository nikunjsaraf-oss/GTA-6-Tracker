// Generates a CycloneDX-lite SBOM (JSON) from package-lock.json. No network.
import { readFileSync, writeFileSync } from 'node:fs';
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
const components = Object.entries(lock.packages || {})
  .filter(([path, v]) => path.startsWith('node_modules/') && v.version)
  .map(([path, v]) => ({
    type: 'library',
    name: path.replace('node_modules/', ''),
    version: v.version,
    purl: `pkg:npm/${path.replace('node_modules/', '')}@${v.version}`,
    ...(v.license ? { licenses: [{ license: { id: v.license } }] } : {}),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));
const sbom = {
  bomFormat: 'CycloneDX', specVersion: '1.5',
  metadata: { timestamp: new Date().toISOString(), component: { type: 'application', name: lock.name, version: lock.version } },
  components,
};
writeFileSync('sbom.cdx.json', JSON.stringify(sbom, null, 2));
console.log(`SBOM: ${components.length} components -> sbom.cdx.json`);
