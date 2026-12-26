# Changelog

## Unreleased — 2026-12-26
- Redundancy removal/merge: deleted Gallery, Planner, Play tab (wake-lock+undo moved to Fast), Session drawer/Reference modal (cheat-sheet now Guides → Reference), Home analytics charts/Weekly Pace; Guides absorbs Saves, Journal notes/history embedded on Home (data unchanged), Settings simplified to one Light/Dark/System picker (stored visual theme preserved); unused workerPool/stateDiff utils removed. 6 bottom tabs, 9 sections; legacy tab deep-links redirect.
- On-device Coach engine (no LLM/API/server, offline): live ETA 100%/Platinum from learned pace per category, fatigue/burnout detection forcing chill chunks, alerts (missable, county nearly done, trophy close, inefficient grind), session plan; Coach card Home/Fast, county focus Sweep, Settings toggle.
- County Sweep tab (7th bottom tab): county-wise checklist south→north over all 14,159 pins except main missions, next-stop nearest remaining, hide-done/search/category filter, per-item map button, missables first, resume persisted; ticks write through the same shared state as Map/100%/Fast (no duplicate state). Fast tab rebuilt as one-task anti-burnout coach. Page zoom banned on all tabs (map pinch zooms map only).
- Yoga/meditation pins deduped 19 → 11 (10 spots + 1 alternate; legacy duplicates up to 1,242 m off merged by name into exact spots, ticks via aliases). All-category pin audit: 184 further legacy duplicates merged by distinctive name/course/lab/spot rules (drone 90→52, race 78→62, kittylab 32→19, encounter 903→856), total 14,159; see docs/pin-category-audit.md. Map pins hard-deduped 15,005 → 14,343: legacy/approximate duplicates merged into nearest game-files exact pin (cards 481, safes 342, flamingos 125), ticks preserved via aliases. See docs/pin-dedupe-hard.md.
- Map UX overhaul: filter drawer as legend (icon-rail scrollspy, All/100%/Trophies
  tabs, ONLY/ALL solo, group eye+collapse, marker list expander, saved filter sets,
  hide-found footer, half-height sheet), persistent top search with fly-to + isolate,
  pin detail prev/next + favourite + big found toggle, curated default layers,
  persisted filters/favourites, marker opacity + clustering toggle, deep-link
  category/camera URL state.
- Map data: 505 → 9,011 pins (collectibles + remaining categories, CC BY 4.0 open data).
- Fix: land pins rendering in water (overlap spiral/cluster centroid), clearRect E2E flake.
- Dependabot: setup-node/checkout v7, lucide-react 1.95, vite 8.4.5.
- Production checklist: .nvmrc Node 22, README counts, SBOM refresh, owner actions doc.

## 1.2.0 — 2026-12-25
- Testing: vitest+coverage, Playwright E2E+axe in CI, rules-static gate, benchmarks.
- Security/legal: Terms of Use added, SBOM script, Dependabot, security audit pack,
  npm audit CI gate.
- Release: version alignment, coverage/ removed from git, release runbook.
- Includes prior overhaul: Liquid Glass UI, Fast 100% tab, 505 map pins, county filter,
  guest persistence/merge, scroll restoration, DSA engine.

## 1.1.0 — 2026-12-25
- Multi-phase overhaul (UI, map, Play Mode, legal, DSA utilities).

## 1.0.31 — 2026-12-24
- Pre-overhaul baseline.
