# Hard Pin Dedupe (2026-12-26)

Owner-approved. Exact game-files pins are anchors; legacy/approximate
duplicates merge into the nearest exact pin in the same category.

- Complete-exact categories (card, safe, flamingo, scoop, meteorite, waink, bridge, stunt, watch, underwater, fishing, gang, dropoff, street_art, arcade):
  every legacy/approximate pin merges (the exact set is the full
  finite set, e.g. cards 481, safes 342, flamingos 125, WAiNK 108).
- Other categories: merge only within 64 game metres of an exact pin,
  one-to-one greedy by distance.
- Categories with no exact pins are untouched; approximate pins with
  no exact counterpart stay flagged Approximate.
- Removed pins become `PIN_ID_ALIASES`; stored found-ticks,
  favourites and pin overrides rewrite through aliases on map load,
  and checklist/trophy/sub-item links transfer to the survivor.

| | Pins |
| --- | ---: |
| Before | 15005 |
| Merged duplicates | 654 |
| **After** | **14351** |
| Exact (game-files) | 5147 |
| Approximate (incl. 3591 legacy) | 9204 |
| Aliases total | 772 |

| Category | Before | After | Merged |
| --- | ---: | ---: | ---: |
| landmark | 5033 | 5033 | 0 |
| loot | 1130 | 1130 | 0 |
| encounter | 1058 | 903 | 155 |
| vehicle | 1045 | 1006 | 39 |
| card | 600 | 481 | 119 |
| transit | 445 | 445 | 0 |
| scoop | 428 | 309 | 119 |
| hidden_package | 427 | 427 | 0 |
| weapon | 409 | 386 | 23 |
| food | 392 | 392 | 0 |
| safe | 376 | 342 | 34 |
| meteorite | 333 | 305 | 28 |
| secret | 240 | 238 | 2 |
| shop | 238 | 228 | 10 |
| collectible | 223 | 209 | 14 |
| bridge | 213 | 202 | 11 |
| atm | 210 | 210 | 0 |
| fuel | 183 | 183 | 0 |
| stunt | 138 | 130 | 8 |
| waink | 131 | 108 | 23 |
| tow_atm | 128 | 128 | 0 |
| flamingo | 127 | 125 | 2 |
| clothing | 122 | 122 | 0 |
| legendary_animal | 121 | 121 | 0 |
| street_art | 118 | 117 | 1 |
| hoop | 100 | 100 | 0 |
| doubloon | 99 | 99 | 0 |
| drone | 91 | 90 | 1 |
| arcade | 89 | 72 | 17 |
| race | 80 | 78 | 2 |
| basejump | 78 | 78 | 0 |
| garage | 71 | 70 | 1 |
| airport | 66 | 66 | 0 |
| treasure | 49 | 42 | 7 |
| watch | 48 | 39 | 9 |
| gang | 48 | 40 | 8 |
| underwater | 41 | 33 | 8 |
| knife_flight | 40 | 40 | 0 |
| fishing | 39 | 34 | 5 |
| kittylab | 32 | 32 | 0 |
| dropoff | 28 | 21 | 7 |
| yoga | 20 | 19 | 1 |
| smash | 20 | 20 | 0 |
| parking | 16 | 16 | 0 |
| shooting | 16 | 16 | 0 |
| target_deck | 15 | 15 | 0 |
| small_bank | 14 | 14 | 0 |
| gym | 10 | 10 | 0 |
| vault | 8 | 8 | 0 |
| playlist | 7 | 7 | 0 |
| payday | 7 | 7 | 0 |
| safehouse | 5 | 5 | 0 |
