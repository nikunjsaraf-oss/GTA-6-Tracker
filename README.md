# GTA VI Tracker — Platinum & 100% Completion Companion

A phone-first, unofficial fan web app for tracking **GTA VI 100% Story Completion** and **all 55 PlayStation 5 trophies**, with a clean interactive Leonida map, Fast 100% planner, and optional Google/Firebase cloud sync. Guest progress is saved locally; signing in syncs it across devices.

**Live app:** https://gta-6-tracker.nikk22.workers.dev/ *(Cloudflare Workers)*  
**Version:** 1.2.0  
**Creator:** Nikunj Saraf — [Instagram (@nikunj.saraf.22)](https://www.instagram.com/nikunj.saraf.22/) · [GitHub](https://github.com/nikunjsaraf-oss)

> Unofficial fan-made companion. Not affiliated with Rockstar Games or Take-Two Interactive.

---

## Bottom tabs

**Home · Fast · 100% · Trophy · Sweep · Map**

More sections (Guides — incl. Saves & Reference — Legal, Settings) are in the menu. 9 sections total; legacy `?tab=planner|play|missables|journal|gallery` links redirect to their successor.

## Key features

- **Story 100% checklist — 35 weighted requirements** matching the in-game menu weights (`Story & Tasks 77%`, `Exploration & Activities 20%`, `Discovery 3%`), with counters and sub-trackers (drone vans, shooting ranges, WAiNK, and more).
- **Platinum trophy tracker — 55 PS5 trophies** (`1P / 2G / 6S / 46B`), spoiler-free blurring for hidden trophies, auto-sync from checklist progress, and automatic Platinum when the other 54 are earned.
- **Coach engine** — on-device analysis (no LLM/API, offline, private): live 100%/Platinum ETA at your learned pace per category, fatigue/burnout score with automatic chunk easing, missable/county-nearly-done/trophy-close/inefficient-grind alerts, session plan with projected gain. Coach card on Home + Fast, county focus in Sweep; toggle in Settings.
- **Fast 100%** — one-task coach: a single chunk at a time, anti-burnout rotation, realistic time ranges, Done/Partial/Skip assigns the next, plus wake-lock and undo.
- **County Sweep** — county-by-county checklist south → north (everything except main missions, 14,159 items): next-stop card, search/category/hide-done, missables flagged first, resume where you left off. Ticks share one progress state with Map found, 100% counts and Fast.
- **Guides** — walkthroughs plus Saves (15-slot manual save plan) and Reference cheat-sheet tabs. **Journal notes & history** live on Home; note data is unchanged and included in backups.
- **Themes & accessibility** — one Light/Dark/System picker in Settings (previously chosen visual theme is preserved), text scaling, high contrast, and reduced-transparency options.
- **Search** — global `⌘K` search across checklist, trophies, guides, and places.
- **Backups** — validated JSON export/import, printable summary, and progress backup from the map View sheet.
- **PWA** — installable on iPhone Home Screen with a solid status bar/header (no translucent blur band), safe-area padding, `dvh` layout, offline service worker, and update notifications. If an old Home Screen icon still shows the previous status-bar style, delete and re-add it once.

---

## Interactive Leonida map

The map fills the space between the slim header (VI badge + title + menu) and the bottom tab bar, edge to edge. The only controls on the map surface are:

- **Filters** (top left)
- **View** (top right)
- **Zoom + fullscreen** (right edge)
- Small data credit (bottom left)

### Pins and data

- **14,159 pins** across **53 categories**, each with an original SVG glyph icon (no emoji markers, no third-party game artwork).
- Pin data merges the **GTA6Help `places.json`** dataset (10,777 places; 5,147 marked `game_files` exact) with legacy pins, then hard-dedupes: legacy/approximate duplicates merge into the nearest game-files exact pin in the same category (complete-exact categories like cards 481, safes 342, flamingos 125 merge fully; other categories merge within 64 m). Removed pins alias to survivors so found ticks, favourites and checklist/trophy links survive. Records that are not game-files exact are labelled **Approximate** in the pin card. See [`docs/pin-dedupe-hard.md`](docs/pin-dedupe-hard.md).
- Every pin was cross-checked on 2026-12-26 (conversion, county, duplicates, land/water plausibility): 4,432 correct, 7,796 approximate, 2,249 uncertain, 555 corrected (27 duplicates merged, 529 county fixes), then 654 more duplicates hard-merged. See [`docs/pin-audit-summary.md`](docs/pin-audit-summary.md) and [`docs/pin-check-10.md`](docs/pin-check-10.md).
- Map tiles are gtadb.org `z=0..5` tiles. Credit shown in-app: *gtadb.org · GTA6Help · CC BY 4.0* (full attribution in the View sheet).

### Filters panel

Slides in from the left (sidebar on desktop):

- Search places/categories — tapping a result closes the panel, flies to the pin, and opens its card
- County picker, **Hide found**, **Show all**, **Hide all**
- Collapsible category groups; each row shows icon, name, found/total, on/off switch, and **Only** (solo that category)

### View sheet

- Found pins: **Dim / Tick / Hide**
- Group nearby pins: **Auto** (plain count clusters only when 150+ pins are on screen) / **Off**
- County and city names on/off, marker size/opacity, favourites, custom markers, measure/route tools, pin import/export
- Reset map progress with a confirm step (found ticks are kept)
- Full data attribution

### Behaviour

- **First visit:** safehouses only (5 pins) for a clean map. After that, your last filters and map position are restored.
- Tap a pin for a compact card (name, category, county, Approximate badge where relevant, **Mark found**, favourite, prev/next in category). Tap the map to close.
- Single-canvas, viewport-culled rendering keeps pan/pinch smooth even with all pins enabled. 44px+ tap targets, iPhone safe areas.

---

## Architecture

```text
src/
├── components/
│   ├── checklist/   # Story 100% checklist + sub-trackers
│   ├── dashboard/   # Home overview + journal notes/history
│   ├── fast/        # Fast 100% ROI planner
│   ├── guides/      # Walkthroughs + Saves + Reference
│   ├── journal/     # Journal notes/history (embedded on Home)
│   ├── layout/      # App shell, slim header, bottom tab bar, global search
│   ├── legal/       # Legal & policies
│   ├── map/         # MapView (Filters/View) + original SVG category icons
│   ├── missables/   # Save strategy (Guides → Saves tab)
│   ├── settings/    # Themes, sync, backups
│   └── trophies/    # 55 PS5 trophies
├── constants/       # Themes, version/cache identifiers
├── data/            # Checklist, trophies, counties, generated pin datasets
├── hooks/           # Tracker state + cloud sync
├── lib/             # Firebase Auth / Firestore client
├── types/           # TypeScript types
└── utils/           # Progress math, storage, map pipeline, formatters
public/
├── _headers               # Cloudflare security headers & cache rules
├── manifest.webmanifest   # PWA manifest
├── sw.js                  # Service worker (offline + tile cache + updates)
├── map/gtadb/             # Map tiles + CC BY 4.0 licence
├── og-image.jpg           # Social preview
├── robots.txt / sitemap.xml
└── icons (apple-touch, 192, 512, svg)
tests/
├── regression.ts    # Data/math/security regression suite
├── unit/            # Vitest unit/fuzz/component tests
├── e2e/             # Playwright E2E + axe accessibility
└── rules-static.mjs # Firestore rules invariants
docs/                # Security audit, release runbook, pin audit, owner actions…
```

Stack: React 19, TypeScript, Vite, Tailwind CSS 4, Leaflet, Firebase Auth/Firestore, Cloudflare Workers (static assets).

---

## Local development

```bash
npm install
npm run dev          # local dev server
npm run typecheck    # TypeScript
npm test             # regression suite (57 tests)
npm run test:unit    # Vitest unit/fuzz/component (47 tests)
npm run test:e2e     # Playwright E2E + axe (6 tests, mobile + desktop browsers)
npm run test:rules   # Firestore rules static checks
npm run bench        # performance / bundle budgets
npm run build        # production build
npm run preview      # preview production build
```

GitHub Actions (`.github/workflows/ci.yml`) runs typecheck, regression, unit coverage, rules checks, `npm audit --audit-level=high`, SBOM generation, build, benchmarks, and Playwright E2E/axe on every push and pull request to `main`.

Production deploys automatically to **Cloudflare Workers** from `main` (`wrangler.jsonc`; build `npm run build`, deploy `npx wrangler deploy`, Node 22 via `.nvmrc`). Note: the Cloudflare *Workers Builds* check on pull requests intermittently fails with no annotations while production deploys from `main` succeed — see [`docs/owner-actions.md`](docs/owner-actions.md).

---

## Security, privacy & owner actions

- Owner-only Firestore rules (`firestore.rules`): only the signed-in owner can access `/users/{uid}`; collection listing is disabled.
- Security headers via `public/_headers` (CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, Permissions-Policy, Referrer-Policy), validated backup/pin imports, and a bounded service-worker tile cache.
- Legal & Policies centre in-app; SBOM in `sbom.cdx.json`; audits in [`docs/security-audit.md`](docs/security-audit.md).
- **Still to do by the owner** (Firebase/Cloudflare console access): restrict the Firebase API key by website referrer and enable App Check — exact steps in [`docs/owner-actions.md`](docs/owner-actions.md) and [`docs/firebase-api-key-security.md`](docs/firebase-api-key-security.md).

---

## Credits & attribution

- **Creator & maintainer:** Nikunj Saraf — [Instagram (@nikunj.saraf.22)](https://www.instagram.com/nikunj.saraf.22/) · [GitHub](https://github.com/nikunjsaraf-oss)
- **Map tiles:** [gtadb.org](https://map.gtadb.org/) & contributors, CC BY 4.0 (licence in `public/map/gtadb/LICENSE-CC-BY-4.0.txt`).
- **Map pin data:** GTA6Help `places.json` (CC BY 4.0, attribution shown in-app), merged with legacy data derived from the Open GTA 6 Map / GTAVIMap / gtadb datasets (CC BY 4.0). See [`docs/pin-coordinate-diagnosis.md`](docs/pin-coordinate-diagnosis.md).
- **Guides:** PowerPyx, PlayStationTrophies, TrueTrophies, GTA Base, Eurogamer, Rock Paper Shotgun, Red Bull Gaming, Mobalytics, PSNProfiles, and the r/GTA6 community — linked inside the app.
- Category icons are original artwork for this project.
- **Disclaimer:** Unofficial fan-made completion companion. Not affiliated with Rockstar Games or Take-Two Interactive. Free, no ads.
