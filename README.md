# GTA VI // OS — Platinum & 100% Completion Tracker

A futuristic Cyberpunk 2077-inspired companion web app for tracking **GTA VI 100% Story Completion** and **all 55 PlayStation 5 trophies**, featuring an interactive Leonida map, instant Google/Firebase cloud sync, synthesized Web Audio HUD sound effects, and automated regression testing.

**Live App:** https://nikunjsaraf-oss.github.io/GTA-6-Tracker/

---

## Key Features

- **Story 100% Checklist (`35` Weighted Requirements)** — Weighted to match the actual in-game menu (`Story & Tasks 77%`, `Exploration & Activities 20%`, `Discovery 3%`), official menu sort order, numerical counters, and granular sub-trackers (Drone Race vans, Shooting Range venues, WAiNK categories).
- **Platinum Trophy Tracker (`55` PS5 Trophies)** — Complete `1P / 2G / 6S / 46B` breakdown, Spoiler-Free blurring for hidden trophies, auto-sync from checklist progress, and automatic Platinum unlock when the other 54 trophies are earned.
- **Interactive Leonida Map** — Crisp multi-resolution `z=0..5` tiles powered by `gtadb.org` (`CC BY 4.0`), `64` calibrated pins, density-tiered overview clustering, route builder (including `Vault Loop`), custom pins, distance measurement, and XSS-safe rendering.
- **Complete Guides & Save Strategy** — Chronological Story 100% and Platinum walkthroughs, plus a 15-slot manual save plan.
- **Instant Firebase Cloud Sync** — Sign in once with Google to sync progress, notes, pins, and preferences instantly across phone, tablet, and desktop. (Sign-out immediately wipes in-memory state for account safety.)
- **Global Search (`⌘K`)** — Searches trophies, checklist items, all `64` map pins, guides, save notes, and research sources.
- **Cyberpunk 2077 HUD Theme & Web Audio SFX** — Chamfered Night City styling (Dark & Light modes), smooth scroll-reveal motion, and zero-dependency synthesized UI sound effects with a quick-mute toggle.
- **Backups & Print** — Export/import validated JSON backups and generate a printable PDF summary of remaining requirements.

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
│   ├── layout/         # Navigation rail, command header, Global Search (⌘K)
│   ├── map/            # Leaflet map, category sidebar, route builder
│   ├── missables/      # 15-slot manual save strategy & safeguard notes
│   ├── planner/        # Post-story cleanup optimizer by region
│   ├── session/        # Live session timer & Quick-Reference modal
│   ├── settings/       # Cloud Sync card, preferences, SFX test, backup/reset
│   └── trophies/       # All 55 PS5 trophies with spoiler controls
├── constants/          # Shared version / cache identifiers
├── data/               # Structured static game data & gtadb-calibrated pins
├── hooks/              # Tracker state engine & instant cloud sync hook
├── lib/                # Firebase Auth & Cloud Firestore client wrapper
├── types/              # TypeScript blueprints for all data structures
└── utils/              # Progress math, auto-sync, sanitizer, formatters, SFX
tests/
├── regression.ts       # 27+ automated data, math, security & stress tests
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

# Run automated regression & security tests
npm test

# Build for production
npm run build

# Preview production build locally
npm run preview
```

GitHub Actions (`.github/workflows/deploy.yml`) automatically runs `npm run typecheck`, `npm test`, and `npm run build` before deploying to GitHub Pages on every push to `main`.

---

## Security & Privacy Notes

- **Cloud Access:** Protected by strict owner-only Firestore rules (`firestore.rules`) — only the signed-in owner can read, create, update, or delete `/users/{uid}`. Collection listing is disabled.
- **Browser Hardening:** Active Content-Security-Policy (`CSP`), `Referrer-Policy: strict-origin-when-cross-origin`, XSS escaping on Leaflet tooltips/icons and print HTML, strict import validation (`2 MB` backup cap, `1 MB` pin-pack cap), and Service Worker MIME/`response.type === 'basic'` guards.
- **Audit Reports:** See [`docs/qa-security-report.md`](docs/qa-security-report.md) and [`docs/infosec-audit-report.md`](docs/infosec-audit-report.md). `npm audit` reports `0 vulnerabilities`.

---

## Credits & Attribution

- **Interactive Map Tiles & Landmark Coordinates:** [`gtadb.org`](https://map.gtadb.org/) & contributors (`CC BY 4.0` — see `public/map/gtadb/LICENSE-CC-BY-4.0.txt`).
- **Trophy & Completion Guides:** PowerPyx, PlayStationTrophies, TrueTrophies, GTA Base, Eurogamer, Rock Paper Shotgun, Red Bull Gaming, Mobalytics, PSNProfiles, and the `r/GTA6` community (all linked directly inside the app).
- **Disclaimer:** Unofficial fan-made completion companion. Not affiliated with Rockstar Games or Take-Two Interactive.
