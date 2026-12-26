# Pin Audit — Every Pin Cross-Checked (2026-12-26)

Full per-pin table: `pin-audit-all.pdf` / `pin-audit-all.csv` in the
workspace study folder (15,032 rows, one per original pin, including
merged duplicates). Regenerate with:

```
python3 scripts/audit-pins.py --original <pre-audit-tuples.json> \
  --places /path/to/places.json --repo . --out-dir <output-dir>
```

## Totals

| Originally correct? | Pins |
| --- | ---: |
| Yes | 4,432 |
| Approximate | 7,796 |
| Uncertain | 2,249 |
| No (corrected) | 555 |
| **Original total** | **15,032** |
| **Final total after merges** | **15,005** |

- **Yes** — game-files position, conversion exact, county and
  land/water plausible, no duplicate conflict.
- **Approximate** — position approximate by source declaration
  (external dataset, screenshot/description derived, or legacy);
  no other issue found. Coordinates were not fabricated or moved.
- **Uncertain** — plausible issue needing an in-game check
  (same-category pin within 16 m under a different name, land
  category far in water with no water indication, underwater pin
  sampling as land, county border reassignment). Kept as-is.
- **No** — definite error, corrected as below.

## Corrections

- **27 duplicate pins merged** with found-tick aliases and
  checklist/trophy/sub-item link transfer: 2 exact unnamed-building
  duplicates, 17 legacy duplicates of source pins (same category,
  ≤16 m, real name match), 8 legacy-legacy full-name duplicates
  (incl. the exact-coordinate lighthouse pair). Segment-prefix
  matches ("Top Fun Drones – …", card set names) are distinct
  items and were deliberately not merged.
- **529 county corrections** where explicit source area text
  contradicted the assigned county. The app polygons are coarse and
  overlapping; Capri/Hamlet/Watson Bay are Mariana County towns
  (shown under Leonida Keys), Ambrosia is in Leonard County, and
  Balsero is its own app county inside Vice City. Import now trusts
  explicit area text first, then guarded nearest-district text, then
  polygon. Runtime `getCountyForPin` trusts the stored county.
- **500 county reassignments by polygon** in border areas, flagged
  Uncertain in the table rather than claimed as definite fixes.
- No conversion errors and no approximate-flag errors were found:
  every non-legacy pin re-derives exactly from its source record
  via `logicalX = (gameX + 16384) / 32`,
  `logicalY = (16384 - gameY) / 32`. Icon anchor is the glyph centre.

## Land/water

Sampled against stitched gtadb z3 tiles with distance-to-land.
Water categories behave as expected (doubloons/treasure 100% in
water, underwater 98%, fishing 95%, meteorites 64%). Land-category
pins far in water are overwhelmingly genuine water content —
whales, shipwrecks, scuba pickups, lighthouses, ocean landmarks,
and the Burg Facility 1 underwater safe west of the Keys
(game-files exact; labelled "Safe (underwater facility)").
The remainder are flagged Uncertain per pin in the table.

## Limits

This is a data cross-check, not an in-game verification: approximate
source positions can still be off by a city block or more, and
Uncertain rows need checking in game. `docs/pin-check-10.md` lists
10 game-files pins across counties for spot-checking.

## Hard dedupe follow-up (2026-12-26)

Owner-approved hard dedupe (`scripts/dedupe-pins.mjs`, see
`docs/pin-dedupe-hard.md`): 654 legacy/approximate duplicates merged
into the nearest game-files exact pin in the same category
(complete-exact categories merge fully — cards 600→481, safes
376→342, flamingos 127→125, scoop 428→309, WAiNK 131→108; other
categories merge within 64 m one-to-one). Final total **14,343**
(5,147 exact, 9,196 approximate incl. 3,583 legacy), 780 aliases.
Yoga follow-up: 10 meditation spots + 1 alternate = 11 exact pins;
8 legacy duplicates (98–1,242 m off, Buckskin Swamp showed 5 pins
for 2 spots) merged by distinctive name into their exact spot.
Found ticks/favourites/overrides rewrite through aliases; no tick
deleted.

All-category follow-up (2026-12-26, `docs/pin-category-audit.md`):
184 legacy duplicates merged by distinctive name + distance cap,
exact course name (race/drone), same-lab rename (kittylab),
spot-category <=64 m, same-family <=64 m. Final total **14,159**
(5,147 exact, 9,012 approximate incl. 3,399 legacy), 964 aliases.
