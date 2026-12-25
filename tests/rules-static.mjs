// Static Firestore-rules assertions (no emulator needed). Fails CI if the
// owner-only isolation invariants are weakened. Full emulator tests:
// @firebase/rules-unit-testing — see docs/security-audit.md.
import { readFileSync } from 'node:fs';
const rules = readFileSync('firestore.rules', 'utf8');
const checks = [
  ["rules_version = '2'", 'rules v2'],
  ['request.auth.uid == userId', 'owner-only access'],
  ['allow list: if false', 'no collection listing/enumeration'],
  ['hasOnly', 'exact field allowlist'],
  ['request.time', 'server timestamp enforcement'],
];
let fail = 0;
for (const [needle, label] of checks) {
  const ok = rules.includes(needle);
  console.log(`${ok ? 'PASS' : 'FAIL'} rules: ${label}`);
  if (!ok) fail++;
}
if (/allow\s+(read|write|get|list|create|update|delete)\s*:\s*if\s+true/.test(rules)) {
  console.log('FAIL rules: unconditional allow found'); fail++;
} else console.log('PASS rules: no unconditional allow');
process.exit(fail ? 1 : 0);
