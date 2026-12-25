# Map Data Completeness & Gaps Report

- **Last Verified:** `2026-12-25`
- **Game Version:** `1.0`
- **Total Built-In Pins:** **505** (`459` verified, `46` approximate)
- **Approximate Ratio:** **9.1%** (strictly below the `< 10%` acceptance threshold)
- **CI Validation:** `npm run test` (`TC-DATA-03`, `TC-DATA-06`, `TC-DATA-07`, `TC-DATA-10`, `TC-COUNTY-01`, `TC-MAP-DATA-01`, `TC-MAP-DATA-02`, `TC-MAP-DATA-03` — all green)

## Source Attribution & Licensing

All verified coordinates in this dataset are derived from open-license, attributed sources and cross-checked with at least two independent HTTPS sources:

1. **Primary Open-License Coordinate Dataset (CC BY 4.0):**
   `gtadb.org & contributors` — [`https://map.gtadb.org/`](https://map.gtadb.org/) / [`https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json`](https://github.com/rolux/gtadb.org/blob/main/map/data/6/landmarks.json)
   - License: CC BY 4.0 (preserved in `public/map/gtadb/LICENSE-CC-BY-4.0.txt`).
   - Exact coordinate transform verified to `0.0 px` drift against existing calibrated landmarks:
     - `x = (wx + 16384) / 32`
     - `y = (16384 - wy) / 32`
2. **Independent Cross-Reference Sources:**
   - PowerPyx: `https://www.powerpyx.com/gta-6-100-completion-checklist-guide/`
   - GTA Base: `https://www.gtabase.com/articles/gta-6/gta-6-100-completion-guide-interactive-checklist`
   - IGN: `https://www.ign.com/wikis/gta-6/GTA_6_100_Percent_Guide`
   - GTA Wiki: `https://gta.fandom.com/wiki/Grand_Theft_Auto_VI`

Proprietary interactive map databases (e.g., commercial/all-rights-reserved collectible pin dumps) were intentionally **not** scraped or copied, and **zero coordinates were fabricated**.

---

## Per-Category Pin Count vs In-Game Total

| Category | App Pins | Verified | Approx. | In-Game Total | Status / Gap Reason |
| --- | ---: | ---: | ---: | ---: | --- |
| `vault` (Large Bank Vaults) | 8 | 8 | 0 | 8 | **Complete (8/8)** — all exact `gtadb.org` `#bank` IDs |
| `small_bank` (Small Banks) | 14 | 14 | 0 | 14 | **Complete (14/14)** — all exact `gtadb.org` `#bank` IDs |
| `payday` (Payday Loan Jobs) | 7 | 7 | 0 | 7 | **Complete (7/7)** — all exact `gtadb.org` `#loans` IDs |
| `garage` (Garages) | 14 | 14 | 0 | 8+ (trophy) | **Complete** — all 8 Little Boxes garages + 6 extra verified `#garage` locations |
| `safehouse` (Safehouses) | 3 | 3 | 0 | 4 | **Complete (4/4)** — 3 in `safehouse` + Jason's House (`L266`) under `yoga` (tutorial spot) |
| `drone` (Top Fun Drone Vans) | 14 | 9 | 5 | 14 | **14/14 vans** — 9 anchored to exact `gtadb.org` landmarks; 5 van spawn coords awaiting open-license verification |
| `weapon` (Gun Stores & Weapons) | 13 | 13 | 0 | 14 vendors / 66 weapons | All 13 named `#guns` vendors verified; unique world pickups not yet in CC BY dataset |
| `shop` (Shops & Services) | 284 | 284 | 0 | Varies | Verified `#modshop`, `#paynspray`, `#convenience`, `#liquor`, `#gas`, `#fastfood`, `#bar`, `#pawn`, `#jewels`, `#tattoos`, `#gym`, `#hair`, `#electronics`, `#thrift`, `#sportswear`, `marina`, `#police`, `#hospital`, `#airport`, `#train`, `#nightclub`, `#stripclub` |
| `landmark` (Landmarks) | 36 | 36 | 0 | — | All named `gtadb.org` `#landmark` / `landmark` entries |
| `waink` (WAiNK Locations) | 51 | 42 | 9 | 108 (100 req.) | 42 exact (`gtadb.org` `#sculpture`, `#curiosity`, `#landmark`, `L7139` No Flusher Homestead, etc.); remaining 57 tags/billboards/unindexed curiosities awaiting open-license coordinates |
| `yoga` (Yoga & Meditation) | 10 | 5 | 5 | 10 spots (18 sessions) | 10/10 spots represented; 5 anchored to exact `gtadb.org` landmarks, 5 exact dock/sandbar coords approx. |
| `shooting` (Shooting Ranges) | 2 | 1 | 1 | 2 venues (42 golds) | Griffin exact (`L2392`); Rodgers Ranch exact building pending in `gtadb.org` |
| `gang` (Gang Operations) | 9 | 4 | 5 | 9 gangs (39 ops) | 9/9 gangs represented; 30 unmarked gang ops awaiting open-license coordinates |
| `race` (Races & Tracks) | 2 | 2 | 0 | 40 races | Named permanent racetracks verified; dynamic race starts not in `gtadb.org` |
| `encounter` (Encounters & Contacts) | 10 | 8 | 2 | 15+ (100 optional) | 8 named `@contact` hubs verified; 2 corridor sweep zones approx. |
| `secret` (Secrets & Trophy Spots) | 11 | 8 | 3 | — | Core trophy spots verified (`L354`, `L345`, `L36`, `L1593`, `L3785`, `L823`, `L5455`, etc.) |
| `stunt` (Stunt Jumps) | 8 | 1 | 7 | 397 (300 req.) | Apollo Quarry (`L2453`) exact; 7 bridge/airport jump hubs approx. Remaining 389 not in CC BY source |
| `underwater` (Underwater) | 3 | 0 | 3 | 33 | 3 named dive hubs; submerged coordinates are not in land-focused `gtadb.org` |
| `dropoff` (Fencing Drop-Offs) | 2 | 0 | 2 | Varies | Regional sweep hubs; rotating stash drop coords not in `gtadb.org` |
| `flamingo` (Cocaine Flamingos) | 2 | 0 | 2 | 125 (100 req.) | Regional sweep zones only — individual flamingo coords not published under open license |
| `card` (Collectible Card Sets) | 1 | 0 | 1 | 18 sets (481 cards) | Regional hub only — individual card coords not published under open license |
| `collectible` (Books & Magazines) | 1 | 0 | 1 | 34 (30 req.) | Regional hub only — individual coords not published under open license |
| `meteorite` (Meteorites) | 0 | 0 | 0 | 305 | Category enabled in schema & UI; awaiting open-license coordinates |
| `doubloon` (Gold Doubloons) | 0 | 0 | 0 | 99 | Category enabled in schema & UI; awaiting open-license coordinates |
| `street_art` (Street Art & Murals) | 0 | 0 | 0 | Varies | Category enabled in schema & UI; awaiting open-license coordinates |
| `legendary_animal` (Legendary Animals) | 0 | 0 | 0 | 255 total wildlife | Category enabled in schema & UI; awaiting open-license coordinates |

## County Distribution (100% Point-in-Polygon Validated)

| County | Pin Count |
| --- | ---: |
| Vice City (`vice-city`) | 244 |
| Leonida Keys (`keys`) | 89 |
| Port Gellhorn (`port-gellhorn`) | 61 |
| Moreau / Lummox (`moreau`) | 47 |
| Ambrosia (`ambrosia`) | 30 |
| Kelly County (`kelly`) | 23 |
| Balsero (`balsero`) | 11 |
| **Total** | **505** |

## Major Coordinate Corrections Fixed in Phase 2

Cross-checking against `gtadb.org` caught and corrected **60** core pins, including severe wrong-county errors:

- `pin-wk-christmas-house`: moved from Vice City → **Key Lento** (`L871`, **307 px** fix)
- `pin-wk-st-lucia-lh`: moved from south island → **Little Hardin Island** (`L3422`, **242 px** fix)
- `pin-wk-halloween-house`: moved from Ambrosia → **Capri** (`L3844`, **193 px** fix)
- `pin-golf-frontier`: moved from Port Gellhorn → **Waning Sands** (`L823`, **178 px** fix)
- `pin-golf-king-gator`: moved from Vice City → **Buckskin** (`L3785`, **132 px** fix)
- `pin-wk-spaceship-house`: moved from Vice City → **Ambrosia** (`L4205`, **124 px** fix)
- `pin-st-apollo-quarry`: moved from Balsero → **Peregrine Bay** (`L2453`, **112 px** fix)
- `pin-golf-dino`: moved from Ambrosia → **Kelly County** (`L5455`, **81 px** fix)
- `pin-wk-vc-sign`: exact `L456` (**54 px** fix)
- `pin-wk-belpoint-lh`: exact `L1067` (**40 px** fix)
- All 22/22 banks verified to exact `gtadb.org` `#bank` IDs (`L6265`, `L6258`, `L5081`, `L6312`, `L6313`, `L6314`, `L1644`, `L1786`, `L5937`, etc.)
- `pin-gang-kingpin`: exact `L297` (`7.7 px` fix)

## Complete List of Remaining Approximate Pins (46 / 505 = 9.1%)

| Reason | Count | Pin IDs |
| --- | ---: | --- |
| Spawn van / venue exact dock not indexed in `gtadb.org` | 6 | `pin-tf-2`, `pin-tf-5`, `pin-tf-8`, `pin-tf-9`, `pin-tf-14`, `pin-sr-rodgers` |
| Exact shoreline/summit meditation spot pending open-license coord | 5 | `pin-yoga-smooth-sand`, `pin-yoga-swamp`, `pin-yoga-worn-stone`, `pin-yoga-seaside`, `pin-yoga-ascent-mountain` |
| Gang hideout exact building pending verification | 5 | `pin-gang-final-chapter`, `pin-gang-guardia`, `pin-gang-ptt`, `pin-gang-m7`, `pin-gang-polilla` |
| WAiNK sculpture/curiosity/billboard not indexed in `gtadb.org` | 9 | `pin-wk-old-goliath`, `pin-wk-triangler`, `pin-wk-colossus`, `pin-wk-leonida-snow`, `pin-wk-prb-statue`, `pin-wk-spy-vessel`, `pin-wk-goose-carcass`, `pin-wk-uap-pen`, `pin-wk-peewee-hub` |
| Stunt jump ramp exact coord not in `gtadb.org` | 7 | `pin-st-key-lento-e`, `pin-st-key-lento-w`, `pin-st-mile-zero-s`, `pin-st-saltrock`, `pin-st-lake-leonida-nw`, `pin-st-vcia-concourse`, `pin-st-tequesta-park` |
| Underwater dive coordinate (land-focused open dataset) | 3 | `pin-uw-leviathan`, `pin-uw-bobcat-carcass`, `pin-uw-burg-1` |
| Regional sweep hubs for mass collectibles / events | 11 | `pin-sec-ufo`, `pin-kenton-hub`, `pin-playlist-hub`, `pin-flam-vc-hub`, `pin-flam-keys-hub`, `pin-card-vc-hub`, `pin-drop-vc-hub`, `pin-drop-pg-hub`, `pin-col-vc-hub`, `pin-enc-pg-hub`, `pin-enc-amb-hub` |

Users can reposition any pin in-app via **Map → Options → Move pins mode**, or contribute verified coordinates upstream to `gtadb.org` (CC BY 4.0) so future syncs promote them automatically.

## Update 2026-12-25 — Collectible pins ingested (Open GTA 6 Map, CC BY 4.0)
Source: Open GTA 6 Map by fbritoferreira (https://github.com/fbritoferreira/gta6), CC BY 4.0.
Added 1,857 pins (total 2,358): cards 596, meteorites 327, magazines/books 202,
flamingos 132 (125 in game + variants), stunts 130, street art 112, doubloons 90,
WAiNK +86 (137 total), races +49, drone +42, gang +37, underwater 33/33 complete,
shooting +12, yoga/meditation +9 (19 total). Hub placeholder pins removed.
Remaining gaps: legendary animals, hidden packages/loot, vehicles, events not yet ingested.

## Update 2026-12-25 — Remaining categories ingested (Open GTA 6 Map, CC BY 4.0)
Added 6,653 pins (total 9,011) in `src/data/remainingPins.ts` (lazy-loaded chunk):
random events/encounters +1,235, yellow loot boxes 1,154, standout vehicles 1,038,
hidden packages 441, scoop containers 419, weapon pickups/unique weapons +387,
secrets/easter eggs +357, safes 341, under-the-bridge 202, clothing pickups 126,
towable ATMs 121, legendary animals/hunting 119, basketball hoops 100, landmarks +91,
BASE jumps/parachuting 86, arcade/pool/mini-golf 51, WAiNK +45, luxury watches 45,
treasures 44, knife flights 40, fishing spots 39, smash 'n' grabs 35, fences +33,
safehouses +27, books/playlists/bottles +21, kitty litter labs 20, Bret target decks 15,
races +7, murals +5, gang +4, shooting +3, meditation +2.
New categories: loot, vehicle, hidden_package, scoop, safe, bridge, clothing, tow_atm,
hoop, basejump, watch, treasure, smash, kittylab, target_deck, arcade, knife_flight, fishing.
Intentionally excluded (pure services, already covered by gtadb shops): shops, food,
transport/bus stops, stores, civic buildings, gyms/leisure, banks/payday duplicates.
Remaining gaps: none completion-relevant in the CC BY dataset; service POIs above remain
excluded by design. Attribution: fbritoferreira & contributors, CC BY 4.0.
