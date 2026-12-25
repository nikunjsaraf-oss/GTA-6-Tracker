# Release Runbook — GTA-6-Tracker

## Versioning
Bump together: package.json version, src/constants/version.ts APP_VERSION,
SW_CACHE_NAME + public/sw.js CACHE_NAME (increment), CHANGELOG.md entry.

## Pre-release gate
npm ci && npm run typecheck && npm test && npm run test:coverage && npm run test:rules
&& npm run build && npm run bench && npm run test:e2e && npm run sbom

## Deploy
Push to main -> GitHub Actions CI -> Cloudflare Workers/Pages auto-deploy.
Verify: live URL loads, version in Settings footer, sign-in + sync, map pins,
Home Screen PWA cold launch + scroll (iPhone), security.txt reachable.

## Rollback
Cloudflare dashboard -> Workers & Pages -> gta-6-tracker -> Deployments ->
previous deployment -> Rollback. Or `git revert <sha> && git push`.
SW cache name bump forces clients onto new shell; rollback build must bump again.

## Observability
Cloudflare analytics + Web Vitals (Lighthouse CI config .lighthouserc.json),
GitHub Actions failure alerts, Firebase console (auth/firestore usage + quota alerts),
Dependabot PRs weekly. Review monthly: stale pins, quota, dependency PRs.

## Data updates (per game patch)
Update pin data with source/confidence/lastVerified, run data validation tests,
note game version in CHANGELOG, bump minor version.
