# Security Audit Evidence Pack — v1.2.0 (2026-12-25)

Scope: web app, Firebase Auth/Firestore rules, Cloudflare headers, SW, CI, deps, import/export.

## Verified controls
- Headers (public/_headers): CSP (default-src 'self', object-src 'none', frame-ancestors 'none'),
  HSTS 1y, X-Content-Type-Options nosniff, X-Frame-Options DENY, Referrer-Policy,
  Permissions-Policy (camera/mic/geo/payment off), COOP same-origin-allow-popups.
  Note: style-src 'unsafe-inline' required by Tailwind/inline styles — accepted risk, no script unsafe-inline/eval.
- Firestore rules: owner-only get/create/update/delete at /users/{uid}, list disabled,
  exact 7-field allowlist (hasOnly), size/range bounds, server timestamp == request.time.
  Static invariants enforced in CI via `npm run test:rules` (tests/rules-static.mjs).
  Full emulator tests (@firebase/rules-unit-testing) not run here — no emulator in this
  environment; recommended next step, rules logic reviewed manually instead.
- Secret scan: grep for key/secret/password/token assignments — only Firebase web config
  (public identifier by design; see docs/firebase-api-key-security.md for referrer restriction).
- security.txt present with contact, expiry 2027-12-31, policy link.
- Legal view: fan disclaimer, attributions, privacy, Terms of Use (added v1.2.0),
  data deletion, accessibility & security disclosure.
- Import/sanitizer fuzzing: fast-check suite in tests/unit/fuzz.test.ts (green).
- SBOM: `npm run sbom` -> sbom.cdx.json (CycloneDX 1.5, generated from lockfile).
- Dependabot: weekly npm + monthly Actions (.github/dependabot.yml).
- CI gates: typecheck, regression (53), vitest+coverage, rules-static, build, bench,
  Playwright E2E+axe (3 browsers), npm audit (high+), SBOM artifact.

## Findings
- FIXED: Legal page missing Terms of Use. coverage/ committed to git (removed + ignored).
  Version drift package.json 1.0.0 vs app 1.1.0 (aligned 1.2.0).
- OPEN (owner action): restrict Firebase API key by HTTP referrer in Google Cloud Console;
  enable Firebase App Check; run rules emulator tests; npm audit could not run in the
  sandbox registry (endpoint blocked) — CI runs it on GitHub.
- No S1/S2 open in code.
