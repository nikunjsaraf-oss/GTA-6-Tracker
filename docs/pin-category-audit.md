# Pin Category Audit — All Categories (2026-12-26)

Every category audited like yoga. Sources: GTA6Help places.json
(CC BY 4.0; upstream Open GTA 6 Map / gtadb CC BY 4.0, GTAVIMap
reuse terms). No GTAbase pins or assets used. Exact = game-files
verification; approximate = source-flagged approximate; legacy =
pre-GTA6Help dataset kept to preserve found ticks.

Findings: complete-exact categories (card 481, safe 342, flamingo
125, scoop 309, meteorite 305, waink 108, bridge 202, stunt 130,
watch 39, underwater 33, fishing 34, gang 40, dropoff 21,
street_art 117, arcade 72, yoga 11) were already exact-only.
Legacy pins elsewhere are mostly genuine content the source lacks
(vehicle spawns, weapon pickups, loot, stashes, scuba gear), and
distinct items co-locate within 64 m, so any-name near merging is
wrong there. Duplicates merged only by distinctive name + distance
cap, exact course name (race/drone), same-lab rename (kittylab),
spot-category <=64 m (encounter/secret/landmark), or same-family
<=64 m (loot/hidden_package). Removed pins alias to survivors;
found ticks/favourites/checklist links preserved.

Merges this pass: 184 (exact course name: 54; same spot <=64m: 23; distinctive name match: 27; same-family <=64m: 35; same lab renamed: 13).
Total 14343 -> 14159; exact 5147;
approximate 9012 (incl. 3399 legacy);
aliases 964.

| Category | Before | Exact | Approx | Legacy | After | Exact | Approx | Legacy | Merged |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| landmark | 5033 | 0 | 5033 | 26 | 5023 | 0 | 5023 | 16 | 10 |
| loot | 1130 | 0 | 1130 | 890 | 1096 | 0 | 1096 | 856 | 34 |
| vehicle | 1006 | 84 | 922 | 914 | 1000 | 84 | 916 | 908 | 6 |
| encounter | 903 | 511 | 392 | 392 | 856 | 511 | 345 | 345 | 47 |
| card | 481 | 481 | 0 | 0 | 481 | 481 | 0 | 0 | 0 |
| transit | 445 | 435 | 10 | 0 | 445 | 435 | 10 | 0 | 0 |
| hidden_package | 427 | 0 | 427 | 366 | 423 | 0 | 423 | 362 | 4 |
| food | 392 | 392 | 0 | 0 | 392 | 392 | 0 | 0 | 0 |
| weapon | 386 | 25 | 361 | 358 | 385 | 25 | 360 | 357 | 1 |
| safe | 342 | 342 | 0 | 0 | 342 | 342 | 0 | 0 | 0 |
| scoop | 309 | 309 | 0 | 0 | 309 | 309 | 0 | 0 | 0 |
| meteorite | 305 | 305 | 0 | 0 | 305 | 305 | 0 | 0 | 0 |
| secret | 238 | 30 | 208 | 171 | 230 | 30 | 200 | 163 | 8 |
| shop | 228 | 139 | 89 | 3 | 228 | 139 | 89 | 3 | 0 |
| atm | 210 | 210 | 0 | 0 | 210 | 210 | 0 | 0 | 0 |
| collectible | 209 | 144 | 65 | 59 | 208 | 144 | 64 | 58 | 1 |
| bridge | 202 | 202 | 0 | 0 | 202 | 202 | 0 | 0 | 0 |
| fuel | 183 | 183 | 0 | 0 | 183 | 183 | 0 | 0 | 0 |
| stunt | 130 | 130 | 0 | 0 | 130 | 130 | 0 | 0 | 0 |
| tow_atm | 128 | 128 | 0 | 0 | 128 | 128 | 0 | 0 | 0 |
| flamingo | 125 | 125 | 0 | 0 | 125 | 125 | 0 | 0 | 0 |
| clothing | 122 | 0 | 122 | 113 | 122 | 0 | 122 | 113 | 0 |
| legendary_animal | 121 | 0 | 121 | 119 | 119 | 0 | 119 | 117 | 2 |
| street_art | 117 | 117 | 0 | 0 | 117 | 117 | 0 | 0 | 0 |
| waink | 108 | 108 | 0 | 0 | 108 | 108 | 0 | 0 | 0 |
| hoop | 100 | 100 | 0 | 0 | 100 | 100 | 0 | 0 | 0 |
| doubloon | 99 | 99 | 0 | 0 | 99 | 99 | 0 | 0 | 0 |
| drone | 90 | 41 | 49 | 49 | 52 | 41 | 11 | 11 | 38 |
| basejump | 78 | 25 | 53 | 53 | 78 | 25 | 53 | 53 | 0 |
| race | 78 | 45 | 33 | 33 | 62 | 45 | 17 | 17 | 16 |
| arcade | 72 | 72 | 0 | 0 | 72 | 72 | 0 | 0 | 0 |
| garage | 70 | 60 | 10 | 4 | 68 | 60 | 8 | 2 | 2 |
| airport | 66 | 0 | 66 | 0 | 66 | 0 | 66 | 0 | 0 |
| treasure | 42 | 7 | 35 | 3 | 40 | 7 | 33 | 1 | 2 |
| knife_flight | 40 | 40 | 0 | 0 | 40 | 40 | 0 | 0 | 0 |
| gang | 40 | 40 | 0 | 0 | 40 | 40 | 0 | 0 | 0 |
| watch | 39 | 39 | 0 | 0 | 39 | 39 | 0 | 0 | 0 |
| fishing | 34 | 34 | 0 | 0 | 34 | 34 | 0 | 0 | 0 |
| underwater | 33 | 33 | 0 | 0 | 33 | 33 | 0 | 0 | 0 |
| kittylab | 32 | 0 | 32 | 13 | 19 | 0 | 19 | 0 | 13 |
| dropoff | 21 | 21 | 0 | 0 | 21 | 21 | 0 | 0 | 0 |
| smash | 20 | 20 | 0 | 0 | 20 | 20 | 0 | 0 | 0 |
| parking | 16 | 0 | 16 | 0 | 16 | 0 | 16 | 0 | 0 |
| shooting | 16 | 15 | 1 | 1 | 16 | 15 | 1 | 1 | 0 |
| target_deck | 15 | 0 | 15 | 15 | 15 | 0 | 15 | 15 | 0 |
| small_bank | 14 | 14 | 0 | 0 | 14 | 14 | 0 | 0 | 0 |
| yoga | 11 | 11 | 0 | 0 | 11 | 11 | 0 | 0 | 0 |
| gym | 10 | 10 | 0 | 0 | 10 | 10 | 0 | 0 | 0 |
| vault | 8 | 7 | 1 | 1 | 8 | 7 | 1 | 1 | 0 |
| playlist | 7 | 7 | 0 | 0 | 7 | 7 | 0 | 0 | 0 |
| payday | 7 | 7 | 0 | 0 | 7 | 7 | 0 | 0 | 0 |
| safehouse | 5 | 0 | 5 | 0 | 5 | 0 | 5 | 0 | 0 |
