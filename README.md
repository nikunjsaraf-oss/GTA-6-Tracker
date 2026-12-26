# GTA VI Tracker — Platinum & 100% Completion Companion

A modern, open-source companion web app for tracking **GTA VI 100% Story Completion** and **all 55 PlayStation 5 trophies**, featuring an interactive Leonida map, **9 customizable visual themes**, instant Google/Firebase cloud sync with Stale-While-Revalidate instant reload, synthesized Web Audio HUD sound effects, and automated regression testing.

**Live App:** https://gta-6-tracker.nikk22.workers.dev/ *(hosted on Cloudflare Workers)*  
**Creator:** Nikunj Saraf — [Instagram (@nikunj.saraf.22)](https://www.instagram.com/nikunj.saraf.22/) · [GitHub](https://github.com/nikunjsaraf-oss)

---

## Key Features

- **Story 100% Checklist (`35` Weighted Requirements)** — Weighted to match the actual in-game menu (`Story & Tasks 77%`, `Exploration & Activities 20%`, `Discovery 3%`), official menu sort order, numerical counters, and granular sub-trackers (Drone Race vans, Shooting Range venues, WAiNK categories).
- **Platinum Trophy Tracker (`55` PS5 Trophies)** — Complete `1P / 2G / 6S / 46B` breakdown, Spoiler-Free blurring for hidden trophies, auto-sync from checklist progress, and automatic Platinum unlock when the other 54 trophies are earned.
- **Interactive Leonida Map** — Crisp multi-resolution `z=0..5` tiles powered by `gtadb.org` (`CC BY 4.0`), **`15,032` pins** (GTA6Help `places.json` import — flamingos, cards, WAiNK, meteorites, ATMs, bus stops, food, fuel, transit, landmarks and more — merged with the previous dataset so found-ticks and checklist links survive; CC BY 4.0 open data, see `docs/pin-coordinate-diagnosis.md`), **7-county filter**, camera + filter persistence, single-canvas viewport-culled rendering, plain count clustering when 150+ pins are on screen, and Vault/Drone route loops.
- **9 Complete Visual Themes + Apple-Grade Liquid Glass System** — Switch seamlessly in Settings between **Cyberpunk**, **GTA VI**, **Super Mario**, **Pixelated (8-Bit)**, **Synthwave**, **Terminal (CRT)**, **Professional**, **Standard**, and **Minimalistic**, plus a frosted-glass **Component Gallery**, **S/M/L text scaling**, **High Contrast**, and **Reduced Transparency** modes.
- **One-Thumb Play Mode & Co-Pilot Dashboard** — Dedicated `>=56px` touch targets with wake-lock & Undo strip, **Next Best Thing** ROI hero card, **Almost There** trophies, Weekly Pace / Platinum ETA forecast, **1080×1920 PNG Share Card**, and **per-tab scroll position restoration**.
- **Instant Firebase Cloud Sync + Durable Guest Safety** — Sign in once with Google to sync instantly across devices (with SWR instant reload cache and merge-conflict resolution when transitioning from Guest Mode).
- **Fuzzy Trie `⌘K` Search & Mobile-First Navigation** — Typo-tolerant Trie + inverted index + bounded Levenshtein search with recent queries, animated mobile drawer, safe-area-aware bottom dock, and lazy-loaded route bundles.
- **Security, Legal & Testing** — Bounded Service Worker tile cache (`max 2,500` tiles), strict CSP + `COOP` headers, RFC 9116 `/.well-known/security.txt`, versioned in-app **Legal & Policies** center, and **53 regression + 24 unit/fuzz/component + Playwright E2E/axe checks** (see `docs/security-audit.md`, `docs/release-runbook.md`, `CHANGELOG.md`) (see [`docs/dsa-benchmarks.md`](docs/dsa-benchmarks.md)).
- **Complete Guides & Save Strategy** — Chronological Story 100% and Platinum walkthroughs, plus a 15-slot manual save plan.
- **Backups, Print & SEO** — Validated JSON backup export/import, printable PDF summary of remaining requirements, Service Worker update notifications, Open Graph preview banner, `robots.txt`, `sitemap.xml`, and JSON-LD structured data.

---

## Architecture Overview

```text
src/
├── components/
│   ├── checklist/      # Story 100% checklist + granular sub-trackers
│   ├── common/         # Shared HUD badges, modals, progress rings, scroll reveal
│   ├── dashboard/      # Hero command center + SVG progress charts
│   ├── guides/         # Story 100% & Platinum walkthrough guides
│   ├── journal/        # Session journal, activity history, dual-credit items
│   ├── layout/         # Navigation rail, command header, mobile drawer, Global Search (⌘K)
│   ├── map/            # Leaflet map, filters panel, view sheet
│   ├── missables/      # 15-slot manual save strategy & safeguard notes
│   ├── planner/        # Post-story cleanup optimizer by region
│   ├── session/        # Live session timer & Quick-Reference modal
│   ├── settings/       # Cloud Sync card, 9-theme gallery, SFX test, backup/reset
│   └── trophies/       # All 55 PS5 trophies with spoiler controls
├── constants/          # Visual theme catalog (9 themes) & version/cache identifiers
├── data/               # Structured static game data & gtadb-calibrated pins
├── hooks/              # Tracker state engine & instant cloud sync hook
├── lib/                # Firebase Auth & Cloud Firestore client wrapper
├── types/              # TypeScript blueprints for all data structures
└── utils/              # Progress math, auto-sync, sanitizer, SWR cache, formatters, SFX
public/
├── _headers            # Cloudflare Workers security headers & edge cache rules
├── apple-touch-icon.png # 180x180 iOS Home Screen icon
├── icon-192.png        # 192x192 PWA icon
├── icon-512.png        # 512x512 PWA splash icon
├── og-image.jpg        # 1200x630 Open Graph / social preview banner
├── robots.txt          # Search engine crawl directive
├── sitemap.xml         # XML sitemap for Google Search Console & Bing
└── sw.js               # Service Worker (map tile caching + update alerts)
tests/
├── regression.ts       # 28 automated data, math, theme, security & stress tests
└── run.mjs             # Zero-dependency Vite + Node test runner
docs/
├── qa-security-report.md
└── infosec-audit-report.md
```

---

## Local Development

```bash
# Install dependencies
npm install

# Start local dev server
npm run dev

# Typecheck
npm run typecheck

# Run automated regression, DSA & security tests (38/38)
npm test

# Build for production
npm run build

# Preview production build locally
npm run preview
```

Production deployment runs automatically on **Cloudflare Workers (Static Assets)** via `wrangler.jsonc` (build command: `npm run build`, deploy command: `npx wrangler deploy`). GitHub Actions (`.github/workflows/ci.yml`) runs `npm run typecheck`, `npm test`, and `npm run build` as a quality gate on every push and pull request.

---

## Security & Privacy Notes

- **Cloud Access:** Protected by strict owner-only Firestore rules (`firestore.rules`) — only the signed-in owner can read, create, update, or delete `/users/{uid}`. Collection listing is disabled.
- **Browser Hardening:** Active HTTP security headers (`public/_headers` on Cloudflare Workers: `CSP`, `HSTS`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`, `Referrer-Policy`), defense-in-depth `<meta>` CSP, XSS escaping on Leaflet tooltips/icons and print HTML, strict import validation (`2 MB` backup cap, `1 MB` pin-pack cap), and Service Worker MIME/`response.type === 'basic'` guards.
- **Audit Reports:** See [`docs/qa-security-report.md`](docs/qa-security-report.md) and [`docs/infosec-audit-report.md`](docs/infosec-audit-report.md). `npm audit` reports `0 vulnerabilities`.

---

## Credits & Attribution

- **Creator & Maintainer:** Nikunj Saraf — [Instagram (@nikunj.saraf.22)](https://www.instagram.com/nikunj.saraf.22/) · [GitHub](https://github.com/nikunjsaraf-oss)
- **Interactive Map Tiles & Landmark Coordinates:** [`gtadb.org`](https://map.gtadb.org/) & contributors (`CC BY 4.0` — see `public/map/gtadb/LICENSE-CC-BY-4.0.txt`).
- **Trophy & Completion Guides:** PowerPyx, PlayStationTrophies, TrueTrophies, GTA Base, Eurogamer, Rock Paper Shotgun, Red Bull Gaming, Mobalytics, PSNProfiles, and the `r/GTA6` community (all linked directly inside the app).
- **Disclaimer:** Unofficial fan-made completion companion. Not affiliated with Rockstar Games or Take-Two Interactive.
