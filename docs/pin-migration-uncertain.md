# Pin Migration — Uncertain / Unmatched Legacy Pins

4346 of 9011 legacy pins did not confidently match a
GTA6Help place (mapped category + normalised name + nearest position).
None were silently deleted:

- **Kept** pins remain in the generated data flagged approximate, with
  their original id and checklist/trophy links, so every existing tick
  still resolves. Legacy safehouse-bucket pins move to the Garages
  category (that bucket was mostly garages).
- **Aliased** pins were near-duplicates of a kept pin (same name and
  compatible category within 1.5 logical units ≈ 48 m); `PIN_ID_ALIASES`
  migrates any stored found-tick to the surviving pin on map load.

| Legacy id | Title | Category | Logical (x, y) | Action | Nearest new pin (distance) |
| --- | --- | --- | --- | --- | --- |
| pin-open-arcade-003 | Bang For Your Buck | arcade | 477.6, 309.1 | kept as approximate legacy pin | Pool - Jacob's Tavern (0.18) |
| pin-open-arcade-005 | Bang For Your Buck | arcade | 448.8, 390.2 | kept as approximate legacy pin | The Thirsty Wolf (0.08) |
| pin-open-arcade-007 | Bang For Your Buck | arcade | 313, 390.8 | kept as approximate legacy pin | Game Horde (0.05) |
| pin-open-arcade-012 | Bang For Your Buck | arcade | 499.9, 463 | kept as approximate legacy pin | Electric Boulevard (0.23) |
| pin-open-arcade-013 | Bang For Your Buck | arcade | 345.8, 478.1 | kept as approximate legacy pin | Fornicator - Orange (0.13) |
| pin-open-arcade-018 | Bang For Your Buck | arcade | 562, 502.6 | kept as approximate legacy pin | Burger Shot - Ocean Beach (0.12) |
| pin-open-arcade-021 | Bang For Your Buck | arcade | 490.8, 515.2 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-arcade-030 | Bang For Your Buck | arcade | 441.8, 676.7 | kept as approximate legacy pin | The Rusty Anchor (0.11) |
| pin-open-mini-golf-001 | Dino Golf Challenge | arcade | 371.5, 392.1 | aliased to pin-open-waink-curiosity-013 (near-duplicate) | Tattoo Magazine - Frogswater (0.16) |
| pin-open-mini-golf-002 | Frontier Adventure Golf | arcade | 503.5, 395.2 | kept as approximate legacy pin | Frontier Mini Golf (0.32) |
| pin-open-arcade-006 | Street Trash 3: Dezombifier | arcade | 448.8, 390.2 | kept as approximate legacy pin | The Thirsty Wolf (0.08) |
| pin-open-arcade-008 | Street Trash 3: Dezombifier | arcade | 313, 390.8 | kept as approximate legacy pin | Game Horde (0.05) |
| pin-open-arcade-010 | Street Trash 3: Dezombifier | arcade | 569.9, 453.3 | kept as approximate legacy pin | Law & Litigation In Leonida (0.40) |
| pin-open-arcade-011 | Street Trash 3: Dezombifier | arcade | 500.2, 455.3 | kept as approximate legacy pin | Children of Wizard Wang (0.27) |
| pin-open-arcade-014 | Street Trash 3: Dezombifier | arcade | 477.7, 489.1 | kept as approximate legacy pin | ATMs (0.04) |
| pin-open-arcade-017 | Street Trash 3: Dezombifier | arcade | 562, 502.6 | kept as approximate legacy pin | Burger Shot - Ocean Beach (0.12) |
| pin-open-arcade-020 | Street Trash 3: Dezombifier | arcade | 503.3, 513.4 | kept as approximate legacy pin | Arcade machines (0.18) |
| pin-open-arcade-022 | Street Trash 3: Dezombifier | arcade | 490.8, 515.2 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-arcade-025 | Street Trash 3: Dezombifier | arcade | 458, 587.9 | kept as approximate legacy pin | Arcade machines (0.11) |
| pin-open-arcade-027 | Street Trash 3: Dezombifier | arcade | 431.4, 614.9 | kept as approximate legacy pin | Ramon's Groceries (0.15) |
| pin-open-pool-001 | Tiki Touchdown | arcade | 434.4, 688.9 | kept as approximate legacy pin | Pool tables (0.18) |
| pin-open-parachuting-004 | Parachute | basejump | 451.6, 675 | kept as approximate legacy pin | Key Lento Fire Dept (1.11) |
| pin-open-parachuting-005 | Parachute | basejump | 565.8, 437.5 | kept as approximate legacy pin | Maison Estaque Champagne Bar (0.64) |
| pin-open-parachuting-006 | Parachute | basejump | 563.5, 435.4 | kept as approximate legacy pin | Knife Flight (1.20) |
| pin-open-parachuting-060 | Parachute (Albany Hotel) | basejump | 572.3, 456.5 | kept as approximate legacy pin | Albany Hotel Poolside Bar (1.12) |
| pin-open-parachuting-001 | Parachute (Badger R&D Tower) | basejump | 428.8, 700.9 | kept as approximate legacy pin | Donnie's Trailer (0.47) |
| pin-open-parachuting-044 | Parachute (bank roof) | basejump | 500.7, 461.8 | kept as approximate legacy pin | ATMs (0.05) |
| pin-open-parachuting-054 | Parachute (By the Helipad) | basejump | 487.8, 551.3 | kept as approximate legacy pin | Helipad in Tequesta #5 (0.49) |
| pin-open-parachuting-055 | Parachute (By the Stairs) | basejump | 481, 554.4 | kept as approximate legacy pin | ATMs (0.24) |
| pin-open-parachuting-051 | Parachute (Circolocko tower) | basejump | 485.6, 515.5 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-parachuting-008 | Parachute (climb to the top) | basejump | 372.7, 629.2 | kept as approximate legacy pin | Fracking Site (0.11) |
| pin-open-parachuting-017 | Parachute (Coast Guard radio tower) | basejump | 272.8, 450 | kept as approximate legacy pin | Scoop Containers (1.53) |
| pin-open-parachuting-010 | Parachute (crane) | basejump | 496.6, 472.9 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-parachuting-037 | Parachute (Emerald Bridge) | basejump | 319.4, 501.2 | kept as approximate legacy pin | Verdant Shades (1.70) |
| pin-open-parachuting-058 | Parachute (Grand Majestic Roof) | basejump | 480.4, 551.2 | kept as approximate legacy pin | Grand Majestic Champagne Bar (0.80) |
| pin-open-parachuting-014 | Parachute (heliport) | basejump | 277.8, 411.2 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-parachuting-041 | Parachute (high-rise rooftop) | basejump | 504.2, 537.3 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-parachuting-025 | Parachute (hotel roof) | basejump | 497.4, 502.3 | kept as approximate legacy pin | Break Inn (0.33) |
| pin-open-parachuting-033 | Parachute (Hotel Sapphire roof) | basejump | 564.1, 454.8 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-parachuting-028 | Parachute (north tower) | basejump | 435.3, 486 | kept as approximate legacy pin | Scoop Crate (2.26) |
| pin-open-parachuting-031 | Parachute (Penmarch radio tower) | basejump | 545.8, 454.2 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-parachuting-049 | Parachute (pool terrace) | basejump | 558.2, 430.2 | kept as approximate legacy pin | Aichi (0.64) |
| pin-open-parachuting-002 | Parachute (radio tower) | basejump | 409.5, 722.3 | kept as approximate legacy pin | Unnamed building (1.01) |
| pin-open-parachuting-027 | Parachute (radio tower) | basejump | 386.8, 587.6 | kept as approximate legacy pin | Samuel Buono - Silver (0.11) |
| pin-open-parachuting-034 | Parachute (radio tower) | basejump | 342.9, 480.7 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-parachuting-039 | Parachute (radio tower) | basejump | 411.5, 589.7 | kept as approximate legacy pin | Unnamed building (2.07) |
| pin-open-parachuting-045 | Parachute (radio tower) | basejump | 313, 708.5 | kept as approximate legacy pin | Shoreman Shipbuilding & Boatyard (0.75) |
| pin-open-parachuting-022 | Parachute (Rockridge Hospital) | basejump | 479.6, 481.3 | kept as approximate legacy pin | Rockridge Hospital Helipad (0.33) |
| pin-open-parachuting-011 | Parachute (roof) | basejump | 469.3, 548.3 | kept as approximate legacy pin | Vanessa - Silver (0.14) |
| pin-open-parachuting-043 | Parachute (rooftop bin) | basejump | 499.7, 443 | kept as approximate legacy pin | Infinity Tower (0.39) |
| pin-open-parachuting-013 | Parachute (rooftop box) | basejump | 554.8, 472.5 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-parachuting-052 | Parachute (rooftop by the gym courtyard) | basejump | 482.1, 542.8 | kept as approximate legacy pin | Mamma Cita's Cafe - Tequesta (0.65) |
| pin-open-parachuting-056 | Parachute (Rooftop Walkway) | basejump | 485, 552.9 | kept as approximate legacy pin | Opium Nights Hotel (0.54) |
| pin-open-parachuting-059 | Parachute (Rooftop Wall) | basejump | 467, 549.8 | kept as approximate legacy pin | Unnamed building (0.92) |
| pin-open-parachuting-046 | Parachute (rooftop, north edge) | basejump | 488.7, 502 | kept as approximate legacy pin | Helipad in Downtown #3 (1.06) |
| pin-open-parachuting-036 | Parachute (rooftop) | basejump | 493.9, 475.6 | kept as approximate legacy pin | Geographies of Trash - Containers (0.40) |
| pin-open-parachuting-012 | Parachute (silver silo) | basejump | 453.8, 488.7 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-parachuting-018 | Parachute (South Kelly County radio tower) | basejump | 349.3, 502.6 | kept as approximate legacy pin | Prosthetic Leg - Radio Tower (0.11) |
| pin-open-parachuting-026 | Parachute (Southern Hamlet) | basejump | 423.2, 624 | kept as approximate legacy pin | Vice City Portal: 11. LPL Substation (B) (0.50) |
| pin-open-parachuting-040 | Parachute (top of the crane) | basejump | 509.2, 539.2 | kept as approximate legacy pin | Scoop Crate (2.00) |
| pin-open-parachuting-023 | Parachute (top of the tower) | basejump | 413.3, 456 | kept as approximate legacy pin | Malena - Purple (0.57) |
| pin-open-parachuting-030 | Parachute (top of the tower) | basejump | 486.4, 553 | kept as approximate legacy pin | One Stracathro Tower (0.73) |
| pin-open-parachuting-009 | Parachute (tower) | basejump | 315, 534.1 | kept as approximate legacy pin | Unnamed building (0.67) |
| pin-open-parachuting-019 | Parachute (tower) | basejump | 446.8, 688.4 | kept as approximate legacy pin | Cell Tower (0.13) |
| pin-open-parachuting-024 | Parachute (tower) | basejump | 371.7, 485.9 | kept as approximate legacy pin | — |
| pin-open-parachuting-035 | Parachute (tower) | basejump | 428.6, 642.6 | kept as approximate legacy pin | — |
| pin-open-parachuting-053 | Parachute (Triangle Tower) | basejump | 356.1, 610.7 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-parachuting-061 | Parachute: Washington Beach #3 | basejump | 565, 440.5 | kept as approximate legacy pin | The Wash Haus (0.38) |
| pin-open-parachuting-020 | Parachutes (Bayside Lofts roof) | basejump | 500.1, 470.2 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-parachuting-015 | Parachutes (parking garage roof) | basejump | 469, 527.5 | kept as approximate legacy pin | Unnamed building (0.32) |
| pin-open-parachuting-048 | Parachutes (rooftop lockup) | basejump | 493.5, 470.4 | kept as approximate legacy pin | Scoop Crate (0.73) |
| pin-open-parachuting-038 | Parachutes (rooftop, helicopter) | basejump | 553.4, 481.4 | kept as approximate legacy pin | Unnamed building (1.92) |
| pin-open-parachuting-021 | Parachutes (rooftop) | basejump | 553.2, 473.2 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-parachuting-029 | Parachutes (rooftop) | basejump | 511.6, 438 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-under-the-bridge-035 | Draper Island Bridge | bridge | 307.9, 356.9 | kept as approximate legacy pin | Train Bridge (0.29) |
| pin-open-under-the-bridge-139 | Emerald Bridge | bridge | 321, 499.9 | kept as approximate legacy pin | Bridge (0.14) |
| pin-open-under-the-bridge-202 | Saltrock Bridge | bridge | 331.1, 734.4 | kept as approximate legacy pin | Unnamed building (1.54) |
| pin-open-under-the-bridge-130 | Under the Bridge: Balsero Overpass West | bridge | 415.3, 486.3 | kept as approximate legacy pin | Overpass Vandals (1.24) |
| pin-open-under-the-bridge-131 | Under the Bridge: Capri Bay Railroad | bridge | 298.6, 488.7 | kept as approximate legacy pin | Train Bridge (0.79) |
| pin-open-under-the-bridge-043 | Under the Bridge: Draper Island South | bridge | 301.6, 369.5 | kept as approximate legacy pin | Bocamar Bridge (0.15) |
| pin-open-under-the-bridge-167 | Under the Bridge: Fuzzard Drain Canal Railroad East | bridge | 441.5, 570.9 | kept as approximate legacy pin | Train Bridge (0.94) |
| pin-open-under-the-bridge-036 | Under the Bridge: North Frogswater Railroad | bridge | 403.4, 358 | kept as approximate legacy pin | Under the Bridge (3.56) |
| pin-open-under-the-bridge-200 | Under the Bridge: Permit Causeway | bridge | 334.2, 729.9 | kept as approximate legacy pin | — |
| pin-open-under-the-bridge-180 | Under the Bridge: South Vice-Dale County Overpass | bridge | 450.9, 595.4 | kept as approximate legacy pin | Diagnosis - Pink (0.95) |
| pin-open-under-the-bridge-032 | Under the Bridge: Waning Sands Overpass | bridge | 506.6, 353 | kept as approximate legacy pin | Under the Bridge (1.66) |
| pin-open-card-americas-next-top-hooker-001 | America's Next Top Hooker card: Bambi | card | 432.4, 618.3 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-card-americas-next-top-hooker-010 | America's Next Top Hooker card: Chastity | card | 436.8, 686.9 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-card-americas-next-top-hooker-012 | America's Next Top Hooker card: Chastity | card | 316.8, 375.8 | kept as approximate legacy pin | Car Wash (0.17) |
| pin-open-card-americas-next-top-hooker-021 | America's Next Top Hooker card: Chastity | card | 429.1, 710.4 | kept as approximate legacy pin | Unnamed building (0.59) |
| pin-open-card-americas-next-top-hooker-036 | America's Next Top Hooker card: Chastity (Standard) | card | 505.8, 448.7 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-card-americas-next-top-hooker-005 | America's Next Top Hooker card: Crystal | card | 314.3, 371.4 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-card-americas-next-top-hooker-016 | America's Next Top Hooker card: Crystal | card | 305.8, 410.7 | kept as approximate legacy pin | Unnamed building (1.41) |
| pin-open-card-americas-next-top-hooker-037 | America's Next Top Hooker card: Crystal (Standard) | card | 294.8, 397.1 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-card-americas-next-top-hooker-004 | America's Next Top Hooker card: Kalvyn | card | 430.1, 700.3 | kept as approximate legacy pin | Thelma - Standard (0.76) |
| pin-open-card-americas-next-top-hooker-024 | America's Next Top Hooker card: Kalvyn (Underdog) | card | 566.3, 513.1 | aliased to pin-open-card-americas-next-top-hooker-009 (near-duplicate) | Kalvyn - Standard (0.04) |
| pin-open-card-americas-next-top-hooker-003 | America's Next Top Hooker card: Skyla | card | 429.8, 700 | kept as approximate legacy pin | Thelma - Standard (0.68) |
| pin-open-card-liberty-city-wrath-029 | ATONGA ALAALATOA | card | 564.9, 476.5 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-card-backyard-wrestling-002 | Backyard Wrestling card: Axel Hughes | card | 313.8, 372.3 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-card-backyard-wrestling-003 | Backyard Wrestling card: BAM Shovel | card | 316.6, 714.6 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-card-backyard-wrestling-011 | Backyard Wrestling card: Blood Smith | card | 429.8, 700.2 | kept as approximate legacy pin | Thelma - Standard (0.54) |
| pin-open-card-backyard-wrestling-007 | Backyard Wrestling card: Chrissy Deangelo | card | 332, 305 | kept as approximate legacy pin | Safe (0.03) |
| pin-open-card-backyard-wrestling-004 | Backyard Wrestling card: Danny McLean | card | 429.3, 700.4 | kept as approximate legacy pin | Landmarks: Badger R&D Tower (0.09) |
| pin-open-card-backyard-wrestling-016 | Backyard Wrestling card: Danny McLean | card | 349.5, 258.5 | kept as approximate legacy pin | MonaLi$a - Silver (1.53) |
| pin-open-hidden-package-008 | Backyard Wrestling card: J.D. Wild | card | 411.5, 310.6 | kept as approximate legacy pin | Racing Challenge: Mount Kalaga - Cycling Trial (2.44) |
| pin-open-card-backyard-wrestling-012 | Backyard Wrestling card: Judas Sterling | card | 287.1, 402.3 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-card-backyard-wrestling-006 | Backyard Wrestling card: Katie K | card | 287.4, 402.5 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-card-backyard-wrestling-009 | Backyard Wrestling card: Katie K | card | 312.3, 373.7 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-card-backyard-wrestling-010 | Backyard Wrestling card: Katie K | card | 449.2, 689.1 | kept as approximate legacy pin | Jeb's Snack Bar (0.90) |
| pin-open-card-backyard-wrestling-015 | Backyard Wrestling card: Katie K | card | 569.1, 483.9 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-card-backyard-wrestling-022 | Backyard Wrestling card: L. Heavy | card | 476.2, 464.8 | kept as approximate legacy pin | Aline's Thrift Store (1.18) |
| pin-open-card-vice-city-narcos-030 | card & cash in yellow container | card | 396.8, 294.9 | kept as approximate legacy pin | Scoop Containers (0.13) |
| pin-open-card-vice-city-flamingos-033 | Charlie Spears | card | 396.7, 295.2 | kept as approximate legacy pin | Scoop Containers (0.23) |
| pin-open-collectible-card-116 | Collectible Card | card | 300.5, 390.2 | kept as approximate legacy pin | Bingo Johnson - Standard (0.16) |
| pin-open-collectible-card-118 | Collectible Card | card | 427.8, 276.5 | kept as approximate legacy pin | Sculptures: Junkyard T-Rex (1.15) |
| pin-open-card-americas-next-top-hooker-038 | Crystal | card | 557.8, 468.1 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-card-backyard-wrestling-025 | Danny McLean (Standard) · Backyard Wrestling card | card | 499.8, 440.8 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-card-delights-013 | Delights card | card | 472.9, 279.1 | kept as approximate legacy pin | — |
| pin-open-card-delights-008 | Delights card: Amber | card | 453.1, 679 | kept as approximate legacy pin | Unnamed building (0.63) |
| pin-open-card-delights-006 | Delights card: Cleo | card | 311.8, 389.8 | kept as approximate legacy pin | Cash Flow (0.11) |
| pin-open-card-delights-017 | Delights card: Cleo | card | 287.7, 498 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-card-delights-018 | Delights card: Daisy | card | 449.3, 687.6 | kept as approximate legacy pin | Jeb's Snack Bar (1.05) |
| pin-open-card-delights-020 | Delights card: Harley | card | 441, 579.6 | kept as approximate legacy pin | Unnamed building (2.43) |
| pin-open-card-delights-007 | Delights card: Kandi | card | 316.6, 714.8 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-card-delights-019 | Delights card: Lucky | card | 477.6, 521.9 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-card-delights-012 | Delights card: Mario | card | 348, 337.8 | kept as approximate legacy pin | Base jump (0.39) |
| pin-open-card-delights-016 | Delights card: Mario | card | 306.8, 387.7 | kept as approximate legacy pin | Gellhorn Drive-In Theatre (0.14) |
| pin-open-card-delights-014 | Delights card: Nevaeh | card | 440.9, 697 | kept as approximate legacy pin | Off the Hook (Surfside Drive) (0.24) |
| pin-open-card-delights-010 | Delights card: Perla | card | 314.3, 371.5 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-card-delights-011 | Delights card: Perla | card | 399.5, 261.4 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-card-delights-004 | Delights card: Thelma | card | 434.6, 700 | kept as approximate legacy pin | Georgia - Purple (0.20) |
| pin-open-card-delights-009 | Delights card: Thelma (Standard) | card | 419.7, 719 | kept as approximate legacy pin | Unnamed building (0.88) |
| pin-open-card-delights-015 | Delights card: Tracy | card | 436.2, 703.8 | kept as approximate legacy pin | Unnamed building (3.66) |
| pin-open-card-delights-005 | Delights card: Vicki | card | 485.8, 623.9 | kept as approximate legacy pin | Yellow box (phone box) (2.57) |
| pin-open-card-delights-002 | Delights card: Vicki (Standard) | card | 345, 402.4 | kept as approximate legacy pin | Help Me Help You Help Me (0.08) |
| pin-open-collectible-card-110 | Football card | card | 357.5, 603.7 | kept as approximate legacy pin | Unnamed building (0.67) |
| pin-open-card-liberty-city-swingers-006 | Garth Buxton | card | 481.7, 426.4 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-card-vice-city-manatees-030 | Jacob Schneeman (Standard) · Vice City Manatees card | card | 434.3, 700 | kept as approximate legacy pin | Georgia - Purple (0.23) |
| pin-open-card-americas-next-top-hooker-039 | Kalvyn · America's Next Top Hooker card | card | 396.8, 295 | kept as approximate legacy pin | Scoop Containers (0.12) |
| pin-open-card-legends-of-ratface-013 | Legends of Ratface card: Ratster | card | 376.3, 431.5 | kept as approximate legacy pin | Redfin Pickerel (2.97) |
| pin-open-card-legends-of-ratface-007 | Legends of Ratface card: The Diddler | card | 531.7, 569.1 | kept as approximate legacy pin | Hit 'n' Run meet: Gloriana Key (1.02) |
| pin-open-card-legends-of-ratface-019 | Legends of Ratface card: Wokester (Purple) | card | 486.2, 458.5 | aliased to pin-open-card-legends-of-ratface-011 (near-duplicate) | Wokester - Purple (0.20) |
| pin-open-card-liberty-city-penetrators-004 | Liberty City Penetrators card: Asher Rodriguez (Rookie) | card | 429.2, 700.6 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-collectible-card-114 | Liberty City Penetrators card: D'Angelou Miles | card | 346.5, 475.2 | kept as approximate legacy pin | Meghan - Gold (0.10) |
| pin-open-card-liberty-city-penetrators-003 | Liberty City Penetrators card: Dimitri Petrov | card | 442.7, 675.3 | kept as approximate legacy pin | Unnamed building (0.21) |
| pin-open-card-liberty-city-penetrators-011 | Liberty City Penetrators card: Dimitri Petrov | card | 337, 371.8 | kept as approximate legacy pin | — |
| pin-open-card-liberty-city-penetrators-014 | Liberty City Penetrators card: Dimitri Petrov | card | 503.3, 455.8 | kept as approximate legacy pin | Clip & Fade (0.47) |
| pin-open-card-liberty-city-penetrators-002 | Liberty City Penetrators card: Lamont Berry | card | 312.8, 708.5 | kept as approximate legacy pin | Shoreman Shipbuilding & Boatyard (0.66) |
| pin-open-collectible-card-098 | Liberty City Penetrators card: Taylor Blanc | card | 411.6, 715.9 | kept as approximate legacy pin | Unnamed building (0.69) |
| pin-open-card-liberty-city-penetrators-007 | Liberty City Penetrators card: Taylor Blanc | card | 286.8, 498.9 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-card-liberty-city-penetrators-006 | Liberty City Penetrators card: Taylor Blanc (Standard) | card | 353.4, 291.2 | kept as approximate legacy pin | Moses Vehicle: '74 Declasse Vamos (0.16) |
| pin-open-card-liberty-city-penetrators-005 | Liberty City Penetrators card: Wenyen Deng | card | 336.2, 407.9 | kept as approximate legacy pin | Kolt & Associates Ambush (0.58) |
| pin-open-card-liberty-city-swingers-002 | Liberty City Swingers card: Garth Buxton | card | 444.7, 673.8 | kept as approximate legacy pin | "Welcome to The Keys" Sign (0.84) |
| pin-open-card-liberty-city-swingers-003 | Liberty City Swingers card: Garth Buxton | card | 308.7, 389.8 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-card-liberty-city-swingers-019 | Liberty City Swingers card: Garth Buxton | card | 476.2, 464.9 | kept as approximate legacy pin | Aline's Thrift Store (1.12) |
| pin-open-card-liberty-city-swingers-001 | Liberty City Swingers card: Ricardo Zamudio | card | 429.8, 700 | kept as approximate legacy pin | Thelma - Standard (0.68) |
| pin-open-collectible-card-096 | Liberty City Swingers card: Seo-Jun Kim | card | 289.8, 497.3 | kept as approximate legacy pin | Unnamed building (0.60) |
| pin-open-card-liberty-city-swingers-005 | Liberty City Swingers card: Steven Kendricks | card | 443.5, 683.4 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-card-liberty-city-swingers-016 | Liberty City Swingers card: Steven Kendricks | card | 432.9, 585.2 | kept as approximate legacy pin | Bluegrass Radio Mast (0.52) |
| pin-open-card-liberty-city-wrath-002 | Liberty City Wrath card: Alvin Orlowski | card | 441.4, 697.7 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-card-liberty-city-wrath-004 | Liberty City Wrath card: Armando Ibarra Jr. | card | 430.1, 700.7 | kept as approximate legacy pin | Thelma - Standard (0.74) |
| pin-open-card-liberty-city-wrath-007 | Liberty City Wrath card: Armando Ibarra Jr. | card | 441.8, 688.4 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-card-liberty-city-wrath-008 | Liberty City Wrath card: Atonga Alaatatoa (Standard) | card | 501.2, 441.2 | kept as approximate legacy pin | Roval Jewelry (0.34) |
| pin-open-card-liberty-city-wrath-006 | Liberty City Wrath card: Bruce Goosen | card | 425.9, 701.8 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-card-los-santos-corkers-003 | Los Santos Corkers card: Jesus de Fuente | card | 314.4, 371.5 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-card-los-santos-corkers-001 | Los Santos Corkers card: Miguel Ayala | card | 444.6, 693.7 | kept as approximate legacy pin | Unnamed building (0.63) |
| pin-open-card-los-santos-corkers-006 | Los Santos Corkers card: Miguel Ayala | card | 444.8, 673.8 | kept as approximate legacy pin | "Welcome to The Keys" Sign (0.76) |
| pin-open-card-los-santos-corkers-009 | Los Santos Corkers card: Miguel Ayala | card | 390.8, 437.4 | kept as approximate legacy pin | — |
| pin-open-card-los-santos-corkers-007 | Los Santos Corkers card: Si Woo Chod | card | 290.6, 496.2 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-card-los-santos-corkers-011 | Los Santos Corkers card: Si-Woo Choo | card | 285.8, 405.2 | kept as approximate legacy pin | Wild Hog Airfield ATC Tower (0.18) |
| pin-open-collectible-card-092 | Los Santos Corkers card: Victor Maravilla | card | 345.6, 404.8 | kept as approximate legacy pin | Children of Wizard Wang (0.47) |
| pin-open-card-los-santos-corkers-004 | Los Santos Corkers card: Victor Maravilla | card | 442.4, 696 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-card-los-santos-corkers-012 | Los Santos Corkers card: Victor Maravilla | card | 384, 366.5 | kept as approximate legacy pin | Unnamed building (0.48) |
| pin-open-card-los-santos-corkers-033 | Los Santos Corkers card: Victor Maravilla (Standard) | card | 345.3, 404.6 | kept as approximate legacy pin | Children of Wizard Wang (0.31) |
| pin-open-card-los-santos-corkers-010 | Los Santos Corkers card: Xavier Gomez | card | 312.3, 711.4 | kept as approximate legacy pin | ATM (Towable) (0.37) |
| pin-open-collectible-card-095 | Los Santos Panic card: Carl Camp | card | 435.8, 697 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-card-los-santos-panic-005 | Los Santos Panic card: Jackson Belton | card | 521.1, 337.2 | kept as approximate legacy pin | Shrooms (in the water) (0.70) |
| pin-open-card-los-santos-panic-014 | Los Santos Panic card: Jackson Belton | card | 501.4, 572.2 | kept as approximate legacy pin | ATMs (0.86) |
| pin-open-card-los-santos-panic-003 | Los Santos Panic card: Lloyd Robinson | card | 433.2, 633.5 | kept as approximate legacy pin | Scoop Crate (0.94) |
| pin-open-card-los-santos-panic-009 | Los Santos Panic card: Lloyd Robinson | card | 489.6, 516.3 | kept as approximate legacy pin | Safe (0.52) |
| pin-open-card-los-santos-panic-004 | Los Santos Panic card: Marquise Bernard | card | 372.9, 629.5 | kept as approximate legacy pin | Fracking Site (0.39) |
| pin-open-card-los-santos-panic-010 | Los Santos Panic card: Oluwa Mohammed | card | 411.3, 665 | kept as approximate legacy pin | Stunt jump (1.18) |
| pin-open-card-los-santos-pounders-002 | Los Santos Pounders card: Benjamin Guintana | card | 420.5, 248.3 | kept as approximate legacy pin | Meteorite Fragment (2.13) |
| pin-open-card-los-santos-pounders-009 | Los Santos Pounders card: Laki Maivia | card | 410.2, 384.4 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-card-los-santos-pounders-003 | Los Santos Pounders card: Tyson Brooks | card | 429.3, 700.5 | kept as approximate legacy pin | Landmarks: Badger R&D Tower (0.06) |
| pin-open-card-los-santos-pounders-010 | Los Santos Pounders card: Zander Paton | card | 441.3, 679.2 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-card-right-wing-014 | Right Wing: America's Hero card: Right Wing (Red) | card | 496.7, 473.7 | aliased to pin-open-card-right-wing-035 (near-duplicate) | Bayside Apartments (0.39) |
| pin-open-card-legends-of-ratface-005 | The Legends of Ratface card: Death of Swallow | card | 431.2, 706.8 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-card-vice-city-flamingos-005 | Vice City Club De Fútbol card: Gerry Northgate | card | 367.1, 404.8 | kept as approximate legacy pin | — |
| pin-open-collectible-card-105 | Vice City Club De Fútbol card: Lupin de Juarez | card | 444.3, 677.3 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-card-vice-city-club-de-futbol-002 | Vice City Club De Fútbol card: Sue Prettyman | card | 449.7, 674.4 | kept as approximate legacy pin | Hamilton Private Health Clinic (0.39) |
| pin-open-collectible-card-117 | Vice City Club De Fútbol card: Sue Prettyman (Standard) | card | 434.6, 699.6 | kept as approximate legacy pin | Georgia - Purple (0.28) |
| pin-open-card-vice-city-club-de-futbol-001 | Vice City Club De Fútbol card: The Whizz-Kid | card | 274.3, 365.3 | kept as approximate legacy pin | Safe (1.66) |
| pin-open-card-vice-city-flamingos-014 | Vice City Flamingos card: Bill Norton | card | 282.6, 412.2 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-card-vice-city-flamingos-001 | Vice City Flamingos card: Bill Norton (Standard) | card | 433.4, 625.2 | kept as approximate legacy pin | Store Hostage Rescue (0.33) |
| pin-open-card-vice-city-flamingos-009 | Vice City Flamingos card: Jude Flores | card | 453.4, 681.5 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-card-vice-city-flamingos-022 | Vice City Flamingos card: Jude Flores | card | 307, 397.1 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-card-vice-city-flamingos-006 | Vice City Flamingos card: Julian Hall | card | 453.6, 681.4 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-card-vice-city-flamingos-012 | Vice City Flamingos card: Julian Hall | card | 442.8, 675.3 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-card-vice-city-flamingos-032 | Vice City Flamingos card: Julian Hall (Standard) | card | 443.4, 675.8 | aliased to pin-open-card-delights-001 (near-duplicate) | Unnamed building (0.07) |
| pin-open-card-vice-city-manatees-004 | Vice City Manatees card | card | 311.9, 711.2 | kept as approximate legacy pin | ATM (Towable) (0.75) |
| pin-open-card-vice-city-manatees-013 | Vice City Manatees card: Delord Nathan Alford | card | 288.1, 498 | kept as approximate legacy pin | Blake Balls - Silver (0.27) |
| pin-open-card-vice-city-manatees-002 | Vice City Manatees card: Gouwan Marcus | card | 310.4, 376 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-card-vice-city-manatees-005 | Vice City Manatees card: Jacob Schneeman | card | 413.5, 456.1 | kept as approximate legacy pin | Malena - Purple (0.78) |
| pin-open-card-vice-city-manatees-010 | Vice City Manatees card: Jacob Schneeman | card | 425.1, 607.8 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-card-vice-city-manatees-017 | Vice City Manatees card: Jacob Snowman | card | 429.1, 700.6 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-card-vice-city-manatees-020 | Vice City Manatees card: Reggie Pierce | card | 268.1, 334.5 | kept as approximate legacy pin | Unnamed building (0.94) |
| pin-open-card-vice-city-narcos-008 | Vice City Narcos card: Andre Stevenson | card | 437.4, 500.6 | kept as approximate legacy pin | Yellow box (rooftop phone box) (0.20) |
| pin-open-card-vice-city-narcos-010 | Vice City Narcos card: Antoine Bello | card | 425.3, 706.6 | kept as approximate legacy pin | Unnamed building (1.12) |
| pin-open-card-vice-city-narcos-001 | Vice City Narcos card: Bryson Powers | card | 344.6, 403.7 | kept as approximate legacy pin | Starlet Motel (0.43) |
| pin-open-card-vice-city-narcos-029 | Vice City Narcos card: Bryson Powers (Standard) | card | 344.4, 403.4 | kept as approximate legacy pin | Starlet Motel (0.09) |
| pin-open-card-vice-city-narcos-009 | Vice City Narcos card: Christoph Schulz | card | 366.9, 405.5 | kept as approximate legacy pin | — |
| pin-open-clothing-pickups-017 | Arthur Morgan's Hat | clothing | 502.8, 395.2 | kept as approximate legacy pin | Frontier Mini Golf (0.44) |
| pin-open-clothing-pickups-033 | Arthur Morgan's Hat (yard sale) | clothing | 308.2, 420.8 | kept as approximate legacy pin | Basketball hoops (0.27) |
| pin-open-hidden-package-043 | Aviator Sunglasses | clothing | 339.5, 698.9 | kept as approximate legacy pin | US Flag Aviators (0.22) |
| pin-open-clothing-pickups-073 | Bancroft's Bracelet | clothing | 308.1, 650.5 | kept as approximate legacy pin | Safe (1.37) |
| pin-open-clothing-pickups-052 | Captain's Hat | clothing | 307.8, 649.8 | kept as approximate legacy pin | Safe (1.27) |
| pin-open-clothing-souvenir-002 | Changing Bag (swimwear) | clothing | 301, 383.1 | kept as approximate legacy pin | Bud the Alien Hunter (1.52) |
| pin-open-clothing-pickups-058 | Changing Bag (swimwear) | clothing | 339.3, 699.3 | kept as approximate legacy pin | US Flag Aviators (0.23) |
| pin-open-clothing-pickups-059 | Changing Bag (swimwear) | clothing | 299.2, 543.3 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-clothing-pickups-079 | Changing Bag (swimwear) | clothing | 432.9, 633.3 | kept as approximate legacy pin | Scoop Crate (1.17) |
| pin-open-clothing-pickups-088 | Changing Bag (swimwear) | clothing | 321, 551.5 | kept as approximate legacy pin | — |
| pin-open-clothing-pickups-089 | Changing Bag (swimwear) | clothing | 449.2, 689.8 | kept as approximate legacy pin | Marquise Bernard - Standard (0.49) |
| pin-open-clothing-pickups-103 | Changing Bag (swimwear) | clothing | 368.6, 614.3 | kept as approximate legacy pin | Unnamed building (0.72) |
| pin-open-clothing-pickups-104 | Changing Bag (swimwear) | clothing | 346.2, 603.3 | kept as approximate legacy pin | Pool tables (1.12) |
| pin-open-clothing-pickups-105 | Changing Bag (swimwear) | clothing | 349.5, 610.5 | kept as approximate legacy pin | Unnamed building (0.74) |
| pin-open-clothing-pickups-070 | Cherry Popper Ice Cream Shirt | clothing | 385, 591 | kept as approximate legacy pin | The Cherry Popper (0.51) |
| pin-open-clothing-pickups-048 | Circles of Hell Shirt | clothing | 361.1, 352.9 | kept as approximate legacy pin | 2. Circles of Hell Campsite (0.65) |
| pin-open-clothing-pickups-091 | Clive's Bucket Hat | clothing | 433.8, 561.3 | kept as approximate legacy pin | Unnamed building (1.20) |
| pin-open-clothing-pickups-9073 | Coastal Auto Care (clothing) | clothing | 415.1, 718.8 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-clothing-pickups-095 | Cool Glasses | clothing | 393, 675.2 | kept as approximate legacy pin | Jet Ski Dog Destination (0.39) |
| pin-open-clothing-pickups-076 | Dirt Merchants Merchandise | clothing | 311.8, 425.2 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-clothing-pickups-097 | Dodos Rising Cap | clothing | 462.2, 588.1 | kept as approximate legacy pin | Polar Bear Protest (0.13) |
| pin-open-clothing-pickups-9077 | Donnie's Aviators | clothing | 428.3, 701.2 | kept as approximate legacy pin | Donnie's Trailer (0.11) |
| pin-open-clothing-pickups-003 | Donnie's Hat (Pig Pen) | clothing | 351.7, 568.2 | kept as approximate legacy pin | Safe (0.75) |
| pin-open-clothing-pickups-078 | Dynamix Fitness Tank Top | clothing | 500.6, 465.1 | kept as approximate legacy pin | Kyle Lewicki - Teal (0.19) |
| pin-open-clothing-pickups-018 | Final Chapter Helmet | clothing | 448.6, 389.1 | kept as approximate legacy pin | Monarch Avarus (0.09) |
| pin-open-clothing-pickups-071 | Gellhorn Raceway Cap | clothing | 302, 438.9 | kept as approximate legacy pin | Gellhorn International Raceway (0.60) |
| pin-open-hidden-package-085 | Gentrificator Mask | clothing | 423.6, 616.1 | kept as approximate legacy pin | Chico Bonez - Standard (0.42) |
| pin-open-clothing-pickups-047 | Hawaiian Shirt | clothing | 463.2, 624.3 | kept as approximate legacy pin | Vice City Portal (Reactor 2) (0.73) |
| pin-open-clothing-pickups-087 | Hollow Earth T-Shirts | clothing | 363.4, 434.5 | kept as approximate legacy pin | Safe (0.45) |
| pin-open-clothing-pickups-085 | Island Dreams Merchandise | clothing | 449.7, 690.2 | kept as approximate legacy pin | Kenton (0.42) |
| pin-open-clothing-pickups-096 | J & L Baseball Caps | clothing | 384.4, 280.7 | kept as approximate legacy pin | Landmarks: Lawton Co. Paper Mill (0.29) |
| pin-open-clothing-pickups-055 | Lézard Bucket Hat | clothing | 470.5, 489.8 | kept as approximate legacy pin | Venture Apts North (0.12) |
| pin-open-clothing-pickups-107 | Pollo Diablo Cap | clothing | 492.6, 360.8 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-clothing-pickups-072 | Raffia Panama Hat | clothing | 478.7, 472.9 | kept as approximate legacy pin | Bus stops (0.15) |
| pin-open-clothing-pickups-004 | Raul's Sunglasses | clothing | 501.8, 459.6 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-clothing-pickups-106 | Rico's Tank Tops | clothing | 472.2, 487.1 | kept as approximate legacy pin | Rico's Convenience Store (0.35) |
| pin-open-clothing-pickups-014 | Rusty Anchor Merchandise | clothing | 441.3, 676.3 | kept as approximate legacy pin | ATMs (0.30) |
| pin-open-hidden-package-017 | Scuba Gear | clothing | 327.6, 705.2 | kept as approximate legacy pin | Curiosities: Beach Party Site (0.49) |
| pin-open-clothing-pickups-9071 | Scuba Gear | clothing | 293.2, 496.6 | kept as approximate legacy pin | Unnamed building (0.03) |
| pin-open-clothing-pickups-9072 | Scuba Gear | clothing | 439.3, 683.4 | kept as approximate legacy pin | Peggy's House (0.29) |
| pin-open-hidden-package-148 | Scuba Gear | clothing | 261.6, 363.7 | kept as approximate legacy pin | Container Crane (1) (2.34) |
| pin-open-clothing-pickups-9074 | Scuba Gear | clothing | 454.5, 682.6 | kept as approximate legacy pin | Unnamed building (1.52) |
| pin-open-clothing-pickups-9080 | Scuba Gear | clothing | 440.9, 680.6 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-clothing-pickups-007 | Scuba Gear | clothing | 426.8, 257.3 | kept as approximate legacy pin | Unnamed building (1.18) |
| pin-open-clothing-pickups-008 | Scuba Gear | clothing | 312.7, 706.8 | kept as approximate legacy pin | Shoreman Ships (0.40) |
| pin-open-clothing-pickups-010 | Scuba Gear | clothing | 280.5, 487.2 | kept as approximate legacy pin | Unnamed building (1.89) |
| pin-open-clothing-pickups-9082 | Scuba Gear | clothing | 349.3, 620.6 | kept as approximate legacy pin | Arcade machines (0.64) |
| pin-open-clothing-pickups-012 | Scuba Gear | clothing | 301.6, 652 | kept as approximate legacy pin | Doubloons (3.15) |
| pin-open-clothing-pickups-9083 | Scuba Gear | clothing | 396.1, 610.6 | kept as approximate legacy pin | Attempted Carjacking (1.68) |
| pin-open-clothing-pickups-9084 | Scuba Gear | clothing | 448.8, 689 | kept as approximate legacy pin | Mobility Scooter Robber (0.62) |
| pin-open-clothing-pickups-034 | Scuba Gear | clothing | 359.1, 605.2 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-clothing-pickups-036 | Scuba Gear | clothing | 349.9, 615.4 | kept as approximate legacy pin | Bus stops (1.80) |
| pin-open-clothing-pickups-037 | Scuba Gear | clothing | 350.8, 617.2 | kept as approximate legacy pin | Marina (0.98) |
| pin-open-clothing-pickups-038 | Scuba Gear | clothing | 560.7, 565.6 | kept as approximate legacy pin | Yellow box (pier phone boxes) (0.13) |
| pin-open-clothing-pickups-039 | Scuba Gear | clothing | 298.2, 521 | kept as approximate legacy pin | Safe (1.23) |
| pin-open-clothing-pickups-049 | Scuba Gear | clothing | 554.7, 460.8 | kept as approximate legacy pin | Unnamed building (0.70) |
| pin-open-clothing-pickups-051 | Scuba Gear | clothing | 370.8, 429.1 | kept as approximate legacy pin | Curiosities: Selkie Hole (1.19) |
| pin-open-clothing-pickups-053 | Scuba Gear | clothing | 279.5, 502 | kept as approximate legacy pin | Unnamed building (0.93) |
| pin-open-clothing-pickups-057 | Scuba Gear | clothing | 337.5, 295.5 | kept as approximate legacy pin | Williams Guest House (2.07) |
| pin-open-clothing-pickups-061 | Scuba Gear | clothing | 453.4, 682 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-clothing-pickups-062 | Scuba Gear | clothing | 493.7, 547.2 | kept as approximate legacy pin | Unnamed building (1.73) |
| pin-open-clothing-pickups-063 | Scuba Gear | clothing | 493.2, 549.2 | kept as approximate legacy pin | Unnamed building (1.87) |
| pin-open-clothing-pickups-064 | Scuba Gear | clothing | 524.3, 359.1 | kept as approximate legacy pin | Seaside Meditation (0.30) |
| pin-open-clothing-pickups-065 | Scuba Gear | clothing | 573.9, 442.3 | kept as approximate legacy pin | Anthony Poke II - Silver (0.03) |
| pin-open-clothing-pickups-066 | Scuba Gear | clothing | 387.1, 242.8 | kept as approximate legacy pin | Lighthouse (0.28) |
| pin-open-clothing-pickups-068 | Scuba Gear | clothing | 515.9, 563.3 | kept as approximate legacy pin | Vice City Oceanarium (1.12) |
| pin-open-clothing-pickups-069 | Scuba Gear | clothing | 350.4, 610.8 | kept as approximate legacy pin | Scoop Crate (0.18) |
| pin-open-clothing-pickups-074 | Scuba Gear | clothing | 544.3, 496.2 | kept as approximate legacy pin | Scoop Containers (1.54) |
| pin-open-clothing-pickups-075 | Scuba Gear | clothing | 537.3, 489.8 | kept as approximate legacy pin | Yellow box (ladder) (3.22) |
| pin-open-clothing-pickups-077 | Scuba Gear | clothing | 474.9, 275.6 | kept as approximate legacy pin | Overkeel Boatyard & Marina (1.74) |
| pin-open-clothing-pickups-080 | Scuba Gear | clothing | 425.6, 701.5 | kept as approximate legacy pin | Nifty Threads Island Wear (0.38) |
| pin-open-clothing-pickups-082 | Scuba Gear | clothing | 432.7, 656 | kept as approximate legacy pin | Christian Delgado - Standard (0.64) |
| pin-open-clothing-pickups-083 | Scuba Gear | clothing | 431, 656.8 | kept as approximate legacy pin | ATMs (1.23) |
| pin-open-clothing-pickups-084 | Scuba Gear | clothing | 508.9, 508.8 | kept as approximate legacy pin | Vice City Marina (1.91) |
| pin-open-clothing-pickups-086 | Scuba Gear | clothing | 578.8, 505.6 | kept as approximate legacy pin | Lifeguard Tower (0.09) |
| pin-open-clothing-pickups-090 | Scuba Gear | clothing | 467, 726.9 | kept as approximate legacy pin | Burg Facility 5 (0.17) |
| pin-open-clothing-pickups-092 | Scuba Gear | clothing | 505.7, 512.6 | kept as approximate legacy pin | Anne Florence - Dusty Pink (0.62) |
| pin-open-clothing-pickups-098 | Scuba Gear | clothing | 486.1, 586.8 | kept as approximate legacy pin | Marina (3.16) |
| pin-open-clothing-pickups-099 | Scuba Gear | clothing | 364.1, 609.2 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-clothing-pickups-100 | Scuba Gear | clothing | 351.3, 601.9 | kept as approximate legacy pin | Unnamed building (1.41) |
| pin-open-clothing-pickups-101 | Scuba Gear | clothing | 475.6, 532.5 | kept as approximate legacy pin | Unnamed building (0.67) |
| pin-open-clothing-pickups-102 | Scuba Gear | clothing | 316.4, 713.8 | kept as approximate legacy pin | Unnamed building (0.80) |
| pin-open-clothing-pickups-005 | SCUBA Gear | clothing | 306.4, 413.6 | kept as approximate legacy pin | Mason's Seafood Restaurant (0.69) |
| pin-open-clothing-pickups-015 | SCUBA Gear | clothing | 420.9, 719.8 | kept as approximate legacy pin | Unnamed building (1.02) |
| pin-open-clothing-pickups-016 | SCUBA Gear | clothing | 302, 379.2 | kept as approximate legacy pin | Unnamed building (0.97) |
| pin-open-clothing-pickups-032 | Scuba Gear (beach tent) | clothing | 517.5, 494.3 | kept as approximate legacy pin | Unnamed building (0.97) |
| pin-open-clothing-pickups-011 | Scuba Gear (behind the house) | clothing | 520.1, 387 | kept as approximate legacy pin | D'Angelou Miles - Standard (0.14) |
| pin-open-clothing-pickups-019 | Scuba Gear (Corsair Key) | clothing | 508, 615.9 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-clothing-pickups-020 | Scuba Gear (dock) | clothing | 546.7, 483.6 | kept as approximate legacy pin | Wallet (yacht) (1.36) |
| pin-open-clothing-pickups-021 | Scuba Gear (dock) | clothing | 549.8, 489.2 | kept as approximate legacy pin | Beach Rose Apartments Poolside Bar (1.94) |
| pin-open-clothing-pickups-023 | Scuba Gear (dock) | clothing | 549.2, 493.2 | kept as approximate legacy pin | Yellow box (top of the arch) (1.90) |
| pin-open-clothing-pickups-022 | Scuba Gear (dock) | clothing | 548.2, 496.6 | kept as approximate legacy pin | Ocean West Poolside Bar (2.61) |
| pin-open-clothing-pickups-025 | Scuba Gear (dock) | clothing | 555.6, 508.5 | kept as approximate legacy pin | Crowex Submerge Ratface - Steel & Black (1.59) |
| pin-open-clothing-pickups-024 | Scuba Gear (dock) | clothing | 555.5, 511.4 | kept as approximate legacy pin | Unnamed building (3.24) |
| pin-open-clothing-pickups-027 | Scuba Gear (dock) | clothing | 553.5, 512.4 | kept as approximate legacy pin | Vice Beach Marina (3.23) |
| pin-open-clothing-pickups-026 | Scuba Gear (dock) | clothing | 555.7, 514.7 | kept as approximate legacy pin | Vice Beach Marina (1.52) |
| pin-open-clothing-pickups-028 | Scuba Gear (dock) | clothing | 555.1, 516.6 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-clothing-pickups-030 | Scuba Gear (dock) | clothing | 555.9, 519.1 | kept as approximate legacy pin | Unnamed building (2.10) |
| pin-open-hidden-package-281 | Scuba Gear (garage door) | clothing | 512.3, 566.7 | kept as approximate legacy pin | Vice City Oceanarium (0.24) |
| pin-open-clothing-pickups-9075 | Scuba Gear (jetty) | clothing | 407.5, 719.2 | kept as approximate legacy pin | Marina (0.78) |
| pin-open-clothing-pickups-9078 | Scuba Gear (last dock) | clothing | 487.5, 582.3 | kept as approximate legacy pin | Yellow box (dock, by the fuel pumps) (3.07) |
| pin-open-clothing-pickups-9076 | Scuba Gear (shipwreck) | clothing | 347.2, 257.9 | kept as approximate legacy pin | Meteorite Fragment (0.06) |
| pin-open-clothing-pickups-001 | Scuba Gear (yacht) | clothing | 222.6, 427.7 | kept as approximate legacy pin | — |
| pin-open-clothing-souvenir-001 | Shiners (Sunglasses Boutique) | clothing | 520.7, 495.9 | kept as approximate legacy pin | Arcade machines (0.29) |
| pin-open-clothing-pickups-9079 | Snakeskin Bucket Hat | clothing | 375.2, 645.3 | kept as approximate legacy pin | — |
| pin-open-clothing-pickups-046 | Sports Wrap Shades | clothing | 379.2, 307.4 | kept as approximate legacy pin | Tattoo Magazine - Mount Kalaga National Park (0.04) |
| pin-open-clothing-pickups-094 | Square Glasses | clothing | 418.9, 292.6 | kept as approximate legacy pin | "Mount Redhill" (1.81) |
| pin-open-clothing-pickups-060 | Surgeon Mask | clothing | 478.6, 482 | kept as approximate legacy pin | Bus stops (0.74) |
| pin-open-clothing-pickups-009 | Surgical Mask | clothing | 303.5, 493.1 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-clothing-pickups-9081 | Thrillbilly Merch Store | clothing | 362.7, 373.2 | kept as approximate legacy pin | Sculptures: Thrillbilly Mascot (3.27) |
| pin-open-clothing-pickups-056 | Vice Vinyl Shirts and Hats | clothing | 499.8, 459.7 | kept as approximate legacy pin | Vice Vinyl (0.33) |
| pin-open-clothing-pickups-002 | Yard Sale Clothing (missable) | clothing | 441.7, 685.9 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-clothing-pickups-067 | Yellow Glasses (yacht) | clothing | 523.4, 458.2 | kept as approximate legacy pin | Unnamed building (3.54) |
| pin-open-magazine-125 | ¡Bombazo! | collectible | 563.6, 457.9 | kept as approximate legacy pin | RON Stop'N'Snack - Washington Beach (0.11) |
| pin-open-magazine-161 | ¡Bombazo! | collectible | 479.3, 505.1 | kept as approximate legacy pin | ATMs (0.06) |
| pin-open-magazine-164 | ¡Bombazo! | collectible | 487.2, 420.2 | kept as approximate legacy pin | Alpha Convenience Store - Belville (0.02) |
| pin-open-magazine-037 | 11:59 | collectible | 313.8, 425.8 | kept as approximate legacy pin | Eager Beaver Express (0.45) |
| pin-open-magazine-123 | Are You Manifesting? | collectible | 504.2, 455.8 | kept as approximate legacy pin | Pith Heads (0.20) |
| pin-open-magazine-120 | Body Copy | collectible | 568.3, 502 | kept as approximate legacy pin | ATMs (0.19) |
| pin-open-magazine-144 | Body Copy | collectible | 298.3, 495.2 | kept as approximate legacy pin | Safe (0.15) |
| pin-open-magazine-159 | Body Copy | collectible | 472, 480.8 | kept as approximate legacy pin | Side Effect - Orange (0.08) |
| pin-open-magazine-166 | Body Copy | collectible | 442.7, 611.6 | kept as approximate legacy pin | 247 - Hamlet (0.17) |
| pin-open-magazine-180 | Body Copy | collectible | 509.8, 452.4 | kept as approximate legacy pin | Drive-By Shooting (0.14) |
| pin-open-magazine-094 | Bombazo! | collectible | 498.7, 461.7 | kept as approximate legacy pin | 247 - Bayside (0.46) |
| pin-open-book-swap-007 | Book Swap 1 | collectible | 451.5, 683.4 | kept as approximate legacy pin | Book Swaps (0.19) |
| pin-open-magazine-151 | Book: Children of Wizard Wang | collectible | 348, 618.7 | kept as approximate legacy pin | Unnamed building (0.67) |
| pin-open-magazine-104 | Book: Dicked Down in Deep Space | collectible | 316.1, 533.8 | kept as approximate legacy pin | Vaccerine - Pink (0.40) |
| pin-open-magazine-110 | Book: Martha and Lyle's Scrapbook | collectible | 387.2, 253 | kept as approximate legacy pin | Nevaeh - Standard (3.22) |
| pin-open-magazine-139 | Book: The Cowboy's Prayer | collectible | 527.8, 527.7 | kept as approximate legacy pin | Arcade machines (0.41) |
| pin-open-magazine-148 | Book: The Cowboy's Prayer | collectible | 472.4, 313.6 | kept as approximate legacy pin | Safe (0.19) |
| pin-open-magazine-158 | Book: The Cowboy's Prayer | collectible | 410.7, 568.5 | kept as approximate legacy pin | Yellow box (porch) (0.20) |
| pin-open-magazine-135 | Children of Wizard Zang | collectible | 493.7, 477.6 | kept as approximate legacy pin | Children of Wizard Wang (0.32) |
| pin-open-magazine-093 | Drive Shaft | collectible | 498.7, 461.4 | kept as approximate legacy pin | 247 - Bayside (0.19) |
| pin-open-magazine-132 | DriveShaft | collectible | 541, 420.2 | kept as approximate legacy pin | Boris - Bronze (0.71) |
| pin-open-magazine-070 | DriveShaft: The Deviant | collectible | 459.4, 580.4 | kept as approximate legacy pin | Xero Gas - Southside (0.18) |
| pin-open-comics-007 | Ed Comics Universe comics (magazine racks) | collectible | 492.3, 451.6 | kept as approximate legacy pin | Broken-Down Car (0.25) |
| pin-open-magazine-136 | Fire Watch Logbook (Switchback) | collectible | 432.2, 315.5 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-magazine-038 | Foiled | collectible | 313.8, 425.5 | kept as approximate legacy pin | Eager Beaver Gas (0.33) |
| pin-open-magazine-048 | Foiled | collectible | 317.1, 536.5 | kept as approximate legacy pin | Xero Food Mart - Grassrivers (0.25) |
| pin-open-magazine-167 | Foiled | collectible | 406.6, 424.2 | kept as approximate legacy pin | 247 - Emerald Springs (0.23) |
| pin-open-magazine-077 | Foiled #329 | collectible | 346.9, 400 | kept as approximate legacy pin | ATMs (0.11) |
| pin-open-magazine-157 | Gellhorn International Raceway Brochure | collectible | 344.7, 402.4 | kept as approximate legacy pin | Help Me Help You Help Me (0.37) |
| pin-open-magazine-072 | Help Me Help You: The Pyramid of Success | collectible | 466.8, 418.5 | aliased to pin-open-magazine-165 (near-duplicate) | Unnamed building (0.24) |
| pin-open-magazine-121 | High Rollerz | collectible | 568.3, 502.2 | kept as approximate legacy pin | 247 - Ocean Beach (0.08) |
| pin-open-magazine-133 | High Rollerz | collectible | 509.8, 452.1 | kept as approximate legacy pin | ATMs (0.10) |
| pin-open-magazine-113 | High Rollerz Magazine | collectible | 298, 494.9 | kept as approximate legacy pin | LTD Food Mart - Capri (0.17) |
| pin-open-magazine-156 | King Gator Adventure Golf Brochure | collectible | 345.4, 402.2 | kept as approximate legacy pin | Vercetti Gnome (0.28) |
| pin-open-magazine-088 | Law & Litigation in Leonida | collectible | 378.9, 451.3 | kept as approximate legacy pin | Yellow box (upstairs) (0.14) |
| pin-open-magazine-105 | Legends of Ratface: Vermin Vigilante | collectible | 450.4, 506.1 | kept as approximate legacy pin | ATM (Towable) (0.19) |
| pin-open-magazine-160 | Legends of Ratface: Vermin Vigilante | collectible | 479.4, 505 | kept as approximate legacy pin | ATMs (0.20) |
| pin-open-magazine-109 | Lethal By Design | collectible | 501.7, 459.8 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-magazine-154 | Lovers Logbook | collectible | 428.8, 306.9 | kept as approximate legacy pin | Kalisha - Bronze (0.86) |
| pin-open-magazine-087 | Magazine: 11:59: Survivalist Culture | collectible | 317, 536.4 | kept as approximate legacy pin | Xero Food Mart - Grassrivers (0.35) |
| pin-open-magazine-150 | Off the Hook | collectible | 565.2, 473 | kept as approximate legacy pin | Craw Mama! (0.15) |
| pin-open-magazine-152 | Off the Hook | collectible | 352.6, 621.6 | kept as approximate legacy pin | Wenyen Deng - Standard (1.22) |
| pin-open-magazine-068 | Off The Hook - America's No. 1 Fishing Magazine | collectible | 450, 678.6 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-magazine-138 | Off the Hook (boat) | collectible | 419.8, 709.8 | kept as approximate legacy pin | Safe (1.20) |
| pin-open-magazine-035 | Orca: A Whole Different Animal | collectible | 314.7, 716.5 | kept as approximate legacy pin | Drunken Sea Captain (0.23) |
| pin-open-magazine-098 | Pêche | collectible | 477.8, 489.3 | kept as approximate legacy pin | Emilio's Auto Center Food Store (0.18) |
| pin-open-magazine-162 | Pêche | collectible | 425.6, 616.8 | kept as approximate legacy pin | Righto Cash & Carry (0.35) |
| pin-open-magazine-178 | Pêche | collectible | 541.2, 420.3 | kept as approximate legacy pin | Boris - Bronze (0.58) |
| pin-open-magazine-145 | Pêche Number 69 | collectible | 459.5, 580.1 | kept as approximate legacy pin | Taylor Blanc - Standard (0.03) |
| pin-open-magazine-032 | Remote Strike (Book) | collectible | 316.5, 715.4 | kept as approximate legacy pin | Unnamed building (0.85) |
| pin-open-magazine-155 | Rodgers Ranch & Shooting Range Brochure | collectible | 344.9, 402.2 | kept as approximate legacy pin | Help Me Help You Help Me (0.22) |
| pin-open-comics-011 | RX Men | collectible | 564.9, 473 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-comics-010 | RX Men: Paging Dr. Placebo! | collectible | 471.7, 480.6 | kept as approximate legacy pin | Xero Food Mart - Rockridge (0.28) |
| pin-open-comics-003 | Special Friends Force | collectible | 489.7, 476.2 | kept as approximate legacy pin | Xero Gas - Crosstown (0.05) |
| pin-open-comics-009 | Special Friends Force | collectible | 443, 611.5 | kept as approximate legacy pin | Christian Yee - Deep Red (0.13) |
| pin-open-style-magazine-002 | Styling Magazine: Cat Eyes (Orange Neon & Purple) | collectible | 557.7, 508.3 | kept as approximate legacy pin | Crowex Submerge Ratface - Steel & Black (0.58) |
| pin-open-magazine-033 | Styling Magazine: Lucia Make-up | collectible | 349.1, 740.3 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-style-magazine-004 | Styling Magazine: Pixie Cut | collectible | 573.1, 455.2 | kept as approximate legacy pin | Albany Hotel (0.32) |
| pin-open-magazine-066 | Tattoo Magazine (lovers' camp) | collectible | 428.7, 307.2 | kept as approximate legacy pin | Kalisha - Bronze (0.58) |
| pin-open-magazine-143 | Tattoo Magazine: Stranded Merchandise | collectible | 347.4, 257.6 | kept as approximate legacy pin | Meteorite Fragment (0.37) |
| pin-open-comics-004 | The Johnsons | collectible | 489.4, 476.2 | kept as approximate legacy pin | Xero Gas - Crosstown (0.32) |
| pin-open-comics-012 | The Johnsons | collectible | 484.3, 484.3 | kept as approximate legacy pin | ATMs (0.12) |
| pin-open-playlist-004 | The Sniper of La Perle 1 | collectible | 490.8, 474.5 | kept as approximate legacy pin | Lights, Camera, Affirmative Action (0.08) |
| pin-open-playlist-003 | The Sniper of La Perle 2 | collectible | 482.8, 471.1 | kept as approximate legacy pin | Unique Playlists (0.26) |
| pin-open-playlist-002 | The Sniper of La Perle 3 | collectible | 479.2, 468.5 | kept as approximate legacy pin | Unique Playlists (0.25) |
| pin-open-playlist-001 | The Sniper of La Perle 4 | collectible | 480.6, 465.3 | kept as approximate legacy pin | Vetiver Minimarket (0.11) |
| pin-open-playlist-007 | The Vault Radio 1 | collectible | 487.5, 497.2 | kept as approximate legacy pin | ATMs (0.16) |
| pin-open-playlist-005 | The Vault Radio 2 | collectible | 487.3, 496.9 | kept as approximate legacy pin | ATMs (0.07) |
| pin-open-playlist-006 | The Vault Radio 3 | collectible | 488.6, 496.9 | kept as approximate legacy pin | ATMs (0.30) |
| pin-open-magazine-131 | Trigger Happy | collectible | 340.3, 529.7 | kept as approximate legacy pin | Scoop Containers (0.58) |
| pin-open-magazine-118 | Trigger Happy #99 | collectible | 517, 385.8 | kept as approximate legacy pin | Xero Food Mart - Waning Sands (0.03) |
| pin-open-magazine-117 | Trigger Happy: Bad Bitch Edition | collectible | 450.5, 506 | kept as approximate legacy pin | ATM (Towable) (0.32) |
| pin-open-magazine-099 | Two Pricks in the Bush | collectible | 513.7, 397.7 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-comics-002 | Un Extraño Rescate | collectible | 429.3, 642.1 | kept as approximate legacy pin | — |
| pin-open-magazine-127 | Watch guard logbook | collectible | 416.4, 289.9 | kept as approximate legacy pin | Malena - Pink (0.18) |
| pin-open-magazine-124 | Watchpost Log Book | collectible | 379.2, 307.6 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-treasure-052 | Gold Doubloon (Nuestra Señora del Ocio) | doubloon | 497.7, 676.5 | aliased to pin-open-underwater-004 (near-duplicate) | Nuestra Señora del Ocio (1.22) |
| pin-open-treasure-053 | Gold Doubloon (Nuestra Señora del Ocio) #2 | doubloon | 497.3, 676.9 | aliased to pin-open-underwater-004 (near-duplicate) | Nuestra Señora del Ocio (0.74) |
| pin-open-treasure-054 | Gold Doubloon (Nuestra Señora del Ocio) #3 | doubloon | 497.8, 676.6 | aliased to pin-open-underwater-004 (near-duplicate) | Nuestra Señora del Ocio (1.28) |
| pin-open-treasure-051 | Gold Doubloons (Nuestra Señora del Ocio) | doubloon | 497.3, 676.7 | aliased to pin-open-underwater-004 (near-duplicate) | Nuestra Señora del Ocio (0.77) |
| pin-open-drone-race-001 | Top Fun Drones - Abandoned Mining Pit | drone | 402, 275.7 | aliased to pin-open-drone-race-003 (near-duplicate) | Top Fun Drones (Moreau) (0.58) |
| pin-open-drone-race-002 | Top Fun Drones - Adler Creek | drone | 402.1, 275.7 | aliased to pin-open-drone-race-003 (near-duplicate) | Top Fun Drones (Moreau) (0.50) |
| pin-open-drone-race-017 | Top Fun Drones - Allied Crystal | drone | 428.6, 410.4 | kept as approximate legacy pin | — |
| pin-open-drone-race-026 | Top Fun Drones - Apollo Aggregates | drone | 422.7, 487.6 | kept as approximate legacy pin | Gadget Jim's Wholesale Electronics (0.59) |
| pin-open-drone-race-036 | Top Fun Drones - Avarice Petroleum | drone | 567.6, 539.8 | kept as approximate legacy pin | Scoop Crate (0.19) |
| pin-open-drone-race-022 | Top Fun Drones - Camp Moonflower | drone | 380.4, 483.2 | kept as approximate legacy pin | Marina (0.54) |
| pin-open-drone-race-028 | Top Fun Drones - Capri Lake | drone | 309.9, 496.7 | kept as approximate legacy pin | Unnamed building (0.99) |
| pin-open-drone-race-030 | Top Fun Drones - Capri Train Station | drone | 309.6, 496.7 | kept as approximate legacy pin | Bus stops (1.08) |
| pin-open-drone-race-018 | Top Fun Drones - Captain O'Malley Marina | drone | 428.5, 410.4 | kept as approximate legacy pin | — |
| pin-open-drone-race-040 | Top Fun Drones - Deep Roots | drone | 442.2, 616.2 | kept as approximate legacy pin | Cash... (0.92) |
| pin-open-drone-race-009 | Top Fun Drones - Draper Island Terminal | drone | 280.2, 353.6 | kept as approximate legacy pin | Stunt jump (2.43) |
| pin-open-drone-race-008 | Top Fun Drones - Draper Refinery East | drone | 280.4, 353.5 | kept as approximate legacy pin | Stunt jump (2.23) |
| pin-open-drone-race-007 | Top Fun Drones - Draper Refinery West | drone | 280.6, 353.4 | kept as approximate legacy pin | Stunt jump (2.03) |
| pin-open-drone-race-013 | Top Fun Drones - Evergreen Mall | drone | 503.3, 397.8 | kept as approximate legacy pin | Yellow box (top of the antenna) (0.53) |
| pin-open-drone-race-033 | Top Fun Drones - Future Leonida Art Museum | drone | 513.4, 507.8 | kept as approximate legacy pin | Dock Ring (0.68) |
| pin-open-drone-race-015 | Top Fun Drones - Hot Skidz | drone | 503, 397.8 | kept as approximate legacy pin | Yellow box (top of the antenna) (0.54) |
| pin-open-drone-race-034 | Top Fun Drones - Ivory Tower | drone | 567.9, 539.7 | kept as approximate legacy pin | Scoop Crate (0.51) |
| pin-open-drone-race-024 | Top Fun Drones - Kowaachobee Village | drone | 380, 483.2 | kept as approximate legacy pin | Marina (0.94) |
| pin-open-drone-race-021 | Top Fun Drones - Leaf Links | drone | 554.5, 441.8 | kept as approximate legacy pin | Unnamed building (1.01) |
| pin-open-drone-race-012 | Top Fun Drones - Manifest Canyon | drone | 336.6, 354.4 | kept as approximate legacy pin | — |
| pin-open-drone-race-037 | Top Fun Drones - Marshland Animal Park | drone | 385.9, 603.3 | kept as approximate legacy pin | Leonida RC Raceway (0.73) |
| pin-open-drone-race-027 | Top Fun Drones - Navitrak | drone | 422.6, 487.6 | kept as approximate legacy pin | Gadget Jim's Wholesale Electronics (0.67) |
| pin-open-drone-race-010 | Top Fun Drones - Port Gellhorn | drone | 336.8, 354.3 | kept as approximate legacy pin | — |
| pin-open-drone-race-042 | Top Fun Drones - Power Station North | drone | 442.5, 616.2 | kept as approximate legacy pin | Cash... (0.98) |
| pin-open-drone-race-041 | Top Fun Drones - Power Station South | drone | 442.3, 616.2 | kept as approximate legacy pin | Cash... (0.93) |
| pin-open-drone-race-029 | Top Fun Drones - Ravella Drive | drone | 309.8, 496.7 | kept as approximate legacy pin | Unnamed building (1.08) |
| pin-open-drone-race-011 | Top Fun Drones - Red Apple Orchard | drone | 336.7, 354.3 | kept as approximate legacy pin | — |
| pin-open-drone-race-005 | Top Fun Drones - Rushwood Logging | drone | 489.1, 319.3 | kept as approximate legacy pin | Rider Butler - Silver (1.22) |
| pin-open-drone-race-032 | Top Fun Drones - Shoreline Market | drone | 513.5, 507.6 | kept as approximate legacy pin | Dock Ring (0.85) |
| pin-open-drone-race-019 | Top Fun Drones - St. Vitus Medical Center | drone | 554.7, 441.8 | kept as approximate legacy pin | Unnamed building (0.92) |
| pin-open-drone-race-023 | Top Fun Drones - Swampy Sal's Safari Park | drone | 380.2, 483.2 | kept as approximate legacy pin | Marina (0.74) |
| pin-open-drone-race-004 | Top Fun Drones - Tallaloko Lakeside Resort | drone | 489, 319.2 | kept as approximate legacy pin | Rider Butler - Silver (1.08) |
| pin-open-drone-race-035 | Top Fun Drones - The Jamaica | drone | 567.7, 539.8 | kept as approximate legacy pin | Scoop Crate (0.28) |
| pin-open-drone-race-014 | Top Fun Drones - Thundergolf | drone | 503.2, 397.8 | kept as approximate legacy pin | Yellow box (top of the antenna) (0.51) |
| pin-open-drone-race-025 | Top Fun Drones - Tisha-Wocka Flea Market | drone | 422.8, 487.5 | kept as approximate legacy pin | Gadget Jim's Wholesale Electronics (0.59) |
| pin-open-drone-race-020 | Top Fun Drones - Vice Regal Hotel | drone | 554.6, 441.8 | kept as approximate legacy pin | Unnamed building (1.01) |
| pin-open-drone-race-016 | Top Fun Drones - Waste Transfer Services | drone | 428.6, 410.4 | kept as approximate legacy pin | — |
| pin-open-drone-race-038 | Top Fun Drones - Watson Bay | drone | 385.8, 603.4 | kept as approximate legacy pin | Leonida RC Raceway (0.81) |
| pin-open-drone-race-031 | Top Fun Drones - Wildland Zoo | drone | 513.7, 507.5 | kept as approximate legacy pin | Dock Ring (1.07) |
| pin-tf-5 | Top Fun: Balsero | drone | 440, 480 | kept as approximate legacy pin | Unnamed building (0.64) |
| pin-tf-4 | Top Fun: Buckskin Swamp | drone | 385.1, 490.7 | kept as approximate legacy pin | Kowaachobee Hotel & Casino (0.06) |
| pin-tf-3 | Top Fun: Capri | drone | 298.3, 488 | kept as approximate legacy pin | Train Bridge (0.03) |
| pin-tf-9 | Top Fun: Dalton Island | drone | 566, 558 | kept as approximate legacy pin | Unnamed building (0.78) |
| pin-tf-8 | Top Fun: Downtown | drone | 491.5, 520 | kept as approximate legacy pin | Pay 'n' Spray - Downtown (0.57) |
| pin-tf-7 | Top Fun: Draper Island | drone | 287.2, 355.1 | kept as approximate legacy pin | Factory (1.82) |
| pin-tf-1 | Top Fun: Hamlet | drone | 430.3, 620.1 | kept as approximate legacy pin | Beacon (0.05) |
| pin-tf-13 | Top Fun: Millport | drone | 487.4, 294.8 | kept as approximate legacy pin | Port (1.12) |
| pin-tf-14 | Top Fun: Moreau | drone | 415, 255 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-tf-6 | Top Fun: Port Gellhorn | drone | 329.8, 347.3 | kept as approximate legacy pin | Red Apple Orchard (0.05) |
| pin-tf-10 | Top Fun: Vice Beach | drone | 534.7, 439.5 | kept as approximate legacy pin | Leaf Links Golf Club (0.58) |
| pin-tf-11 | Top Fun: Waning Sands | drone | 508, 379.3 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-tf-2 | Top Fun: Watson Bay | drone | 356, 618 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-drop-pg-hub | Fencing Drop-Off — Port Gellhorn Dock | dropoff | 300, 432 | kept as approximate legacy pin | Unnamed building (2.41) |
| pin-drop-vc-hub | Fencing Drop-Off — Vice City Stash Lock | dropoff | 478, 474 | kept as approximate legacy pin | ATMs (0.41) |
| pin-open-fence-004 | Hamlet Pawn | dropoff | 432.4, 625.4 | aliased to pin-open-smash-n-grab-004 (near-duplicate) | Unnamed building (0.04) |
| pin-open-fence-002 | La Perle Pawn Shop | dropoff | 492.7, 460.3 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-pay-n-spray-004 | Pay 'n' Spray - Grassrivers | dropoff | 315, 532.8 | kept as approximate legacy pin | Pay 'n' Spray - Grassrivers (0.14) |
| pin-open-pay-n-spray-019 | Pay 'n' Spray - Millport | dropoff | 478.2, 308.2 | kept as approximate legacy pin | Pay 'n' Spray - Millport (0.09) |
| pin-open-pay-n-spray-013 | Pay 'n' Spray - Ocean Beach | dropoff | 569.4, 483.3 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-pay-n-spray-015 | Pay 'n' Spray - Waning Sands | dropoff | 522, 394.6 | kept as approximate legacy pin | Pay 'n' Spray - Waning Sands (0.10) |
| pin-open-fence-001 | Vice City Pawn | dropoff | 491.3, 475.4 | aliased to pin-gtadb-l539 (near-duplicate) | Meghan - Bronze (0.08) |
| pin-open-random-event-720 | '90s Elegy Street Racer | encounter | 498.6, 440.2 | kept as approximate legacy pin | Scoop Containers (1.20) |
| pin-open-random-event-060 | A Couple's Dream | encounter | 344.8, 402.8 | kept as approximate legacy pin | Help Me Help You Help Me (0.53) |
| pin-open-random-event-829 | A Ride for Bifarrada | encounter | 349.3, 364.3 | kept as approximate legacy pin | Broken-Down Car (0.08) |
| pin-open-random-event-220 | Abandoned Vehicle Fire | encounter | 376.3, 737.7 | kept as approximate legacy pin | Van Stuck in the Mud (1.44) |
| pin-open-random-event-1008 | Advice for $1 | encounter | 488.4, 318.2 | kept as approximate legacy pin | Rider Butler - Silver (0.09) |
| pin-open-random-event-101 | AI Ex-CEO | encounter | 577.9, 530.5 | kept as approximate legacy pin | Maleek Rivers - Gold (3.69) |
| pin-open-random-event-589 | Alien Abduction | encounter | 341, 435.4 | kept as approximate legacy pin | Turn 10 (3.42) |
| pin-open-random-event-148 | Alien Aficionado | encounter | 347.3, 351.2 | kept as approximate legacy pin | Bud the Alien Hunter (0.55) |
| pin-open-random-event-248 | Alien Conspiracy Ranter | encounter | 442.3, 276.4 | kept as approximate legacy pin | Bud the Alien Hunter (0.88) |
| pin-open-random-event-063 | Alien Encounter | encounter | 336.3, 399.5 | kept as approximate legacy pin | Suspicious Abandoned Car (0.23) |
| pin-open-random-event-451 | Alien Fan | encounter | 328.1, 332.7 | kept as approximate legacy pin | Bud the Alien Hunter (1.19) |
| pin-open-random-event-599 | Alien Nightmare | encounter | 344.2, 403.1 | kept as approximate legacy pin | Starlet Motel (0.30) |
| pin-open-random-event-405 | Alien Spotting | encounter | 341.7, 360.4 | kept as approximate legacy pin | Blood Smith - Standard (0.68) |
| pin-open-random-event-1118 | Alvan's Ghost | encounter | 418.1, 292.8 | kept as approximate legacy pin | "Mount Redhill" (1.54) |
| pin-open-random-event-309 | Angry Man on His Car | encounter | 334.5, 381 | kept as approximate legacy pin | Dicken Buns (1.78) |
| pin-open-random-event-333 | Animal Rights Protest | encounter | 510.6, 565.2 | kept as approximate legacy pin | Vice City Oceanarium (0.44) |
| pin-open-random-event-868 | Antlerlocked Bucks | encounter | 237.8, 501.6 | kept as approximate legacy pin | — |
| pin-open-random-event-247 | Apple Shot (Beefslap) | encounter | 389.1, 355.6 | kept as approximate legacy pin | Thrillbilly Mud Club: Skid Loop (0.98) |
| pin-open-random-event-238 | Apple Shot (ride to the race track) | encounter | 371.2, 393.4 | kept as approximate legacy pin | Broken-Down Car (0.24) |
| pin-open-random-event-976 | Armed Carjacker | encounter | 496.5, 487.7 | kept as approximate legacy pin | Electric chargers (0.82) |
| pin-open-random-event-328 | Armored Truck Robbery | encounter | 481.1, 506.7 | kept as approximate legacy pin | Bus stops (0.16) |
| pin-open-random-event-176 | Assassination | encounter | 355.6, 740.6 | kept as approximate legacy pin | American Eel (1.39) |
| pin-open-random-event-221 | ATM Scam | encounter | 314.3, 426.7 | kept as approximate legacy pin | ATM (Towable) (0.29) |
| pin-open-random-event-327 | ATM Theft (tow truck) | encounter | 509.5, 451.9 | kept as approximate legacy pin | Gas Station (0.21) |
| pin-open-random-event-885 | Attacked by Kolts | encounter | 301.2, 386 | kept as approximate legacy pin | Gellhorn Outfitters (0.08) |
| pin-open-random-event-672 | Attempted Robbery | encounter | 316.5, 376.5 | kept as approximate legacy pin | Car Wash (0.87) |
| pin-open-random-event-745 | Autonomous Car | encounter | 468.2, 478.7 | kept as approximate legacy pin | Fleeca Field Parking Garage (0.58) |
| pin-open-random-event-670 | Bag Robbery (gas station) | encounter | 387.8, 445.5 | kept as approximate legacy pin | Emerald Springs Country Store Gas (0.42) |
| pin-open-random-event-191 | Banana Robbery | encounter | 394.6, 420 | kept as approximate legacy pin | Tucker's Citrus Farms (0.06) |
| pin-open-random-event-1046 | Banana Robbery | encounter | 492.8, 451.8 | kept as approximate legacy pin | Daisy - Standard (0.27) |
| pin-open-random-event-308 | Bear Attack | encounter | 371.8, 447.8 | kept as approximate legacy pin | Bear Encounter (2.49) |
| pin-open-random-event-372 | Bear Attack | encounter | 361.9, 364.8 | kept as approximate legacy pin | Bear Encounter (1.23) |
| pin-open-random-event-453 | Bear Attack | encounter | 367.2, 282.1 | kept as approximate legacy pin | Bear Encounter (0.70) |
| pin-open-random-event-553 | Bear Attack | encounter | 424.9, 264.1 | kept as approximate legacy pin | Bear Encounter (0.30) |
| pin-open-random-event-838 | Bear Attack | encounter | 452.7, 298.3 | kept as approximate legacy pin | Bear Encounter (1.27) |
| pin-open-random-event-598 | Bear Attack (rich man) | encounter | 416.2, 318 | kept as approximate legacy pin | Bear Encounter (0.77) |
| pin-open-random-event-045 | Bear Encounter | encounter | 428.8, 293.1 | kept as approximate legacy pin | Meteorite Fragment (2.61) |
| pin-open-random-event-299 | Bear in a Dumpster | encounter | 369.7, 392.4 | kept as approximate legacy pin | Broken-Down Car (1.20) |
| pin-open-random-event-793 | Bear in a Dumpster | encounter | 332.6, 304.8 | kept as approximate legacy pin | Pay 'n' Spray - Grayson (0.42) |
| pin-open-random-event-948 | Bear in a Dumpster | encounter | 409.4, 674.9 | kept as approximate legacy pin | Scoop Containers (0.34) |
| pin-open-random-event-996 | Bear in a Dumpster | encounter | 333.7, 379.2 | kept as approximate legacy pin | Dicken Buns (0.19) |
| pin-open-random-event-104 | Bear Protesters (animal transport) | encounter | 381.4, 502.3 | kept as approximate legacy pin | Polar Bear Protest (1.93) |
| pin-open-random-event-840 | Bears Fighting | encounter | 403.9, 252.8 | kept as approximate legacy pin | Meteorite Fragment (1.66) |
| pin-open-random-event-895 | Bears Fighting | encounter | 348.9, 296.2 | kept as approximate legacy pin | Arcade machines (2.22) |
| pin-open-random-event-087 | Beefslap | encounter | 336.9, 400.1 | kept as approximate legacy pin | Broken-Down Car (0.40) |
| pin-open-random-event-806 | Beefslap Needs a Ride | encounter | 349.3, 364.1 | kept as approximate legacy pin | Broken-Down Car (0.12) |
| pin-open-random-event-1215 | Beefslap Needs a Ride | encounter | 492.7, 384 | kept as approximate legacy pin | Broken-Down Car (0.27) |
| pin-open-random-event-089 | Being Hunted | encounter | 437.2, 248.2 | kept as approximate legacy pin | — |
| pin-open-random-event-1014 | Bibi's Cousin Robbery | encounter | 313.2, 391.4 | kept as approximate legacy pin | Happy Nails (0.24) |
| pin-open-random-event-002 | Bigfoot | encounter | 406.7, 611.6 | kept as approximate legacy pin | Under the Bridge (2.96) |
| pin-open-random-event-399 | Bigfoot Scare | encounter | 374.7, 434 | kept as approximate legacy pin | Elias Delgado - Light Blue (0.17) |
| pin-open-random-event-986 | Biker Gang at Delights | encounter | 313.5, 400.3 | aliased to pin-gtadb-l629 (near-duplicate) | Harley - Standard (0.41) |
| pin-open-random-event-1023 | Biker Road Rage | encounter | 426.5, 487.9 | kept as approximate legacy pin | Boiled Peanuts Stand (0.54) |
| pin-open-random-event-393 | Bikers About to Kill a Man | encounter | 487.3, 374.5 | kept as approximate legacy pin | Scoop Crate (0.67) |
| pin-open-random-event-390 | Bikers Kill a Former Member | encounter | 422.4, 383.8 | kept as approximate legacy pin | Scoop Containers (1.01) |
| pin-open-random-event-202 | Blow Dart Kidnapping (side mission) | encounter | 459.9, 226.6 | kept as approximate legacy pin | — |
| pin-open-random-event-163 | Boar Rams a Man | encounter | 408.5, 677.7 | kept as approximate legacy pin | Cocaine (in the tree) (0.31) |
| pin-open-random-event-457 | Bud (drinking on his car at night) | encounter | 326, 412.3 | kept as approximate legacy pin | Bud the Alien Hunter (0.19) |
| pin-open-random-event-339 | Bud on the Train Tracks | encounter | 421.8, 273.8 | kept as approximate legacy pin | Bud the Alien Hunter (0.09) |
| pin-open-random-event-864 | Bud the UFO Believer | encounter | 281.1, 458.1 | kept as approximate legacy pin | Bud the Alien Hunter (0.87) |
| pin-open-random-event-719 | Bud: Satellite Landing | encounter | 396.5, 255.7 | kept as approximate legacy pin | — |
| pin-open-random-event-450 | Bud: Something Falls from the Sky | encounter | 340.5, 379.1 | kept as approximate legacy pin | Bud the Alien Hunter (0.28) |
| pin-open-random-event-758 | Bunker Explosion | encounter | 436.5, 475.2 | kept as approximate legacy pin | Yellow box #426 (0.57) |
| pin-open-random-event-431 | Burning Car | encounter | 330.1, 408.4 | kept as approximate legacy pin | Broken-Down Car (2.80) |
| pin-open-random-event-099 | Burning Car Collision | encounter | 346.6, 292.6 | kept as approximate legacy pin | Tusi Taufua - Green (2.80) |
| pin-open-random-event-496 | Burning Man | encounter | 256.4, 527.2 | kept as approximate legacy pin | — |
| pin-open-random-event-317 | Caged Sphynx Cat | encounter | 467.1, 434.7 | kept as approximate legacy pin | Xero Gas - Belville (0.79) |
| pin-open-random-event-047 | Caleb, the Drunk Tractor Driver | encounter | 395.6, 413.8 | kept as approximate legacy pin | — |
| pin-open-random-event-292 | Caleb, the Drunk Tractor Driver | encounter | 363.3, 401.9 | kept as approximate legacy pin | — |
| pin-open-random-event-814 | Caleb, the Drunk Tractor Driver | encounter | 373.7, 422.3 | kept as approximate legacy pin | Meteorite Fragment (2.53) |
| pin-open-random-event-341 | Cannon Smokers | encounter | 316.7, 362.9 | kept as approximate legacy pin | Weed (table with a bong) (0.32) |
| pin-open-random-event-459 | Capture Tootsie the Cow | encounter | 386.3, 407.7 | kept as approximate legacy pin | — |
| pin-open-random-event-581 | Car Accident (cocaine in the trunk) | encounter | 361.2, 436.3 | kept as approximate legacy pin | Safe (2.88) |
| pin-open-random-event-892 | Car Accident (cocaine in the trunk) | encounter | 310.5, 706.4 | kept as approximate legacy pin | Shoreman Ships (1.88) |
| pin-open-random-event-926 | Car Accident (dead driver) | encounter | 310.7, 706.4 | kept as approximate legacy pin | Shoreman Ships (1.69) |
| pin-open-random-event-669 | Car Accident (rollover) | encounter | 384.4, 285.2 | kept as approximate legacy pin | ATM (Towable) (2.08) |
| pin-open-random-event-790 | Car Accident Police Check | encounter | 405.1, 378.8 | kept as approximate legacy pin | Landmarks: Old Goliath (1.84) |
| pin-open-random-event-1102 | Car Accident Police Check | encounter | 316.1, 408.3 | kept as approximate legacy pin | President Blunt - Red (1.20) |
| pin-open-random-event-1169 | Car Bomber | encounter | 313.4, 424.9 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-random-event-934 | Car Crash Argument | encounter | 330.8, 398.8 | kept as approximate legacy pin | Van Stuck in the Mud (1.51) |
| pin-open-random-event-673 | Car Doing Donuts | encounter | 316.1, 377.1 | kept as approximate legacy pin | Car Wash (1.57) |
| pin-open-random-event-375 | Car Fight | encounter | 451.2, 496.1 | kept as approximate legacy pin | Gang Execution (0.87) |
| pin-open-random-event-140 | Car Jacking Lesson | encounter | 304.5, 389.2 | kept as approximate legacy pin | Church (1.49) |
| pin-open-random-event-896 | Car Theft Gone Wrong | encounter | 475.7, 522.8 | kept as approximate legacy pin | Scoop Crate (1.08) |
| pin-open-random-event-1004 | Carjacker at Gunpoint | encounter | 564.6, 517.7 | kept as approximate legacy pin | Üder Milkén (1.06) |
| pin-open-random-event-621 | Carjacker Kidnaps You | encounter | 429.9, 654 | kept as approximate legacy pin | Electric chargers (1.53) |
| pin-open-random-event-204 | Carjackers at Gunpoint | encounter | 341.9, 389.1 | kept as approximate legacy pin | Attempted Carjacking (0.41) |
| pin-open-random-event-1156 | Carjacking (woman with a bag) | encounter | 422.5, 624.5 | kept as approximate legacy pin | Vice City Portal: 11. LPL Substation (B) (1.26) |
| pin-open-random-event-667 | Carjacking Gone Wrong | encounter | 353, 736 | kept as approximate legacy pin | Unnamed building (3.15) |
| pin-open-random-event-712 | Carjacking Women | encounter | 476.7, 482.8 | kept as approximate legacy pin | Attempted Carjacking (0.49) |
| pin-open-random-event-744 | Cashier Asks to Hold Your Gun | encounter | 332.3, 305.2 | kept as approximate legacy pin | Huck's Pump & Go (0.18) |
| pin-open-random-event-947 | Cashier Wants Your Gun | encounter | 449.9, 579.4 | kept as approximate legacy pin | Discount Liquors (0.13) |
| pin-open-random-event-1075 | Cashier Wants Your Gun | encounter | 371.4, 504.8 | kept as approximate legacy pin | General Surgeon - Light Blue (0.29) |
| pin-open-random-event-427 | Cashier with Asthma | encounter | 313.1, 391 | kept as approximate legacy pin | Game Horde (0.23) |
| pin-open-random-event-144 | Caveman vs Panther | encounter | 441, 263.8 | kept as approximate legacy pin | Metal Box (with weed) (1.08) |
| pin-open-random-event-1189 | Celine by the Pool | encounter | 576.2, 462.4 | kept as approximate legacy pin | Y Hotel Outdoor Bar (0.70) |
| pin-open-random-event-795 | Celine's Treatment Room 04 | encounter | 571.8, 462.1 | kept as approximate legacy pin | Y Hotel Fitness Club (0.25) |
| pin-open-random-event-1188 | Celine's Workout | encounter | 571.8, 461.8 | kept as approximate legacy pin | Basketball hoops (0.36) |
| pin-open-side-mission-041 | Check Out McKittrick Farm (Kyle's flyer) | encounter | 344.2, 403.4 | kept as approximate legacy pin | Starlet Motel (0.12) |
| pin-open-random-event-761 | Choke-Out Challenge | encounter | 571.1, 529 | kept as approximate legacy pin | Unnamed building (2.11) |
| pin-open-random-event-898 | Choke-Out Challenge | encounter | 574.2, 505.3 | kept as approximate legacy pin | Tow Truck Scuffle (2.49) |
| pin-open-random-event-927 | Choke-Out Challenge | encounter | 560.2, 484.3 | kept as approximate legacy pin | Unnamed building (0.64) |
| pin-open-random-event-1003 | Choke-Out Challenge | encounter | 575.5, 490.1 | kept as approximate legacy pin | LomBike in Ocean Beach (1.14) |
| pin-open-random-event-759 | Cigarette Tip-Off | encounter | 486.2, 467.5 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-random-event-863 | Cigarette Tip-Off | encounter | 486.2, 488.6 | kept as approximate legacy pin | Stunt jump (0.63) |
| pin-open-random-event-880 | Cigarette Tip-Off | encounter | 480.2, 464 | kept as approximate legacy pin | ATMs (0.26) |
| pin-open-random-event-919 | Cigarette Tip-Off | encounter | 490.8, 476.6 | kept as approximate legacy pin | Electric chargers (0.59) |
| pin-open-random-event-1164 | Cigarette Tip-Off | encounter | 510.1, 437.6 | kept as approximate legacy pin | Under the Bridge (1.26) |
| pin-open-random-event-324 | Cigarette Trick | encounter | 424.8, 488.2 | kept as approximate legacy pin | The Jewelry Place (0.22) |
| pin-open-random-event-470 | Cigarette Trick | encounter | 449.9, 674 | kept as approximate legacy pin | Hamilton Private Health Clinic (0.56) |
| pin-open-random-event-1090 | Cigarette Trick | encounter | 418.6, 709.7 | kept as approximate legacy pin | Cocaine Flamingo (0.46) |
| pin-open-random-event-112 | Clumsy Car Thief | encounter | 308.2, 413 | kept as approximate legacy pin | Mason's Seafood Restaurant (1.23) |
| pin-open-random-event-012 | Cocaine Yacht | encounter | 285.6, 586.9 | kept as approximate legacy pin | Stash Bag (cartel boat, lower deck) (2.85) |
| pin-open-random-event-020 | Cocaine Yacht Shark Attack | encounter | 318.8, 618.6 | kept as approximate legacy pin | Doubloons (3.55) |
| pin-open-random-event-564 | Cool Dog Camping (night) | encounter | 393.2, 675.6 | kept as approximate legacy pin | Jet Ski Dog Destination (0.11) |
| pin-open-random-event-038 | Cool Dog on a Jet Ski | encounter | 388.3, 674.5 | kept as approximate legacy pin | — |
| pin-open-random-event-526 | Cool Dog on a Jet Ski | encounter | 485.7, 686.9 | kept as approximate legacy pin | — |
| pin-open-random-event-1068 | Cool Dog on a Jet Ski | encounter | 326.7, 629.3 | kept as approximate legacy pin | Leonida Bay Carcass (1.90) |
| pin-open-random-event-1112 | Cool Dog on a Jet Ski | encounter | 408, 227.3 | kept as approximate legacy pin | Meteorite Fragment (2.66) |
| pin-open-random-event-501 | Cop Shoots Cop | encounter | 572.8, 500.6 | kept as approximate legacy pin | Escape from a Police Stop (0.37) |
| pin-open-random-event-353 | Cop Tied to a Chair | encounter | 459, 502.3 | kept as approximate legacy pin | Gang Execution (0.85) |
| pin-open-random-event-822 | Cops Planting Drugs on a Civilian | encounter | 491.2, 489.1 | kept as approximate legacy pin | Melody Theater (1.18) |
| pin-open-random-event-125 | Corrupt Cops Rob a Dealer | encounter | 315.2, 416.2 | kept as approximate legacy pin | Corrupt Police Shakedown (0.44) |
| pin-open-random-event-1120 | Corrupt Cops Stop a Woman (Golf Clubs) | encounter | 307.6, 518.2 | kept as approximate legacy pin | Brianna Blue - Purple (0.24) |
| pin-open-random-event-535 | Corrupted Cops | encounter | 439.8, 613.4 | kept as approximate legacy pin | Roadside Police Search (0.71) |
| pin-open-random-event-377 | Costumed Deer Hunter | encounter | 365.9, 627.7 | kept as approximate legacy pin | Hunting Accident (1.59) |
| pin-open-random-event-977 | Couple Tries to Steal Your Car | encounter | 405.9, 459.9 | kept as approximate legacy pin | Attempted Carjacking (0.85) |
| pin-open-random-event-484 | Crashed Package Delivery | encounter | 438.2, 513.3 | kept as approximate legacy pin | Unnamed building (2.58) |
| pin-open-random-event-1009 | Creepy Tourist at the Y Hotel | encounter | 574.2, 462.6 | kept as approximate legacy pin | Y Hotel Indoor Bar (0.10) |
| pin-open-random-event-891 | Criminal Carjacker (Harborside Park) | encounter | 474.5, 508.2 | kept as approximate legacy pin | Street Ambush (0.10) |
| pin-open-random-event-356 | Criminal Transport | encounter | 481.6, 466.8 | kept as approximate legacy pin | Alvin Orlowski - Standard (1.23) |
| pin-open-random-event-874 | Crooked Cops | encounter | 438.1, 621.2 | kept as approximate legacy pin | Corrupt Police Shakedown (0.60) |
| pin-open-random-event-541 | Cyclist Confrontation | encounter | 467.1, 434.1 | kept as approximate legacy pin | Xero Gas - Belville (0.33) |
| pin-open-random-event-392 | Cyclist Road Rage | encounter | 562.4, 507.4 | kept as approximate legacy pin | Broken-Down Car (0.30) |
| pin-open-random-event-935 | Dead Woman with a Phone Video | encounter | 355.1, 279.6 | kept as approximate legacy pin | Meteorite Fragment (0.21) |
| pin-open-random-event-119 | Dirty Cops (hangar) | encounter | 327.8, 589.4 | kept as approximate legacy pin | Henry J Edwards Airport (0.45) |
| pin-open-random-event-155 | Disgruntled Employee | encounter | 332.1, 305.1 | kept as approximate legacy pin | Huck's Pump & Go (0.09) |
| pin-open-random-event-166 | Dodos Rising | encounter | 509.6, 365.2 | kept as approximate legacy pin | Polar Bear Protest (1.24) |
| pin-open-random-event-765 | Dog Camp | encounter | 480.5, 250.9 | kept as approximate legacy pin | Meteorite Fragment (1.29) |
| pin-open-random-event-962 | Dog Howling for Its Owner | encounter | 337.4, 295.2 | kept as approximate legacy pin | Ledford Motorcycles (2.15) |
| pin-open-random-event-1024 | Dog on a Jet Ski | encounter | 508.5, 620.1 | kept as approximate legacy pin | Donnie's Sunken Boat (cocaine) (1.26) |
| pin-open-random-event-373 | Dog on a Jetski | encounter | 557.1, 320.9 | kept as approximate legacy pin | — |
| pin-open-random-event-897 | Dog on Its Owner's Grave | encounter | 442.4, 575.7 | kept as approximate legacy pin | Under the Bridge (2.33) |
| pin-open-random-event-694 | Drive-By Shooting | encounter | 488.2, 455.9 | kept as approximate legacy pin | Zak's Liquor (0.47) |
| pin-open-random-event-253 | Drowning Streamer | encounter | 497, 691.6 | kept as approximate legacy pin | — |
| pin-open-random-event-680 | Drug Addict's Advice | encounter | 474.5, 509 | kept as approximate legacy pin | Sliders & Sneakers (0.53) |
| pin-open-random-event-952 | Drug Addict's Advice | encounter | 483.6, 550 | kept as approximate legacy pin | Jakob Markic - Purple (0.09) |
| pin-open-random-event-152 | Drug Boat Crash | encounter | 445.3, 728.1 | kept as approximate legacy pin | — |
| pin-open-random-event-025 | Drug Deal | encounter | 356.1, 735.4 | kept as approximate legacy pin | Late-Night Unloading (0.58) |
| pin-open-random-event-1149 | Drug Deal Gone Wrong | encounter | 316.1, 379.7 | kept as approximate legacy pin | Gellhorn Taxi (0.22) |
| pin-open-random-event-1147 | Drug Deal Gone Wrong | encounter | 487.2, 467.8 | kept as approximate legacy pin | Tyrone (0.64) |
| pin-open-random-event-306 | Drunk Driver Pulled Over | encounter | 447.7, 680.6 | kept as approximate legacy pin | Sobriety Test (0.45) |
| pin-open-random-event-334 | Drunk Man and Police | encounter | 446.1, 674.8 | kept as approximate legacy pin | Sobriety Test (0.20) |
| pin-open-random-event-571 | Drunk Man on a Tractor | encounter | 361.4, 426.1 | kept as approximate legacy pin | — |
| pin-open-random-event-473 | Drunk Man Steals a Police Car | encounter | 497.4, 509.1 | kept as approximate legacy pin | Sobriety Test (0.17) |
| pin-open-random-event-094 | Drunk Tractor Driver | encounter | 345.9, 411.1 | kept as approximate legacy pin | Under the Bridge (3.94) |
| pin-open-random-event-059 | Dumpster Diver | encounter | 344.5, 403 | kept as approximate legacy pin | Starlet Motel (0.42) |
| pin-open-random-event-197 | Dumpster Lawyer | encounter | 436.6, 475.4 | kept as approximate legacy pin | Yellow box #426 (0.43) |
| pin-open-random-event-293 | Dumpster Lawyer | encounter | 562.9, 436.3 | kept as approximate legacy pin | Knife Flight (0.80) |
| pin-open-random-event-497 | Dumpster Lawyer | encounter | 562.1, 511.1 | kept as approximate legacy pin | Safe (0.79) |
| pin-open-random-event-525 | Dumpster Lawyer | encounter | 510.2, 440.7 | kept as approximate legacy pin | Corrupt Police Shakedown (1.64) |
| pin-open-random-event-528 | Dumpster Lawyer | encounter | 519.1, 521.7 | kept as approximate legacy pin | Ichiro Yamada - Silver (0.46) |
| pin-open-random-event-780 | Dumpster Lawyer | encounter | 557.5, 458 | kept as approximate legacy pin | Ajax Gym Poolside Bar (0.78) |
| pin-open-random-event-803 | Dumpster Lawyer | encounter | 443.8, 499.2 | kept as approximate legacy pin | Scoop Crate (1.29) |
| pin-open-random-event-859 | Dumpster Lawyer | encounter | 504.8, 454.3 | kept as approximate legacy pin | Sugar Hook'd (0.44) |
| pin-open-random-event-917 | Dumpster Lawyer | encounter | 480, 477.5 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-random-event-930 | Dumpster Lawyer | encounter | 458.3, 501.5 | kept as approximate legacy pin | Domestobot (0.41) |
| pin-open-random-event-1051 | Dumpster Lawyer | encounter | 442.8, 476.9 | kept as approximate legacy pin | Scoop Containers (0.90) |
| pin-open-random-event-1054 | Dumpster Lawyer | encounter | 491.2, 466.6 | kept as approximate legacy pin | Shunters (0.69) |
| pin-open-random-event-1116 | Dumpster Lawyer | encounter | 560.2, 494.5 | kept as approximate legacy pin | Christian Yee - Navy Blue (0.31) |
| pin-open-random-event-150 | Dumpster Man | encounter | 496.8, 474.7 | kept as approximate legacy pin | Bayside Apartments (0.90) |
| pin-open-random-event-903 | Earnings Interview | encounter | 579.7, 535 | kept as approximate legacy pin | Gerry Northgate - Standard (1.06) |
| pin-open-random-event-1006 | Earnings Interview | encounter | 577.7, 536.7 | kept as approximate legacy pin | Gerry Northgate - Standard (3.25) |
| pin-open-random-event-611 | Elevator Guy | encounter | 573.1, 462.8 | kept as approximate legacy pin | Y Vice City (0.53) |
| pin-open-random-event-031 | Exploding Smuggler Boat | encounter | 393.3, 705.6 | kept as approximate legacy pin | — |
| pin-open-random-event-1038 | Failed Carjacking | encounter | 440.5, 498.5 | kept as approximate legacy pin | Electric chargers (1.18) |
| pin-open-random-event-083 | Farm Wife Asking for Help | encounter | 354.2, 377.7 | kept as approximate legacy pin | Anthony Herndon - Bronze (2.31) |
| pin-open-random-event-367 | Field Fire | encounter | 449.6, 405.8 | kept as approximate legacy pin | Sugar Fields (1.27) |
| pin-open-random-event-629 | Final Chapter Ambush | encounter | 473.2, 399.3 | kept as approximate legacy pin | — |
| pin-open-random-event-474 | Final Chapter Beating | encounter | 376.7, 336.3 | kept as approximate legacy pin | Gang Execution (0.61) |
| pin-open-random-event-1086 | Final Chapter Beating | encounter | 345, 303 | kept as approximate legacy pin | Gang Execution (0.42) |
| pin-open-random-event-1168 | Final Chapter Beating | encounter | 441.4, 408.3 | kept as approximate legacy pin | Gang Execution (1.25) |
| pin-open-random-event-1212 | Final Chapter Shakes Down the M7 | encounter | 467.6, 288.4 | kept as approximate legacy pin | Safe (0.27) |
| pin-open-random-event-296 | Finbuster | encounter | 440, 750.8 | kept as approximate legacy pin | — |
| pin-open-random-event-361 | Finbuster | encounter | 505.9, 629.5 | kept as approximate legacy pin | — |
| pin-open-random-event-568 | Finbuster Sales Pitch | encounter | 598.1, 471.2 | kept as approximate legacy pin | Common Snook (1.89) |
| pin-open-random-event-1067 | Finbuster Sales Pitch | encounter | 323.5, 749.2 | kept as approximate legacy pin | — |
| pin-open-random-event-116 | Former Final Chapter Member Attacked | encounter | 344.9, 302.9 | kept as approximate legacy pin | Gang Execution (0.55) |
| pin-open-random-event-036 | Fortune Teller | encounter | 411.5, 720.9 | kept as approximate legacy pin | Barnacle Beauties (0.41) |
| pin-open-random-event-685 | Fortune Teller | encounter | 313.6, 425.9 | kept as approximate legacy pin | Eager Beaver Express (0.41) |
| pin-open-random-event-065 | Fox Furry Cornered by Police | encounter | 441, 499 | kept as approximate legacy pin | Electric chargers (1.00) |
| pin-open-random-event-967 | Fuel Truck Crash | encounter | 466.9, 433.8 | kept as approximate legacy pin | Xero Gas - Belville (0.53) |
| pin-open-random-event-937 | Gang Members Beating a Cop | encounter | 456.5, 454.8 | kept as approximate legacy pin | Yellow box (warehouse) (0.48) |
| pin-open-random-event-423 | Gang Music Video | encounter | 454.9, 590.8 | kept as approximate legacy pin | Parking Lot (0.59) |
| pin-open-random-event-096 | Gang Revenge | encounter | 430.8, 624.5 | kept as approximate legacy pin | Bus stops (0.15) |
| pin-open-random-event-108 | Gang Trade | encounter | 465, 661.8 | kept as approximate legacy pin | Late-Night Unloading (0.24) |
| pin-open-random-event-014 | Gas Redneck | encounter | 449.3, 679.6 | kept as approximate legacy pin | Street Ambush (0.14) |
| pin-open-random-event-530 | Gas station robbery | encounter | 426.2, 483.4 | kept as approximate legacy pin | RON Gas - Balsero (0.06) |
| pin-open-random-event-417 | Gas Station Struggle | encounter | 312.9, 425 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-random-event-153 | Gasoline Bath | encounter | 313.8, 424.3 | kept as approximate legacy pin | Corrupt Police Shakedown (0.97) |
| pin-open-random-event-1105 | Gasoline Bath | encounter | 398.4, 488.3 | kept as approximate legacy pin | Xero Gas - Buckskin Swamp (0.26) |
| pin-open-random-event-881 | Gasoline Sniffer | encounter | 346.8, 399.7 | kept as approximate legacy pin | The Johnsons (Gellhorn) (0.21) |
| pin-open-random-event-870 | Gator Fight | encounter | 400.8, 627.9 | kept as approximate legacy pin | Skunk Ape Traces (1.81) |
| pin-open-random-event-728 | Gator Ritual | encounter | 358.6, 638.4 | kept as approximate legacy pin | — |
| pin-open-random-event-1099 | Gator Van | encounter | 400.3, 489.9 | kept as approximate legacy pin | Crossroads Inn (1.09) |
| pin-open-random-event-1113 | Gator Van | encounter | 469.5, 493.2 | kept as approximate legacy pin | Safe (0.69) |
| pin-open-side-mission-042 | Gellhorn's Missing Tourists (Missing Persons poster) | encounter | 345.1, 403.9 | kept as approximate legacy pin | Children of Wizard Wang (0.58) |
| pin-open-random-event-425 | Getaway Fail | encounter | 515, 496.5 | kept as approximate legacy pin | Broken-Down Car (2.10) |
| pin-open-random-event-1213 | Getaway Fail | encounter | 548, 467.5 | kept as approximate legacy pin | Under the Bridge (2.31) |
| pin-open-random-event-707 | Getaway Passenger | encounter | 421.2, 424.6 | kept as approximate legacy pin | — |
| pin-open-random-event-233 | Ghost Encounter | encounter | 320.1, 473.6 | kept as approximate legacy pin | UFO Abduction: Abandoned Car (South Gellhorn) (0.27) |
| pin-open-random-event-406 | Ghost Girl | encounter | 373.5, 426.9 | kept as approximate legacy pin | Meteorite Fragment (0.88) |
| pin-open-random-event-290 | Ghost Road | encounter | 389.4, 278.8 | kept as approximate legacy pin | Haunted Road (0.41) |
| pin-open-random-event-093 | Ghost Ship (lighthouse) | encounter | 533.4, 316.2 | kept as approximate legacy pin | Landmarks: St. Lucia Lighthouse (1.91) |
| pin-open-random-event-092 | Ghost Woman | encounter | 425, 273.4 | kept as approximate legacy pin | Haunted Road (3.06) |
| pin-open-random-event-261 | Ghost Woman (car) | encounter | 330.3, 321.1 | kept as approximate legacy pin | Kolt & Associates Ambush (0.71) |
| pin-open-random-event-1030 | Girl Asking for a Cigarette | encounter | 573, 497.5 | kept as approximate legacy pin | No Flusher Tags: No Flusher Tag - Ocean Beach 7 (0.66) |
| pin-open-random-event-715 | Give Ole' Beefslap a Ride | encounter | 465.5, 344.3 | kept as approximate legacy pin | Broken-Down Car (0.22) |
| pin-open-random-event-9002 | Give Ole' Beefslap a Ride | encounter | 493.2, 383.8 | kept as approximate legacy pin | Broken-Down Car (0.29) |
| pin-open-random-event-570 | Give Two Women a Ride | encounter | 573.6, 476.6 | kept as approximate legacy pin | The Atoll (0.46) |
| pin-open-random-event-1083 | Give Two Women a Ride | encounter | 563.2, 432.2 | kept as approximate legacy pin | Crimson Palms Champagne Bar (0.36) |
| pin-open-random-event-1115 | Give Two Women a Ride | encounter | 568.5, 454.9 | kept as approximate legacy pin | Bus stops (0.65) |
| pin-open-random-event-796 | Gloriana's Dog | encounter | 580.5, 463.9 | kept as approximate legacy pin | Y Hotel Beach Bar (0.93) |
| pin-open-random-event-446 | Golden Street Performer | encounter | 297.9, 505.9 | kept as approximate legacy pin | Springtime Sungrazer (0.18) |
| pin-open-random-event-1205 | Golden Street Performer | encounter | 291.1, 514 | kept as approximate legacy pin | Pool tables (1.48) |
| pin-open-random-event-635 | Good And Bad Advice | encounter | 573.2, 500.7 | kept as approximate legacy pin | Escape from a Police Stop (0.52) |
| pin-open-random-event-279 | Gym Junkie | encounter | 500.7, 465.4 | kept as approximate legacy pin | Kyle Lewicki - Teal (0.38) |
| pin-open-random-event-199 | Handcuffed Cop | encounter | 379.8, 515 | kept as approximate legacy pin | Dr. Placebo - Orange (0.23) |
| pin-open-random-event-264 | Harper Hiding in Your Car | encounter | 348.1, 402.2 | kept as approximate legacy pin | Taco Bomb - Gellhorn (0.18) |
| pin-open-random-event-777 | Harper Hiding in Your Car | encounter | 347.8, 416 | kept as approximate legacy pin | Radio Mast (0.22) |
| pin-open-random-event-1172 | Harper Hiding in Your Car | encounter | 362, 445.9 | kept as approximate legacy pin | Unnamed building (2.45) |
| pin-open-random-event-481 | Help the Robber Escape | encounter | 480.2, 529.8 | kept as approximate legacy pin | Broken-Down Car (0.43) |
| pin-open-random-event-587 | Help the Sahara Delivery Driver | encounter | 468.2, 559.3 | kept as approximate legacy pin | Chihuahua Hotdogs - Salton (1.65) |
| pin-open-random-event-1059 | Help the Sahara Delivery Driver | encounter | 479.1, 530.3 | kept as approximate legacy pin | Broken-Down Car (1.59) |
| pin-open-random-event-230 | Helping Hunters | encounter | 374.7, 349.3 | kept as approximate legacy pin | Hunting Accident (1.95) |
| pin-open-random-event-231 | Helping Hunters | encounter | 347.6, 337.6 | kept as approximate legacy pin | "Mount Waffles" (0.09) |
| pin-open-random-event-267 | Helping Hunters | encounter | 376.9, 349.4 | kept as approximate legacy pin | Hunting Accident (0.34) |
| pin-open-random-event-281 | Helping Hunters | encounter | 332, 455.5 | kept as approximate legacy pin | Hunting Accident (0.73) |
| pin-open-random-event-836 | Highway Crash and Car Theft | encounter | 483.6, 486.2 | kept as approximate legacy pin | Geographies of Trash - Wheels (1.07) |
| pin-open-random-event-974 | Highway Race (golden SUV) | encounter | 483.6, 481.6 | kept as approximate legacy pin | Rideout Customs (1.18) |
| pin-open-random-event-302 | Hippie AI-CEO | encounter | 565.6, 521.3 | kept as approximate legacy pin | Knife Flight (1.52) |
| pin-open-random-event-889 | Hippie AI-CEO | encounter | 571.6, 443.2 | kept as approximate legacy pin | Anthony Poke II - Silver (2.44) |
| pin-open-random-event-899 | Hippie AI-CEO | encounter | 562.5, 428.1 | kept as approximate legacy pin | Lifeguard Tower (2.25) |
| pin-open-random-event-951 | Hippie AI-CEO | encounter | 578.1, 533 | kept as approximate legacy pin | Gerry Northgate - Standard (1.68) |
| pin-open-random-event-030 | Hollow Earther's Camp | encounter | 363.1, 434.3 | kept as approximate legacy pin | Hollow Earth Stall (0.30) |
| pin-open-random-event-532 | Homeless Woman | encounter | 502, 465.7 | kept as approximate legacy pin | Unnamed building (0.76) |
| pin-open-random-event-555 | Homeless Woman Breaking Into a Car | encounter | 560.5, 508.6 | kept as approximate legacy pin | Timber Key (0.90) |
| pin-open-random-event-816 | Homeless Woman Car Theft | encounter | 562.4, 519 | kept as approximate legacy pin | Hornet Growler (0.89) |
| pin-open-random-event-1011 | Homeless Woman Car Theft | encounter | 320.8, 375.2 | kept as approximate legacy pin | Corrupt Police Shakedown (0.42) |
| pin-open-random-event-1114 | Homeless Woman Car Theft | encounter | 574.2, 507.1 | kept as approximate legacy pin | Randy Vehicle: Granforma Zorrusso (1.26) |
| pin-open-random-event-1198 | Hot Tub Party | encounter | 497.9, 539.8 | kept as approximate legacy pin | ATMs (1.26) |
| pin-open-random-event-716 | Hotel Guest Yelling at the Manager | encounter | 289.5, 510.4 | kept as approximate legacy pin | La Costa (0.73) |
| pin-open-random-event-746 | House Fire | encounter | 338.8, 295.8 | kept as approximate legacy pin | Grayson Ghost Cat: Ghost Cat - Ledford Motorcycles (1.22) |
| pin-open-random-event-825 | Humpback Whale | encounter | 621.6, 490.9 | kept as approximate legacy pin | — |
| pin-open-random-event-801 | Hungover Man | encounter | 471.2, 481 | kept as approximate legacy pin | Xero Gas Station (0.06) |
| pin-open-random-event-886 | Hungry Man in Your Car | encounter | 445.5, 574.2 | kept as approximate legacy pin | WLC Community Centre (1.00) |
| pin-open-random-event-972 | Hungry Man in Your Car | encounter | 480.1, 467.3 | kept as approximate legacy pin | Aline's Thrift Store (0.36) |
| pin-open-random-event-023 | Hunter Shoots His Friend | encounter | 337.8, 562.6 | kept as approximate legacy pin | Presidential Bunkers: Big Pine Bunker (2.23) |
| pin-open-random-event-051 | Hunter Shoots His Friend | encounter | 427.2, 632.8 | kept as approximate legacy pin | Hunting Accident (2.22) |
| pin-open-random-event-882 | Hunter Shoots His Friend | encounter | 363, 494 | kept as approximate legacy pin | Yellow box in Kelly County #54 (1.91) |
| pin-open-random-event-523 | Hunters | encounter | 443.5, 319.1 | kept as approximate legacy pin | Lexi Campbell - Bronze (1.50) |
| pin-open-random-event-607 | Hunting Accident | encounter | 327.6, 556 | kept as approximate legacy pin | — |
| pin-open-random-event-1057 | Iguana Shooting Contest | encounter | 393.1, 280 | kept as approximate legacy pin | Informal Target Practice (0.29) |
| pin-open-random-event-1080 | Iguana Shooting Contest | encounter | 335.9, 454 | kept as approximate legacy pin | Informal Target Practice (0.96) |
| pin-open-random-event-062 | Iguana Target Practice | encounter | 323.7, 393.7 | kept as approximate legacy pin | Broken-Down Car (2.75) |
| pin-open-random-event-396 | Influencer Fell off a Jet Ski | encounter | 539.6, 585.5 | kept as approximate legacy pin | Doubloons (1.05) |
| pin-open-random-event-764 | Influencer Photo Shoot | encounter | 580.2, 536.9 | kept as approximate legacy pin | Gerry Northgate - Standard (3.02) |
| pin-open-random-event-714 | Influencer Taking Photos | encounter | 581.3, 463.1 | kept as approximate legacy pin | Y Hotel Beach Bar (1.21) |
| pin-open-random-event-1214 | Influencer Taking Photos | encounter | 579.5, 450.2 | kept as approximate legacy pin | Juice Hut - Washington Beach (1.33) |
| pin-open-random-event-158 | Influencing Gone Fatal | encounter | 379.7, 282.8 | kept as approximate legacy pin | Influencers Looking for Trouble (0.11) |
| pin-open-random-event-103 | Insurance Fraud | encounter | 469.9, 423.8 | kept as approximate legacy pin | Burning Car Crash (0.18) |
| pin-open-random-event-224 | Jimmy Figg Robbery | encounter | 464.4, 372.7 | kept as approximate legacy pin | Safe (1.15) |
| pin-open-random-event-282 | Jimmy Figgs Seaplane Base | encounter | 464.6, 371.8 | kept as approximate legacy pin | Safe (0.36) |
| pin-open-random-event-762 | Jimmy the Sailor's Beer | encounter | 408.1, 719.5 | kept as approximate legacy pin | Marina (0.12) |
| pin-open-random-event-184 | Jumbo the Gator | encounter | 347, 400.6 | kept as approximate legacy pin | Gasoline Bath (0.32) |
| pin-open-random-event-982 | Jump Together | encounter | 354.5, 370.2 | kept as approximate legacy pin | Bridge (0.15) |
| pin-open-random-event-079 | Junkie Car Theft | encounter | 300.1, 397 | kept as approximate legacy pin | Unnamed building (1.79) |
| pin-open-random-event-546 | Junkie Offer | encounter | 425.8, 488.8 | kept as approximate legacy pin | Ricardo Zamudio - Standard (0.23) |
| pin-open-random-event-562 | Junkie Robbing the Store | encounter | 332.1, 305.3 | kept as approximate legacy pin | Huck's Pump N Go (0.08) |
| pin-open-random-event-699 | Just Cheese | encounter | 468.3, 310.6 | kept as approximate legacy pin | Drive-Thru Argument (0.03) |
| pin-open-random-event-118 | Kidnapped Cop | encounter | 390, 576.3 | kept as approximate legacy pin | Scoop Containers (0.12) |
| pin-open-random-event-366 | Kidnapping | encounter | 360.5, 563.9 | kept as approximate legacy pin | Yellow box (inside the building) (0.52) |
| pin-open-random-event-326 | Kingfisher Road Crew | encounter | 400.9, 726.4 | kept as approximate legacy pin | — |
| pin-open-random-event-026 | Kingfishers Ambush on the Road | encounter | 357, 737 | kept as approximate legacy pin | Late-Night Unloading (1.40) |
| pin-open-random-event-657 | Kingfishers Ambush on the Road | encounter | 367.6, 742.1 | kept as approximate legacy pin | — |
| pin-open-random-event-522 | Kitty Claps | encounter | 475, 549 | kept as approximate legacy pin | Tequesta Guns (0.49) |
| pin-open-random-event-622 | Kitty Claps | encounter | 474.2, 509.7 | kept as approximate legacy pin | Vape & Smoke Shop (0.35) |
| pin-open-random-event-100 | Kitty Litter Drug Ring | encounter | 336.5, 300 | kept as approximate legacy pin | Yellow box (back porch) (0.14) |
| pin-open-random-event-779 | Knife Attack | encounter | 314.2, 425.8 | kept as approximate legacy pin | Eager Beaver Gas (0.47) |
| pin-open-random-event-787 | Kolts Pissing on Your Car | encounter | 301, 385.6 | kept as approximate legacy pin | Corrupt Police Shakedown (0.14) |
| pin-open-random-event-973 | Kolts Pissing on Your Car | encounter | 348.8, 402 | kept as approximate legacy pin | Taco Bomb - Gellhorn (0.87) |
| pin-open-random-event-975 | Kolts Pissing on Your Car | encounter | 313.7, 425.2 | kept as approximate legacy pin | Arcade machines (0.35) |
| pin-open-random-event-521 | Kyle and Tootsie | encounter | 372.5, 445.7 | kept as approximate legacy pin | — |
| pin-open-random-event-420 | Kyle Returns | encounter | 474.8, 395.3 | kept as approximate legacy pin | Final Chapter: Farm Fix Meth Lab (0.39) |
| pin-open-random-event-445 | Leave the Tower (loudspeaker) | encounter | 348.1, 337.8 | kept as approximate legacy pin | Base jump (0.31) |
| pin-open-random-event-701 | Linda and Danny Talk About Roaches | encounter | 345, 402.6 | kept as approximate legacy pin | Help Me Help You Help Me (0.26) |
| pin-open-random-event-929 | Linda and Zach Talk About Cats | encounter | 345.1, 402.7 | kept as approximate legacy pin | Help Me Help You Help Me (0.36) |
| pin-open-random-event-700 | Linda Complains About Reviews | encounter | 345.3, 402.6 | kept as approximate legacy pin | Help Me Help You Help Me (0.35) |
| pin-open-random-event-127 | Linda's Coupon Meltdown | encounter | 345.2, 402.4 | kept as approximate legacy pin | Help Me Help You Help Me (0.15) |
| pin-open-random-event-209 | Linda's Night Warning | encounter | 344.9, 402.4 | kept as approximate legacy pin | Help Me Help You Help Me (0.17) |
| pin-open-random-event-483 | Liquor Store Robbery | encounter | 488, 456.8 | kept as approximate legacy pin | Zak's Liquor (0.70) |
| pin-open-random-event-578 | Livestreamer in the Trunk | encounter | 567, 520.5 | kept as approximate legacy pin | Knife Flight (0.28) |
| pin-open-random-event-1027 | Livestreamer Interview | encounter | 572.3, 465.8 | kept as approximate legacy pin | Parking Lot (0.43) |
| pin-open-random-event-1007 | Local Ambush | encounter | 393, 610.4 | kept as approximate legacy pin | Attempted Carjacking (0.46) |
| pin-open-random-event-1220 | Lookalike Couple Robbery | encounter | 448.4, 332.9 | kept as approximate legacy pin | Attempted Carjacking (0.40) |
| pin-open-random-event-126 | Loose Pet Tiger | encounter | 417.7, 640.9 | kept as approximate legacy pin | Kingfishers: Manatee Motel (0.34) |
| pin-open-random-event-332 | Loot Exchange | encounter | 438.5, 624.3 | kept as approximate legacy pin | Scoop Crate (1.34) |
| pin-open-random-event-679 | Lotion Girl | encounter | 580.8, 527.9 | kept as approximate legacy pin | Lance - Standard (0.81) |
| pin-open-random-event-511 | M7 Gang Warning | encounter | 430.9, 633.5 | kept as approximate legacy pin | Skunk Ape: Kirk's Flyer at Skeeter's (0.07) |
| pin-open-random-event-631 | M7 Rob Hamlet Pawn | encounter | 432.2, 625.2 | aliased to pin-open-smash-n-grab-004 (near-duplicate) | Hamlet Pawn (0.24) |
| pin-open-random-event-1018 | Man Attacked by a Goose | encounter | 383, 425.3 | kept as approximate legacy pin | Meteorite Fragment (1.11) |
| pin-open-random-event-884 | Man Attacked by an Alligator | encounter | 373.3, 651 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (2.14) |
| pin-open-random-event-1022 | Man Being Tracked | encounter | 496.5, 525.4 | kept as approximate legacy pin | ATMs (1.13) |
| pin-open-random-event-1041 | Man Being Tracked | encounter | 489.4, 544.4 | kept as approximate legacy pin | Vesper Rooftop Bar (1.28) |
| pin-open-random-event-978 | Man Car Surfing | encounter | 423.3, 448.2 | kept as approximate legacy pin | — |
| pin-open-random-event-1012 | Man Obsessed with Aliens | encounter | 372.4, 432.3 | kept as approximate legacy pin | Bud the Alien Hunter (0.04) |
| pin-open-random-event-855 | Man on Cocaine | encounter | 445, 405.7 | kept as approximate legacy pin | Beverly - Bronze (3.76) |
| pin-open-random-event-1166 | Man Pays You to Leave Town | encounter | 285.3, 506.8 | kept as approximate legacy pin | Yellow box #349 (0.71) |
| pin-open-random-event-210 | Man Stuck on a Dirt Road | encounter | 331, 397.5 | kept as approximate legacy pin | Van Stuck in the Mud (0.20) |
| pin-open-random-event-1107 | Man Tied to a Chair | encounter | 375.3, 519.4 | kept as approximate legacy pin | Gang Execution (0.94) |
| pin-open-random-event-128 | Man Tied Up in a Barn | encounter | 394.1, 378.7 | kept as approximate legacy pin | Revenant Gauntlet (0.36) |
| pin-open-random-event-1191 | Man Tries to Impress Lucia | encounter | 575.2, 497.8 | kept as approximate legacy pin | Mobility Scooter Race (0.73) |
| pin-open-random-event-145 | Man vs Bear | encounter | 438, 261.1 | kept as approximate legacy pin | Bear Encounter (0.68) |
| pin-open-random-event-1126 | Man Walking a Crocodile | encounter | 578.2, 524.9 | kept as approximate legacy pin | Ice City Creamery (1.98) |
| pin-open-random-event-811 | Man Walking His Chicken | encounter | 312.1, 386 | kept as approximate legacy pin | Cocaine Flamingo (0.58) |
| pin-open-random-event-1119 | Man Walking His Pet Fox | encounter | 476.6, 315.9 | kept as approximate legacy pin | Yellow box (in front of the house) (1.30) |
| pin-open-random-event-724 | Man Who Likes Being Slapped | encounter | 564.5, 521.9 | kept as approximate legacy pin | LomBike near Large Lure (1.73) |
| pin-open-random-event-1093 | Man with the USA Flag | encounter | 474.8, 510.8 | kept as approximate legacy pin | Bus stops (0.62) |
| pin-open-random-event-907 | Manhunt (woman with a couch) | encounter | 335.5, 298.9 | kept as approximate legacy pin | Stick's Bar (0.73) |
| pin-open-random-event-954 | Manhunt (woman with a couch) | encounter | 474.2, 387.3 | kept as approximate legacy pin | Couch Trap (0.33) |
| pin-open-random-event-959 | Manny Muscles | encounter | 580.2, 490.6 | kept as approximate legacy pin | Lifeguard Tower (0.06) |
| pin-open-random-event-616 | Masked Carjacker | encounter | 319.8, 374.2 | kept as approximate legacy pin | Magazine 9 (Lucia) (1.08) |
| pin-open-random-event-837 | MC Stash Delivery | encounter | 448.8, 390 | kept as approximate legacy pin | The Thirsty Wolf (0.08) |
| pin-open-random-event-076 | Merman Encounter | encounter | 389, 682.6 | kept as approximate legacy pin | Curiosities: Desert Island Piano (2.91) |
| pin-open-random-event-344 | Meth Head | encounter | 412.1, 721.4 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-random-event-397 | Meth Head Woman | encounter | 529.8, 569.1 | kept as approximate legacy pin | Judas Sterling - Standard (0.39) |
| pin-open-random-event-1133 | Missing Person: Ferris Wheel | encounter | 308.3, 410.9 | kept as approximate legacy pin | Landmarks: Gellhorn Fun Fair (0.31) |
| pin-open-random-event-916 | Missing Person: Submerged Car | encounter | 295.1, 401.7 | kept as approximate legacy pin | Unnamed building (3.09) |
| pin-open-random-event-1132 | Missing Person: Trailer | encounter | 319.8, 392 | kept as approximate legacy pin | Informal Target Practice (1.74) |
| pin-open-random-event-687 | Missing Person: Warehouse | encounter | 418.5, 292.3 | kept as approximate legacy pin | "Mount Redhill" (1.32) |
| pin-open-random-event-1130 | Money Dog | encounter | 532.1, 383.2 | kept as approximate legacy pin | — |
| pin-open-random-event-588 | Mortal Games (island) | encounter | 448.4, 224.2 | kept as approximate legacy pin | — |
| pin-open-random-event-706 | Mud Pit Brawl | encounter | 395.8, 357.8 | kept as approximate legacy pin | Racing Challenge: Thrillbilly Mud Club - Swamp Run Trial (1.04) |
| pin-open-random-event-064 | Mudslider Mechanic | encounter | 344.9, 402.8 | kept as approximate legacy pin | Help Me Help You Help Me (0.48) |
| pin-open-random-event-1152 | Mugging Attempt | encounter | 313.7, 396.2 | kept as approximate legacy pin | Unnamed building (1.01) |
| pin-open-random-event-539 | Mutanted American Crocodile | encounter | 408.2, 674.9 | kept as approximate legacy pin | Scoop Containers (0.95) |
| pin-open-random-event-847 | Naked in the Pond | encounter | 402.8, 670.1 | kept as approximate legacy pin | — |
| pin-open-random-event-285 | Naked Man Fleeing the Police | encounter | 346.3, 400.1 | kept as approximate legacy pin | Broken-Down Car (0.30) |
| pin-open-random-event-567 | Naked Man on the Beach | encounter | 580.9, 469.2 | kept as approximate legacy pin | Lifeguard Tower (0.43) |
| pin-open-random-event-763 | Naked Man on the Beach | encounter | 578.2, 534.2 | kept as approximate legacy pin | Gerry Northgate - Standard (1.29) |
| pin-open-random-event-338 | Naked Yoga | encounter | 371.9, 643.4 | kept as approximate legacy pin | — |
| pin-open-random-event-283 | Night Plane Drop | encounter | 284.1, 408.6 | kept as approximate legacy pin | Wild Hog Airfield (2.21) |
| pin-open-random-event-122 | Non-Flusher Movement Meeting (Frank's Waffle) | encounter | 474, 550.1 | kept as approximate legacy pin | Frank's Waffles (0.20) |
| pin-open-random-event-137 | Non-Flusher Movement QR Code | encounter | 482.1, 637.1 | kept as approximate legacy pin | Shrooms Stash (toilet) (0.36) |
| pin-open-random-event-904 | Nude Boat Party | encounter | 592, 482.9 | kept as approximate legacy pin | — |
| pin-open-random-event-398 | Nude Camp | encounter | 401.8, 640 | kept as approximate legacy pin | — |
| pin-open-random-event-461 | Nude Sunbathers | encounter | 368.2, 641.6 | kept as approximate legacy pin | — |
| pin-open-random-event-828 | Nudist Gathering | encounter | 411.4, 687.4 | kept as approximate legacy pin | — |
| pin-open-random-event-480 | Nudist Hippie | encounter | 313.8, 390.4 | kept as approximate legacy pin | We Have Shoes (0.39) |
| pin-open-random-event-925 | Old Lady on a Mobility Scooter | encounter | 313.2, 715.3 | kept as approximate legacy pin | Mobility Scooter Robber (0.38) |
| pin-open-random-event-928 | Old People Doing Drugs (Retirement Home) | encounter | 523.1, 371.3 | kept as approximate legacy pin | Meteorite Fragment (Pond) (1.66) |
| pin-open-random-event-168 | Overheard Conversation (clinic) | encounter | 522.5, 371.9 | kept as approximate legacy pin | Unnamed building (1.23) |
| pin-open-random-event-156 | Paleo Bro | encounter | 350.1, 390.8 | kept as approximate legacy pin | Tattoo Magazine - Kelly River (2.86) |
| pin-open-random-event-997 | Paleo Bro | encounter | 359.6, 346.9 | kept as approximate legacy pin | Bear Encounter (0.43) |
| pin-open-random-event-1062 | Paleo Bro | encounter | 360.1, 397.6 | kept as approximate legacy pin | — |
| pin-open-random-event-1200 | Paleo Bro | encounter | 435.3, 318.5 | kept as approximate legacy pin | — |
| pin-open-random-event-510 | Paleo Bro (running race) | encounter | 364.5, 316.3 | kept as approximate legacy pin | Stunt jump (1.67) |
| pin-open-random-event-331 | Palm Reader | encounter | 336.7, 300 | kept as approximate legacy pin | Yellow box (back porch) (0.33) |
| pin-open-random-event-491 | Panther in a Tree | encounter | 356.8, 289.8 | kept as approximate legacy pin | Stunt jump (2.95) |
| pin-open-random-event-659 | Paranoid Beggar | encounter | 575.8, 453.8 | kept as approximate legacy pin | Basketball hoops (0.76) |
| pin-open-random-event-1060 | Paranoid Beggar | encounter | 494.3, 523.3 | kept as approximate legacy pin | ATM (Towable) (1.00) |
| pin-open-random-event-1160 | Paranoid Beggar | encounter | 557.8, 502 | kept as approximate legacy pin | Geographies of Trash - Pallets (0.06) |
| pin-open-random-event-585 | Paranormal Activity (night) | encounter | 448.6, 276.8 | kept as approximate legacy pin | Haunted Road (0.49) |
| pin-open-random-event-992 | Party Girls | encounter | 557.9, 457.2 | kept as approximate legacy pin | ATM (Towable) (0.08) |
| pin-open-random-event-196 | Peak Productivity Brother | encounter | 237.7, 496.2 | kept as approximate legacy pin | Meteorite Fragment (0.54) |
| pin-open-random-event-278 | Peeping Tom | encounter | 344.5, 402.7 | kept as approximate legacy pin | Help Me Help You Help Me (0.67) |
| pin-open-random-event-048 | People Jumping in the Water | encounter | 348, 377.3 | kept as approximate legacy pin | Bridge Jumpers (0.20) |
| pin-open-random-event-879 | People Try to Steal Your Car | encounter | 371.8, 518.9 | kept as approximate legacy pin | Attempted Carjacking (0.45) |
| pin-open-random-event-419 | Pest Shooting Contest | encounter | 393.9, 481.6 | kept as approximate legacy pin | Hunting Accident (2.14) |
| pin-open-random-event-985 | Pill Dealers in a Van | encounter | 323.3, 373.3 | kept as approximate legacy pin | Kolt & Associates Ambush (0.33) |
| pin-open-random-event-636 | Pill Dealers Van Pursuit | encounter | 316.4, 420 | kept as approximate legacy pin | Electric chargers (3.06) |
| pin-open-random-event-618 | Pissing on Your Car | encounter | 320.6, 374.8 | kept as approximate legacy pin | Magazine 9 (Lucia) (0.46) |
| pin-open-random-event-004 | Plane crash | encounter | 417.5, 633.2 | kept as approximate legacy pin | Skunk Ape Traces (3.66) |
| pin-open-random-event-655 | Plane Crash | encounter | 462.5, 400.6 | kept as approximate legacy pin | Basketball hoops (2.49) |
| pin-open-random-event-066 | Plane Crash (highway) | encounter | 341.2, 340.3 | kept as approximate legacy pin | — |
| pin-open-random-event-009 | Plane Crash: Cocaine and Map | encounter | 383.5, 635.9 | kept as approximate legacy pin | Effigy 06 (3.06) |
| pin-open-random-event-295 | Plane Drug Deal | encounter | 373.8, 338.1 | kept as approximate legacy pin | Avery Allen & Co. Aviation Services (0.90) |
| pin-open-random-event-696 | Plane Drug Deal | encounter | 425.8, 644.9 | kept as approximate legacy pin | — |
| pin-open-random-event-300 | Police Brutality | encounter | 301.5, 385.2 | kept as approximate legacy pin | Corrupt Police Shakedown (0.50) |
| pin-open-random-event-1184 | Police Raid a Car Party | encounter | 449.9, 579.1 | kept as approximate legacy pin | Discount Liquors (0.43) |
| pin-open-random-event-1183 | Police Raid a Car Party | encounter | 460.2, 586 | kept as approximate legacy pin | Peewees - Southside (0.08) |
| pin-open-random-event-853 | Police Tackle a Naked Man | encounter | 348.8, 615.2 | kept as approximate legacy pin | Cash's Crawfish (2.19) |
| pin-open-random-event-307 | Primal Man | encounter | 417.5, 625.4 | kept as approximate legacy pin | Scoop Containers (2.89) |
| pin-enc-amb-hub | Random Encounters — Ambrosia Highway | encounter | 446, 368 | kept as approximate legacy pin | Channel Catfish (2.98) |
| pin-enc-pg-hub | Random Encounters — Port Gellhorn Corridor | encounter | 334, 374 | kept as approximate legacy pin | — |
| pin-open-random-event-830 | Ranger Walking a Bobcat | encounter | 362.6, 323.8 | kept as approximate legacy pin | Bud the Alien Hunter (1.60) |
| pin-open-random-event-877 | Realtor Steals Your Car | encounter | 563, 438.5 | kept as approximate legacy pin | Knife Flight (1.70) |
| pin-open-random-event-003 | Redneck Shooting Party | encounter | 357.8, 380.2 | kept as approximate legacy pin | Informal Target Practice (0.36) |
| pin-open-random-event-175 | Rescue the Girl from Dru Kol | encounter | 398.6, 488.5 | kept as approximate legacy pin | Xero Gas - Buckskin Swamp (0.20) |
| pin-open-random-event-462 | Revenge on Kolt Associates | encounter | 314.9, 382.4 | kept as approximate legacy pin | C. Vargo Commercial Glass Services (0.69) |
| pin-open-random-event-192 | Rich Man Attacked by a Bear | encounter | 358.5, 347.8 | kept as approximate legacy pin | Tunnel (0.95) |
| pin-open-random-event-752 | Ride to the Mud Race | encounter | 395.8, 344.7 | kept as approximate legacy pin | Broken-Down Car (0.66) |
| pin-open-random-event-698 | Road Raging Cyclist | encounter | 487.6, 420.7 | kept as approximate legacy pin | Alpha Gas - Belville (0.18) |
| pin-open-random-event-949 | Roadside Carjacking | encounter | 318.2, 447.6 | kept as approximate legacy pin | Attempted Carjacking (0.53) |
| pin-open-random-event-111 | Roadside Forest Fire | encounter | 337.6, 305.4 | kept as approximate legacy pin | Curiosities: Pet Cemetery (1.40) |
| pin-open-random-event-677 | Roadside Pee Break | encounter | 403.1, 412.1 | kept as approximate legacy pin | Stunt jump (1.53) |
| pin-open-random-event-783 | Roadside Police Cruiser | encounter | 408, 608.3 | kept as approximate legacy pin | Unnamed building (3.12) |
| pin-open-random-event-413 | Roadside Rollover | encounter | 315.9, 420.1 | kept as approximate legacy pin | Welcome to Port Gellhorn Sign (2.86) |
| pin-open-random-event-987 | Robbed Naked Man | encounter | 566.6, 504.4 | kept as approximate legacy pin | Geographies of Trash - Armchairs (1.11) |
| pin-open-random-event-910 | Robbery Attempt (old man wants your bag) | encounter | 384.4, 425.2 | kept as approximate legacy pin | Black Bear Cafe (1.06) |
| pin-open-random-event-942 | Rocks on Fire | encounter | 439.1, 454.7 | kept as approximate legacy pin | Stunt jump (2.74) |
| pin-open-random-event-374 | Runaway Cow | encounter | 363.7, 409.5 | kept as approximate legacy pin | — |
| pin-open-random-event-727 | San4San Gang Attack | encounter | 480, 467.1 | kept as approximate legacy pin | Aline's Thrift Store (0.58) |
| pin-open-random-event-506 | Satellite Crash Site | encounter | 343.3, 368.6 | kept as approximate legacy pin | Train Bridge (2.30) |
| pin-open-random-event-1131 | Satellite Crash Site | encounter | 433.2, 271 | kept as approximate legacy pin | Informal Target Practice (1.97) |
| pin-open-random-event-500 | Sausage Photoshoot | encounter | 480.8, 463.8 | kept as approximate legacy pin | Van Cargo Robbery (0.30) |
| pin-open-random-event-037 | Save the Bear Protest | encounter | 357.4, 305.5 | kept as approximate legacy pin | Boiled Peanuts Stand (2.11) |
| pin-open-random-event-033 | Save the Cow | encounter | 404.7, 426.1 | kept as approximate legacy pin | Safe (2.59) |
| pin-open-random-event-633 | Scarlet Sun (Sunshine Aura Reader) | encounter | 452.9, 264 | kept as approximate legacy pin | Arcade machines (1.72) |
| pin-open-random-event-632 | Scarlet Sun (Sunshine Aura Reader) | encounter | 473, 292.4 | kept as approximate legacy pin | Finns Diner (1.47) |
| pin-open-random-event-456 | Service Station Robbery | encounter | 450.4, 506.3 | kept as approximate legacy pin | Christel - Pink (0.11) |
| pin-open-random-event-873 | Shaneese and Chester's Bunker Talk | encounter | 345.5, 404.5 | kept as approximate legacy pin | Children of Wizard Wang (0.16) |
| pin-open-random-event-688 | Shaneese and Linda Talk About Rent | encounter | 345.5, 402.4 | kept as approximate legacy pin | Help Me Help You Help Me (0.44) |
| pin-open-random-event-437 | Shooting Contest (ecologists) | encounter | 356.7, 368.3 | kept as approximate legacy pin | Informal Target Practice (0.49) |
| pin-open-strangers-011 | Sisters of the Sea (Dodos Rising protesters) | encounter | 514.5, 566.7 | kept as approximate legacy pin | Vice City Oceanarium (0.11) |
| pin-open-random-event-133 | Skunk Ape Effigy | encounter | 393, 655.3 | kept as approximate legacy pin | — |
| pin-open-random-event-1185 | Skunk Ape Effigy 11 | encounter | 410.9, 658.4 | kept as approximate legacy pin | Skunk Ape Traces (0.74) |
| pin-open-random-event-1206 | Skunk Ape Effigy 13 | encounter | 395.2, 626.1 | kept as approximate legacy pin | Gullet Marsh (2.41) |
| pin-open-random-event-409 | Skunk Ape Sighting | encounter | 372, 621.5 | kept as approximate legacy pin | Van Stuck in the Mud (2.14) |
| pin-open-random-event-1049 | Skunk Ape Sighting | encounter | 414.2, 660.6 | kept as approximate legacy pin | Swamp Car Trunk Stash (3.07) |
| pin-open-random-event-1092 | Skunk Ape Sighting | encounter | 393.9, 614.7 | kept as approximate legacy pin | — |
| pin-open-random-event-1095 | Skunk Ape Sighting | encounter | 410.2, 646.8 | kept as approximate legacy pin | — |
| pin-open-random-event-017 | Skunk Apeology 101 | encounter | 393.1, 617.9 | kept as approximate legacy pin | Van Stuck in the Mud (0.89) |
| pin-open-side-mission-051 | Skunk Apeology 101 (Kirk's flyer) | encounter | 412.8, 720.1 | kept as approximate legacy pin | The Siren's Chest (0.18) |
| pin-open-random-event-1121 | Sleeper Agent Accuser | encounter | 576.8, 461.9 | kept as approximate legacy pin | Y Hotel Outdoor Bar (0.46) |
| pin-open-random-event-288 | Sleeping Cashier | encounter | 313.4, 425.7 | kept as approximate legacy pin | Arcade machines (0.26) |
| pin-open-random-event-1167 | Sleeping Cashier | encounter | 314.5, 408.9 | kept as approximate legacy pin | ATMs (0.33) |
| pin-open-random-event-015 | Smuggler Boat Explosion | encounter | 389.4, 677.2 | kept as approximate legacy pin | — |
| pin-open-random-event-1020 | Smuggler Boat Explosion | encounter | 338, 660.9 | kept as approximate legacy pin | — |
| pin-open-random-event-1171 | Smuggler Boat Explosion | encounter | 439, 722.2 | kept as approximate legacy pin | — |
| pin-open-random-event-605 | Smugglers' Boat Explosion | encounter | 460.6, 706.7 | kept as approximate legacy pin | Greater Amberjack (2.37) |
| pin-open-random-event-626 | Snake in the Trunk | encounter | 393.7, 379 | kept as approximate legacy pin | Revenant Gauntlet (0.22) |
| pin-open-random-event-818 | Snake in the Trunk | encounter | 347.9, 402.8 | kept as approximate legacy pin | Taco Bomb - Gellhorn (0.68) |
| pin-open-random-event-845 | Snake in the Trunk | encounter | 556.4, 454.2 | kept as approximate legacy pin | Mario Rugama - Deep Red (0.89) |
| pin-open-random-event-1010 | Snake in the Trunk | encounter | 352, 587.4 | kept as approximate legacy pin | Sapphire - Gold (0.52) |
| pin-open-random-event-1047 | Snake in the Trunk | encounter | 378.8, 283.2 | kept as approximate legacy pin | Grayson Motel (0.96) |
| pin-open-random-event-1087 | Snake in the Trunk | encounter | 436.3, 476.1 | kept as approximate legacy pin | Yellow box #426 (1.01) |
| pin-open-random-event-824 | Sperm Whale | encounter | 630.8, 490 | kept as approximate legacy pin | — |
| pin-open-random-event-072 | Stash Bust | encounter | 321.2, 375 | kept as approximate legacy pin | Corrupt Police Shakedown (0.10) |
| pin-open-random-event-050 | Stolen Tiger in Van | encounter | 420.7, 667.3 | kept as approximate legacy pin | Van Stuck in the Mud (0.67) |
| pin-open-random-event-081 | Stranded Race Driver | encounter | 345.3, 431.8 | kept as approximate legacy pin | Broken-Down Car (0.20) |
| pin-open-random-event-185 | Strange Voice in the Sewer | encounter | 493.8, 527.4 | kept as approximate legacy pin | ATM (Towable) (0.30) |
| pin-open-random-event-857 | Stranger Gets in Your Car (Russo memorial) | encounter | 499.5, 514.4 | kept as approximate legacy pin | Bus stops (0.71) |
| pin-open-random-event-311 | Streamer Flips His Jet Ski | encounter | 512.6, 630.2 | kept as approximate legacy pin | — |
| pin-open-random-event-314 | Streamer Flips His Jet Ski | encounter | 498.8, 632.8 | kept as approximate legacy pin | — |
| pin-open-random-event-932 | Streamer Flips His Jet Ski | encounter | 528.3, 615.6 | kept as approximate legacy pin | — |
| pin-open-random-event-536 | Street Race | encounter | 417.8, 332.6 | kept as approximate legacy pin | — |
| pin-open-random-event-241 | Street Race Challenge | encounter | 369.3, 502.4 | kept as approximate legacy pin | 247 Gas - West Vice-Dale County (3.26) |
| pin-open-random-event-329 | Street Race Challenge | encounter | 474.3, 541.6 | kept as approximate legacy pin | Kelly - Purple (1.18) |
| pin-open-random-event-471 | Street Race Challenge (green car) | encounter | 470.9, 551.1 | kept as approximate legacy pin | Unnamed building (2.01) |
| pin-open-random-event-362 | Street Race Challenge (truck) | encounter | 414, 273.5 | kept as approximate legacy pin | Stunt jump (2.40) |
| pin-open-random-event-1039 | Street Race Challenge (truck) | encounter | 356, 307.8 | kept as approximate legacy pin | Peewees Billboards: Peewees Billboard - Lummox County (1.08) |
| pin-open-random-event-1176 | Street Robbery | encounter | 491.4, 506.9 | kept as approximate legacy pin | Burning Car Crash (0.46) |
| pin-open-random-event-1175 | Street Robbery | encounter | 491.6, 475.8 | kept as approximate legacy pin | Vice City Pawn (0.27) |
| pin-open-random-event-1178 | Street Robbery | encounter | 498.2, 469.6 | kept as approximate legacy pin | Ortega Architects (1.05) |
| pin-open-random-event-091 | Stuntman | encounter | 561.1, 522.9 | kept as approximate legacy pin | Sculptures: Large Lure (0.98) |
| pin-open-random-event-001 | Swamp Monster | encounter | 418.3, 672.6 | kept as approximate legacy pin | Skunk Ape Traces (1.04) |
| pin-open-random-event-593 | Swatted Candle Maker | encounter | 335.8, 300.7 | kept as approximate legacy pin | Police Raid (0.05) |
| pin-open-random-event-751 | Taillight Arrest | encounter | 333, 513.5 | kept as approximate legacy pin | Corrupt Police Shakedown (0.18) |
| pin-open-random-event-773 | Tanning Lady's Meteorite | encounter | 525.6, 371.3 | kept as approximate legacy pin | Meteorite Fragment (Pond) (1.85) |
| pin-open-random-event-684 | Target Practice | encounter | 335.5, 384.8 | kept as approximate legacy pin | "Easy Hill" (3.51) |
| pin-open-random-event-323 | Targeted Man | encounter | 314, 423.4 | kept as approximate legacy pin | Corrupt Police Shakedown (0.06) |
| pin-open-random-event-106 | Taser Arrest | encounter | 375.4, 736.2 | kept as approximate legacy pin | Drunk on a Police Car (0.04) |
| pin-open-random-event-738 | Taser Mishap | encounter | 565.9, 466 | kept as approximate legacy pin | Escape from a Police Stop (0.75) |
| pin-open-side-mission-047 | The Final Flush (#NoFlushers QR code) | encounter | 492, 305.2 | kept as approximate legacy pin | Scoop Containers (1.80) |
| pin-open-random-event-157 | The Ghost of Rockledge Rd | encounter | 364.8, 289.4 | kept as approximate legacy pin | Haunted Road (1.73) |
| pin-open-random-event-074 | The Ritual of Sacrifice | encounter | 305.3, 496.1 | kept as approximate legacy pin | Temner Technologies (0.26) |
| pin-open-random-event-164 | The San Fierro Tourist | encounter | 388, 266.6 | kept as approximate legacy pin | Bear Encounter (0.49) |
| pin-open-random-event-844 | Thieving Dog | encounter | 579, 475.2 | kept as approximate legacy pin | The Atoll Bar & Grill (1.76) |
| pin-open-random-event-239 | Thieving Dog (watch) | encounter | 575, 560.5 | kept as approximate legacy pin | Yellow box (bucket and spade) (0.76) |
| pin-open-random-event-905 | Three Dogs (serial killer's warehouse) | encounter | 309.5, 404.9 | kept as approximate legacy pin | Radio Tower (1.35) |
| pin-open-random-event-575 | Three Guys Try to Steal Your Car | encounter | 487.2, 498.1 | kept as approximate legacy pin | Attempted Carjacking (0.13) |
| pin-open-random-event-479 | Throwing Items off the Bridge | encounter | 426.5, 350.5 | kept as approximate legacy pin | Overpass Vandals (0.31) |
| pin-open-random-event-722 | Todd and Paul | encounter | 363.1, 493.8 | kept as approximate legacy pin | Yellow box in Kelly County #54 (2.03) |
| pin-open-random-event-165 | Toilet Talk | encounter | 345.5, 404.1 | kept as approximate legacy pin | Children of Wizard Wang (0.25) |
| pin-open-random-event-1197 | Tourist Asking for Drugs | encounter | 573.5, 462.6 | kept as approximate legacy pin | Y Vice City (0.45) |
| pin-open-random-event-270 | Tourist Attacked by a Bear | encounter | 341, 446.6 | kept as approximate legacy pin | Bear Encounter (1.66) |
| pin-open-random-event-274 | Tourist Attacked by a Bear | encounter | 392.9, 305.6 | kept as approximate legacy pin | Bear Encounter (1.02) |
| pin-open-random-event-494 | Tourist Mugging | encounter | 314.1, 400 | kept as approximate legacy pin | Delights Cabaret (0.93) |
| pin-open-random-event-1101 | Tourists on a Pink Golf Cart (ATM) | encounter | 578.6, 480.4 | kept as approximate legacy pin | Golden Sands Poolside Bar (1.66) |
| pin-open-random-event-747 | Traffic Stop | encounter | 376.9, 402.4 | kept as approximate legacy pin | — |
| pin-open-random-event-748 | Traffic Stop | encounter | 308.9, 405 | kept as approximate legacy pin | Radio Tower (1.31) |
| pin-open-random-event-124 | Traffic Stop: Golf Clubs | encounter | 312.5, 503.5 | kept as approximate legacy pin | Corrupt Police Shakedown (0.47) |
| pin-open-random-event-774 | Traffic Stop: Red Car | encounter | 464.4, 570 | kept as approximate legacy pin | Yellow box (rooftop phone box) (2.65) |
| pin-open-random-event-041 | Trailer Girl (yacht) | encounter | 522.7, 457.4 | kept as approximate legacy pin | Unnamed building (3.06) |
| pin-open-random-event-1026 | Trailer Man Tied Up | encounter | 483.3, 386.4 | kept as approximate legacy pin | Gang Execution (0.42) |
| pin-open-random-event-005 | Tree man | encounter | 419.9, 630.7 | kept as approximate legacy pin | Skunk Ape Traces (0.55) |
| pin-open-random-event-312 | Trip of a Lifetime | encounter | 468.4, 291.5 | kept as approximate legacy pin | Verdant Buccaneer (2.01) |
| pin-open-random-event-1155 | Trunk Thief | encounter | 321, 375 | kept as approximate legacy pin | Corrupt Police Shakedown (0.14) |
| pin-open-random-event-1173 | Trunk Thief | encounter | 446.4, 601.8 | kept as approximate legacy pin | Yellow box (phone box) (2.91) |
| pin-open-random-event-085 | Tutsi the Cow | encounter | 371.2, 407.8 | kept as approximate legacy pin | — |
| pin-open-random-event-540 | TWO ADULT AMERICAN GATORS FIGHTING EACHOTHER | encounter | 410.7, 664.3 | kept as approximate legacy pin | Drug Camp (1.43) |
| pin-open-random-event-638 | Two Guys Shooting Targets | encounter | 412.4, 352 | kept as approximate legacy pin | Informal Target Practice (1.22) |
| pin-open-random-event-276 | Two Men Fight | encounter | 346.2, 400.3 | kept as approximate legacy pin | Alpha Gas - Gellhorn (0.44) |
| pin-open-random-event-938 | Two Men Kill a Man | encounter | 432.7, 622.7 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-random-event-726 | Two Men Shooting | encounter | 349.4, 309.2 | kept as approximate legacy pin | — |
| pin-open-random-event-1019 | Two Older Men Compete | encounter | 382.1, 425 | kept as approximate legacy pin | Meteorite Fragment (1.62) |
| pin-open-random-event-755 | Tyre-Throwing Teens | encounter | 417.7, 486.2 | kept as approximate legacy pin | Under the Bridge (0.64) |
| pin-open-random-event-815 | UFO Abduction (abandoned car) | encounter | 334.2, 380.6 | kept as approximate legacy pin | Dicken Buns (1.29) |
| pin-open-side-mission-043 | UFO Abduction (abandoned car) | encounter | 331.1, 396.3 | kept as approximate legacy pin | Van Stuck in the Mud (1.01) |
| pin-open-random-event-485 | UFO Believer | encounter | 425, 299.8 | kept as approximate legacy pin | Bud the Alien Hunter (0.44) |
| pin-open-random-event-067 | UFO Believer (Human Sibling) | encounter | 332.8, 398.9 | kept as approximate legacy pin | Bud the Alien Hunter (0.54) |
| pin-open-random-event-505 | UFO Believer (satellite crash) | encounter | 351, 374.5 | kept as approximate legacy pin | Bud the Alien Hunter (0.27) |
| pin-open-random-event-641 | UFO Believer (satellite crash) | encounter | 393, 264.3 | kept as approximate legacy pin | Bud the Alien Hunter (0.15) |
| pin-open-random-event-291 | UFO Encounter | encounter | 371.8, 430.6 | kept as approximate legacy pin | Suspicious Abandoned Car (0.42) |
| pin-open-random-event-016 | UFO Event: Suspicious Car | encounter | 335.9, 332.5 | kept as approximate legacy pin | UFO Abduction: Abandoned Car (1.73) |
| pin-open-random-event-503 | UFO Watcher | encounter | 419.8, 351.5 | kept as approximate legacy pin | Bud the Alien Hunter (0.59) |
| pin-open-random-event-805 | USA Flag Fireworks | encounter | 404.3, 309.7 | kept as approximate legacy pin | Base jump (0.55) |
| pin-open-random-event-804 | USA Flag Runner | encounter | 406.1, 305.1 | kept as approximate legacy pin | — |
| pin-open-random-event-1208 | Vagrant Asks for $1 | encounter | 474.8, 549.8 | kept as approximate legacy pin | Unnamed building (0.42) |
| pin-open-random-event-1195 | Vagrant at the ATM | encounter | 471.5, 314 | kept as approximate legacy pin | ATM (Towable) (0.67) |
| pin-open-random-event-258 | Vagrant Informant | encounter | 354.3, 587.6 | kept as approximate legacy pin | Sapphire - Gold (2.00) |
| pin-open-random-event-843 | Vagrant Mariachi Request | encounter | 471.4, 481.3 | kept as approximate legacy pin | ATMs (0.31) |
| pin-open-random-event-304 | Van Crash | encounter | 491, 506.6 | kept as approximate legacy pin | Burning Car Crash (0.66) |
| pin-open-random-event-1136 | Vicki Confronts Zach | encounter | 344.9, 403.8 | kept as approximate legacy pin | Starlet Motel (0.72) |
| pin-open-random-event-200 | Vicki's Phone Call with Mom | encounter | 344.8, 404 | kept as approximate legacy pin | Children of Wizard Wang (0.75) |
| pin-open-random-event-849 | Visit Raph with Shayna | encounter | 427.3, 604.8 | kept as approximate legacy pin | Main Gate (1.33) |
| pin-open-random-event-443 | Voice in the Sewer | encounter | 564.5, 516.9 | kept as approximate legacy pin | Üder Milkén (0.37) |
| pin-open-random-event-499 | Waning Sands Run Challenge | encounter | 577.6, 536.8 | kept as approximate legacy pin | Gerry Northgate - Standard (3.39) |
| pin-open-random-event-177 | Wanted Posters (side mission) | encounter | 346.1, 477.8 | kept as approximate legacy pin | ATMs (0.07) |
| pin-open-random-event-340 | Weapon Demo | encounter | 438.4, 471.2 | kept as approximate legacy pin | 3-Point Range (0.80) |
| pin-open-random-event-010 | Wheelchair Robbery | encounter | 412.1, 719.9 | kept as approximate legacy pin | Mobility Scooter Robber (0.32) |
| pin-open-random-event-705 | Wife Asks for Help | encounter | 352.9, 373.9 | kept as approximate legacy pin | Bud the Alien Hunter (1.93) |
| pin-open-random-event-310 | Woman Arrested | encounter | 486, 499.8 | kept as approximate legacy pin | Roadside Arrest (0.32) |
| pin-open-random-event-558 | Woman Asking for Help (red room) | encounter | 352.1, 378.9 | kept as approximate legacy pin | Anthony Herndon - Bronze (0.44) |
| pin-open-random-event-740 | Woman Asks to Borrow $500 | encounter | 575.1, 482.5 | kept as approximate legacy pin | ATM (Towable) (0.20) |
| pin-open-random-event-1104 | Woman at the Gym | encounter | 557.2, 457.5 | kept as approximate legacy pin | Remote Strike (0.52) |
| pin-open-random-event-808 | Woman Having a Panic Attack | encounter | 523.6, 358.9 | kept as approximate legacy pin | Seaside Meditation (1.02) |
| pin-open-random-event-273 | Woman in Your Car (dog rescue) | encounter | 400.4, 426 | kept as approximate legacy pin | — |
| pin-open-random-event-662 | Woman Locked Out of Her Car | encounter | 314.7, 407.4 | kept as approximate legacy pin | Pawn & Gun - Port Gellhorn (1.18) |
| pin-open-random-event-382 | Woman of Nature | encounter | 409.3, 613.9 | kept as approximate legacy pin | Swamp Witch (0.31) |
| pin-open-random-event-078 | Wounded Hunter | encounter | 403.3, 449.9 | kept as approximate legacy pin | — |
| pin-open-random-event-502 | Wrecked Car | encounter | 541, 451 | kept as approximate legacy pin | Unnamed building (2.42) |
| pin-open-random-event-557 | Wyman and Vicki Talk About Zach | encounter | 344, 401.6 | kept as approximate legacy pin | Vercetti Gnome (1.25) |
| pin-open-random-event-544 | Wyman Locked Out (Starlet Motel) | encounter | 344.6, 402.6 | kept as approximate legacy pin | Help Me Help You Help Me (0.53) |
| pin-gtadb-l1494 | Wyman's World Auto Salvage Co. | encounter | 325.3, 517.4 | kept as approximate legacy pin | Wyman's Cars: Wyman's Scrapyard (0.19) |
| pin-open-random-event-006 | X-Files Close Encounter | encounter | 332.6, 407.7 | kept as approximate legacy pin | Broken-Down Car (1.29) |
| pin-open-random-event-1135 | Zach and the Dead Raccoon | encounter | 344.5, 402.1 | kept as approximate legacy pin | Help Me Help You Help Me (0.61) |
| pin-open-random-event-731 | Zeke Pimple: Target Practice | encounter | 350.3, 309.3 | kept as approximate legacy pin | — |
| pin-open-fishing-036 | Hotspot - Atlantic Spadefish | fishing | 442.1, 772 | kept as approximate legacy pin | — |
| pin-open-fishing-035 | Hotspot - Atlantic Tarpon | fishing | 440.8, 771.9 | kept as approximate legacy pin | — |
| pin-open-fishing-039 | Hotspot - Largemouth Bass | fishing | 412.2, 502.4 | kept as approximate legacy pin | — |
| pin-open-fishing-038 | Hotspot - Northern Red Snapper | fishing | 431.1, 774.4 | kept as approximate legacy pin | — |
| pin-open-fishing-037 | Hotspot - Striped Bass | fishing | 445.8, 233.5 | kept as approximate legacy pin | Partridge Bay (1.43) |
| pin-open-hidden-package-110 | Cocaine Flamingo | flamingo | 348.6, 258.3 | aliased to pin-open-cocaine-flamingo-064 (near-duplicate) | MonaLi$a - Silver (0.76) |
| pin-open-hidden-package-155 | Cocaine Flamingo | flamingo | 341, 255.3 | aliased to pin-open-hidden-package-137 (near-duplicate) | Cocaine Flamingo (1.22) |
| pin-open-hidden-package-029 | Cocaine Flamingo ($160) | flamingo | 443.8, 693.2 | kept as approximate legacy pin | Cocaine Flamingo (0.05) |
| pin-open-cocaine-flamingo-016 | Cocaine Flamingo (floaty) | flamingo | 524.4, 436.4 | kept as approximate legacy pin | Unnamed building (3.37) |
| pin-open-cocaine-flamingo-068 | Cocaine Flamingo (golf range) | flamingo | 307.8, 387 | kept as approximate legacy pin | Lexi Campbell - Gold (0.81) |
| pin-open-cocaine-flamingo-022 | Cocaine Flamingo (swamp camp) | flamingo | 392, 469.8 | aliased to pin-open-cocaine-flamingo-020 (near-duplicate) | Cocaine Flamingo (0.49) |
| pin-open-easter-egg-199 | Cocaine Flamingo Bonfire | flamingo | 241.8, 522.7 | aliased to pin-open-hidden-package-071 (near-duplicate) | Cocaine Flamingo (0.07) |
| pin-open-gang-operation-032 | Carter Mining Boathouse | gang | 390.4, 243.4 | aliased to pin-gang-other (near-duplicate) | Carter Mining Boathouse (0.14) |
| pin-open-gang-operation-036 | Criminals: Vespucci Mansion | gang | 527.5, 474.1 | aliased to pin-open-safe-020 (near-duplicate) | Unnamed building (0.18) |
| pin-open-gang-operation-025 | Exotic Animals Front | gang | 435.3, 699 | aliased to pin-open-safe-061 (near-duplicate) | Exotic Animals Front (0.20) |
| pin-gang-final-chapter | Final Chapter MC — Farm Fix Meth Lab | gang | 424, 378 | kept as approximate legacy pin | Ambrosia Police Department (1.00) |
| pin-gang-guardia | Guardia Brothers — Casa Guardia | gang | 445, 478 | kept as approximate legacy pin | Scoop Containers (2.08) |
| pin-gang-kingpin | Kingpin Bowling (Safe: 0300) | gang | 312.4, 411.4 | kept as approximate legacy pin | Kolt & Associates: Kingpin Bowling (0.10) |
| pin-gang-polilla | La Polilla Negra — Kelly Depot | gang | 380, 435 | kept as approximate legacy pin | Unnamed building (3.91) |
| pin-gang-m7 | M7 — Hamlet Compound | gang | 432.4, 615.9 | kept as approximate legacy pin | Rattlers (0.05) |
| pin-open-gang-operation-009 | M7: Nova Auto Junkyard | gang | 434.6, 618.5 | aliased to pin-open-safe-036 (near-duplicate) | M7: Nova Auto Junkyard (0.16) |
| pin-gang-ptt | PTT Youngin$ — Southside Trap House | gang | 465, 574 | kept as approximate legacy pin | Unnamed building (2.25) |
| pin-open-gang-operation-013 | Robbery Opportunity | gang | 449.1, 389.6 | kept as approximate legacy pin | Final Chapter: Biker Hideout (0.20) |
| pin-open-gang-operation-008 | Robbery Opportunity - Kolts & Associates | gang | 313.2, 376.9 | aliased to pin-open-safe-005 (near-duplicate) | Unnamed building (0.04) |
| pin-open-gang-operation-010 | Robbery Opportunity - M7 | gang | 469.6, 289.7 | kept as approximate legacy pin | Safe (0.34) |
| pin-open-gang-operation-046 | Small Weed Farm | gang | 380.6, 451.9 | kept as approximate legacy pin | Camp Moonflower (1.61) |
| pin-open-gang-operation-015 | Sound4Sound Studio | gang | 499.8, 452 | aliased to pin-gang-sound (near-duplicate) | Unnamed building (0.20) |
| pin-gar-7th | 7th Avenue Garage | garage | 468.1, 533.3 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-gtadb-l4610 | Del Rio Boulevard Garage | garage | 481.4, 469.1 | aliased to pin-open-safehouse-007 (near-duplicate) | Unnamed building (0.04) |
| pin-gtadb-l6113 | McClane Garage | garage | 437.8, 618.2 | aliased to pin-open-garage-021 (near-duplicate) | Vaccerine - Light Blue (1.01) |
| pin-gar-mitchel | Mitchel Auto Center | garage | 341.9, 399.7 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-gtadb-l807 | Port Gellhorn Station Garage | garage | 304.8, 397.5 | aliased to pin-open-garage-010 (near-duplicate) | Unnamed building (0.01) |
| pin-gar-vela | Vela Rota Drive Garage | garage | 298.2, 511.5 | kept as approximate legacy pin | Vela Rota Drive Garage (0.18) |
| pin-gar-wyatt | Wyatt Motors | garage | 428.2, 386.2 | kept as approximate legacy pin | Wyatt Motors (0.23) |
| pin-open-hidden-package-192 | 4 Parachutes (roof) | hidden_package | 568.7, 562.1 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-hidden-package-430 | 9 Cocaine Bricks (sunken ship container) | hidden_package | 310.3, 646.9 | kept as approximate legacy pin | Kenton’s freighter (0.03) |
| pin-open-hidden-package-058 | Abandoned Train Car Stash | hidden_package | 389.8, 577.9 | kept as approximate legacy pin | Cherry O' Glade - Standard (0.39) |
| pin-open-hidden-package-313 | Acid and Purple Drank (Aqua Stadium) | hidden_package | 530.4, 569 | kept as approximate legacy pin | Judas Sterling - Standard (0.35) |
| pin-open-hidden-package-296 | Acid and Shrooms | hidden_package | 461.2, 421.3 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-hidden-package-101 | Acid Stash (bedroom) | hidden_package | 299.5, 388.5 | kept as approximate legacy pin | Trailer Park (0.16) |
| pin-open-hidden-package-467 | Acid, Pills, Purple Drank and Anabolics (warehouse) | hidden_package | 541.2, 444.3 | kept as approximate legacy pin | Scoop Crate (0.28) |
| pin-open-hidden-package-251 | Adrenaline Pills in First Aid Box | hidden_package | 429.6, 657.5 | kept as approximate legacy pin | ATMs (0.37) |
| pin-open-hidden-package-190 | Anabolics | hidden_package | 300.7, 393.9 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-hidden-package-419 | Anabolics (bathroom) | hidden_package | 410, 262.2 | kept as approximate legacy pin | Unnamed building (1.00) |
| pin-open-hidden-package-512 | Anabolics (Gym Room) | hidden_package | 537.6, 468 | kept as approximate legacy pin | Laki Maivia - Gold (0.22) |
| pin-open-hidden-package-449 | Antibiotics, Wallet and Anabolics (Pet Pep Veterinary) | hidden_package | 298.3, 512.1 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-hidden-package-040 | Aqua Stadium Weed Stash | hidden_package | 529.7, 569.8 | kept as approximate legacy pin | Diddler - Blue (0.34) |
| pin-open-hidden-package-083 | Bag of Cocaine (pool) | hidden_package | 454.5, 680 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-hidden-package-027 | Bags of Acid ($300-$450) | hidden_package | 312.8, 712.2 | kept as approximate legacy pin | Xero Gas Station (0.23) |
| pin-open-hidden-package-037 | Bags of Acid (boat house) | hidden_package | 382, 648.8 | kept as approximate legacy pin | Unnamed building (3.90) |
| pin-open-hidden-package-132 | Biker Caravan Stash | hidden_package | 412.3, 390.8 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-hidden-package-257 | Black Box (site office) | hidden_package | 296, 513.6 | kept as approximate legacy pin | Anna Eckles (1.82) |
| pin-open-hidden-package-191 | Black Lockbox (3rd-floor bedroom) | hidden_package | 493.4, 478.1 | kept as approximate legacy pin | Safe (0.23) |
| pin-open-hidden-package-510 | Black Lockbox (Bait Shop) | hidden_package | 345.5, 606.9 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-hidden-package-494 | Black Lockbox (boat at the end of the pier) | hidden_package | 399.8, 651 | kept as approximate legacy pin | Safe (3.66) |
| pin-open-hidden-package-495 | Black Lockbox (boat by the dock) | hidden_package | 406.8, 652.6 | kept as approximate legacy pin | Unnamed building (2.95) |
| pin-open-hidden-package-508 | Black Lockbox (Fishing Shacks Boat) | hidden_package | 370.7, 650.1 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (0.66) |
| pin-open-hidden-package-509 | Black Lockbox (Garth's Boat Repairs) | hidden_package | 350.7, 603.1 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-hidden-package-493 | Black Lockbox (upstairs bedroom) | hidden_package | 443.3, 675.6 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-hidden-package-516 | Black Lockbox (Warehouse Office) | hidden_package | 461, 467.9 | kept as approximate legacy pin | — |
| pin-open-hidden-package-436 | Black Loot Box (by the river) | hidden_package | 347.9, 388.6 | kept as approximate legacy pin | — |
| pin-open-hidden-package-291 | Black Loot Box (cash) | hidden_package | 467.4, 299.2 | kept as approximate legacy pin | Right vs. Left - White (0.12) |
| pin-open-hidden-package-263 | Black Loot Box (fruit stand) | hidden_package | 307.2, 399.1 | kept as approximate legacy pin | Juice Fruit Sign (0.26) |
| pin-open-hidden-package-427 | Black Loot Box (hotel pool bar) | hidden_package | 426.4, 712.3 | kept as approximate legacy pin | Crastenburg Hotel Poolside Bar (0.05) |
| pin-open-hidden-package-264 | Black Loot Box (near the hot dog stand) | hidden_package | 400.9, 605.5 | kept as approximate legacy pin | Chihuahua Hotdogs - Grassrivers (0.14) |
| pin-open-hidden-package-383 | Black Loot Box (office desk) | hidden_package | 430.5, 561 | kept as approximate legacy pin | Unnamed building (2.85) |
| pin-open-hidden-package-417 | Black Loot Box (office) | hidden_package | 475.2, 475.1 | kept as approximate legacy pin | Jenniflore Bags-La Perle Coin Laundry (0.25) |
| pin-open-hidden-package-360 | Black Loot Box (storage room) | hidden_package | 346.3, 477.9 | kept as approximate legacy pin | Ashes of Glory (0.10) |
| pin-open-hidden-package-426 | Black Loot Box (Wonder Whale bar) | hidden_package | 421.3, 711.5 | kept as approximate legacy pin | The Wonder Whale Picnic Area (0.06) |
| pin-open-hidden-package-504 | Black Package (luggage building storage room) | hidden_package | 519.4, 521.9 | kept as approximate legacy pin | Ichiro Yamada - Silver (0.16) |
| pin-open-hidden-package-201 | Brick of Cocaine (green light) | hidden_package | 313.7, 713.6 | kept as approximate legacy pin | Fanny's Liquor Barn (0.51) |
| pin-open-hidden-package-258 | Candy Cane Fishing Lure | hidden_package | 412.4, 394.5 | kept as approximate legacy pin | Georgie Macklerath - Gold (0.28) |
| pin-open-hidden-package-053 | Cannabis Stash (gas station roof) | hidden_package | 449.3, 679.3 | kept as approximate legacy pin | ATMs (0.11) |
| pin-open-hidden-package-462 | Cannabis Vape Oil (garage) | hidden_package | 471.7, 487 | kept as approximate legacy pin | ATMs (0.15) |
| pin-open-hidden-package-233 | Cannabis Vape Oil (Ramon's Groceries) | hidden_package | 430.9, 614.6 | kept as approximate legacy pin | Ramon's Groceries Deli (0.10) |
| pin-open-hidden-package-261 | Car Trunk Loot | hidden_package | 314.4, 371.2 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-hidden-package-273 | Cash ($10,000+, Raul's garage) | hidden_package | 501.6, 459.5 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-hidden-package-308 | Cash ($650, gas mart 2nd floor) | hidden_package | 360.7, 617.2 | kept as approximate legacy pin | Guns Aplenty! (0.18) |
| pin-open-hidden-package-214 | Cash (electrical box, store roof) | hidden_package | 504.9, 439.7 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-hidden-package-314 | Cash (fireplace) | hidden_package | 400.8, 257.2 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-hidden-package-477 | Cash (mausoleum) | hidden_package | 443, 583.1 | kept as approximate legacy pin | Renata Vasquez - Silver (1.00) |
| pin-open-hidden-package-235 | Cash (men's bathroom) | hidden_package | 371.9, 431.9 | kept as approximate legacy pin | Bud the Alien Hunter (0.66) |
| pin-open-hidden-package-415 | Cash (money truck, after Twist Wrist) | hidden_package | 357.4, 385.8 | kept as approximate legacy pin | — |
| pin-open-hidden-package-377 | Cash (RHIB boat) | hidden_package | 263.7, 527 | kept as approximate legacy pin | Landmarks: Belpoint Lighthouse (1.16) |
| pin-open-hidden-package-485 | Cash (rooftop vent) | hidden_package | 477.2, 518.5 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-hidden-package-451 | Cash (toilet tank) | hidden_package | 472.6, 511.1 | kept as approximate legacy pin | Charlie Spears - Standard (0.29) |
| pin-open-hidden-package-530 | Cash (Ventilation Shaft) | hidden_package | 469.8, 289.5 | kept as approximate legacy pin | Safe (0.46) |
| pin-open-hidden-package-236 | Cash (wall vent, back rooms) | hidden_package | 312.6, 410.9 | kept as approximate legacy pin | Arcade machines (0.47) |
| pin-open-hidden-package-275 | Cash (wall vent, Kitty Litter Lab) | hidden_package | 466.7, 552.8 | kept as approximate legacy pin | Synthetics Lab - Salton 1 (0.14) |
| pin-open-hidden-package-445 | Cash (wall vent, Stash House) | hidden_package | 313.3, 376.6 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-hidden-package-187 | Cash (wall vent) | hidden_package | 310, 415 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-hidden-package-184 | Cash and Cocaine (office) | hidden_package | 464.7, 371.4 | kept as approximate legacy pin | Safe (0.37) |
| pin-open-hidden-package-049 | Cash and Cocaine Stash | hidden_package | 514.3, 607.2 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-hidden-package-370 | Cash and Drugs (Lock'N'Store unit) | hidden_package | 483.2, 484.2 | kept as approximate legacy pin | Rion Yapa - Silver (0.15) |
| pin-open-hidden-package-300 | Cash and Frisbee (car trunk) | hidden_package | 420.7, 278.6 | kept as approximate legacy pin | Animal Crackers: Strip Mine (2.81) |
| pin-open-hidden-package-408 | Cash and Purple Drank (bedroom) | hidden_package | 472.9, 514.7 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-hidden-package-196 | Cash Box | hidden_package | 471.4, 532 | kept as approximate legacy pin | Unnamed building (0.40) |
| pin-open-hidden-package-221 | Cash Box (Andy's bedroom) | hidden_package | 467.5, 418.5 | kept as approximate legacy pin | Help Me Help You Help Me (0.25) |
| pin-open-hidden-package-518 | Cash Box (Bank Storage Room) | hidden_package | 471.7, 564.4 | kept as approximate legacy pin | Safe (0.41) |
| pin-open-hidden-package-361 | Cash Box (behind the motorcycle spawn) | hidden_package | 460.8, 563.6 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-hidden-package-459 | Cash Box (City Hall office) | hidden_package | 482.3, 580.5 | kept as approximate legacy pin | Vice City Hall (0.27) |
| pin-open-hidden-package-458 | Cash Box (employee break room) | hidden_package | 482.1, 307.5 | kept as approximate legacy pin | Scoop Containers (2.95) |
| pin-open-hidden-package-446 | Cash Box (garage behind Hyper Ink) | hidden_package | 469.7, 499.3 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-hidden-package-368 | Cash Box (garage office) | hidden_package | 572.5, 481.2 | kept as approximate legacy pin | Bus stops (0.55) |
| pin-open-hidden-package-194 | Cash Box (garage) | hidden_package | 475.5, 534.3 | kept as approximate legacy pin | Chastity - Standard (0.33) |
| pin-open-hidden-package-385 | Cash Box (gas station office) | hidden_package | 467.2, 434 | kept as approximate legacy pin | Xero Gas - Belville (0.21) |
| pin-open-hidden-package-420 | Cash Box (Grand Majestic rooftop) | hidden_package | 479.2, 553.5 | kept as approximate legacy pin | Grand Majestic (0.57) |
| pin-open-hidden-package-468 | Cash Box (house) | hidden_package | 427.9, 494 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-hidden-package-471 | Cash Box (Manatee's Rest) | hidden_package | 452.5, 683.8 | kept as approximate legacy pin | Manatee's Rest (0.18) |
| pin-open-hidden-package-270 | Cash Box (McCarthy's Fresh Fruit & Veg) | hidden_package | 306.7, 393.8 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-hidden-package-322 | Cash Box (office filing cabinet) | hidden_package | 463.4, 514.7 | kept as approximate legacy pin | Food Mart (0.34) |
| pin-open-hidden-package-502 | Cash Box (office, code 8651) | hidden_package | 428.4, 621 | kept as approximate legacy pin | Bus stops (0.40) |
| pin-open-hidden-package-538 | Cash Box (Police Evidence Room) | hidden_package | 429.5, 622.4 | kept as approximate legacy pin | Hamlet Police Department (0.20) |
| pin-open-hidden-package-536 | Cash Box (Room by the Car Park) | hidden_package | 485.9, 466.8 | kept as approximate legacy pin | DIY Chavos (0.43) |
| pin-open-hidden-package-519 | Cash Box (Shoe Store Storage Room) | hidden_package | 312.5, 390.4 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-hidden-package-307 | Cash Box (storage room behind the garage) | hidden_package | 345.8, 478.4 | kept as approximate legacy pin | ATMs (0.25) |
| pin-open-hidden-package-329 | Cash Box (Vulcar Marine) | hidden_package | 303.9, 493.1 | kept as approximate legacy pin | Oskar Wolff - Dusty Pink (0.18) |
| pin-open-hidden-package-416 | Cash Case (airport office) | hidden_package | 452.9, 522.9 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-hidden-package-318 | Cash Envelope (dining table) | hidden_package | 466.1, 426.1 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-hidden-package-457 | Cash Envelope (reception desk) | hidden_package | 556.3, 446.2 | kept as approximate legacy pin | Unnamed building (0.67) |
| pin-open-hidden-package-423 | Cash under the Laundry Basket | hidden_package | 438.9, 688.3 | kept as approximate legacy pin | The Educated Woman - White (0.08) |
| pin-open-hidden-package-480 | Cash, Wallet and Purple Drank (3rd-floor apartment) | hidden_package | 488.2, 473.2 | kept as approximate legacy pin | Synthetics Lab - Crosstown 3 (0.18) |
| pin-open-hidden-package-476 | Clutch (front desk) | hidden_package | 285.9, 506.8 | kept as approximate legacy pin | Capri Country Club (0.56) |
| pin-open-hidden-package-407 | Clutch Bag (bedroom) | hidden_package | 290.9, 498 | kept as approximate legacy pin | Novak Laurent Argonaut - Steel (0.20) |
| pin-open-hidden-package-373 | Clutch Bag (garage) | hidden_package | 283.3, 489.4 | kept as approximate legacy pin | Unnamed building (0.42) |
| pin-open-hidden-package-514 | Clutch Bag (Roof Terrace) | hidden_package | 557.6, 512.1 | kept as approximate legacy pin | Unnamed building (1.36) |
| pin-open-hidden-package-484 | Clutch Bag and Purple Drank (offices) | hidden_package | 497.2, 455.5 | kept as approximate legacy pin | Safe (0.19) |
| pin-open-hidden-package-486 | Clutch Bags (lobby and roof) | hidden_package | 557.8, 509.3 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-hidden-package-358 | Clutch Bags (yoga studio garage) | hidden_package | 513.6, 406.4 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-hidden-package-309 | Cocaine ($600, bedroom) | hidden_package | 477, 469.5 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-hidden-package-461 | Cocaine (abandoned boat) | hidden_package | 566.2, 451.8 | kept as approximate legacy pin | Bus stops (2.54) |
| pin-open-hidden-package-348 | Cocaine (balcony table) | hidden_package | 560.2, 495.2 | kept as approximate legacy pin | Julia - Gold (0.20) |
| pin-open-hidden-package-431 | Cocaine (broken boat, dry dock) | hidden_package | 468.2, 507.9 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-hidden-package-119 | Cocaine (garage) | hidden_package | 536.3, 568 | kept as approximate legacy pin | Scoop Crate (0.28) |
| pin-open-hidden-package-354 | Cocaine (rear bedroom nightstand) | hidden_package | 356.7, 603 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-hidden-package-239 | Cocaine (rooftop) | hidden_package | 552.9, 472.8 | kept as approximate legacy pin | Unnamed building (0.39) |
| pin-open-hidden-package-535 | Cocaine (Storage Shed) | hidden_package | 371.9, 650.5 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (0.68) |
| pin-open-hidden-package-305 | Cocaine (top floor table) | hidden_package | 537, 472.9 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-hidden-package-367 | Cocaine (trailer) | hidden_package | 492.3, 462.9 | kept as approximate legacy pin | Diagnosis - Light Blue (0.21) |
| pin-open-hidden-package-277 | Cocaine (upstairs crate) | hidden_package | 323.8, 588.2 | kept as approximate legacy pin | Scoop Crate (0.56) |
| pin-open-hidden-package-357 | Cocaine (Vespucci Mansion table) | hidden_package | 527.1, 474.4 | kept as approximate legacy pin | Vespucci Mansion (0.36) |
| pin-open-hidden-package-126 | Cocaine (wooden box) | hidden_package | 382.8, 414.2 | kept as approximate legacy pin | Scoop Crate (0.22) |
| pin-open-hidden-package-268 | Cocaine (wooden crate) | hidden_package | 333.6, 596.3 | kept as approximate legacy pin | Scoop Crate (0.17) |
| pin-open-hidden-package-539 | Cocaine (Wooden Wreck) | hidden_package | 365.5, 261.1 | kept as approximate legacy pin | Meteorite Fragment (0.62) |
| pin-open-hidden-package-429 | Cocaine and Ecstasy (kitchen) | hidden_package | 453.6, 678.6 | kept as approximate legacy pin | Pêche (Dolphin Drive) (0.22) |
| pin-open-hidden-package-413 | Cocaine and Pills (pharmacy) | hidden_package | 477.9, 482.6 | kept as approximate legacy pin | Bus stops (1.19) |
| pin-open-hidden-package-497 | Cocaine and Purple Drank (storage units) | hidden_package | 470.3, 540.2 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-hidden-package-394 | Cocaine and Stash (master bedroom) | hidden_package | 473, 511.9 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-hidden-package-153 | Cocaine Bags (tower) | hidden_package | 352.3, 587.9 | kept as approximate legacy pin | Sapphire - Gold (0.09) |
| pin-open-hidden-package-455 | Cocaine Brick (back bedroom) | hidden_package | 485.5, 460.2 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-hidden-package-403 | Cocaine Brick (Cellerica bell tower) | hidden_package | 472.2, 427.9 | kept as approximate legacy pin | Cellerica Campus (0.29) |
| pin-open-hidden-package-285 | Cocaine Brick (toilet) | hidden_package | 343.9, 503.7 | kept as approximate legacy pin | MonaLi$a - Bronze (0.31) |
| pin-open-hidden-package-399 | Cocaine Bricks (Palmer Fishing Warehouse) | hidden_package | 344.5, 609.8 | kept as approximate legacy pin | La Polilla Negra: Palmer Fishing Warehouse (0.15) |
| pin-open-hidden-package-411 | Cocaine Bundles (capsized boat) | hidden_package | 544.6, 553.4 | kept as approximate legacy pin | Yellow box (beach, by the sunken boat) (3.69) |
| pin-open-hidden-package-079 | Cocaine Crate | hidden_package | 316.1, 724.2 | kept as approximate legacy pin | Scoop Crate (0.29) |
| pin-open-hidden-package-167 | Cocaine Crate (Hillcroft Pasture) | hidden_package | 342.9, 297.8 | kept as approximate legacy pin | Scoop Crate (0.24) |
| pin-open-hidden-package-178 | Cocaine Lab Stash ($1,200) | hidden_package | 485.8, 468.4 | kept as approximate legacy pin | Lev Volkov - Bronze (0.15) |
| pin-open-hidden-package-209 | Cocaine Stash (washing machine) | hidden_package | 366, 288.6 | kept as approximate legacy pin | Haunted Road (0.63) |
| pin-open-hidden-package-152 | Crystal | hidden_package | 500.3, 594.4 | kept as approximate legacy pin | Lights, Camera, Affirmative Action (0.41) |
| pin-open-hidden-package-284 | Crystal (2 bags, trailer) | hidden_package | 428, 498.8 | kept as approximate legacy pin | Funny Bones - Light Blue (0.14) |
| pin-open-hidden-package-341 | Crystal (abandoned freight car) | hidden_package | 383.8, 564.6 | kept as approximate legacy pin | Kadisha - Deep Red (0.19) |
| pin-open-hidden-package-254 | Crystal (car next to a gnome) | hidden_package | 307.2, 411.3 | kept as approximate legacy pin | Right vs. Left - Red (0.11) |
| pin-open-hidden-package-454 | Crystal (garage shelf) | hidden_package | 512.6, 397.2 | kept as approximate legacy pin | Unnamed building (0.46) |
| pin-open-hidden-package-171 | Crystal (Hollow Earther's camper) | hidden_package | 363.7, 434.8 | kept as approximate legacy pin | Safe (0.05) |
| pin-open-hidden-package-537 | Crystal (Police Evidence Room) | hidden_package | 429.5, 622.2 | kept as approximate legacy pin | Hamlet Police Department (0.24) |
| pin-open-hidden-package-198 | Crystal Meth | hidden_package | 427.8, 377.4 | kept as approximate legacy pin | Safe (0.11) |
| pin-open-hidden-package-379 | Crystal Meth (bedroom with cats) | hidden_package | 490.6, 461.8 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-hidden-package-369 | Crystal Meth (cat house) | hidden_package | 490.8, 461.7 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-hidden-package-086 | Crystal Stash | hidden_package | 425.8, 622 | kept as approximate legacy pin | Scoop Crate (0.28) |
| pin-open-hidden-package-047 | Crystal Stash (Keyline Paint Shop) | hidden_package | 441.5, 688.7 | kept as approximate legacy pin | Scoop Crate (0.14) |
| pin-open-hidden-package-425 | Dead Body (cocaine and cash) | hidden_package | 394.1, 674.7 | kept as approximate legacy pin | Jet Ski Dog Destination (1.17) |
| pin-open-hidden-package-140 | Dolphin Mailbox | hidden_package | 440.7, 695.7 | kept as approximate legacy pin | Unnamed building (0.85) |
| pin-open-hidden-package-141 | Dolphin Mailbox | hidden_package | 428.2, 699.7 | kept as approximate legacy pin | Unnamed building (0.74) |
| pin-open-hidden-package-218 | Dolphin Mailbox | hidden_package | 431.8, 708 | kept as approximate legacy pin | Death of Swallow - Blue (0.64) |
| pin-open-hidden-package-290 | Dolphin Mailbox | hidden_package | 426.4, 702.7 | kept as approximate legacy pin | Cocaine Flamingo (0.56) |
| pin-open-hidden-package-180 | Dolphin Mailbox (cash) | hidden_package | 349.2, 620.4 | kept as approximate legacy pin | Arcade machines (0.51) |
| pin-open-hidden-package-138 | Donnie's Stash | hidden_package | 312.6, 721.9 | kept as approximate legacy pin | Unnamed building (0.50) |
| pin-open-hidden-package-375 | Drug Bag (hangar) | hidden_package | 315.3, 717.7 | kept as approximate legacy pin | Marque Hopper Hobby Store (0.08) |
| pin-open-hidden-package-174 | Drug Lab | hidden_package | 488.2, 473 | kept as approximate legacy pin | Synthetics Lab - Crosstown 3 (0.08) |
| pin-open-hidden-package-332 | Drug Stash (cave) | hidden_package | 349.7, 346.5 | kept as approximate legacy pin | Chrissie - Purple (0.36) |
| pin-open-hidden-package-205 | Drug Stash (trailer) | hidden_package | 416.2, 391.3 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-hidden-package-255 | Drug Stash and Cash | hidden_package | 500.3, 454.8 | kept as approximate legacy pin | Electric Fang Tattoo (0.33) |
| pin-open-hidden-package-362 | Drugs (bed, next to the card) | hidden_package | 469.9, 308.1 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-hidden-package-182 | Drugs (flamingo pickup) | hidden_package | 263.4, 529.5 | kept as approximate legacy pin | Flamingo Bobcat (0.34) |
| pin-open-hidden-package-359 | Drugs (house) | hidden_package | 358.1, 605.3 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-hidden-package-295 | Drugs (Mannequin House) | hidden_package | 462.7, 420 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-hidden-package-274 | Drugs (packages around the room) | hidden_package | 476.2, 344.8 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-hidden-package-168 | Drugs (red shack) | hidden_package | 421.2, 278.3 | kept as approximate legacy pin | Animal Crackers: Strip Mine (2.59) |
| pin-open-hidden-package-483 | Drugs and Cash (apartment 209) | hidden_package | 492.9, 477 | kept as approximate legacy pin | Safe (0.32) |
| pin-open-hidden-package-338 | Ecstasy (living room table) | hidden_package | 449, 292 | kept as approximate legacy pin | Safe (0.17) |
| pin-open-hidden-package-222 | Ecstasy (pawn shop garage) | hidden_package | 466.8, 530.4 | kept as approximate legacy pin | Pawn City (0.21) |
| pin-open-hidden-package-395 | Ecstasy (rooftop tower) | hidden_package | 570.1, 459 | kept as approximate legacy pin | Unnamed building (0.58) |
| pin-open-hidden-package-439 | First Aid Box (small pool) | hidden_package | 516.2, 562.8 | kept as approximate legacy pin | Vice City Oceanarium (1.07) |
| pin-open-hidden-package-316 | Floor Vent Cash | hidden_package | 490.3, 470.7 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-hidden-package-418 | Gray Loot Box (liquor store storage) | hidden_package | 489.1, 455.6 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-hidden-package-130 | Greenhouse Weed | hidden_package | 335.9, 478.7 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-hidden-package-077 | Half Brick of Cocaine | hidden_package | 516.5, 356.4 | kept as approximate legacy pin | Orca: A Whole Different Animal (1.32) |
| pin-open-hidden-package-378 | Half Brick of Cocaine | hidden_package | 348.2, 257.4 | kept as approximate legacy pin | MonaLi$a - Silver (0.23) |
| pin-open-hidden-package-453 | Half Brick of Cocaine (flamingo hideout) | hidden_package | 260.5, 724 | kept as approximate legacy pin | Bird Shrine - Riquezas Keys (0.07) |
| pin-open-hidden-package-177 | Hanging Sofa ($200) | hidden_package | 353.5, 390.2 | kept as approximate legacy pin | Tattoo Magazine - Kelly River (0.61) |
| pin-open-hidden-package-242 | Harvest Market | hidden_package | 483.3, 570.5 | kept as approximate legacy pin | Unnamed building (0.60) |
| pin-open-hidden-package-422 | Hidden Cash (floorboard) | hidden_package | 371.2, 650.4 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (0.10) |
| pin-open-hidden-package-398 | Hidden Cash Stash (Casa Guardia) | hidden_package | 476.6, 499.6 | kept as approximate legacy pin | Crowex Ambassador - Casa Guardia (0.11) |
| pin-open-hidden-package-124 | Jason's Rainy Day Funds | hidden_package | 438.6, 684.9 | kept as approximate legacy pin | Jason's House (0.13) |
| pin-open-hidden-package-469 | Jewellery (bedroom table) | hidden_package | 525.1, 468.2 | kept as approximate legacy pin | Crowex Ambassador - Diamonds & Gold (0.28) |
| pin-open-hidden-package-404 | Jewellery and Purple Drank (blue house) | hidden_package | 453.5, 576.6 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-hidden-package-397 | Jewellery and Weed (garage) | hidden_package | 485.8, 476.4 | kept as approximate legacy pin | Yellow box (top of the tower) (0.86) |
| pin-open-hidden-package-015 | Jewellery Lockbox ($300) | hidden_package | 321.1, 715.3 | kept as approximate legacy pin | Meteorite Fragment (0.71) |
| pin-open-hidden-package-414 | Jewellery Stash (5th floor) | hidden_package | 485.6, 468.3 | kept as approximate legacy pin | Lev Volkov - Bronze (0.15) |
| pin-open-hidden-package-204 | Jewelry | hidden_package | 280.3, 494.9 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-hidden-package-248 | Jewelry (bedroom upstairs) | hidden_package | 301, 518.5 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-hidden-package-212 | Jewelry (main bedroom) | hidden_package | 279.2, 490.9 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-hidden-package-532 | Jewelry (Main Bedroom) | hidden_package | 280.3, 495.3 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-hidden-package-224 | Jewelry (Marina warehouse) | hidden_package | 369.2, 612.8 | kept as approximate legacy pin | Leroy Rook - Bronze (0.34) |
| pin-open-hidden-package-515 | Jewelry Bags (Fast Cash Toilet Tank) | hidden_package | 475.2, 504.6 | kept as approximate legacy pin | Safe (0.24) |
| pin-open-hidden-package-272 | Jewelry Box ($67,200) | hidden_package | 453.5, 292.6 | kept as approximate legacy pin | Badge - Gold (0.17) |
| pin-open-hidden-package-267 | Jewelry Box (wrecked boat) | hidden_package | 321.2, 715.3 | kept as approximate legacy pin | Meteorite Fragment (0.71) |
| pin-open-hidden-package-405 | Lockbox | hidden_package | 476.3, 505.4 | kept as approximate legacy pin | El Lado Soleado Condominiums (0.10) |
| pin-open-hidden-package-028 | Lockbox ($244) - Boat House | hidden_package | 312.5, 708.1 | kept as approximate legacy pin | Shoreman Shipbuilding & Boatyard (0.24) |
| pin-open-hidden-package-506 | Lockbox (247 Storage Room) | hidden_package | 371.6, 505.3 | kept as approximate legacy pin | General Surgeon - Light Blue (0.25) |
| pin-open-hidden-package-388 | Lockbox (by the basketball hoop) | hidden_package | 376.4, 336.9 | kept as approximate legacy pin | Basketball hoops (0.26) |
| pin-open-hidden-package-503 | Lockbox (Coast Guard storage room) | hidden_package | 275.6, 450.4 | kept as approximate legacy pin | Safe (0.38) |
| pin-open-hidden-package-498 | Lockbox (corner room) | hidden_package | 309.6, 415.3 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-hidden-package-501 | Lockbox (Frank's Waffles) | hidden_package | 474.1, 549.8 | kept as approximate legacy pin | Frank's Waffles (0.25) |
| pin-open-hidden-package-496 | Lockbox (garage shelf) | hidden_package | 368.4, 603.8 | kept as approximate legacy pin | Black Moth Kamacho (0.31) |
| pin-open-hidden-package-447 | Lockbox (ground-floor storage room) | hidden_package | 473.9, 525.3 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-hidden-package-389 | Lockbox (office) | hidden_package | 500.1, 441.9 | kept as approximate legacy pin | Terrance Ericks - Silver (0.07) |
| pin-open-hidden-package-492 | Lockbox (on the bed) | hidden_package | 547.6, 438.1 | kept as approximate legacy pin | Unnamed building (0.85) |
| pin-open-hidden-package-474 | Lockbox (second floor) | hidden_package | 474, 487.2 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-hidden-package-500 | Lockbox (store office) | hidden_package | 458.2, 567.4 | kept as approximate legacy pin | RON Stop'N'Snack - Southside (0.27) |
| pin-open-hidden-package-490 | Lockbox (store storage room) | hidden_package | 383.9, 585.4 | kept as approximate legacy pin | Xero Deli - Big Pine (0.29) |
| pin-open-hidden-package-278 | Lockbox (table behind the sofas) | hidden_package | 426, 488.3 | kept as approximate legacy pin | Antonio Produce (0.46) |
| pin-open-hidden-package-511 | Lockbox (Warehouse Office) | hidden_package | 468.1, 553.1 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-hidden-package-466 | Lockbox (workbench) | hidden_package | 540, 472 | kept as approximate legacy pin | Safe (0.24) |
| pin-open-hidden-package-437 | Loose Cash (garage) | hidden_package | 528.5, 466.3 | kept as approximate legacy pin | Unnamed building (0.50) |
| pin-open-hidden-package-066 | LSD Stash (bus) | hidden_package | 376.4, 450.4 | kept as approximate legacy pin | Worn Stone Meditation (0.51) |
| pin-open-hidden-package-075 | Macizo Cigars | hidden_package | 320.7, 696.3 | kept as approximate legacy pin | Smuggler Gorse 425 (0.27) |
| pin-open-hidden-package-160 | Macizo Cigars | hidden_package | 276.6, 449.2 | kept as approximate legacy pin | Safe (1.86) |
| pin-open-hidden-package-228 | Mailbox | hidden_package | 288.7, 498.8 | kept as approximate legacy pin | Unnamed building (0.71) |
| pin-open-hidden-package-226 | Mailbox | hidden_package | 310.4, 397.1 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-hidden-package-302 | Mailbox | hidden_package | 298.6, 389.7 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-hidden-package-315 | Mailbox | hidden_package | 442, 683.2 | kept as approximate legacy pin | Unnamed building (0.50) |
| pin-open-hidden-package-327 | Mailbox | hidden_package | 306.1, 396.2 | kept as approximate legacy pin | Unnamed building (0.50) |
| pin-open-hidden-package-391 | Mailbox | hidden_package | 427.2, 623.3 | kept as approximate legacy pin | Cocaine Flamingo (0.37) |
| pin-open-hidden-package-392 | Mailbox | hidden_package | 304.2, 509.5 | kept as approximate legacy pin | Safe (0.30) |
| pin-open-hidden-package-400 | Mailbox | hidden_package | 338.9, 296 | kept as approximate legacy pin | Grayson Ghost Cat: Ghost Cat - Ledford Motorcycles (1.33) |
| pin-open-hidden-package-409 | Mailbox | hidden_package | 314.3, 373.7 | kept as approximate legacy pin | Cocaine Flamingo (0.52) |
| pin-open-hidden-package-434 | Mailbox | hidden_package | 443.8, 684.1 | kept as approximate legacy pin | Unnamed building (0.63) |
| pin-open-hidden-package-234 | Mailbox (cash) | hidden_package | 310.4, 424 | kept as approximate legacy pin | Cocaine Flamingo (0.38) |
| pin-open-hidden-package-347 | Mailbox (dolphin) | hidden_package | 429, 697 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-hidden-package-346 | Mailbox (in front of the house) | hidden_package | 429.1, 710.3 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-hidden-package-396 | Mailbox (manatee) | hidden_package | 421.9, 716.2 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-hidden-package-349 | Mailbox (punch it open) | hidden_package | 306.9, 512.4 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-hidden-package-335 | Mailbox (shoot it open) | hidden_package | 483.2, 473.3 | kept as approximate legacy pin | Cocaine Flamingo (0.29) |
| pin-open-hidden-package-374 | Mailbox (shoot it) | hidden_package | 399.9, 261.6 | kept as approximate legacy pin | Unnamed building (0.46) |
| pin-open-hidden-package-339 | Mailbox (slap it open) | hidden_package | 560.7, 476.8 | kept as approximate legacy pin | Cocaine Flamingo (0.17) |
| pin-open-hidden-package-219 | Mailbox (use Focus) | hidden_package | 303.5, 511.2 | kept as approximate legacy pin | Ghosts Exposed Parkland (0.69) |
| pin-open-hidden-package-220 | Mailbox (use Focus) | hidden_package | 302.2, 513.8 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-hidden-package-230 | Mailbox (use Focus) | hidden_package | 335, 301.2 | kept as approximate legacy pin | Harold Toye - Silver (0.45) |
| pin-open-hidden-package-289 | Mailbox (Use focus) | hidden_package | 337.5, 300.1 | kept as approximate legacy pin | Attempted Carjacking (0.22) |
| pin-open-hidden-package-207 | Makeshift Toilet Stash | hidden_package | 338.6, 607.8 | kept as approximate legacy pin | Jada Watts - Silver (0.08) |
| pin-open-hidden-package-306 | Manatee Mailbox | hidden_package | 443.7, 693.8 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-hidden-package-330 | Manatee Mailbox | hidden_package | 419.6, 711.9 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-hidden-package-045 | Money | hidden_package | 411.7, 721.4 | kept as approximate legacy pin | Unnamed building (0.01) |
| pin-open-hidden-package-026 | Money Box ($398) | hidden_package | 321.2, 715.1 | kept as approximate legacy pin | Meteorite Fragment (0.51) |
| pin-open-hidden-package-253 | Money Box (security room) | hidden_package | 301.8, 433.6 | kept as approximate legacy pin | Unnamed building (0.50) |
| pin-open-hidden-package-410 | Money Case | hidden_package | 535.8, 494 | kept as approximate legacy pin | Police Pursuit of the Fox (0.52) |
| pin-open-hidden-package-428 | Narcotics (4th floor apartment) | hidden_package | 460.6, 530.5 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-hidden-package-170 | Parachute Box | hidden_package | 477.5, 465.7 | kept as approximate legacy pin | Aline's Thrift Store (0.41) |
| pin-open-hidden-package-175 | Parachutes (rooftop) | hidden_package | 486, 467.2 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-hidden-package-151 | Pills | hidden_package | 500.4, 594.8 | kept as approximate legacy pin | Unnamed building (0.54) |
| pin-open-hidden-package-227 | Pills (apartment above the pharmacy) | hidden_package | 474.2, 513.2 | kept as approximate legacy pin | Kandi - Standard (0.05) |
| pin-open-hidden-package-526 | Pills (Boat Crate) | hidden_package | 306.7, 376 | kept as approximate legacy pin | Shining Sea Squalo (0.59) |
| pin-open-hidden-package-464 | Pills (boat workshop) | hidden_package | 440.2, 389.4 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-hidden-package-232 | Pills (convenience store bathroom) | hidden_package | 313.5, 426.1 | kept as approximate legacy pin | Eager Beaver Express (0.35) |
| pin-open-hidden-package-159 | Pills (crate) | hidden_package | 276.4, 449 | kept as approximate legacy pin | Safe (1.94) |
| pin-open-hidden-package-529 | Pills (La Cascara Motel, Top Floor) | hidden_package | 297.3, 387.8 | kept as approximate legacy pin | La Cascara Motel (0.35) |
| pin-open-hidden-package-371 | Pills (living room) | hidden_package | 367.1, 611.1 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-hidden-package-440 | Pills (outside) | hidden_package | 369.2, 609.8 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-hidden-package-363 | Pills (second crate) | hidden_package | 276.3, 448.8 | kept as approximate legacy pin | Safe (2.09) |
| pin-open-hidden-package-179 | Pills (tiger cage) | hidden_package | 503.3, 592.6 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-hidden-package-161 | Pills (toilet) | hidden_package | 387.4, 445.5 | kept as approximate legacy pin | Emerald Springs Country Store Gas (0.16) |
| pin-open-hidden-package-372 | Pills and Purple Drank (store shelves) | hidden_package | 420, 595 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-hidden-package-061 | Pills Stash | hidden_package | 354.5, 611.1 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-hidden-package-203 | Pink Dolphin Mailbox | hidden_package | 417.7, 711.8 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-hidden-package-245 | Poisened house with cash and drugs | hidden_package | 307.6, 513.2 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-hidden-package-052 | Purple Drank | hidden_package | 306.6, 402.8 | kept as approximate legacy pin | Zaria "RI RI" Luckett - Silver (0.15) |
| pin-open-hidden-package-146 | Purple Drank | hidden_package | 283.5, 489.5 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-hidden-package-491 | Purple Drank (2nd-floor living room) | hidden_package | 467.7, 487 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-hidden-package-311 | Purple Drank (bathroom) | hidden_package | 460.7, 530.3 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-hidden-package-528 | Purple Drank (Cafeteria Counter) | hidden_package | 430.8, 611.4 | kept as approximate legacy pin | Mariana's Caféteria (0.08) |
| pin-open-hidden-package-169 | Purple Drank (garage) | hidden_package | 501.1, 371.6 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-hidden-package-326 | Purple Drank (garage) | hidden_package | 517.9, 437.8 | kept as approximate legacy pin | Safe (0.26) |
| pin-open-hidden-package-380 | Purple Drank (garage) | hidden_package | 511.6, 401.7 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-hidden-package-521 | Purple Drank (Green Bathroom) | hidden_package | 429.3, 611.5 | kept as approximate legacy pin | Corrupt Police Shakedown (0.28) |
| pin-open-hidden-package-401 | Purple Drank (house party) | hidden_package | 532.1, 390.8 | kept as approximate legacy pin | Yellow box (between the condos) (1.02) |
| pin-open-hidden-package-513 | Purple Drank (Mobile Home Shelf) | hidden_package | 427.9, 496.6 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-hidden-package-384 | Purple Drank (office kitchen) | hidden_package | 430.4, 560.9 | kept as approximate legacy pin | Unnamed building (2.99) |
| pin-open-hidden-package-312 | Purple Drank (old lady's apartment) | hidden_package | 460.5, 530.3 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-hidden-package-523 | Purple Drank (Pink Bathroom) | hidden_package | 428.2, 611 | kept as approximate legacy pin | Nicole - Standard (0.39) |
| pin-open-hidden-package-481 | Purple Drank (pink living room) | hidden_package | 489, 474.1 | kept as approximate legacy pin | Safe (0.36) |
| pin-open-hidden-package-323 | Purple Drank (scam call center) | hidden_package | 538.9, 405.4 | kept as approximate legacy pin | Safe (0.16) |
| pin-open-hidden-package-524 | Purple Drank (Top-Floor Bathroom) | hidden_package | 427.8, 611 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-hidden-package-321 | Purple Drank (trailer bathroom) | hidden_package | 308.8, 393.7 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-hidden-package-333 | Purple Drank (TV cabinet) | hidden_package | 493.9, 477.6 | kept as approximate legacy pin | Children of Wizard Wang (0.14) |
| pin-open-hidden-package-292 | Purple Drank (warehouse table) | hidden_package | 374.4, 337.7 | kept as approximate legacy pin | Avery Allen & Co. Aviation Services (0.18) |
| pin-open-hidden-package-310 | Purple Drank and Acid (living room) | hidden_package | 475.7, 471 | kept as approximate legacy pin | Georgia - Pink (0.08) |
| pin-open-hidden-package-482 | Purple Drank and Cash (bedroom drawers) | hidden_package | 491.8, 476.7 | kept as approximate legacy pin | Synthetics Lab - Crosstown 2 (0.53) |
| pin-open-hidden-package-412 | Purple Drank and Cash (garage) | hidden_package | 477.5, 598.6 | kept as approximate legacy pin | Pêche (Peacock Estates) (0.09) |
| pin-open-hidden-package-499 | Purple Drank and Cocaine (airport lost and found) | hidden_package | 438.6, 536.3 | kept as approximate legacy pin | Anthony Herndon - Silver (0.63) |
| pin-open-hidden-package-324 | Purple Drank and Ecstasy (beach) | hidden_package | 543.2, 405.6 | kept as approximate legacy pin | Meghan - Silver (0.08) |
| pin-open-hidden-package-145 | Purple Drank and Weed | hidden_package | 465.3, 532.1 | kept as approximate legacy pin | Kadisha - Pink (0.14) |
| pin-open-hidden-package-176 | Purple Drank and Weed | hidden_package | 420, 610.2 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-hidden-package-211 | Purple Drank and Weed (building) | hidden_package | 390.1, 251.3 | kept as approximate legacy pin | Nevaeh - Standard (0.18) |
| pin-open-hidden-package-331 | Runaway Bag (shed, code 0212) | hidden_package | 387, 641 | kept as approximate legacy pin | Giant Crab: Boathouse (0.18) |
| pin-open-hidden-package-002 | Shipwreck | hidden_package | 503.7, 674.2 | kept as approximate legacy pin | — |
| pin-open-hidden-package-215 | Shrooms (by the sofa) | hidden_package | 450.2, 293.6 | kept as approximate legacy pin | Safe (0.21) |
| pin-open-hidden-package-356 | Shrooms (dining room table) | hidden_package | 356.7, 602.6 | kept as approximate legacy pin | Granian Beach - Standard (0.13) |
| pin-open-hidden-package-386 | Shrooms (shallow water) | hidden_package | 457.5, 288.2 | kept as approximate legacy pin | Tallaloko Lakeside Resort (0.17) |
| pin-open-hidden-package-319 | Shrooms and Acid (hobo camp) | hidden_package | 353.1, 390.3 | kept as approximate legacy pin | Tattoo Magazine - Kelly River (0.21) |
| pin-open-hidden-package-030 | Shrooms Stash ($240) | hidden_package | 438.7, 688.2 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-hidden-package-136 | Shrooms Stash ($300) | hidden_package | 354.1, 233.8 | kept as approximate legacy pin | Unnamed building (0.69) |
| pin-open-hidden-package-031 | Small Bag of Drugs (under the bridge) | hidden_package | 342.8, 739.9 | kept as approximate legacy pin | Weed (table behind the house) (0.89) |
| pin-open-hidden-package-488 | Stash (ladies' restroom toilet) | hidden_package | 462.8, 376.2 | kept as approximate legacy pin | Louise - Silver (0.46) |
| pin-open-hidden-package-424 | Stash Bag (garage) | hidden_package | 369.8, 276.7 | kept as approximate legacy pin | — |
| pin-open-hidden-package-229 | Stash Bag (June Warehouse) | hidden_package | 308.7, 400.7 | kept as approximate legacy pin | Kolt & Associates: June Warehouse (0.18) |
| pin-open-hidden-package-197 | Sticky Bombs and Wallet (crate) | hidden_package | 324.1, 588.5 | kept as approximate legacy pin | Scoop Crate (0.31) |
| pin-open-hidden-package-260 | Three Bags of Cocaine (garage) | hidden_package | 568.9, 479.1 | kept as approximate legacy pin | Atlantic Court Garage (1.00) |
| pin-open-hidden-package-421 | Toilet Cash | hidden_package | 453.3, 572.2 | kept as approximate legacy pin | Death of Swallow - Maroon (0.24) |
| pin-open-hidden-package-023 | Two Bags of Cocaine ($640) | hidden_package | 399.6, 759.8 | kept as approximate legacy pin | "Vake Island" (0.29) |
| pin-open-hidden-package-241 | Wall vent (Cash) | hidden_package | 491.7, 477.3 | kept as approximate legacy pin | Synthetics Lab - Crosstown 2 (0.08) |
| pin-open-hidden-package-256 | Wall Vent Cash (Kitty Litter Lab) | hidden_package | 478.2, 487.2 | kept as approximate legacy pin | Bailey's Bail Bonds (0.13) |
| pin-open-hidden-package-294 | Wallet (antenna mast) | hidden_package | 432.1, 585.2 | kept as approximate legacy pin | Radio Mast (0.31) |
| pin-open-hidden-package-158 | Wallet (phone box) | hidden_package | 308.9, 390.1 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-hidden-package-206 | Wallet (trailer) | hidden_package | 308.1, 394.6 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-hidden-package-216 | Walrus Mailbox | hidden_package | 421.2, 705.2 | kept as approximate legacy pin | Unnamed building (2.48) |
| pin-open-hidden-package-298 | Weed | hidden_package | 453.7, 678.6 | kept as approximate legacy pin | Novak Laurent Alcazar - Steel & Opaline Salmon (0.14) |
| pin-open-hidden-package-188 | Weed (2 bags, porch) | hidden_package | 424.4, 278.6 | kept as approximate legacy pin | Pricilla Pace - Bronze (0.10) |
| pin-open-hidden-package-144 | Weed (2 bags) | hidden_package | 475.6, 542 | kept as approximate legacy pin | Kelly - Purple (0.19) |
| pin-open-hidden-package-186 | Weed (2 bags) | hidden_package | 435.7, 309.7 | kept as approximate legacy pin | Serena - Bronze (0.05) |
| pin-open-hidden-package-147 | Weed (2) and Cash | hidden_package | 477.1, 518.9 | kept as approximate legacy pin | Unnamed building (0.43) |
| pin-open-hidden-package-225 | Weed (7 bags, on the table) | hidden_package | 331.4, 310.8 | kept as approximate legacy pin | Meteorite Fragment (0.75) |
| pin-open-hidden-package-432 | Weed (abandoned house) | hidden_package | 384.7, 448.5 | kept as approximate legacy pin | Kudzu House (0.24) |
| pin-open-hidden-package-475 | Weed (abandoned mobile home) | hidden_package | 425.7, 496.7 | kept as approximate legacy pin | Unnamed building (0.02) |
| pin-open-hidden-package-279 | Weed (back room) | hidden_package | 428.5, 493.6 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-hidden-package-352 | Weed (balcony) | hidden_package | 287, 492.8 | kept as approximate legacy pin | Cocaine Flamingo (0.14) |
| pin-open-hidden-package-522 | Weed (Bathroom Sink) | hidden_package | 428.6, 611.3 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-hidden-package-334 | Weed (bedroom bed) | hidden_package | 370.8, 608.7 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-hidden-package-328 | Weed (below the card) | hidden_package | 295.5, 506.9 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-hidden-package-365 | Weed (billboard) | hidden_package | 304.7, 458 | kept as approximate legacy pin | Braelynn - Pink (0.21) |
| pin-open-hidden-package-473 | Weed (blanket) | hidden_package | 333.2, 393.2 | kept as approximate legacy pin | Construction Site (2.43) |
| pin-open-hidden-package-444 | Weed (by the radio) | hidden_package | 362.1, 373.9 | kept as approximate legacy pin | Sculptures: Thrillbilly Mascot (2.36) |
| pin-open-hidden-package-527 | Weed (Car Trunk) | hidden_package | 476.3, 291.8 | kept as approximate legacy pin | Yellow box (behind the house) (0.47) |
| pin-open-hidden-package-189 | Weed (derailed train) | hidden_package | 392.7, 278.8 | kept as approximate legacy pin | Redneck W-22 (0.21) |
| pin-open-hidden-package-402 | Weed (dominoes table) | hidden_package | 297.6, 492.7 | kept as approximate legacy pin | President Blunt - White (0.20) |
| pin-open-hidden-package-487 | Weed (fireplace) | hidden_package | 450.6, 293.4 | kept as approximate legacy pin | Safe (0.65) |
| pin-open-hidden-package-465 | Weed (garage shelf, side door) | hidden_package | 513.1, 412.4 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-hidden-package-297 | Weed (garage shelf) | hidden_package | 459.5, 422.2 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-hidden-package-505 | Weed (living room table) | hidden_package | 479.4, 508.6 | kept as approximate legacy pin | Dicked Down in Deep Space: An Alien Love Saga (0.14) |
| pin-open-hidden-package-325 | Weed (mini fridge) | hidden_package | 541.2, 420.5 | kept as approximate legacy pin | Boris - Bronze (0.38) |
| pin-open-hidden-package-366 | Weed (next to the couch) | hidden_package | 300.6, 485.6 | kept as approximate legacy pin | Fort Acid (0.32) |
| pin-open-hidden-package-456 | Weed (on the bench) | hidden_package | 424.1, 319.4 | kept as approximate legacy pin | Boulder Cabin (0.26) |
| pin-open-hidden-package-249 | Weed (on the railing) | hidden_package | 483.6, 473.9 | kept as approximate legacy pin | Branko Roncevic - Standard (0.11) |
| pin-open-hidden-package-213 | Weed (pallet behind the yellow box) | hidden_package | 384.6, 280.8 | kept as approximate legacy pin | Landmarks: Lawton Co. Paper Mill (0.14) |
| pin-open-hidden-package-507 | Weed (Pond) | hidden_package | 273.8, 360.2 | kept as approximate legacy pin | Yellow box (NOOSE station roof) (2.13) |
| pin-open-hidden-package-540 | Weed (Red Bucket) | hidden_package | 401.6, 640.2 | kept as approximate legacy pin | — |
| pin-open-hidden-package-238 | Weed (rooftop) | hidden_package | 559.1, 475.4 | kept as approximate legacy pin | Ian Harris - Dusty Pink (0.13) |
| pin-open-hidden-package-470 | Weed (ruined building) | hidden_package | 390.1, 575.9 | kept as approximate legacy pin | Scoop Containers (0.48) |
| pin-open-hidden-package-217 | Weed (ruins) | hidden_package | 384.7, 280.8 | kept as approximate legacy pin | Landmarks: Lawton Co. Paper Mill (0.19) |
| pin-open-hidden-package-280 | Weed (second floor) | hidden_package | 475.7, 473.1 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-hidden-package-460 | Weed (storage room, by the exit door) | hidden_package | 467.9, 485.9 | kept as approximate legacy pin | Rewind Video (0.08) |
| pin-open-hidden-package-450 | Weed (store storage room) | hidden_package | 472.1, 481.1 | kept as approximate legacy pin | Xero Deli - Rockridge (0.38) |
| pin-open-hidden-package-381 | Weed (table) | hidden_package | 311.3, 393.1 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-hidden-package-393 | Weed (toilet tank) | hidden_package | 450.6, 506.3 | kept as approximate legacy pin | Christel - Pink (0.19) |
| pin-open-hidden-package-525 | Weed (Trailer Bed) | hidden_package | 300.8, 394.1 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-hidden-package-223 | Weed (two bags, in the drawer) | hidden_package | 309.1, 391 | kept as approximate legacy pin | Chrissie - Pink (0.09) |
| pin-open-hidden-package-355 | Weed (under the bed) | hidden_package | 356.6, 602.8 | kept as approximate legacy pin | Granian Beach - Standard (0.17) |
| pin-open-hidden-package-195 | Weed and Cash (M7 store) | hidden_package | 433.6, 625.5 | kept as approximate legacy pin | Store Hostage Rescue (0.68) |
| pin-open-hidden-package-442 | Weed and Crystal (crime scene apartment) | hidden_package | 493.4, 477.9 | kept as approximate legacy pin | Safe (0.21) |
| pin-open-hidden-package-531 | Weed and Explosives (Open Container) | hidden_package | 469.5, 288.3 | kept as approximate legacy pin | M7: Weed Grow (1.14) |
| pin-open-hidden-package-520 | Weed and Jewelry (Apartment Table) | hidden_package | 429.5, 611.2 | kept as approximate legacy pin | Safe (0.34) |
| pin-open-hidden-package-181 | Weed and Purple Drank | hidden_package | 496.7, 372.3 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-hidden-package-463 | Weed and Purple Drank (apartment below the Kitty Litter Lab) | hidden_package | 466.8, 552.5 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-hidden-package-387 | Weed and Purple Drank (garage) | hidden_package | 497.1, 373.6 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-hidden-package-276 | Weed and Shrooms (tower) | hidden_package | 427.5, 279.3 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-hidden-package-033 | Weed Bricks | hidden_package | 442.6, 710.3 | kept as approximate legacy pin | Drake - Silver (0.32) |
| pin-open-hidden-package-172 | Weed Grow (garage) | hidden_package | 371.8, 607.1 | kept as approximate legacy pin | Silver Age Betrayal - Purple (0.17) |
| pin-open-hidden-package-271 | Weed Jar (by the gnome) | hidden_package | 482.9, 314 | kept as approximate legacy pin | Georgia - Deep Red (0.09) |
| pin-open-hidden-package-344 | Weed Package (by the lantern) | hidden_package | 324.1, 407.7 | kept as approximate legacy pin | Tattoo Magazine - Gellhorn (0.64) |
| pin-open-hidden-package-183 | Weed Stash (apartment) | hidden_package | 426.2, 611 | kept as approximate legacy pin | Illuminaughty - Blue (0.06) |
| pin-open-hidden-package-210 | Weed Stash (box) | hidden_package | 325.1, 408.5 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-hidden-package-099 | Weed Stash (fireplace) | hidden_package | 390.9, 264.8 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-hidden-package-109 | Weed Stash (fridge) | hidden_package | 327.9, 306.1 | kept as approximate legacy pin | Serena - Silver (0.50) |
| pin-open-hidden-package-115 | Weed Stash (grow room) | hidden_package | 428, 697.7 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-hidden-package-059 | Weed Stash (house) | hidden_package | 371.2, 616.5 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-hidden-package-095 | Weed Stash (mailbox) | hidden_package | 451.9, 683.2 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-hidden-package-104 | Weed Stash (stranded house) | hidden_package | 394.9, 469.2 | kept as approximate legacy pin | Unique Swamp Alligator (0.78) |
| pin-open-hidden-package-435 | White Box (boat) | hidden_package | 366.5, 614.6 | kept as approximate legacy pin | Unnamed building (0.73) |
| pin-open-hidden-package-237 | Wooden Boxes (grenade launcher, wallet) | hidden_package | 473.8, 286.5 | kept as approximate legacy pin | Yellow box #620 (0.97) |
| pin-open-hidden-package-106 | Wooden Crate (boat) | hidden_package | 218.3, 427.8 | kept as approximate legacy pin | Scoop Crate (0.12) |
| pin-open-hidden-package-489 | Wooden Crate (garage storage) | hidden_package | 374.2, 519.8 | kept as approximate legacy pin | Safe (0.08) |
| pin-open-kitty-litter-lab-006 | Kitty Litter Lab: Balsero Trailer | kittylab | 429.4, 492.8 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-kitty-litter-lab-016 | Kitty Litter Lab: Central Crosstown Lockup | kittylab | 490.4, 482.8 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-kitty-litter-lab-002 | Kitty Litter Lab: Crosstown Condo | kittylab | 492.5, 476.8 | kept as approximate legacy pin | Anthony Ross - Silver (0.30) |
| pin-open-kitty-litter-lab-001 | Kitty Litter Lab: East La Perle Trailer | kittylab | 491.3, 462.6 | kept as approximate legacy pin | Unnamed building (0.44) |
| pin-open-kitty-litter-lab-018 | Kitty Litter Lab: East Rockridge Condo | kittylab | 479.6, 487.1 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-kitty-litter-lab-020 | Kitty Litter Lab: North Crosstown Lockup | kittylab | 492.3, 478.9 | kept as approximate legacy pin | Synthetics Lab - Crosstown 4 (0.78) |
| pin-open-kitty-litter-lab-004 | Kitty Litter Lab: Rockridge Condo | kittylab | 468.3, 486.6 | kept as approximate legacy pin | Geographies of Trash - Tires (0.42) |
| pin-open-kitty-litter-lab-003 | Kitty Litter Lab: Rockridge Lockup | kittylab | 478.3, 477 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-kitty-litter-lab-011 | Kitty Litter Lab: Salton Condo | kittylab | 466.9, 552.4 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-kitty-litter-lab-012 | Kitty Litter Lab: Salton Lockup | kittylab | 461.1, 510 | kept as approximate legacy pin | Unnamed building (0.59) |
| pin-open-kitty-litter-lab-007 | Kitty Litter Lab: South Balsero Lockup | kittylab | 453.2, 497.3 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-kitty-litter-lab-014 | Kitty Litter Lab: Vice City Lockup | kittylab | 484.3, 482.9 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-kitty-litter-lab-015 | Kitty Litter Lab: Vice-Dale Trailer | kittylab | 464.1, 533.2 | kept as approximate legacy pin | Synthetics Lab - VCIA (0.71) |
| pin-open-landmark-025 | Allied Crystal | landmark | 425.2, 387.8 | kept as approximate legacy pin | Office Building (0.05) |
| pin-open-landmark-065 | Courtland Park Tennis Complex | landmark | 509.5, 578.8 | kept as approximate legacy pin | Yellow box (picnic table) (3.76) |
| pin-open-waink-curiosity-036 | Dilapidated Spy Ship | landmark | 338.4, 722.3 | kept as approximate legacy pin | Curiosities: Derelict Spy Vessel (0.34) |
| pin-open-landmark-047 | Dome Depot | landmark | 361.4, 564.5 | kept as approximate legacy pin | Scoop Crate (0.20) |
| pin-open-city-town-014 | Draper Island | landmark | 281.2, 352 | kept as approximate legacy pin | Stunt jump (2.02) |
| pin-open-city-town-011 | Emerald Springs | landmark | 384.6, 431.1 | kept as approximate legacy pin | Orange Juice Stall (2.00) |
| pin-gtadb-l196 | Fleeca Field | landmark | 461.6, 479.2 | aliased to pin-open-landmark-003 (near-duplicate) | Fleeca Field (0.42) |
| pin-gtadb-l3941 | Gellhorn Redoubt | landmark | 316.9, 364.1 | kept as approximate legacy pin | President Blunt - Blue (0.45) |
| pin-open-landmark-019 | Grassrivers | landmark | 408.9, 646.4 | kept as approximate legacy pin | — |
| pin-gtadb-l3808 | Grayson Assembly | landmark | 339.9, 297.4 | aliased to pin-open-waink-curiosity-007 (near-duplicate) | Abandoned Church (0.06) |
| pin-open-city-town-004 | Hamlet | landmark | 421.4, 610.6 | kept as approximate legacy pin | Stunt jump (1.23) |
| pin-open-landmark-045 | Isolated Lighthouses | landmark | 441, 772.1 | kept as approximate legacy pin | — |
| pin-open-city-town-006 | Key Lento | landmark | 437, 700.4 | kept as approximate legacy pin | Exotic Animals Front (2.40) |
| pin-open-landmark-056 | Lake Tallaloko | landmark | 461.3, 292.2 | kept as approximate legacy pin | Largemouth Bass (2.32) |
| pin-open-landmark-020 | Leonida Keys | landmark | 380.8, 715.1 | kept as approximate legacy pin | — |
| pin-gtadb-l270 | Lighthouse | landmark | 441, 772.1 | kept as approximate legacy pin | — |
| pin-open-landmark-064 | Macalister Gold Mine | landmark | 383.8, 268.1 | kept as approximate legacy pin | Curiosities: C0-B8 Engine (3.54) |
| pin-open-city-town-013 | Millport | landmark | 491.7, 312.2 | kept as approximate legacy pin | Lake (2.34) |
| pin-open-landmark-018 | Naval Air Station | landmark | 294.5, 712.6 | kept as approximate legacy pin | Mile Zero Air Station (0.52) |
| pin-open-landmark-069 | Nudist Hippie Resort | landmark | 379.7, 451.6 | kept as approximate legacy pin | Yellow box (upstairs) (0.84) |
| pin-open-landmark-046 | Nudist Resort | landmark | 435.3, 688.5 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-gtadb-l437 | Palaestra Tower | landmark | 497.5, 490.5 | aliased to pin-open-landmark-028 (near-duplicate) | Palaestra Tower (0.49) |
| pin-gtadb-l285 | Rank & Hank Big Wheel | landmark | 308, 411 | kept as approximate legacy pin | Landmarks: Gellhorn Fun Fair (0.03) |
| pin-open-landmark-054 | Sandbar Party | landmark | 467.1, 672.4 | kept as approximate legacy pin | — |
| pin-open-landmark-076 | Secret Entrance (Mile Zero Air Station) | landmark | 282.8, 737.2 | kept as approximate legacy pin | Stunt jump (3.67) |
| pin-open-landmark-048 | T.H. Power Station | landmark | 462.7, 625.9 | kept as approximate legacy pin | Power Station North (1.10) |
| pin-open-landmark-067 | Underwater Cave Entrance | landmark | 377.1, 429.6 | kept as approximate legacy pin | Meteorite Fragment (2.21) |
| pin-open-landmark-077 | Underwater Cave Entrance | landmark | 375.3, 427.5 | kept as approximate legacy pin | Meteorite Fragment (1.09) |
| pin-open-city-town-001 | Vice City | landmark | 503.9, 489.7 | kept as approximate legacy pin | Panos Plaza (0.99) |
| pin-open-landmark-016 | Vice City Ferris Wheel | landmark | 512.6, 508.4 | kept as approximate legacy pin | Dock Ring (0.43) |
| pin-open-landmark-023 | Vice City Sign | landmark | 394.2, 526.3 | aliased to pin-wk-vc-sign (near-duplicate) | Landmarks: Vice City Sign (0.08) |
| pin-open-hunting-010 | Albino Alligator | legendary_animal | 382.4, 531.1 | kept as approximate legacy pin | Stunt jump (2.60) |
| pin-open-hunting-016 | Albino Alligator | legendary_animal | 355, 390.7 | kept as approximate legacy pin | Tattoo Magazine - Kelly River (2.08) |
| pin-open-hunting-027 | Albino Alligator | legendary_animal | 373.4, 450.9 | kept as approximate legacy pin | Emerald River (0.37) |
| pin-open-hunting-051 | Albino Alligator (Leaf Links) | legendary_animal | 527.2, 435.6 | kept as approximate legacy pin | Unnamed building (1.44) |
| pin-open-hunting-023 | Albino American Alligator | legendary_animal | 412.8, 651.2 | kept as approximate legacy pin | — |
| pin-open-hunting-040 | Albino American Alligator | legendary_animal | 392, 633.8 | kept as approximate legacy pin | Effigy 05 (2.11) |
| pin-open-hunting-046 | Albino American Alligator | legendary_animal | 404.9, 646.9 | kept as approximate legacy pin | — |
| pin-open-hunting-048 | Albino American Alligator | legendary_animal | 376.4, 526.5 | kept as approximate legacy pin | Caprice City Canal (0.65) |
| pin-open-hunting-060 | Albino American Alligator | legendary_animal | 477, 413.9 | kept as approximate legacy pin | Unnamed building (1.23) |
| pin-open-hunting-061 | Albino American Alligator | legendary_animal | 396.8, 457.8 | kept as approximate legacy pin | Moses Vehicle: '77 BF Bandito (1.35) |
| pin-open-hunting-080 | Albino American Alligator | legendary_animal | 284.7, 399.4 | kept as approximate legacy pin | — |
| pin-open-hunting-096 | Albino American Alligator | legendary_animal | 316.6, 358.4 | kept as approximate legacy pin | Train Bridge (1.95) |
| pin-open-hunting-099 | Albino American Alligator | legendary_animal | 409.6, 283.3 | kept as approximate legacy pin | Lake (2.56) |
| pin-open-hunting-102 | Albino American Alligator | legendary_animal | 455, 343.8 | kept as approximate legacy pin | — |
| pin-open-hunting-103 | Albino American Alligator | legendary_animal | 413, 243.4 | kept as approximate legacy pin | Meteorite Fragment (1.00) |
| pin-open-hunting-111 | Albino American Alligator | legendary_animal | 380.8, 400.9 | kept as approximate legacy pin | Kelly River (1.47) |
| pin-open-hunting-104 | Albino American Alligator | legendary_animal | 515, 345.9 | kept as approximate legacy pin | Presidential Bunker (1.26) |
| pin-open-hunting-014 | Albino Gators | legendary_animal | 351.5, 572.4 | kept as approximate legacy pin | — |
| pin-open-animal-spawn-006 | Bald Eagle | legendary_animal | 264.1, 527.8 | kept as approximate legacy pin | Cocaine Flamingo (1.39) |
| pin-open-animal-spawn-001 | Balinese | legendary_animal | 424.2, 709 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-animal-spawn-002 | Bengal | legendary_animal | 474.7, 288.3 | kept as approximate legacy pin | Blake Balls - Bronze (0.75) |
| pin-open-animal-spawn-007 | Big Brown Bat | legendary_animal | 363.4, 587.3 | kept as approximate legacy pin | Cocaine Flamingo (0.03) |
| pin-open-hunting-003 | Big Pine Hunting Spot | legendary_animal | 355.5, 567 | kept as approximate legacy pin | Safe (3.26) |
| pin-open-hunting-079 | Blotched Tabby | legendary_animal | 502.8, 442.9 | kept as approximate legacy pin | Safe (0.19) |
| pin-open-hunting-068 | Blue Axanthic and Super Red Iguanas | legendary_animal | 318.2, 582.3 | kept as approximate legacy pin | — |
| pin-open-hunting-039 | Blue Axanthic Iguana | legendary_animal | 330.2, 599.5 | kept as approximate legacy pin | — |
| pin-open-hunting-044 | Blue Axanthic Iguana | legendary_animal | 304.6, 512.2 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-hunting-049 | Blue Axanthic Iguana | legendary_animal | 324.6, 594.3 | kept as approximate legacy pin | Bobcat Creek (3.90) |
| pin-open-hunting-064 | Blue Axanthic Iguana | legendary_animal | 514.2, 564.5 | kept as approximate legacy pin | Slushsquatch (0.53) |
| pin-open-hunting-065 | Blue Axanthic Iguana | legendary_animal | 397.8, 674.9 | kept as approximate legacy pin | Drugs (hovercraft) (3.44) |
| pin-open-hunting-087 | Blue Axanthic Iguana | legendary_animal | 311.4, 591.6 | kept as approximate legacy pin | Cove (2.19) |
| pin-open-hunting-098 | Blue Axanthic Iguana | legendary_animal | 306.3, 567.1 | kept as approximate legacy pin | — |
| pin-open-hunting-105 | Blue Axanthic Iguana | legendary_animal | 249.7, 702.2 | kept as approximate legacy pin | Unnamed building (2.04) |
| pin-open-hunting-106 | Blue Axanthic Iguana | legendary_animal | 425.8, 619 | kept as approximate legacy pin | Globe Oil Gas - Hamlet (1.52) |
| pin-open-hunting-030 | Blue Peacocks | legendary_animal | 429.4, 658.2 | kept as approximate legacy pin | Déjà Brew Coffee (0.64) |
| pin-open-hunting-075 | Bob-Cut Maltese | legendary_animal | 559.9, 510.3 | kept as approximate legacy pin | Magazine 11 (Lucia) (1.60) |
| pin-open-hunting-004 | Bobcat Key Hunting Spot | legendary_animal | 318.1, 579.3 | kept as approximate legacy pin | — |
| pin-open-animal-spawn-004 | Bottlenose Dolphin | legendary_animal | 451.3, 666.6 | kept as approximate legacy pin | — |
| pin-open-animal-spawn-003 | Bullworth Longhair | legendary_animal | 514.1, 396.8 | kept as approximate legacy pin | Book Swaps (0.14) |
| pin-open-hunting-033 | Burmese Python (car trunk) | legendary_animal | 401, 602.3 | kept as approximate legacy pin | Ratface - Blue (0.92) |
| pin-open-hunting-047 | Eastern Great Horned Owl | legendary_animal | 570.2, 553.7 | kept as approximate legacy pin | Curiosities: Big Entrance (0.46) |
| pin-open-hunting-076 | Festive Poodle | legendary_animal | 425.5, 704 | kept as approximate legacy pin | Curiosities: Christmas House (0.28) |
| pin-open-hunting-005 | Gellhorn Hunting Spot | legendary_animal | 333.2, 461.1 | kept as approximate legacy pin | Unnamed building (2.86) |
| pin-open-hunting-112 | Golden Fox | legendary_animal | 347.2, 383.2 | kept as approximate legacy pin | Scoop Containers (3.58) |
| pin-open-hunting-058 | Gomez (unique cat) | legendary_animal | 335.6, 305.6 | kept as approximate legacy pin | Train Tunnel (0.55) |
| pin-open-hunting-002 | Grassrivers Hunting Spot | legendary_animal | 381, 595 | kept as approximate legacy pin | — |
| pin-open-hunting-006 | Grayson Hunting Spot | legendary_animal | 345.3, 312.9 | kept as approximate legacy pin | "Maple Syrup Hill" (2.07) |
| pin-open-animal-spawn-009 | Gulf Coast Box Turtle | legendary_animal | 374.3, 280.9 | kept as approximate legacy pin | Curiosities: Fossilized Prints (0.83) |
| pin-open-animal-spawn-005 | House Mouse | legendary_animal | 422.3, 622.3 | kept as approximate legacy pin | Scoop Containers (0.87) |
| pin-open-hunting-028 | Humpback Whale | legendary_animal | 230.7, 556.6 | kept as approximate legacy pin | — |
| pin-open-hunting-082 | Humpback Whale | legendary_animal | 530.7, 298.2 | kept as approximate legacy pin | — |
| pin-open-animal-spawn-010 | Indian Peacock | legendary_animal | 282.9, 503.2 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-hunting-018 | Karkinos (Giant Crab) | legendary_animal | 372.8, 654.7 | kept as approximate legacy pin | Curiosities: Wetman Bay Carcass (3.05) |
| pin-open-hunting-008 | Legendary Deer | legendary_animal | 362.9, 279.1 | kept as approximate legacy pin | Meteorite Fragment (3.92) |
| pin-open-hunting-042 | Legendary Gang Panther | legendary_animal | 466.2, 260.2 | kept as approximate legacy pin | — |
| pin-open-hunting-055 | Leonida Black Bobcat | legendary_animal | 351.4, 387.8 | kept as approximate legacy pin | Under the Bridge (2.24) |
| pin-open-hunting-077 | Leonida Black Bobcat | legendary_animal | 310.2, 560.7 | kept as approximate legacy pin | — |
| pin-open-hunting-092 | Leonida Black Bobcat | legendary_animal | 322.2, 334.4 | kept as approximate legacy pin | — |
| pin-open-hunting-107 | Leonida Black Bobcat | legendary_animal | 315.7, 573.5 | kept as approximate legacy pin | — |
| pin-open-hunting-029 | Leonida Black Panther | legendary_animal | 331.5, 402.1 | kept as approximate legacy pin | "Starlet Hill" (2.35) |
| pin-open-hunting-072 | Leonida Black Panther | legendary_animal | 243.8, 514.8 | kept as approximate legacy pin | Jet Ski Dog Destination (3.66) |
| pin-open-hunting-078 | Leonida Black Panther | legendary_animal | 243.6, 522.6 | kept as approximate legacy pin | Cocaine Flamingo (1.74) |
| pin-open-hunting-043 | Leonida Black Panther (den) | legendary_animal | 360.4, 581.6 | kept as approximate legacy pin | — |
| pin-open-hunting-041 | Leonida Bobcat | legendary_animal | 467.7, 433.5 | kept as approximate legacy pin | Drive Shaft (Belville) (0.25) |
| pin-open-hunting-086 | Leonida Wild White Tom | legendary_animal | 412.6, 590.7 | kept as approximate legacy pin | Unnamed building (1.35) |
| pin-open-hunting-074 | Manatees | legendary_animal | 441.9, 681.3 | kept as approximate legacy pin | Unnamed building (0.67) |
| pin-open-hunting-007 | Moreau Hunting Spot | legendary_animal | 392.3, 266.2 | kept as approximate legacy pin | Bud the Alien Hunter (2.00) |
| pin-open-hunting-045 | Mosaic Mottled Duck | legendary_animal | 374.4, 282 | kept as approximate legacy pin | Curiosities: Fossilized Prints (0.69) |
| pin-open-hunting-050 | Mosaic Mottled Duck | legendary_animal | 458.5, 344 | kept as approximate legacy pin | — |
| pin-open-hunting-056 | Mosaic Mottled Duck | legendary_animal | 380.8, 469.9 | kept as approximate legacy pin | — |
| pin-open-hunting-069 | Mosaic Mottled Duck | legendary_animal | 368, 396.8 | kept as approximate legacy pin | Bridge Jumpers (2.48) |
| pin-open-hunting-081 | Mosaic Mottled Duck | legendary_animal | 476.2, 414.3 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-hunting-094 | Mosaic Mottled Duck | legendary_animal | 374.4, 445.1 | kept as approximate legacy pin | — |
| pin-open-hunting-011 | Mutant American Crocodile | legendary_animal | 451.7, 630.4 | kept as approximate legacy pin | Cocaine Flamingo (1.23) |
| pin-open-hunting-032 | Mutant Pelican | legendary_animal | 429.1, 632 | kept as approximate legacy pin | Hunting Accident (1.72) |
| pin-open-hunting-021 | Mutated American Crocodile | legendary_animal | 409.5, 670.5 | kept as approximate legacy pin | — |
| pin-open-hunting-017 | Mutated American Crocodiles | legendary_animal | 402.4, 632.7 | kept as approximate legacy pin | — |
| pin-open-hunting-020 | Mutated American Herring Gull | legendary_animal | 451.4, 636.9 | kept as approximate legacy pin | Scoop Containers (2.62) |
| pin-open-hunting-053 | Mutated Eastern Brown Pelican | legendary_animal | 454.8, 628.8 | kept as approximate legacy pin | — |
| pin-open-animal-spawn-008 | Mutated Mottled Duck | legendary_animal | 444.1, 624.2 | kept as approximate legacy pin | Under the Bridge (2.13) |
| pin-open-hunting-026 | North American White River Otter | legendary_animal | 333.4, 364.6 | kept as approximate legacy pin | Bud the Alien Hunter (2.15) |
| pin-open-hunting-019 | Northern Albino Raccoon | legendary_animal | 352.9, 390.7 | kept as approximate legacy pin | Tattoo Magazine - Kelly River (0.26) |
| pin-open-hunting-034 | Northern Albino Raccoon | legendary_animal | 443.4, 694.4 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-hunting-059 | Northern Albino Raccoon | legendary_animal | 392.8, 279.1 | kept as approximate legacy pin | Lavinia - Purple (0.30) |
| pin-open-hunting-100 | Northern Albino Raccoon | legendary_animal | 316.2, 533.6 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-hunting-101 | Northern Albino Raccoon | legendary_animal | 343.3, 739 | kept as approximate legacy pin | Weed (table behind the house) (0.33) |
| pin-open-hunting-108 | Northern Albino Raccoon | legendary_animal | 566, 513.2 | kept as approximate legacy pin | Kalvyn - Standard (0.36) |
| pin-open-hunting-052 | Northern Silver Coyote | legendary_animal | 354.1, 562.5 | kept as approximate legacy pin | — |
| pin-open-hunting-001 | Pelican Valley Hunting Spot | legendary_animal | 408.7, 669.7 | kept as approximate legacy pin | — |
| pin-open-hunting-025 | Piebald Whitetail Buck | legendary_animal | 357.4, 390.6 | kept as approximate legacy pin | — |
| pin-open-hunting-036 | Piebald Whitetail Buck | legendary_animal | 281.8, 416 | kept as approximate legacy pin | Unnamed building (2.02) |
| pin-open-hunting-057 | Piebald Whitetail Buck | legendary_animal | 379.6, 313.4 | kept as approximate legacy pin | Landmarks: Grayson Cairns (0.78) |
| pin-open-hunting-024 | Pristine Northern Albino Raccoon | legendary_animal | 418.2, 640.1 | kept as approximate legacy pin | Safe (0.58) |
| pin-open-hunting-089 | Soot-Spotted Cottontail Rabbit | legendary_animal | 302.7, 406.9 | kept as approximate legacy pin | Pier (2.34) |
| pin-open-hunting-095 | Soot-Spotted Cottontail Rabbit | legendary_animal | 346, 552.7 | kept as approximate legacy pin | Unnamed building (3.71) |
| pin-open-hunting-038 | Spotted Wild Boar | legendary_animal | 326.3, 454.8 | kept as approximate legacy pin | — |
| pin-open-hunting-054 | Spotted Wild Boar | legendary_animal | 355.1, 299.2 | kept as approximate legacy pin | Meteorite Fragment (0.65) |
| pin-open-hunting-083 | Spotted Wild Boar | legendary_animal | 423.5, 628.7 | kept as approximate legacy pin | Prosthetic Leg (0.85) |
| pin-open-hunting-084 | Spotted Wild Boar | legendary_animal | 393.8, 474.3 | kept as approximate legacy pin | — |
| pin-open-hunting-088 | Spotted Wild Boar | legendary_animal | 274.9, 406.3 | kept as approximate legacy pin | Wild Hog Point (3.38) |
| pin-open-hunting-093 | Spotted Wild Boar | legendary_animal | 350.1, 308.4 | kept as approximate legacy pin | — |
| pin-open-hunting-066 | Super Red Iguana | legendary_animal | 320.6, 592 | kept as approximate legacy pin | — |
| pin-open-hunting-067 | Super Red Iguana | legendary_animal | 332.3, 586.8 | kept as approximate legacy pin | — |
| pin-open-hunting-071 | Super Red Iguana | legendary_animal | 435.2, 643 | kept as approximate legacy pin | — |
| pin-open-hunting-085 | Super Red Iguana | legendary_animal | 307.6, 560.8 | kept as approximate legacy pin | — |
| pin-open-hunting-097 | Super Red Iguana | legendary_animal | 422.1, 711.1 | kept as approximate legacy pin | The Wonder Whale Picnic Area (0.91) |
| pin-open-hunting-109 | Super Red Iguana | legendary_animal | 454, 680.8 | kept as approximate legacy pin | Magazine 2 (Jason, Hair) (0.70) |
| pin-open-hunting-015 | Tiger in a Cage | legendary_animal | 503.3, 592.6 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-hunting-012 | Unique Bear (tranquilized) | legendary_animal | 420.6, 627.2 | kept as approximate legacy pin | Turkey Creek (2.43) |
| pin-open-hunting-013 | Unique Crocodile | legendary_animal | 389.5, 663.5 | kept as approximate legacy pin | — |
| pin-open-hunting-090 | Unique Crocodile (Bret's request) | legendary_animal | 370.6, 649.7 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (1.01) |
| pin-open-hunting-009 | Unique Rabbit (soot-spotted cottontail) | legendary_animal | 246.8, 362.4 | kept as approximate legacy pin | Crate (1.00) |
| pin-open-hunting-073 | Unique Rabbit (soot-spotted cottontail) | legendary_animal | 369.2, 490.5 | kept as approximate legacy pin | — |
| pin-open-hunting-031 | Unique Swamp Alligator | legendary_animal | 387.8, 466 | kept as approximate legacy pin | Cobia (2.19) |
| pin-open-hunting-070 | Unique Swamp Alligator (Bret's request) | legendary_animal | 395.2, 463.8 | kept as approximate legacy pin | Swamp Meditation (3.65) |
| pin-open-hunting-022 | Unique wild hog | legendary_animal | 276.8, 409.9 | kept as approximate legacy pin | Unnamed building (0.64) |
| pin-open-hunting-110 | White River Otter | legendary_animal | 343.5, 375.2 | kept as approximate legacy pin | — |
| pin-open-hunting-035 | White-tailed Buck | legendary_animal | 276.6, 410.3 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-hunting-037 | Whitetail Doe | legendary_animal | 281.8, 415.8 | kept as approximate legacy pin | Unnamed building (2.12) |
| pin-open-yellow-loot-box-552 | At a house with colourful lights | loot | 487.8, 483 | kept as approximate legacy pin | Geographies of Trash - Tires (0.38) |
| pin-open-yellow-loot-box-669 | Black Lockbox (Crude Island building) | loot | 250.2, 440.5 | kept as approximate legacy pin | Doubloons (0.21) |
| pin-open-yellow-loot-box-055 | Black Loot Box | loot | 574.2, 484.5 | kept as approximate legacy pin | The Shores (0.04) |
| pin-open-yellow-loot-box-094 | Black Loot Box | loot | 504.8, 448.8 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-yellow-loot-box-1097 | Black Loot Box (garage) | loot | 415.5, 382.6 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-yellow-loot-box-1089 | Black Loot Box (storage room) | loot | 499.3, 461.2 | kept as approximate legacy pin | Safe (0.31) |
| pin-open-yellow-loot-box-1094 | Black Loot Box (under the stairs to the roof) | loot | 559.1, 429.5 | kept as approximate legacy pin | Aichi (0.52) |
| pin-open-yellow-loot-box-549 | Black Loot Boxes | loot | 398.1, 489.2 | kept as approximate legacy pin | Xero Deli - Buckskin Swamp (0.08) |
| pin-open-yellow-loot-box-382 | Cash Box (kitchen) | loot | 348.1, 401.7 | kept as approximate legacy pin | Drive-Thru Argument (0.26) |
| pin-open-yellow-loot-box-380 | Cash Box (roof) | loot | 423.7, 623.2 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-703 | Dolphin Mailbox | loot | 434.5, 703.4 | kept as approximate legacy pin | Unnamed building (1.91) |
| pin-open-yellow-loot-box-539 | Dundreary '65 Lockup | loot | 567.1, 498.5 | kept as approximate legacy pin | Endzone (0.89) |
| pin-open-yellow-loot-box-538 | Emerald Springs highway box | loot | 398.8, 416.7 | kept as approximate legacy pin | Stunt jump (3.75) |
| pin-open-yellow-loot-box-1111 | Grey Loot Box (behind the locked gate) | loot | 541.3, 443.8 | kept as approximate legacy pin | Scoop Crate (0.45) |
| pin-open-yellow-loot-box-1109 | Grey Loot Box (office desk) | loot | 378.2, 538.9 | kept as approximate legacy pin | Duke King - Silver (0.37) |
| pin-open-yellow-loot-box-1110 | Grey Loot Box (office) | loot | 492.3, 452.2 | kept as approximate legacy pin | Ratface (La Perle) (0.21) |
| pin-open-yellow-loot-box-530 | Lockbox (1st floor apartment) | loot | 558.3, 475.7 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-yellow-loot-box-381 | Lockbox (batting cages) | loot | 372.9, 390 | kept as approximate legacy pin | Mateo Caballero - Bronze (0.34) |
| pin-open-yellow-loot-box-522 | Lockbox (bedroom) | loot | 411.8, 382.2 | kept as approximate legacy pin | Unnamed building (0.02) |
| pin-open-yellow-loot-box-963 | Lockbox (bedroom) | loot | 370.8, 608.5 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-yellow-loot-box-801 | Lockbox (eviction notice apartment) | loot | 475.8, 518.9 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-yellow-loot-box-336 | Lockbox (front porch) | loot | 394.9, 379.7 | kept as approximate legacy pin | Sapphire - Bronze (0.82) |
| pin-open-yellow-loot-box-665 | Lockbox (hangar shelves) | loot | 327.3, 588.9 | kept as approximate legacy pin | Henry J Edwards Airport (0.26) |
| pin-open-yellow-loot-box-666 | Lockbox (hangar, 2nd floor) | loot | 326.8, 588.3 | kept as approximate legacy pin | Henry J Edwards Airport (1.04) |
| pin-open-yellow-loot-box-667 | Lockbox (One Stop Liquor store room) | loot | 415, 715.4 | kept as approximate legacy pin | One Stop Liquor - Key Lento (0.29) |
| pin-open-yellow-loot-box-415 | Lockbox (pool table) | loot | 280.2, 501.3 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-yellow-loot-box-668 | Lockbox (roof above the ATM) | loot | 479.1, 537.4 | kept as approximate legacy pin | ATMs (0.29) |
| pin-open-yellow-loot-box-303 | Lockbox (trailer bathroom) | loot | 467.5, 291.8 | kept as approximate legacy pin | Dam (2.55) |
| pin-open-yellow-loot-box-626 | Lockbox (workbench in the shed) | loot | 442.9, 323.8 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-yellow-loot-box-533 | Lootbox | loot | 480.9, 532.4 | kept as approximate legacy pin | Unnamed building (0.86) |
| pin-open-yellow-loot-box-596 | Mailbox | loot | 444, 678.2 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-598 | Mailbox | loot | 453.6, 679.9 | kept as approximate legacy pin | Unnamed building (0.65) |
| pin-open-yellow-loot-box-599 | Mailbox | loot | 453.2, 679 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-607 | Mailbox | loot | 476.1, 426.2 | kept as approximate legacy pin | Yellow box (phone box) (0.12) |
| pin-open-yellow-loot-box-621 | Mailbox | loot | 423.8, 715.1 | kept as approximate legacy pin | Unnamed building (0.58) |
| pin-open-yellow-loot-box-829 | Mailbox (camp) | loot | 324.8, 408.1 | kept as approximate legacy pin | Tattoo Magazine - Gellhorn (0.35) |
| pin-open-yellow-loot-box-681 | Mailbox (cash) | loot | 449.4, 687.2 | kept as approximate legacy pin | Basketball hoops (1.02) |
| pin-open-yellow-loot-box-532 | Money | loot | 406.2, 582.2 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-297 | Two buried boxes | loot | 363.6, 354.8 | kept as approximate legacy pin | 2. Circles of Hell Campsite (3.74) |
| pin-open-yellow-loot-box-706 | Walrus Mailbox | loot | 422.8, 707.8 | kept as approximate legacy pin | Unnamed building (0.58) |
| pin-open-yellow-loot-box-540 | Yellow box | loot | 302.5, 515.6 | kept as approximate legacy pin | Florist-Chang Thai & Sushi (0.06) |
| pin-open-yellow-loot-box-542 | Yellow box | loot | 304.7, 520.5 | kept as approximate legacy pin | Leon Correo - Gold (0.67) |
| pin-open-yellow-loot-box-546 | Yellow box | loot | 305.8, 524.4 | kept as approximate legacy pin | Arcade machines (0.88) |
| pin-open-yellow-loot-box-553 | Yellow Box | loot | 557.4, 508.6 | kept as approximate legacy pin | Crowex Submerge Ratface - Steel & Black (0.22) |
| pin-open-yellow-loot-box-551 | Yellow loot box | loot | 429.8, 498.9 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-yellow-loot-box-007 | Yellow Loot Box | loot | 438.8, 697.8 | kept as approximate legacy pin | Carl Kasey - Standard (0.67) |
| pin-open-yellow-loot-box-008 | Yellow Loot Box | loot | 342.7, 709.3 | kept as approximate legacy pin | Unnamed building (0.63) |
| pin-open-yellow-loot-box-009 | Yellow Loot Box | loot | 303.7, 398.7 | kept as approximate legacy pin | Water Tower (0.15) |
| pin-open-yellow-loot-box-010 | Yellow Loot Box | loot | 433.8, 625.9 | kept as approximate legacy pin | Store Hostage Rescue (1.12) |
| pin-open-yellow-loot-box-011 | Yellow Loot Box | loot | 375.6, 471.4 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-012 | Yellow Loot Box | loot | 501.1, 620.3 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-yellow-loot-box-013 | Yellow Loot Box | loot | 274.3, 366.2 | kept as approximate legacy pin | Safe (1.76) |
| pin-open-yellow-loot-box-014 | Yellow Loot Box | loot | 376.9, 451.2 | kept as approximate legacy pin | Shrooms Stash (1.17) |
| pin-open-yellow-loot-box-015 | Yellow Loot Box | loot | 422.7, 709.8 | kept as approximate legacy pin | Shrimp & Save (1.45) |
| pin-open-yellow-loot-box-016 | Yellow Loot Box | loot | 283.5, 416.8 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-001 | Yellow Loot Box | loot | 440.6, 687.2 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-card-los-santos-pounders-012 | Yellow Loot Box | loot | 444.8, 673.8 | kept as approximate legacy pin | "Welcome to The Keys" Sign (0.76) |
| pin-open-yellow-loot-box-017 | Yellow Loot Box | loot | 308.8, 391.9 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-yellow-loot-box-002 | Yellow Loot Box | loot | 312.4, 391.2 | kept as approximate legacy pin | ATMs (0.26) |
| pin-open-yellow-loot-box-018 | Yellow Loot Box | loot | 431.2, 385.9 | kept as approximate legacy pin | Unnamed building (1.93) |
| pin-open-card-americas-next-top-hooker-015 | Yellow Loot Box | loot | 277, 410.6 | kept as approximate legacy pin | Landmarks: Wild Hog Point Radar Base (0.17) |
| pin-open-yellow-loot-box-019 | Yellow Loot Box | loot | 285.4, 405.2 | kept as approximate legacy pin | Julia - Bronze (0.24) |
| pin-open-yellow-loot-box-003 | Yellow Loot Box | loot | 371.9, 728.4 | kept as approximate legacy pin | Unnamed building (0.90) |
| pin-open-yellow-loot-box-004 | Yellow Loot Box | loot | 494.4, 441.3 | kept as approximate legacy pin | Scoop Crate (0.43) |
| pin-open-yellow-loot-box-006 | Yellow Loot Box | loot | 486.2, 624.8 | kept as approximate legacy pin | Yellow box (phone box) (3.15) |
| pin-open-yellow-loot-box-005 | Yellow Loot Box | loot | 426.7, 368.7 | kept as approximate legacy pin | Benjamin Quintana - Standard (1.75) |
| pin-open-yellow-loot-box-020 | Yellow Loot Box | loot | 346.5, 259.2 | kept as approximate legacy pin | Tattoo Magazine - Okchiloha Bay (0.29) |
| pin-open-yellow-loot-box-021 | Yellow Loot Box | loot | 342.8, 255.1 | kept as approximate legacy pin | Cocaine Flamingo (0.62) |
| pin-open-yellow-loot-box-022 | Yellow Loot Box | loot | 454, 602.1 | kept as approximate legacy pin | Leroy Rook - Silver (0.58) |
| pin-open-yellow-loot-box-023 | Yellow Loot Box | loot | 314.3, 416 | kept as approximate legacy pin | The Copperhead (0.43) |
| pin-open-yellow-loot-box-024 | Yellow Loot Box | loot | 491.7, 462.2 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-025 | Yellow Loot Box | loot | 355, 278.9 | kept as approximate legacy pin | Meteorite Fragment (0.92) |
| pin-open-yellow-loot-box-026 | Yellow Loot Box | loot | 483.7, 483.6 | kept as approximate legacy pin | Synthetics Lab - Crosstown 5 (0.19) |
| pin-open-yellow-loot-box-027 | Yellow Loot Box | loot | 491.6, 465.3 | kept as approximate legacy pin | Going Spare (0.45) |
| pin-open-yellow-loot-box-028 | Yellow Loot Box | loot | 491.8, 471.2 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-yellow-loot-box-029 | Yellow Loot Box | loot | 489.6, 470.7 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-yellow-loot-box-030 | Yellow Loot Box | loot | 488.5, 472.6 | kept as approximate legacy pin | Unnamed building (0.46) |
| pin-open-yellow-loot-box-031 | Yellow Loot Box | loot | 491.8, 604 | kept as approximate legacy pin | Scoop Containers (1.96) |
| pin-open-yellow-loot-box-032 | Yellow Loot Box | loot | 485.6, 476.7 | kept as approximate legacy pin | Yellow box (top of the tower) (1.20) |
| pin-open-yellow-loot-box-033 | Yellow Loot Box | loot | 482.2, 476.2 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-yellow-loot-box-034 | Yellow Loot Box | loot | 479.5, 477 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-yellow-loot-box-035 | Yellow Loot Box | loot | 395.2, 607.7 | kept as approximate legacy pin | Pelican River (0.98) |
| pin-open-yellow-loot-box-036 | Yellow Loot Box | loot | 336.2, 419.3 | kept as approximate legacy pin | Stunt jump (1.26) |
| pin-open-yellow-loot-box-037 | Yellow Loot Box | loot | 346.1, 282.6 | kept as approximate legacy pin | Scoop Crate (0.25) |
| pin-open-yellow-loot-box-038 | Yellow Loot Box | loot | 313.2, 402 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-yellow-loot-box-039 | Yellow Loot Box | loot | 379.5, 217.8 | kept as approximate legacy pin | Scoop Crate (0.06) |
| pin-open-yellow-loot-box-040 | Yellow Loot Box | loot | 436, 703.9 | kept as approximate legacy pin | Unnamed building (3.49) |
| pin-open-yellow-loot-box-041 | Yellow Loot Box | loot | 337.9, 367.1 | kept as approximate legacy pin | Yellow box (camp by the river) (2.66) |
| pin-open-yellow-loot-box-042 | Yellow Loot Box | loot | 473.4, 524.8 | kept as approximate legacy pin | Tracy - Standard (0.22) |
| pin-open-yellow-loot-box-043 | Yellow Loot Box | loot | 310.2, 415 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-yellow-loot-box-044 | Yellow Loot Box | loot | 348, 388.4 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-045 | Yellow Loot Box | loot | 447.9, 408.8 | kept as approximate legacy pin | Radio Tower (0.25) |
| pin-open-yellow-loot-box-046 | Yellow Loot Box | loot | 274.5, 404.8 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-047 | Yellow Loot Box | loot | 408.6, 421 | kept as approximate legacy pin | 247 - Emerald Springs (3.60) |
| pin-open-yellow-loot-box-048 | Yellow Loot Box | loot | 562.4, 432.5 | kept as approximate legacy pin | Base jump (0.97) |
| pin-open-yellow-loot-box-049 | Yellow Loot Box | loot | 312, 425.4 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-yellow-loot-box-050 | Yellow Loot Box | loot | 427.4, 704.2 | kept as approximate legacy pin | ATM (Towable) (0.29) |
| pin-open-yellow-loot-box-051 | Yellow Loot Box | loot | 564.6, 437.8 | kept as approximate legacy pin | Maison Estaque (0.94) |
| pin-open-yellow-loot-box-052 | Yellow Loot Box | loot | 260.7, 722.7 | kept as approximate legacy pin | Bird Shrine - Riquezas Keys (1.36) |
| pin-open-yellow-loot-box-053 | Yellow Loot Box | loot | 314.8, 716.8 | kept as approximate legacy pin | Drunken Sea Captain (0.43) |
| pin-open-yellow-loot-box-054 | Yellow Loot Box | loot | 315.6, 724.6 | kept as approximate legacy pin | Radio Tower (0.13) |
| pin-open-yellow-loot-box-056 | Yellow Loot Box | loot | 253.2, 338.2 | kept as approximate legacy pin | Meteorite Fragment (0.18) |
| pin-open-yellow-loot-box-057 | Yellow Loot Box | loot | 265.9, 334.2 | kept as approximate legacy pin | Unnamed building (3.13) |
| pin-open-yellow-loot-box-058 | Yellow Loot Box | loot | 520.8, 337.2 | kept as approximate legacy pin | Shrooms (in the water) (0.76) |
| pin-open-yellow-loot-box-059 | Yellow Loot Box | loot | 311.3, 394.8 | kept as approximate legacy pin | Corrupt Police Shakedown (0.18) |
| pin-open-yellow-loot-box-060 | Yellow Loot Box | loot | 349.4, 502.6 | kept as approximate legacy pin | Prosthetic Leg - Radio Tower (0.19) |
| pin-open-yellow-loot-box-061 | Yellow Loot Box | loot | 467.8, 658.8 | kept as approximate legacy pin | Stunt jump (0.58) |
| pin-open-yellow-loot-box-062 | Yellow Loot Box | loot | 419.6, 715.9 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-yellow-loot-box-063 | Yellow Loot Box | loot | 506, 434.5 | kept as approximate legacy pin | Flash FM (0.94) |
| pin-open-yellow-loot-box-064 | Yellow Loot Box | loot | 506, 436.4 | kept as approximate legacy pin | Flash FM (1.02) |
| pin-open-yellow-loot-box-065 | Yellow Loot Box | loot | 324, 407.5 | kept as approximate legacy pin | Tattoo Magazine - Gellhorn (0.86) |
| pin-open-yellow-loot-box-066 | Yellow Loot Box | loot | 433.4, 690.2 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-067 | Yellow Loot Box | loot | 499.8, 477.7 | kept as approximate legacy pin | Base jump (0.68) |
| pin-open-yellow-loot-box-068 | Yellow Loot Box | loot | 356.2, 437 | kept as approximate legacy pin | Thien Trinh - Silver (0.97) |
| pin-open-yellow-loot-box-069 | Yellow Loot Box | loot | 348.9, 288.5 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-070 | Yellow Loot Box | loot | 420.1, 715.6 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-yellow-loot-box-071 | Yellow Loot Box | loot | 373.5, 638.2 | kept as approximate legacy pin | Anthony Ross - Green (0.17) |
| pin-open-yellow-loot-box-072 | Yellow Loot Box | loot | 337.7, 502.4 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-073 | Yellow Loot Box | loot | 486, 467.6 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-yellow-loot-box-074 | Yellow Loot Box | loot | 506.9, 437.5 | kept as approximate legacy pin | Under the Bridge (1.96) |
| pin-open-yellow-loot-box-075 | Yellow Loot Box | loot | 307, 413.2 | kept as approximate legacy pin | Mason's Seafood Restaurant (0.05) |
| pin-open-yellow-loot-box-076 | Yellow Loot Box | loot | 510.4, 440.1 | kept as approximate legacy pin | Corrupt Police Shakedown (2.00) |
| pin-open-yellow-loot-box-077 | Yellow Loot Box | loot | 508.9, 440.5 | kept as approximate legacy pin | Unnamed building (0.92) |
| pin-open-yellow-loot-box-078 | Yellow Loot Box | loot | 446.8, 689.5 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-yellow-loot-box-079 | Yellow Loot Box | loot | 446.9, 690.1 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-yellow-loot-box-080 | Yellow Loot Box | loot | 371.8, 505.1 | kept as approximate legacy pin | 247 - West Vice-Dale County (0.17) |
| pin-open-yellow-loot-box-081 | Yellow Loot Box | loot | 538.1, 472 | kept as approximate legacy pin | Safe (0.14) |
| pin-open-yellow-loot-box-082 | Yellow Loot Box | loot | 403.9, 628.3 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-083 | Yellow Loot Box | loot | 543.3, 469.7 | kept as approximate legacy pin | Unnamed building (0.40) |
| pin-open-yellow-loot-box-084 | Yellow Loot Box | loot | 504.2, 441.3 | kept as approximate legacy pin | Bus stops (0.31) |
| pin-open-yellow-loot-box-085 | Yellow Loot Box | loot | 505.9, 440.9 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-yellow-loot-box-086 | Yellow Loot Box | loot | 559.8, 448.3 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-yellow-loot-box-087 | Yellow Loot Box | loot | 505.9, 451.1 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-088 | Yellow Loot Box | loot | 354.8, 406.2 | kept as approximate legacy pin | Landmarks: Howe Dairy Farm's Big Udder (0.52) |
| pin-open-yellow-loot-box-089 | Yellow Loot Box | loot | 541.6, 471.8 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-yellow-loot-box-090 | Yellow Loot Box | loot | 396.1, 610.8 | kept as approximate legacy pin | Attempted Carjacking (1.76) |
| pin-open-yellow-loot-box-091 | Yellow Loot Box | loot | 529.7, 468.9 | kept as approximate legacy pin | Unnamed building (0.74) |
| pin-open-yellow-loot-box-092 | Yellow Loot Box | loot | 302.8, 392.7 | kept as approximate legacy pin | Water Tank (0.18) |
| pin-open-yellow-loot-box-093 | Yellow Loot Box | loot | 303.7, 355.4 | kept as approximate legacy pin | Under the Bridge (1.67) |
| pin-open-yellow-loot-box-095 | Yellow Loot Box | loot | 550.2, 439.4 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-yellow-loot-box-096 | Yellow Loot Box | loot | 454.6, 289.7 | kept as approximate legacy pin | Yellow box (start of the pier) (1.89) |
| pin-open-yellow-loot-box-097 | Yellow Loot Box | loot | 500, 443.9 | kept as approximate legacy pin | Effete (0.14) |
| pin-open-yellow-loot-box-098 | Yellow Loot Box | loot | 392.5, 426 | kept as approximate legacy pin | Animal Crackers: Farm Tour (3.43) |
| pin-open-yellow-loot-box-099 | Yellow Loot Box | loot | 410.2, 722.9 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-yellow-loot-box-100 | Yellow Loot Box | loot | 310.1, 409.8 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-101 | Yellow Loot Box | loot | 486.6, 484.9 | kept as approximate legacy pin | Unnamed building (1.02) |
| pin-open-yellow-loot-box-102 | Yellow Loot Box | loot | 457.6, 282.8 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-103 | Yellow Loot Box | loot | 441.2, 272.7 | kept as approximate legacy pin | Kalaga River (0.59) |
| pin-open-yellow-loot-box-104 | Yellow Loot Box | loot | 452.4, 284.8 | kept as approximate legacy pin | Helipad in Lummox County (1.42) |
| pin-open-yellow-loot-box-105 | Yellow Loot Box | loot | 475.5, 472.8 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-yellow-loot-box-106 | Yellow Loot Box | loot | 302.2, 379.2 | kept as approximate legacy pin | Unnamed building (0.91) |
| pin-open-yellow-loot-box-107 | Yellow Loot Box | loot | 310.9, 513.6 | kept as approximate legacy pin | Water Tank (0.26) |
| pin-open-yellow-loot-box-108 | Yellow Loot Box | loot | 297.7, 516 | kept as approximate legacy pin | Capri Regional Medical Center (0.63) |
| pin-open-yellow-loot-box-109 | Yellow Loot Box | loot | 416.5, 290.2 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-yellow-loot-box-110 | Yellow Loot Box | loot | 293.2, 514.4 | kept as approximate legacy pin | Chariot Capri (0.39) |
| pin-open-yellow-loot-box-111 | Yellow Loot Box | loot | 464.7, 393 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-112 | Yellow Loot Box | loot | 351.9, 378.4 | kept as approximate legacy pin | Anthony Herndon - Bronze (0.95) |
| pin-open-yellow-loot-box-113 | Yellow Loot Box | loot | 466.5, 653.7 | kept as approximate legacy pin | Bridge (0.87) |
| pin-open-yellow-loot-box-114 | Yellow Loot Box | loot | 386, 490.3 | kept as approximate legacy pin | Kowaachobee Hotel & Casino (1.00) |
| pin-open-yellow-loot-box-115 | Yellow Loot Box | loot | 374.3, 504.3 | kept as approximate legacy pin | Marbles - West Vice-Dale County (0.24) |
| pin-open-yellow-loot-box-116 | Yellow Loot Box | loot | 450.7, 686.8 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-yellow-loot-box-117 | Yellow Loot Box | loot | 412.8, 617.1 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-yellow-loot-box-118 | Yellow Loot Box | loot | 423.1, 316.6 | kept as approximate legacy pin | Meteorite Fragment (0.87) |
| pin-open-yellow-loot-box-119 | Yellow Loot Box | loot | 453.1, 677.7 | kept as approximate legacy pin | Unnamed building (0.21) |
| pin-open-yellow-loot-box-120 | Yellow Loot Box | loot | 322.8, 267.7 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-121 | Yellow Loot Box | loot | 346.4, 478.5 | kept as approximate legacy pin | Ashes of Glory (0.53) |
| pin-open-yellow-loot-box-122 | Yellow Loot Box | loot | 489.6, 516.4 | kept as approximate legacy pin | Safe (0.42) |
| pin-open-yellow-loot-box-123 | Yellow Loot Box | loot | 440.4, 694.8 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-yellow-loot-box-124 | Yellow Loot Box | loot | 440, 584.8 | kept as approximate legacy pin | Unnamed building (2.74) |
| pin-open-yellow-loot-box-125 | Yellow Loot Box | loot | 361.2, 382.2 | kept as approximate legacy pin | Walker Farm (3.39) |
| pin-open-yellow-loot-box-126 | Yellow Loot Box | loot | 441.9, 575.4 | kept as approximate legacy pin | Unnamed building (2.40) |
| pin-open-yellow-loot-box-127 | Yellow Loot Box | loot | 494.3, 474.9 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-yellow-loot-box-128 | Yellow Loot Box | loot | 577.4, 480.2 | kept as approximate legacy pin | Golden Sands Poolside Bar (0.92) |
| pin-open-yellow-loot-box-129 | Yellow Loot Box | loot | 492.5, 317.3 | kept as approximate legacy pin | Train Station (1.80) |
| pin-open-yellow-loot-box-130 | Yellow Loot Box | loot | 463.4, 538.6 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-yellow-loot-box-131 | Yellow Loot Box | loot | 475.5, 510.1 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-yellow-loot-box-132 | Yellow Loot Box | loot | 409.9, 262.4 | kept as approximate legacy pin | Unnamed building (0.99) |
| pin-open-yellow-loot-box-133 | Yellow Loot Box | loot | 489.2, 307 | kept as approximate legacy pin | Rushwood Logging (0.04) |
| pin-open-yellow-loot-box-134 | Yellow Loot Box | loot | 307.5, 406.8 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-135 | Yellow Loot Box | loot | 387.3, 607.2 | kept as approximate legacy pin | Arcade machines (0.41) |
| pin-open-yellow-loot-box-136 | Yellow Loot Box | loot | 343.8, 740.2 | kept as approximate legacy pin | Weed (table behind the house) (1.43) |
| pin-open-yellow-loot-box-137 | Yellow Loot Box | loot | 498.7, 464.2 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-yellow-loot-box-138 | Yellow Loot Box | loot | 498, 440 | kept as approximate legacy pin | Scoop Containers (1.75) |
| pin-open-yellow-loot-box-139 | Yellow Loot Box | loot | 487.9, 474.5 | kept as approximate legacy pin | Unnamed building (0.78) |
| pin-open-yellow-loot-box-141 | Yellow Loot Box | loot | 280.8, 695.1 | kept as approximate legacy pin | Unnamed building (2.82) |
| pin-open-yellow-loot-box-142 | Yellow Loot Box | loot | 331.2, 718.3 | kept as approximate legacy pin | Meteorite Fragment (1.13) |
| pin-open-yellow-loot-box-143 | Yellow Loot Box | loot | 350.4, 384.1 | kept as approximate legacy pin | Trippin' Picador (0.35) |
| pin-open-yellow-loot-box-144 | Yellow Loot Box | loot | 329.7, 410.9 | kept as approximate legacy pin | Van Stuck in the Mud (1.87) |
| pin-open-yellow-loot-box-145 | Yellow Loot Box | loot | 342.4, 396.6 | kept as approximate legacy pin | Scoop Containers (0.68) |
| pin-open-yellow-loot-box-147 | Yellow Loot Box | loot | 317.9, 373.2 | kept as approximate legacy pin | Schlott Construction (0.41) |
| pin-open-yellow-loot-box-148 | Yellow Loot Box | loot | 487, 525.8 | kept as approximate legacy pin | Heath Tower (0.16) |
| pin-open-yellow-loot-box-149 | Yellow Loot Box | loot | 485.7, 464.6 | kept as approximate legacy pin | Unnamed building (0.39) |
| pin-open-yellow-loot-box-150 | Yellow Loot Box | loot | 500.7, 569.5 | kept as approximate legacy pin | ATMs (0.64) |
| pin-open-yellow-loot-box-151 | Yellow Loot Box | loot | 419.9, 641.1 | kept as approximate legacy pin | J.D. Wild - Standard (1.65) |
| pin-open-yellow-loot-box-152 | Yellow Loot Box | loot | 330.5, 410.4 | kept as approximate legacy pin | Broken-Down Car (2.75) |
| pin-open-yellow-loot-box-153 | Yellow Loot Box | loot | 344.2, 296.1 | kept as approximate legacy pin | Scoop Crate (1.90) |
| pin-open-yellow-loot-box-154 | Yellow Loot Box | loot | 375.9, 335.9 | kept as approximate legacy pin | Gang Execution (0.64) |
| pin-open-yellow-loot-box-155 | Yellow Loot Box | loot | 498.7, 458.1 | kept as approximate legacy pin | Deadzombie (0.21) |
| pin-open-yellow-loot-box-156 | Yellow Loot Box | loot | 392.2, 638.2 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-157 | Yellow Loot Box | loot | 431, 652.9 | kept as approximate legacy pin | Electric chargers (2.51) |
| pin-open-yellow-loot-box-158 | Yellow Loot Box | loot | 392.6, 594.6 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-yellow-loot-box-159 | Yellow Loot Box | loot | 221.1, 446.2 | kept as approximate legacy pin | Meteorite Fragment (2.78) |
| pin-open-yellow-loot-box-160 | Yellow Loot Box | loot | 258.4, 371.3 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-161 | Yellow Loot Box | loot | 253.9, 376 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-162 | Yellow Loot Box | loot | 429.6, 383.8 | kept as approximate legacy pin | Broken-Down Car (1.21) |
| pin-open-yellow-loot-box-163 | Yellow Loot Box | loot | 413.5, 716.5 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-yellow-loot-box-165 | Yellow Loot Box | loot | 349.7, 444.8 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-167 | Yellow Loot Box | loot | 402.2, 437.3 | kept as approximate legacy pin | Yellow box (sun house) (2.40) |
| pin-open-yellow-loot-box-169 | Yellow Loot Box | loot | 421.8, 436.1 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-170 | Yellow Loot Box | loot | 336, 315 | kept as approximate legacy pin | The Cowboy's Prayer Is To Die Young (0.34) |
| pin-open-yellow-loot-box-171 | Yellow Loot Box | loot | 316.1, 379.2 | kept as approximate legacy pin | Qwick-Fix Autocare (0.40) |
| pin-open-yellow-loot-box-172 | Yellow Loot Box | loot | 312.4, 380 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-yellow-loot-box-173 | Yellow Loot Box | loot | 316.8, 369.8 | kept as approximate legacy pin | Tank (0.02) |
| pin-open-yellow-loot-box-174 | Yellow Loot Box | loot | 409.6, 315 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-yellow-loot-box-175 | Yellow Loot Box | loot | 390.2, 458.3 | kept as approximate legacy pin | The Ratster - Purple (3.10) |
| pin-open-yellow-loot-box-176 | Yellow Loot Box | loot | 522, 368.4 | kept as approximate legacy pin | Unnamed building (0.73) |
| pin-open-yellow-loot-box-177 | Yellow Loot Box | loot | 391.2, 345.8 | kept as approximate legacy pin | Hillside Winery (0.11) |
| pin-open-yellow-loot-box-164 | Yellow Loot Box | loot | 342.6, 246.3 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-178 | Yellow Loot Box | loot | 300.2, 391.1 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-yellow-loot-box-180 | Yellow Loot Box | loot | 413.2, 339.6 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-181 | Yellow Loot Box | loot | 413.6, 428.6 | kept as approximate legacy pin | Scoop Crate (3.26) |
| pin-open-yellow-loot-box-183 | Yellow Loot Box | loot | 344, 293.9 | kept as approximate legacy pin | Tusi Taufua - Green (0.17) |
| pin-open-yellow-loot-box-184 | Yellow Loot Box | loot | 349.9, 437.4 | kept as approximate legacy pin | Scoop Crate (0.04) |
| pin-open-yellow-loot-box-185 | Yellow Loot Box | loot | 475.9, 470.7 | kept as approximate legacy pin | Drive-By Shooting (0.24) |
| pin-open-yellow-loot-box-186 | Yellow Loot Box | loot | 410.1, 387.8 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-yellow-loot-box-187 | Yellow Loot Box | loot | 476.2, 464.9 | kept as approximate legacy pin | Aline's Thrift Store (1.12) |
| pin-open-yellow-loot-box-188 | Yellow Loot Box | loot | 320.8, 347.7 | kept as approximate legacy pin | Scoop Crate (0.86) |
| pin-open-yellow-loot-box-189 | Yellow Loot Box | loot | 366.7, 390 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-190 | Yellow Loot Box | loot | 313.7, 388 | kept as approximate legacy pin | Christian Freeman - Silver (0.40) |
| pin-open-yellow-loot-box-191 | Yellow Loot Box | loot | 389.4, 433.4 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-192 | Yellow Loot Box | loot | 546, 454.2 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-yellow-loot-box-193 | Yellow Loot Box | loot | 549.9, 460.6 | kept as approximate legacy pin | Unnamed building (1.45) |
| pin-open-yellow-loot-box-194 | Yellow Loot Box | loot | 484.4, 510.2 | kept as approximate legacy pin | Charles J. Trowell Center (0.40) |
| pin-open-yellow-loot-box-195 | Yellow Loot Box | loot | 469.3, 472.9 | kept as approximate legacy pin | Unnamed building (1.08) |
| pin-open-yellow-loot-box-196 | Yellow Loot Box | loot | 235.3, 416.5 | kept as approximate legacy pin | Meteorite Fragment (0.46) |
| pin-open-yellow-loot-box-197 | Yellow Loot Box | loot | 387, 587.6 | kept as approximate legacy pin | Samuel Buono - Silver (0.19) |
| pin-open-yellow-loot-box-198 | Yellow Loot Box | loot | 509.7, 397.5 | kept as approximate legacy pin | Burning Desire - White (0.27) |
| pin-open-yellow-loot-box-199 | Yellow Loot Box | loot | 372.4, 389.7 | kept as approximate legacy pin | Mateo Caballero - Bronze (0.29) |
| pin-open-yellow-loot-box-200 | Yellow Loot Box | loot | 473.1, 387.3 | kept as approximate legacy pin | Couch Trap (1.17) |
| pin-open-yellow-loot-box-201 | Yellow Loot Box | loot | 314.4, 512.4 | kept as approximate legacy pin | Kalisha - Gold (0.96) |
| pin-open-yellow-loot-box-202 | Yellow Loot Box | loot | 312.8, 422.9 | kept as approximate legacy pin | Bingo Hall (0.21) |
| pin-open-yellow-loot-box-203 | Yellow Loot Box | loot | 415.6, 636.8 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-yellow-loot-box-204 | Yellow Loot Box | loot | 338.3, 294.5 | kept as approximate legacy pin | Ledford Motorcycles (1.23) |
| pin-open-yellow-loot-box-206 | Yellow Loot Box | loot | 272.8, 450.1 | kept as approximate legacy pin | Scoop Containers (1.51) |
| pin-open-yellow-loot-box-207 | Yellow Loot Box | loot | 460.1, 576.8 | kept as approximate legacy pin | Safe (0.07) |
| pin-open-yellow-loot-box-208 | Yellow Loot Box | loot | 303.6, 390.2 | kept as approximate legacy pin | Church (0.63) |
| pin-open-yellow-loot-box-209 | Yellow Loot Box | loot | 404.9, 244.1 | kept as approximate legacy pin | Meteorite Fragment (0.33) |
| pin-open-yellow-loot-box-210 | Yellow Loot Box | loot | 418.7, 405.8 | kept as approximate legacy pin | Unnamed building (1.09) |
| pin-open-yellow-loot-box-211 | Yellow Loot Box | loot | 418.7, 404.4 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-yellow-loot-box-212 | Yellow Loot Box | loot | 496.7, 472.5 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-yellow-loot-box-213 | Yellow Loot Box | loot | 474.3, 518.6 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-yellow-loot-box-214 | Yellow Loot Box | loot | 400.5, 464.3 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-215 | Yellow Loot Box | loot | 431.7, 379.7 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-yellow-loot-box-216 | Yellow Loot Box | loot | 474.1, 477.1 | kept as approximate legacy pin | Fabiola's (0.23) |
| pin-open-yellow-loot-box-217 | Yellow Loot Box | loot | 485.8, 461.8 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-yellow-loot-box-218 | Yellow Loot Box | loot | 354.4, 466.3 | kept as approximate legacy pin | Unnamed building (2.71) |
| pin-open-yellow-loot-box-219 | Yellow Loot Box | loot | 312.3, 380.1 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-yellow-loot-box-220 | Yellow Loot Box | loot | 416.7, 249.8 | kept as approximate legacy pin | Cocaine Flamingo (0.63) |
| pin-open-yellow-loot-box-221 | Yellow Loot Box | loot | 384.8, 280.8 | kept as approximate legacy pin | Landmarks: Lawton Co. Paper Mill (0.27) |
| pin-open-yellow-loot-box-222 | Yellow Loot Box | loot | 442.4, 611.5 | kept as approximate legacy pin | 247 - Hamlet (0.18) |
| pin-open-yellow-loot-box-223 | Yellow Loot Box | loot | 541.6, 454.8 | kept as approximate legacy pin | Marina (3.04) |
| pin-open-yellow-loot-box-224 | Yellow Loot Box | loot | 412, 394.9 | kept as approximate legacy pin | Curiosities: Anti Sugar Residence (0.26) |
| pin-open-yellow-loot-box-225 | Yellow Loot Box | loot | 297.8, 512.3 | kept as approximate legacy pin | Groovy Nautical Sports (0.28) |
| pin-open-yellow-loot-box-226 | Yellow Loot Box | loot | 414.9, 585 | kept as approximate legacy pin | Bridge (2.63) |
| pin-open-yellow-loot-box-227 | Yellow Loot Box | loot | 335.7, 296.4 | kept as approximate legacy pin | Peninsula (1.21) |
| pin-open-yellow-loot-box-228 | Yellow Loot Box | loot | 429.4, 609.6 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-yellow-loot-box-229 | Yellow Loot Box | loot | 472.6, 484.1 | kept as approximate legacy pin | Unnamed building (0.03) |
| pin-open-yellow-loot-box-230 | Yellow Loot Box | loot | 423.5, 624.2 | kept as approximate legacy pin | Vice City Portal: 11. LPL Substation (B) (0.22) |
| pin-open-yellow-loot-box-231 | Yellow Loot Box | loot | 379.2, 307.5 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-yellow-loot-box-232 | Yellow Loot Box | loot | 438.8, 678.8 | kept as approximate legacy pin | Unnamed building (2.47) |
| pin-open-yellow-loot-box-233 | Yellow Loot Box | loot | 445.4, 682.9 | kept as approximate legacy pin | ATMs (0.25) |
| pin-open-yellow-loot-box-234 | Yellow Loot Box | loot | 574.8, 547.8 | kept as approximate legacy pin | Scoop Containers (0.20) |
| pin-open-yellow-loot-box-235 | Yellow Loot Box | loot | 389.7, 607.1 | kept as approximate legacy pin | Basketball hoops (0.23) |
| pin-open-yellow-loot-box-236 | Yellow Loot Box | loot | 441, 682.8 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-yellow-loot-box-237 | Yellow Loot Box | loot | 528.4, 477.6 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-238 | Yellow Loot Box | loot | 568.8, 562.3 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-yellow-loot-box-239 | Yellow Loot Box | loot | 310.4, 408.1 | kept as approximate legacy pin | Burnout Scooters (0.13) |
| pin-open-yellow-loot-box-240 | Yellow Loot Box | loot | 448.9, 487.2 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-yellow-loot-box-241 | Yellow Loot Box | loot | 389.7, 577.9 | kept as approximate legacy pin | Cherry O' Glade - Standard (0.30) |
| pin-open-yellow-loot-box-242 | Yellow Loot Box | loot | 383.3, 423.8 | kept as approximate legacy pin | Black Bear Cafe (0.78) |
| pin-open-yellow-loot-box-243 | Yellow Loot Box | loot | 303.3, 380.5 | kept as approximate legacy pin | Unnamed building (0.84) |
| pin-open-yellow-loot-box-244 | Yellow Loot Box | loot | 380.1, 436.4 | kept as approximate legacy pin | Unnamed building (2.82) |
| pin-open-yellow-loot-box-245 | Yellow Loot Box | loot | 377.6, 441.8 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-yellow-loot-box-246 | Yellow Loot Box | loot | 379.6, 438.6 | kept as approximate legacy pin | Unnamed building (1.42) |
| pin-open-yellow-loot-box-247 | Yellow Loot Box | loot | 476.4, 274.8 | kept as approximate legacy pin | Scoop Containers (0.83) |
| pin-open-yellow-loot-box-248 | Yellow Loot Box | loot | 363.2, 442 | kept as approximate legacy pin | Unnamed building (3.95) |
| pin-open-yellow-loot-box-249 | Yellow Loot Box | loot | 420, 247.9 | kept as approximate legacy pin | Meteorite Fragment (1.93) |
| pin-open-yellow-loot-box-250 | Yellow Loot Box | loot | 504.3, 452.3 | kept as approximate legacy pin | 162°S (0.99) |
| pin-open-yellow-loot-box-251 | Yellow Loot Box | loot | 464.9, 283.1 | kept as approximate legacy pin | Scoop Crate (1.32) |
| pin-open-yellow-loot-box-252 | Yellow Loot Box | loot | 318, 334.1 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-254 | Yellow Loot Box | loot | 434.1, 264 | kept as approximate legacy pin | Safe (0.27) |
| pin-open-yellow-loot-box-255 | Yellow Loot Box | loot | 500, 440.2 | kept as approximate legacy pin | Geographies of Trash - TVs (0.27) |
| pin-open-yellow-loot-box-313 | Yellow Loot Box | loot | 450.5, 576.3 | kept as approximate legacy pin | Bill Norton - Standard (0.13) |
| pin-open-yellow-loot-box-316 | Yellow Loot Box | loot | 435.4, 499.9 | kept as approximate legacy pin | Merlin's Palace Casino (0.15) |
| pin-open-yellow-loot-box-342 | Yellow Loot Box | loot | 414.8, 389.6 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-yellow-loot-box-358 | Yellow Loot Box | loot | 420.7, 718 | kept as approximate legacy pin | Safe (0.39) |
| pin-open-yellow-loot-box-387 | Yellow Loot Box | loot | 364.7, 605.8 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-yellow-loot-box-411 | Yellow Loot Box | loot | 492.6, 460.5 | kept as approximate legacy pin | ATM (Towable) (0.12) |
| pin-open-yellow-loot-box-405 | Yellow Loot Box | loot | 478.3, 547.1 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-yellow-loot-box-404 | Yellow Loot Box | loot | 553.2, 435.1 | kept as approximate legacy pin | Damarion Carter - Silver (0.26) |
| pin-open-yellow-loot-box-434 | Yellow Loot Box | loot | 293.2, 492.2 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-499 | Yellow Loot Box | loot | 516.8, 438.1 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-yellow-loot-box-509 | Yellow Loot Box | loot | 400.6, 485.7 | kept as approximate legacy pin | Safe (0.14) |
| pin-open-yellow-loot-box-567 | Yellow Loot Box | loot | 485.4, 299.4 | kept as approximate legacy pin | Stunt jump (0.59) |
| pin-open-yellow-loot-box-582 | Yellow Loot Box | loot | 556.3, 423.8 | kept as approximate legacy pin | Vice Regal (0.66) |
| pin-open-yellow-loot-box-618 | Yellow Loot Box | loot | 516.3, 568.8 | kept as approximate legacy pin | Scoop Containers (0.69) |
| pin-open-yellow-loot-box-649 | Yellow Loot Box | loot | 356.2, 368.6 | kept as approximate legacy pin | Informal Target Practice (0.65) |
| pin-open-yellow-loot-box-658 | Yellow Loot Box | loot | 489, 477.4 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-670 | Yellow Loot Box | loot | 492, 473 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-yellow-loot-box-674 | Yellow Loot Box | loot | 446.9, 688.3 | kept as approximate legacy pin | Cell Tower (0.17) |
| pin-open-yellow-loot-box-689 | Yellow Loot Box | loot | 280.6, 495.6 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-yellow-loot-box-713 | Yellow Loot Box | loot | 316.4, 714.7 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-yellow-loot-box-917 | Yellow Loot Box | loot | 460.2, 493.6 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-yellow-loot-box-918 | Yellow Loot Box | loot | 453.1, 496.6 | kept as approximate legacy pin | Unnamed building (0.65) |
| pin-open-yellow-loot-box-545 | Yellow Loot Box - Train Yard Office | loot | 446.7, 489.5 | kept as approximate legacy pin | Unnamed building (0.75) |
| pin-open-yellow-loot-box-1023 | Yellow Loot Box (2nd floor, by the white chair) | loot | 487.5, 309.2 | kept as approximate legacy pin | Rushwood Logging (2.75) |
| pin-open-yellow-loot-box-885 | Yellow Loot Box (36th floor) | loot | 507.2, 540.7 | kept as approximate legacy pin | Scoop Containers (0.23) |
| pin-open-yellow-loot-box-457 | Yellow Loot Box (4th floor, by the yellow workbench) | loot | 495.2, 489.8 | kept as approximate legacy pin | Bus Stop (0.69) |
| pin-open-yellow-loot-box-979 | Yellow Loot Box (4th floor) | loot | 506.1, 378.7 | kept as approximate legacy pin | Stunt jump (0.73) |
| pin-open-yellow-loot-box-1037 | Yellow Loot Box (abandoned gas station) | loot | 431.8, 419.9 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-717 | Yellow Loot Box (abandoned train car) | loot | 390, 578 | kept as approximate legacy pin | Cherry O' Glade - Standard (0.62) |
| pin-open-yellow-loot-box-1073 | Yellow Loot Box (advertising sign) | loot | 313.8, 427.3 | kept as approximate legacy pin | Scoop Crate (0.68) |
| pin-open-yellow-loot-box-1142 | Yellow Loot Box (Airport Crates) | loot | 433.2, 514.8 | kept as approximate legacy pin | Autograph Hangar 2 (0.43) |
| pin-open-yellow-loot-box-1062 | Yellow Loot Box (airport office) | loot | 445.2, 548.6 | kept as approximate legacy pin | Unnamed building (1.97) |
| pin-open-yellow-loot-box-1144 | Yellow Loot Box (Airport Phone Box) | loot | 421.7, 510.4 | kept as approximate legacy pin | VCAR (2.21) |
| pin-open-yellow-loot-box-1123 | Yellow Loot Box (airport storage) | loot | 445.1, 545.1 | kept as approximate legacy pin | Unnamed building (1.63) |
| pin-open-yellow-loot-box-732 | Yellow Loot Box (alley rooftop) | loot | 503.1, 455.8 | kept as approximate legacy pin | Clip & Fade (0.34) |
| pin-open-yellow-loot-box-779 | Yellow Loot Box (alley, by the lawnmower) | loot | 515.8, 396.5 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-yellow-loot-box-557 | Yellow Loot Box (alley) | loot | 515, 391.6 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-609 | Yellow Loot Box (alley) | loot | 563.6, 490.8 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-yellow-loot-box-842 | Yellow Loot Box (Ambrosia Fire Station) | loot | 441.3, 391.2 | kept as approximate legacy pin | Ambrosia Fire District Mason Porter Station (0.34) |
| pin-open-yellow-loot-box-796 | Yellow Loot Box (Ammu-Nation roof) | loot | 469.5, 531.3 | kept as approximate legacy pin | Vice City Firearms (0.63) |
| pin-open-yellow-loot-box-614 | Yellow Loot Box (antenna mast, phone box) | loot | 432.2, 584.8 | kept as approximate legacy pin | Base jump (0.05) |
| pin-open-yellow-loot-box-1053 | Yellow Loot Box (apartment courtyard) | loot | 429.8, 697.9 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-yellow-loot-box-386 | Yellow Loot Box (apartment rooftop) | loot | 491.6, 477.3 | kept as approximate legacy pin | Synthetics Lab - Crosstown 2 (0.14) |
| pin-open-yellow-loot-box-1119 | Yellow Loot Box (apartment walkway) | loot | 499, 482.3 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-yellow-loot-box-1141 | Yellow Loot Box (Aqua Stadium Stands) | loot | 529.4, 570 | kept as approximate legacy pin | Diddler - Blue (0.10) |
| pin-open-yellow-loot-box-922 | Yellow Loot Box (armchair by the white gates) | loot | 540.8, 468.2 | kept as approximate legacy pin | Bus stops (0.69) |
| pin-open-yellow-loot-box-1032 | Yellow Loot Box (Aunt Zola's roof) | loot | 482.3, 470.9 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-yellow-loot-box-324 | Yellow Loot Box (automatic door) | loot | 426.8, 375.8 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-yellow-loot-box-343 | Yellow Loot Box (back balcony) | loot | 427.2, 699.3 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-yellow-loot-box-525 | Yellow Loot Box (back deck) | loot | 332.6, 300.9 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-625 | Yellow Loot Box (back of the garage) | loot | 309.3, 415.2 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-yellow-loot-box-627 | Yellow Loot Box (back of the house, by the bar) | loot | 515.8, 356.3 | kept as approximate legacy pin | Orca: A Whole Different Animal (0.99) |
| pin-open-yellow-loot-box-1125 | Yellow Loot Box (backyard picnic table) | loot | 430.4, 492.7 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-yellow-loot-box-886 | Yellow Loot Box (backyard) | loot | 514.5, 404.2 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-yellow-loot-box-1091 | Yellow Loot Box (backyard) | loot | 430.3, 489.3 | kept as approximate legacy pin | Unnamed building (0.97) |
| pin-open-yellow-loot-box-424 | Yellow Loot Box (balcony) | loot | 529.2, 422.3 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-yellow-loot-box-436 | Yellow Loot Box (balcony) | loot | 284.9, 494.9 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-yellow-loot-box-778 | Yellow Loot Box (balcony) | loot | 542.1, 432.8 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-yellow-loot-box-783 | Yellow Loot Box (balcony) | loot | 559, 444.8 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-yellow-loot-box-790 | Yellow Loot Box (bank roof) | loot | 384.2, 287.8 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-yellow-loot-box-774 | Yellow Loot Box (barn loft) | loot | 489.9, 438.5 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-yellow-loot-box-684 | Yellow Loot Box (barn) | loot | 394.9, 291.1 | kept as approximate legacy pin | Basketball hoops (0.13) |
| pin-open-yellow-loot-box-1059 | Yellow Loot Box (barrel by the portable toilet) | loot | 536.5, 528.4 | kept as approximate legacy pin | Unnamed building (1.14) |
| pin-open-yellow-loot-box-361 | Yellow Loot Box (barrel) | loot | 471.1, 295.7 | kept as approximate legacy pin | Curiosities: Intriguing Substance (0.35) |
| pin-open-yellow-loot-box-994 | Yellow Loot Box (beach picnic) | loot | 338, 504.3 | kept as approximate legacy pin | Disastrous Duo - Purple (3.23) |
| pin-open-yellow-loot-box-921 | Yellow Loot Box (beach) | loot | 279, 443.8 | kept as approximate legacy pin | Fornicator - Pink (0.54) |
| pin-open-yellow-loot-box-547 | Yellow loot box (behind fence) | loot | 424, 708.4 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-yellow-loot-box-810 | Yellow Loot Box (behind the blue doors) | loot | 573.4, 481.1 | kept as approximate legacy pin | Knife Flight (0.56) |
| pin-open-yellow-loot-box-999 | Yellow Loot Box (behind the building, by the generators) | loot | 449.8, 619.2 | kept as approximate legacy pin | Safe (2.24) |
| pin-open-yellow-loot-box-780 | Yellow Loot Box (behind the building) | loot | 515.7, 411.3 | kept as approximate legacy pin | Scoop Crate (0.49) |
| pin-open-yellow-loot-box-521 | Yellow Loot Box (behind the church) | loot | 387.8, 247.9 | kept as approximate legacy pin | Wandering Cowboy & Wandering Cowgirl (0.21) |
| pin-open-yellow-loot-box-414 | Yellow Loot Box (behind the house, North Leonard County) | loot | 458.3, 327.7 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-yellow-loot-box-805 | Yellow Loot Box (behind the house) | loot | 476.1, 308.6 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-yellow-loot-box-870 | Yellow Loot Box (behind the house) | loot | 435.6, 308.9 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-yellow-loot-box-814 | Yellow Loot Box (behind the liquor store rooftop bar) | loot | 563.6, 500 | kept as approximate legacy pin | William's Sportswear (0.66) |
| pin-open-yellow-loot-box-1102 | Yellow Loot Box (behind the locked door) | loot | 378.7, 568.2 | kept as approximate legacy pin | Yellow box #569 (0.72) |
| pin-open-yellow-loot-box-861 | Yellow Loot Box (behind the pool) | loot | 550.1, 429.1 | kept as approximate legacy pin | Dravy Mease - Silver (0.36) |
| pin-open-yellow-loot-box-634 | Yellow Loot Box (behind the shutters) | loot | 432.5, 618 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-yellow-loot-box-518 | Yellow Loot Box (below the docks) | loot | 304.2, 405.4 | kept as approximate legacy pin | Pier (0.30) |
| pin-open-yellow-loot-box-1152 | Yellow Loot Box (Below the Rooftop Bar) | loot | 574.2, 484 | kept as approximate legacy pin | Dominion Hotel (0.50) |
| pin-open-yellow-loot-box-304 | Yellow Loot Box (beside the boat) | loot | 448.1, 352.6 | kept as approximate legacy pin | Cocaine Flamingo (0.14) |
| pin-open-yellow-loot-box-1080 | Yellow Loot Box (big boat by the dock) | loot | 348.3, 610.4 | kept as approximate legacy pin | Unnamed building (1.09) |
| pin-open-yellow-loot-box-444 | Yellow Loot Box (billboard) | loot | 439.3, 694 | kept as approximate legacy pin | Missing Wife (0.76) |
| pin-open-yellow-loot-box-659 | Yellow Loot Box (billboard) | loot | 489.3, 465.1 | kept as approximate legacy pin | Unnamed building (0.76) |
| pin-open-yellow-loot-box-987 | Yellow Loot Box (billboard) | loot | 556.3, 447.7 | kept as approximate legacy pin | Unnamed building (0.96) |
| pin-open-yellow-loot-box-1067 | Yellow Loot Box (billboard) | loot | 485.1, 482.9 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-yellow-loot-box-1154 | Yellow Loot Box (Billboard) | loot | 314.9, 418.2 | kept as approximate legacy pin | Pool tables (1.83) |
| pin-open-yellow-loot-box-909 | Yellow Loot Box (blue shipping container) | loot | 347.4, 257.9 | kept as approximate legacy pin | Meteorite Fragment (0.15) |
| pin-open-yellow-loot-box-967 | Yellow Loot Box (boat dock) | loot | 460.9, 377.1 | kept as approximate legacy pin | Louise - Silver (1.96) |
| pin-open-yellow-loot-box-1052 | Yellow Loot Box (Bonita Court Garage roof) | loot | 559.1, 447.7 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-yellow-loot-box-451 | Yellow Loot Box (boxes) | loot | 318.8, 531.8 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-yellow-loot-box-1054 | Yellow Loot Box (Brandy Carmine Hotel roof) | loot | 561.2, 429.6 | kept as approximate legacy pin | Brandy Carmine Hotel Bar (1.37) |
| pin-open-yellow-loot-box-1118 | Yellow Loot Box (bricks by the shore) | loot | 536.9, 491.5 | kept as approximate legacy pin | Yellow box (ladder) (2.53) |
| pin-open-yellow-loot-box-1026 | Yellow Loot Box (bridge control office roof) | loot | 306.7, 356.9 | kept as approximate legacy pin | Train Bridge (1.49) |
| pin-open-yellow-loot-box-1060 | Yellow Loot Box (bridge pillar) | loot | 500.4, 525.3 | kept as approximate legacy pin | Sculptures: Leonida Snow (1.21) |
| pin-open-yellow-loot-box-1151 | Yellow Loot Box (Bridge Support Beam) | loot | 321.4, 363.2 | kept as approximate legacy pin | Under the Bridge (2.34) |
| pin-open-yellow-loot-box-1063 | Yellow Loot Box (Bright Spring Apartments roof) | loot | 503.7, 551.2 | kept as approximate legacy pin | Unnamed building (0.71) |
| pin-open-yellow-loot-box-753 | Yellow Loot Box (broken roof) | loot | 389.9, 576 | kept as approximate legacy pin | Scoop Containers (0.42) |
| pin-open-yellow-loot-box-1139 | Yellow Loot Box (Broken Skylight) | loot | 473.9, 473.3 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-1061 | Yellow Loot Box (building by the pond) | loot | 289.6, 706.2 | kept as approximate legacy pin | Hangar (1.30) |
| pin-open-yellow-loot-box-1100 | Yellow Loot Box (by the AC units) | loot | 460.1, 502.5 | kept as approximate legacy pin | Yellow box (rooftop, take the lift) (0.85) |
| pin-open-yellow-loot-box-1014 | Yellow Loot Box (by the air vent) | loot | 474.7, 478.7 | kept as approximate legacy pin | quokka (0.14) |
| pin-open-yellow-loot-box-587 | Yellow Loot Box (by the barbecue) | loot | 566.6, 560.8 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-yellow-loot-box-514 | Yellow Loot Box (by the BBQ) | loot | 416.5, 380.4 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-yellow-loot-box-1029 | Yellow Loot Box (by the jacuzzi) | loot | 424.1, 705.5 | kept as approximate legacy pin | Unnamed building (0.78) |
| pin-open-yellow-loot-box-1000 | Yellow Loot Box (by the ladder, pool side) | loot | 303.4, 506.2 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-yellow-loot-box-1025 | Yellow Loot Box (by the railing) | loot | 484.5, 311.2 | kept as approximate legacy pin | Georgia - Deep Red (3.24) |
| pin-open-yellow-loot-box-1018 | Yellow Loot Box (by the stairs) | loot | 476.2, 493.2 | kept as approximate legacy pin | Unnamed building (0.44) |
| pin-open-yellow-loot-box-1150 | Yellow Loot Box (By the Tree) | loot | 470.5, 503.3 | kept as approximate legacy pin | Lamont Berry - Standard (0.54) |
| pin-open-yellow-loot-box-1004 | Yellow Loot Box (by the well) | loot | 329.2, 410.1 | kept as approximate legacy pin | Van Stuck in the Mud (2.29) |
| pin-open-yellow-loot-box-205 | Yellow Loot Box (C4) | loot | 267.9, 378.7 | kept as approximate legacy pin | Safe (0.21) |
| pin-open-yellow-loot-box-617 | Yellow Loot Box (cabin porch) | loot | 451.9, 293.3 | kept as approximate legacy pin | Crowex Ambassador Sprunk - Platinum (0.14) |
| pin-open-yellow-loot-box-385 | Yellow Loot Box (cable spool) | loot | 374.8, 628.3 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-yellow-loot-box-953 | Yellow Loot Box (caladium field) | loot | 319.9, 506.5 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-1115 | Yellow Loot Box (campsite) | loot | 358.9, 642.7 | kept as approximate legacy pin | Curiosities: NoFlusher Homestead (3.28) |
| pin-open-yellow-loot-box-762 | Yellow Loot Box (Capri roof) | loot | 295.9, 509.8 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-yellow-loot-box-750 | Yellow Loot Box (Capri rooftop) | loot | 292.8, 502.9 | kept as approximate legacy pin | Nellie's Diner-Mulberry Antiques-Chassé (0.09) |
| pin-open-yellow-loot-box-995 | Yellow Loot Box (car wash phone box) | loot | 455.8, 514.8 | kept as approximate legacy pin | Park N Glow (0.40) |
| pin-open-yellow-loot-box-1071 | Yellow Loot Box (casino roof) | loot | 508.5, 415 | kept as approximate legacy pin | ATMs (1.23) |
| pin-open-yellow-loot-box-959 | Yellow Loot Box (Cazzotto restaurant roof) | loot | 480.5, 547.7 | kept as approximate legacy pin | Unnamed building (1.13) |
| pin-open-yellow-loot-box-373 | Yellow Loot Box (closed store) | loot | 469.2, 498.2 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-yellow-loot-box-950 | Yellow Loot Box (coast guard roof) | loot | 545.1, 508.9 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-yellow-loot-box-1005 | Yellow Loot Box (Coast Guard Station) | loot | 317.3, 725.2 | kept as approximate legacy pin | Unnamed building (0.02) |
| pin-open-yellow-loot-box-946 | Yellow Loot Box (coastal cave) | loot | 508.7, 328.9 | kept as approximate legacy pin | Meteorite Fragment (1.64) |
| pin-open-yellow-loot-box-1042 | Yellow Loot Box (collapsed roof beams) | loot | 475.4, 473.8 | kept as approximate legacy pin | Ratface - Bronze (0.30) |
| pin-open-yellow-loot-box-357 | Yellow Loot Box (community center roof) | loot | 445.5, 678.9 | kept as approximate legacy pin | Donovan Roeder Jr. Community Center (0.61) |
| pin-open-yellow-loot-box-813 | Yellow Loot Box (construction crane) | loot | 563, 500.6 | kept as approximate legacy pin | Sixth & Harper Parking (0.38) |
| pin-open-yellow-loot-box-731 | Yellow Loot Box (construction site office) | loot | 432.9, 610.2 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-yellow-loot-box-1127 | Yellow Loot Box (construction site, cinder blocks) | loot | 470.6, 592.8 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-yellow-loot-box-682 | Yellow Loot Box (construction site) | loot | 519.1, 440.3 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-yellow-loot-box-1006 | Yellow Loot Box (corner building roof) | loot | 499.7, 445.3 | kept as approximate legacy pin | Safe (0.30) |
| pin-open-yellow-loot-box-765 | Yellow Loot Box (corner by the water) | loot | 512.1, 437.9 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-yellow-loot-box-389 | Yellow Loot Box (corner room) | loot | 276.3, 451 | kept as approximate legacy pin | Safe (0.27) |
| pin-open-yellow-loot-box-996 | Yellow Loot Box (courthouse roof, phone box) | loot | 490.6, 487 | kept as approximate legacy pin | J.C. Anglin United States Courthouse (0.70) |
| pin-open-yellow-loot-box-777 | Yellow Loot Box (Courtland Park Stadium) | loot | 501.5, 572.2 | kept as approximate legacy pin | ATMs (0.77) |
| pin-open-yellow-loot-box-611 | Yellow Loot Box (courtyard) | loot | 501.1, 458.4 | kept as approximate legacy pin | NE 15th Street Garage (0.27) |
| pin-open-yellow-loot-box-733 | Yellow Loot Box (crane) | loot | 493.9, 471.5 | kept as approximate legacy pin | Unnamed building (0.48) |
| pin-open-yellow-loot-box-1103 | Yellow Loot Box (crate by the beach) | loot | 293.4, 329.8 | kept as approximate legacy pin | Yellow box (near a campfire) (0.75) |
| pin-open-yellow-loot-box-969 | Yellow Loot Box (crocodile enclosure) | loot | 517.6, 495.3 | kept as approximate legacy pin | Unnamed building (0.42) |
| pin-open-yellow-loot-box-1035 | Yellow Loot Box (Dave's Pit Stop roof) | loot | 463.4, 530.2 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-320 | Yellow Loot Box (deck chair) | loot | 476.6, 518.6 | kept as approximate legacy pin | Clarissa - Bronze (0.18) |
| pin-open-yellow-loot-box-920 | Yellow Loot Box (Deep Roots Memorial Sanctuary roof) | loot | 440.9, 579.5 | kept as approximate legacy pin | Unnamed building (2.31) |
| pin-open-yellow-loot-box-595 | Yellow Loot Box (dock, by the crocodiles) | loot | 517.1, 566.7 | kept as approximate legacy pin | Vice City Oceanarium (0.68) |
| pin-open-yellow-loot-box-973 | Yellow Loot Box (dock) | loot | 366.4, 615.3 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-yellow-loot-box-516 | Yellow Loot Box (Downtown rooftop) | loot | 491.5, 521.4 | kept as approximate legacy pin | Unnamed building (0.73) |
| pin-open-yellow-loot-box-962 | Yellow Loot Box (Draper Island dock) | loot | 289.9, 339.7 | kept as approximate legacy pin | Draper Refinery West (0.27) |
| pin-open-yellow-loot-box-487 | Yellow Loot Box (east side of the house) | loot | 449.1, 291.8 | kept as approximate legacy pin | Safe (0.17) |
| pin-open-yellow-loot-box-1126 | Yellow Loot Box (electrical room, up the ladder) | loot | 429.6, 481 | kept as approximate legacy pin | Vice City Portal: 02. LPL Substation (iF) (2.36) |
| pin-open-yellow-loot-box-1021 | Yellow Loot Box (electrical room) | loot | 475.2, 521.9 | kept as approximate legacy pin | Scoop Crate (2.07) |
| pin-open-yellow-loot-box-1090 | Yellow Loot Box (electrical room) | loot | 409.9, 551.2 | kept as approximate legacy pin | Yellow box (roof) (0.40) |
| pin-open-yellow-loot-box-660 | Yellow Loot Box (electrical substation) | loot | 427.7, 705.6 | kept as approximate legacy pin | Unnamed building (0.77) |
| pin-open-yellow-loot-box-1078 | Yellow Loot Box (Emerald River tower) | loot | 363.8, 446.3 | kept as approximate legacy pin | Unnamed building (2.15) |
| pin-open-yellow-loot-box-655 | Yellow Loot Box (emergency phone box) | loot | 510.8, 448.7 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-yellow-loot-box-947 | Yellow Loot Box (end of the dock, fuel pumps) | loot | 482.5, 589.8 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-1130 | Yellow Loot Box (end of the pier) | loot | 566.5, 453.9 | kept as approximate legacy pin | Hotel Sapphire Poolside Bar (0.86) |
| pin-open-yellow-loot-box-301 | Yellow Loot Box (escalator) | loot | 505.3, 443.5 | kept as approximate legacy pin | ATMs (0.66) |
| pin-open-yellow-loot-box-1008 | Yellow Loot Box (fallen tree) | loot | 509.9, 328 | kept as approximate legacy pin | Meteorite Fragment (0.25) |
| pin-open-yellow-loot-box-1039 | Yellow Loot Box (fire station roof) | loot | 463.2, 508.3 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-1095 | Yellow Loot Box (fishing chair by the river) | loot | 345.2, 358.8 | kept as approximate legacy pin | Stunt jump (3.78) |
| pin-open-yellow-loot-box-1088 | Yellow Loot Box (fishing spot by the river) | loot | 345.3, 506.9 | kept as approximate legacy pin | MonaLi$a - Bronze (3.18) |
| pin-open-yellow-loot-box-1113 | Yellow Loot Box (fishing spot) | loot | 344.2, 507.2 | kept as approximate legacy pin | MonaLi$a - Bronze (3.23) |
| pin-open-yellow-loot-box-1082 | Yellow Loot Box (Flaming Grill roof) | loot | 485.9, 481.4 | kept as approximate legacy pin | The Flamingrill (0.53) |
| pin-open-yellow-loot-box-992 | Yellow Loot Box (Fleeca Stadium ledge) | loot | 461.2, 482.1 | kept as approximate legacy pin | Bus stops (2.30) |
| pin-open-yellow-loot-box-768 | Yellow Loot Box (Free State of Henry Perculay) | loot | 437.1, 326 | kept as approximate legacy pin | The Free State of Henry Perculay (0.54) |
| pin-open-yellow-loot-box-720 | Yellow Loot Box (garage behind Dorado Pawn Shop) | loot | 474.5, 490.6 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-yellow-loot-box-708 | Yellow Loot Box (garage desk) | loot | 571.8, 494.2 | kept as approximate legacy pin | Steven Kendricks - Standard (0.63) |
| pin-open-yellow-loot-box-887 | Yellow Loot Box (garage next to the stunt jump) | loot | 460.9, 551.6 | kept as approximate legacy pin | Stunt jump (0.51) |
| pin-open-yellow-loot-box-562 | Yellow Loot Box (garage next to the workshop) | loot | 480.5, 472.7 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-yellow-loot-box-394 | Yellow Loot Box (garage roof) | loot | 316.4, 371.8 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-yellow-loot-box-847 | Yellow Loot Box (garage roof) | loot | 562.2, 505.7 | kept as approximate legacy pin | ATMs (0.05) |
| pin-open-yellow-loot-box-1106 | Yellow Loot Box (garage shelf) | loot | 482.8, 567.8 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-yellow-loot-box-416 | Yellow Loot Box (garage, North Leonard County) | loot | 458.8, 326.8 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-yellow-loot-box-328 | Yellow Loot Box (garage) | loot | 430.8, 378 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-yellow-loot-box-362 | Yellow Loot Box (garage) | loot | 429.7, 276.4 | kept as approximate legacy pin | Sculptures: Junkyard T-Rex (0.76) |
| pin-open-yellow-loot-box-437 | Yellow Loot Box (garage) | loot | 364.7, 605.8 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-yellow-loot-box-714 | Yellow Loot Box (garage) | loot | 467.5, 427.7 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-yellow-loot-box-1131 | Yellow Loot Box (garage) | loot | 425.2, 702.9 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-yellow-loot-box-1143 | Yellow Loot Box (Gas Station Canopy) | loot | 471.7, 313 | kept as approximate legacy pin | Xero Gas - Millport (0.37) |
| pin-open-yellow-loot-box-9115 | Yellow Loot Box (gas station roof) | loot | 347.6, 400.3 | kept as approximate legacy pin | Alpha Convenience Store - Gellhorn (0.65) |
| pin-open-yellow-loot-box-391 | Yellow Loot Box (gas station roof) | loot | 541.1, 420.7 | kept as approximate legacy pin | Boris - Bronze (0.21) |
| pin-open-yellow-loot-box-478 | Yellow Loot Box (gas station roof) | loot | 468.2, 314.2 | kept as approximate legacy pin | 247 Gas - Millport (0.58) |
| pin-open-yellow-loot-box-771 | Yellow Loot Box (gas station roof) | loot | 428.8, 381.9 | kept as approximate legacy pin | Burning Desire - Blue (0.10) |
| pin-open-yellow-loot-box-915 | Yellow Loot Box (gas station roof) | loot | 478.5, 539.3 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-944 | Yellow Loot Box (gas station store roof) | loot | 467.3, 313.3 | kept as approximate legacy pin | 247 - Millport (0.08) |
| pin-open-yellow-loot-box-450 | Yellow Loot Box (generator room) | loot | 489.5, 516.8 | kept as approximate legacy pin | Safe (0.01) |
| pin-open-yellow-loot-box-960 | Yellow Loot Box (Grand Majestic roof) | loot | 478.9, 551.4 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-876 | Yellow Loot Box (green wall) | loot | 506.7, 446.4 | kept as approximate legacy pin | Bus stops (0.62) |
| pin-open-yellow-loot-box-510 | Yellow Loot Box (gun shop roof) | loot | 449, 423.7 | kept as approximate legacy pin | Tactical Outlet Guns (0.19) |
| pin-open-yellow-loot-box-409 | Yellow Loot Box (gun store roof) | loot | 488.3, 491.5 | kept as approximate legacy pin | Unnamed building (0.03) |
| pin-open-yellow-loot-box-456 | Yellow Loot Box (gun store) | loot | 444.7, 685.3 | kept as approximate legacy pin | Ammunation Chuckstackle (0.51) |
| pin-open-yellow-loot-box-957 | Yellow Loot Box (guns supply) | loot | 408.8, 379.3 | kept as approximate legacy pin | Biff's Gun Supply (0.17) |
| pin-open-yellow-loot-box-1057 | Yellow Loot Box (gym roof) | loot | 427.6, 618.9 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-yellow-loot-box-942 | Yellow Loot Box (hallway) | loot | 504.8, 499 | kept as approximate legacy pin | Basketball hoops (0.26) |
| pin-open-yellow-loot-box-1013 | Yellow Loot Box (hanging from a rope) | loot | 508.3, 347.4 | kept as approximate legacy pin | Todd Lang - Purple (0.32) |
| pin-open-yellow-loot-box-951 | Yellow Loot Box (helipad) | loot | 507.5, 540.2 | kept as approximate legacy pin | Scoop Crate (0.14) |
| pin-open-yellow-loot-box-652 | Yellow Loot Box (high up in the garage) | loot | 467.8, 552.4 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-yellow-loot-box-1019 | Yellow Loot Box (highest roof platform) | loot | 565.8, 475.7 | kept as approximate legacy pin | Escalera Rent-a-Car (0.12) |
| pin-open-yellow-loot-box-868 | Yellow Loot Box (highest roof, satellite dish) | loot | 508, 445.8 | kept as approximate legacy pin | Bus stops (0.40) |
| pin-open-yellow-loot-box-1081 | Yellow Loot Box (highest roof) | loot | 523.7, 476.7 | kept as approximate legacy pin | Unnamed building (0.71) |
| pin-open-yellow-loot-box-1066 | Yellow Loot Box (highway billboard) | loot | 402.2, 330.3 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-1084 | Yellow Loot Box (hospital, by the AC units) | loot | 496.3, 488.2 | kept as approximate legacy pin | Electric chargers (1.10) |
| pin-open-yellow-loot-box-991 | Yellow Loot Box (hotel office) | loot | 496.8, 464.2 | kept as approximate legacy pin | Safe (0.26) |
| pin-open-yellow-loot-box-452 | Yellow Loot Box (house roof) | loot | 283.8, 497.4 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-yellow-loot-box-894 | Yellow Loot Box (house roof) | loot | 458.3, 571.2 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-837 | Yellow Loot Box (house with a motorcycle and ladder) | loot | 405.4, 382.1 | kept as approximate legacy pin | Cocaine Flamingo (0.24) |
| pin-open-yellow-loot-box-881 | Yellow Loot Box (house, side entrance) | loot | 359, 618.2 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-yellow-loot-box-972 | Yellow Loot Box (in front of the house) | loot | 413.5, 384.2 | kept as approximate legacy pin | Unnamed building (0.32) |
| pin-open-yellow-loot-box-1099 | Yellow Loot Box (in front of the restrooms) | loot | 428.2, 380.8 | kept as approximate legacy pin | Xero Gas Station (0.14) |
| pin-open-yellow-loot-box-862 | Yellow Loot Box (industrial building roof) | loot | 363.1, 556.3 | kept as approximate legacy pin | Clarissa - Gold (0.04) |
| pin-open-yellow-loot-box-568 | Yellow Loot Box (inside a SCOOP container) | loot | 459, 587.2 | kept as approximate legacy pin | Scoop Containers (0.12) |
| pin-open-yellow-loot-box-928 | Yellow Loot Box (inside the garage doors) | loot | 472.1, 530 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-yellow-loot-box-482 | Yellow Loot Box (inside the shop) | loot | 469.5, 528.3 | kept as approximate legacy pin | Unnamed building (0.44) |
| pin-open-yellow-loot-box-638 | Yellow Loot Box (inside, on the electrical box) | loot | 472.7, 279.2 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-637 | Yellow Loot Box (inside, table with weed) | loot | 473.1, 279.2 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-990 | Yellow Loot Box (intake vent) | loot | 487.7, 484.1 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-yellow-loot-box-755 | Yellow Loot Box (Jackson's Tire Co. roof) | loot | 424.4, 371.7 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-826 | Yellow Loot Box (junk pile by the lake) | loot | 504.6, 428.8 | kept as approximate legacy pin | Lake (0.38) |
| pin-open-yellow-loot-box-656 | Yellow Loot Box (Kelly County airstrip) | loot | 375.7, 338.2 | kept as approximate legacy pin | Smuggling Plane Crash (0.55) |
| pin-open-yellow-loot-box-332 | Yellow Loot Box (Kitty Litter garage) | loot | 335.7, 300.5 | kept as approximate legacy pin | Police Raid (0.26) |
| pin-open-yellow-loot-box-711 | Yellow Loot Box (L.S. Skinner Propane) | loot | 441.8, 690 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-955 | Yellow Loot Box (La Perle workshop) | loot | 484.3, 459.7 | kept as approximate legacy pin | Junior's Storage & Shipping (0.29) |
| pin-open-yellow-loot-box-1086 | Yellow Loot Box (laundry room) | loot | 480.1, 504.2 | kept as approximate legacy pin | Unnamed building (0.79) |
| pin-open-yellow-loot-box-913 | Yellow Loot Box (Ledford Motorcycle Workshop) | loot | 339.2, 294.8 | kept as approximate legacy pin | Ledford Motorcycles (0.30) |
| pin-open-yellow-loot-box-1074 | Yellow Loot Box (ledge by the double doors) | loot | 485.7, 533.9 | kept as approximate legacy pin | Hamlet Renaissance (1.26) |
| pin-open-yellow-loot-box-421 | Yellow Loot Box (Lisandra's Clothing roof) | loot | 430.3, 617.2 | kept as approximate legacy pin | Unnamed building (0.43) |
| pin-open-yellow-loot-box-498 | Yellow Loot Box (little house, on the table) | loot | 443.1, 297.5 | kept as approximate legacy pin | Unnamed building (0.68) |
| pin-open-yellow-loot-box-657 | Yellow Loot Box (loading bays) | loot | 462.6, 502.8 | kept as approximate legacy pin | Scoop Crate (0.13) |
| pin-open-yellow-loot-box-725 | Yellow Loot Box (lockbox on the bed) | loot | 467.6, 572.9 | kept as approximate legacy pin | Two Pricks In The Bush (0.23) |
| pin-open-yellow-loot-box-677 | Yellow Loot Box (Lombank roof) | loot | 500.9, 461.6 | kept as approximate legacy pin | Lombank - Bayside (0.12) |
| pin-open-yellow-loot-box-1065 | Yellow Loot Box (Lot6 billboard) | loot | 497.3, 454.5 | kept as approximate legacy pin | Bus stops (0.35) |
| pin-open-yellow-loot-box-743 | Yellow Loot Box (Lot6 roof) | loot | 497.7, 455.4 | kept as approximate legacy pin | Magazine 14 (Lucia) (0.12) |
| pin-open-yellow-loot-box-1148 | Yellow Loot Box (Lower Rooftop) | loot | 490.1, 516.5 | kept as approximate legacy pin | Unnamed building (0.64) |
| pin-open-yellow-loot-box-1038 | Yellow Loot Box (LPL substation) | loot | 430, 481.7 | kept as approximate legacy pin | Vice City Portal: 02. LPL Substation (iF) (2.69) |
| pin-open-yellow-loot-box-924 | Yellow Loot Box (LPL Substation) | loot | 394.4, 565.1 | kept as approximate legacy pin | Vice City Portal: 12. LPL Substation (Y) (0.18) |
| pin-open-yellow-loot-box-874 | Yellow Loot Box (MacAlister Gold Mine) | loot | 403, 274.6 | kept as approximate legacy pin | Informal Target Practice (0.50) |
| pin-open-yellow-loot-box-729 | Yellow Loot Box (mailbox) | loot | 312.4, 376.2 | kept as approximate legacy pin | Unnamed building (0.59) |
| pin-open-yellow-loot-box-370 | Yellow Loot Box (maintenance room) | loot | 483.8, 502.8 | kept as approximate legacy pin | Helipad in Downtown #2 (0.05) |
| pin-open-yellow-loot-box-896 | Yellow Loot Box (mall roof) | loot | 458.2, 588.2 | kept as approximate legacy pin | Arcade machines (0.46) |
| pin-open-yellow-loot-box-472 | Yellow Loot Box (mansion construction site) | loot | 475.5, 589 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-yellow-loot-box-497 | Yellow Loot Box (Marina warehouse safe room) | loot | 369.2, 612.7 | kept as approximate legacy pin | Scoop Crate (0.41) |
| pin-open-yellow-loot-box-936 | Yellow Loot Box (metal and planks) | loot | 405, 284.1 | kept as approximate legacy pin | Meteorite Fragment (2.01) |
| pin-open-yellow-loot-box-468 | Yellow Loot Box (metro bridge) | loot | 484.6, 480.8 | kept as approximate legacy pin | Rideout Customs (0.78) |
| pin-open-yellow-loot-box-982 | Yellow Loot Box (mill, mid-stage) | loot | 489.5, 308 | kept as approximate legacy pin | Rushwood Logging (1.06) |
| pin-open-yellow-loot-box-937 | Yellow Loot Box (model boat) | loot | 499.7, 441.4 | kept as approximate legacy pin | Unnamed building (0.43) |
| pin-open-yellow-loot-box-1156 | Yellow Loot Box (Motel Second Floor) | loot | 569.2, 508.2 | kept as approximate legacy pin | Unnamed building (0.56) |
| pin-open-yellow-loot-box-608 | Yellow Loot Box (motel, second floor) | loot | 564.5, 491 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-yellow-loot-box-1146 | Yellow Loot Box (Next to the Automatic Door) | loot | 427, 375.6 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-yellow-loot-box-1147 | Yellow Loot Box (Next to the Back Steps) | loot | 441.1, 679.1 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-yellow-loot-box-586 | Yellow Loot Box (next to the helipad) | loot | 479.3, 481.9 | kept as approximate legacy pin | Rockridge Hospital Helipad (0.54) |
| pin-open-yellow-loot-box-782 | Yellow Loot Box (next to the parking spaces) | loot | 491.4, 502.1 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-yellow-loot-box-958 | Yellow Loot Box (North Kelly County) | loot | 400.7, 330.8 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-1077 | Yellow Loot Box (north side) | loot | 489.3, 479.3 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-yellow-loot-box-883 | Yellow Loot Box (Nude Party house) | loot | 300.7, 486 | kept as approximate legacy pin | Fort Acid (0.09) |
| pin-open-yellow-loot-box-978 | Yellow Loot Box (NW 4th Ave roof) | loot | 474.8, 502.3 | kept as approximate legacy pin | Unnamed building (0.48) |
| pin-open-yellow-loot-box-1046 | Yellow Loot Box (Ocean Beach Park) | loot | 568, 525.3 | kept as approximate legacy pin | Unnamed building (1.24) |
| pin-open-yellow-loot-box-1072 | Yellow Loot Box (Ocean Beach parking garage roof) | loot | 569, 490.4 | kept as approximate legacy pin | Electric chargers (0.31) |
| pin-open-yellow-loot-box-866 | Yellow Loot Box (office shelf) | loot | 378.3, 523.1 | kept as approximate legacy pin | Manniken Stills - Standard (0.21) |
| pin-open-yellow-loot-box-983 | Yellow Loot Box (office) | loot | 497.1, 517.3 | kept as approximate legacy pin | Helipad in Downtown #4 (0.20) |
| pin-open-yellow-loot-box-314 | Yellow Loot Box (oil drum) | loot | 457, 495.8 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-yellow-loot-box-475 | Yellow Loot Box (on a dresser) | loot | 475, 289 | kept as approximate legacy pin | Jakob Markic - Yellow (0.13) |
| pin-open-yellow-loot-box-479 | Yellow Loot Box (on a pallet) | loot | 387.2, 355.8 | kept as approximate legacy pin | Right Wing's Truck - Red (0.59) |
| pin-open-yellow-loot-box-789 | Yellow Loot Box (on an AC unit) | loot | 517.2, 401.2 | kept as approximate legacy pin | Unnamed building (0.40) |
| pin-open-yellow-loot-box-1128 | Yellow Loot Box (on cinder blocks) | loot | 506.2, 539.8 | kept as approximate legacy pin | Pegassi Residences West Tower (1.05) |
| pin-open-yellow-loot-box-964 | Yellow Loot Box (on the BBQ) | loot | 488.3, 320.3 | kept as approximate legacy pin | Rider Butler - Silver (2.02) |
| pin-open-yellow-loot-box-1133 | Yellow Loot Box (on the cable spool) | loot | 400.5, 544 | kept as approximate legacy pin | Scoop Crate (1.19) |
| pin-open-yellow-loot-box-869 | Yellow Loot Box (on the ceiling) | loot | 448, 393.2 | kept as approximate legacy pin | Delord Nathan Alford - Standard (0.21) |
| pin-open-yellow-loot-box-664 | Yellow Loot Box (on the grill) | loot | 440.6, 407.4 | kept as approximate legacy pin | Cocaine Flamingo (0.26) |
| pin-open-yellow-loot-box-888 | Yellow Loot Box (on the ground) | loot | 416.5, 249.9 | kept as approximate legacy pin | Cocaine Flamingo (0.51) |
| pin-open-yellow-loot-box-1145 | Yellow Loot Box (On the Scaffolding) | loot | 485.4, 514.8 | kept as approximate legacy pin | Otis Adams - Silver (0.79) |
| pin-open-yellow-loot-box-473 | Yellow Loot Box (on the tanks) | loot | 312.9, 405.4 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-851 | Yellow Loot Box (on the washer, behind the blue house) | loot | 427.8, 613 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-1055 | Yellow Loot Box (on top of the AC unit) | loot | 427.6, 698.1 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-yellow-loot-box-1096 | Yellow Loot Box (on top of the building) | loot | 496.8, 499 | kept as approximate legacy pin | Unnamed building (0.67) |
| pin-open-yellow-loot-box-752 | Yellow Loot Box (open container behind the shop) | loot | 401.4, 575.4 | kept as approximate legacy pin | Scoop Crate (0.24) |
| pin-open-yellow-loot-box-746 | Yellow Loot Box (open container) | loot | 426, 492.4 | kept as approximate legacy pin | Cocaine Flamingo (0.77) |
| pin-open-yellow-loot-box-893 | Yellow Loot Box (parking garage roof, NW corner) | loot | 507.2, 439.6 | kept as approximate legacy pin | ATM (Towable) (0.39) |
| pin-open-yellow-loot-box-643 | Yellow Loot Box (parking garage roof, phone box) | loot | 572.3, 508 | kept as approximate legacy pin | No Flusher Tags: No Flusher Tag - Ocean Beach 9 (0.69) |
| pin-open-yellow-loot-box-458 | Yellow Loot Box (parking garage roof) | loot | 558.3, 492.1 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-1134 | Yellow Loot Box (patio coffee table) | loot | 519.2, 432.1 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-yellow-loot-box-601 | Yellow Loot Box (pawn shop strip roof) | loot | 456, 580.8 | kept as approximate legacy pin | ATM (Towable) (0.63) |
| pin-open-yellow-loot-box-576 | Yellow Loot Box (Payday Loans roof) | loot | 442.5, 614.5 | kept as approximate legacy pin | Fleeca (0.19) |
| pin-open-yellow-loot-box-494 | Yellow Loot Box (phone booth on the tower) | loot | 461, 563.4 | kept as approximate legacy pin | Cell Tower (0.42) |
| pin-open-yellow-loot-box-503 | Yellow Loot Box (phone box above the stairs) | loot | 499.3, 453.2 | kept as approximate legacy pin | Avis (0.38) |
| pin-open-yellow-loot-box-929 | Yellow Loot Box (phone box behind a fence) | loot | 516.1, 561.2 | kept as approximate legacy pin | Vice City Oceanarium (1.54) |
| pin-open-yellow-loot-box-1056 | Yellow Loot Box (phone box by the helipad) | loot | 488.5, 543.3 | kept as approximate legacy pin | Vice Tower (0.33) |
| pin-open-yellow-loot-box-871 | Yellow Loot Box (phone box by the ladder) | loot | 471.1, 539.6 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-yellow-loot-box-912 | Yellow Loot Box (phone box by the roof ladder) | loot | 557.4, 454.9 | kept as approximate legacy pin | Mario Rugama - Deep Red (0.56) |
| pin-open-yellow-loot-box-984 | Yellow Loot Box (phone box on the Blue Hamlet roof) | loot | 564.3, 476.3 | kept as approximate legacy pin | Safe (0.32) |
| pin-open-yellow-loot-box-904 | Yellow Loot Box (phone box on the wall) | loot | 554.4, 494.7 | kept as approximate legacy pin | Scoop Crate (0.23) |
| pin-open-yellow-loot-box-1098 | Yellow Loot Box (phone box, back of the building) | loot | 272.8, 366 | kept as approximate legacy pin | Moses Vehicle: '85 Karin Futo (0.42) |
| pin-open-yellow-loot-box-388 | Yellow Loot Box (phone box, back) | loot | 468.6, 487 | kept as approximate legacy pin | Bump & Grind Coffee (0.22) |
| pin-open-yellow-loot-box-477 | Yellow Loot Box (phone box, gas station) | loot | 398.8, 489.3 | kept as approximate legacy pin | Safe (0.05) |
| pin-open-yellow-loot-box-1117 | Yellow Loot Box (phone box, north side of the building) | loot | 363.2, 556 | kept as approximate legacy pin | Clarissa - Gold (0.34) |
| pin-open-yellow-loot-box-676 | Yellow Loot Box (phone box, roof) | loot | 501.2, 440.9 | kept as approximate legacy pin | Ferruccio Tucci (0.26) |
| pin-open-yellow-loot-box-980 | Yellow Loot Box (phone box, roof) | loot | 427.6, 481.8 | kept as approximate legacy pin | Vice City Portal: 02. LPL Substation (iF) (0.35) |
| pin-open-yellow-loot-box-1108 | Yellow Loot Box (phone box, roof) | loot | 449.6, 497.5 | kept as approximate legacy pin | Scoop Crate (0.75) |
| pin-open-yellow-loot-box-1132 | Yellow Loot Box (phone box, rooftop) | loot | 570.2, 444.9 | kept as approximate legacy pin | Zaffre Poolside Bar (1.46) |
| pin-open-yellow-loot-box-824 | Yellow Loot Box (phone box, top of the ladder) | loot | 551.6, 427.5 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-yellow-loot-box-417 | Yellow Loot Box (phone box, upstairs) | loot | 515.5, 562.3 | kept as approximate legacy pin | Vice City Oceanarium (0.34) |
| pin-open-yellow-loot-box-299 | Yellow Loot Box (phone box) | loot | 306.9, 397.1 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-318 | Yellow Loot Box (phone box) | loot | 337.5, 606.3 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-yellow-loot-box-400 | Yellow Loot Box (phone box) | loot | 472.6, 534.9 | kept as approximate legacy pin | Betsy's Laundry Service (0.44) |
| pin-open-yellow-loot-box-422 | Yellow Loot Box (phone box) | loot | 377.2, 725.7 | kept as approximate legacy pin | Unnamed building (0.02) |
| pin-open-yellow-loot-box-433 | Yellow Loot Box (phone box) | loot | 564.4, 457.9 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-yellow-loot-box-536 | Yellow Loot Box (phone box) | loot | 417.8, 596.5 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-yellow-loot-box-785 | Yellow Loot Box (phone box) | loot | 477.1, 475 | kept as approximate legacy pin | Vice City 99c Store (0.27) |
| pin-open-yellow-loot-box-1009 | Yellow Loot Box (phone box) | loot | 304.2, 516 | kept as approximate legacy pin | Old Liberty Pizzeria (0.31) |
| pin-open-yellow-loot-box-1135 | Yellow Loot Box (phone box) | loot | 432.2, 634.4 | kept as approximate legacy pin | Scoop Crate (0.96) |
| pin-open-yellow-loot-box-399 | Yellow Loot Box (pier rocks) | loot | 526.6, 350.1 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-yellow-loot-box-693 | Yellow Loot Box (pier) | loot | 561.6, 550.3 | kept as approximate legacy pin | Unnamed building (0.70) |
| pin-open-yellow-loot-box-971 | Yellow Loot Box (pier) | loot | 516.2, 359.4 | kept as approximate legacy pin | Chibuike Bello - Gold (1.65) |
| pin-open-yellow-loot-box-395 | Yellow Loot Box (ping pong table) | loot | 299.7, 485.4 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-yellow-loot-box-628 | Yellow Loot Box (pond) | loot | 390.7, 365.4 | kept as approximate legacy pin | Stunt jump (0.68) |
| pin-open-yellow-loot-box-795 | Yellow Loot Box (pool area table) | loot | 537.9, 400.4 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-yellow-loot-box-495 | Yellow Loot Box (pool floor) | loot | 498.2, 475.7 | kept as approximate legacy pin | ATMs (0.38) |
| pin-open-yellow-loot-box-744 | Yellow Loot Box (pool roof, by the vent) | loot | 570.2, 506.5 | kept as approximate legacy pin | The Buckingham (0.17) |
| pin-open-yellow-loot-box-892 | Yellow Loot Box (porta-potty, top floor) | loot | 563.1, 514.8 | kept as approximate legacy pin | Unnamed building (0.50) |
| pin-open-yellow-loot-box-366 | Yellow Loot Box (power control building) | loot | 309.2, 426.5 | kept as approximate legacy pin | Vice City Portal: 10. LPL Substation (Me) (0.37) |
| pin-open-yellow-loot-box-1137 | Yellow Loot Box (Prison Building Roof) | loot | 347.2, 456.8 | kept as approximate legacy pin | Basketball hoops (2.92) |
| pin-open-yellow-loot-box-985 | Yellow Loot Box (prison roof) | loot | 423.9, 602 | kept as approximate legacy pin | Prison Building (0.10) |
| pin-open-yellow-loot-box-481 | Yellow Loot Box (prison watch tower) | loot | 428.7, 603.1 | kept as approximate legacy pin | Prison Tower (4) (0.15) |
| pin-open-yellow-loot-box-850 | Yellow Loot Box (Property Recovery Center) | loot | 276.1, 448.7 | kept as approximate legacy pin | Safe (2.13) |
| pin-open-yellow-loot-box-1041 | Yellow Loot Box (pump hut) | loot | 480.2, 410.8 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-1138 | Yellow Loot Box (Quarry Phone Box) | loot | 389.5, 569.2 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-741 | Yellow Loot Box (quarry tower, halfway up) | loot | 394.9, 541.6 | kept as approximate legacy pin | Goliath (0.81) |
| pin-open-yellow-loot-box-740 | Yellow Loot Box (quarry tower, near the top) | loot | 394.5, 541.7 | kept as approximate legacy pin | Goliath (1.02) |
| pin-open-yellow-loot-box-739 | Yellow Loot Box (quarry tower, upper level) | loot | 394.8, 541.4 | kept as approximate legacy pin | Goliath (1.04) |
| pin-open-yellow-loot-box-360 | Yellow Loot Box (radio tower) | loot | 472.5, 390.1 | kept as approximate legacy pin | Broadcast Tower (0.11) |
| pin-open-yellow-loot-box-680 | Yellow Loot Box (radio tower) | loot | 449.2, 686.8 | kept as approximate legacy pin | Basketball hoops (1.14) |
| pin-open-yellow-loot-box-945 | Yellow Loot Box (railway bridge support) | loot | 295.8, 479.8 | kept as approximate legacy pin | Unnamed building (3.47) |
| pin-open-yellow-loot-box-1036 | Yellow Loot Box (railway office barrels) | loot | 446.8, 487.2 | kept as approximate legacy pin | Unnamed building (1.75) |
| pin-open-yellow-loot-box-1149 | Yellow Loot Box (Railway Platform) | loot | 471, 305.1 | kept as approximate legacy pin | Yellow box (gravestone) (2.83) |
| pin-open-yellow-loot-box-859 | Yellow Loot Box (rear bedroom) | loot | 472.6, 511.4 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-1158 | Yellow Loot Box (Red Bins) | loot | 244.6, 435.9 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-891 | Yellow Loot Box (red farmhouse 2) | loot | 436.2, 332.1 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-yellow-loot-box-767 | Yellow Loot Box (red farmhouse) | loot | 433.7, 328.7 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-yellow-loot-box-766 | Yellow Loot Box (red tool cart) | loot | 315.2, 503.2 | kept as approximate legacy pin | Fontana Motorsports (0.72) |
| pin-open-yellow-loot-box-817 | Yellow Loot Box (restaurant, second floor) | loot | 535.6, 575.1 | kept as approximate legacy pin | Unnamed building (0.54) |
| pin-open-yellow-loot-box-402 | Yellow Loot Box (Restaurante Pulpo Rojo roof) | loot | 473, 506 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-yellow-loot-box-926 | Yellow Loot Box (Rico Huxley roof) | loot | 494.4, 529.8 | kept as approximate legacy pin | Rico Huxley Hotels (0.16) |
| pin-open-yellow-loot-box-935 | Yellow Loot Box (Riverside Garage, outside) | loot | 312, 374.7 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-yellow-loot-box-1030 | Yellow Loot Box (Rockridge communication tower) | loot | 480.7, 474.3 | kept as approximate legacy pin | Yellow box (workshop) (0.72) |
| pin-open-yellow-loot-box-1129 | Yellow Loot Box (rocks) | loot | 504.3, 478.6 | kept as approximate legacy pin | Déjà Brew Coffee (1.43) |
| pin-open-yellow-loot-box-1011 | Yellow Loot Box (roof above the Welcome sign) | loot | 507, 414.8 | kept as approximate legacy pin | Vice City Casino (0.41) |
| pin-open-yellow-loot-box-998 | Yellow Loot Box (roof by the big dome) | loot | 487.4, 499.3 | kept as approximate legacy pin | Yellow box (roof, left side) (0.58) |
| pin-open-yellow-loot-box-1140 | Yellow Loot Box (Roof by the Dock) | loot | 348.9, 609.6 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-yellow-loot-box-1050 | Yellow Loot Box (roof by the police station) | loot | 485.7, 484.9 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-yellow-loot-box-941 | Yellow Loot Box (roof corner) | loot | 416.8, 434.9 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-321 | Yellow Loot Box (roof door) | loot | 502.4, 486.1 | kept as approximate legacy pin | The Sumerian (0.56) |
| pin-open-yellow-loot-box-397 | Yellow Loot Box (roof enclosure) | loot | 522, 372.5 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-yellow-loot-box-812 | Yellow Loot Box (roof hole) | loot | 564, 503.4 | kept as approximate legacy pin | Bus stops (0.35) |
| pin-open-yellow-loot-box-854 | Yellow Loot Box (roof in front of the phone box) | loot | 515.1, 561.7 | kept as approximate legacy pin | Vice City Oceanarium (0.74) |
| pin-open-yellow-loot-box-661 | Yellow Loot Box (roof near Slinger) | loot | 503, 446.9 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-yellow-loot-box-974 | Yellow Loot Box (roof near the fire trucks) | loot | 463.5, 510.8 | kept as approximate legacy pin | Unnamed building (0.32) |
| pin-open-yellow-loot-box-816 | Yellow Loot Box (roof phone box by the helipad) | loot | 477.6, 549.3 | kept as approximate legacy pin | ATMs (0.45) |
| pin-open-yellow-loot-box-1076 | Yellow Loot Box (roof phone box, north door) | loot | 475.8, 561.1 | kept as approximate legacy pin | Unnamed building (0.60) |
| pin-open-yellow-loot-box-800 | Yellow Loot Box (roof phone box) | loot | 556.6, 446.9 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-yellow-loot-box-809 | Yellow Loot Box (roof phone box) | loot | 454.1, 588.4 | kept as approximate legacy pin | Magazine 3 (Jason, Hair) (0.65) |
| pin-open-yellow-loot-box-1022 | Yellow Loot Box (roof phone box) | loot | 496.4, 502.8 | kept as approximate legacy pin | Cash Box (staff-only pallet room) (0.32) |
| pin-open-yellow-loot-box-1044 | Yellow Loot Box (roof phone box) | loot | 487.8, 487.2 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-yellow-loot-box-836 | Yellow Loot Box (roof stairs) | loot | 465.6, 508.8 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-yellow-loot-box-636 | Yellow Loot Box (roof, across from the roof garden) | loot | 505.3, 444.2 | kept as approximate legacy pin | ATMs (0.05) |
| pin-open-yellow-loot-box-642 | Yellow Loot Box (roof, by Dexter's apartment) | loot | 556.4, 443.2 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-988 | Yellow Loot Box (roof, by the A/C unit) | loot | 484.5, 538.7 | kept as approximate legacy pin | Helipad in Tequesta (0.71) |
| pin-open-yellow-loot-box-1031 | Yellow Loot Box (roof, by the AC unit) | loot | 427.6, 703.4 | kept as approximate legacy pin | Safe (0.38) |
| pin-open-yellow-loot-box-1069 | Yellow Loot Box (roof, by the AC units) | loot | 358.1, 617.2 | kept as approximate legacy pin | ATM (Towable) (0.29) |
| pin-open-yellow-loot-box-504 | Yellow Loot Box (roof, by the AC) | loot | 461.8, 509.8 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-yellow-loot-box-736 | Yellow Loot Box (roof, by the ladder) | loot | 452.8, 509.2 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-yellow-loot-box-1083 | Yellow Loot Box (roof, by the ladders) | loot | 437, 501 | kept as approximate legacy pin | Yellow box (rooftop phone box) (0.63) |
| pin-open-yellow-loot-box-640 | Yellow Loot Box (roof, by the satellite dish) | loot | 476.9, 310.7 | kept as approximate legacy pin | Groceries Lotto Beer (0.14) |
| pin-open-yellow-loot-box-751 | Yellow Loot Box (roof, by the staircase) | loot | 478.8, 470.6 | kept as approximate legacy pin | Ti Bibliyotek Bookstore (0.41) |
| pin-open-yellow-loot-box-605 | Yellow Loot Box (roof, by the stairs to the cell tower) | loot | 489.8, 517.3 | kept as approximate legacy pin | Safe (0.07) |
| pin-open-yellow-loot-box-633 | Yellow Loot Box (roof, by the stairs) | loot | 507.8, 442.8 | kept as approximate legacy pin | Electric chargers (0.33) |
| pin-open-yellow-loot-box-1045 | Yellow Loot Box (roof, by the stunt jump) | loot | 469, 367.4 | kept as approximate legacy pin | Stunt jump (0.37) |
| pin-open-yellow-loot-box-1058 | Yellow Loot Box (roof, by the umbrella) | loot | 564.6, 507.8 | kept as approximate legacy pin | Unnamed building (0.68) |
| pin-open-yellow-loot-box-1024 | Yellow Loot Box (roof, by the vent) | loot | 487.3, 308.7 | kept as approximate legacy pin | Rushwood Logging (2.52) |
| pin-open-yellow-loot-box-927 | Yellow Loot Box (roof, ladder at the back) | loot | 472.2, 529.9 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-yellow-loot-box-976 | Yellow Loot Box (roof, ladder) | loot | 561.7, 465.5 | kept as approximate legacy pin | Ocean Beach MVP Park North (0.95) |
| pin-open-yellow-loot-box-858 | Yellow Loot Box (roof, painting equipment) | loot | 497.2, 458.1 | kept as approximate legacy pin | Archez (0.32) |
| pin-open-yellow-loot-box-1020 | Yellow Loot Box (roof, south-west corner) | loot | 491.7, 466.1 | kept as approximate legacy pin | Scoop Crate (0.32) |
| pin-open-yellow-loot-box-1027 | Yellow Loot Box (roof, Uncle Jack's Liquor) | loot | 485.8, 542.5 | kept as approximate legacy pin | Neptune Garden Restaurant (0.27) |
| pin-open-yellow-loot-box-855 | Yellow Loot Box (roof, up the stairs) | loot | 547.8, 439.4 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-yellow-loot-box-312 | Yellow Loot Box (roof) | loot | 567.5, 477.7 | kept as approximate legacy pin | Bus stops (0.36) |
| pin-open-yellow-loot-box-315 | Yellow Loot Box (roof) | loot | 369, 613.8 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-yellow-loot-box-323 | Yellow Loot Box (roof) | loot | 575.5, 527.5 | kept as approximate legacy pin | Maleek Rivers - Gold (0.16) |
| pin-open-yellow-loot-box-330 | Yellow Loot Box (roof) | loot | 500.2, 459.5 | kept as approximate legacy pin | Vice Vinyl (0.36) |
| pin-open-yellow-loot-box-331 | Yellow Loot Box (roof) | loot | 451.2, 487.1 | kept as approximate legacy pin | Stunt jump (0.67) |
| pin-open-yellow-loot-box-347 | Yellow Loot Box (roof) | loot | 296.4, 394.8 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-yellow-loot-box-352 | Yellow Loot Box (roof) | loot | 569, 519.7 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-yellow-loot-box-359 | Yellow Loot Box (roof) | loot | 494.3, 507.9 | kept as approximate legacy pin | Arcadia Towers (N) (0.31) |
| pin-open-yellow-loot-box-403 | Yellow Loot Box (roof) | loot | 467.8, 426.5 | kept as approximate legacy pin | Goode & Wilde Wine Warehouse (0.78) |
| pin-open-yellow-loot-box-371 | Yellow Loot Box (roof) | loot | 505.9, 445.4 | kept as approximate legacy pin | Unnamed building (0.39) |
| pin-open-yellow-loot-box-413 | Yellow Loot Box (roof) | loot | 489.4, 484.5 | kept as approximate legacy pin | Unnamed building (0.44) |
| pin-open-yellow-loot-box-406 | Yellow Loot Box (roof) | loot | 473.6, 509.8 | kept as approximate legacy pin | Spire Theatre (0.16) |
| pin-open-yellow-loot-box-447 | Yellow Loot Box (roof) | loot | 572.1, 499.1 | kept as approximate legacy pin | Scarface - Sunlite Motel (0.08) |
| pin-open-yellow-loot-box-485 | Yellow Loot Box (roof) | loot | 468.2, 310.9 | kept as approximate legacy pin | Pollo Diablo - Millport (0.18) |
| pin-open-yellow-loot-box-534 | Yellow Loot Box (roof) | loot | 482.8, 532.4 | kept as approximate legacy pin | Vice City Portal: 01. LPL Substation (L) (0.18) |
| pin-open-yellow-loot-box-555 | Yellow Loot Box (roof) | loot | 463.2, 422.8 | kept as approximate legacy pin | ATMs (0.22) |
| pin-open-yellow-loot-box-563 | Yellow Loot Box (roof) | loot | 479.4, 507.2 | kept as approximate legacy pin | Safe (0.14) |
| pin-open-yellow-loot-box-577 | Yellow Loot Box (roof) | loot | 457.4, 487.2 | kept as approximate legacy pin | Unnamed building (0.32) |
| pin-open-yellow-loot-box-581 | Yellow Loot Box (roof) | loot | 448.9, 498.6 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-yellow-loot-box-623 | Yellow Loot Box (roof) | loot | 278.4, 498.6 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-yellow-loot-box-624 | Yellow Loot Box (roof) | loot | 297.2, 491.6 | kept as approximate legacy pin | Unnamed building (0.42) |
| pin-open-yellow-loot-box-632 | Yellow Loot Box (roof) | loot | 482.2, 468.2 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-yellow-loot-box-654 | Yellow Loot Box (roof) | loot | 466.9, 549 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-yellow-loot-box-671 | Yellow Loot Box (roof) | loot | 407.7, 384.4 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-691 | Yellow Loot Box (roof) | loot | 521.8, 500.8 | kept as approximate legacy pin | Unnamed building (0.56) |
| pin-open-yellow-loot-box-781 | Yellow Loot Box (roof) | loot | 475.4, 422.3 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-yellow-loot-box-776 | Yellow Loot Box (roof) | loot | 528.3, 571.6 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-yellow-loot-box-897 | Yellow Loot Box (roof) | loot | 558.7, 472.6 | kept as approximate legacy pin | Electric chargers (0.48) |
| pin-open-yellow-loot-box-910 | Yellow Loot Box (roof) | loot | 512.8, 474.5 | kept as approximate legacy pin | Redwood Suites (0.09) |
| pin-open-yellow-loot-box-916 | Yellow Loot Box (roof) | loot | 283.7, 499.9 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-yellow-loot-box-931 | Yellow Loot Box (roof) | loot | 563.7, 483.3 | kept as approximate legacy pin | Unnamed building (0.92) |
| pin-open-yellow-loot-box-933 | Yellow Loot Box (roof) | loot | 565, 484.5 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-yellow-loot-box-961 | Yellow Loot Box (roof) | loot | 424.7, 555.4 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-1015 | Yellow Loot Box (roof) | loot | 525.5, 555.9 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-1051 | Yellow Loot Box (roof) | loot | 484.1, 299 | kept as approximate legacy pin | Stunt jump (0.79) |
| pin-open-yellow-loot-box-1075 | Yellow Loot Box (roof) | loot | 554.5, 504 | kept as approximate legacy pin | Unnamed building (0.42) |
| pin-open-yellow-loot-box-1087 | Yellow Loot Box (roof) | loot | 557.7, 513.6 | kept as approximate legacy pin | Unnamed building (0.43) |
| pin-open-yellow-loot-box-1101 | Yellow Loot Box (roof) | loot | 486.2, 482.6 | kept as approximate legacy pin | Carnicero (0.26) |
| pin-open-yellow-loot-box-1104 | Yellow Loot Box (roof) | loot | 403.8, 557.2 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-1017 | Yellow Loot Box (rooftop billboard) | loot | 565.6, 472.8 | kept as approximate legacy pin | Dream Shoes (0.16) |
| pin-open-yellow-loot-box-997 | Yellow Loot Box (rooftop corner) | loot | 497.2, 501.6 | kept as approximate legacy pin | Break Inn (0.53) |
| pin-open-yellow-loot-box-350 | Yellow Loot Box (rooftop door) | loot | 570.5, 451.6 | kept as approximate legacy pin | La Vilette (0.41) |
| pin-open-yellow-loot-box-423 | Yellow Loot Box (rooftop duct) | loot | 472.2, 564.2 | kept as approximate legacy pin | Milk King - Peacock Bay (0.33) |
| pin-open-yellow-loot-box-804 | Yellow Loot Box (rooftop first aid box) | loot | 570.9, 455.2 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-yellow-loot-box-1112 | Yellow Loot Box (rooftop grating) | loot | 464.5, 459.2 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-yellow-loot-box-701 | Yellow Loot Box (rooftop hut) | loot | 488.6, 518.8 | kept as approximate legacy pin | Unnamed building (0.40) |
| pin-open-yellow-loot-box-1157 | Yellow Loot Box (Rooftop Ledge) | loot | 496.7, 496.8 | kept as approximate legacy pin | Unnamed building (0.81) |
| pin-open-yellow-loot-box-460 | Yellow Loot Box (rooftop lock box) | loot | 463.3, 561.1 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-yellow-loot-box-1155 | Yellow Loot Box (Rooftop Metal Platform) | loot | 479.5, 536.9 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-yellow-loot-box-728 | Yellow Loot Box (rooftop path) | loot | 469.7, 569.4 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-yellow-loot-box-308 | Yellow Loot Box (rooftop phone box) | loot | 500.1, 470.5 | kept as approximate legacy pin | Unnamed building (0.03) |
| pin-open-yellow-loot-box-486 | Yellow Loot Box (rooftop phone box) | loot | 556.9, 450.4 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-993 | Yellow Loot Box (rooftop phone box) | loot | 493.3, 491.3 | kept as approximate legacy pin | Scoop Crate (0.20) |
| pin-open-yellow-loot-box-899 | Yellow Loot Box (rooftop table) | loot | 557.6, 474 | kept as approximate legacy pin | Hit 'n' Run meet: Ocean Beach (0.32) |
| pin-open-yellow-loot-box-1010 | Yellow Loot Box (rooftop table) | loot | 479.5, 503.2 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-yellow-loot-box-1016 | Yellow Loot Box (rooftop table) | loot | 428.9, 617.8 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-yellow-loot-box-1079 | Yellow Loot Box (rooftop table) | loot | 556.4, 508.6 | kept as approximate legacy pin | Crowex Submerge Ratface - Steel & Black (0.79) |
| pin-open-yellow-loot-box-333 | Yellow Loot Box (rooftop umbrella) | loot | 570.8, 480.2 | kept as approximate legacy pin | Unnamed building (0.67) |
| pin-open-yellow-loot-box-1040 | Yellow Loot Box (rooftop vent) | loot | 488.9, 504.8 | kept as approximate legacy pin | Kensinger Tower (0.87) |
| pin-open-yellow-loot-box-986 | Yellow Loot Box (rooftop vents) | loot | 527.2, 524.6 | kept as approximate legacy pin | Yellow box in Port Vice City (Bus Station) (1.57) |
| pin-open-yellow-loot-box-1153 | Yellow Loot Box (Rooftop, by the A/C Unit) | loot | 493, 503.1 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-yellow-loot-box-981 | Yellow Loot Box (rooftop, helicopter) | loot | 553.5, 481.5 | kept as approximate legacy pin | Unnamed building (1.79) |
| pin-open-yellow-loot-box-1034 | Yellow Loot Box (rooftop, south-west corner) | loot | 489, 509.4 | kept as approximate legacy pin | Police Pursuit of the Fox (0.16) |
| pin-open-yellow-loot-box-943 | Yellow Loot Box (rooftop, wooden path) | loot | 567.1, 518 | kept as approximate legacy pin | Annabelle Tower (0.43) |
| pin-open-yellow-loot-box-298 | Yellow Loot Box (rooftop) | loot | 476.9, 521.4 | kept as approximate legacy pin | Base jump (0.58) |
| pin-open-yellow-loot-box-311 | Yellow Loot Box (rooftop) | loot | 491.2, 472 | kept as approximate legacy pin | What's Cooking (0.26) |
| pin-open-yellow-loot-box-355 | Yellow Loot Box (rooftop) | loot | 303, 394.7 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-yellow-loot-box-378 | Yellow Loot Box (rooftop) | loot | 574.8, 508.5 | kept as approximate legacy pin | Randy Vehicle: Granforma Zorrusso (0.32) |
| pin-open-yellow-loot-box-440 | Yellow Loot Box (rooftop) | loot | 470.7, 421.2 | kept as approximate legacy pin | Health, Self & Happiness (0.09) |
| pin-open-yellow-loot-box-464 | Yellow Loot Box (rooftop) | loot | 281.6, 493.2 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-yellow-loot-box-502 | Yellow Loot Box (rooftop) | loot | 492.8, 489.9 | kept as approximate legacy pin | Big House (0.22) |
| pin-open-yellow-loot-box-528 | Yellow Loot Box (rooftop) | loot | 566.4, 493.2 | kept as approximate legacy pin | Glazed & Confused Artisanal Baked Goods (0.23) |
| pin-open-yellow-loot-box-531 | Yellow Loot Box (rooftop) | loot | 553.3, 472.8 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-yellow-loot-box-572 | Yellow Loot Box (rooftop) | loot | 490.1, 487.3 | kept as approximate legacy pin | J.C. Anglin United States Courthouse (0.54) |
| pin-open-yellow-loot-box-718 | Yellow Loot Box (rooftop) | loot | 561.9, 558.6 | kept as approximate legacy pin | Unnamed building (0.73) |
| pin-open-yellow-loot-box-952 | Yellow Loot Box (rooftop) | loot | 460.4, 499.8 | kept as approximate legacy pin | Bus stops (1.00) |
| pin-open-yellow-loot-box-956 | Yellow Loot Box (rooftop) | loot | 485.7, 539.7 | kept as approximate legacy pin | Saul's Dry Cleaning (0.29) |
| pin-open-yellow-loot-box-1001 | Yellow Loot Box (rooftop) | loot | 467.4, 493.8 | kept as approximate legacy pin | Vanaro Shipping Terminal (0.33) |
| pin-open-yellow-loot-box-1049 | Yellow Loot Box (rooftop) | loot | 516.9, 532 | kept as approximate legacy pin | Unnamed building (0.54) |
| pin-open-yellow-loot-box-919 | Yellow Loot Box (RV Park office porch) | loot | 385.6, 609.7 | kept as approximate legacy pin | ATMs (0.18) |
| pin-open-yellow-loot-box-965 | Yellow Loot Box (Salton boat) | loot | 475.7, 530.2 | kept as approximate legacy pin | Safe (0.27) |
| pin-open-yellow-loot-box-864 | Yellow Loot Box (scaffolding) | loot | 490.8, 517.7 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-yellow-loot-box-585 | Yellow Loot Box (security room) | loot | 301.5, 433.6 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-yellow-loot-box-346 | Yellow Loot Box (Sewage Treatment Plant dish) | loot | 537.4, 549.1 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-yellow-loot-box-351 | Yellow Loot Box (Sewage Treatment Plant phone box) | loot | 530, 555.9 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-yellow-loot-box-353 | Yellow Loot Box (Sewage Treatment Plant roof) | loot | 524.6, 552.8 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-yellow-loot-box-356 | Yellow Loot Box (Sewage Treatment Plant silo) | loot | 527.2, 549.2 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-363 | Yellow Loot Box (Sewage Treatment Plant) | loot | 529.5, 548.7 | kept as approximate legacy pin | Unnamed building (0.46) |
| pin-open-yellow-loot-box-977 | Yellow Loot Box (shack) | loot | 480.2, 388.9 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-1120 | Yellow Loot Box (shack) | loot | 431.3, 577.4 | kept as approximate legacy pin | Cash Box (1.90) |
| pin-open-yellow-loot-box-825 | Yellow Loot Box (shed by the bus stop) | loot | 474.8, 563.3 | kept as approximate legacy pin | Bus stops (0.24) |
| pin-open-yellow-loot-box-724 | Yellow Loot Box (shed, second box) | loot | 394.7, 419.5 | kept as approximate legacy pin | Safe (0.32) |
| pin-open-yellow-loot-box-253 | Yellow Loot Box (shed) | loot | 465.6, 283.6 | kept as approximate legacy pin | Scoop Crate (0.74) |
| pin-open-yellow-loot-box-806 | Yellow Loot Box (shelf by the east elevator) | loot | 562.8, 517.8 | kept as approximate legacy pin | Condatis (0.39) |
| pin-open-yellow-loot-box-925 | Yellow Loot Box (shipping container by the portable toilets) | loot | 266.7, 377.5 | kept as approximate legacy pin | Scoop Crate (0.82) |
| pin-open-yellow-loot-box-735 | Yellow Loot Box (shipwreck) | loot | 346.3, 259.3 | kept as approximate legacy pin | Tattoo Magazine - Okchiloha Bay (0.24) |
| pin-open-yellow-loot-box-1012 | Yellow Loot Box (Shunk billboard) | loot | 555.5, 446.3 | kept as approximate legacy pin | Unnamed building (1.48) |
| pin-open-yellow-loot-box-673 | Yellow Loot Box (Side door) | loot | 363.8, 325.2 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-yellow-loot-box-610 | Yellow Loot Box (silo roof) | loot | 443.8, 297.1 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-yellow-loot-box-679 | Yellow Loot Box (silo roof) | loot | 457.9, 490.5 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-yellow-loot-box-1105 | Yellow Loot Box (silo walkway) | loot | 455, 485.3 | kept as approximate legacy pin | Unnamed building (0.79) |
| pin-open-yellow-loot-box-327 | Yellow Loot Box (silo) | loot | 454.7, 488.7 | kept as approximate legacy pin | Unnamed building (0.82) |
| pin-open-yellow-loot-box-794 | Yellow Loot Box (site office, by the portaloo) | loot | 295.8, 513.7 | kept as approximate legacy pin | Anna Eckles (1.94) |
| pin-open-yellow-loot-box-1033 | Yellow Loot Box (south wall phone box) | loot | 462.1, 572.3 | kept as approximate legacy pin | Chihuahua Hotdogs - Southside (0.63) |
| pin-open-yellow-loot-box-949 | Yellow Loot Box (Southside) | loot | 454.7, 575.7 | kept as approximate legacy pin | Vicki - Standard (0.27) |
| pin-open-yellow-loot-box-1116 | Yellow Loot Box (stadium stairs) | loot | 501.2, 570.6 | kept as approximate legacy pin | ATMs (1.03) |
| pin-open-yellow-loot-box-329 | Yellow Loot Box (stairs) | loot | 465.2, 484.4 | kept as approximate legacy pin | Harper Simmons Legal Services (0.34) |
| pin-open-yellow-loot-box-453 | Yellow Loot Box (stairs) | loot | 485.2, 515.3 | kept as approximate legacy pin | Otis Adams - Silver (0.26) |
| pin-open-yellow-loot-box-648 | Yellow Loot Box (station) | loot | 418.5, 611.3 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-yellow-loot-box-345 | Yellow Loot Box (stepladder) | loot | 477.2, 527.3 | kept as approximate legacy pin | Scoop Containers (0.13) |
| pin-open-yellow-loot-box-748 | Yellow Loot Box (storage building shelf) | loot | 496.8, 502.9 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-yellow-loot-box-726 | Yellow Loot Box (storage room) | loot | 483.5, 483.6 | kept as approximate legacy pin | Synthetics Lab - Crosstown 5 (0.15) |
| pin-open-yellow-loot-box-880 | Yellow Loot Box (storage room) | loot | 347.2, 399.8 | kept as approximate legacy pin | Alpha Gas Station (0.24) |
| pin-open-yellow-loot-box-760 | Yellow Loot Box (storage unit, 2nd from the right) | loot | 470.6, 540 | kept as approximate legacy pin | Demario Richardson - Bronze (0.06) |
| pin-open-yellow-loot-box-822 | Yellow Loot Box (storage unit, 3rd from the right) | loot | 470.3, 539.9 | kept as approximate legacy pin | Demario Richardson - Bronze (0.37) |
| pin-open-yellow-loot-box-759 | Yellow Loot Box (storage unit, far left) | loot | 469.9, 539.8 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-445 | Yellow Loot Box (store dock) | loot | 474.8, 490.4 | kept as approximate legacy pin | Cocaine Flamingo (0.25) |
| pin-open-yellow-loot-box-939 | Yellow Loot Box (street performer) | loot | 505.8, 443.5 | kept as approximate legacy pin | ATMs (0.82) |
| pin-open-yellow-loot-box-934 | Yellow Loot Box (strip mall roof) | loot | 522.2, 382.4 | kept as approximate legacy pin | ATM (Towable) (0.34) |
| pin-open-yellow-loot-box-306 | Yellow Loot Box (table) | loot | 308.7, 393.6 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-yellow-loot-box-377 | Yellow Loot Box (table) | loot | 475.1, 542.8 | kept as approximate legacy pin | Unnamed building (0.77) |
| pin-open-yellow-loot-box-410 | Yellow Loot Box (table) | loot | 444.2, 694.9 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-yellow-loot-box-560 | Yellow Loot Box (table) | loot | 505, 395.7 | kept as approximate legacy pin | Hot Skidz (0.72) |
| pin-open-yellow-loot-box-797 | Yellow Loot Box (Taco Bomb roof) | loot | 511.2, 380.5 | kept as approximate legacy pin | Taco Bomb - Waning Sands (0.19) |
| pin-open-yellow-loot-box-968 | Yellow Loot Box (tennis court) | loot | 532.2, 395.7 | kept as approximate legacy pin | Randy Vehicle: Pegassi Vitello (1.58) |
| pin-open-yellow-loot-box-337 | Yellow Loot Box (terrace) | loot | 446.8, 325.3 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-yellow-loot-box-867 | Yellow Loot Box (tied to the silo stairs) | loot | 443.7, 297.8 | kept as approximate legacy pin | Unnamed building (0.58) |
| pin-open-yellow-loot-box-860 | Yellow Loot Box (top floor above the bank) | loot | 487.5, 519.6 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-yellow-loot-box-310 | Yellow Loot Box (top of a big building) | loot | 272.8, 365.7 | kept as approximate legacy pin | Safe (0.20) |
| pin-open-yellow-loot-box-818 | Yellow Loot Box (top of the building) | loot | 480.7, 556 | kept as approximate legacy pin | International Online Unlimited (0.75) |
| pin-open-yellow-loot-box-857 | Yellow Loot Box (top of the construction site) | loot | 497.2, 471.4 | kept as approximate legacy pin | Stunt jump (0.15) |
| pin-open-yellow-loot-box-914 | Yellow Loot Box (top of the containers) | loot | 451.1, 334.5 | kept as approximate legacy pin | Containers (2.37) |
| pin-open-yellow-loot-box-1107 | Yellow Loot Box (top of the crane) | loot | 483.5, 504.8 | kept as approximate legacy pin | Construction Site (0.86) |
| pin-open-yellow-loot-box-1122 | Yellow Loot Box (top of the green water tower) | loot | 371.4, 630 | kept as approximate legacy pin | Unnamed building (1.12) |
| pin-open-yellow-loot-box-710 | Yellow Loot Box (top of the ladder) | loot | 572.1, 493.3 | kept as approximate legacy pin | Sherman (0.31) |
| pin-open-yellow-loot-box-793 | Yellow Loot Box (top of the little shelter) | loot | 444.1, 587 | kept as approximate legacy pin | Scoop Containers (0.78) |
| pin-open-yellow-loot-box-830 | Yellow Loot Box (top of the roof) | loot | 573.7, 488.9 | kept as approximate legacy pin | Hotel Dixon (0.46) |
| pin-open-yellow-loot-box-645 | Yellow Loot Box (top of the tallest building) | loot | 477.9, 465.5 | kept as approximate legacy pin | Unnamed building (0.59) |
| pin-open-yellow-loot-box-619 | Yellow Loot Box (top of the tower, second box) | loot | 363.1, 325.3 | kept as approximate legacy pin | President Quinn - White (0.41) |
| pin-open-yellow-loot-box-690 | Yellow Loot Box (top of the tower) | loot | 348.1, 338 | kept as approximate legacy pin | Base jump (0.22) |
| pin-open-yellow-loot-box-792 | Yellow Loot Box (top of the tower) | loot | 486.4, 552.8 | kept as approximate legacy pin | One Stracathro Tower (0.63) |
| pin-open-yellow-loot-box-1048 | Yellow Loot Box (top of the tower) | loot | 361.2, 493 | kept as approximate legacy pin | Yellow box in Kelly County #54 (1.13) |
| pin-open-yellow-loot-box-1068 | Yellow Loot Box (top of the tower) | loot | 567.7, 500.5 | kept as approximate legacy pin | Unnamed building (1.01) |
| pin-open-yellow-loot-box-877 | Yellow Loot Box (top of the wall) | loot | 500.3, 471 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-yellow-loot-box-1028 | Yellow Loot Box (top roof) | loot | 490.2, 537.7 | kept as approximate legacy pin | Tech Point - Tequesta (0.40) |
| pin-open-yellow-loot-box-863 | Yellow Loot Box (tower, by the card) | loot | 571.3, 494.2 | kept as approximate legacy pin | Steven Kendricks - Standard (0.18) |
| pin-open-yellow-loot-box-940 | Yellow Loot Box (tower, next to the sniper rifle) | loot | 372.3, 729.3 | kept as approximate legacy pin | Unnamed building (0.85) |
| pin-open-yellow-loot-box-446 | Yellow Loot Box (tower) | loot | 346.6, 475.3 | kept as approximate legacy pin | Meghan - Gold (0.08) |
| pin-open-yellow-loot-box-354 | Yellow Loot Box (trawler roof) | loot | 427.7, 709.1 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-yellow-loot-box-647 | Yellow Loot Box (under a tree) | loot | 481.7, 469.6 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-yellow-loot-box-1043 | Yellow Loot Box (under the boat) | loot | 483.8, 574.9 | kept as approximate legacy pin | Unnamed building (2.24) |
| pin-open-yellow-loot-box-1136 | Yellow Loot Box (under the boulders) | loot | 365.7, 355.2 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-1002 | Yellow Loot Box (under the bridge, by the trailer) | loot | 513.2, 495.1 | kept as approximate legacy pin | Unnamed building (2.48) |
| pin-open-yellow-loot-box-1093 | Yellow Loot Box (under the bridge, on the ledge) | loot | 488, 449 | kept as approximate legacy pin | Yellow box (under the bridge) (1.67) |
| pin-open-yellow-loot-box-492 | Yellow Loot Box (under the bridge) | loot | 443.7, 573.6 | kept as approximate legacy pin | Under the Bridge (0.54) |
| pin-open-yellow-loot-box-575 | Yellow Loot Box (under the bridge) | loot | 372.6, 280.9 | kept as approximate legacy pin | Under the Bridge (0.72) |
| pin-open-yellow-loot-box-923 | Yellow Loot Box (under the bridge) | loot | 498.7, 601.8 | kept as approximate legacy pin | Under the Bridge (0.75) |
| pin-open-yellow-loot-box-989 | Yellow Loot Box (under the bridge) | loot | 483.3, 456.8 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-yellow-loot-box-1003 | Yellow Loot Box (under the dock) | loot | 220.9, 388.9 | kept as approximate legacy pin | Angel - Bronze (1.34) |
| pin-open-yellow-loot-box-686 | Yellow Loot Box (under the garage ramp) | loot | 497.3, 463.5 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-yellow-loot-box-506 | Yellow Loot Box (under the green canopy) | loot | 399.3, 387.9 | kept as approximate legacy pin | Emancipator Stallion (0.81) |
| pin-open-yellow-loot-box-821 | Yellow Loot Box (under the house, workbench) | loot | 439, 692.9 | kept as approximate legacy pin | Missing Wife (0.49) |
| pin-open-yellow-loot-box-1124 | Yellow Loot Box (under the pier) | loot | 414, 418.2 | kept as approximate legacy pin | Train Bridge (1.46) |
| pin-open-yellow-loot-box-429 | Yellow Loot Box (under the red boat) | loot | 453.1, 682.8 | kept as approximate legacy pin | Unnamed building (0.77) |
| pin-open-yellow-loot-box-384 | Yellow Loot Box (under the stairs) | loot | 494.1, 477.3 | kept as approximate legacy pin | Children of Wizard Wang (0.22) |
| pin-open-yellow-loot-box-772 | Yellow Loot Box (unlocked garage) | loot | 288, 497.7 | kept as approximate legacy pin | Blake Balls - Silver (0.19) |
| pin-open-yellow-loot-box-865 | Yellow Loot Box (upstairs bedroom) | loot | 367.2, 611.4 | kept as approximate legacy pin | Jonah Clemmons - Silver (0.06) |
| pin-open-yellow-loot-box-1047 | Yellow Loot Box (VCAI security stop) | loot | 409.1, 544.2 | kept as approximate legacy pin | Stunt jump (2.31) |
| pin-open-yellow-loot-box-966 | Yellow Loot Box (VCIA garage) | loot | 464, 545.7 | kept as approximate legacy pin | Unnamed building (0.94) |
| pin-open-yellow-loot-box-905 | Yellow Loot Box (Vice City Flamingos card) | loot | 403.8, 275.6 | kept as approximate legacy pin | USCAS (0.73) |
| pin-open-yellow-loot-box-1092 | Yellow Loot Box (walkway) | loot | 310.8, 509.6 | kept as approximate legacy pin | Capri Fire Rescue Station 20 (1.61) |
| pin-open-yellow-loot-box-798 | Yellow Loot Box (wall) | loot | 426.9, 626.6 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-yellow-loot-box-954 | Yellow Loot Box (warehouse ceiling) | loot | 438.7, 493.1 | kept as approximate legacy pin | Gunrunner Kamacho (2.50) |
| pin-open-yellow-loot-box-489 | Yellow Loot Box (warehouse shelf) | loot | 469.9, 518 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-yellow-loot-box-970 | Yellow Loot Box (warehouse staircase) | loot | 317.1, 403.8 | kept as approximate legacy pin | Scoop Crate (0.15) |
| pin-open-yellow-loot-box-1070 | Yellow Loot Box (warehouse storage room) | loot | 432.9, 492.9 | kept as approximate legacy pin | Buddy's Auto Scrap (0.17) |
| pin-open-yellow-loot-box-685 | Yellow Loot Box (warehouse) | loot | 386.4, 297.4 | kept as approximate legacy pin | Safe (0.24) |
| pin-open-yellow-loot-box-975 | Yellow Loot Box (watchtower) | loot | 327.8, 514.2 | kept as approximate legacy pin | Diddler - Maroon (0.18) |
| pin-open-yellow-loot-box-375 | Yellow Loot Box (water tower) | loot | 311.7, 479.8 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-yellow-loot-box-930 | Yellow Loot Box (water treatment platform) | loot | 528.5, 549.3 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-yellow-loot-box-379 | Yellow Loot Box (weed shack) | loot | 435.5, 310.3 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-yellow-loot-box-407 | Yellow Loot Box (white boxes) | loot | 413.1, 379.2 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-yellow-loot-box-948 | Yellow Loot Box (white trash can) | loot | 487, 588.4 | kept as approximate legacy pin | — |
| pin-open-yellow-loot-box-872 | Yellow Loot Box (wooden post) | loot | 430.4, 282.3 | kept as approximate legacy pin | Train Bridge (0.20) |
| pin-open-yellow-loot-box-827 | Yellow Loot Box (wooden shack) | loot | 349, 607.9 | kept as approximate legacy pin | Unnamed building (0.44) |
| pin-open-yellow-loot-box-554 | Yellow Loot Box (wooden table) | loot | 309.4, 403.6 | kept as approximate legacy pin | Vice City Portal: 06. LPL Substation (A) (0.41) |
| pin-open-yellow-loot-box-841 | Yellow Loot Box (workshop, Ambrosia) | loot | 439.9, 389.5 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-yellow-loot-box-1085 | Yellow Loot Box (yellow walkway) | loot | 433.2, 489.7 | kept as approximate legacy pin | Yellow box (top of the tank) (1.20) |
| pin-open-yellow-loot-box-283 | Yellow Loot Box: Ambrosia #11 | loot | 427.8, 391.8 | kept as approximate legacy pin | Tank (0.17) |
| pin-open-yellow-loot-box-296 | Yellow Loot Box: Ambrosia #12 | loot | 428, 391.9 | kept as approximate legacy pin | Tank (0.17) |
| pin-open-yellow-loot-box-267 | Yellow Loot Box: Belville #4 | loot | 465.6, 424.7 | kept as approximate legacy pin | The Grain of Truth (0.52) |
| pin-open-yellow-loot-box-268 | Yellow Loot Box: Belville #5 | loot | 466.4, 429 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-yellow-loot-box-270 | Yellow Loot Box: Capri #9 | loot | 293.5, 483 | kept as approximate legacy pin | Disastrous Duo - Maroon (0.31) |
| pin-open-yellow-loot-box-672 | Yellow Loot Box: Catalan Key #2 | loot | 511.8, 557.2 | kept as approximate legacy pin | Flamer - Blue (0.33) |
| pin-open-yellow-loot-box-281 | Yellow Loot Box: Dalton Island #3 | loot | 580, 527.6 | kept as approximate legacy pin | Lance - Standard (0.14) |
| pin-open-yellow-loot-box-275 | Yellow Loot Box: Gellhorn International Raceway #3 | loot | 309.2, 426.7 | kept as approximate legacy pin | Vice City Portal: 10. LPL Substation (Me) (0.20) |
| pin-open-yellow-loot-box-288 | Yellow Loot Box: Hamlet #12 | loot | 431.8, 619.6 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-yellow-loot-box-517 | Yellow Loot Box: Hamlet #12 | loot | 429.9, 619.7 | kept as approximate legacy pin | Beacon (0.61) |
| pin-open-yellow-loot-box-293 | Yellow Loot Box: Hamlet #13 | loot | 430.6, 611.1 | kept as approximate legacy pin | M7 Gang Initiation (0.25) |
| pin-open-yellow-loot-box-597 | Yellow Loot Box: Hamlet #13 | loot | 432.2, 620.9 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-yellow-loot-box-256 | Yellow Loot Box: Kelly County #52 | loot | 343.1, 480.7 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-yellow-loot-box-258 | Yellow Loot Box: Kelly County #53 | loot | 394.2, 419.7 | kept as approximate legacy pin | Safe (0.30) |
| pin-open-yellow-loot-box-276 | Yellow Loot Box: Kelly County #56 | loot | 221.4, 389.2 | kept as approximate legacy pin | Angel - Bronze (0.76) |
| pin-open-yellow-loot-box-277 | Yellow Loot Box: Key Lento #39 | loot | 430.9, 706.1 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-yellow-loot-box-285 | Yellow Loot Box: Key Lento #40 | loot | 438, 695.1 | kept as approximate legacy pin | Billie's Key Lento Gift Shop (0.36) |
| pin-open-yellow-loot-box-274 | Yellow Loot Box: La Perle #10 | loot | 485.3, 464.7 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-yellow-loot-box-265 | Yellow Loot Box: Lummox County #35 | loot | 421.3, 278.3 | kept as approximate legacy pin | Animal Crackers: Strip Mine (2.52) |
| pin-open-yellow-loot-box-278 | Yellow Loot Box: Mariana County #35 | loot | 382.1, 648.8 | kept as approximate legacy pin | Unnamed building (3.85) |
| pin-open-yellow-loot-box-273 | Yellow Loot Box: Port Gellhorn #41 | loot | 285.2, 405.1 | kept as approximate legacy pin | Julia - Bronze (0.43) |
| pin-open-yellow-loot-box-269 | Yellow Loot Box: Thrillbilly Mud Club #5 | loot | 387.3, 359.8 | kept as approximate legacy pin | Unnamed building (0.21) |
| pin-open-yellow-loot-box-257 | Yellow Loot Box: Vice Beach #5 | loot | 569.1, 484.1 | kept as approximate legacy pin | Unnamed building (0.71) |
| pin-open-yellow-loot-box-272 | Yellow Loot Box: Vice Beach #6 | loot | 567.5, 480.5 | kept as approximate legacy pin | Bunditos (0.04) |
| pin-open-yellow-loot-box-286 | Yellow Loot Box: Vice City #6 | loot | 535.8, 497 | kept as approximate legacy pin | Unnamed building (0.03) |
| pin-open-yellow-loot-box-284 | Yellow Loot Box: Vice-Dale County #6 | loot | 558.8, 429.5 | kept as approximate legacy pin | Aichi (0.28) |
| pin-open-yellow-loot-box-537 | Yellow Loot Boxes | loot | 432.7, 492.3 | kept as approximate legacy pin | Safe (0.31) |
| pin-open-yellow-loot-box-182 | Yellow Loot Boxes (2) | loot | 312.3, 380.1 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-meteorite-319 | Meteorite | meteorite | 497.5, 676.5 | kept as approximate legacy pin | Nuestra Señora del Ocio (1.03) |
| pin-open-meteorite-036 | Meteorite Fragment | meteorite | 351.6, 277.8 | kept as approximate legacy pin | Unnamed building (2.19) |
| pin-open-meteorite-040 | Meteorite Fragment | meteorite | 423.1, 314.7 | kept as approximate legacy pin | Lake (1.25) |
| pin-open-meteorite-063 | Meteorite Fragment | meteorite | 263.6, 497.1 | kept as approximate legacy pin | Doubloons (1.54) |
| pin-open-meteorite-024 | Meteorite Fragment (beached whale) | meteorite | 286.1, 465.5 | kept as approximate legacy pin | Exploding Beached Whale (0.73) |
| pin-open-meteorite-101 | Meteorite Fragment (crashed yacht) | meteorite | 467.9, 686.9 | kept as approximate legacy pin | Meteorite Fragment (2.33) |
| pin-open-meteorite-330 | Meteorite Fragment (Dawson Dam reservoir exit) | meteorite | 424.3, 296.5 | kept as approximate legacy pin | Hanging Sofa (1.47) |
| pin-open-meteorite-325 | Meteorite Fragment (inside the globe) | meteorite | 328.7, 338.6 | kept as approximate legacy pin | Sculptures: Monument of Leonidan Supremacy (0.25) |
| pin-open-meteorite-328 | Meteorite Fragment (island north of Mile Zero) | meteorite | 278.2, 641.5 | kept as approximate legacy pin | — |
| pin-open-meteorite-096 | Meteorite Fragment (island) | meteorite | 364.3, 295 | kept as approximate legacy pin | — |
| pin-open-meteorite-158 | Meteorite Fragment (Mount Kalaga) | meteorite | 429, 306.4 | kept as approximate legacy pin | Kalisha - Bronze (1.38) |
| pin-open-meteorite-156 | Meteorite Fragment (near the truck crash) | meteorite | 360.8, 311.3 | kept as approximate legacy pin | Shrooms (under the logs) (1.11) |
| pin-open-meteorite-145 | Meteorite Fragment (next to a skeleton) | meteorite | 328.5, 629.6 | aliased to pin-open-meteorite-149 (near-duplicate) | Leonida Bay Carcass (0.22) |
| pin-open-meteorite-048 | Meteorite Fragment (office) | meteorite | 522.2, 374.5 | kept as approximate legacy pin | Pool - Sands Of Time (0.81) |
| pin-open-meteorite-120 | Meteorite Fragment (plane crash) | meteorite | 485.4, 720.7 | kept as approximate legacy pin | Meteorite Fragment (3.62) |
| pin-open-meteorite-155 | Meteorite Fragment (roof) | meteorite | 521.8, 372.7 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-meteorite-113 | Meteorite Fragment (sunken cargo ship) | meteorite | 473.6, 701.3 | kept as approximate legacy pin | — |
| pin-open-meteorite-094 | Meteorite Fragment (sunken sub) | meteorite | 261.2, 659.2 | kept as approximate legacy pin | — |
| pin-open-meteorite-102 | Meteorite Fragment (under the bridge) | meteorite | 383, 253.2 | kept as approximate legacy pin | — |
| pin-open-meteorite-329 | Meteorite Fragment (underwater cliff) | meteorite | 285, 676.9 | kept as approximate legacy pin | — |
| pin-open-meteorite-091 | Meteorite Fragment (Underwater Facility 3) | meteorite | 211, 409.8 | kept as approximate legacy pin | Ecstasy (Burg Facility 3 vessel) (2.50) |
| pin-open-meteorite-093 | Meteorite Fragment (Underwater Facility 5) | meteorite | 463.8, 725.6 | kept as approximate legacy pin | Meteorite Fragment (3.27) |
| pin-open-meteorite-122 | Meteorite Fragment (Underwater Facility, north leg) | meteorite | 236.9, 721.6 | kept as approximate legacy pin | Meteorite Fragment (1.60) |
| pin-open-meteorite-106 | Meteorite Fragment (underwater) | meteorite | 278.7, 596.8 | kept as approximate legacy pin | Aquatic Bones (3.42) |
| pin-open-meteorite-087 | Meteorite Fragment: Key Lento #4 | meteorite | 416.9, 695 | kept as approximate legacy pin | — |
| pin-open-meteorite-086 | Meteorite Fragment: Mariana County #12 | meteorite | 412.6, 698.2 | kept as approximate legacy pin | Bottle 1 (1.22) |
| pin-open-meteorite-089 | Meteorite Fragment: near Goose Key | meteorite | 248.3, 730.8 | kept as approximate legacy pin | — |
| pin-open-meteorite-105 | Meteorite Fragments (shipwreck, x5) | meteorite | 270.2, 540.1 | kept as approximate legacy pin | Ancient Bracelet (2.82) |
| pin-open-meteorite-324 | Meteorite Fragments (underwater, 2) | meteorite | 225.2, 727 | kept as approximate legacy pin | — |
| pin-open-race-017 | Ambrosia Raceway - Figure 8 | race | 421.7, 361.2 | kept as approximate legacy pin | Under the Bridge (2.96) |
| pin-open-race-016 | Ambrosia Raceway - Oval | race | 421.5, 361.1 | kept as approximate legacy pin | Under the Bridge (3.12) |
| pin-open-race-005 | Animal Crackers - Farm Tour | race | 331.9, 305.7 | kept as approximate legacy pin | Globe Oil Gas - Grayson (0.52) |
| pin-open-race-007 | Animal Crackers - Golf Tour | race | 466.9, 308 | kept as approximate legacy pin | Ranchers (0.72) |
| pin-open-race-049 | Animal Crackers - Landfill | race | 365.3, 589 | kept as approximate legacy pin | Unnamed building (0.75) |
| pin-open-race-006 | Animal Crackers - Log Jam | race | 467.1, 308 | kept as approximate legacy pin | Ranchers (0.91) |
| pin-open-race-002 | Animal Crackers - Mountainside | race | 414.3, 293.2 | kept as approximate legacy pin | Redshaw's Gasoline (0.87) |
| pin-open-race-004 | Animal Crackers - Red Canyon Run | race | 331.8, 305.7 | kept as approximate legacy pin | Globe Oil Gas - Grayson (0.51) |
| pin-open-race-048 | Animal Crackers - Wetlands Circuit | race | 365.1, 588.9 | kept as approximate legacy pin | Unnamed building (0.86) |
| pin-open-race-053 | Boone Speedway - Figure 8 | race | 412.4, 620.9 | kept as approximate legacy pin | Unnamed building (1.09) |
| pin-open-race-052 | Boone Speedway - Oval | race | 412.2, 620.8 | kept as approximate legacy pin | Unnamed building (0.89) |
| pin-gtadb-l281 | Gellhorn International Raceway | race | 301.6, 439.3 | kept as approximate legacy pin | Gellhorn International Raceway (0.04) |
| pin-open-race-030 | Gellhorn Raceway - Basic Loop | race | 301.6, 438.8 | kept as approximate legacy pin | Gellhorn International Raceway (0.54) |
| pin-open-race-038 | Gellhorn Raceway - Basic Loop CCW | race | 297.9, 443.1 | kept as approximate legacy pin | Gellhorn Raceway (3.36) |
| pin-open-race-035 | Gellhorn Raceway - Full Loop | race | 298.1, 442.8 | kept as approximate legacy pin | Gellhorn Raceway (3.24) |
| pin-open-race-032 | Gellhorn Raceway - Full Loop CCW | race | 299, 441.8 | kept as approximate legacy pin | Gellhorn Raceway (2.95) |
| pin-open-race-037 | Gellhorn Raceway - Intermediate Loop | race | 298, 442.9 | kept as approximate legacy pin | Gellhorn Raceway (3.31) |
| pin-open-race-028 | Gellhorn Raceway - Intermediate Loop CCW | race | 301.7, 438.6 | kept as approximate legacy pin | Gellhorn International Raceway (0.75) |
| pin-open-race-027 | Gellhorn Raceway - Long Loop | race | 301.8, 438.6 | kept as approximate legacy pin | Gellhorn International Raceway (0.77) |
| pin-open-race-055 | Gellhorn Raceway - Rallycross Loop | race | 302.5, 438.9 | kept as approximate legacy pin | Racing Introduction: Raceway Introduction (0.56) |
| pin-open-race-029 | Gellhorn Raceway - Short Loop | race | 301.7, 438.7 | kept as approximate legacy pin | Gellhorn International Raceway (0.65) |
| pin-open-race-034 | Gellhorn Raceway - Short Loop CCW | race | 298.8, 442.1 | kept as approximate legacy pin | Gellhorn Raceway (2.92) |
| pin-open-race-043 | Hit 'N' Run VC - Airport Run | race | 470.9, 525.2 | kept as approximate legacy pin | Unnamed building (0.01) |
| pin-open-race-041 | Hit 'N' Run VC - Beach Blast | race | 556.7, 470.6 | kept as approximate legacy pin | 7777 Ocean Beach Parking (0.37) |
| pin-open-race-044 | Hit 'N' Run VC - Freeway Run | race | 470.8, 525.2 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-race-039 | Hit 'N' Run VC - Little Cuba Run | race | 492.2, 451.2 | kept as approximate legacy pin | Broken-Down Car (0.65) |
| pin-open-race-040 | Hit 'N' Run VC - Mural Tour | race | 492.4, 451.3 | kept as approximate legacy pin | Broken-Down Car (0.56) |
| pin-open-race-042 | Hit 'N' Run VC - Rialto Run | race | 556.6, 470.6 | kept as approximate legacy pin | 7777 Ocean Beach Parking (0.39) |
| pin-open-race-045 | Hit 'N' Run VC - Shoreline | race | 470.7, 525.3 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-race-046 | Hit 'N' Run VC - The Tunnel | race | 533.3, 569.4 | kept as approximate legacy pin | Basketball hoops (0.89) |
| pin-open-race-021 | Thrillbilly Mud Club - Dirt Slam | race | 385.8, 365.3 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-race-012 | Thrillbilly Mud Club - Figure 8 Blitz | race | 389.4, 355.9 | aliased to pin-open-race-009 (near-duplicate) | Racing Challenge: Thrillbilly Mud Club - Oval Trial (1.28) |
| pin-open-race-019 | Thrillbilly Mud Club - Hog Hustle | race | 385.8, 365.1 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-race-020 | Thrillbilly Mud Club - Muck Scramble | race | 385.8, 365.2 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-race-023 | Thrillbilly Mud Club - Trash Dash | race | 385.7, 365.4 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-race-056 | Top Fun Drones - Waning Sands | race | 502.8, 397.7 | kept as approximate legacy pin | Yellow box (top of the antenna) (0.71) |
| pin-open-safe-320 | Cash Box (Bang For Your Buck office) | safe | 499.9, 462.8 | kept as approximate legacy pin | Electric Boulevard (0.39) |
| pin-open-safe-308 | Cash Box (behind a locked door) | safe | 492.8, 472.1 | kept as approximate legacy pin | B'Ryan Barnett - Bronze (0.79) |
| pin-open-safe-101 | Cash Box (clothing store) | safe | 437.7, 695.4 | kept as approximate legacy pin | Billie's Key Lento Gift Shop (0.22) |
| pin-open-safe-322 | Cash Box (office behind the bike garage) | safe | 312.7, 390.4 | kept as approximate legacy pin | Game Horde (0.46) |
| pin-open-safe-328 | Cash Box (Powell's Construction & Lumber Supply) | safe | 317.1, 403.2 | kept as approximate legacy pin | Beck R. Heffer - Orange (0.11) |
| pin-open-safe-091 | Office Safe | safe | 473.1, 509.8 | kept as approximate legacy pin | Julian Cruz - Gold (0.33) |
| pin-open-safe-071 | Reinforced Safe (boat) | safe | 304.5, 656.1 | kept as approximate legacy pin | — |
| pin-open-safe-333 | Rent Safebox (Starlet Motel) | safe | 345, 402.1 | kept as approximate legacy pin | Vercetti Gnome (0.14) |
| pin-open-safe-072 | Safe - Oceanside Trap House | safe | 329.2, 307.1 | kept as approximate legacy pin | Serena - Silver (1.36) |
| pin-open-safe-313 | Safe (Ambrosia Liquors) | safe | 411.3, 379.7 | kept as approximate legacy pin | Van Cargo Robbery (0.40) |
| pin-open-safe-096 | Safe (back office) | safe | 431.3, 607 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-safe-116 | Safe (back office) | safe | 467.9, 552.2 | kept as approximate legacy pin | Southside Storage (0.17) |
| pin-open-safe-343 | Safe (Behind the Counter) | safe | 311.1, 416.6 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-safe-315 | Safe (Blanc & Giroux) | safe | 503.2, 442.4 | kept as approximate legacy pin | Blanc & Giroux (0.17) |
| pin-open-safe-323 | Safe (boat hangar office) | safe | 304.1, 493.1 | kept as approximate legacy pin | Oskar Wolff - Dusty Pink (0.14) |
| pin-open-safe-324 | Safe (convenience store back office) | safe | 541.7, 421 | kept as approximate legacy pin | 247 - Washington Beach (0.37) |
| pin-open-safe-325 | Safe (convenience store back office) | safe | 563.4, 457.7 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-safe-335 | Safe (convenience store back office) | safe | 487.8, 491.3 | kept as approximate legacy pin | The Educated Woman - Blue (0.08) |
| pin-open-safe-332 | Safe (Delgado & Sons back office) | safe | 454.7, 500.6 | kept as approximate legacy pin | ATMs (0.18) |
| pin-open-safe-326 | Safe (Eager Beaver, Port Gellhorn) | safe | 313.3, 426.3 | kept as approximate legacy pin | Eager Beaver Express (0.31) |
| pin-open-safe-338 | Safe (far right bedroom) | safe | 363.4, 609.9 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-safe-106 | Safe (Fast Cash pawn shop) | safe | 472.3, 505.5 | kept as approximate legacy pin | Unnamed building (0.58) |
| pin-open-safe-334 | Safe (garage) | safe | 356.3, 436.8 | kept as approximate legacy pin | Thien Trinh - Silver (0.75) |
| pin-open-safe-311 | Safe (house) | safe | 476.8, 469.4 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-safe-309 | Safe (no code) | safe | 481.8, 476.1 | kept as approximate legacy pin | Scoop Crate (0.25) |
| pin-open-safe-321 | Safe (office behind the shutter) | safe | 350.9, 611.9 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-safe-143 | Safe (Righto Cash & Carry, Hamlet) | safe | 425.9, 617.5 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-safe-312 | Safe (security room) | safe | 424.2, 708.5 | kept as approximate legacy pin | Van Stuck in the Mud (0.31) |
| pin-open-safe-083 | Safe (top of the ladder) | safe | 317.3, 403.8 | kept as approximate legacy pin | Scoop Crate (0.20) |
| pin-open-safe-310 | Safe (underground bunker) | safe | 436.8, 475.1 | kept as approximate legacy pin | Yellow box #426 (0.38) |
| pin-open-safe-316 | Safe (unlocked) | safe | 563.2, 517.8 | kept as approximate legacy pin | Condatis (0.78) |
| pin-open-safe-337 | Safe (workshop back room) | safe | 480.2, 475 | kept as approximate legacy pin | Yellow box (workshop) (0.33) |
| pin-open-safe-317 | Safe (Xero Food Mart - Tequesta) | safe | 477.8, 539.6 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-safe-098 | Strongbox (pills) | safe | 309.9, 414.9 | kept as approximate legacy pin | Unnamed building (0.63) |
| pin-open-garage-008 | Atlantic Court Garage | safehouse | 569.4, 480.1 | aliased to pin-gar-atlantic (near-duplicate) | Atlantic Court Garage (0.37) |
| pin-open-garage-007 | Bonita Court Garage | safehouse | 559.6, 447.8 | aliased to pin-gar-bonita (near-duplicate) | Bonita Court Garage (0.38) |
| pin-open-garage-016 | Del Rio Boulevard Garage (Vanessa's) | safehouse | 481.4, 468.9 | aliased to pin-open-safehouse-007 (near-duplicate) | Del Rio Boulevard Garage (0.09) |
| pin-open-garage-012 | NE 15th Street Garage | safehouse | 501.5, 458.6 | aliased to pin-gtadb-l5916 (near-duplicate) | NE 15th Street Garage (0.22) |
| pin-open-garage-001 | Paradise Garage | safehouse | 385.7, 597.3 | kept as approximate legacy pin | Under the Bridge (3.45) |
| pin-open-safehouse-006 | Pegassi Residences | safehouse | 511.4, 541.1 | aliased to pin-open-landmark-014 (near-duplicate) | Orca: A Whole Different Animal (0.47) |
| pin-open-garage-005 | Persistence Road Garage | safehouse | 458.7, 429.6 | aliased to pin-gar-persistence (near-duplicate) | Persistence Road Garage (0.14) |
| pin-open-garage-015 | Scuttlebutt Drive Garage | safehouse | 436.4, 693.6 | kept as approximate legacy pin | Billie's Key Lento Gift Shop (2.02) |
| pin-open-garage-014 | Shore Court Garage | safehouse | 573.4, 485.1 | aliased to pin-gtadb-l5919 (near-duplicate) | Shore Court Garage (0.43) |
| pin-open-safehouse-003 | Starlet Motel | safehouse | 344.7, 403.8 | aliased to pin-gtadb-l304 (near-duplicate) | Starlet Motel (0.57) |
| pin-open-garage-009 | Store n’ Bolt | safehouse | 420.9, 380.2 | aliased to pin-gar-store-n-bolt (near-duplicate) | Store n' Bolt (0.16) |
| pin-gtadb-l475 | Vice City Heights Apartments | safehouse | 497.1, 473.6 | kept as approximate legacy pin | Passion B.C. (0.23) |
| pin-open-safehouse-005 | Y Hotel, Room 701 | safehouse | 574.5, 462.5 | kept as approximate legacy pin | Y Hotel Indoor Bar (0.31) |
| pin-open-scoop-container-419 | 2x SCOOP Containers | scoop | 529.8, 535.8 | kept as approximate legacy pin | Yellow box (inside a SCOOP container) (1.38) |
| pin-open-scoop-container-171 | Box | scoop | 459.7, 510.8 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-scoop-container-312 | dalton dockyard | scoop | 573, 545.1 | kept as approximate legacy pin | Scoop Containers (0.24) |
| pin-open-scoop-container-320 | Scoop | scoop | 350.2, 437.4 | kept as approximate legacy pin | Scoop Crate (0.30) |
| pin-open-scoop-container-339 | Scoop | scoop | 458.9, 586.8 | kept as approximate legacy pin | Scoop Containers (0.52) |
| pin-open-scoop-container-395 | SCOOP Box (beach) | scoop | 372.4, 218.6 | kept as approximate legacy pin | — |
| pin-open-scoop-container-141 | SCOOP Box (Sahara Arena loading bay) | scoop | 501.8, 498 | kept as approximate legacy pin | Eris (0.47) |
| pin-open-scoop-container-352 | SCOOP Box (sticky bombs) | scoop | 420.2, 440 | kept as approximate legacy pin | — |
| pin-open-scoop-container-353 | SCOOP Box (sticky bombs) | scoop | 436.5, 569 | kept as approximate legacy pin | — |
| pin-open-scoop-container-162 | Scoop container | scoop | 464, 489.5 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-scoop-container-337 | Scoop container | scoop | 541.9, 423.2 | kept as approximate legacy pin | Scoop Containers (0.21) |
| pin-open-scoop-container-021 | SCOOP Container | scoop | 445.8, 502.2 | kept as approximate legacy pin | Safe (0.40) |
| pin-open-scoop-container-029 | SCOOP Container | scoop | 457.2, 495.4 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-scoop-container-023 | SCOOP Container | scoop | 342.9, 259.2 | kept as approximate legacy pin | Scoop Crate (1.26) |
| pin-open-scoop-container-043 | SCOOP Container | scoop | 361.7, 466.5 | kept as approximate legacy pin | — |
| pin-open-scoop-container-047 | SCOOP Container | scoop | 572, 543.7 | kept as approximate legacy pin | Unnamed building (0.97) |
| pin-open-scoop-container-068 | SCOOP Container | scoop | 436.1, 475.9 | kept as approximate legacy pin | Yellow box #426 (1.05) |
| pin-open-scoop-container-131 | SCOOP Container | scoop | 501.2, 354.1 | kept as approximate legacy pin | Under the Bridge (2.57) |
| pin-open-scoop-container-211 | SCOOP Container | scoop | 470.2, 230.2 | kept as approximate legacy pin | — |
| pin-open-scoop-container-241 | SCOOP Container | scoop | 541.5, 444.2 | kept as approximate legacy pin | Scoop Crate (0.04) |
| pin-open-scoop-container-253 | SCOOP Container | scoop | 449.7, 498.2 | kept as approximate legacy pin | Scoop Crate (0.07) |
| pin-open-scoop-container-294 | SCOOP Container | scoop | 439.5, 485.2 | kept as approximate legacy pin | Scoop Crate (0.03) |
| pin-open-scoop-container-354 | SCOOP Container | scoop | 433.5, 226.7 | kept as approximate legacy pin | Manhunt - Hyde Island (0.75) |
| pin-open-scoop-container-356 | SCOOP Container | scoop | 421.6, 382.4 | kept as approximate legacy pin | Gang Execution (0.78) |
| pin-open-scoop-container-362 | SCOOP Container | scoop | 376.3, 520.9 | kept as approximate legacy pin | Gang Execution (1.37) |
| pin-open-scoop-container-384 | SCOOP Container | scoop | 442, 480.8 | kept as approximate legacy pin | Unnamed building (2.01) |
| pin-open-scoop-container-385 | SCOOP Container | scoop | 552.1, 526.8 | kept as approximate legacy pin | Container Crane #6 (2.18) |
| pin-open-scoop-container-423 | SCOOP Container | scoop | 468.5, 291.8 | kept as approximate legacy pin | Verdant Buccaneer (2.29) |
| pin-open-scoop-container-169 | Scoop Container - Explosives | scoop | 436.7, 494.8 | kept as approximate legacy pin | Safe (2.13) |
| pin-open-scoop-container-170 | Scoop Container - Train Yard | scoop | 445.3, 491.8 | kept as approximate legacy pin | Yellow box #544 (1.38) |
| pin-open-scoop-container-070 | SCOOP Container ($330) | scoop | 516.5, 505 | kept as approximate legacy pin | Watson Island Sea Port (1.79) |
| pin-open-scoop-container-081 | SCOOP Container ($332) | scoop | 353.5, 590.6 | kept as approximate legacy pin | Yellow box (water tower) (2.03) |
| pin-open-scoop-container-143 | SCOOP Container (3 bricks of cocaine) | scoop | 539.8, 523.1 | kept as approximate legacy pin | Unnamed building (1.65) |
| pin-open-scoop-container-347 | SCOOP Container (6th floor) | scoop | 484.2, 556.9 | kept as approximate legacy pin | Unnamed building (0.77) |
| pin-open-scoop-container-370 | SCOOP Container (airport) | scoop | 424.9, 536.7 | kept as approximate legacy pin | — |
| pin-open-scoop-container-375 | SCOOP Container (ammunition) | scoop | 291.8, 724.3 | kept as approximate legacy pin | Yellow box (fuel storage) (3.85) |
| pin-open-scoop-container-066 | SCOOP Container (back of the ship) | scoop | 547.7, 514 | kept as approximate legacy pin | Safe (1.59) |
| pin-open-scoop-container-097 | SCOOP Container (barge) | scoop | 470.8, 520 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-scoop-container-382 | SCOOP Container (beach) | scoop | 340.4, 259.5 | kept as approximate legacy pin | Scoop Crate (3.76) |
| pin-open-scoop-container-376 | SCOOP Container (beer) | scoop | 305, 721.8 | kept as approximate legacy pin | Radar Tower (3.18) |
| pin-open-scoop-container-179 | SCOOP Container (behind the barn) | scoop | 393.2, 378.8 | kept as approximate legacy pin | Revenant Gauntlet (0.55) |
| pin-open-scoop-container-389 | SCOOP Container (behind the pallets) | scoop | 571.9, 543.5 | kept as approximate legacy pin | Unnamed building (1.12) |
| pin-open-scoop-container-067 | SCOOP Container (Big Pine) | scoop | 347, 567.7 | kept as approximate legacy pin | Big Pine (3.06) |
| pin-open-scoop-container-200 | SCOOP Container (boat storage) | scoop | 526.5, 409.4 | kept as approximate legacy pin | Scoop Crate (2.39) |
| pin-open-scoop-container-381 | SCOOP Container (boat, other side) | scoop | 537.5, 513.7 | kept as approximate legacy pin | Unnamed building (1.18) |
| pin-open-scoop-container-008 | SCOOP Container (boat) | scoop | 277.7, 715.5 | kept as approximate legacy pin | — |
| pin-open-scoop-container-046 | SCOOP Container (boat) | scoop | 572.1, 543.1 | kept as approximate legacy pin | Unnamed building (1.56) |
| pin-open-scoop-container-380 | SCOOP Container (boat) | scoop | 536.5, 513.4 | kept as approximate legacy pin | Unnamed building (2.10) |
| pin-open-scoop-container-393 | SCOOP Container (boat) | scoop | 478.3, 460 | kept as approximate legacy pin | Unnamed building (1.70) |
| pin-open-scoop-container-349 | SCOOP Container (car park east of the cemetery) | scoop | 448.7, 581.6 | kept as approximate legacy pin | Mattress Madness (0.70) |
| pin-open-scoop-container-142 | SCOOP Container (chocolate bars) | scoop | 549.2, 527.2 | kept as approximate legacy pin | Scoop Crate (2.67) |
| pin-open-scoop-container-394 | SCOOP Container (cigars) | scoop | 411.9, 364.8 | kept as approximate legacy pin | — |
| pin-open-scoop-container-082 | SCOOP Container (construction site) | scoop | 294.2, 515.5 | kept as approximate legacy pin | Chariot Capri (1.50) |
| pin-open-scoop-container-346 | SCOOP Container (container ship deck) | scoop | 292.8, 366.1 | kept as approximate legacy pin | Unnamed building (0.91) |
| pin-open-scoop-container-140 | SCOOP Container (crane) | scoop | 548.2, 522 | kept as approximate legacy pin | Container Crane #8 (0.48) |
| pin-open-scoop-container-366 | SCOOP Container (Cuban Hermes) | scoop | 266, 364.7 | kept as approximate legacy pin | Container Crane (2) (1.43) |
| pin-open-scoop-container-371 | SCOOP Container (Duke 556) | scoop | 292.9, 710.4 | kept as approximate legacy pin | Mile Zero Air Station (2.42) |
| pin-open-scoop-container-124 | SCOOP Container (explosives) | scoop | 280, 715.5 | kept as approximate legacy pin | — |
| pin-open-scoop-container-368 | SCOOP Container (explosives) | scoop | 559.6, 502 | kept as approximate legacy pin | Construction Site (0.19) |
| pin-open-scoop-container-002 | SCOOP Container (garage) | scoop | 431.7, 708.8 | kept as approximate legacy pin | Death of Swallow - Blue (0.31) |
| pin-open-scoop-container-100 | SCOOP Container (gas station) | scoop | 413.6, 292.9 | kept as approximate legacy pin | Redshaw's Gasoline (0.95) |
| pin-open-scoop-container-123 | SCOOP Container (grenade launcher) | scoop | 282.2, 707.6 | kept as approximate legacy pin | Safe (1.70) |
| pin-open-scoop-container-365 | SCOOP Container (hangar entrance) | scoop | 396, 337.8 | kept as approximate legacy pin | Yellow box (crate by the red garage) (0.22) |
| pin-open-scoop-container-073 | SCOOP Container (impound) | scoop | 380, 523.5 | kept as approximate legacy pin | Manniken Stills - Standard (1.66) |
| pin-open-scoop-container-206 | SCOOP Container (island) | scoop | 457.5, 227.6 | kept as approximate legacy pin | — |
| pin-open-scoop-container-367 | SCOOP Container (lumber yard) | scoop | 383, 294.1 | kept as approximate legacy pin | Scoop Containers (2.82) |
| pin-open-scoop-container-361 | SCOOP Container (medical supplies) | scoop | 544.4, 442.6 | kept as approximate legacy pin | Vice City Portal: 04. LPL Substation (S) (1.34) |
| pin-open-scoop-container-126 | SCOOP Container (medkits) | scoop | 481.3, 287.5 | kept as approximate legacy pin | Novak Laurent Haute Grandeur - Platinum & Lacquered Blue (2.95) |
| pin-open-scoop-container-379 | SCOOP Container (military base) | scoop | 295.8, 692.4 | kept as approximate legacy pin | Yellow box (3.80) |
| pin-open-scoop-container-201 | SCOOP Container (Molotovs) | scoop | 498, 363.3 | kept as approximate legacy pin | ATM (Towable) (0.91) |
| pin-open-scoop-container-159 | Scoop Container (On Ship) | scoop | 534.6, 539.2 | kept as approximate legacy pin | Safe (3.42) |
| pin-open-scoop-container-364 | SCOOP Container (on top of containers) | scoop | 347.8, 538.7 | kept as approximate legacy pin | — |
| pin-open-scoop-container-182 | SCOOP Container (Peacock Estates) | scoop | 476.2, 588.6 | kept as approximate legacy pin | Unnamed building (0.71) |
| pin-open-scoop-container-135 | SCOOP Container (rare weapon) | scoop | 483.1, 296.8 | kept as approximate legacy pin | Sculptures: Mother Rushwood (1.37) |
| pin-open-scoop-container-069 | SCOOP Container (scissor lift) | scoop | 539.6, 518.1 | kept as approximate legacy pin | Scoop Crate (2.36) |
| pin-open-scoop-container-110 | SCOOP Container (Smokescreen Carbon RS) | scoop | 319.5, 387.8 | kept as approximate legacy pin | Stunt jump (2.53) |
| pin-open-scoop-container-372 | SCOOP Container (sticky bombs) | scoop | 287.5, 708.3 | kept as approximate legacy pin | Hangar (1.67) |
| pin-open-scoop-container-378 | SCOOP Container (sticky bombs) | scoop | 465.8, 618.9 | kept as approximate legacy pin | Scoop Crate (2.77) |
| pin-open-scoop-container-205 | SCOOP Container (top of the stack) | scoop | 271.1, 355.7 | kept as approximate legacy pin | Stunt jump (3.54) |
| pin-open-scoop-container-355 | SCOOP Container (train tracks) | scoop | 421.5, 412.5 | kept as approximate legacy pin | Scoop Containers (2.15) |
| pin-open-scoop-container-392 | SCOOP Container (under the office) | scoop | 386.4, 297.7 | kept as approximate legacy pin | Safe (0.23) |
| pin-open-scoop-container-146 | SCOOP Container (visible from the water) | scoop | 450, 251.6 | kept as approximate legacy pin | Meteorite Fragment (0.09) |
| pin-open-scoop-container-400 | SCOOP Container (warehouse entrance) | scoop | 421.8, 411.5 | kept as approximate legacy pin | Scoop Containers (1.14) |
| pin-open-scoop-container-056 | SCOOP Container (weapons) | scoop | 535.1, 500.9 | kept as approximate legacy pin | Fatstaks Dubsta (1.21) |
| pin-open-scoop-container-359 | SCOOP Container (yellow box and shovel) | scoop | 495.5, 374 | kept as approximate legacy pin | Unnamed building (1.64) |
| pin-open-scoop-container-120 | SCOOP Container (yellow ship, Crude Islands) | scoop | 248.5, 448.3 | kept as approximate legacy pin | Yellow box (phone box) #641 (1.73) |
| pin-open-scoop-container-121 | SCOOP Container (yellow ship, jewelry crate) | scoop | 247.7, 450.4 | kept as approximate legacy pin | Yellow box (phone box) #641 (0.59) |
| pin-open-scoop-container-322 | Scoop container(hard) | scoop | 481.8, 289.8 | kept as approximate legacy pin | Unnamed building (1.07) |
| pin-open-scoop-container-085 | SCOOP Containers (cargo ship) | scoop | 452.5, 488.4 | kept as approximate legacy pin | Yellow box (silo wall) (0.98) |
| pin-open-scoop-container-148 | SCOOP Containers (wasteland) | scoop | 538.8, 467.2 | kept as approximate legacy pin | Yellow box (on the barrels) (0.45) |
| pin-open-scoop-container-351 | SCOOP Crate | scoop | 424.7, 566.5 | kept as approximate legacy pin | — |
| pin-open-scoop-container-408 | SCOOP Crate | scoop | 452.1, 498.8 | kept as approximate legacy pin | Safe (0.43) |
| pin-open-scoop-container-413 | SCOOP Crate | scoop | 508.9, 445.4 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-scoop-container-422 | SCOOP Crate | scoop | 421.6, 560.4 | kept as approximate legacy pin | Right Wing's Truck - White (1.26) |
| pin-open-scoop-container-426 | SCOOP Crate | scoop | 483, 482.8 | kept as approximate legacy pin | Synthetics Lab - Crosstown 5 (0.87) |
| pin-open-scoop-container-350 | SCOOP Crate (barn) | scoop | 419.7, 278.3 | kept as approximate legacy pin | Animal Crackers: Strip Mine (3.82) |
| pin-open-scoop-container-403 | SCOOP Crate (behind the dumpsters) | scoop | 413.6, 607.2 | kept as approximate legacy pin | Unnamed building (1.26) |
| pin-open-scoop-container-420 | SCOOP Crate (blue bins) | scoop | 460, 510.3 | kept as approximate legacy pin | Unnamed building (1.05) |
| pin-open-scoop-container-397 | SCOOP Crate (by the hand truck) | scoop | 305.3, 725.8 | kept as approximate legacy pin | — |
| pin-open-scoop-container-421 | SCOOP Crate (By the Lumber Stacks) | scoop | 434.1, 595.1 | kept as approximate legacy pin | Unnamed building (1.83) |
| pin-open-scoop-container-388 | SCOOP Crate (by the water) | scoop | 457.2, 226.6 | kept as approximate legacy pin | — |
| pin-open-scoop-container-358 | SCOOP Crate (car parts) | scoop | 406.1, 582.6 | kept as approximate legacy pin | Boris - Gold (3.69) |
| pin-open-scoop-container-129 | SCOOP Crate (cigarettes) | scoop | 495.2, 469 | aliased to pin-open-scoop-container-412 (near-duplicate) | Bus stops (1.06) |
| pin-open-scoop-container-092 | SCOOP Crate (closed) | scoop | 472.6, 273.3 | kept as approximate legacy pin | Basketball hoops (0.59) |
| pin-open-scoop-container-153 | SCOOP Crate (cocaine) | scoop | 421.2, 307.3 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-scoop-container-090 | SCOOP Crate (drugs) | scoop | 478.5, 274.8 | kept as approximate legacy pin | Scoop Containers (1.76) |
| pin-open-scoop-container-377 | SCOOP Crate (first floor) | scoop | 477.7, 587.7 | kept as approximate legacy pin | Unnamed building (2.42) |
| pin-open-scoop-container-360 | SCOOP Crate (Flamingo Island seaplanes) | scoop | 543.7, 411.5 | kept as approximate legacy pin | Unnamed building (0.92) |
| pin-open-scoop-container-133 | SCOOP Crate (garage, jewelry) | scoop | 462.6, 491.9 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-scoop-container-399 | SCOOP Crate (hospital storage, by the drums) | scoop | 544.8, 444.3 | kept as approximate legacy pin | Rion Yapa - Navy Blue (1.44) |
| pin-open-scoop-container-414 | SCOOP Crate (inside a shipping container) | scoop | 402.6, 585.1 | kept as approximate legacy pin | Boris - Gold (2.34) |
| pin-open-scoop-container-415 | SCOOP Crate (loading bay) | scoop | 413.2, 548.5 | kept as approximate legacy pin | — |
| pin-open-scoop-container-418 | SCOOP Crate (No Parking shutters) | scoop | 466.8, 494 | kept as approximate legacy pin | Vanaro Shipping Terminal (0.93) |
| pin-open-scoop-container-427 | SCOOP Crate (Outside the Office) | scoop | 386.7, 297.8 | kept as approximate legacy pin | Stone Hills Sawmill (0.33) |
| pin-open-scoop-container-196 | SCOOP Crate (shed) | scoop | 443, 324 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-scoop-container-373 | SCOOP Crate (sniper ammo) | scoop | 286.5, 712.4 | kept as approximate legacy pin | Yellow box (Lazer hangar) (1.84) |
| pin-open-scoop-container-216 | SCOOP Crate (storage area) | scoop | 468.4, 485.9 | kept as approximate legacy pin | Diaz Dollar Store-J&M Multi Services-Liquor (0.16) |
| pin-open-scoop-container-404 | SCOOP Crate (store storeroom) | scoop | 313, 712.5 | kept as approximate legacy pin | Street Ambush (0.26) |
| pin-open-scoop-container-101 | SCOOP Crate (train wagon) | scoop | 461.4, 512.4 | kept as approximate legacy pin | Bus stops (1.24) |
| pin-open-scoop-container-079 | SCOOP Crate (warehouse) | scoop | 317.1, 403.4 | aliased to pin-open-scoop-container-410 (near-duplicate) | Unnamed building (0.05) |
| pin-open-scoop-container-386 | SCOOP Crate (warehouse) | scoop | 432.9, 493.5 | kept as approximate legacy pin | Buddy's Auto Scrap (0.59) |
| pin-open-scoop-container-391 | SCOOP Crates (2) | scoop | 249.4, 361.1 | kept as approximate legacy pin | Yellow box (small tin boxes) (1.39) |
| pin-open-scoop-container-406 | SCOOP Crates (2) | scoop | 494.6, 470.8 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-scoop-container-357 | SCOOP Wood Box (behind the cabin) | scoop | 433.9, 595.6 | kept as approximate legacy pin | Unnamed building (1.71) |
| pin-open-scoop-container-119 | SCOOP Wooden Box (back of the shop) | scoop | 312.2, 390.4 | kept as approximate legacy pin | Unnamed building (0.59) |
| pin-open-scoop-container-071 | Wooden Crate (cash) | scoop | 395, 532.5 | kept as approximate legacy pin | Yellow box (phone box, top floor) (0.77) |
| pin-open-easter-egg-266 | "No Bird Noises" Sign | secret | 269.6, 716.6 | kept as approximate legacy pin | Scoop Containers (0.93) |
| pin-open-easter-egg-259 | "The Wizards Ruin" Arcade Machine | secret | 564.3, 589 | kept as approximate legacy pin | Arcade machines (3.21) |
| pin-open-easter-egg-048 | #NoFlushers QR Code | secret | 332.1, 304.9 | kept as approximate legacy pin | Safe (0.12) |
| pin-open-easter-egg-059 | #NoFlushers QR Code (men's bathroom) | secret | 519.7, 355.9 | kept as approximate legacy pin | Yellow box (lifeguard tower) (2.76) |
| pin-open-easter-egg-090 | #NoFlushers QR Code (women's bathroom) | secret | 387.1, 445.7 | kept as approximate legacy pin | Emerald Springs Country Store (0.08) |
| pin-open-easter-egg-097 | #NoFlushers QR Code (Zenith gym) | secret | 486.4, 529.4 | kept as approximate legacy pin | Zenith (0.18) |
| pin-open-easter-egg-037 | #NoFlushers QR Code Flyer | secret | 556, 457.6 | kept as approximate legacy pin | Anthony Poke II - Deep Red (0.20) |
| pin-open-easter-egg-169 | #NoFlushers Sticker (locked men's room) | secret | 517.6, 421 | kept as approximate legacy pin | Capsule - Orange (1.08) |
| pin-open-easter-egg-086 | #SendBeer Sign | secret | 284.6, 633.9 | kept as approximate legacy pin | "Mariana Island" (0.47) |
| pin-open-easter-egg-277 | Abandoned Airboat | secret | 395.4, 637.1 | kept as approximate legacy pin | Skunk Ape Traces (3.35) |
| pin-open-easter-egg-017 | Abandoned Semi-Submersible | secret | 388.5, 655.8 | kept as approximate legacy pin | Abandoned Narco Sub (0.27) |
| pin-open-easter-egg-019 | Alien Encounter (abandoned building) | secret | 429.2, 641.7 | kept as approximate legacy pin | — |
| pin-open-easter-egg-278 | Alligator Attack Scene | secret | 451.8, 630.1 | kept as approximate legacy pin | Cocaine Flamingo (1.55) |
| pin-open-easter-egg-188 | Arthur Morgan Plushie | secret | 503, 395.2 | kept as approximate legacy pin | Frontier Mini Golf (0.26) |
| pin-open-easter-egg-253 | Beach Volleyball | secret | 264.6, 525.2 | kept as approximate legacy pin | Cocaine Flamingo (2.54) |
| pin-open-shipwreck-007 | Belpoint Strait | secret | 272.5, 540 | kept as approximate legacy pin | Ancient Bracelet (1.29) |
| pin-open-easter-egg-176 | Big Ball in a Tree | secret | 426.1, 310 | kept as approximate legacy pin | Meteorite Fragment (2.23) |
| pin-open-easter-egg-028 | Bird Cult Clue | secret | 260.9, 722.6 | kept as approximate legacy pin | Bird Shrine - Riquezas Keys (1.50) |
| pin-open-easter-egg-146 | Bird Cult Clue (Birdgate Hoax sign) | secret | 419.6, 641.1 | kept as approximate legacy pin | J.D. Wild - Standard (1.63) |
| pin-open-easter-egg-069 | Birthday Pizza Party | secret | 281.3, 710.9 | kept as approximate legacy pin | Yellow box (hangar) (2.93) |
| pin-open-easter-egg-257 | Black Cat Ritual | secret | 336.8, 305.1 | kept as approximate legacy pin | Curiosities: Pet Cemetery (0.80) |
| pin-open-shipwreck-003 | Bobcat Dive Site | secret | 288.6, 592.1 | kept as approximate legacy pin | Naval Hourglass (1.54) |
| pin-open-easter-egg-252 | Bodies at the Green Screen | secret | 261.9, 528.3 | kept as approximate legacy pin | Cocaine Flamingo (0.27) |
| pin-open-armor-spawn-001 | Body Armor | secret | 467.1, 484 | kept as approximate legacy pin | Katie K - Standard (1.51) |
| pin-open-armor-spawn-003 | Body Armor | secret | 424.5, 555.8 | kept as approximate legacy pin | — |
| pin-open-easter-egg-158 | Body Tied to a Plank | secret | 467.6, 699.8 | kept as approximate legacy pin | Sunken Helicopter (1.89) |
| pin-open-easter-egg-107 | Buddy? Check on Kyle | secret | 387.2, 386.9 | kept as approximate legacy pin | McKittrick Farm (0.70) |
| pin-open-easter-egg-066 | Burning House | secret | 337.9, 297.4 | kept as approximate legacy pin | Flamer - Red (1.00) |
| pin-open-easter-egg-318 | Burning House | secret | 345, 303.2 | kept as approximate legacy pin | Gang Execution (0.41) |
| pin-open-easter-egg-294 | Camp Hit by a Meteorite | secret | 414.3, 318.8 | kept as approximate legacy pin | Bear Encounter (1.34) |
| pin-open-easter-egg-203 | Camp with Dead Bodies | secret | 262.5, 527.8 | kept as approximate legacy pin | Cocaine Flamingo (0.25) |
| pin-open-easter-egg-071 | Caravan with Two Bodies | secret | 443.2, 263 | kept as approximate legacy pin | Quinton Allen - Bronze (0.06) |
| pin-open-easter-egg-105 | Cartel boat | secret | 286.1, 570.6 | kept as approximate legacy pin | — |
| pin-open-easter-egg-068 | Cloned Bodies Bunker | secret | 452.4, 250 | kept as approximate legacy pin | Meteorite Fragment (2.93) |
| pin-open-easter-egg-122 | Coin-Operated Telescope | secret | 428.9, 660 | kept as approximate legacy pin | Bay Viewing Scope (0.07) |
| pin-open-easter-egg-119 | Conspiracy Van | secret | 390.5, 257.9 | kept as approximate legacy pin | Yellow box (rail wagon) (2.77) |
| pin-open-easter-egg-072 | Cool Dog on a Jet Ski | secret | 415.5, 692.5 | kept as approximate legacy pin | — |
| pin-open-easter-egg-276 | Cool Dog's Camp | secret | 519.4, 342.8 | kept as approximate legacy pin | Jet Ski Dog Destination (0.06) |
| pin-open-easter-egg-296 | Cool Dog's Camp | secret | 222.1, 397 | kept as approximate legacy pin | Jet Ski Dog Destination (0.24) |
| pin-open-easter-egg-295 | Cool Dog's Jet Ski Ride | secret | 209.3, 407.9 | kept as approximate legacy pin | Meteorite Fragment (0.66) |
| pin-open-easter-egg-036 | Crab Lab Puzzle | secret | 388.2, 640.2 | kept as approximate legacy pin | Safe (0.32) |
| pin-open-easter-egg-116 | Crocodile in a Cupboard | secret | 405.3, 352.4 | kept as approximate legacy pin | Yellow box #784 (1.50) |
| pin-open-easter-egg-139 | Dead Biker (trail) | secret | 448.3, 273.8 | kept as approximate legacy pin | Cocaine (bag in the bushes) (0.85) |
| pin-open-easter-egg-209 | Dead Brother | secret | 430.5, 297.1 | kept as approximate legacy pin | Big Bucks Cap (0.32) |
| pin-open-easter-egg-130 | Dead Fish in the Toilet | secret | 363.6, 340.9 | kept as approximate legacy pin | Three Needles Recreational Area (0.16) |
| pin-open-easter-egg-062 | Dead Man Under the Bridge | secret | 373.7, 280.1 | kept as approximate legacy pin | Train Bridge (0.51) |
| pin-open-easter-egg-285 | Dead NoFlusher | secret | 361.2, 643.3 | kept as approximate legacy pin | Curiosities: NoFlusher Homestead (1.32) |
| pin-open-easter-egg-168 | Decomposing Cow | secret | 479.4, 322.5 | kept as approximate legacy pin | Tyson Brooks - Standard (2.96) |
| pin-open-easter-egg-100 | Disco-Potty | secret | 310.8, 570.6 | kept as approximate legacy pin | — |
| pin-open-easter-egg-031 | Dog Family | secret | 474.9, 653.9 | kept as approximate legacy pin | Jet Ski Dog Destination (0.36) |
| pin-open-easter-egg-179 | Dog's Hidden Den | secret | 576.7, 450.1 | kept as approximate legacy pin | La Cabine (1.39) |
| pin-open-easter-egg-268 | Dr. Merle Returns | secret | 490.7, 496.6 | kept as approximate legacy pin | NINE1NINE Bar (0.11) |
| pin-open-easter-egg-001 | Easter Egg: "He Must Be Found" | secret | 404.5, 648.5 | kept as approximate legacy pin | Unnamed building (2.64) |
| pin-open-easter-egg-002 | Easter Egg: Fisherwoman Swallowed by a Python | secret | 385.7, 629.9 | kept as approximate legacy pin | Brianna Blue - Deep Red (2.17) |
| pin-open-hidden-package-018 | Easter Egg: Giant Grab | secret | 387.9, 639.6 | kept as approximate legacy pin | Giant Crab: Research Station (0.44) |
| pin-open-easter-egg-007 | Easter Egg: Killer Whale | secret | 514.6, 562.7 | kept as approximate legacy pin | Vice City Oceanarium (0.64) |
| pin-open-easter-egg-006 | Easter Egg: Lucia Possessed | secret | 305.6, 496.1 | kept as approximate legacy pin | Temner Technologies (0.49) |
| pin-open-hidden-package-105 | Easter Egg: Porn Studio Basement | secret | 394.2, 380.3 | kept as approximate legacy pin | Sapphire - Bronze (0.25) |
| pin-open-hidden-package-022 | Easter Egg: QR Code (NoFlushers) | secret | 481.8, 637.7 | kept as approximate legacy pin | Captain Kreuks - Maroon (0.88) |
| pin-open-easter-egg-192 | Easter Egg: QR Code (NoFlushers) | secret | 368.3, 429.8 | kept as approximate legacy pin | Meteorite Fragment (2.22) |
| pin-open-easter-egg-004 | Easter Egg: Skunk Ape Attack Video | secret | 400.4, 639.6 | kept as approximate legacy pin | — |
| pin-open-easter-egg-009 | Easter Egg: SOS Phone Video | secret | 284.9, 634.8 | kept as approximate legacy pin | Meteorite Fragment (0.44) |
| pin-open-easter-egg-299 | Exploding Pumpkins Shooting Range | secret | 336.8, 453.7 | kept as approximate legacy pin | Informal Target Practice (1.88) |
| pin-open-easter-egg-319 | Ferris Wheel Date | secret | 512.6, 508.1 | kept as approximate legacy pin | Dock Ring (0.18) |
| pin-open-easter-egg-263 | Flipped Boat with Scratch Marks | secret | 477.6, 643.7 | kept as approximate legacy pin | — |
| pin-open-easter-egg-279 | Forest Grave | secret | 329.8, 466.8 | kept as approximate legacy pin | Unnamed building (3.30) |
| pin-open-easter-egg-099 | Four Horses Monument (globe) | secret | 328.9, 339.4 | kept as approximate legacy pin | The Monument of Leonidan Supremacy (0.58) |
| pin-open-easter-egg-198 | Friday the 13th Machete | secret | 335.5, 508.6 | kept as approximate legacy pin | Meteorite Fragment (1.29) |
| pin-open-easter-egg-242 | Garage Server Farm | secret | 521.4, 366 | kept as approximate legacy pin | Safe (0.26) |
| pin-open-easter-egg-042 | Ghost (foggy road) | secret | 425.9, 276.9 | kept as approximate legacy pin | Haunted Road (0.56) |
| pin-open-easter-egg-134 | Ghost Bombay Cat | secret | 334.3, 299.7 | kept as approximate legacy pin | Stone Hill Cafe Shop (0.63) |
| pin-open-easter-egg-101 | Ghost Cat | secret | 339.6, 297.3 | kept as approximate legacy pin | Abandoned Church (0.27) |
| pin-open-easter-egg-133 | Ghost Cat Meow | secret | 335.2, 301.5 | kept as approximate legacy pin | Harold Toye - Silver (0.64) |
| pin-open-easter-egg-219 | Glory Souls II Poster | secret | 486.1, 468.2 | kept as approximate legacy pin | Christel - Deep Red (0.38) |
| pin-open-easter-egg-111 | Gnomes and Action Figures (billboard) | secret | 317.2, 408.3 | kept as approximate legacy pin | President Blunt - Red (0.25) |
| pin-open-easter-egg-311 | Go-Kart Crash | secret | 257.1, 526.6 | kept as approximate legacy pin | — |
| pin-open-easter-egg-313 | Green and Purple Bikes | secret | 425.4, 276.2 | kept as approximate legacy pin | Haunted Road (0.47) |
| pin-open-easter-egg-063 | Hanging Body with Alligators | secret | 388.5, 634.4 | kept as approximate legacy pin | — |
| pin-open-easter-egg-061 | Harmless Crocodiles (riverbank) | secret | 373.8, 651.3 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (2.70) |
| pin-open-easter-egg-316 | Herbie Watches You Flush Graffiti | secret | 376, 735.3 | kept as approximate legacy pin | Drunk on a Police Car (1.08) |
| pin-open-easter-egg-043 | Hyde Island Kidnap Challenge | secret | 432.3, 247.7 | kept as approximate legacy pin | — |
| pin-open-easter-egg-174 | Inflatable Dangers | secret | 400.6, 622.6 | kept as approximate legacy pin | Skunk Ape Traces (0.71) |
| pin-open-easter-egg-154 | Influencer Gym | secret | 481.4, 324.7 | kept as approximate legacy pin | Tyson Brooks - Standard (0.14) |
| pin-open-easter-egg-050 | Invincible Stalker | secret | 429.9, 700.4 | kept as approximate legacy pin | Thelma - Standard (0.54) |
| pin-open-easter-egg-308 | Island of Debris | secret | 270, 615.6 | kept as approximate legacy pin | — |
| pin-open-easter-egg-131 | Jurassic Park Explorer | secret | 477.3, 313.5 | kept as approximate legacy pin | Police Raid (2.02) |
| pin-kenton-hub | Kenton Shipwreck Dive Hub | secret | 395, 695 | kept as approximate legacy pin | Bottle 2 (0.33) |
| pin-open-easter-egg-260 | Kraken with a Boat | secret | 544.2, 594.8 | kept as approximate legacy pin | Kraken and sailboat (0.26) |
| pin-open-easter-egg-273 | Ledger on Mattia's Yacht | secret | 523.3, 458.4 | kept as approximate legacy pin | Unnamed building (3.43) |
| pin-open-easter-egg-218 | Leonida Gay Guide Farmer | secret | 328.6, 348.4 | kept as approximate legacy pin | Yellow box (flower cart) (0.43) |
| pin-open-easter-egg-113 | Leviathan Bones | secret | 288.2, 609.7 | kept as approximate legacy pin | — |
| pin-open-easter-egg-079 | Leviathan Graffiti | secret | 312.7, 706.8 | kept as approximate legacy pin | Shoreman Ships (0.40) |
| pin-open-hidden-package-107 | Lickable Frog | secret | 395.6, 469.7 | kept as approximate legacy pin | Unique Swamp Alligator (1.64) |
| pin-open-easter-egg-228 | LISTEN + LOOK UP Graffiti | secret | 263.2, 722.6 | kept as approximate legacy pin | Cocaine Flamingo (3.11) |
| pin-open-easter-egg-041 | Locked-up Bear | secret | 384.5, 423.5 | kept as approximate legacy pin | Black Bear Cafe (0.94) |
| pin-open-easter-egg-309 | Lovers' Spot | secret | 427.4, 308 | kept as approximate legacy pin | Even Death Can't Part Us & One Life, One Love (0.90) |
| pin-open-easter-egg-191 | Makeshift Rooftop Mini Golf | secret | 288.7, 509.6 | kept as approximate legacy pin | La Costa (0.66) |
| pin-open-easter-egg-080 | Man Underwater (Kraken sculpture) | secret | 588.4, 566.2 | kept as approximate legacy pin | Kraken Sculpture (0.80) |
| pin-open-easter-egg-160 | Mannequin Town | secret | 393, 279.3 | kept as approximate legacy pin | Lavinia - Purple (0.17) |
| pin-open-easter-egg-141 | Marshland Gym | secret | 367.8, 632.2 | kept as approximate legacy pin | — |
| pin-sec-tank | Mile Zero Air Base (Rhino Tank) | secret | 294.9, 711.8 | kept as approximate legacy pin | Mile Zero Air Station (0.40) |
| pin-open-easter-egg-205 | Mine Entrance | secret | 418.7, 293 | kept as approximate legacy pin | "Mount Redhill" (1.99) |
| pin-open-easter-egg-314 | Missing Pets Posters | secret | 344, 294.2 | kept as approximate legacy pin | Tusi Taufua - Green (0.28) |
| pin-open-easter-egg-098 | Mushroom Trip | secret | 467.6, 291.7 | kept as approximate legacy pin | Verdant Buccaneer (2.47) |
| pin-open-easter-egg-235 | Musical Road | secret | 473.5, 319.3 | kept as approximate legacy pin | Yellow box (in front of the house) (3.43) |
| pin-open-easter-egg-155 | Mutant Crocodile | secret | 262.2, 521.3 | kept as approximate legacy pin | — |
| pin-open-easter-egg-172 | Mutant Crocodile | secret | 452.4, 635.8 | kept as approximate legacy pin | Stunt jump (2.61) |
| pin-open-easter-egg-310 | Mutilated Cow Carcass | secret | 479.3, 322.6 | kept as approximate legacy pin | Tyson Brooks - Standard (2.95) |
| pin-open-easter-egg-117 | Mysterious Hotel Sewer | secret | 382.1, 280.7 | kept as approximate legacy pin | Train Tunnel (2.15) |
| pin-open-easter-egg-038 | Mysterious Purple Drank | secret | 492.6, 489.1 | kept as approximate legacy pin | Big House (0.64) |
| pin-open-easter-egg-264 | Mystery Dead Deer | secret | 265.2, 720.9 | kept as approximate legacy pin | Scoop Containers (3.29) |
| pin-open-easter-egg-250 | Nancy Buchanan's House | secret | 369.8, 277.2 | kept as approximate legacy pin | — |
| pin-open-easter-egg-291 | Nude Beach | secret | 523.2, 359.1 | kept as approximate legacy pin | Seaside Meditation (1.37) |
| pin-open-easter-egg-189 | Nude Party Beach House | secret | 511.5, 490.9 | kept as approximate legacy pin | Unnamed building (2.57) |
| pin-open-shipwreck-001 | Nuestra Señora de la Ética Laxa | secret | 411, 745.9 | aliased to pin-open-underwater-023 (near-duplicate) | Golden Chalice (0.59) |
| pin-open-shipwreck-005 | Nuestra Señora Lujuriosa | secret | 424.6, 728.5 | aliased to pin-open-underwater-015 (near-duplicate) | Jade-Lobe Tankard (0.75) |
| pin-open-easter-egg-181 | Old Lady Phone Sex | secret | 522.6, 374.1 | kept as approximate legacy pin | Pool - Sands Of Time (0.24) |
| pin-open-easter-egg-272 | Party Porta Potty | secret | 368.7, 572.8 | kept as approximate legacy pin | — |
| pin-open-easter-egg-171 | Peewees Letters Reward | secret | 469.6, 423.4 | kept as approximate legacy pin | Burning Car Crash (0.57) |
| pin-open-easter-egg-060 | Phone with an Attack Video (small camp) | secret | 259.9, 525.6 | kept as approximate legacy pin | Cocaine Flamingo (3.13) |
| pin-open-easter-egg-173 | Photo of Ulfsstaðr | secret | 350.6, 497.7 | kept as approximate legacy pin | Gang Execution (0.96) |
| pin-open-easter-egg-121 | Pizza on the Roof (Breaking Bad reference) | secret | 405.6, 381.4 | kept as approximate legacy pin | Basketball hoops (0.41) |
| pin-open-easter-egg-118 | Plane With a Crocodile Mouth | secret | 324.1, 588.3 | kept as approximate legacy pin | Scoop Crate (0.24) |
| pin-open-easter-egg-212 | Platypus Sister Ship | secret | 489.5, 295.4 | kept as approximate legacy pin | Safe (0.23) |
| pin-open-easter-egg-144 | Police Cat | secret | 329.6, 347.4 | kept as approximate legacy pin | Red Apple Orchard (0.19) |
| pin-open-easter-egg-214 | Pool Slide | secret | 301, 485.7 | kept as approximate legacy pin | Fort Acid (0.37) |
| pin-open-easter-egg-223 | President Russo Connection | secret | 452.8, 262.5 | kept as approximate legacy pin | Arcade machines (0.46) |
| pin-open-easter-egg-210 | President Russo Memorial | secret | 576.1, 451.2 | kept as approximate legacy pin | Basketball hoops (1.99) |
| pin-open-easter-egg-248 | Protest in Chalk | secret | 469.5, 314.5 | kept as approximate legacy pin | 247 Gas - Millport (1.60) |
| pin-open-easter-egg-303 | Python Poachers' Camp | secret | 375, 645 | kept as approximate legacy pin | — |
| pin-open-easter-egg-220 | QR Code (#NoFlushers, Adventure Golf bathroom) | secret | 391.1, 489.8 | kept as approximate legacy pin | Adventure Golf Desk Deli (0.40) |
| pin-open-easter-egg-298 | Raccoon Gathering | secret | 374.3, 519.5 | kept as approximate legacy pin | Safe (0.33) |
| pin-open-easter-egg-163 | Ragdoll the Cat | secret | 485.5, 468.5 | kept as approximate legacy pin | Lev Volkov - Bronze (0.17) |
| pin-open-easter-egg-315 | Research Hollow Earth Graffiti | secret | 481.1, 637.8 | kept as approximate legacy pin | Captain Kreuks - Maroon (0.28) |
| pin-open-easter-egg-271 | Rotting Cow | secret | 365.6, 418.2 | kept as approximate legacy pin | — |
| pin-open-easter-egg-070 | Satanic Room (Benson Real Estate office) | secret | 333.8, 299.7 | kept as approximate legacy pin | Stone Hill Cafe Shop (0.18) |
| pin-open-easter-egg-035 | Saw Easter Egg | secret | 425.7, 233.6 | kept as approximate legacy pin | Meteorite Fragment (0.57) |
| pin-open-easter-egg-297 | Scared Killer's Hideout | secret | 237.8, 496.5 | kept as approximate legacy pin | Meteorite Fragment (0.39) |
| pin-open-easter-egg-232 | Scott Storch at the Piano | secret | 573.2, 476.5 | kept as approximate legacy pin | The Atoll (0.05) |
| pin-open-easter-egg-261 | Serial Killer Victim #3 | secret | 295.1, 402 | kept as approximate legacy pin | Unnamed building (3.35) |
| pin-open-easter-egg-147 | Sex Robots (shipping container) | secret | 382.6, 498.2 | kept as approximate legacy pin | Scoop Crate (1.63) |
| pin-open-easter-egg-052 | Sex Toy Shed | secret | 396.6, 378.9 | kept as approximate legacy pin | Sapphire - Bronze (2.62) |
| pin-open-easter-egg-289 | Sex Toys and Cameras | secret | 448.7, 292.2 | kept as approximate legacy pin | Safe (0.43) |
| pin-open-easter-egg-251 | Sex Toys by the Dumpsters | secret | 449.5, 340.2 | kept as approximate legacy pin | Containers (3.89) |
| pin-open-easter-egg-265 | Shark Attack Victim | secret | 577.9, 563.9 | kept as approximate legacy pin | Yellow box (bucket and spade) (3.92) |
| pin-open-easter-egg-236 | Skunk Ape Graffiti | secret | 333.1, 595.8 | kept as approximate legacy pin | Scoop Crate (0.64) |
| pin-open-easter-egg-323 | Skunk Ape Graffiti | secret | 392.3, 594 | kept as approximate legacy pin | Unnamed building (0.88) |
| pin-open-easter-egg-152 | Skydiving Accident | secret | 407.7, 317 | kept as approximate legacy pin | Unnamed building (2.80) |
| pin-open-easter-egg-187 | Sperm Whale | secret | 532.3, 295.2 | kept as approximate legacy pin | — |
| pin-open-easter-egg-073 | St. Lucia Lighthouse Ghosts | secret | 532.4, 314.2 | aliased to pin-open-waink-landmark-007 (near-duplicate) | Landmarks: St. Lucia Lighthouse (0.33) |
| pin-open-easter-egg-076 | Stranded Hovercraft | secret | 223.3, 402 | kept as approximate legacy pin | — |
| pin-open-easter-egg-095 | Teenage Mutant Ninja Turtles Reference | secret | 470.9, 295.4 | kept as approximate legacy pin | The Ratster - Maroon (0.12) |
| pin-open-easter-egg-103 | Telefon call | secret | 430.1, 298.7 | kept as approximate legacy pin | 11:59 (Dawson Dam) (1.11) |
| pin-open-easter-egg-185 | Tenebrae Lux: Break the Fourth Wall | secret | 322.9, 665.4 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-easter-egg-196 | Terrible Tim | secret | 319.2, 670.9 | kept as approximate legacy pin | — |
| pin-open-easter-egg-282 | The Dildo Grave | secret | 439.5, 583.3 | kept as approximate legacy pin | Renata Vasquez - Silver (3.65) |
| pin-open-easter-egg-145 | The Freedom Raft | secret | 176.8, 699.8 | kept as approximate legacy pin | — |
| pin-open-easter-egg-075 | The Ghost Ship | secret | 548.2, 309.8 | kept as approximate legacy pin | — |
| pin-open-easter-egg-293 | The Simulation Is Real Graffiti | secret | 295.9, 480.7 | kept as approximate legacy pin | Unnamed building (2.59) |
| pin-open-easter-egg-093 | The Voice in the Tall Grass | secret | 466.1, 390 | kept as approximate legacy pin | — |
| pin-open-easter-egg-057 | Tommy Vercetti? (vineyard) | secret | 407.2, 345 | kept as approximate legacy pin | Paradise Wines Vineyard Bar (0.33) |
| pin-open-easter-egg-258 | Tony Montana in the Window | secret | 237.7, 496 | kept as approximate legacy pin | Meteorite Fragment (0.66) |
| pin-open-easter-egg-184 | Torture Room (hammer and saw) | secret | 506.9, 415.2 | kept as approximate legacy pin | Vice City Casino (0.47) |
| pin-open-easter-egg-281 | Toxic Waste Dump | secret | 408.9, 669.5 | kept as approximate legacy pin | Stunt jump (3.98) |
| pin-open-easter-egg-206 | Trapped Yorkshire Terrier (Midway Motel) | secret | 448.2, 393.5 | kept as approximate legacy pin | Delord Nathan Alford - Standard (0.19) |
| pin-open-easter-egg-195 | Treatment Room 03 | secret | 572.2, 462.4 | kept as approximate legacy pin | Lethal By Design (0.54) |
| pin-open-easter-egg-304 | Tree Huggers Protest | secret | 462.7, 310.2 | kept as approximate legacy pin | — |
| pin-sec-ufo | UFO Abduction Site (2:00 AM+) | secret | 321, 376.2 | kept as approximate legacy pin | Easy Inn Motel (0.06) |
| pin-open-easter-egg-288 | UFO Watchers' Observation Room | secret | 426.2, 644.7 | kept as approximate legacy pin | — |
| pin-open-easter-egg-280 | Undaunted Yacht Massacre | secret | 277, 587.9 | kept as approximate legacy pin | Meteorite Fragment (2.49) |
| pin-open-easter-egg-104 | Underwater Base | secret | 237.6, 723.5 | kept as approximate legacy pin | Safe (underwater facility) (0.46) |
| pin-open-easter-egg-321 | Underwater Ruins | secret | 345, 670.2 | kept as approximate legacy pin | Atlantis ruins (0.80) |
| pin-sec-vcia | VCIA Boarding Bridge Jet | secret | 437.5, 536.1 | kept as approximate legacy pin | VCIA Control Tower (0.12) |
| pin-open-easter-egg-085 | Vice City Portal: Final Step | secret | 462.9, 625.5 | aliased to pin-open-vice-city-portal-014 (near-duplicate) | Power Station North (1.32) |
| pin-open-easter-egg-081 | Vice City Portal: Step 1 | secret | 430.1, 700.1 | aliased to pin-open-vice-city-portal-001 (near-duplicate) | Thelma - Standard (0.84) |
| pin-open-easter-egg-326 | Watch Guard Logbook (Mount Kalaga) | secret | 416.3, 289.8 | kept as approximate legacy pin | Malena - Pink (0.31) |
| pin-open-easter-egg-327 | Watch Guard Logbook (Switchback) | secret | 432.2, 315.5 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-easter-egg-114 | Wrecked Muscle Car (Sid Thompson's house) | secret | 343.7, 294 | kept as approximate legacy pin | DriveShaft Gauntlet (0.08) |
| pin-sr-rodgers | Rodgers Ranch Range (24 Golds) | shooting | 362, 392 | kept as approximate legacy pin | — |
| pin-gtadb-l7135 | 24/7 Gas Station | shop | 407.1, 424.6 | kept as approximate legacy pin | 247 Gas - Emerald Springs (0.08) |
| pin-gtadb-l6187 | 24/7 Supermarket | shop | 406.5, 423.9 | kept as approximate legacy pin | 247 - Emerald Springs (0.09) |
| pin-gtadb-l3307 | Bargain World Thrift Store | shop | 313.1, 425.5 | kept as approximate legacy pin | Arcade machines (0.34) |
| pin-gtadb-l333 | Down the Hatch | shop | 408.2, 719.5 | kept as approximate legacy pin | Marina (0.02) |
| pin-gtadb-l5853 | Florence & Co Jewelers | shop | 425, 369.2 | aliased to pin-open-smash-n-grab-035 (near-duplicate) | Florence & Co. (0.09) |
| pin-gtadb-l371 | Hamlet Thrift | shop | 430.3, 624.3 | kept as approximate legacy pin | Treasured Trash (0.11) |
| pin-gtadb-l7449 | Henry J Edwards Airport | shop | 330.6, 590.1 | kept as approximate legacy pin | Gang Execution (3.09) |
| pin-gtadb-l6359 | The Jewelry Place | shop | 424.9, 488.3 | aliased to pin-open-smash-n-grab-015 (near-duplicate) | The Jewelry Place (0.10) |
| pin-gtadb-l5832 | Wyatt Motors | shop | 427.8, 386.4 | aliased to pin-open-garage-006 (near-duplicate) | Pay 'n' Spray - Ambrosia (0.22) |
| pin-open-smash-n-grab-024 | Covgari | smash | 502.6, 439.8 | aliased to pin-gtadb-l6390 (near-duplicate) | Covgari (0.33) |
| pin-open-smash-n-grab-016 | Crown Jewels | smash | 424, 489.5 | aliased to pin-gtadb-l6358 (near-duplicate) | Crown Jewels (0.16) |
| pin-open-smash-n-grab-029 | Legendary Custom Jewelry | smash | 561.3, 504.8 | aliased to pin-gtadb-l6257 (near-duplicate) | Legendary Custom Jewelry (0.43) |
| pin-open-smash-n-grab-009 | Pawn City | smash | 466.8, 530.7 | aliased to pin-gtadb-l1009 (near-duplicate) | Pawn Shop (0.24) |
| pin-open-smash-n-grab-021 | Pawn Stash | smash | 492.6, 460.2 | aliased to pin-gtadb-l910 (near-duplicate) | Unnamed building (0.13) |
| pin-open-smash-n-grab-011 | Richardson Jewelry & Diamonds | smash | 490.9, 515.1 | aliased to pin-gtadb-l7163 (near-duplicate) | Unnamed building (0.28) |
| pin-open-smash-n-grab-031 | Skala | smash | 508.1, 388 | aliased to pin-gtadb-l6348 (near-duplicate) | Skala (0.26) |
| pin-open-smash-n-grab-002 | Timeless Peculiars | smash | 359.5, 619.1 | aliased to pin-gtadb-l7196 (near-duplicate) | Timeless Peculiars (0.22) |
| pin-open-ahol-street-art-051 | Ahol Street Art: Armchair 11 | street_art | 568.7, 506.1 | kept as approximate legacy pin | ATM (Towable) (0.37) |
| pin-st-key-lento-e | Stunt Jump: Key Lento Bridge (East) | stunt | 444, 682 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-st-key-lento-w | Stunt Jump: Key Lento Bridge (West) | stunt | 416, 690 | kept as approximate legacy pin | — |
| pin-st-lake-leonida-nw | Stunt Jump: Lake Leonida Lock (NW) | stunt | 422, 356 | kept as approximate legacy pin | — |
| pin-st-mile-zero-s | Stunt Jump: Mile Zero Air Station (South) | stunt | 298, 726 | kept as approximate legacy pin | — |
| pin-st-saltrock | Stunt Jump: Saltrock Bridge | stunt | 468, 656 | kept as approximate legacy pin | Stunt jump (2.38) |
| pin-st-tequesta-park | Stunt Jump: Tequesta Park | stunt | 492, 552 | kept as approximate legacy pin | Unnamed building (1.03) |
| pin-st-vcia-concourse | Stunt Jump: VCIA Concourse | stunt | 444, 544 | kept as approximate legacy pin | Unnamed building (2.78) |
| pin-open-stunt-jump-086 | VCIA North Central Gate Stunt Jump | stunt | 426.6, 515 | kept as approximate legacy pin | Autograph (1.63) |
| pin-open-target-deck-001 | Target Deck 1: Adrenal Glands and Venison | target_deck | 405, 313 | kept as approximate legacy pin | Mount Kalaga (0.21) |
| pin-open-target-deck-010 | Target Deck 10: Musk Glands and Gator Skin | target_deck | 450, 364 | kept as approximate legacy pin | Lake Leonida (0.31) |
| pin-open-target-deck-011 | Target Deck 11: Iguana Glands and Turtle Meat | target_deck | 421, 611 | kept as approximate legacy pin | Stunt jump (1.13) |
| pin-open-target-deck-012 | Target Deck 12: Rare Pelts and Rarer Glands | target_deck | 378, 448 | kept as approximate legacy pin | Weed (treehouse) (2.07) |
| pin-open-target-deck-002 | Target Deck 2: Hog Endocrine Glands | target_deck | 402, 276 | kept as approximate legacy pin | Top Fun Drones (Moreau) (0.50) |
| pin-open-target-deck-003 | Target Deck 3: Cane Toad Venom Glands | target_deck | 393, 461 | kept as approximate legacy pin | Swamp Meditation (0.27) |
| pin-open-target-deck-004 | Target Deck 4 | target_deck | 402, 413 | kept as approximate legacy pin | Stunt jump (0.11) |
| pin-open-target-deck-005 | Target Deck 5 | target_deck | 356, 567 | kept as approximate legacy pin | Safe (3.75) |
| pin-open-target-deck-006 | Target Deck 6 | target_deck | 409, 670 | kept as approximate legacy pin | — |
| pin-open-target-deck-007 | Target Deck 7 | target_deck | 395, 345 | kept as approximate legacy pin | Broken-Down Car (1.38) |
| pin-open-target-deck-008 | Target Deck 8 | target_deck | 475, 312 | kept as approximate legacy pin | Unnamed building (1.23) |
| pin-open-target-deck-009 | Target Deck 9 | target_deck | 316, 551 | kept as approximate legacy pin | — |
| pin-open-hunting-062 | Unique Coyote (Bret's request) | target_deck | 463.1, 396.4 | kept as approximate legacy pin | — |
| pin-open-hunting-091 | Unique Panther (Bret's request) | target_deck | 248.1, 528.6 | kept as approximate legacy pin | — |
| pin-open-hunting-063 | Unique White Fox (Bret's request) | target_deck | 362.9, 426.6 | kept as approximate legacy pin | — |
| pin-open-treasure-009 | Ancient Bracelet (under the sea base) | treasure | 540.3, 338.4 | kept as approximate legacy pin | Meteorite Fragment (0.89) |
| pin-open-treasure-002 | Nuestra Señora de la Ética Laxa Treasure | treasure | 409.2, 743.5 | kept as approximate legacy pin | Ancient Snuff Box (2.82) |
| pin-open-treasure-001 | Nuestra Señora de la Noche Treasure 1/7 | treasure | 426.4, 743.6 | kept as approximate legacy pin | — |
| pin-open-easter-egg-051 | Aquatic Bones | underwater | 278.4, 603.5 | kept as approximate legacy pin | Aquatic Bones (3.30) |
| pin-open-easter-egg-024 | Burg Facility 3 | underwater | 212, 409.5 | kept as approximate legacy pin | Meteorite Fragment (3.13) |
| pin-open-easter-egg-023 | Burg Facility 4 | underwater | 273.8, 659.8 | kept as approximate legacy pin | Meteorite Fragment (0.77) |
| pin-open-easter-egg-021 | Burg Facility 5 | underwater | 463.8, 725.1 | kept as approximate legacy pin | Meteorite Fragment (3.48) |
| pin-open-easter-egg-053 | Freighter Wreck | underwater | 474.1, 700.7 | kept as approximate legacy pin | — |
| pin-uw-leviathan | Underwater: Aquatic Bones (Leviathan Skeleton) | underwater | 318, 632 | kept as approximate legacy pin | — |
| pin-uw-bobcat-carcass | Underwater: Bobcat Key Carcass (Meteorite) | underwater | 306, 616 | kept as approximate legacy pin | Meteorite Fragment (2.71) |
| pin-uw-burg-1 | Underwater: Burg Facility 1 (Safe + Meteorite) | underwater | 268, 716 | kept as approximate legacy pin | Scoop Containers (2.53) |
| pin-open-underwater-008 | Urca de Santa Sierra | underwater | 453.5, 732.2 | aliased to pin-open-shipwreck-006 (near-duplicate) | Brass Spyglass (0.37) |
| pin-vlt-shorefront-ob | ShoreFront — Ocean Beach | vault | 563.6, 472 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-vehicle-spawn-004 | '55 Stainer (Ultimate Edition) | vehicle | 573.8, 492.4 | kept as approximate legacy pin | Ocean View Hotel (1.20) |
| pin-open-wyman-car-007 | '64 Mamba GT part 1/4 | vehicle | 356.5, 436.9 | kept as approximate legacy pin | Thien Trinh - Silver (0.84) |
| pin-open-wyman-car-008 | '64 Mamba GT part 2/4 | vehicle | 430, 384 | kept as approximate legacy pin | Safe (1.01) |
| pin-open-wyman-car-009 | '64 Mamba GT part 3/4 | vehicle | 405.4, 251.1 | kept as approximate legacy pin | Stunt jump (0.42) |
| pin-open-wyman-car-010 | '64 Mamba GT part 4/4 | vehicle | 390.9, 366.3 | kept as approximate legacy pin | Stunt jump (1.18) |
| pin-open-vehicle-spawn-188 | '65 Albany Buccaneer | vehicle | 503.9, 447 | kept as approximate legacy pin | Bus stops (1.00) |
| pin-open-vehicle-request-018 | '67 Transgressor (Wyman's request) | vehicle | 311.1, 375.8 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-wyman-car-001 | '67 Transgressor part 1/3 | vehicle | 308.6, 394.5 | kept as approximate legacy pin | Stunt jump (0.52) |
| pin-open-wyman-car-002 | '67 Transgressor part 2/3 | vehicle | 311.2, 375.9 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-wyman-car-003 | '67 Transgressor part 3/3 | vehicle | 311.1, 427.4 | kept as approximate legacy pin | Mailbox (0.73) |
| pin-open-wyman-car-004 | '70 Riata part 1/3 | vehicle | 424.7, 705.8 | kept as approximate legacy pin | Unnamed building (0.54) |
| pin-open-wyman-car-005 | '70 Riata part 2/3 | vehicle | 315.9, 712.4 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-wyman-car-006 | '70 Riata part 3/3 | vehicle | 431.2, 653.3 | kept as approximate legacy pin | Electric chargers (2.17) |
| pin-open-vehicle-spawn-244 | '90 Willard Lasso | vehicle | 468.2, 584.5 | kept as approximate legacy pin | Cocaine Flamingo (0.55) |
| pin-open-standout-vehicle-118 | '95 Bison 900 | vehicle | 310.4, 423.8 | kept as approximate legacy pin | Cocaine Flamingo (0.18) |
| pin-open-vehicle-spawn-215 | Airboat | vehicle | 356.9, 640.7 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-041 | Airgator Airboat 09 | vehicle | 393.5, 626.8 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-280 | Airgator Airboat 09 | vehicle | 398, 632.5 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-415 | Airgator Airboat 09 | vehicle | 384.9, 663.7 | kept as approximate legacy pin | Curiosities: Dead Sharks (1.74) |
| pin-open-vehicle-spawn-473 | Airgator Airboat 09 | vehicle | 408.3, 663 | kept as approximate legacy pin | Drug Camp (2.73) |
| pin-open-vehicle-spawn-661 | Airgator Airboat 09 | vehicle | 384, 652.8 | kept as approximate legacy pin | Unnamed building (0.68) |
| pin-open-standout-vehicle-218 | Airgator Big Game Airboat | vehicle | 408.7, 464.9 | kept as approximate legacy pin | The Chomp Stop (1.51) |
| pin-open-standout-vehicle-079 | Airgator Dr Sheehan's Airboat | vehicle | 389.4, 640.2 | kept as approximate legacy pin | Scoop Containers (0.81) |
| pin-open-standout-vehicle-213 | Airgator Kowaachobee Airboat | vehicle | 392.8, 460.6 | kept as approximate legacy pin | Swamp Meditation (0.40) |
| pin-open-standout-vehicle-043 | Airgator Naughty Boy Airboat | vehicle | 394, 471.2 | kept as approximate legacy pin | Unique Swamp Alligator (2.33) |
| pin-open-standout-vehicle-207 | Airgator Will O' The Wisp Airboat | vehicle | 393.5, 450.9 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-019 | Akane (custom paint job) | vehicle | 452.3, 682 | kept as approximate legacy pin | Unnamed building (0.67) |
| pin-open-vehicle-spawn-075 | Albany '77 Manana | vehicle | 497.9, 457.5 | kept as approximate legacy pin | Pay 'n' Spray - Stockyard (0.37) |
| pin-open-standout-vehicle-275 | Albany Booty Bang Cavalcade | vehicle | 480, 595.7 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-vehicle-spawn-416 | Albany Buccaneer '65 | vehicle | 491.5, 461.8 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-vehicle-spawn-521 | Albany Buccaneer '65 | vehicle | 442.9, 680.2 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-vehicle-spawn-562 | Albany Buccaneer '65 | vehicle | 480.7, 475.2 | kept as approximate legacy pin | Yellow box (workshop) (0.26) |
| pin-open-vehicle-spawn-608 | Albany Buccaneer '65 | vehicle | 434.3, 617.3 | kept as approximate legacy pin | Safe (1.01) |
| pin-open-vehicle-spawn-431 | Albany Cavalcade XL | vehicle | 468.2, 486.2 | kept as approximate legacy pin | Geographies of Trash - Tires (0.27) |
| pin-open-standout-vehicle-246 | Albany Cereza Manana | vehicle | 572.8, 498.6 | kept as approximate legacy pin | Bobby Hurricane's (0.63) |
| pin-open-standout-vehicle-298 | Albany Cuban Hermes | vehicle | 266.8, 365 | kept as approximate legacy pin | Container Crane (2) (1.33) |
| pin-open-vehicle-spawn-375 | Albany DeVanity '59 | vehicle | 474.3, 513.7 | kept as approximate legacy pin | Farmacia (0.39) |
| pin-open-vehicle-spawn-455 | Albany DeVanity '59 | vehicle | 477.2, 500.6 | kept as approximate legacy pin | Unnamed building (0.88) |
| pin-open-vehicle-spawn-209 | Albany Devanity '59 (lowrider) | vehicle | 542.5, 470.8 | kept as approximate legacy pin | Safe (0.14) |
| pin-open-vehicle-spawn-086 | Albany Devanity (1959) | vehicle | 440.7, 688.2 | kept as approximate legacy pin | Unnamed building (0.95) |
| pin-open-standout-vehicle-017 | Albany Driveshaft Devanity | vehicle | 435, 328.7 | kept as approximate legacy pin | Great Uncle Sam - Blue (0.08) |
| pin-open-vehicle-spawn-318 | Albany Emperor '85 | vehicle | 447.2, 571.1 | kept as approximate legacy pin | Mario - Standard (2.68) |
| pin-open-vehicle-spawn-133 | Albany Emperor ('85) | vehicle | 310.8, 408.4 | kept as approximate legacy pin | Burnout Scooters (0.63) |
| pin-open-vehicle-spawn-361 | Albany Hermes '50 | vehicle | 416.3, 622.6 | kept as approximate legacy pin | Scoop Containers (0.23) |
| pin-open-vehicle-spawn-497 | Albany Hermes '50 | vehicle | 503.7, 451.7 | kept as approximate legacy pin | Attempted Carjacking (0.90) |
| pin-open-vehicle-spawn-158 | Albany Manana | vehicle | 526.2, 469.1 | kept as approximate legacy pin | Unnamed building (0.40) |
| pin-open-vehicle-spawn-275 | Albany Manana '77 | vehicle | 509.9, 398.9 | kept as approximate legacy pin | Unnamed building (0.44) |
| pin-open-vehicle-spawn-135 | Albany Manana ('77) | vehicle | 308.5, 418.7 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-vehicle-spawn-231 | Albany Manana (Scarface car) | vehicle | 527.4, 506.8 | kept as approximate legacy pin | Unnamed building (0.54) |
| pin-open-standout-vehicle-243 | Albany Narcos Cavalcade | vehicle | 506.4, 497.6 | kept as approximate legacy pin | Jagua Club Lounge (1.06) |
| pin-open-vehicle-spawn-272 | Albany Primo | vehicle | 411.9, 468.8 | kept as approximate legacy pin | ATM (Towable) (1.80) |
| pin-open-vehicle-spawn-636 | Albany Primo | vehicle | 475.6, 491 | kept as approximate legacy pin | Unnamed building (0.83) |
| pin-open-vehicle-spawn-182 | Albany Primo (wreck) | vehicle | 313, 370.9 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-standout-vehicle-299 | Albany Sunrise Emperor | vehicle | 499.7, 441.8 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-standout-vehicle-304 | Ambergris Torlan | vehicle | 523.6, 413.6 | kept as approximate legacy pin | Unnamed building (2.55) |
| pin-open-vehicle-spawn-211 | Annis '90 Elegy | vehicle | 487.4, 466.2 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-standout-vehicle-008 | Annis '95 Hellion | vehicle | 447.4, 284 | kept as approximate legacy pin | Electric chargers (1.13) |
| pin-open-vehicle-spawn-259 | Annis Elegy | vehicle | 470.4, 529.8 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-vehicle-spawn-057 | Annis Elegy '90 | vehicle | 530.5, 498.3 | kept as approximate legacy pin | Unnamed building (0.63) |
| pin-open-vehicle-spawn-159 | Annis Elegy '90 | vehicle | 476.1, 469.3 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-vehicle-spawn-432 | Annis Elegy '90 | vehicle | 420.3, 710.3 | kept as approximate legacy pin | Mobility Scooter Robber (0.83) |
| pin-open-vehicle-spawn-440 | Annis Elegy '90 | vehicle | 427.8, 623.4 | kept as approximate legacy pin | Cocaine Flamingo (0.28) |
| pin-open-vehicle-spawn-447 | Annis Elegy '90 | vehicle | 449.4, 485.9 | kept as approximate legacy pin | Synthetics Lab - Balsero 2 (0.73) |
| pin-open-vehicle-spawn-162 | Annis Elegy '90 (wreck) | vehicle | 490.2, 468.4 | kept as approximate legacy pin | Caledonia Boulevard Garage (0.88) |
| pin-open-standout-vehicle-116 | Annis Elegy (Drift) | vehicle | 301.4, 433.9 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-vehicle-spawn-532 | Annis Hellion '95 | vehicle | 347.8, 287.2 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-292 | Annis Pixel Elegy | vehicle | 294.4, 515.8 | kept as approximate legacy pin | Chariot Capri (1.84) |
| pin-open-standout-vehicle-223 | Annis Venturas BLVD Elegy | vehicle | 491, 468.8 | kept as approximate legacy pin | Caledonia Boulevard Garage (0.12) |
| pin-open-standout-vehicle-324 | Apocalypse Stallion | vehicle | 422, 360.9 | kept as approximate legacy pin | Under the Bridge (2.58) |
| pin-open-vehicle-spawn-137 | Ascot Paragon | vehicle | 536.8, 401.8 | kept as approximate legacy pin | Cocaine Flamingo (0.73) |
| pin-open-vehicle-spawn-179 | Ascot Paragon | vehicle | 300.8, 519 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-vehicle-spawn-319 | Ascot Paragon | vehicle | 528.5, 470 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-vehicle-spawn-359 | Ascot Paragon | vehicle | 283.5, 488.2 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-vehicle-spawn-449 | Ascot Paragon | vehicle | 280.5, 494.6 | kept as approximate legacy pin | Unnamed building (0.46) |
| pin-open-vehicle-spawn-560 | Ascot Paragon | vehicle | 309.1, 497.3 | kept as approximate legacy pin | Better Bread (0.99) |
| pin-open-vehicle-spawn-626 | Ascot Paragon | vehicle | 477.7, 599.6 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-vehicle-spawn-226 | Ascot Paragon (garage) | vehicle | 542.2, 495.2 | kept as approximate legacy pin | Unnamed building (0.89) |
| pin-open-standout-vehicle-311 | Avalanche Supervolito | vehicle | 484.9, 538 | kept as approximate legacy pin | Helipad in Tequesta (0.15) |
| pin-open-standout-vehicle-306 | Beast Chino | vehicle | 452.9, 292.9 | kept as approximate legacy pin | Badge - Gold (0.58) |
| pin-open-vehicle-spawn-112 | Benefactor Dubsta | vehicle | 541, 492.3 | kept as approximate legacy pin | Safe (0.11) |
| pin-open-vehicle-spawn-379 | Benefactor Dubsta | vehicle | 356.9, 436.5 | kept as approximate legacy pin | Thien Trinh - Silver (0.64) |
| pin-open-vehicle-spawn-482 | Benefactor Dubsta | vehicle | 355.9, 602.5 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-vehicle-request-017 | Benefactor Dubsta (Randy's request) | vehicle | 569.7, 524.2 | kept as approximate legacy pin | Unnamed building (1.91) |
| pin-open-standout-vehicle-128 | Benefactor Gilded Dubsta | vehicle | 530.7, 497.4 | kept as approximate legacy pin | Safe (0.21) |
| pin-open-vehicle-spawn-143 | Benefactor Lagoon Schafter | vehicle | 560.1, 478.4 | kept as approximate legacy pin | Scoop Containers (0.13) |
| pin-open-standout-vehicle-205 | Benefactor Red Queen Dubsta | vehicle | 525, 442.2 | kept as approximate legacy pin | Safe (0.16) |
| pin-open-standout-vehicle-124 | Benefactor Schafter V12 | vehicle | 313.7, 396 | kept as approximate legacy pin | Unnamed building (1.09) |
| pin-open-vehicle-spawn-670 | Benefactor Schafter V12 | vehicle | 314.3, 404.1 | kept as approximate legacy pin | Corrupt Police Shakedown (0.68) |
| pin-open-vehicle-spawn-084 | Benefactor Schutzen | vehicle | 527.2, 471.2 | kept as approximate legacy pin | Unnamed building (0.76) |
| pin-open-vehicle-spawn-129 | Benefactor Schutzen | vehicle | 514.3, 474.3 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-vehicle-spawn-312 | Benefactor Spiritz | vehicle | 503.8, 572.8 | kept as approximate legacy pin | Landmarks: Courtland Park Stadium (0.58) |
| pin-open-vehicle-spawn-120 | Benefactor Spritz | vehicle | 530.4, 388.5 | kept as approximate legacy pin | Lowrider Boomazoom (1.23) |
| pin-open-vehicle-spawn-333 | Benefactor Spritz | vehicle | 369.2, 610.3 | kept as approximate legacy pin | Unnamed building (0.82) |
| pin-open-vehicle-spawn-621 | Benefactor Spritz | vehicle | 526.6, 385.6 | kept as approximate legacy pin | Unnamed building (1.06) |
| pin-open-vehicle-request-010 | BF '77 Bandito (Moses' request) | vehicle | 402.3, 456.2 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-126 | BF '77 Bandito (Stars and Stripes) | vehicle | 274.3, 404.6 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-332 | BF Bandito '77 | vehicle | 363.6, 587.8 | kept as approximate legacy pin | Cocaine Flamingo (0.57) |
| pin-open-standout-vehicle-077 | BF Blood Moon Bandito | vehicle | 413.6, 621.9 | kept as approximate legacy pin | Unnamed building (2.63) |
| pin-open-standout-vehicle-309 | BF Muckspreader Bandito | vehicle | 420.5, 622.6 | kept as approximate legacy pin | Scoop Containers (0.23) |
| pin-open-standout-vehicle-019 | BF Sludge Wraith Injection | vehicle | 395.2, 352.5 | kept as approximate legacy pin | Train Bridge (1.96) |
| pin-open-vehicle-spawn-420 | Blade 500 | vehicle | 555.7, 516.7 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-vehicle-spawn-650 | Blade 500 | vehicle | 524.2, 467.8 | kept as approximate legacy pin | Crowex Ambassador - Diamonds & Gold (1.06) |
| pin-open-standout-vehicle-111 | Blazing Mallard | vehicle | 327.5, 587.7 | kept as approximate legacy pin | Gang Execution (0.89) |
| pin-open-vehicle-spawn-229 | BMX (on the lawn) | vehicle | 308.4, 421.2 | kept as approximate legacy pin | Unnamed building (0.42) |
| pin-open-vehicle-spawn-021 | Bombora S23 | vehicle | 437.6, 684.5 | kept as approximate legacy pin | Ashes of Glory (0.93) |
| pin-open-vehicle-spawn-033 | Bombora S23 CCS | vehicle | 356.6, 225.7 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-034 | Bombora S23 CCS | vehicle | 373.7, 218.2 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-012 | Bombora S23 CS (Boat) | vehicle | 304.8, 540.9 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-414 | Bottcher Buzzard (military) | vehicle | 370.8, 724.5 | kept as approximate legacy pin | Maroon Key Helipad (0.18) |
| pin-open-standout-vehicle-162 | Bottcher Meteor Duster | vehicle | 374.2, 336.7 | kept as approximate legacy pin | Scoop Crate (0.89) |
| pin-open-vehicle-spawn-224 | Bottom Duster (biplane) | vehicle | 425.7, 645.3 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-127 | Bravado '69 Gauntlet (HWL YEAH) | vehicle | 474.7, 473.3 | kept as approximate legacy pin | Unnamed building (0.64) |
| pin-open-standout-vehicle-239 | Bravado Acid Youga | vehicle | 300.3, 486 | kept as approximate legacy pin | Pool tables (0.22) |
| pin-open-standout-vehicle-183 | Bravado Allegiance Dorado | vehicle | 427.4, 384.5 | kept as approximate legacy pin | Big Joe's Auto Glow (1.02) |
| pin-open-vehicle-spawn-156 | Bravado Aphid | vehicle | 485.3, 466.2 | kept as approximate legacy pin | Police Drug Bust (0.47) |
| pin-open-vehicle-spawn-390 | Bravado Aphid | vehicle | 479.5, 596 | kept as approximate legacy pin | Unnamed building (0.58) |
| pin-open-vehicle-spawn-486 | Bravado Aphid | vehicle | 491.2, 505.5 | kept as approximate legacy pin | Bus stops (0.60) |
| pin-open-vehicle-spawn-017 | Bravado Banshee | vehicle | 303.5, 423.8 | kept as approximate legacy pin | Racing Challenge: Gellhorn Raceway - Dragway Trial (1.74) |
| pin-open-standout-vehicle-138 | Bravado Banshee | vehicle | 284, 497.3 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-vehicle-spawn-076 | Bravado Banshee | vehicle | 407.8, 346.4 | kept as approximate legacy pin | Paradise Wines Vineyards (1.09) |
| pin-open-vehicle-spawn-212 | Bravado Banshee | vehicle | 425.1, 623.6 | kept as approximate legacy pin | Vice City Portal: 11. LPL Substation (B) (1.50) |
| pin-open-vehicle-spawn-283 | Bravado Banshee | vehicle | 294.7, 493.4 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-vehicle-spawn-308 | Bravado Banshee | vehicle | 520.1, 390 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-vehicle-spawn-325 | Bravado Banshee | vehicle | 348.7, 619.2 | kept as approximate legacy pin | Unnamed building (0.89) |
| pin-open-vehicle-spawn-373 | Bravado Banshee | vehicle | 521.6, 366.2 | kept as approximate legacy pin | Safe (0.54) |
| pin-open-vehicle-spawn-637 | Bravado Banshee | vehicle | 279.7, 491 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-vehicle-spawn-446 | Bravado Bison | vehicle | 448.8, 423.8 | kept as approximate legacy pin | Tactical Outlet Guns (0.16) |
| pin-open-vehicle-spawn-536 | Bravado Bison | vehicle | 383.4, 589.6 | kept as approximate legacy pin | Cone Castle (0.33) |
| pin-open-vehicle-spawn-544 | Bravado Bison | vehicle | 409.8, 511.6 | kept as approximate legacy pin | Scoop Containers (0.83) |
| pin-open-standout-vehicle-004 | Bravado Bison 1800 | vehicle | 433.8, 264.2 | kept as approximate legacy pin | Safe (0.36) |
| pin-open-vehicle-spawn-326 | Bravado Bison 1800 Police | vehicle | 336, 552.9 | kept as approximate legacy pin | Under the Bridge (3.33) |
| pin-open-vehicle-spawn-545 | Bravado Bison 1800 Police | vehicle | 454.1, 315.6 | kept as approximate legacy pin | Yellow box in Lummox County #36 (1.71) |
| pin-open-vehicle-spawn-422 | Bravado Bison 3800 | vehicle | 300.8, 391.1 | kept as approximate legacy pin | Unnamed building (0.60) |
| pin-open-vehicle-spawn-254 | Bravado Bison 900 '95 | vehicle | 324.9, 407.4 | kept as approximate legacy pin | Tattoo Magazine - Gellhorn (0.93) |
| pin-open-vehicle-spawn-480 | Bravado Bison 900 '95 | vehicle | 392.4, 667.2 | kept as approximate legacy pin | Laki Maivia - Bronze (0.54) |
| pin-open-vehicle-spawn-572 | Bravado Bison 900 '95 | vehicle | 375.5, 274.4 | kept as approximate legacy pin | Pills Stash (by the railway) (3.43) |
| pin-open-vehicle-spawn-384 | Bravado Bison 900 '95 (lifted) | vehicle | 439.9, 491.2 | kept as approximate legacy pin | Gunrunner Kamacho (0.56) |
| pin-open-vehicle-spawn-185 | Bravado bison 900 (1995) (wreck) | vehicle | 365.5, 287.1 | kept as approximate legacy pin | Haunted Road (0.95) |
| pin-open-vehicle-spawn-549 | Bravado Buffalo '07 | vehicle | 303.2, 436.1 | kept as approximate legacy pin | Golf Carts (1.13) |
| pin-open-standout-vehicle-308 | Bravado Bullion Gauntlet | vehicle | 485.7, 289.6 | kept as approximate legacy pin | Scoop Containers (0.34) |
| pin-open-standout-vehicle-024 | Bravado Circles of Hell Youga | vehicle | 313.7, 375.2 | kept as approximate legacy pin | 1. Circles of Hell House (0.11) |
| pin-open-standout-vehicle-026 | Bravado Copperheads Gauntlet | vehicle | 431.6, 379.6 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-vehicle-spawn-458 | Bravado Dorado (stripped) | vehicle | 339, 448.1 | kept as approximate legacy pin | Bear Encounter (0.85) |
| pin-open-standout-vehicle-284 | Bravado DriveShaft Banshee | vehicle | 420.2, 622.3 | kept as approximate legacy pin | Scoop Containers (0.34) |
| pin-open-standout-vehicle-047 | Bravado Elven Queen Youga | vehicle | 300.3, 485.4 | kept as approximate legacy pin | Pool tables (0.54) |
| pin-open-vehicle-spawn-195 | Bravado Gauntlet (for sale) | vehicle | 343.8, 293.8 | kept as approximate legacy pin | DriveShaft Gauntlet (0.24) |
| pin-open-vehicle-spawn-337 | Bravado Gauntlet Custom '69 | vehicle | 338, 300.4 | kept as approximate legacy pin | Attempted Carjacking (0.64) |
| pin-open-vehicle-spawn-342 | Bravado Gauntlet Custom '69 | vehicle | 415.5, 713.5 | kept as approximate legacy pin | Unnamed building (0.44) |
| pin-open-vehicle-spawn-405 | Bravado Gauntlet Custom '69 | vehicle | 489.7, 475.8 | kept as approximate legacy pin | ATM (Towable) (0.10) |
| pin-open-vehicle-spawn-570 | Bravado Gauntlet Custom '69 | vehicle | 314.4, 709.7 | kept as approximate legacy pin | Unnamed building (0.44) |
| pin-open-vehicle-spawn-641 | Bravado Gauntlet Custom '69 | vehicle | 483, 470.1 | kept as approximate legacy pin | Unnamed building (0.70) |
| pin-open-vehicle-spawn-652 | Bravado Gauntlet Custom '69 | vehicle | 498.6, 598.6 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-vehicle-spawn-118 | Bravado Gauntlet Hellfire | vehicle | 441.3, 682.4 | kept as approximate legacy pin | Unnamed building (0.60) |
| pin-open-vehicle-spawn-102 | Bravado Gauntlet Hellfire | vehicle | 421.5, 716.5 | kept as approximate legacy pin | Cocaine Flamingo (0.16) |
| pin-open-vehicle-spawn-278 | Bravado Gauntlet Hellfire | vehicle | 422.7, 709.2 | kept as approximate legacy pin | Shrimp & Save (1.46) |
| pin-open-vehicle-spawn-303 | Bravado Gauntlet Hellfire | vehicle | 501.5, 466 | kept as approximate legacy pin | Unnamed building (0.81) |
| pin-open-vehicle-spawn-323 | Bravado Gauntlet Hellfire | vehicle | 454.3, 574.9 | kept as approximate legacy pin | Unnamed building (0.54) |
| pin-open-vehicle-spawn-351 | Bravado Gauntlet Hellfire | vehicle | 502.2, 455.1 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-vehicle-spawn-581 | Bravado Gauntlet Hellfire | vehicle | 573.1, 464.5 | kept as approximate legacy pin | Y Hotel Rentals (1.19) |
| pin-open-vehicle-spawn-618 | Bravado Gauntlet Hellfire | vehicle | 560.3, 469.3 | kept as approximate legacy pin | Roadside Arrest (0.17) |
| pin-open-vehicle-spawn-629 | Bravado Gauntlet Hellfire | vehicle | 289.4, 509.8 | kept as approximate legacy pin | La Costa (0.77) |
| pin-open-vehicle-spawn-140 | Bravado Gauntlet Hellfire (modified) | vehicle | 304.3, 427.1 | kept as approximate legacy pin | Unnamed building (1.15) |
| pin-open-vehicle-spawn-363 | Bravado Gauntlet Hellfire (Police) | vehicle | 547.7, 443.4 | kept as approximate legacy pin | Rion Yapa - Navy Blue (1.70) |
| pin-open-vehicle-spawn-169 | Bravado Gauntlet Hellfire (under the house) | vehicle | 442.2, 695.8 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-vehicle-spawn-265 | Bravado Gauntlet Hellfire (unmarked) | vehicle | 352.6, 465.2 | kept as approximate legacy pin | Unnamed building (2.32) |
| pin-open-standout-vehicle-281 | Bravado King of Swing Youga | vehicle | 386.3, 610.2 | kept as approximate legacy pin | Unnamed building (0.83) |
| pin-open-standout-vehicle-258 | Bravado Love Fist Youga | vehicle | 434.6, 515.1 | kept as approximate legacy pin | Autograph Hangar 2 (1.00) |
| pin-open-standout-vehicle-097 | Bravado Swamp Blaster | vehicle | 387.2, 621.5 | kept as approximate legacy pin | Skunk Ape: Cottonmouth Lake Trail (0.47) |
| pin-open-vehicle-spawn-166 | Bravado Swamp Blaster | vehicle | 384.8, 591.8 | kept as approximate legacy pin | The Cherry Popper (1.13) |
| pin-open-vehicle-spawn-424 | Bravado Swamp Blaster | vehicle | 381.4, 481.8 | kept as approximate legacy pin | Unnamed building (0.91) |
| pin-open-standout-vehicle-012 | Bravado Third Eye Youga | vehicle | 338.6, 298.7 | kept as approximate legacy pin | Attempted Carjacking (1.57) |
| pin-open-standout-vehicle-013 | Bravado Third Eye Youga | vehicle | 336.7, 299.8 | kept as approximate legacy pin | Yellow box (back porch) (0.35) |
| pin-open-standout-vehicle-082 | Bravado Tropic Dawn Youga | vehicle | 447, 689.5 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-vehicle-spawn-646 | Bravado Youga '74 | vehicle | 473.4, 509.6 | kept as approximate legacy pin | Julian Cruz - Gold (0.44) |
| pin-open-vehicle-spawn-123 | Bravado Youga ('74) | vehicle | 309.4, 415.1 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-vehicle-spawn-315 | Bravado Youga XL '79 | vehicle | 374.8, 729 | kept as approximate legacy pin | Femi-Nemesis - Bronze (1.86) |
| pin-open-vehicle-spawn-395 | Bravado Youga XL '79 | vehicle | 567.8, 489.1 | kept as approximate legacy pin | Cocaine (two half bricks) (0.19) |
| pin-open-vehicle-spawn-546 | Brute B3000 Excavator | vehicle | 531.9, 479.1 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-vehicle-spawn-588 | Brute B3000 Excavator | vehicle | 351, 577.2 | kept as approximate legacy pin | Tower Stash (1.38) |
| pin-open-standout-vehicle-021 | Brute Boxville | vehicle | 522.5, 368.1 | kept as approximate legacy pin | Unnamed building (1.23) |
| pin-open-standout-vehicle-067 | Brute Cherry Popper Boxville | vehicle | 385.2, 591.1 | kept as approximate legacy pin | The Cherry Popper (0.73) |
| pin-open-vehicle-spawn-172 | Brute Taco Truck | vehicle | 416.4, 718.3 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-standout-vehicle-291 | Brute Tiny Frank's Boxville | vehicle | 427.7, 702.2 | kept as approximate legacy pin | Unnamed building (0.84) |
| pin-open-vehicle-spawn-184 | Bucket Truck | vehicle | 439.1, 693.3 | kept as approximate legacy pin | Missing Wife (0.24) |
| pin-open-standout-vehicle-266 | Buckingham Atlantic Volatus | vehicle | 452.2, 522.8 | kept as approximate legacy pin | Unnamed building (0.73) |
| pin-open-standout-vehicle-176 | Buckingham Black Dragon Maverick | vehicle | 486.6, 374.5 | kept as approximate legacy pin | Scoop Crate (0.86) |
| pin-open-standout-vehicle-197 | Buckingham Cellerica Shamal | vehicle | 464.2, 401.9 | kept as approximate legacy pin | Randy Vehicle: Ascot Paragon (3.32) |
| pin-open-vehicle-spawn-485 | Buckingham DH-7 Iron Mule | vehicle | 296, 732.8 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-300 | Buckingham Diamond Jubilee | vehicle | 280.6, 500.4 | kept as approximate legacy pin | Unnamed building (1.02) |
| pin-open-standout-vehicle-265 | Buckingham Dragonfly Volatus | vehicle | 497.3, 519.5 | kept as approximate legacy pin | Helipad in Vice City (0.06) |
| pin-open-standout-vehicle-289 | Buckingham GILF Windsor | vehicle | 280.2, 495 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-vehicle-spawn-331 | Buckingham Jubilee | vehicle | 528.7, 466.7 | kept as approximate legacy pin | Unnamed building (0.68) |
| pin-open-vehicle-spawn-426 | Buckingham Jubilee | vehicle | 538.4, 498.5 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-vehicle-spawn-461 | Buckingham Jubilee | vehicle | 477.1, 421.6 | kept as approximate legacy pin | Palm Deluxe Motel (0.40) |
| pin-open-vehicle-spawn-593 | Buckingham Jubilee | vehicle | 459.7, 413.1 | kept as approximate legacy pin | — |
| pin-open-vehicle-request-025 | Buckingham Jubilee (Randy's request) | vehicle | 494.3, 466.2 | kept as approximate legacy pin | Status Auto Resort (0.64) |
| pin-open-standout-vehicle-256 | Buckingham Love Fist Shamal | vehicle | 434.3, 514.9 | kept as approximate legacy pin | Autograph Hangar 2 (0.68) |
| pin-open-vehicle-spawn-073 | Buckingham Maverick | vehicle | 390.1, 661.4 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-348 | Buckingham Maverick | vehicle | 420.2, 372.7 | kept as approximate legacy pin | Ambrosia Medical Center Helipad (0.36) |
| pin-open-vehicle-spawn-555 | Buckingham Maverick | vehicle | 546.6, 410.4 | kept as approximate legacy pin | Unnamed building (2.19) |
| pin-open-vehicle-spawn-217 | Buckingham Maverick (helipad) | vehicle | 316.5, 718.2 | kept as approximate legacy pin | Southwind Helipad (0.17) |
| pin-open-vehicle-spawn-268 | Buckingham Maverick (Lacewing) | vehicle | 487.4, 488.2 | kept as approximate legacy pin | Helipad in Crosstown (0.20) |
| pin-open-vehicle-spawn-025 | Buckingham SuperVolito | vehicle | 450.4, 623.2 | kept as approximate legacy pin | T.H. Powerstation Helipad (0.30) |
| pin-open-vehicle-spawn-630 | Buckingham SuperVolito | vehicle | 485.6, 560.2 | kept as approximate legacy pin | The Borough Condominiums (0.14) |
| pin-open-vehicle-spawn-147 | Buckingham SuperVolito (helicopter) | vehicle | 483.6, 510.2 | kept as approximate legacy pin | Helipad in Little Cuba (0.14) |
| pin-open-standout-vehicle-147 | Buckingham Swift | vehicle | 246.2, 448.9 | kept as approximate legacy pin | Helipad in Kelly County #2 (0.03) |
| pin-open-vehicle-spawn-320 | Buckingham Swift | vehicle | 496, 536.8 | kept as approximate legacy pin | Helipad in Vice-Dale County #4 (0.19) |
| pin-open-vehicle-spawn-125 | Buckingham Swift (rooftop helipad) | vehicle | 573.9, 522.2 | kept as approximate legacy pin | Helipad in Dalton Island (0.06) |
| pin-open-vehicle-spawn-389 | Buckingham Valkyrie | vehicle | 298.7, 710.9 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-633 | Buckingham Valkyrie | vehicle | 559.4, 500.2 | kept as approximate legacy pin | Vice Beach Police Station Helipad (0.38) |
| pin-open-standout-vehicle-009 | Buckingham Volatus | vehicle | 453.9, 285.1 | kept as approximate legacy pin | Helipad in Lummox County (0.12) |
| pin-open-vehicle-spawn-317 | Buckingham Volatus | vehicle | 496.8, 538.7 | kept as approximate legacy pin | Helipad in Vice-Dale County #5 (0.17) |
| pin-open-vehicle-spawn-313 | Buckingham Volatus | vehicle | 469.6, 577.3 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-vehicle-spawn-394 | Buckingham Volatus | vehicle | 273.8, 452 | kept as approximate legacy pin | Coast Guard Helipad (Port Gellhorn) (0.24) |
| pin-open-vehicle-spawn-109 | Buckingham Windsor Cabrio | vehicle | 541.9, 492.2 | kept as approximate legacy pin | Safe (0.95) |
| pin-open-vehicle-spawn-090 | Buckingham Windsor Drop | vehicle | 531.1, 499.5 | kept as approximate legacy pin | Unnamed building (1.12) |
| pin-open-vehicle-spawn-476 | Buckingham Windsor Drop | vehicle | 459.2, 410.9 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-523 | Buckingham Windsor Drop | vehicle | 517.7, 359.7 | kept as approximate legacy pin | Chibuike Bello - Gold (0.27) |
| pin-open-vehicle-spawn-616 | Buckingham Windsor Drop | vehicle | 516.1, 400.8 | kept as approximate legacy pin | Emma Croydon - Silver (0.61) |
| pin-open-vehicle-request-024 | Buckingham Windsor Drop (Randy's request) | vehicle | 495.1, 466.3 | kept as approximate legacy pin | Status Auto Resort (0.22) |
| pin-open-vehicle-spawn-015 | Buzzard (helicopter) | vehicle | 283.2, 411.3 | kept as approximate legacy pin | Port Gellhorn Helipad (0.07) |
| pin-open-standout-vehicle-219 | Calder Dot Matrix Dibnah | vehicle | 525.6, 465.5 | kept as approximate legacy pin | Pool tables (0.54) |
| pin-open-standout-vehicle-273 | Calder Mosaic Dibnah | vehicle | 561.6, 564.1 | kept as approximate legacy pin | Unnamed building (1.17) |
| pin-open-standout-vehicle-270 | Calder Ocean Pearl CB69 | vehicle | 493.7, 548.2 | kept as approximate legacy pin | Unnamed building (2.04) |
| pin-open-standout-vehicle-139 | Candyman Scorcher | vehicle | 307.7, 399.7 | kept as approximate legacy pin | Sarena's Bargain Store (0.29) |
| pin-open-vehicle-spawn-406 | Canis '82 Crawler | vehicle | 394.7, 673.5 | kept as approximate legacy pin | Jet Ski Dog Destination (2.47) |
| pin-open-vehicle-spawn-586 | Canis Crawler '82 | vehicle | 512.4, 403.4 | kept as approximate legacy pin | Unnamed building (0.76) |
| pin-open-vehicle-spawn-599 | Canis Crawler '82 | vehicle | 476.8, 307.9 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-vehicle-spawn-645 | Canis Crawler '82 | vehicle | 510.7, 565.5 | kept as approximate legacy pin | Vice City Oceanarium (0.60) |
| pin-open-vehicle-spawn-106 | Canis Kamacho | vehicle | 306, 395.3 | kept as approximate legacy pin | Grill Seekers Bar & Grill (0.82) |
| pin-open-vehicle-spawn-262 | Canis Kamacho | vehicle | 452.1, 304 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-287 | Canis Kamacho | vehicle | 312.8, 720.4 | kept as approximate legacy pin | Unnamed building (1.07) |
| pin-open-vehicle-spawn-508 | Canis Kamacho | vehicle | 350.7, 424.6 | kept as approximate legacy pin | Scoop Containers (3.97) |
| pin-open-vehicle-spawn-634 | Canis Kamacho | vehicle | 537.1, 472.3 | kept as approximate legacy pin | Unnamed building (0.67) |
| pin-open-vehicle-spawn-067 | Canis Mesa | vehicle | 518, 438 | kept as approximate legacy pin | Safe (0.22) |
| pin-open-vehicle-spawn-154 | Canis Mesa | vehicle | 420.7, 667.6 | kept as approximate legacy pin | Van Stuck in the Mud (0.91) |
| pin-open-vehicle-spawn-552 | Canis Mesa | vehicle | 412.1, 675.5 | kept as approximate legacy pin | Scoop Containers (2.79) |
| pin-open-vehicle-spawn-116 | Canis Mesa (skull) | vehicle | 412.8, 719.7 | kept as approximate legacy pin | The Siren's Chest (0.58) |
| pin-open-standout-vehicle-006 | Canis Nancy's Crawler | vehicle | 370, 276.7 | kept as approximate legacy pin | — |
| pin-open-car-meet-001 | Car Meet | vehicle | 473.2, 528.2 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-car-meet-007 | Car Meet | vehicle | 568.5, 522.3 | kept as approximate legacy pin | Bus stops (1.60) |
| pin-open-car-meet-003 | Car Meet (Vice Dock parking) | vehicle | 510.8, 511.1 | kept as approximate legacy pin | Yellow box (phone box on the wall) (0.78) |
| pin-open-car-meet-004 | Car Meet: Sea Scoop Cafe | vehicle | 575, 466.2 | kept as approximate legacy pin | No Flusher Tags: No Flusher Tag - Washington Beach 5 (0.70) |
| pin-open-vehicle-spawn-115 | Cargo Ship (drivable) | vehicle | 453.2, 489.1 | kept as approximate legacy pin | Unnamed building (0.93) |
| pin-open-vehicle-spawn-584 | Cargobob | vehicle | 284.4, 734.2 | kept as approximate legacy pin | Stunt jump (2.13) |
| pin-open-vehicle-spawn-557 | Cartright Hauler | vehicle | 421.6, 640 | kept as approximate legacy pin | J.D. Wild - Standard (2.05) |
| pin-open-vehicle-spawn-302 | Cavalcade XL | vehicle | 473.2, 418.8 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-vehicle-spawn-187 | Cement Truck | vehicle | 424.3, 706.5 | kept as approximate legacy pin | Trigger Happy (Sunset Drive) (0.63) |
| pin-open-vehicle-spawn-030 | Cheetah (1010 Murals reward) | vehicle | 467.9, 551.9 | kept as approximate legacy pin | Southside Storage (0.13) |
| pin-open-standout-vehicle-101 | Cheetah (POUNCE plate) | vehicle | 540.1, 491.9 | kept as approximate legacy pin | Big Cat Furia (0.13) |
| pin-open-vehicle-spawn-441 | Clarion | vehicle | 440.4, 675.6 | kept as approximate legacy pin | The Rusty Anchor (0.91) |
| pin-open-vehicle-spawn-657 | Clarion | vehicle | 514.7, 540.8 | kept as approximate legacy pin | Pool - Pegassi Residences (2.66) |
| pin-open-standout-vehicle-152 | Classique Apocalypse Stallion | vehicle | 429.7, 276.4 | kept as approximate legacy pin | Sculptures: Junkyard T-Rex (0.76) |
| pin-open-standout-vehicle-181 | Classique Rampant Stallion | vehicle | 498.4, 380 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-vehicle-spawn-257 | Classique Stallion '68 | vehicle | 317.7, 728.6 | kept as approximate legacy pin | Cocaine Flamingo (2.33) |
| pin-open-vehicle-spawn-611 | Classique Stallion '68 | vehicle | 530.5, 577.6 | kept as approximate legacy pin | Tipsy Palms Beach Bar (0.36) |
| pin-open-vehicle-spawn-037 | Coast Guard Helicopter | vehicle | 546.5, 512.6 | kept as approximate legacy pin | National Coast Guard (0.32) |
| pin-open-vehicle-spawn-088 | Coast Guard Helicopter | vehicle | 273.5, 451.7 | kept as approximate legacy pin | Coast Guard Helipad (Port Gellhorn) (0.25) |
| pin-open-car-dealership-008 | Coil Dealership | vehicle | 506.7, 445.4 | kept as approximate legacy pin | Unnamed building (0.73) |
| pin-open-vehicle-spawn-189 | coquette 1964 | vehicle | 315, 504.9 | kept as approximate legacy pin | Fontana Motorsports (1.60) |
| pin-open-vehicle-spawn-070 | Crest Kayak | vehicle | 438.9, 684.3 | kept as approximate legacy pin | Meditation (Jason's House) (0.29) |
| pin-open-vehicle-spawn-370 | Crest Kayak | vehicle | 399.9, 463.2 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-407 | Decker Crake | vehicle | 474.9, 556.1 | kept as approximate legacy pin | Tequesta Police Station Helipad (1) (0.17) |
| pin-open-vehicle-spawn-649 | Decker Crake | vehicle | 484.5, 516.2 | kept as approximate legacy pin | Safe (0.11) |
| pin-open-vehicle-spawn-085 | Decker Crake (helicopter) | vehicle | 562.7, 433.4 | kept as approximate legacy pin | Helipad in Washington Beach #3 (0.04) |
| pin-open-vehicle-spawn-221 | Declasse '20 Impaler (pink) | vehicle | 484.3, 467.3 | kept as approximate legacy pin | Unnamed building (0.96) |
| pin-open-vehicle-spawn-227 | Declasse '55 Bobcat 500 | vehicle | 347.9, 290.4 | kept as approximate legacy pin | Train Tunnel (3.88) |
| pin-open-vehicle-spawn-052 | Declasse '74 Vamos | vehicle | 289.7, 497 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-standout-vehicle-117 | Declasse '86 Rancher (Stars and Stripes) | vehicle | 312.2, 373.8 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-vehicle-spawn-173 | Declasse Akane (anime wrap) | vehicle | 429.4, 375.9 | kept as approximate legacy pin | Safe (0.05) |
| pin-open-standout-vehicle-091 | Declasse Akane (Anime wrap) | vehicle | 451.5, 682.2 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-standout-vehicle-301 | Declasse Akane (Anime wrap) | vehicle | 304.5, 509.4 | kept as approximate legacy pin | Safe (0.13) |
| pin-open-vehicle-spawn-130 | Declasse Akane (Hamlet) | vehicle | 442, 611 | kept as approximate legacy pin | Unnamed building (0.42) |
| pin-open-vehicle-spawn-264 | Declasse Akane (Princess Robot Bubblegum wrap) | vehicle | 431.1, 384 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-standout-vehicle-120 | Declasse Akane (Stripped) | vehicle | 339.2, 368.2 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-294 | Declasse Applesauce Bobcat | vehicle | 328.2, 348.3 | kept as approximate legacy pin | Yellow box (flower cart) (0.84) |
| pin-open-standout-vehicle-170 | Declasse Battler Picador | vehicle | 422.2, 361.1 | kept as approximate legacy pin | Under the Bridge (2.45) |
| pin-open-standout-vehicle-061 | Declasse Beach Candy Bobcat | vehicle | 307.2, 550 | kept as approximate legacy pin | Yellow box (portable toilet) (0.89) |
| pin-open-standout-vehicle-227 | Declasse Blue Silk Walton | vehicle | 464, 473.3 | kept as approximate legacy pin | Manatees Stadium (1.70) |
| pin-open-vehicle-spawn-141 | Declasse Bobcat 500 (1955, Jack Sheepe livery) | vehicle | 318.8, 531.8 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-vehicle-spawn-142 | Declasse Bobcat 500 (1955) | vehicle | 381.8, 604 | kept as approximate legacy pin | Scoop Containers (1.38) |
| pin-open-vehicle-spawn-411 | Declasse Bobcat XL '84 | vehicle | 445.5, 279.7 | kept as approximate legacy pin | Electric chargers (3.58) |
| pin-open-vehicle-spawn-541 | Declasse Bobcat XL '84 | vehicle | 383.8, 737.8 | kept as approximate legacy pin | Unnamed building (3.53) |
| pin-open-standout-vehicle-161 | Declasse Broken Oak Bobcat | vehicle | 459.3, 327.5 | kept as approximate legacy pin | Unnamed building (0.81) |
| pin-open-standout-vehicle-059 | Declasse Bugstars Burrito | vehicle | 306.9, 513.4 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-standout-vehicle-312 | Declasse Bugstars Burrito | vehicle | 505.3, 444.4 | kept as approximate legacy pin | ATMs (0.24) |
| pin-open-standout-vehicle-065 | Declasse Caliente Picador | vehicle | 389, 576.5 | kept as approximate legacy pin | Scoop Containers (0.34) |
| pin-open-standout-vehicle-085 | Declasse Cousin Carlo's Akane | vehicle | 417.4, 716.9 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-standout-vehicle-261 | Declasse Endurance Mamba GT | vehicle | 324.1, 518.1 | kept as approximate legacy pin | Wyman's Cars: Wyman's Scrapyard (1.52) |
| pin-open-standout-vehicle-014 | Declasse Flower Powered Rancher | vehicle | 435.9, 309.3 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-vehicle-spawn-401 | Declasse Granger 3600LX | vehicle | 427.1, 379.4 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-standout-vehicle-158 | Declasse Gravekeeper Walton | vehicle | 337.8, 300.8 | kept as approximate legacy pin | Attempted Carjacking (0.92) |
| pin-open-vehicle-spawn-306 | Declasse Impaler '80 | vehicle | 476.4, 502.5 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-vehicle-spawn-558 | Declasse Impaler '80 | vehicle | 420.8, 617 | kept as approximate legacy pin | Unnamed building (0.74) |
| pin-open-vehicle-spawn-335 | Declasse Impaler '80 (Felipe's) | vehicle | 469.6, 307.9 | kept as approximate legacy pin | Braelynn - Purple (0.38) |
| pin-open-vehicle-spawn-512 | Declasse Mamba GT '64 | vehicle | 310, 409.3 | kept as approximate legacy pin | Watkins Auto Parts (0.65) |
| pin-open-vehicle-request-023 | Declasse Mamba GT (Randy's request) | vehicle | 528.3, 441.2 | kept as approximate legacy pin | Unnamed building (1.58) |
| pin-open-standout-vehicle-001 | Declasse Martha's Vamos | vehicle | 386.8, 252.7 | kept as approximate legacy pin | Nevaeh - Standard (3.46) |
| pin-open-standout-vehicle-073 | Declasse Mountain Yosemite | vehicle | 389.7, 607.1 | kept as approximate legacy pin | Basketball hoops (0.23) |
| pin-open-vehicle-spawn-459 | Declasse Parkland '71 | vehicle | 331.4, 474.5 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-282 | Declasse Picador '72 | vehicle | 427, 375.9 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-vehicle-spawn-622 | Declasse Picador '72 | vehicle | 317.4, 537.1 | kept as approximate legacy pin | Safe (0.35) |
| pin-open-vehicle-spawn-493 | Declasse Rancher '86 | vehicle | 347.5, 340.4 | kept as approximate legacy pin | Base jump (2.50) |
| pin-open-vehicle-spawn-647 | Declasse Rancher '86 | vehicle | 472.7, 509.1 | kept as approximate legacy pin | Julian Cruz - Gold (0.48) |
| pin-open-standout-vehicle-214 | Declasse Tap-Tap Walton | vehicle | 482.1, 462.5 | kept as approximate legacy pin | Bus stops (0.34) |
| pin-open-standout-vehicle-015 | Declasse Truther Burrito | vehicle | 482.4, 317.3 | kept as approximate legacy pin | Basketball hoops (0.51) |
| pin-open-vehicle-spawn-243 | Declasse Tulip '72 | vehicle | 357, 522.8 | kept as approximate legacy pin | Scoop Crate (1.82) |
| pin-open-vehicle-spawn-246 | Declasse Tulip '72 | vehicle | 500.1, 452.1 | kept as approximate legacy pin | Unnamed building (0.48) |
| pin-open-vehicle-spawn-519 | Declasse Tulip M-100 '78 | vehicle | 498.5, 598.4 | kept as approximate legacy pin | Unnamed building (0.68) |
| pin-open-vehicle-spawn-571 | Declasse Tulip M-100 '78 | vehicle | 483.7, 470.8 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-vehicle-spawn-662 | Declasse Tulip M-100 '78 | vehicle | 410, 384.2 | kept as approximate legacy pin | Safe (0.16) |
| pin-open-vehicle-spawn-293 | Declasse Tulip M-100 '78 (BUSSIN plates) | vehicle | 480.2, 465.5 | kept as approximate legacy pin | Unique Playlists (0.23) |
| pin-open-vehicle-spawn-606 | Declasse Vamos '74 | vehicle | 357.8, 592 | kept as approximate legacy pin | Mill Station Radar Base (0.59) |
| pin-open-vehicle-spawn-050 | Declasse Vamos (1974) | vehicle | 282.4, 490.6 | kept as approximate legacy pin | Safe (0.30) |
| pin-open-vehicle-spawn-612 | Declasse Vigero ZX Cabrio | vehicle | 367.9, 615.2 | kept as approximate legacy pin | Unnamed building (1.25) |
| pin-open-vehicle-spawn-200 | Declasse Walton '81 | vehicle | 441.6, 686.9 | kept as approximate legacy pin | Unnamed building (0.39) |
| pin-open-vehicle-spawn-350 | Declasse Yosemite '67 | vehicle | 467.6, 553 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-vehicle-spawn-132 | Declasse Yosemite ('67, dairy farm) | vehicle | 366.5, 404.1 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-453 | Declasse Yosemite 1500 | vehicle | 316.5, 412.7 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-vehicle-spawn-569 | Declasse Yosemite 1500 | vehicle | 259.8, 720.1 | kept as approximate legacy pin | Noah Marcus - Gold (1.28) |
| pin-open-vehicle-spawn-399 | Del Perro Erode | vehicle | 304.7, 458.2 | kept as approximate legacy pin | Braelynn - Pink (0.24) |
| pin-open-standout-vehicle-190 | Del Perro Glacier Erode | vehicle | 312.5, 390.5 | kept as approximate legacy pin | Game Horde (0.56) |
| pin-open-standout-vehicle-002 | Del Perro Midsummer Erode | vehicle | 383, 257.5 | kept as approximate legacy pin | Landmarks: Bonanza Giant (0.18) |
| pin-open-standout-vehicle-005 | Del Perro Scorcher | vehicle | 448.4, 274.2 | kept as approximate legacy pin | Cocaine (bag in the bushes) (0.44) |
| pin-open-vehicle-spawn-069 | Del Perro Scorcher | vehicle | 438.3, 684.7 | kept as approximate legacy pin | Jason's House (0.23) |
| pin-open-vehicle-spawn-328 | Del Perro Scorcher | vehicle | 443.7, 683.6 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-vehicle-spawn-330 | Del Perro Scorcher | vehicle | 433.6, 691.7 | kept as approximate legacy pin | Unnamed building (0.77) |
| pin-open-vehicle-spawn-341 | Del Perro Scorcher | vehicle | 354.5, 564.7 | kept as approximate legacy pin | Safe (3.79) |
| pin-open-vehicle-spawn-489 | Del Perro Scorcher | vehicle | 430.6, 378.1 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-standout-vehicle-149 | Delaney Racing Car | vehicle | 352.3, 497.1 | kept as approximate legacy pin | Gang Execution (0.85) |
| pin-open-vehicle-spawn-157 | Devanity '59 (garage) | vehicle | 512.6, 397.5 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-standout-vehicle-132 | Dinka "She's All That" Blista | vehicle | 312.1, 403.7 | kept as approximate legacy pin | Unnamed building (0.50) |
| pin-open-standout-vehicle-307 | Dinka Ahol Blista | vehicle | 469.3, 523.9 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-vehicle-spawn-131 | Dinka Blista ('85) | vehicle | 417.8, 717.8 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-vehicle-spawn-475 | Dinka Chavos XS | vehicle | 459.2, 569.2 | kept as approximate legacy pin | Safe (0.37) |
| pin-open-vehicle-spawn-553 | Dinka Chavos XS | vehicle | 453.3, 576.9 | kept as approximate legacy pin | Unnamed building (0.46) |
| pin-open-vehicle-spawn-542 | Dinka Chavos XS | vehicle | 444, 692.2 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-standout-vehicle-208 | Dinka Crushed Velvet Double-T | vehicle | 500, 453.1 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-vehicle-spawn-364 | Dinka Double-T | vehicle | 485.3, 466.4 | kept as approximate legacy pin | Police Drug Bust (0.46) |
| pin-open-vehicle-spawn-436 | Dinka Double-T | vehicle | 535.7, 469 | kept as approximate legacy pin | Safe (0.16) |
| pin-open-vehicle-spawn-659 | Dinka Double-T | vehicle | 473.5, 493.6 | kept as approximate legacy pin | Geographies of Trash - Wheels (0.23) |
| pin-open-vehicle-spawn-022 | Dinka Enduro | vehicle | 452.4, 263.5 | kept as approximate legacy pin | Arcade machines (1.44) |
| pin-open-vehicle-spawn-062 | Dinka Enduro | vehicle | 312.2, 711.5 | kept as approximate legacy pin | ATM (Towable) (0.32) |
| pin-open-vehicle-spawn-656 | Dinka Enduro '72 | vehicle | 316.7, 376 | kept as approximate legacy pin | Car Wash (0.34) |
| pin-open-vehicle-spawn-068 | Dinka Enduro (1972) | vehicle | 438.4, 684.8 | kept as approximate legacy pin | Jason's House (0.10) |
| pin-open-standout-vehicle-303 | Dinka Flipside Enduro | vehicle | 369, 297.7 | kept as approximate legacy pin | Scoop Containers (0.57) |
| pin-open-standout-vehicle-016 | Dinka Verus | vehicle | 363.7, 325 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-vehicle-spawn-077 | Dodo Seaplane | vehicle | 425.8, 256.4 | kept as approximate legacy pin | Unnamed building (2.04) |
| pin-open-vehicle-spawn-117 | Dodo Seaplane | vehicle | 464.4, 370.7 | kept as approximate legacy pin | Safe (1.12) |
| pin-open-vehicle-spawn-079 | Dodo Seaplanes | vehicle | 313.6, 719.6 | kept as approximate legacy pin | Unnamed building (2.02) |
| pin-open-vehicle-spawn-515 | Dominator Buggy '67 (Standard) | vehicle | 471.2, 494 | kept as approximate legacy pin | Vicycle (0.34) |
| pin-open-vehicle-spawn-167 | Donk Verus (Leonida Man) | vehicle | 465.7, 492 | kept as approximate legacy pin | Scoop Containers (0.16) |
| pin-open-standout-vehicle-113 | Driveshaft Legends: Marshall | vehicle | 313.2, 376.1 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-vehicle-spawn-223 | Dundreary '65 Chino (driveway) | vehicle | 400.7, 387.7 | kept as approximate legacy pin | Emancipator Stallion (1.02) |
| pin-open-vehicle-spawn-381 | Dundreary Arcturus '93 | vehicle | 358.2, 620.6 | kept as approximate legacy pin | Unnamed building (0.89) |
| pin-open-vehicle-spawn-196 | Dundreary Chino '65 | vehicle | 491.2, 462 | kept as approximate legacy pin | Unnamed building (0.21) |
| pin-open-vehicle-spawn-253 | Dundreary Chino '65 | vehicle | 481.8, 598.8 | kept as approximate legacy pin | Unnamed building (0.95) |
| pin-open-vehicle-spawn-276 | Dundreary Chino '65 | vehicle | 442.6, 388.6 | kept as approximate legacy pin | Stunt jump (2.29) |
| pin-open-vehicle-spawn-284 | Dundreary Chino '65 | vehicle | 553.1, 427.2 | kept as approximate legacy pin | Tattoo Magazine - Washington Beach (0.86) |
| pin-open-vehicle-spawn-518 | Dundreary Chino '65 | vehicle | 532.2, 568.9 | kept as approximate legacy pin | Hit 'n' Run meet: Gloriana Key (1.56) |
| pin-open-vehicle-spawn-601 | Dundreary Chino '65 | vehicle | 366.2, 589.6 | kept as approximate legacy pin | Unnamed building (0.96) |
| pin-open-vehicle-spawn-607 | Dundreary Chino '65 | vehicle | 501.5, 457.1 | kept as approximate legacy pin | Stock 305 (0.36) |
| pin-open-vehicle-spawn-382 | Dundreary Chino '65 (Cuban flag) | vehicle | 508.5, 442.8 | kept as approximate legacy pin | Electric chargers (0.90) |
| pin-open-vehicle-spawn-095 | Dundreary Chino (1965, Cuban flag) | vehicle | 356.7, 611 | kept as approximate legacy pin | Unnamed building (0.71) |
| pin-open-vehicle-spawn-096 | Dundreary Chino (1965, Puerto Rican flag) | vehicle | 303.9, 495.5 | kept as approximate legacy pin | Temner Technologies (1.50) |
| pin-open-vehicle-spawn-078 | Dundreary Chino (1965) | vehicle | 477.3, 600 | kept as approximate legacy pin | Basketball hoops (0.31) |
| pin-open-vehicle-spawn-624 | Dundreary Landstalker XL | vehicle | 369.8, 605 | kept as approximate legacy pin | La Polilla Negra: Watson Bay Safehouse (1.59) |
| pin-open-vehicle-spawn-277 | Dundreary Landstalker XL (casino livery) | vehicle | 506.3, 415.1 | kept as approximate legacy pin | Vice City Casino (0.39) |
| pin-open-standout-vehicle-203 | Dundreary Sal's Chino | vehicle | 311.5, 427 | kept as approximate legacy pin | Mailbox (0.38) |
| pin-open-vehicle-spawn-385 | EJ's Sanchez | vehicle | 362.4, 357.8 | kept as approximate legacy pin | EJ's Loot Bag (0.72) |
| pin-open-standout-vehicle-200 | Emperor Moses' Sultan | vehicle | 311, 409.6 | kept as approximate legacy pin | Watkins Auto Parts (0.41) |
| pin-open-vehicle-spawn-074 | Emperor Sultan | vehicle | 490.2, 468.3 | kept as approximate legacy pin | Caledonia Boulevard Garage (0.92) |
| pin-open-vehicle-spawn-250 | Emperor Sultan | vehicle | 428.2, 697.8 | kept as approximate legacy pin | Unnamed building (0.21) |
| pin-open-vehicle-spawn-568 | Emperor Sultan | vehicle | 370.1, 277.1 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-600 | Emperor Sultan | vehicle | 434.5, 328.2 | kept as approximate legacy pin | Scoop Containers (0.64) |
| pin-open-vehicle-spawn-378 | Emperor Sultan (off-road) | vehicle | 379.7, 364.3 | kept as approximate legacy pin | Unnamed building (2.18) |
| pin-open-vehicle-spawn-418 | Emperor Sultan (off-road) | vehicle | 368.3, 373 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-387 | Emperor Sultan (rally build) | vehicle | 414.1, 292.9 | kept as approximate legacy pin | Redshaw's Gasoline (1.02) |
| pin-open-vehicle-spawn-093 | Emperor Vectre | vehicle | 514, 395.7 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-vehicle-spawn-199 | Endurex Aerobike | vehicle | 344, 293.7 | kept as approximate legacy pin | Tusi Taufua - Green (0.31) |
| pin-open-vehicle-spawn-300 | Endurex Aerobike | vehicle | 334.2, 301.4 | kept as approximate legacy pin | Attempted Carjacking (0.35) |
| pin-open-vehicle-spawn-305 | Endurex Aerobike | vehicle | 479.2, 569 | kept as approximate legacy pin | Unnamed building (0.74) |
| pin-open-vehicle-spawn-107 | Enus Jubilee | vehicle | 460.8, 402.3 | kept as approximate legacy pin | Basketball hoops (0.32) |
| pin-open-vehicle-spawn-448 | Fathom FR36 | vehicle | 420.5, 710.3 | kept as approximate legacy pin | Mobility Scooter Robber (0.65) |
| pin-open-vehicle-spawn-474 | Fathom FR36 | vehicle | 459, 569.4 | kept as approximate legacy pin | Safe (0.49) |
| pin-open-vehicle-spawn-002 | Fighter Jets | vehicle | 298.6, 715.4 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-177 | Gagasaki Sea Sparrow | vehicle | 424.9, 236.7 | kept as approximate legacy pin | Unnamed building (1.18) |
| pin-open-vehicle-spawn-292 | Gallivanter Baller ST-D | vehicle | 513.7, 406.5 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-vehicle-spawn-365 | Gallivanter Baller ST-D | vehicle | 462.9, 502.1 | kept as approximate legacy pin | Scoop Crate (0.69) |
| pin-open-vehicle-request-028 | Gallivanter Baller ST-D (Randy's request) | vehicle | 530.6, 499.7 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-standout-vehicle-206 | Gallivanter Big Shot Baller-STD | vehicle | 564.4, 442.8 | kept as approximate legacy pin | The Wash Haus (1.67) |
| pin-open-car-dealership-006 | Gallivanter Dealership | vehicle | 462.7, 584.5 | kept as approximate legacy pin | Baller Dealership (0.30) |
| pin-open-vehicle-spawn-083 | Garage Tigers | vehicle | 465.8, 590.4 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-standout-vehicle-129 | Gold Scarab Windsor | vehicle | 534.2, 396.6 | kept as approximate legacy pin | Safe (0.06) |
| pin-open-vehicle-spawn-235 | Golden Jet Ski (garage) | vehicle | 530.8, 497.6 | kept as approximate legacy pin | Safe (0.33) |
| pin-open-standout-vehicle-068 | Granforma Tsunami Zorrusso | vehicle | 479.3, 595.6 | kept as approximate legacy pin | Safe (0.16) |
| pin-open-vehicle-spawn-055 | Granforma Zorrusso | vehicle | 299, 520.2 | kept as approximate legacy pin | Safe (0.10) |
| pin-open-vehicle-spawn-310 | Granforma Zorrusso | vehicle | 500.7, 531.2 | kept as approximate legacy pin | Unnamed building (0.65) |
| pin-open-vehicle-spawn-344 | Granforma Zorrusso | vehicle | 279.4, 493 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-vehicle-spawn-638 | Granforma Zorrusso | vehicle | 511.2, 541 | kept as approximate legacy pin | Orca: A Whole Different Animal (0.58) |
| pin-open-vehicle-spawn-190 | Grapple Truck | vehicle | 425.5, 643.5 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-128 | Grotti Carbonizzare | vehicle | 449.7, 688.6 | kept as approximate legacy pin | Unnamed building (0.76) |
| pin-open-vehicle-spawn-494 | Grotti Carbonizzare | vehicle | 362.5, 616.2 | kept as approximate legacy pin | Police Raid (0.48) |
| pin-open-vehicle-spawn-498 | Grotti Carbonizzare | vehicle | 478.4, 513.7 | kept as approximate legacy pin | Unnamed building (0.46) |
| pin-open-vehicle-spawn-506 | Grotti Carbonizzare | vehicle | 469.6, 524.8 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-vehicle-spawn-596 | Grotti Carbonizzare | vehicle | 537.8, 407.6 | kept as approximate legacy pin | Yellow box (house corner) (2.18) |
| pin-open-standout-vehicle-224 | Grotti Dolce Vita RSX | vehicle | 526.2, 469 | kept as approximate legacy pin | Unnamed building (0.39) |
| pin-open-vehicle-spawn-098 | Grotti Dolce Vita RSX | vehicle | 475.4, 590.2 | kept as approximate legacy pin | Unnamed building (0.77) |
| pin-open-vehicle-spawn-111 | Grotti Itali RSX | vehicle | 541.1, 492.2 | kept as approximate legacy pin | Safe (0.24) |
| pin-open-vehicle-spawn-258 | Grotti Itali RSX | vehicle | 283.8, 504 | kept as approximate legacy pin | Safe (0.17) |
| pin-open-vehicle-spawn-345 | Grotti Itali RSX | vehicle | 278.5, 499.8 | kept as approximate legacy pin | Unnamed building (0.32) |
| pin-open-vehicle-spawn-352 | Grotti Itali RSX | vehicle | 538.6, 471.9 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-vehicle-spawn-354 | Grotti Itali RSX | vehicle | 478.5, 594.7 | kept as approximate legacy pin | Unnamed building (0.58) |
| pin-open-vehicle-spawn-591 | Grotti Itali RSX | vehicle | 572.5, 476.6 | kept as approximate legacy pin | The Atoll (0.67) |
| pin-open-vehicle-spawn-103 | Grotti Itali RSX (black & white) | vehicle | 526.6, 466.8 | kept as approximate legacy pin | Unnamed building (0.55) |
| pin-open-vehicle-request-020 | Grotti Itali RSX (Randy's request) | vehicle | 491.9, 497.3 | kept as approximate legacy pin | NINE1NINE (0.87) |
| pin-open-standout-vehicle-268 | Grotti Preziosa Cheetah | vehicle | 510.3, 541.6 | kept as approximate legacy pin | Remote Strike (1.32) |
| pin-open-vehicle-spawn-029 | Grotti RSX | vehicle | 338.7, 441.7 | kept as approximate legacy pin | Turn 11 (2.10) |
| pin-open-standout-vehicle-290 | Grotti Status RSX | vehicle | 339.1, 442 | kept as approximate legacy pin | Turn 11 (2.53) |
| pin-open-vehicle-spawn-388 | Hauners Brigade | vehicle | 336.9, 298.3 | kept as approximate legacy pin | Flamer - Red (0.47) |
| pin-open-standout-vehicle-063 | Hauners Ridgway | vehicle | 333.8, 562.9 | kept as approximate legacy pin | Secret Bunker (tank) (0.40) |
| pin-open-vehicle-spawn-006 | Helicopter | vehicle | 316.6, 718.2 | kept as approximate legacy pin | Southwind Helipad (0.09) |
| pin-open-vehicle-spawn-174 | Helicopter: Buckingham Maverick | vehicle | 442.9, 536.8 | kept as approximate legacy pin | ATMs (0.21) |
| pin-open-vehicle-spawn-604 | Hulls Sea Enchantress | vehicle | 449.2, 691 | kept as approximate legacy pin | Island Dreams Boat Charters (0.57) |
| pin-open-vehicle-spawn-442 | Hulls Seacab | vehicle | 406.2, 467.1 | kept as approximate legacy pin | Unnamed building (1.61) |
| pin-open-vehicle-spawn-065 | HVY Airtug | vehicle | 385.3, 384.8 | kept as approximate legacy pin | Crop Dusting Job (0.44) |
| pin-open-vehicle-spawn-186 | HVY B3000 Excavator | vehicle | 309.8, 412.8 | kept as approximate legacy pin | Yellow box (0.27) |
| pin-open-vehicle-spawn-309 | HVY Bulldozer | vehicle | 488.1, 482.3 | kept as approximate legacy pin | Geographies of Trash - Tires (0.43) |
| pin-open-vehicle-spawn-170 | HVY TH42 Telehandler | vehicle | 305.6, 417.6 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-vehicle-spawn-419 | HVY TH42 Telehandler | vehicle | 347.6, 538.7 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-450 | HVY TH42 Telehandler | vehicle | 546.7, 523.5 | kept as approximate legacy pin | Container Crane #8 (1.84) |
| pin-open-vehicle-spawn-011 | HVY Waste Lander | vehicle | 400.2, 640.4 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-059 | HVY Wastelander | vehicle | 390.4, 621.1 | kept as approximate legacy pin | Van Stuck in the Mud (3.46) |
| pin-open-vehicle-spawn-198 | HVY Wastelander | vehicle | 406.7, 610.9 | kept as approximate legacy pin | Under the Bridge (2.48) |
| pin-open-vehicle-spawn-368 | HVY Wastelander | vehicle | 394.6, 627.4 | kept as approximate legacy pin | Gullet Marsh (3.76) |
| pin-open-vehicle-spawn-509 | HVY Wastelander | vehicle | 409, 671.2 | kept as approximate legacy pin | Scoop Containers (3.40) |
| pin-open-vehicle-spawn-161 | Imponte '77 Phoenix | vehicle | 463, 419.5 | kept as approximate legacy pin | Magazine 10 (Lucia) (0.42) |
| pin-open-standout-vehicle-287 | Imponte Blazin' Phoenix | vehicle | 415.8, 719.4 | kept as approximate legacy pin | Unnamed building (0.76) |
| pin-open-vehicle-spawn-339 | Imponte Phoenix '77 | vehicle | 432.6, 492.8 | kept as approximate legacy pin | Safe (0.25) |
| pin-open-vehicle-spawn-483 | Imponte Phoenix '77 | vehicle | 485.8, 456.9 | kept as approximate legacy pin | Bus stops (0.37) |
| pin-open-vehicle-spawn-574 | Imponte Phoenix '77 | vehicle | 293.4, 395.8 | kept as approximate legacy pin | Unnamed building (0.40) |
| pin-open-standout-vehicle-099 | Imponte Phoenix ('77) | vehicle | 295.8, 392.9 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-vehicle-spawn-421 | Imponte Ruiner '82 | vehicle | 417.4, 711.8 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-vehicle-spawn-617 | Imponte Ruiner '82 | vehicle | 476.5, 489 | kept as approximate legacy pin | Superior Auto Parts (0.07) |
| pin-open-vehicle-spawn-369 | Imponte Ruiner '82 (Kolt & Associates) | vehicle | 311.9, 378.6 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-standout-vehicle-098 | Imponte Ruiner Turbo | vehicle | 442.4, 694.1 | kept as approximate legacy pin | Unnamed building (0.40) |
| pin-open-standout-vehicle-278 | Imponte Soaring Phoenix | vehicle | 355.3, 607.9 | kept as approximate legacy pin | Unnamed building (0.03) |
| pin-open-vehicle-spawn-178 | Infernus 1996 | vehicle | 279.7, 491.3 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-vehicle-spawn-484 | Interstate Stockade '99 | vehicle | 363.9, 437.8 | kept as approximate legacy pin | Safe (2.96) |
| pin-open-vehicle-spawn-597 | Interstate Stockade '99 | vehicle | 421.9, 378.2 | kept as approximate legacy pin | Ambrosia Police Department (1.46) |
| pin-open-vehicle-spawn-324 | Interstate Yankee '80 | vehicle | 316.5, 412.2 | kept as approximate legacy pin | Unnamed building (0.84) |
| pin-open-standout-vehicle-087 | Invetero '64 Coquette | vehicle | 516, 355.6 | kept as approximate legacy pin | Orca: A Whole Different Animal (0.38) |
| pin-open-vehicle-spawn-105 | Invetero '64 Coquette | vehicle | 297.6, 508 | kept as approximate legacy pin | Safe (0.42) |
| pin-open-vehicle-spawn-460 | Invetero Coquette | vehicle | 411.3, 721.6 | kept as approximate legacy pin | Unnamed building (0.43) |
| pin-open-vehicle-spawn-503 | Invetero Coquette | vehicle | 474.6, 505.2 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-vehicle-spawn-609 | Invetero Coquette | vehicle | 504.3, 592.7 | kept as approximate legacy pin | Safe (1.08) |
| pin-open-vehicle-spawn-138 | Invetero Coquette '64 | vehicle | 542.4, 493 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-vehicle-spawn-356 | Invetero Coquette '64 | vehicle | 542.6, 470.5 | kept as approximate legacy pin | Safe (0.44) |
| pin-open-vehicle-spawn-357 | Invetero Coquette '64 | vehicle | 520.8, 430.6 | kept as approximate legacy pin | Unnamed building (1.94) |
| pin-open-vehicle-spawn-573 | Invetero Coquette '64 | vehicle | 468, 585.2 | kept as approximate legacy pin | Unnamed building (0.50) |
| pin-open-vehicle-spawn-153 | Invetero Coquette Classic (Raul's) | vehicle | 501.3, 459.7 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-standout-vehicle-314 | Invetero Coquette Classic (Raul's) | vehicle | 557.6, 515.8 | kept as approximate legacy pin | Tennis Court (1.26) |
| pin-open-vehicle-spawn-567 | Invetero Coquette D10 | vehicle | 307.2, 516.6 | kept as approximate legacy pin | Electric chargers (0.77) |
| pin-open-vehicle-spawn-585 | Invetero Coquette D10 | vehicle | 481.1, 546.9 | kept as approximate legacy pin | Asher Rodriguez - Standard (1.30) |
| pin-open-standout-vehicle-125 | Invetero Coquette D10 (Graffiti) | vehicle | 502.1, 465 | kept as approximate legacy pin | Unnamed building (0.69) |
| pin-open-standout-vehicle-053 | Invetero Enforcer Coquette | vehicle | 291.9, 506.8 | kept as approximate legacy pin | Capri Police Station (0.83) |
| pin-open-standout-vehicle-288 | Invetero Oubliette Coquette | vehicle | 480.8, 470.5 | kept as approximate legacy pin | Scoop Containers (0.02) |
| pin-open-vehicle-spawn-529 | Jason's Vapid '70 Ganado | vehicle | 439.1, 619 | kept as approximate legacy pin | McClane Garage (0.51) |
| pin-open-vehicle-spawn-122 | Jet Ski (trailer) | vehicle | 313.7, 365.2 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-standout-vehicle-188 | JoBuilt 1776 Phantom | vehicle | 434.7, 389.4 | kept as approximate legacy pin | Yellow box (top of the silo) (1.13) |
| pin-open-vehicle-spawn-358 | JoBuilt Phantom Custom '81 | vehicle | 371.7, 624.8 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-496 | JoBuilt Rubble | vehicle | 447.6, 408.8 | kept as approximate legacy pin | Radio Tower (0.21) |
| pin-open-standout-vehicle-318 | Karin Bret's Rebel | vehicle | 425, 281.2 | kept as approximate legacy pin | Killtelligence Provisions (0.48) |
| pin-open-standout-vehicle-034 | Karin Busted Cheater Rebel | vehicle | 294.8, 396.5 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-standout-vehicle-105 | Karin Cheshire Rebel (Barn Find) | vehicle | 335.8, 371.7 | kept as approximate legacy pin | Yellow box (fresh eggs stall) (3.95) |
| pin-open-vehicle-spawn-294 | Karin Contender | vehicle | 525.2, 555.2 | kept as approximate legacy pin | Yellow box (outside the building) (0.42) |
| pin-open-vehicle-spawn-511 | Karin Contender | vehicle | 481.1, 532.3 | kept as approximate legacy pin | Unnamed building (0.64) |
| pin-open-vehicle-spawn-576 | Karin Contender | vehicle | 435.6, 690.8 | kept as approximate legacy pin | Parking Lot (0.56) |
| pin-open-vehicle-spawn-580 | Karin Contender | vehicle | 446.2, 675.5 | kept as approximate legacy pin | Sobriety Test (0.51) |
| pin-open-vehicle-spawn-583 | Karin Contender | vehicle | 426.4, 659.5 | kept as approximate legacy pin | Sculptures: Grassrivers Visitor Center Statue (1.01) |
| pin-open-vehicle-spawn-603 | Karin Contender | vehicle | 439.5, 685.2 | kept as approximate legacy pin | "House B" (0.42) |
| pin-open-vehicle-spawn-654 | Karin Contender | vehicle | 387.4, 361.5 | kept as approximate legacy pin | Unnamed building (0.68) |
| pin-open-vehicle-spawn-049 | Karin Contender (blacked out) | vehicle | 415.5, 636.8 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-car-dealership-007 | Karin Dealership | vehicle | 462.7, 580.2 | kept as approximate legacy pin | Unnamed building (0.40) |
| pin-open-vehicle-spawn-260 | Karin Feroci | vehicle | 469.9, 495.1 | kept as approximate legacy pin | Peewees - Rockridge (0.26) |
| pin-open-vehicle-spawn-540 | Karin Futo '85 | vehicle | 315.4, 711.4 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-standout-vehicle-092 | Karin Futo '85 (collector condition) | vehicle | 433.1, 700.8 | kept as approximate legacy pin | Unnamed building (0.93) |
| pin-open-vehicle-spawn-289 | Karin Futo '85 (scrap) | vehicle | 437.6, 334.8 | kept as approximate legacy pin | Scoop Crate (3.05) |
| pin-open-vehicle-spawn-543 | Karin Intruder | vehicle | 459.4, 572 | kept as approximate legacy pin | Unnamed building (0.83) |
| pin-open-vehicle-spawn-396 | Karin Rebel '84 | vehicle | 409.5, 646.7 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-185 | Karin Trash Rebel | vehicle | 416, 385.9 | kept as approximate legacy pin | Axel Hughes - Standard (0.23) |
| pin-open-vehicle-spawn-028 | Kit Car (project car) | vehicle | 279.8, 493 | kept as approximate legacy pin | Unnamed building (0.58) |
| pin-open-standout-vehicle-148 | Kyle's Mallard | vehicle | 382.9, 384.3 | kept as approximate legacy pin | Crop Dusting Job (2.87) |
| pin-open-standout-vehicle-177 | Lapwing Black Dragon Mallard | vehicle | 486.9, 374.8 | kept as approximate legacy pin | Scoop Crate (0.99) |
| pin-open-standout-vehicle-315 | Lapwing Black Dragon Mallard | vehicle | 334.2, 595.1 | kept as approximate legacy pin | Scoop Crate (1.46) |
| pin-open-standout-vehicle-255 | Lapwing Booty Bang Nimbus | vehicle | 430.7, 513.9 | kept as approximate legacy pin | Autograph Hangar 1 (0.45) |
| pin-open-standout-vehicle-184 | Lapwing Kyle's Mallard | vehicle | 385.8, 385 | kept as approximate legacy pin | Crop Dusting Job (0.11) |
| pin-open-vehicle-spawn-625 | Lapwing Mallard | vehicle | 334.4, 594.8 | kept as approximate legacy pin | Scoop Crate (1.82) |
| pin-open-vehicle-spawn-291 | Lapwing Mammatus | vehicle | 461.2, 408.9 | kept as approximate legacy pin | Airfield (2.06) |
| pin-open-vehicle-spawn-376 | Lapwing Mammatus | vehicle | 458.4, 416.9 | kept as approximate legacy pin | Yellow box (powerplant shed) (2.48) |
| pin-open-vehicle-spawn-462 | Lapwing Mammatus | vehicle | 376.7, 385.4 | kept as approximate legacy pin | Yellow box in Thrillbilly Mud Club #4 (0.73) |
| pin-open-vehicle-spawn-377 | Lapwing Millard | vehicle | 461.4, 406.1 | kept as approximate legacy pin | Airfield (2.12) |
| pin-open-standout-vehicle-286 | Lapwing Pussycat Mammatus | vehicle | 424.1, 652.6 | kept as approximate legacy pin | Southpoint Airfield (2.70) |
| pin-open-standout-vehicle-199 | Lapwing Silver Bullet Mallard | vehicle | 286.7, 403.2 | kept as approximate legacy pin | Pete (0.12) |
| pin-open-standout-vehicle-066 | Lapwing Stolen Valor 300-H | vehicle | 325.8, 586 | kept as approximate legacy pin | Scoop Crate (2.73) |
| pin-open-vehicle-spawn-592 | Lapwing Streamer 216-C | vehicle | 428.3, 556.1 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-643 | Lapwing Streamer 216-C | vehicle | 484.9, 372.6 | kept as approximate legacy pin | Scoop Crate (2.58) |
| pin-open-vehicle-spawn-266 | LCC Avarus | vehicle | 423.9, 616 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-standout-vehicle-180 | LCC Final Chapter Avarus | vehicle | 428.4, 377.5 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-standout-vehicle-159 | LCC Hellraiser Avarus | vehicle | 477.3, 309.3 | kept as approximate legacy pin | The Cowboy's Prayer Is To Die Young (0.13) |
| pin-open-standout-vehicle-075 | LCC Midnight Sun Avarus | vehicle | 424, 616.2 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-vehicle-spawn-061 | Lowrider (garage) | vehicle | 482, 598.4 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-standout-vehicle-285 | Lure Predator Cold Case L35P | vehicle | 364.6, 635.1 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-249 | Lure Predator L35P | vehicle | 530.3, 308.7 | kept as approximate legacy pin | Meteorite Fragment (3.18) |
| pin-open-vehicle-spawn-438 | Lure Predator L35P | vehicle | 350.7, 234 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-470 | Lure Predator L35P | vehicle | 368.6, 275.8 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-639 | Lure Predator L35P | vehicle | 423.2, 496.2 | kept as approximate legacy pin | They - Red (1.52) |
| pin-open-vehicle-spawn-668 | Lure Predator L35P | vehicle | 374.9, 423.8 | kept as approximate legacy pin | Meteorite Fragment (2.58) |
| pin-open-standout-vehicle-081 | Lure Predator Rainbow Ripple L20S | vehicle | 388.3, 682.4 | kept as approximate legacy pin | Curiosities: Desert Island Piano (3.58) |
| pin-open-standout-vehicle-175 | Maibatsu Berserker Sanchez | vehicle | 486.7, 374.2 | kept as approximate legacy pin | Scoop Crate (0.58) |
| pin-open-standout-vehicle-172 | Maibatsu Blue Drake Penumbra | vehicle | 418, 367.8 | kept as approximate legacy pin | Right Wing's Truck - Blue (1.14) |
| pin-open-vehicle-spawn-124 | Maibatsu Blue Drake Penumbra | vehicle | 304.1, 428.6 | kept as approximate legacy pin | Unnamed building (0.64) |
| pin-open-vehicle-spawn-664 | Maibatsu Caddy '82 | vehicle | 514, 391.4 | kept as approximate legacy pin | Unnamed building (0.64) |
| pin-open-vehicle-spawn-666 | Maibatsu Caddy '82 | vehicle | 296, 492.6 | kept as approximate legacy pin | ATMs (0.48) |
| pin-open-standout-vehicle-220 | Maibatsu Camo Caddy | vehicle | 400.4, 466.2 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-164 | Maibatsu Celebration Caddy | vehicle | 481.3, 341.8 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-191 | Maibatsu Donk Boomazoom | vehicle | 531, 391.8 | kept as approximate legacy pin | Yellow box (between the condos) (0.58) |
| pin-open-standout-vehicle-189 | Maibatsu Donk Caddy | vehicle | 529.7, 390.2 | kept as approximate legacy pin | Lowrider Boomazoom (1.57) |
| pin-open-standout-vehicle-169 | Maibatsu Glamor Caddy | vehicle | 493.8, 358.1 | kept as approximate legacy pin | Electric chargers (0.15) |
| pin-open-standout-vehicle-322 | Maibatsu Highwayman Sanchez | vehicle | 315.8, 378.1 | kept as approximate legacy pin | Qwick-Fix Autocare (0.90) |
| pin-open-vehicle-spawn-386 | Maibatsu Iota | vehicle | 443.8, 387.9 | kept as approximate legacy pin | Stunt jump (0.91) |
| pin-open-standout-vehicle-168 | Maibatsu Jackals Sanchez | vehicle | 499.1, 355.2 | kept as approximate legacy pin | Racing Challenge: Waning Sands - Motocross Stunt Run (0.92) |
| pin-open-standout-vehicle-192 | Maibatsu Lowrider Caddy | vehicle | 531, 392.1 | kept as approximate legacy pin | Yellow box (between the condos) (0.87) |
| pin-open-vehicle-spawn-598 | Maibatsu Manchez | vehicle | 375.4, 268.3 | kept as approximate legacy pin | Informal Target Practice (2.16) |
| pin-open-standout-vehicle-136 | Maibatsu Manchez (Pink/Blue) | vehicle | 345.2, 478.6 | kept as approximate legacy pin | ATMs (0.53) |
| pin-open-vehicle-spawn-228 | Maibatsu Manchez (roof hatch) | vehicle | 460.6, 563.6 | kept as approximate legacy pin | Unnamed building (0.42) |
| pin-open-standout-vehicle-007 | Maibatsu MyWays Manchez | vehicle | 373, 280 | kept as approximate legacy pin | Train Bridge (0.23) |
| pin-open-standout-vehicle-226 | Maibatsu Nugget Boomazoom | vehicle | 518.5, 473 | kept as approximate legacy pin | Unnamed building (0.43) |
| pin-open-standout-vehicle-252 | Maibatsu Party Girl Penumbra | vehicle | 304.6, 505.2 | kept as approximate legacy pin | Still Waters (1.10) |
| pin-open-vehicle-spawn-274 | Maibatsu Penumbra | vehicle | 476.1, 488.6 | kept as approximate legacy pin | Street Ambush (0.56) |
| pin-open-vehicle-spawn-144 | Maibatsu Penumbra (Shirley's) | vehicle | 440.4, 684.8 | kept as approximate legacy pin | Shirley's House (0.26) |
| pin-open-standout-vehicle-086 | Maibatsu Penumbra FF (Paul Walker tribute) | vehicle | 529.5, 472 | kept as approximate legacy pin | Bus stops (0.63) |
| pin-open-standout-vehicle-094 | Maibatsu Pharaoh Sanchez | vehicle | 273.7, 417.5 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-standout-vehicle-194 | Maibatsu Pink Champagne Caddy | vehicle | 514.6, 393.9 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-standout-vehicle-166 | Maibatsu Punk Putter Caddy | vehicle | 475.8, 344.6 | kept as approximate legacy pin | Unnamed building (0.57) |
| pin-open-vehicle-spawn-127 | Maibatsu Royal Sanchez | vehicle | 390.3, 576.3 | kept as approximate legacy pin | Scoop Containers (0.22) |
| pin-open-vehicle-spawn-245 | Maibatsu Sanchez | vehicle | 389.9, 260 | kept as approximate legacy pin | Unnamed building (1.06) |
| pin-open-vehicle-spawn-452 | Maibatsu Sanchez | vehicle | 453.7, 577 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-vehicle-spawn-464 | Maibatsu Sanchez | vehicle | 483.7, 483.1 | kept as approximate legacy pin | Synthetics Lab - Crosstown 5 (0.39) |
| pin-open-vehicle-spawn-478 | Maibatsu Sanchez | vehicle | 310.7, 423.3 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-vehicle-spawn-533 | Maibatsu Sanchez | vehicle | 426.7, 644.8 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-632 | Maibatsu Sanchez | vehicle | 369.8, 291.7 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-671 | Maibatsu Sanchez | vehicle | 386, 347.6 | kept as approximate legacy pin | Yellow box (tunnel) (0.37) |
| pin-open-standout-vehicle-247 | Maibatsu Seashell Boomazoom | vehicle | 521.8, 499.9 | kept as approximate legacy pin | Unnamed building (0.73) |
| pin-open-standout-vehicle-058 | Maibatsu Speedy Boomazoom | vehicle | 477.8, 513.3 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-vehicle-spawn-168 | Maibatsu Sunset Sanchez | vehicle | 348.6, 289 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-222 | Maibatsu Swampy Sal's Caddy | vehicle | 408.1, 468.6 | kept as approximate legacy pin | Unnamed building (1.47) |
| pin-open-standout-vehicle-193 | Maibatsu Sweet Land Caddy | vehicle | 440.1, 392.8 | kept as approximate legacy pin | Mamma B's Homemade Wine (0.64) |
| pin-open-standout-vehicle-154 | Maibatsu Tactical Caddy | vehicle | 380, 282.4 | kept as approximate legacy pin | The Cowboy's Prayer Is To Die Young (0.38) |
| pin-open-standout-vehicle-064 | Maibatsu Tropical Manchez | vehicle | 459, 569.2 | kept as approximate legacy pin | Safe (0.30) |
| pin-open-vehicle-request-019 | Mamba GT Shell (Wyman's request) | vehicle | 356.4, 437.2 | kept as approximate legacy pin | Thien Trinh - Silver (1.14) |
| pin-open-vehicle-spawn-001 | Mammatus | vehicle | 425.1, 645.3 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-242 | Mammoth Dodo | vehicle | 371, 649.9 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (0.64) |
| pin-open-vehicle-spawn-468 | Mammoth Dodo | vehicle | 547.5, 412.2 | kept as approximate legacy pin | Unnamed building (1.37) |
| pin-open-vehicle-spawn-281 | Mammoth Dodo (Brian's) | vehicle | 432.5, 692.6 | kept as approximate legacy pin | Unnamed building (0.65) |
| pin-open-vehicle-spawn-064 | Mammoth Patriot '92 | vehicle | 427.8, 645.5 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-640 | Mammoth Patriot '92 | vehicle | 429.2, 624.3 | kept as approximate legacy pin | Scoop Containers (0.78) |
| pin-open-standout-vehicle-133 | Manga-Livery Hatchback | vehicle | 307.7, 511.7 | kept as approximate legacy pin | Safe (0.08) |
| pin-open-vehicle-spawn-080 | Manhole Tags: Reward Car | vehicle | 537.6, 498.6 | kept as approximate legacy pin | Andrew Node's Thrax (0.16) |
| pin-open-vehicle-spawn-023 | Martha's Declasse | vehicle | 386.7, 252.8 | kept as approximate legacy pin | Nevaeh - Standard (3.59) |
| pin-open-vehicle-spawn-014 | Maverick (helicopter) | vehicle | 544.4, 445.8 | kept as approximate legacy pin | Penmarch Isle Hospital Helipad (0.08) |
| pin-open-standout-vehicle-057 | Mer-Can Blast | vehicle | 325.3, 513.2 | kept as approximate legacy pin | Crop Circles Donuts & Coffee (2.13) |
| pin-open-vehicle-spawn-430 | Mer-Can Blast | vehicle | 237.4, 496.5 | kept as approximate legacy pin | Meteorite Fragment (0.79) |
| pin-open-vehicle-spawn-451 | Mer-Can Blast | vehicle | 299.5, 543.7 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-vehicle-spawn-522 | Mer-Can Blast | vehicle | 275.9, 417.5 | kept as approximate legacy pin | Shovel - Standard (1.74) |
| pin-open-vehicle-spawn-457 | Mer-Can Blast (filled with alligators) | vehicle | 356.4, 592.2 | kept as approximate legacy pin | Safe (0.77) |
| pin-open-standout-vehicle-110 | MER-CAN Outlaw Love Buggy | vehicle | 315.5, 371.5 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-vehicle-spawn-040 | Mer-Can Outlaw UTV (Purple) | vehicle | 295.3, 483.2 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-vehicle-spawn-031 | Military Helicopter | vehicle | 283.4, 733.3 | kept as approximate legacy pin | Stunt jump (3.47) |
| pin-open-vehicle-spawn-058 | Military Helicopter | vehicle | 371, 724.1 | kept as approximate legacy pin | Maroon Key Helipad (0.34) |
| pin-open-standout-vehicle-305 | Monster Futo | vehicle | 312.4, 410.3 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-vehicle-spawn-566 | MTL CR5013 | vehicle | 400.5, 567.9 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-530 | MTL CR5013 | vehicle | 306.7, 405.8 | kept as approximate legacy pin | Unnamed building (1.10) |
| pin-open-vehicle-spawn-605 | MTL CR5013 | vehicle | 336.1, 392.1 | kept as approximate legacy pin | Construction Site (1.68) |
| pin-open-vehicle-spawn-417 | MTL Dump Truck | vehicle | 332.7, 530.2 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-565 | MTL Dump Truck | vehicle | 400.7, 566.6 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-192 | MTL Dumper | vehicle | 339.3, 395.2 | kept as approximate legacy pin | Scoop Containers (2.96) |
| pin-open-standout-vehicle-279 | Nagasaki Azalea Street Blazer | vehicle | 375.9, 607.9 | kept as approximate legacy pin | Danny McLean - Standard (0.18) |
| pin-open-standout-vehicle-234 | Nagasaki Bogskimmer Sea Sparrow | vehicle | 379.9, 482.8 | kept as approximate legacy pin | Marina (1.13) |
| pin-open-standout-vehicle-297 | Nagasaki Chrome Street Blazer | vehicle | 342.5, 395.7 | kept as approximate legacy pin | Scoop Containers (0.44) |
| pin-open-standout-vehicle-031 | Nagasaki Hung Carbos RS | vehicle | 453.9, 393.6 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-323 | Nagasaki KD's SFB 1000 | vehicle | 477.1, 474.2 | kept as approximate legacy pin | Pay 'n' Spray - La Perle (0.38) |
| pin-open-standout-vehicle-083 | Nagasaki Rudolph Tao | vehicle | 425.9, 704.2 | kept as approximate legacy pin | Curiosities: Christmas House (0.70) |
| pin-open-vehicle-spawn-026 | Nagasaki Sea Sparrow | vehicle | 381.5, 648 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-048 | Nagasaki Sea Sparrow | vehicle | 449.2, 345 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-056 | Nagasaki Sea Sparrow | vehicle | 428, 647.1 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-081 | Nagasaki Sea Sparrow | vehicle | 414.9, 654.5 | kept as approximate legacy pin | Van Stuck in the Mud (2.92) |
| pin-open-vehicle-spawn-087 | Nagasaki Sea Sparrow | vehicle | 403.9, 631.8 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-210 | Nagasaki Sea Sparrow | vehicle | 374.5, 627.5 | kept as approximate legacy pin | Unnamed building (0.75) |
| pin-open-vehicle-spawn-239 | Nagasaki Sea Sparrow | vehicle | 375.7, 645.6 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-554 | Nagasaki Sea Sparrow | vehicle | 547.1, 410.3 | kept as approximate legacy pin | Unnamed building (2.69) |
| pin-open-vehicle-spawn-655 | Nagasaki Sea Sparrow | vehicle | 390.5, 358.3 | kept as approximate legacy pin | Thrillbilly Mud Club Bar (2.03) |
| pin-open-vehicle-spawn-334 | Nagasaki SFB 1000 | vehicle | 297.2, 442.9 | kept as approximate legacy pin | Turn 40 (2.83) |
| pin-open-vehicle-spawn-548 | Nagasaki SFB 1000 | vehicle | 475.5, 516.3 | kept as approximate legacy pin | Euroform Automotive (0.52) |
| pin-open-vehicle-spawn-665 | Nagasaki SFB 1000 | vehicle | 477, 498.5 | kept as approximate legacy pin | Nightlight Schafter (0.50) |
| pin-open-vehicle-spawn-269 | Nagasaki SFB1000 | vehicle | 304.4, 417.6 | kept as approximate legacy pin | Gang Execution (0.60) |
| pin-open-standout-vehicle-317 | Nagasaki Smokescreen Carbon RS | vehicle | 318.4, 388.2 | kept as approximate legacy pin | Stunt jump (1.96) |
| pin-open-vehicle-spawn-301 | Nagasaki Street Blazer | vehicle | 408.6, 251.1 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-vehicle-spawn-635 | Nagasaki Street Blazer | vehicle | 341.6, 363.7 | kept as approximate legacy pin | Suspicious Abandoned Car (0.40) |
| pin-open-vehicle-spawn-150 | Nagasaki Tao (boat) | vehicle | 435.2, 686.7 | kept as approximate legacy pin | Unnamed building (1.71) |
| pin-open-vehicle-spawn-205 | Nagasaki Tao (Kraken paint) | vehicle | 452.9, 682 | kept as approximate legacy pin | Unnamed building (0.89) |
| pin-open-vehicle-spawn-045 | Nagasaki Tao, Seashark Hydroblast & Seashark Sedna (dock) | vehicle | 410, 249.3 | kept as approximate legacy pin | Unnamed building (0.61) |
| pin-open-vehicle-spawn-208 | Nagasaki Trail Blazer | vehicle | 439.7, 687.9 | kept as approximate legacy pin | Unnamed building (0.25) |
| pin-open-vehicle-spawn-047 | National Park Rangers Maverick | vehicle | 423.8, 262.1 | kept as approximate legacy pin | Helipad in Lummox County #2 (0.26) |
| pin-open-vehicle-spawn-099 | Obey Animus | vehicle | 461.5, 421 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-vehicle-spawn-465 | Obey Animus | vehicle | 425.2, 706.2 | kept as approximate legacy pin | Unnamed building (0.99) |
| pin-open-vehicle-spawn-252 | Ocelot Jugular | vehicle | 467.1, 428.1 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-vehicle-spawn-316 | Ocelot Jugular | vehicle | 426.1, 615.2 | kept as approximate legacy pin | Bus stops (0.14) |
| pin-open-vehicle-spawn-360 | Ocelot Jugular | vehicle | 444.3, 513.3 | kept as approximate legacy pin | Congress Inn (2.32) |
| pin-open-vehicle-spawn-366 | Ocelot Jugular | vehicle | 504.8, 447.2 | kept as approximate legacy pin | Electric chargers (0.31) |
| pin-open-vehicle-spawn-367 | Ocelot Jugular | vehicle | 500, 482.2 | kept as approximate legacy pin | Bus stops (0.88) |
| pin-open-vehicle-spawn-391 | Ocelot Jugular | vehicle | 510.9, 511.3 | kept as approximate legacy pin | Yellow box (phone box on the wall) (0.87) |
| pin-open-vehicle-spawn-393 | Ocelot Jugular | vehicle | 503.5, 416.2 | kept as approximate legacy pin | ATMs (0.93) |
| pin-open-vehicle-spawn-397 | Ocelot Jugular | vehicle | 468.3, 499.6 | kept as approximate legacy pin | Jakob Markic - Silver (0.90) |
| pin-open-vehicle-spawn-398 | Ocelot Jugular | vehicle | 472.2, 505.6 | kept as approximate legacy pin | Unnamed building (0.71) |
| pin-open-vehicle-spawn-402 | Ocelot Jugular | vehicle | 469.4, 477.4 | kept as approximate legacy pin | Police Pursuit of the Fox (0.33) |
| pin-open-vehicle-spawn-404 | Ocelot Jugular | vehicle | 466, 483.4 | kept as approximate legacy pin | Katie K - Standard (1.09) |
| pin-open-vehicle-spawn-410 | Ocelot Jugular | vehicle | 451.4, 592 | kept as approximate legacy pin | Gator Plaza Sign (0.81) |
| pin-open-vehicle-spawn-413 | Ocelot Jugular | vehicle | 570.4, 523.9 | kept as approximate legacy pin | Unnamed building (1.78) |
| pin-open-vehicle-spawn-499 | Ocelot Jugular | vehicle | 479, 509.5 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-vehicle-spawn-500 | Ocelot Jugular | vehicle | 478.4, 504.1 | kept as approximate legacy pin | Unnamed building (0.58) |
| pin-open-vehicle-spawn-501 | Ocelot Jugular | vehicle | 471.6, 487.6 | kept as approximate legacy pin | ATMs (0.75) |
| pin-open-vehicle-spawn-504 | Ocelot Jugular | vehicle | 463.7, 515.9 | kept as approximate legacy pin | Food Mart (1.22) |
| pin-open-vehicle-spawn-505 | Ocelot Jugular | vehicle | 470, 524.2 | kept as approximate legacy pin | Unnamed building (0.63) |
| pin-open-vehicle-spawn-507 | Ocelot Jugular | vehicle | 472.6, 534.2 | kept as approximate legacy pin | Vice City Megamart (0.45) |
| pin-open-vehicle-spawn-517 | Ocelot Jugular | vehicle | 416.9, 718.9 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-vehicle-spawn-563 | Ocelot Jugular | vehicle | 507.6, 383.2 | kept as approximate legacy pin | Electric chargers (0.53) |
| pin-open-vehicle-spawn-578 | Ocelot Jugular | vehicle | 441.4, 682.8 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-vehicle-spawn-620 | Ocelot Jugular | vehicle | 462.7, 504.3 | kept as approximate legacy pin | Bus stops (1.11) |
| pin-open-vehicle-spawn-631 | Ocelot Jugular | vehicle | 467.3, 553.4 | kept as approximate legacy pin | Safe (0.35) |
| pin-open-vehicle-request-027 | Ocelot Jugular (Randy's request) | vehicle | 468.2, 416.7 | kept as approximate legacy pin | Bloodless Jugular (0.14) |
| pin-open-standout-vehicle-280 | Osprey DriveShaft Journey | vehicle | 369.3, 609.2 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-standout-vehicle-171 | Osprey Erotic Journey | vehicle | 422.6, 361.3 | kept as approximate legacy pin | Under the Bridge (2.17) |
| pin-open-standout-vehicle-277 | Osprey Erotic Journey | vehicle | 383.8, 607.2 | kept as approximate legacy pin | Unnamed building (1.16) |
| pin-open-vehicle-spawn-321 | Osprey Journey '78 | vehicle | 280.8, 398.8 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-104 | Partytime Caddy | vehicle | 307.1, 399.5 | kept as approximate legacy pin | Juice Fruit Sign (0.44) |
| pin-open-standout-vehicle-100 | Peacock Sovereign (motorcycle) | vehicle | 317.2, 536.8 | kept as approximate legacy pin | Safe (0.15) |
| pin-open-standout-vehicle-248 | Pegassi Dante's Vitello | vehicle | 530.9, 500.4 | kept as approximate legacy pin | Unnamed building (0.71) |
| pin-open-standout-vehicle-022 | Pegassi Gold Rope Infernus | vehicle | 426.4, 369.7 | kept as approximate legacy pin | Safe (1.16) |
| pin-open-standout-vehicle-090 | Pegassi Gold Rush Tempesta | vehicle | 573.8, 494.4 | kept as approximate legacy pin | Tow Truck Scuffle (0.71) |
| pin-open-standout-vehicle-240 | Pegassi Gold Rush Tempesta | vehicle | 574.7, 486.6 | kept as approximate legacy pin | Cirque de Cuisine (0.91) |
| pin-open-vehicle-spawn-197 | Pegassi Infernus '96 | vehicle | 526, 468 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-vehicle-spawn-349 | Pegassi Infernus '96 | vehicle | 303, 523.6 | kept as approximate legacy pin | Safe (0.45) |
| pin-open-vehicle-spawn-663 | Pegassi Infernus '96 | vehicle | 281.1, 492.2 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-standout-vehicle-102 | Pegassi Infernus (purple) | vehicle | 531, 495.8 | kept as approximate legacy pin | Unnamed building (0.63) |
| pin-open-standout-vehicle-236 | Pegassi Lipgloss Vitello | vehicle | 487, 484.8 | kept as approximate legacy pin | Electric chargers (0.64) |
| pin-open-standout-vehicle-140 | Pegassi Lustrous Toros | vehicle | 539.7, 471.9 | kept as approximate legacy pin | Safe (0.13) |
| pin-open-vehicle-spawn-669 | Pegassi Speeder | vehicle | 481.3, 587.2 | kept as approximate legacy pin | Marina (2.41) |
| pin-open-standout-vehicle-115 | Pegassi Splattered Vitello | vehicle | 287.3, 493.4 | kept as approximate legacy pin | Splattered House (0.43) |
| pin-open-vehicle-spawn-007 | Pegassi Tempesta | vehicle | 491.5, 473.6 | kept as approximate legacy pin | Dutch Courage (0.36) |
| pin-open-vehicle-spawn-024 | Pegassi Tempesta | vehicle | 502.5, 441.7 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-vehicle-spawn-039 | Pegassi Tempesta | vehicle | 282.4, 503 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-vehicle-spawn-353 | Pegassi Tempesta | vehicle | 538.3, 472.2 | kept as approximate legacy pin | Safe (0.42) |
| pin-open-vehicle-spawn-539 | Pegassi Tempesta | vehicle | 510.5, 541.1 | kept as approximate legacy pin | Orca: A Whole Different Animal (1.27) |
| pin-open-standout-vehicle-089 | Pegassi Tempesta (Gold) | vehicle | 563.5, 432.5 | kept as approximate legacy pin | Crimson Palms Champagne Bar (0.71) |
| pin-open-vehicle-spawn-018 | Pegassi Tempesta (Off-Road Kit) | vehicle | 501.2, 454.6 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-vehicle-spawn-027 | Pegassi Toros | vehicle | 357.2, 367.3 | kept as approximate legacy pin | Informal Target Practice (1.09) |
| pin-open-vehicle-spawn-072 | Pegassi Toros | vehicle | 541.8, 492 | kept as approximate legacy pin | Safe (0.92) |
| pin-open-vehicle-spawn-114 | Pegassi Toros | vehicle | 467.6, 414.6 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-vehicle-spawn-160 | Pegassi Toros | vehicle | 491.4, 496.8 | kept as approximate legacy pin | NINE1NINE (0.56) |
| pin-open-vehicle-spawn-191 | Pegassi Toros | vehicle | 529.1, 478.7 | kept as approximate legacy pin | Ichiro Yamada - Bronze (0.31) |
| pin-open-vehicle-spawn-297 | Pegassi Toros | vehicle | 538.3, 471.9 | kept as approximate legacy pin | Safe (0.30) |
| pin-open-vehicle-spawn-299 | Pegassi Toros | vehicle | 525.6, 499.2 | kept as approximate legacy pin | Unnamed building (0.70) |
| pin-open-vehicle-spawn-347 | Pegassi Toros | vehicle | 286, 493.9 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-vehicle-spawn-374 | Pegassi Toros | vehicle | 560.8, 442.2 | kept as approximate legacy pin | Unnamed building (0.93) |
| pin-open-vehicle-spawn-392 | Pegassi Toros | vehicle | 507.9, 448.4 | kept as approximate legacy pin | MR.I - Pink (0.58) |
| pin-open-vehicle-spawn-412 | Pegassi Toros | vehicle | 357.6, 740.7 | kept as approximate legacy pin | American Eel (1.09) |
| pin-open-vehicle-spawn-538 | Pegassi Toros | vehicle | 510.9, 541.6 | kept as approximate legacy pin | Remote Strike (0.78) |
| pin-open-vehicle-spawn-619 | Pegassi Toros | vehicle | 568.5, 482.4 | kept as approximate legacy pin | Sobriety Test (0.49) |
| pin-open-vehicle-spawn-479 | Pegassi Toros (gold) | vehicle | 448.2, 299.3 | kept as approximate legacy pin | — |
| pin-open-vehicle-request-026 | Pegassi Toros (Randy's request) | vehicle | 460.8, 568.1 | kept as approximate legacy pin | Randy Vehicle: Bravado Banshee (0.15) |
| pin-open-standout-vehicle-042 | Pegassi Valiant Tempesta | vehicle | 569.3, 465.7 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-vehicle-spawn-038 | Pegassi Vitello | vehicle | 282.1, 499.9 | kept as approximate legacy pin | Unnamed building (0.47) |
| pin-open-vehicle-spawn-104 | Pegassi Vitello | vehicle | 281.1, 489.1 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-vehicle-spawn-110 | Pegassi Vitello | vehicle | 541.1, 492.1 | kept as approximate legacy pin | Safe (0.33) |
| pin-open-vehicle-spawn-155 | Pegassi Vitello | vehicle | 532.5, 496.6 | kept as approximate legacy pin | Basketball hoops (0.56) |
| pin-open-vehicle-spawn-203 | Pegassi Vitello | vehicle | 476.1, 591 | kept as approximate legacy pin | Unnamed building (0.95) |
| pin-open-vehicle-spawn-251 | Pegassi Vitello | vehicle | 301.8, 518.5 | kept as approximate legacy pin | Safe (0.74) |
| pin-open-vehicle-spawn-285 | Pegassi Vitello | vehicle | 558.7, 429.8 | kept as approximate legacy pin | Aichi (0.11) |
| pin-open-vehicle-spawn-525 | Pegassi Vitello | vehicle | 531.1, 474.2 | kept as approximate legacy pin | Noah Marcus - Bronze (0.30) |
| pin-open-standout-vehicle-137 | Pegassi Vitello (Orange) | vehicle | 279.8, 494.3 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-standout-vehicle-123 | Pfister '88 Comet | vehicle | 571.8, 494.3 | kept as approximate legacy pin | Steven Kendricks - Standard (0.66) |
| pin-open-vehicle-spawn-247 | Pfister Astron | vehicle | 513.2, 412.8 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-vehicle-spawn-531 | Pfister Astron | vehicle | 299.4, 518.5 | kept as approximate legacy pin | Safe (0.15) |
| pin-open-standout-vehicle-230 | Pfister Bubblegum Growler | vehicle | 528, 475.7 | kept as approximate legacy pin | Anthony Ross - Dusty Pink (0.15) |
| pin-open-standout-vehicle-052 | Pfister Class Act Comet | vehicle | 531.3, 501.5 | kept as approximate legacy pin | Unnamed building (0.56) |
| pin-open-vehicle-spawn-651 | Pfister Comet '88 | vehicle | 457.2, 507.9 | kept as approximate legacy pin | Yellow box (Ride & Glide roof) (0.91) |
| pin-open-vehicle-spawn-206 | Pfister Comet '88 (purple, custom rims) | vehicle | 537.4, 468.8 | kept as approximate legacy pin | Unnamed building (0.56) |
| pin-open-standout-vehicle-135 | Pfister Comet ('88) | vehicle | 279.5, 491.2 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-vehicle-spawn-175 | PFISTER COMET 88 | vehicle | 528.2, 474.5 | kept as approximate legacy pin | Yellow box (portable toilet) (0.53) |
| pin-open-vehicle-spawn-248 | Pfister Comet S2 | vehicle | 532, 477.2 | kept as approximate legacy pin | Safe (0.32) |
| pin-open-vehicle-spawn-409 | Pfister Comet S2 | vehicle | 502.7, 457.8 | kept as approximate legacy pin | Unnamed building (0.60) |
| pin-open-vehicle-spawn-433 | Pfister Comet S2 | vehicle | 434.2, 695.3 | kept as approximate legacy pin | Brian's Marina Boat Racks (0.35) |
| pin-open-vehicle-spawn-491 | Pfister Comet S2 | vehicle | 305.4, 427.2 | kept as approximate legacy pin | Unnamed building (1.95) |
| pin-open-vehicle-spawn-642 | Pfister Comet S2 | vehicle | 297.9, 444.1 | kept as approximate legacy pin | Gellhorn Raceway (3.30) |
| pin-open-vehicle-spawn-146 | Pfister Comet S2 ('SO SALTY' plate) | vehicle | 516.6, 400.8 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-vehicle-spawn-119 | Pfister Comet S2 (orange) | vehicle | 517.2, 436 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-vehicle-spawn-311 | Pfister Growler | vehicle | 568.7, 523.8 | kept as approximate legacy pin | Unnamed building (2.79) |
| pin-open-vehicle-spawn-428 | Pfister Growler | vehicle | 355, 606.8 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-vehicle-spawn-495 | Pfister Growler | vehicle | 306.8, 515.9 | kept as approximate legacy pin | Unnamed building (0.80) |
| pin-open-vehicle-spawn-550 | Pfister Growler | vehicle | 568.4, 484.5 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-vehicle-spawn-181 | PFISTER GROWLER | vehicle | 460.4, 566.9 | kept as approximate legacy pin | Marlin Motors (0.63) |
| pin-open-vehicle-request-021 | Pfister Growler (Randy's request) | vehicle | 460.4, 566.7 | kept as approximate legacy pin | Marlin Motors (0.60) |
| pin-open-standout-vehicle-112 | Pfister Growler (Vanessa's) | vehicle | 481.4, 469 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-vehicle-spawn-010 | Pfister Neon | vehicle | 291.6, 492.9 | kept as approximate legacy pin | Unnamed building (1.42) |
| pin-open-vehicle-spawn-263 | Pfister Neon | vehicle | 561, 510.7 | kept as approximate legacy pin | Safe (1.89) |
| pin-open-vehicle-spawn-454 | Pfister Neon | vehicle | 516, 473.4 | kept as approximate legacy pin | Unnamed building (0.50) |
| pin-open-vehicle-spawn-516 | Pfister Neon | vehicle | 529.8, 479 | kept as approximate legacy pin | Ichiro Yamada - Bronze (0.61) |
| pin-open-vehicle-spawn-590 | Pfister Neon | vehicle | 574, 466.9 | kept as approximate legacy pin | No Flusher Tags: No Flusher Tag - Washington Beach 5 (1.19) |
| pin-open-standout-vehicle-229 | Pfister Pink Licorice Astron | vehicle | 528.1, 475.7 | kept as approximate legacy pin | Anthony Ross - Dusty Pink (0.22) |
| pin-open-vehicle-spawn-176 | Pfister Pink-Licorice-Astron | vehicle | 506.8, 413.9 | kept as approximate legacy pin | Vice City Casino (0.97) |
| pin-open-vehicle-spawn-092 | Piccia Furia | vehicle | 535.8, 494.2 | kept as approximate legacy pin | Police Pursuit of the Fox (0.39) |
| pin-open-vehicle-spawn-204 | Piccia Furia | vehicle | 476.6, 591.3 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-vehicle-spawn-427 | Piccia Furia | vehicle | 471.6, 582.5 | kept as approximate legacy pin | Unnamed building (0.82) |
| pin-open-vehicle-spawn-472 | Piccia Furia | vehicle | 480.5, 343.6 | kept as approximate legacy pin | Electric chargers (3.21) |
| pin-open-vehicle-spawn-492 | Piccia Furia | vehicle | 305.5, 426.6 | kept as approximate legacy pin | Unnamed building (1.77) |
| pin-open-vehicle-spawn-613 | Piccia Furia | vehicle | 315.1, 502.4 | kept as approximate legacy pin | Fontana Motorsports (1.14) |
| pin-open-standout-vehicle-119 | Pink Gallivanter Baller II | vehicle | 474.9, 429.8 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-standout-vehicle-131 | Pink Speedboat | vehicle | 487.1, 577 | kept as approximate legacy pin | Bull & Buck Steakhouse (1.51) |
| pin-open-standout-vehicle-145 | Princess Jubilee | vehicle | 521.2, 472.4 | kept as approximate legacy pin | Safe (0.19) |
| pin-open-vehicle-spawn-097 | Principe Alvino | vehicle | 283.3, 503.9 | kept as approximate legacy pin | Safe (0.39) |
| pin-open-vehicle-spawn-423 | Principe Alvino V1 | vehicle | 483.5, 484.2 | kept as approximate legacy pin | Rion Yapa - Silver (0.16) |
| pin-open-vehicle-spawn-614 | Principe Alvino V1 | vehicle | 307.5, 516.1 | kept as approximate legacy pin | Unnamed building (1.10) |
| pin-open-standout-vehicle-242 | Principe Burnished Alvino | vehicle | 538.3, 497.5 | kept as approximate legacy pin | Unnamed building (1.16) |
| pin-open-standout-vehicle-106 | Principe Emilio's Lectro | vehicle | 477.5, 489.5 | kept as approximate legacy pin | Emilio's Auto Center (0.16) |
| pin-open-standout-vehicle-274 | Principe Thicc Esskey | vehicle | 458.4, 567.1 | kept as approximate legacy pin | Geographies of Trash - Pallets (0.12) |
| pin-open-standout-vehicle-296 | Progen Black Widow Emerus | vehicle | 550.2, 525.3 | kept as approximate legacy pin | Container Crane #7 (0.87) |
| pin-open-vehicle-spawn-149 | Progen Emerus | vehicle | 497.8, 463.5 | kept as approximate legacy pin | Unnamed building (0.65) |
| pin-open-vehicle-spawn-286 | Progen Emerus | vehicle | 567.1, 499.8 | kept as approximate legacy pin | DIV Hicksonian (0.93) |
| pin-open-vehicle-spawn-237 | Progen Emerus (parking lot) | vehicle | 533.4, 569.2 | kept as approximate legacy pin | Basketball hoops (0.74) |
| pin-open-standout-vehicle-235 | Progen Honeycomb Emerus | vehicle | 487.2, 484.8 | kept as approximate legacy pin | Electric chargers (0.45) |
| pin-open-standout-vehicle-130 | Progen Seaspray Emerus | vehicle | 279.8, 493.2 | kept as approximate legacy pin | Unnamed building (0.60) |
| pin-open-vehicle-spawn-005 | R33 Skyline-style Sports Car | vehicle | 309.4, 422 | kept as approximate legacy pin | Unnamed building (0.74) |
| pin-open-vehicle-spawn-207 | Rare Bicycle | vehicle | 442.5, 686 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-vehicle-spawn-134 | Rental Bus (church) | vehicle | 314.6, 384.5 | kept as approximate legacy pin | Port Gellhorn Center of Praise & Purpose (0.95) |
| pin-open-vehicle-spawn-270 | Reynolds Kit Car | vehicle | 538, 468.7 | kept as approximate legacy pin | Unnamed building (0.82) |
| pin-open-wyman-car-011 | Reynolds Kit Car part 1/5 | vehicle | 467.6, 529.2 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-wyman-car-012 | Reynolds Kit Car part 2/5 | vehicle | 538.2, 468.8 | kept as approximate legacy pin | Unnamed building (0.97) |
| pin-open-wyman-car-013 | Reynolds Kit Car part 3/5 | vehicle | 269.7, 413 | kept as approximate legacy pin | Scoop Containers (0.60) |
| pin-open-wyman-car-014 | Reynolds Kit Car part 4/5 | vehicle | 357.2, 619.4 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-wyman-car-015 | Reynolds Kit Car part 5/5 | vehicle | 279.7, 493.3 | kept as approximate legacy pin | Unnamed building (0.54) |
| pin-open-standout-vehicle-262 | Reynolds Revival Kit Car | vehicle | 324.1, 518.2 | kept as approximate legacy pin | Wyman's Cars: Wyman's Scrapyard (1.58) |
| pin-open-vehicle-spawn-036 | Riata ('70) | vehicle | 316.1, 712.4 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-standout-vehicle-174 | Rugger Henshaw Rhode | vehicle | 444.2, 373.9 | kept as approximate legacy pin | Channel Catfish (3.98) |
| pin-open-vehicle-spawn-610 | Rugger Rhode | vehicle | 514.9, 568.4 | kept as approximate legacy pin | Vice City Oceanarium (1.68) |
| pin-open-vehicle-spawn-537 | Rugger Rhode (Tide Zilla) | vehicle | 306.7, 417.6 | kept as approximate legacy pin | Unnamed building (0.90) |
| pin-open-vehicle-spawn-136 | Rumpo (wreck) | vehicle | 306.7, 389.2 | kept as approximate legacy pin | Unnamed building (0.59) |
| pin-open-vehicle-spawn-163 | S23 CCS (riverboat) | vehicle | 322.5, 664.8 | kept as approximate legacy pin | Meteorite Fragment (0.70) |
| pin-open-standout-vehicle-260 | Schyster Born Free Deviant | vehicle | 324.9, 517.7 | kept as approximate legacy pin | Wyman's Cars: Wyman's Scrapyard (0.65) |
| pin-open-vehicle-spawn-528 | Schyster Deviant '72 | vehicle | 315.6, 380.5 | kept as approximate legacy pin | Gellhorn Taxi (0.59) |
| pin-open-vehicle-spawn-362 | Schyster PMP 700 | vehicle | 469.4, 487.7 | kept as approximate legacy pin | Cipher Mall (0.30) |
| pin-open-vehicle-spawn-469 | Schyster PMP 700 | vehicle | 481, 465.1 | kept as approximate legacy pin | Safe (0.42) |
| pin-open-vehicle-spawn-589 | Schyster Woodland '85 | vehicle | 339.1, 299.1 | kept as approximate legacy pin | Attempted Carjacking (1.71) |
| pin-open-vehicle-spawn-653 | Schyster Woodland '85 | vehicle | 474.1, 513.9 | kept as approximate legacy pin | Unnamed building (0.36) |
| pin-open-vehicle-spawn-063 | Sea Sparrow | vehicle | 407.7, 616.8 | kept as approximate legacy pin | Swamp Witch (3.49) |
| pin-open-vehicle-spawn-194 | Sea Sparrow | vehicle | 323.2, 587.9 | kept as approximate legacy pin | Scoop Crate (1.22) |
| pin-open-vehicle-spawn-016 | Sea Sparrow (helicopter) | vehicle | 379.9, 605.6 | kept as approximate legacy pin | Scoop Containers (2.43) |
| pin-open-vehicle-spawn-046 | Seaplane (Dodo) | vehicle | 307.9, 527.1 | kept as approximate legacy pin | Capri Helipad (0.27) |
| pin-open-vehicle-spawn-108 | Seaplanes and Helicopters (island) | vehicle | 547.6, 411.8 | kept as approximate legacy pin | Unnamed building (1.55) |
| pin-open-standout-vehicle-134 | Seashark (Leonida Man) | vehicle | 388.6, 634.6 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-443 | Seashark Azure | vehicle | 409.6, 471.4 | kept as approximate legacy pin | Yellow box (Chomp Stop shoreline) (0.57) |
| pin-open-vehicle-spawn-615 | Seashark Azure | vehicle | 468.2, 587.7 | kept as approximate legacy pin | Payo Canal (1.32) |
| pin-open-standout-vehicle-080 | Seashark Hydroblast | vehicle | 387.1, 641.2 | kept as approximate legacy pin | Giant Crab: Boathouse (0.28) |
| pin-open-vehicle-spawn-071 | Seashark Hydroblast | vehicle | 439, 684.9 | kept as approximate legacy pin | Basketball hoops (0.36) |
| pin-open-vehicle-spawn-322 | Seashark Sedena | vehicle | 331.8, 505.8 | kept as approximate legacy pin | Meteorite Fragment (3.91) |
| pin-open-vehicle-spawn-336 | Seashark Sedna | vehicle | 507.6, 407.6 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-standout-vehicle-109 | Seashark Sedna (Graffiti) | vehicle | 422.5, 708.2 | kept as approximate legacy pin | Unnamed building (0.66) |
| pin-open-standout-vehicle-078 | Seashark Westbound Azure | vehicle | 388.3, 634.5 | kept as approximate legacy pin | — |
| pin-open-car-meet-002 | Sebring Circle Car Meet | vehicle | 295.2, 504.8 | kept as approximate legacy pin | Beacon Circle Park (0.79) |
| pin-open-vehicle-spawn-089 | Sentinel '85 (custom) | vehicle | 301, 506.1 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-standout-vehicle-212 | Shitzu Typhoon Squalo | vehicle | 569, 460.6 | kept as approximate legacy pin | Bus stops (0.35) |
| pin-open-standout-vehicle-095 | Shyster Flower Child Woodland | vehicle | 419.5, 715.4 | kept as approximate legacy pin | Unnamed building (0.46) |
| pin-open-standout-vehicle-072 | Sirius '61 Sungrazer | vehicle | 364.8, 605.8 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-standout-vehicle-259 | Sirius Axanthic Transgressor | vehicle | 325, 517.3 | kept as approximate legacy pin | Wyman's Cars: Wyman's Scrapyard (0.35) |
| pin-open-standout-vehicle-032 | Sirius Holdout Sungrazer | vehicle | 412.7, 394.7 | kept as approximate legacy pin | Georgie Macklerath - Gold (0.18) |
| pin-open-vehicle-spawn-444 | Sirius Sungrazer '61 | vehicle | 367.2, 608 | kept as approximate legacy pin | Unnamed building (0.53) |
| pin-open-vehicle-spawn-467 | Sirius Sungrazer '61 | vehicle | 499.7, 459.3 | kept as approximate legacy pin | Vice Vinyl (0.19) |
| pin-open-vehicle-spawn-490 | Sirius Sungrazer '61 | vehicle | 316.1, 380.2 | kept as approximate legacy pin | Gellhorn Taxi (0.43) |
| pin-open-vehicle-spawn-547 | Sirius Sungrazer '61 | vehicle | 362.9, 605 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-vehicle-spawn-527 | Sirius Transgressor '67 | vehicle | 484.6, 482.9 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-vehicle-spawn-220 | Small Plane (hangar) | vehicle | 477.6, 387 | kept as approximate legacy pin | Couch Trap (3.38) |
| pin-open-standout-vehicle-107 | Spiderweb Coquette | vehicle | 453.6, 678.9 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-standout-vehicle-093 | Squalo "Street Art" | vehicle | 429.7, 697 | kept as approximate legacy pin | Basketball hoops (0.71) |
| pin-open-vehicle-spawn-126 | Stallion (1968) | vehicle | 305.7, 521.8 | kept as approximate legacy pin | Unnamed building (0.42) |
| pin-open-vehicle-spawn-298 | Stanley Furrow TC 2350 | vehicle | 344.9, 296.1 | kept as approximate legacy pin | Tusi Taufua - Green (2.26) |
| pin-open-vehicle-spawn-602 | Stanley Furrow TC 2350 | vehicle | 430.6, 386.7 | kept as approximate legacy pin | Wyatt Motors (2.49) |
| pin-open-car-dealership-001 | Status Auto Imports | vehicle | 494.8, 466.6 | kept as approximate legacy pin | Status Auto Resort (0.46) |
| pin-open-vehicle-spawn-152 | Sungrazer (garage behind the building) | vehicle | 429.9, 383.8 | kept as approximate legacy pin | Unnamed building (1.00) |
| pin-open-car-dealership-004 | Sunrise Premium Autos | vehicle | 460.8, 568.2 | kept as approximate legacy pin | Randy Vehicle: Bravado Banshee (0.05) |
| pin-open-standout-vehicle-023 | Taci Ragno | vehicle | 526.7, 373.8 | kept as approximate legacy pin | Meteorite Fragment (Pond) (2.79) |
| pin-open-vehicle-spawn-290 | Taci Ragno | vehicle | 471.5, 487.2 | kept as approximate legacy pin | ATMs (0.43) |
| pin-open-vehicle-spawn-044 | Tanks | vehicle | 282.7, 705.8 | kept as approximate legacy pin | Scoop Containers (0.28) |
| pin-open-vehicle-spawn-241 | Taxis (Stanier G2 & Karin Vivanite) | vehicle | 437.5, 496.1 | kept as approximate legacy pin | Safe (0.61) |
| pin-open-standout-vehicle-143 | Tormentor Street Blazer (ATV) | vehicle | 387.3, 247.1 | kept as approximate legacy pin | Stunt jump (0.58) |
| pin-open-vehicle-spawn-535 | Towjobs Tow Truck | vehicle | 420.2, 640.9 | kept as approximate legacy pin | J.D. Wild - Standard (1.54) |
| pin-open-vehicle-spawn-183 | Tractor Trailer | vehicle | 438.2, 693.8 | kept as approximate legacy pin | Missing Wife (0.80) |
| pin-open-vehicle-spawn-534 | Tractor with Manure Spreader | vehicle | 382.7, 392.9 | kept as approximate legacy pin | Yellow box (shed) (3.76) |
| pin-open-vehicle-spawn-042 | Truck (garage) | vehicle | 317, 403.4 | kept as approximate legacy pin | Beck R. Heffer - Orange (0.12) |
| pin-open-vehicle-spawn-060 | Truffade Thrax | vehicle | 416.2, 622.8 | kept as approximate legacy pin | Scoop Containers (0.02) |
| pin-open-vehicle-spawn-463 | Truffade Thrax | vehicle | 482.3, 546.7 | kept as approximate legacy pin | ATM (Towable) (0.31) |
| pin-open-vehicle-spawn-556 | Truffade Thrax | vehicle | 420.9, 622.8 | kept as approximate legacy pin | Scoop Containers (0.56) |
| pin-open-vehicle-request-022 | Truffade Thrax (Randy's request) | vehicle | 563.1, 558.9 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-vehicle-spawn-273 | Tuff BMX | vehicle | 317.6, 408.8 | kept as approximate legacy pin | President Blunt - Red (0.80) |
| pin-open-vehicle-spawn-329 | Tuff BMX | vehicle | 438.7, 688.4 | kept as approximate legacy pin | The Educated Woman - White (0.21) |
| pin-open-vehicle-spawn-434 | Tuff BMX | vehicle | 454.9, 497.8 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-vehicle-spawn-435 | Tuff BMX | vehicle | 452.4, 499.2 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-standout-vehicle-074 | Tuff Immortal BMX | vehicle | 431.1, 609.4 | kept as approximate legacy pin | Tuff Baseball Cap (0.41) |
| pin-open-standout-vehicle-244 | Tuff Millionaire BMX | vehicle | 471.5, 498 | kept as approximate legacy pin | Payday Loans Store - Little Cuba (0.03) |
| pin-open-standout-vehicle-088 | Twinstripe Vigero | vehicle | 411.1, 716.8 | kept as approximate legacy pin | Unnamed building (0.70) |
| pin-open-vehicle-spawn-222 | Übermacht '85 Sentinel | vehicle | 461.2, 570.8 | kept as approximate legacy pin | Ubermacht Dealership (0.66) |
| pin-open-vehicle-spawn-551 | Übermacht Apoc | vehicle | 451.8, 292.9 | kept as approximate legacy pin | Crowex Ambassador Sprunk - Platinum (0.50) |
| pin-open-vehicle-spawn-219 | Übermacht Apoc (Mandy's house) | vehicle | 442.7, 682.2 | kept as approximate legacy pin | Mandy's House (0.41) |
| pin-open-standout-vehicle-232 | Übermacht Bareback Cypher | vehicle | 486.4, 476.2 | kept as approximate legacy pin | Yellow box (top of the tower) (0.31) |
| pin-open-standout-vehicle-269 | Übermacht Booty FCR 1000 | vehicle | 454, 543.6 | kept as approximate legacy pin | Scoop Containers (0.82) |
| pin-open-standout-vehicle-319 | Übermacht Burning Cypher | vehicle | 312.3, 418.6 | kept as approximate legacy pin | Scoop Containers (0.32) |
| pin-open-vehicle-spawn-193 | Übermacht Cypher | vehicle | 312.7, 419 | kept as approximate legacy pin | Scoop Containers (0.26) |
| pin-open-vehicle-spawn-372 | Übermacht Cypher | vehicle | 451.8, 574.2 | kept as approximate legacy pin | Church (0.27) |
| pin-open-vehicle-spawn-425 | Übermacht Cypher | vehicle | 468.2, 550.2 | kept as approximate legacy pin | Swallow - Blue (0.92) |
| pin-open-vehicle-spawn-100 | Übermacht Cypher (track livery) | vehicle | 311.6, 430.9 | kept as approximate legacy pin | Electric chargers (0.58) |
| pin-open-standout-vehicle-320 | Übermacht Dogfight FCR | vehicle | 463.7, 545.6 | kept as approximate legacy pin | Unnamed building (0.94) |
| pin-open-vehicle-spawn-035 | Ubermacht FCR 1000 | vehicle | 504.7, 448.4 | kept as approximate legacy pin | Magazine 3 (Lucia, Hair) (0.13) |
| pin-open-vehicle-spawn-594 | Übermacht FCR 1000 | vehicle | 451.7, 683.7 | kept as approximate legacy pin | Book Swaps (0.47) |
| pin-open-vehicle-spawn-658 | Übermacht FCR 1000 | vehicle | 483.5, 483.8 | kept as approximate legacy pin | Synthetics Lab - Crosstown 5 (0.34) |
| pin-open-vehicle-spawn-477 | Übermacht FRC 100 | vehicle | 469.8, 499.6 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-vehicle-spawn-267 | Übermacht Sentinel '85 | vehicle | 384.5, 500.6 | kept as approximate legacy pin | Scoop Crate (3.33) |
| pin-open-vehicle-spawn-271 | Übermacht Sentinel '85 | vehicle | 428.8, 624.4 | kept as approximate legacy pin | Scoop Containers (0.71) |
| pin-open-car-dealership-002 | Übermacht Showroom | vehicle | 461.2, 570.8 | kept as approximate legacy pin | Ubermacht Dealership (0.66) |
| pin-open-vehicle-spawn-279 | V-STR (race livery) | vehicle | 301.2, 440.8 | kept as approximate legacy pin | Gellhorn International Raceway (1.51) |
| pin-open-vehicle-spawn-053 | Vapid '56 Slamvan | vehicle | 354.3, 412.2 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-013 | Vapid '65 Dominator | vehicle | 336.2, 371.9 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-216 | Vapid Anarchist Dominator | vehicle | 498.1, 462.9 | kept as approximate legacy pin | Orion K (0.55) |
| pin-open-standout-vehicle-020 | Vapid Beer Monster Marshall | vehicle | 391.7, 356.5 | kept as approximate legacy pin | Thrillbilly Mud Club Bar (0.20) |
| pin-open-standout-vehicle-039 | Vapid Brimstone Golfer | vehicle | 539.6, 437.2 | kept as approximate legacy pin | B&G Ark Royal Quantum - Navy (0.13) |
| pin-open-vehicle-spawn-121 | Vapid Caracara 4x4 | vehicle | 501.8, 373.6 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-vehicle-spawn-502 | Vapid Caracara 4x4 | vehicle | 464.7, 487.6 | kept as approximate legacy pin | Unnamed building (0.80) |
| pin-open-vehicle-spawn-520 | Vapid Caracara 4x4 | vehicle | 486.6, 447.8 | kept as approximate legacy pin | Under the Bridge (2.62) |
| pin-open-vehicle-spawn-575 | Vapid Caracara 4x4 | vehicle | 421, 709.7 | kept as approximate legacy pin | Mobility Scooter Robber (0.28) |
| pin-open-vehicle-spawn-582 | Vapid Caracara 4x4 | vehicle | 430.9, 654.1 | kept as approximate legacy pin | Electric chargers (1.32) |
| pin-open-vehicle-spawn-202 | Vapid Caracara 4x4 (doorless) | vehicle | 314, 374.6 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-vehicle-spawn-218 | Vapid Caracara 4x4 (garage) | vehicle | 402.7, 274.7 | kept as approximate legacy pin | Informal Target Practice (0.40) |
| pin-open-standout-vehicle-257 | Vapid Citrus Ganado | vehicle | 334.8, 515 | kept as approximate legacy pin | Yellow box (red container, construction site) (1.98) |
| pin-open-standout-vehicle-204 | Vapid Darkling Dominator | vehicle | 300.3, 438.5 | kept as approximate legacy pin | Safe (0.17) |
| pin-open-vehicle-spawn-400 | Vapid Dominator | vehicle | 480.3, 475.2 | kept as approximate legacy pin | Yellow box (workshop) (0.31) |
| pin-open-vehicle-spawn-456 | Vapid Dominator | vehicle | 374.6, 519.8 | kept as approximate legacy pin | Safe (0.48) |
| pin-open-vehicle-spawn-338 | Vapid Dominator '65 | vehicle | 315.3, 711.8 | kept as approximate legacy pin | Basketball hoops (0.55) |
| pin-open-vehicle-spawn-355 | Vapid Dominator '65 | vehicle | 540.8, 467.8 | kept as approximate legacy pin | Unnamed building (0.56) |
| pin-open-vehicle-spawn-488 | Vapid Dominator '65 | vehicle | 474.3, 513.5 | kept as approximate legacy pin | Farmacia (0.19) |
| pin-open-vehicle-spawn-526 | Vapid Dominator '65 | vehicle | 520.5, 365.9 | kept as approximate legacy pin | Safe (0.72) |
| pin-open-vehicle-spawn-145 | Vapid Dominator ASP | vehicle | 300.2, 390.2 | kept as approximate legacy pin | Bingo Johnson - Standard (0.14) |
| pin-open-vehicle-spawn-383 | Vapid Dominator ASP | vehicle | 313.3, 393.2 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-vehicle-spawn-595 | Vapid Dominator Buggy '67 | vehicle | 466.6, 308.1 | kept as approximate legacy pin | Ranchers (0.40) |
| pin-open-vehicle-spawn-101 | Vapid Dominator GT | vehicle | 504.1, 591.1 | kept as approximate legacy pin | Unnamed building (0.21) |
| pin-open-standout-vehicle-121 | Vapid DriveShaft Hustler | vehicle | 449.4, 687.9 | kept as approximate legacy pin | Jeb's Snack Bar (0.93) |
| pin-open-standout-vehicle-011 | Vapid Finns Reclaimer | vehicle | 474.2, 292.9 | kept as approximate legacy pin | Terrence Jackson - Silver (0.85) |
| pin-open-vehicle-spawn-524 | Vapid Ganado '70 | vehicle | 438.7, 685.3 | kept as approximate legacy pin | Los Santos on the GPS (0.18) |
| pin-open-vehicle-spawn-232 | Vapid Garado '70 | vehicle | 483.2, 485.6 | kept as approximate legacy pin | Geographies of Trash - Wheels (1.10) |
| pin-open-vehicle-spawn-043 | Vapid Golfer Infernale | vehicle | 535.6, 439.4 | kept as approximate legacy pin | Leaf Links Champagne Bar (0.63) |
| pin-open-standout-vehicle-003 | Vapid Grady's Slamvan | vehicle | 399.3, 260.9 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-standout-vehicle-316 | Vapid Grady's Slamvan | vehicle | 532.2, 394.1 | kept as approximate legacy pin | Randy Vehicle: Pegassi Vitello (0.06) |
| pin-open-vehicle-spawn-032 | Vapid Guardian TX2 (Lowrider) | vehicle | 504.3, 451.3 | kept as approximate legacy pin | Stockyard Speedshop (0.40) |
| pin-open-vehicle-spawn-180 | Vapid Hustler | vehicle | 421, 380.3 | kept as approximate legacy pin | Store n' Bolt (0.25) |
| pin-open-vehicle-spawn-139 | Vapid Hustler (1932) | vehicle | 522.7, 473.2 | kept as approximate legacy pin | Unnamed building (0.74) |
| pin-open-standout-vehicle-264 | Vapid Jackals Caracara | vehicle | 311.2, 518.2 | kept as approximate legacy pin | Capri City Jackals Stadium (0.65) |
| pin-open-vehicle-spawn-008 | Vapid Marshall | vehicle | 297.3, 390.9 | kept as approximate legacy pin | Trigger Happy (Gellhorn Avenue) (0.43) |
| pin-open-vehicle-spawn-623 | Vapid Marshall | vehicle | 415.8, 389.8 | kept as approximate legacy pin | Unnamed building (0.40) |
| pin-open-vehicle-spawn-408 | Vapid Montagne | vehicle | 370.9, 608.4 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-vehicle-spawn-559 | Vapid Montagne XL | vehicle | 384.6, 264 | kept as approximate legacy pin | Bear Encounter (3.80) |
| pin-open-standout-vehicle-173 | Vapid Murica Dominator | vehicle | 418.2, 367.8 | kept as approximate legacy pin | Right Wing's Truck - Blue (1.10) |
| pin-open-standout-vehicle-295 | Vapid Murica Dominator | vehicle | 527.6, 534.7 | kept as approximate legacy pin | Scoop Containers (0.29) |
| pin-open-standout-vehicle-225 | Vapid Peppermint Stanier | vehicle | 478.3, 473 | kept as approximate legacy pin | Meli Melo Mini Market (0.25) |
| pin-open-vehicle-spawn-255 | Vapid Reclaimer | vehicle | 370.2, 724.6 | kept as approximate legacy pin | Maroon Key Helipad (0.79) |
| pin-open-vehicle-spawn-346 | Vapid Reclaimer '70 | vehicle | 387, 621.1 | kept as approximate legacy pin | Skunk Ape: Cottonmouth Lake Trail (0.37) |
| pin-open-vehicle-spawn-437 | Vapid Reclaimer '70 | vehicle | 361.2, 478.5 | kept as approximate legacy pin | Yellow box (0.16) |
| pin-open-vehicle-spawn-439 | Vapid Reclaimer '70 | vehicle | 324.8, 407.2 | kept as approximate legacy pin | Tattoo Magazine - Gellhorn (1.07) |
| pin-open-vehicle-spawn-564 | Vapid Reclaimer '70 | vehicle | 410.6, 371.9 | kept as approximate legacy pin | Scoop Containers (0.85) |
| pin-open-vehicle-spawn-236 | Vapid Reclaimer '70 (needs restoration) | vehicle | 407.6, 372.8 | kept as approximate legacy pin | Scoop Containers (0.91) |
| pin-open-standout-vehicle-056 | Vapid Red Hot Hustler | vehicle | 289, 511.6 | kept as approximate legacy pin | The Pier Hotel Poolside Bar (0.86) |
| pin-open-vehicle-spawn-113 | Vapid Riata | vehicle | 441.9, 276.8 | kept as approximate legacy pin | Bud the Alien Hunter (0.51) |
| pin-open-vehicle-spawn-288 | Vapid Riata | vehicle | 312.7, 375.8 | kept as approximate legacy pin | Unnamed building (0.62) |
| pin-open-vehicle-spawn-295 | Vapid Riata | vehicle | 374.7, 474.7 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-577 | Vapid Riata | vehicle | 441.2, 684.8 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-vehicle-spawn-579 | Vapid Riata | vehicle | 440.7, 682.4 | kept as approximate legacy pin | Unnamed building (0.49) |
| pin-open-vehicle-spawn-513 | Vapid Riata '70 | vehicle | 315.8, 712.2 | kept as approximate legacy pin | Unnamed building (0.39) |
| pin-open-standout-vehicle-282 | Vapid Rocket Slamvan | vehicle | 368.9, 612.8 | kept as approximate legacy pin | Leroy Rook - Bronze (0.32) |
| pin-open-standout-vehicle-069 | Vapid Rumpo | vehicle | 454.6, 602.6 | kept as approximate legacy pin | Leroy Rook - Silver (0.63) |
| pin-open-vehicle-spawn-314 | Vapid Rumpo | vehicle | 427.9, 381 | kept as approximate legacy pin | Xero Gas Station (0.23) |
| pin-open-vehicle-spawn-648 | Vapid Rumpo | vehicle | 509.1, 445.6 | kept as approximate legacy pin | Unnamed building (0.60) |
| pin-open-vehicle-spawn-066 | Vapid Sandking XT | vehicle | 395.3, 359 | kept as approximate legacy pin | Racing Challenge: Thrillbilly Mud Club - Hill Climb Trial (0.91) |
| pin-open-vehicle-spawn-238 | Vapid Sandking XT | vehicle | 294.5, 394.7 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-vehicle-spawn-380 | Vapid Sandking XT | vehicle | 337.6, 557.8 | kept as approximate legacy pin | Richardson Hunting (0.59) |
| pin-open-vehicle-spawn-487 | Vapid Sandking XT | vehicle | 432.5, 277.3 | kept as approximate legacy pin | Under the Bridge (3.14) |
| pin-open-vehicle-spawn-660 | Vapid Shifter | vehicle | 369.8, 392.8 | kept as approximate legacy pin | Broken-Down Car (0.79) |
| pin-open-vehicle-spawn-213 | Vapid Shifter (Café Caballo van) | vehicle | 474.8, 503.1 | kept as approximate legacy pin | Bus stops (0.74) |
| pin-open-vehicle-spawn-216 | Vapid Shifter (Uncle Jack's Liquor van, garage) | vehicle | 312, 391.2 | kept as approximate legacy pin | ATMs (0.66) |
| pin-open-vehicle-spawn-214 | Vapid Shifter (Uncle Jack's Liquor van) | vehicle | 313.8, 404.2 | kept as approximate legacy pin | Corrupt Police Shakedown (0.18) |
| pin-open-standout-vehicle-084 | Vapid Shrimp and Save Shifter | vehicle | 424.4, 709.7 | kept as approximate legacy pin | Shrimp & Save (0.32) |
| pin-open-vehicle-spawn-233 | Vapid Slamvan '56 (on a trailer) | vehicle | 484.8, 483.2 | kept as approximate legacy pin | Unnamed building (0.69) |
| pin-open-standout-vehicle-046 | Vapid Smush! Ganado | vehicle | 336.6, 483.9 | kept as approximate legacy pin | Unnamed building (1.00) |
| pin-open-vehicle-spawn-587 | Vapid Speedo | vehicle | 411.1, 510.2 | kept as approximate legacy pin | Unnamed building (1.67) |
| pin-open-vehicle-spawn-261 | Vapid Stainer G2 (taxi) | vehicle | 316.2, 372.3 | kept as approximate legacy pin | Unnamed building (0.60) |
| pin-open-vehicle-spawn-672 | Vapid Stanier G2 | vehicle | 337.4, 478 | kept as approximate legacy pin | Unnamed building (0.05) |
| pin-open-vehicle-spawn-340 | Vapid Stanier G2 (stripped) | vehicle | 378.2, 456.3 | kept as approximate legacy pin | Yellow box (under the wooden footbridge) (3.71) |
| pin-open-standout-vehicle-263 | Vapid Survivor Riata | vehicle | 324.1, 518.2 | kept as approximate legacy pin | Wyman's Cars: Wyman's Scrapyard (1.58) |
| pin-open-standout-vehicle-153 | Vapid Venomous Marshall | vehicle | 419.9, 278.6 | kept as approximate legacy pin | Animal Crackers: Strip Mine (3.51) |
| pin-open-standout-vehicle-167 | Vapid Venomous Marshall | vehicle | 389.5, 353.9 | kept as approximate legacy pin | Thrillbilly Mud Club: Skid Loop (0.82) |
| pin-open-standout-vehicle-283 | Vapid Venomous Marshall | vehicle | 413.4, 620.9 | kept as approximate legacy pin | Unnamed building (1.86) |
| pin-open-standout-vehicle-276 | Vapid Wyman's '67 Dominator Buggy | vehicle | 387.4, 605.8 | kept as approximate legacy pin | Paradise Garage (0.12) |
| pin-open-standout-vehicle-144 | Vice Vinyl Coquette | vehicle | 531.8, 477.1 | kept as approximate legacy pin | Safe (0.13) |
| pin-open-vehicle-spawn-327 | Walter Cruiser | vehicle | 444.5, 681.3 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-vehicle-spawn-304 | Walter Crusher | vehicle | 458.7, 556.1 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-vehicle-spawn-471 | Walter Crusher | vehicle | 559.4, 474.6 | kept as approximate legacy pin | Unnamed building (0.78) |
| pin-open-vehicle-spawn-667 | Walter Crusher | vehicle | 479.4, 505.4 | kept as approximate legacy pin | ATMs (0.27) |
| pin-open-standout-vehicle-037 | Walter Ghost Cruiser | vehicle | 315.2, 414.9 | kept as approximate legacy pin | Corrupt Police Shakedown (0.98) |
| pin-open-vehicle-spawn-429 | Walter Lombike | vehicle | 410.7, 386.7 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-vehicle-spawn-051 | Water Helicopter | vehicle | 395.4, 646.9 | kept as approximate legacy pin | Skunk Ape Traces (0.64) |
| pin-open-standout-vehicle-211 | Western Blood Fever Sovereign | vehicle | 486.9, 458.2 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-vehicle-spawn-256 | Western Cliffhanger '72 | vehicle | 341.8, 740.3 | kept as approximate legacy pin | Weed (table behind the house) (1.73) |
| pin-open-vehicle-spawn-371 | Western Cliffhanger '72 | vehicle | 437.1, 618.4 | kept as approximate legacy pin | Vaccerine - Light Blue (0.52) |
| pin-open-vehicle-spawn-481 | Western Cliffhanger '72 | vehicle | 312.5, 380.7 | kept as approximate legacy pin | Red White & Boom - White (0.12) |
| pin-open-vehicle-spawn-561 | Western Cliffhanger '72 | vehicle | 345.8, 742.5 | kept as approximate legacy pin | Unnamed building (1.65) |
| pin-open-vehicle-spawn-644 | Western Cliffhanger '72 | vehicle | 424, 320 | kept as approximate legacy pin | Chrissy DeAngelo - Standard (0.32) |
| pin-open-vehicle-spawn-627 | Western Cliffhanger '72 | vehicle | 574.1, 491.1 | kept as approximate legacy pin | Ocean View Rooftop Bar (0.85) |
| pin-open-vehicle-spawn-628 | Western Cliffhanger '72 | vehicle | 408.5, 270.6 | kept as approximate legacy pin | — |
| pin-open-standout-vehicle-251 | Western Cultist Nightblade | vehicle | 449.1, 502.1 | kept as approximate legacy pin | Unnamed building (0.43) |
| pin-open-standout-vehicle-155 | Western Dirt Rocket Zombie Bobber | vehicle | 392.7, 291.3 | kept as approximate legacy pin | Basketball hoops (2.13) |
| pin-open-standout-vehicle-237 | Western DriveShaft Sovereign | vehicle | 300.4, 485.7 | kept as approximate legacy pin | Pool tables (0.23) |
| pin-open-standout-vehicle-157 | Western Emerald Zombie Bobber | vehicle | 335.2, 300.8 | kept as approximate legacy pin | Harold Toye - Silver (0.14) |
| pin-open-standout-vehicle-070 | Western Magma Cliffhanger | vehicle | 355.7, 603.4 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-vehicle-spawn-296 | Western Nightblade | vehicle | 498.4, 598.6 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-vehicle-spawn-343 | Western Nightblade | vehicle | 430.4, 381.2 | kept as approximate legacy pin | Duke King - Deep Red (0.50) |
| pin-open-vehicle-spawn-510 | Western Nightblade | vehicle | 483.7, 484.2 | kept as approximate legacy pin | Rion Yapa - Silver (0.36) |
| pin-open-standout-vehicle-293 | Western Obsidian Sovereign | vehicle | 283.5, 350 | kept as approximate legacy pin | Scoop Containers (0.31) |
| pin-open-standout-vehicle-209 | Western Oxygen Zombie Bobber | vehicle | 561.6, 453.3 | kept as approximate legacy pin | Under the Bridge (1.22) |
| pin-open-standout-vehicle-321 | Western Sandblasted Cliffhanger | vehicle | 385.8, 556.2 | kept as approximate legacy pin | Scoop Containers (0.75) |
| pin-open-vehicle-spawn-009 | Western Sovereign 107 | vehicle | 439.7, 691 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-vehicle-spawn-240 | Western Zombie Bobber | vehicle | 430.7, 632.2 | kept as approximate legacy pin | Arcade machines (0.51) |
| pin-open-vehicle-spawn-307 | Whiffler Airport Bus | vehicle | 448.4, 529.2 | kept as approximate legacy pin | — |
| pin-open-vehicle-spawn-514 | Whiffler Bus | vehicle | 566.1, 469.7 | kept as approximate legacy pin | Bus stops (0.13) |
| pin-open-standout-vehicle-178 | Willard Getaway Grouse | vehicle | 427.1, 375.4 | kept as approximate legacy pin | Unnamed building (0.46) |
| pin-open-vehicle-spawn-403 | Willard Lasso '90 | vehicle | 356.7, 604.2 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-vehicle-spawn-466 | Willard Moocher '83 | vehicle | 380.2, 282.5 | kept as approximate legacy pin | Influencers Looking for Trouble (0.50) |
| pin-open-standout-vehicle-150 | Willard Preacher's Moocher | vehicle | 390.4, 257.6 | kept as approximate legacy pin | Yellow box (rail wagon) (2.91) |
| pin-open-standout-vehicle-151 | Willard Thirsty Grouse | vehicle | 408.6, 261.9 | kept as approximate legacy pin | Buck Creek Country Store (0.04) |
| pin-open-vehicle-spawn-445 | Willard Transient | vehicle | 565.4, 504.7 | kept as approximate legacy pin | The Garnet Hotel (0.82) |
| pin-open-vehicle-spawn-225 | Willard Transient (tuned gang car) | vehicle | 470.2, 490.8 | kept as approximate legacy pin | Safe (0.68) |
| pin-open-waink-curiosity-074 | #NoFlushers Flyer (church billboard) | waink | 314.4, 384.6 | kept as approximate legacy pin | Port Gellhorn Center of Praise & Purpose (1.07) |
| pin-open-waink-curiosity-048 | #NoFlushers Poster (church) | waink | 314.5, 384.4 | kept as approximate legacy pin | Port Gellhorn Center of Praise & Purpose (1.09) |
| pin-open-waink-curiosity-044 | #NoFlushers QR Code | waink | 343.8, 503.9 | kept as approximate legacy pin | MonaLi$a - Bronze (0.27) |
| pin-open-waink-curiosity-069 | #NoFlushers QR Code | waink | 413.5, 326.1 | kept as approximate legacy pin | — |
| pin-open-waink-landmark-028 | Badger R&D Tower | waink | 429.3, 700.6 | aliased to pin-wk-badger-tower (near-duplicate) | Unnamed building (0.09) |
| pin-gtadb-l5223 | Beach Party Site | waink | 327.3, 704.8 | aliased to pin-open-waink-curiosity-032 (near-duplicate) | Curiosities: Beach Party Site (0.48) |
| pin-open-waink-landmark-002 | Bonanza Giant | waink | 382.9, 257.6 | aliased to pin-wk-bonanza-giant (near-duplicate) | Landmarks: Bonanza Giant (0.32) |
| pin-open-waink-curiosity-004 | C0-B8 Debris | waink | 326.7, 272.7 | aliased to pin-gtadb-l6940 (near-duplicate) | Curiosities: C0-B8 Debris (0.09) |
| pin-open-waink-curiosity-003 | C0-B8 Engine | waink | 380, 267.8 | aliased to pin-gtadb-l6942 (near-duplicate) | Curiosities: C0-B8 Engine (0.29) |
| pin-open-waink-curiosity-002 | C0-B8 Fairing | waink | 342.9, 265.5 | aliased to pin-gtadb-l6941 (near-duplicate) | Curiosities: C0-B8 Fairing (0.32) |
| pin-open-waink-curiosity-017 | Deserted Home | waink | 384.6, 448.4 | aliased to pin-gtadb-l1111 (near-duplicate) | Kudzu House (0.14) |
| pin-open-waink-landmark-021 | Downtown Periscope | waink | 501.8, 522.2 | aliased to pin-gtadb-l883 (near-duplicate) | Landmarks: Downtown Periscope (0.18) |
| pin-open-waink-curiosity-009 | Fairy Lane | waink | 341.9, 306.1 | aliased to pin-gtadb-l6946 (near-duplicate) | Curiosities: Fairy Lane (0.16) |
| pin-open-waink-curiosity-033 | Fingerpost | waink | 325.6, 707.2 | aliased to pin-gtadb-l4602 (near-duplicate) | Curiosities: Fingerpost (0.20) |
| pin-open-waink-landmark-017 | Fleeca Field | waink | 461.9, 479.3 | aliased to pin-open-landmark-003 (near-duplicate) | Fleeca Field (0.28) |
| pin-open-waink-curiosity-005 | Fossilized Prints | waink | 374.8, 281.4 | aliased to pin-gtadb-l6947 (near-duplicate) | Curiosities: Fossilized Prints (0.13) |
| pin-open-waink-curiosity-061 | Frank's Waffies | waink | 363.4, 341.2 | kept as approximate legacy pin | Drake - Bronze (0.06) |
| pin-open-waink-landmark-006 | Grayson Cairns | waink | 379, 313.7 | aliased to pin-gtadb-l6282 (near-duplicate) | Landmarks: Grayson Cairns (0.11) |
| pin-gtadb-l7009 | Intriguing Substance | waink | 471, 295.4 | aliased to pin-open-waink-curiosity-006 (near-duplicate) | The Ratster - Maroon (0.21) |
| pin-open-waink-sculpture-001 | Junkyard T-Rex | waink | 429.1, 276.3 | aliased to pin-gtadb-l7007 (near-duplicate) | Sculptures: Junkyard T-Rex (0.17) |
| pin-open-waink-sculpture-016 | Large Lure | waink | 561.2, 522 | aliased to pin-gtadb-l5135 (near-duplicate) | Sculptures: Large Lure (0.30) |
| pin-open-waink-curiosity-049 | Manhole Tag 1/10 | waink | 571.5, 521.1 | kept as approximate legacy pin | Bus stops (0.71) |
| pin-open-waink-curiosity-050 | Manhole Tag 2/10 | waink | 571.1, 507.5 | kept as approximate legacy pin | No Flusher Tags: No Flusher Tag - Ocean Beach 9 (0.65) |
| pin-open-waink-curiosity-057 | Manhole Tag 9/10 | waink | 575.2, 467.5 | kept as approximate legacy pin | Public Restrooms (0.52) |
| pin-open-waink-curiosity-059 | Manhole Tags: HQ | waink | 553.9, 496.1 | kept as approximate legacy pin | ATM (Towable) (0.46) |
| pin-open-waink-sculpture-006 | Monument of Leonida | waink | 326.8, 399.8 | aliased to pin-gtadb-l6227 (near-duplicate) | Sculptures: Monument Of Leonida (0.02) |
| pin-open-waink-sculpture-003 | Mother Rushwood | waink | 482.5, 297.9 | aliased to pin-gtadb-l7008 (near-duplicate) | Sculptures: Mother Rushwood (0.16) |
| pin-open-waink-curiosity-067 | Painted Cat | waink | 474.7, 288.2 | kept as approximate legacy pin | Blake Balls - Bronze (0.80) |
| pin-open-waink-curiosity-062 | Pee Wee's Billboard (Vice-Dale) | waink | 422.8, 483.4 | kept as approximate legacy pin | Souvenir Shop (2.34) |
| pin-open-waink-curiosity-008 | Pet Cemetery | waink | 336.6, 305 | aliased to pin-gtadb-l6945 (near-duplicate) | Curiosities: Pet Cemetery (0.76) |
| pin-open-waink-curiosity-038 | QR Code | waink | 433.3, 655.8 | kept as approximate legacy pin | Christian Delgado - Standard (0.62) |
| pin-open-waink-curiosity-041 | QR Code (Stop! Don't Flush) | waink | 372.1, 432 | kept as approximate legacy pin | Bud the Alien Hunter (0.44) |
| pin-open-waink-curiosity-045 | QR Code: Stop! Don't Flush | waink | 320.4, 347.2 | kept as approximate legacy pin | Scoop Crate (1.42) |
| pin-open-waink-curiosity-043 | QR Code: Truth Seeker | waink | 384.3, 606.5 | kept as approximate legacy pin | Flamer - White (1.47) |
| pin-open-waink-landmark-016 | Sky Ride | waink | 381.3, 429.8 | aliased to pin-gtadb-l5291 (near-duplicate) | Landmarks: Sky Ride (0.08) |
| pin-open-waink-landmark-004 | Tallaloko Amphitheater | waink | 434.5, 291.6 | aliased to pin-gtadb-l5863 (near-duplicate) | Meteorite Fragment (0.16) |
| pin-wk-spy-vessel | WAiNK Curiosity: Derelict Spy Vessel | waink | 274, 668 | kept as approximate legacy pin | — |
| pin-wk-goose-carcass | WAiNK Curiosity: Goose Key Carcass | waink | 282, 694 | kept as approximate legacy pin | — |
| pin-wk-uap-pen | WAiNK Curiosity: Unidentified Animal Pen (UAP) | waink | 374, 412 | kept as approximate legacy pin | "Lollipop Ridge" (3.19) |
| pin-wk-bobcat-home | WAiNK Landmark: Bobcat Key Experimental Home | waink | 307.5, 586.8 | aliased to pin-open-waink-landmark-026 (near-duplicate) | Experimental Dome Houses (0.05) |
| pin-wk-old-goliath | WAiNK Landmark: Old Goliath | waink | 438, 374 | kept as approximate legacy pin | — |
| pin-wk-thrillbilly | WAiNK Sculpture: Thrillbilly Mascot | waink | 386.8, 363.4 | kept as approximate legacy pin | Thrillbilly Mud Club (0.03) |
| pin-wk-triangler | WAiNK Sculpture: Triangler Sculpture | waink | 492, 626 | kept as approximate legacy pin | — |
| pin-wk-no-flusher-hub | WAiNK: No Flusher Homestead (15 Tags Statewide) | waink | 361.4, 644.7 | kept as approximate legacy pin | Curiosities: NoFlusher Homestead (0.24) |
| pin-open-waink-curiosity-001 | Wreck of the Meerwunder | waink | 347.2, 257.7 | aliased to pin-gtadb-l4452 (near-duplicate) | Meteorite Fragment (0.24) |
| pin-open-waink-curiosity-047 | Zombie Deer Tattoo (WAiNK) | waink | 333.5, 299.9 | kept as approximate legacy pin | Tattoo Magazine - Grayson (0.15) |
| pin-open-luxury-watch-045 | Luxury Watch (dog's stash) | watch | 528.6, 379.1 | kept as approximate legacy pin | Water Tower (3.72) |
| pin-open-luxury-watch-030 | Luxury Watch (follow the dog) | watch | 578.5, 469 | kept as approximate legacy pin | B&G Ark Royal Ashore - Silver (0.84) |
| pin-open-luxury-watch-038 | Luxury Watch (party house) | watch | 447.2, 689.6 | kept as approximate legacy pin | Unnamed building (0.51) |
| pin-open-luxury-watch-048 | Luxury Watch: B&G Ark Royal Ashore 'Charlie' (dog on the beach) | watch | 558.2, 424.5 | kept as approximate legacy pin | Lifeguard Tower (1.46) |
| pin-open-luxury-watch-019 | Luxury Watch: B&G Ark Royal Ashore (gang hideout) | watch | 438.3, 490 | kept as approximate legacy pin | Leonida Carrier Warehouse (0.45) |
| pin-open-luxury-watch-049 | Luxury Watch: B&G Ark Royal Ashore Chrono (Platinum & White) | watch | 525.4, 577.3 | kept as approximate legacy pin | Unnamed building (0.85) |
| pin-open-luxury-watch-050 | Luxury Watch: B&G Ark Royal Quantum (Titanium & Gray) | watch | 301.2, 511 | aliased to pin-open-luxury-watch-014 (near-duplicate) | Safe (0.19) |
| pin-open-luxury-watch-044 | Luxury Watch: Novak Argonaut | watch | 279.2, 500.8 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-luxury-watch-046 | Luxury Watch: Novak Laurent Haute Grandeur (Platinum & Lacquered Red) | watch | 530, 467.5 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-luxury-watch-042 | Novak Watch | watch | 482.6, 290.1 | kept as approximate legacy pin | Novak Laurent Haute Grandeur - Platinum & Lacquered Blue (0.84) |
| pin-open-weapon-spawn-038 | .50 Pistol | weapon | 455, 602 | kept as approximate legacy pin | Apollo Aggregates (0.42) |
| pin-open-weapon-spawn-123 | 2 Crates (Focus) | weapon | 249.1, 360.3 | kept as approximate legacy pin | Yellow box (small tin boxes) (0.74) |
| pin-open-weapon-spawn-034 | 556 Shortcut | weapon | 308.1, 376.7 | kept as approximate legacy pin | Kolt & Associates: Brooks Boatworks (0.98) |
| pin-open-weapon-spawn-128 | ADB M350 | weapon | 380.7, 452.1 | kept as approximate legacy pin | Camp Moonflower (1.44) |
| pin-open-weapon-spawn-072 | ADB M350 Longarm | weapon | 312.9, 411.9 | kept as approximate legacy pin | Crowex Octane 'Orca' - Kingpin Bowling (0.21) |
| pin-open-weapon-spawn-133 | Aluminum Bat (motel, 2nd floor) | weapon | 320.2, 376 | kept as approximate legacy pin | Easy Inn Motel (0.76) |
| pin-open-weapon-spawn-274 | Arras Bullhead Speargun | weapon | 437.3, 388.2 | kept as approximate legacy pin | Unnamed building (2.40) |
| pin-open-weapon-spawn-002 | Assassin Pistol | weapon | 338.5, 722.3 | kept as approximate legacy pin | Curiosities: Derelict Spy Vessel (0.33) |
| pin-open-weapon-spawn-044 | AT-T | weapon | 311, 396.9 | kept as approximate legacy pin | Unnamed building (0.21) |
| pin-open-unique-weapon-058 | Backdoor Hobo | weapon | 476.7, 470.8 | kept as approximate legacy pin | Zenon's Pawn Shop (0.27) |
| pin-open-unique-weapon-100 | Bae-Luxe's Bat | weapon | 490.5, 480 | kept as approximate legacy pin | Metro Station (1.06) |
| pin-open-unique-weapon-101 | Bae-Luxe's W-10 | weapon | 483.9, 483 | kept as approximate legacy pin | Synthetics Lab - Crosstown 5 (0.58) |
| pin-open-weapon-spawn-027 | Baseball Bat | weapon | 352.6, 742.5 | kept as approximate legacy pin | Unnamed building (0.86) |
| pin-open-weapon-spawn-086 | Baseball Bat | weapon | 439.5, 690.8 | kept as approximate legacy pin | Unnamed building (0.21) |
| pin-open-weapon-spawn-164 | Baseball Bat | weapon | 311.1, 397.4 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-weapon-spawn-194 | Baseball Bat | weapon | 313.3, 377.3 | kept as approximate legacy pin | Safe (0.24) |
| pin-open-weapon-spawn-203 | Baseball Bat | weapon | 314.6, 374.3 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-weapon-spawn-209 | Baseball Bat | weapon | 311.2, 376.1 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-weapon-spawn-212 | Baseball Bat | weapon | 298.8, 392.2 | kept as approximate legacy pin | Unnamed building (0.44) |
| pin-open-weapon-spawn-219 | Baseball Bat | weapon | 477.1, 469.9 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-weapon-spawn-240 | Baseball Bat | weapon | 475.4, 289.1 | kept as approximate legacy pin | Jakob Markic - Yellow (0.43) |
| pin-open-weapon-spawn-273 | Baseball Bat | weapon | 556.9, 480.7 | kept as approximate legacy pin | Carlos Larios - Bronze (0.17) |
| pin-open-weapon-spawn-279 | Baseball Bat | weapon | 423.8, 708.6 | kept as approximate legacy pin | Unnamed building (0.48) |
| pin-open-weapon-spawn-285 | Baseball Bat | weapon | 475.9, 292.3 | kept as approximate legacy pin | Yellow box (behind the house) (0.82) |
| pin-open-weapon-spawn-293 | Baseball Bat | weapon | 308.3, 395.7 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-weapon-spawn-167 | Baseball Bat (apartment 1) | weapon | 430.9, 697.6 | kept as approximate legacy pin | Jude Flores - Standard (0.25) |
| pin-open-weapon-spawn-137 | Baseball Bat (by a container) | weapon | 311.8, 410.9 | kept as approximate legacy pin | Scoop Containers (0.40) |
| pin-open-weapon-spawn-132 | Baseball Bat (souvenir) | weapon | 372.9, 389.6 | kept as approximate legacy pin | Mateo Caballero - Bronze (0.48) |
| pin-open-weapon-spawn-168 | Baseball Bat (trailer steps) | weapon | 442.1, 685.6 | kept as approximate legacy pin | Unnamed building (0.39) |
| pin-open-weapon-spawn-116 | Baseball Bat (trailer) | weapon | 444.6, 678.4 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-weapon-spawn-165 | Baseball Bat and Melee Weapons | weapon | 352.5, 379.1 | kept as approximate legacy pin | Anthony Herndon - Bronze (0.11) |
| pin-open-unique-weapon-001 | Basher Gorse 425 | weapon | 313.9, 405.9 | kept as approximate legacy pin | Port Gellhorn Smokestack (0.50) |
| pin-open-weapon-spawn-033 | Bat Batesaurio | weapon | 372.7, 390.1 | kept as approximate legacy pin | Mateo Caballero - Bronze (0.21) |
| pin-open-weapon-spawn-050 | Black Eagle Import Kalinga .50 | weapon | 431, 468.9 | aliased to pin-gtadb-l2393 (near-duplicate) | Black Eagle (0.49) |
| pin-open-unique-weapon-071 | Brainwasher 1922 | weapon | 334.7, 560.7 | kept as approximate legacy pin | Presidential Bunkers: Big Pine Bunker (1.70) |
| pin-open-weapon-spawn-229 | Brass Knuckles | weapon | 415.5, 386.1 | kept as approximate legacy pin | Unnamed building (0.46) |
| pin-open-weapon-spawn-268 | Brass Knuckles | weapon | 477.8, 556.6 | kept as approximate legacy pin | Tequesta Police Station Helipad (2) (1.11) |
| pin-open-weapon-spawn-281 | Brass Knuckles | weapon | 489.2, 485.2 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-unique-weapon-087 | Brian's 1922 | weapon | 439.5, 619 | kept as approximate legacy pin | Unnamed building (0.75) |
| pin-open-unique-weapon-056 | Bruiser Super400 | weapon | 472.6, 491.8 | kept as approximate legacy pin | Vice City Gun & Pawn (0.31) |
| pin-open-weapon-spawn-183 | BZI Vatra | weapon | 313.8, 411.5 | kept as approximate legacy pin | Arcade machines (0.11) |
| pin-open-unique-weapon-082 | Candy Suxxx Bat | weapon | 479.1, 595.6 | kept as approximate legacy pin | Safe (0.27) |
| pin-open-weapon-spawn-071 | Cargo H&L .38 | weapon | 539.6, 522.6 | kept as approximate legacy pin | Unnamed building (1.57) |
| pin-open-weapon-spawn-057 | Chromium W-10 | weapon | 487.4, 458.6 | kept as approximate legacy pin | Unnamed building (0.03) |
| pin-open-unique-weapon-025 | Chronic Vatra | weapon | 345.9, 547.8 | kept as approximate legacy pin | Yellow box (electrical room) (0.71) |
| pin-open-weapon-spawn-172 | Cleaver | weapon | 476.9, 310.8 | kept as approximate legacy pin | Groceries Lotto Beer (0.24) |
| pin-open-weapon-spawn-224 | Cleaver | weapon | 343.1, 610.2 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-weapon-spawn-225 | Cleaver | weapon | 383.2, 663.1 | kept as approximate legacy pin | Curiosities: Dead Sharks (0.56) |
| pin-open-unique-weapon-031 | Clunker 556 | weapon | 307.9, 375.7 | kept as approximate legacy pin | Shining Sea Squalo (1.06) |
| pin-open-weapon-spawn-037 | Cockroach Xtreme 556 Assault Rifle | weapon | 482.4, 541.2 | kept as approximate legacy pin | Anthony Herndon - Gold (0.22) |
| pin-open-unique-weapon-012 | Cold War 556 | weapon | 333.9, 561.1 | kept as approximate legacy pin | Presidential Bunkers: Big Pine Bunker (2.01) |
| pin-open-unique-weapon-070 | Comshot | weapon | 426.3, 701.9 | kept as approximate legacy pin | Magazine 12 (Lucia) (0.06) |
| pin-open-weapon-spawn-012 | Comshot 12 | weapon | 422.8, 707.3 | kept as approximate legacy pin | Unnamed building (0.28) |
| pin-open-weapon-spawn-028 | Conspiracist Type 9 SMG | weapon | 436.9, 475 | kept as approximate legacy pin | Yellow box #426 (0.43) |
| pin-open-weapon-spawn-051 | Convict Kalinga .50 | weapon | 356.6, 449.5 | kept as approximate legacy pin | Escaped Prisoners (3.41) |
| pin-open-weapon-spawn-105 | Copperheads W-14 | weapon | 483.6, 296.2 | kept as approximate legacy pin | Sculptures: Mother Rushwood (2.14) |
| pin-open-weapon-spawn-078 | Couch Potato Mustang .357 | weapon | 310.2, 397 | kept as approximate legacy pin | Unnamed building (0.43) |
| pin-open-unique-weapon-078 | CPD Moreland 850 | weapon | 295.2, 505.8 | kept as approximate legacy pin | Hair By Clair (0.74) |
| pin-open-unique-weapon-097 | CPD Moreland 850 | weapon | 304.2, 487 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-weapon-spawn-024 | Crabshack VF5 SMG (Unique Variant) | weapon | 387.8, 639.6 | kept as approximate legacy pin | Giant Crab: Research Station (0.43) |
| pin-open-weapon-spawn-193 | Crowbar | weapon | 311.8, 411.2 | kept as approximate legacy pin | Kolt & Associates: Kingpin Bowling (0.65) |
| pin-open-weapon-spawn-253 | Crowbar | weapon | 487.7, 519.5 | kept as approximate legacy pin | ShoreFront - Downtown (0.37) |
| pin-open-unique-weapon-036 | Cruel Huntsman's SM-69 | weapon | 400.7, 639.4 | kept as approximate legacy pin | — |
| pin-open-unique-weapon-076 | Cursed Knife | weapon | 532, 316.1 | kept as approximate legacy pin | Landmarks: St. Lucia Lighthouse (1.74) |
| pin-open-weapon-spawn-157 | Cut Shovel | weapon | 312.2, 380 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-weapon-spawn-021 | Darknite Drifter (Legendary) | weapon | 301.1, 385.8 | kept as approximate legacy pin | Gellhorn Outfitters (0.23) |
| pin-open-unique-weapon-068 | Dazzler DW-9 | weapon | 504.4, 454.3 | kept as approximate legacy pin | Sugar Hook'd (0.20) |
| pin-open-unique-weapon-077 | Deadringer 1922 | weapon | 442.9, 263 | kept as approximate legacy pin | Quinton Allen - Bronze (0.29) |
| pin-open-weapon-spawn-022 | Deever Tech DSG, Girardi Super400, Fortune & Son Laird 350 | weapon | 262.3, 720.8 | kept as approximate legacy pin | Scoop Containers (1.30) |
| pin-open-unique-weapon-017 | Deever Tech GLR40 | weapon | 482.4, 541.2 | kept as approximate legacy pin | Anthony Herndon - Gold (0.22) |
| pin-open-unique-weapon-010 | Dirty Drifter | weapon | 390.5, 249.9 | kept as approximate legacy pin | Pills Stash (gold mine) (0.25) |
| pin-open-unique-weapon-039 | Donnie's H&L .38 | weapon | 428.1, 701.2 | kept as approximate legacy pin | Donnie's Trailer (0.31) |
| pin-open-unique-weapon-042 | Donnie's Knife | weapon | 351.3, 568.6 | kept as approximate legacy pin | Safe (1.31) |
| pin-open-weapon-spawn-069 | Double Cross Vatra (Heavy SMG) | weapon | 287.9, 587.6 | kept as approximate legacy pin | Stash Bag (cartel boat, lower deck) (0.55) |
| pin-open-weapon-spawn-039 | Drug Mule KZ-59 | weapon | 278.5, 678.8 | kept as approximate legacy pin | Cocaine Bags (underwater) (0.93) |
| pin-open-weapon-spawn-032 | Duke 556 Assault Rifle | weapon | 371.6, 650.3 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (0.43) |
| pin-open-weapon-spawn-280 | Duke Arms 1922 | weapon | 492.7, 476.8 | kept as approximate legacy pin | Safe (0.16) |
| pin-open-weapon-spawn-282 | Duke Arms 556 Assault Rifle | weapon | 305.4, 378 | kept as approximate legacy pin | Unnamed building (0.92) |
| pin-open-weapon-spawn-286 | Duke Arms 556 Assault Rifle | weapon | 364, 382.1 | kept as approximate legacy pin | Walker Farm (0.61) |
| pin-open-weapon-spawn-287 | Duke Arms 556 Assault Rifle | weapon | 365, 382.6 | kept as approximate legacy pin | Walker Farm (0.54) |
| pin-open-weapon-spawn-214 | Duke Arms Mustang .357 | weapon | 297.7, 390.5 | kept as approximate legacy pin | Trigger Happy (Gellhorn Avenue) (0.16) |
| pin-open-weapon-spawn-087 | Duke Mustang .357 (trailer) | weapon | 300.6, 393.9 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-weapon-spawn-140 | Duke Mustang .357 Revolver | weapon | 559.8, 520.8 | kept as approximate legacy pin | Ocean Beach Marina (0.47) |
| pin-open-unique-weapon-089 | Dumpster K17 MCD | weapon | 468.8, 549.5 | kept as approximate legacy pin | Unnamed building (0.94) |
| pin-open-unique-weapon-092 | DWNPLY's K17 | weapon | 573.8, 475.6 | kept as approximate legacy pin | VYB Bar (0.72) |
| pin-open-unique-weapon-084 | EJ's K17 | weapon | 361.6, 358.9 | kept as approximate legacy pin | EJ's Loot Bag (0.64) |
| pin-open-unique-weapon-024 | Eris Fresh DSG | weapon | 459.5, 568 | kept as approximate legacy pin | Lucky Longhorn (0.38) |
| pin-open-weapon-spawn-125 | ES9 (Quarter Mile) | weapon | 486.1, 478 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-weapon-spawn-077 | Explorer's Knife | weapon | 369.5, 427.8 | kept as approximate legacy pin | Meteorite Fragment (0.77) |
| pin-open-weapon-spawn-166 | Fairview FF-SR Sniper Rifle (billboard) | weapon | 499.5, 440.7 | kept as approximate legacy pin | Scoop Containers (0.53) |
| pin-open-weapon-spawn-213 | Fairview Kalinga .50 | weapon | 297.8, 390.6 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-weapon-spawn-124 | FF-SR Sniper Rifle | weapon | 341.7, 608.3 | kept as approximate legacy pin | Unnamed building (1.47) |
| pin-open-weapon-spawn-265 | FF-SR Sniper Rifle | weapon | 367.8, 602.5 | kept as approximate legacy pin | Safe (1.41) |
| pin-open-unique-weapon-016 | FIB SM-69 | weapon | 564.8, 439.7 | kept as approximate legacy pin | The Wash Haus (1.14) |
| pin-open-unique-weapon-030 | Final Chapter KVGA-12 | weapon | 418.4, 387.4 | kept as approximate legacy pin | Scoop Containers (0.85) |
| pin-open-unique-weapon-027 | Final Chapter Shortstraw | weapon | 426.3, 384.2 | kept as approximate legacy pin | Big Joe's Auto Glow (0.20) |
| pin-open-unique-weapon-053 | Fincredible Laird 350 | weapon | 360.5, 617.4 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-open-unique-weapon-052 | Firebreak SM-69 | weapon | 413, 294.4 | kept as approximate legacy pin | Rustywillis Hunting (0.25) |
| pin-open-weapon-spawn-068 | Flare Gun | weapon | 377.3, 385.6 | kept as approximate legacy pin | Yellow box in Thrillbilly Mud Club #4 (0.16) |
| pin-open-weapon-spawn-082 | Flare Gun | weapon | 323.9, 588.3 | kept as approximate legacy pin | Scoop Crate (0.44) |
| pin-open-weapon-spawn-256 | Flashbang | weapon | 546.5, 513.5 | kept as approximate legacy pin | Safe (0.49) |
| pin-open-weapon-spawn-255 | Football and Mini Football | weapon | 531.1, 393.8 | kept as approximate legacy pin | Maximus Goldbart - Yellow (0.09) |
| pin-open-weapon-spawn-188 | Fortune & Son Gorse 425 | weapon | 311.7, 411.7 | kept as approximate legacy pin | Pool tables (0.43) |
| pin-open-weapon-spawn-083 | Fortune & Son Laird 350 | weapon | 373.3, 650.5 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (2.08) |
| pin-open-weapon-spawn-118 | Fortune & Son Laird 350 | weapon | 297.9, 390.8 | kept as approximate legacy pin | Julian Cruz - Bronze (0.09) |
| pin-open-weapon-spawn-181 | Fortune & Son Laird 350 | weapon | 408.1, 344.8 | kept as approximate legacy pin | Paradise Wines Vineyards (0.55) |
| pin-open-weapon-spawn-226 | Fortune & Son Laird 350 | weapon | 567, 505.5 | kept as approximate legacy pin | Unnamed building (1.20) |
| pin-open-weapon-spawn-182 | Fortune & Son Moreland 850 | weapon | 390, 247.5 | kept as approximate legacy pin | Stunt jump (2.16) |
| pin-open-weapon-spawn-041 | Frag Grenades | weapon | 304, 378.6 | kept as approximate legacy pin | Unnamed building (2.21) |
| pin-open-weapon-spawn-045 | Frag Grenades | weapon | 321.7, 362 | kept as approximate legacy pin | Under the Bridge (1.10) |
| pin-open-unique-weapon-093 | Francisco's LMG 6 | weapon | 473.5, 459.9 | kept as approximate legacy pin | Cocaine Flamingo (2.26) |
| pin-open-weapon-spawn-149 | Fuel | weapon | 443.7, 675.7 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-unique-weapon-088 | Furry DW-9 | weapon | 535.4, 494.5 | kept as approximate legacy pin | Police Pursuit of the Fox (0.12) |
| pin-open-weapon-spawn-158 | Gas Can | weapon | 312.4, 373.5 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-weapon-spawn-162 | Gas Can | weapon | 309.3, 402.3 | kept as approximate legacy pin | Transformer Station (0.06) |
| pin-open-unique-weapon-096 | Gil's Kalinga .50 | weapon | 501.4, 460 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-weapon-spawn-205 | Girardi ES9 | weapon | 318.8, 370.1 | kept as approximate legacy pin | Hank's Waffles (0.46) |
| pin-open-weapon-spawn-142 | Girardi ES9 Pistol (Pay 'n' Spray office) | weapon | 434.2, 700.8 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-weapon-spawn-025 | Gold Revolver | weapon | 400.4, 639.5 | kept as approximate legacy pin | — |
| pin-open-weapon-spawn-113 | Golf Club | weapon | 442.3, 680.5 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-weapon-spawn-208 | Golf Club | weapon | 310.1, 378.3 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-weapon-spawn-244 | Golf Club | weapon | 356.9, 603 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-weapon-spawn-266 | Golf Club | weapon | 416.1, 712.9 | kept as approximate legacy pin | Unnamed building (0.37) |
| pin-open-weapon-spawn-143 | Golf Club (under the house) | weapon | 441.1, 683.2 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-weapon-spawn-018 | Golf Clubs | weapon | 443.4, 675.9 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-weapon-spawn-109 | Golf Clubs (mini golf) | weapon | 373, 391.5 | kept as approximate legacy pin | Tattoo Magazine - Frogswater (1.59) |
| pin-open-weapon-spawn-139 | Golf Clubs & Shovel (garage) | weapon | 478.5, 595 | kept as approximate legacy pin | Unnamed building (0.88) |
| pin-open-weapon-spawn-231 | Gorse 425 | weapon | 353.1, 291.2 | kept as approximate legacy pin | Moses Vehicle: '74 Declasse Vamos (0.46) |
| pin-open-weapon-spawn-145 | Gorse Shotgun (June Warehouse) | weapon | 308.6, 400.8 | kept as approximate legacy pin | Kolt & Associates: June Warehouse (0.24) |
| pin-open-weapon-spawn-029 | Grenade Launcher | weapon | 313.8, 426.9 | kept as approximate legacy pin | Scoop Crate (0.28) |
| pin-open-weapon-spawn-094 | Grenade Launcher & Body Armor | weapon | 297.8, 387.8 | kept as approximate legacy pin | Safe (0.20) |
| pin-open-unique-weapon-032 | GRX 556 | weapon | 439.6, 489.6 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-unique-weapon-035 | Guardia Brothers FRA | weapon | 477.5, 499.1 | kept as approximate legacy pin | Nightlight Schafter (0.57) |
| pin-open-weapon-spawn-060 | Guardia Brothers VF5 | weapon | 463.3, 493.3 | kept as approximate legacy pin | Safe (0.13) |
| pin-open-weapon-spawn-004 | Gun Nut House | weapon | 425, 715.2 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-weapon-spawn-047 | Gun Nut House: SM-01 | weapon | 410.2, 385.8 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-weapon-spawn-009 | Gun Nut House: SMS-01 | weapon | 442.4, 680.5 | kept as approximate legacy pin | Unnamed building (0.31) |
| pin-open-unique-weapon-038 | Gun Nut SMS-01 | weapon | 425.4, 714.9 | kept as approximate legacy pin | Dexter’s Garage (0.15) |
| pin-open-unique-weapon-069 | Gun Nut SMS-01 | weapon | 442.5, 680.5 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-unique-weapon-090 | Gun Nut SMS-01 | weapon | 410.2, 384.4 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-unique-weapon-095 | Gun Nut SMS-01 | weapon | 363, 610 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-weapon-spawn-098 | Gun Stash House | weapon | 442, 680.5 | kept as approximate legacy pin | Safe (0.07) |
| pin-open-unique-weapon-002 | Gutterball Moreland 850 | weapon | 312.6, 411.2 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-weapon-spawn-097 | H&L .38 Revolver | weapon | 312.3, 369.4 | kept as approximate legacy pin | Unnamed building (0.76) |
| pin-open-weapon-spawn-088 | Hammer | weapon | 442.9, 675.1 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-weapon-spawn-141 | Hammer | weapon | 438.7, 685.4 | kept as approximate legacy pin | Los Santos on the GPS (0.09) |
| pin-open-weapon-spawn-161 | Hammer | weapon | 309.4, 403.5 | kept as approximate legacy pin | Vice City Portal: 06. LPL Substation (A) (0.40) |
| pin-open-weapon-spawn-185 | Hammer | weapon | 312.3, 410.8 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-weapon-spawn-201 | Hammer | weapon | 308.4, 377.4 | kept as approximate legacy pin | Unnamed building (0.78) |
| pin-open-weapon-spawn-210 | Hammer | weapon | 311.1, 375.8 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-weapon-spawn-234 | Hammer | weapon | 416.9, 718 | kept as approximate legacy pin | Unnamed building (0.73) |
| pin-open-weapon-spawn-288 | Hammer | weapon | 497.6, 481.5 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-weapon-spawn-247 | Hammer & Club Hammer | weapon | 406.9, 465.8 | kept as approximate legacy pin | Unnamed building (1.63) |
| pin-open-weapon-spawn-095 | Hauners H-AT | weapon | 424.5, 556.3 | kept as approximate legacy pin | — |
| pin-open-weapon-spawn-228 | Hauners H-AT | weapon | 417.2, 376.4 | kept as approximate legacy pin | Unnamed building (0.91) |
| pin-open-weapon-spawn-250 | Hauners H-AT | weapon | 442.2, 680.2 | kept as approximate legacy pin | Unnamed building (0.26) |
| pin-open-weapon-spawn-283 | Hauners H-AT | weapon | 403.8, 585.3 | kept as approximate legacy pin | Boris - Gold (1.20) |
| pin-open-weapon-spawn-177 | Hauners H-AT Rocket Launcher (Casa Guardia roof) | weapon | 476.7, 500.2 | kept as approximate legacy pin | Safe (0.30) |
| pin-open-weapon-spawn-114 | Hauners H-AT Rocket Launchers | weapon | 249, 360.4 | kept as approximate legacy pin | Yellow box (small tin boxes) (0.88) |
| pin-open-weapon-spawn-131 | Hawk & Little Mediator | weapon | 472.7, 474.8 | kept as approximate legacy pin | Chez Lovelie Restaurant (0.07) |
| pin-open-weapon-spawn-198 | Heavy-Duty Blade | weapon | 390.5, 461.7 | kept as approximate legacy pin | Stranded Boat Cocaine (0.19) |
| pin-open-unique-weapon-006 | Hellspawn Comshot 12 | weapon | 360.2, 352.3 | kept as approximate legacy pin | 2. Circles of Hell Campsite (0.52) |
| pin-open-weapon-spawn-053 | Hillinger Boomer | weapon | 429, 469.4 | kept as approximate legacy pin | Safe (1.68) |
| pin-open-weapon-spawn-108 | Hillinger M306 TMR | weapon | 417, 574.5 | kept as approximate legacy pin | Yellow box (radio tower phone box) (1.20) |
| pin-open-weapon-spawn-007 | Hobo Shotgun | weapon | 356.5, 615.4 | kept as approximate legacy pin | Scoop Crate (0.16) |
| pin-open-weapon-spawn-217 | Hobo Shotgun | weapon | 439.8, 325 | kept as approximate legacy pin | Vanessa - Bronze (0.02) |
| pin-open-weapon-spawn-006 | Hobo Shotgun (Marabunta Grande warehouse) | weapon | 433.5, 625 | kept as approximate legacy pin | Store Hostage Rescue (0.20) |
| pin-open-unique-weapon-062 | Honky Tonk Mustang .357 | weapon | 456.7, 589.3 | kept as approximate legacy pin | Unnamed building (0.65) |
| pin-open-unique-weapon-029 | Hostile Super400 | weapon | 358.2, 590.8 | kept as approximate legacy pin | Yellow box (phone box) (0.99) |
| pin-open-unique-weapon-079 | Hunter's Laird 350 | weapon | 365.9, 627.6 | kept as approximate legacy pin | Hunting Accident (1.57) |
| pin-open-unique-weapon-041 | Hunter's Sniper Rifle (reward) | weapon | 443.7, 318.7 | kept as approximate legacy pin | Lexi Campbell - Bronze (1.70) |
| pin-open-unique-weapon-014 | IAA SMS-01 | weapon | 558.5, 430.2 | kept as approximate legacy pin | Aichi (0.50) |
| pin-open-unique-weapon-015 | Internal Affairs FF-SR | weapon | 562.1, 432.7 | kept as approximate legacy pin | Helipad in Washington Beach #3 (0.94) |
| pin-gtadb-l1661 | Iron & Oak | weapon | 503.6, 454.8 | kept as approximate legacy pin | Unnamed building (0.15) |
| pin-open-unique-weapon-063 | Iron & Oak WCR-1 | weapon | 503.6, 454.3 | kept as approximate legacy pin | Ironandoak (0.31) |
| pin-open-unique-weapon-072 | Island Poacher FF-50 | weapon | 425.1, 231.8 | kept as approximate legacy pin | Meteorite Fragment (2.38) |
| pin-open-unique-weapon-045 | Jack Sheepe H&L .38 | weapon | 408.9, 379.5 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-weapon-spawn-190 | Jerry Can | weapon | 312.7, 411.4 | kept as approximate legacy pin | Unnamed building (0.08) |
| pin-open-weapon-spawn-196 | Jerry Can | weapon | 449.7, 678.5 | kept as approximate legacy pin | Unnamed building (0.35) |
| pin-open-weapon-spawn-200 | Jerry Can | weapon | 306.8, 376.8 | kept as approximate legacy pin | Safe (0.26) |
| pin-open-weapon-spawn-238 | Jerry Can | weapon | 347.3, 399.7 | kept as approximate legacy pin | Alpha Gas Station (0.37) |
| pin-open-unique-weapon-085 | Killtelligence SM-69 | weapon | 424.9, 281.3 | kept as approximate legacy pin | Killtelligence Provisions (0.36) |
| pin-open-weapon-spawn-073 | Kingfishers Akulus | weapon | 403.8, 652.2 | kept as approximate legacy pin | Safe (0.42) |
| pin-open-weapon-spawn-013 | Kingfishers Laird 350 (Legendary Sniper Rifle) | weapon | 417.9, 641.1 | kept as approximate legacy pin | Kingfishers: Manatee Motel (0.57) |
| pin-open-weapon-spawn-014 | Kingfishers W-22 (Legendary) | weapon | 371.6, 650.8 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (0.48) |
| pin-open-weapon-spawn-075 | Kingpin Heathen | weapon | 527.2, 474.1 | kept as approximate legacy pin | Vespucci Mansion (0.08) |
| pin-open-weapon-spawn-241 | Knife | weapon | 208.8, 408 | kept as approximate legacy pin | Ecstasy (Burg Facility 3 vessel) (0.45) |
| pin-open-weapon-spawn-070 | Kolt & Associates 556 | weapon | 313.2, 377.2 | kept as approximate legacy pin | Safe (0.18) |
| pin-open-weapon-spawn-062 | Kolt & Associates Vatra | weapon | 309.2, 400.9 | kept as approximate legacy pin | Unnamed building (0.30) |
| pin-open-weapon-spawn-184 | Kozlov KZ-59 | weapon | 312.8, 411.3 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-weapon-spawn-227 | Kozlov KZ-59 | weapon | 489.8, 471.1 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-weapon-spawn-233 | Kozlov KZ-59 | weapon | 307.4, 379.3 | kept as approximate legacy pin | Unnamed building (0.74) |
| pin-open-weapon-spawn-254 | Kozlov KZ-59 | weapon | 570.3, 459.4 | kept as approximate legacy pin | Unnamed building (0.14) |
| pin-open-weapon-spawn-278 | Kozlov KZ-59 | weapon | 476.9, 499.9 | kept as approximate legacy pin | The Guardia Brothers: Casa Guardia (0.34) |
| pin-open-weapon-spawn-017 | Kozlov KZ-59 Assault Rifle | weapon | 391.4, 667.2 | kept as approximate legacy pin | Cocaine Flamingo (0.13) |
| pin-open-weapon-spawn-063 | La Polilla Negra KZ-59 | weapon | 343.3, 609.2 | kept as approximate legacy pin | Unnamed building (0.18) |
| pin-open-unique-weapon-043 | La Polilla Negra VF-G1 | weapon | 369.8, 603 | kept as approximate legacy pin | Safe (0.95) |
| pin-open-weapon-spawn-016 | Laird 350 Longarm Rifle (Hunters event reward) | weapon | 338.1, 562.8 | kept as approximate legacy pin | Hunting Accident (2.19) |
| pin-open-weapon-spawn-011 | Laird 350 Sniper Rifle | weapon | 325.8, 468.2 | kept as approximate legacy pin | Right Wing - Blue (1.48) |
| pin-open-weapon-spawn-061 | Laird 350 Sniper Rifle | weapon | 436.8, 499 | kept as approximate legacy pin | Louise - Gold (0.41) |
| pin-open-weapon-spawn-176 | Laird 350 Sniper Rifle (hallway table) | weapon | 451.2, 291.9 | kept as approximate legacy pin | The Cowboy's Prayer Is To Die Young (0.21) |
| pin-open-weapon-spawn-170 | Laird 350 Sniper Rifle (shack) | weapon | 409.9, 632.1 | kept as approximate legacy pin | Atlee River (0.87) |
| pin-open-weapon-spawn-101 | Laird 350 Sniper Rifle (tower) | weapon | 352.3, 588 | kept as approximate legacy pin | Sapphire - Gold (0.19) |
| pin-open-weapon-spawn-003 | Legendary Shotgun | weapon | 320.9, 697 | kept as approximate legacy pin | Smuggler Gorse 425 (0.46) |
| pin-open-unique-weapon-048 | Little Cuba Hind | weapon | 473.9, 507.8 | kept as approximate legacy pin | Martez (0.11) |
| pin-open-unique-weapon-011 | Little Friend W-10 | weapon | 571.8, 499 | kept as approximate legacy pin | Scarface - Sunlite Motel (0.24) |
| pin-open-weapon-spawn-085 | LMG 6 | weapon | 297.4, 388.1 | kept as approximate legacy pin | Kolt & Associates: La Cascara Motel (0.24) |
| pin-open-weapon-spawn-019 | Los Santos Corkers Baseball Bat | weapon | 446.8, 689.7 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-unique-weapon-083 | Low Point Nipper .38 | weapon | 471, 498.2 | kept as approximate legacy pin | ATMs (0.36) |
| pin-open-unique-weapon-009 | Lyle's H&L .38 | weapon | 386.7, 252.8 | kept as approximate legacy pin | Nevaeh - Standard (3.59) |
| pin-open-weapon-spawn-020 | M306 TMR Rifle (Black Eagle Import) | weapon | 430.4, 468.8 | aliased to pin-gtadb-l2393 (near-duplicate) | Safe (0.27) |
| pin-open-weapon-spawn-036 | Machete | weapon | 337.6, 371.6 | kept as approximate legacy pin | — |
| pin-open-weapon-spawn-121 | Machete | weapon | 419.7, 639.6 | kept as approximate legacy pin | J.D. Wild - Standard (0.15) |
| pin-open-unique-weapon-047 | Mahi Nipper .38 | weapon | 445.1, 685 | kept as approximate legacy pin | Ammunation Chuckstackle (0.12) |
| pin-open-unique-weapon-033 | Marabunta Grande KZ-59 | weapon | 434.1, 616.8 | kept as approximate legacy pin | Safe (1.53) |
| pin-open-unique-weapon-023 | Marabunta Grande Type 9 | weapon | 470.3, 288.7 | kept as approximate legacy pin | Safe (1.23) |
| pin-open-weapon-spawn-067 | Martha's 1922 Pistol | weapon | 400.7, 257.6 | kept as approximate legacy pin | Brianna Blue - Pink (0.28) |
| pin-open-weapon-spawn-237 | Mason & Keen Longshot | weapon | 410.1, 385.2 | kept as approximate legacy pin | Ellie Burke - Silver (0.22) |
| pin-open-unique-weapon-020 | Mercenary LMG 6 | weapon | 539.5, 518.9 | kept as approximate legacy pin | Scoop Crate (1.91) |
| pin-open-unique-weapon-080 | Midlife Crisis VF5 | weapon | 374.5, 338.2 | kept as approximate legacy pin | Avery Allen & Co. Aviation Services (0.58) |
| pin-open-unique-weapon-073 | Mister Mangrove Laird 350 | weapon | 408.9, 671.4 | kept as approximate legacy pin | Scoop Containers (3.21) |
| pin-open-weapon-spawn-189 | Molotov | weapon | 312.8, 411.2 | kept as approximate legacy pin | Safe (0.20) |
| pin-open-weapon-spawn-151 | Molotov Cocktail (garden box) | weapon | 307.7, 395.4 | kept as approximate legacy pin | Unnamed building (0.43) |
| pin-open-weapon-spawn-008 | Molotov Cocktails | weapon | 355.2, 608.1 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-weapon-spawn-023 | Molotov Cocktails | weapon | 301.3, 389.3 | kept as approximate legacy pin | Scoop Crate (0.05) |
| pin-open-weapon-spawn-049 | Molotov Cocktails | weapon | 348.5, 601.4 | kept as approximate legacy pin | Scoop Crate (0.12) |
| pin-open-weapon-spawn-052 | Molotov Cocktails | weapon | 454.6, 601.2 | kept as approximate legacy pin | Scoop Crate (0.23) |
| pin-open-weapon-spawn-216 | Molotov Cocktails | weapon | 514.7, 607.1 | kept as approximate legacy pin | Unnamed building (0.38) |
| pin-open-weapon-spawn-235 | Molotov Cocktails | weapon | 475.2, 394.8 | kept as approximate legacy pin | Searing Zombie Bobber (0.30) |
| pin-open-weapon-spawn-248 | Molotov Cocktails | weapon | 419.7, 565.1 | kept as approximate legacy pin | Beverly - Silver (0.20) |
| pin-open-weapon-spawn-257 | Molotov Cocktails | weapon | 434.1, 617.5 | kept as approximate legacy pin | Safe (0.84) |
| pin-open-weapon-spawn-290 | Molotov Cocktails | weapon | 417.5, 640.4 | kept as approximate legacy pin | Safe (0.06) |
| pin-open-weapon-spawn-291 | Molotov Cocktails | weapon | 390.5, 244 | kept as approximate legacy pin | Safe (0.21) |
| pin-open-weapon-spawn-179 | Molotov Cocktails (barrels) | weapon | 372.1, 651 | kept as approximate legacy pin | Kingfishers: Fishing Shacks (1.01) |
| pin-open-weapon-spawn-091 | Molotov Cocktails (box) | weapon | 317.4, 396.9 | kept as approximate legacy pin | Scoop Crate (0.11) |
| pin-open-weapon-spawn-092 | Molotov Cocktails (crate) | weapon | 312.5, 707.2 | kept as approximate legacy pin | Shoreman Ships (0.35) |
| pin-open-weapon-spawn-103 | Molotov Cocktails (crate) | weapon | 404.3, 648.7 | kept as approximate legacy pin | Unnamed building (2.38) |
| pin-open-weapon-spawn-080 | Molotov Cocktails & Hammer | weapon | 509.2, 438.9 | kept as approximate legacy pin | ATM (Towable) (0.74) |
| pin-open-weapon-spawn-150 | Molotov's | weapon | 439.4, 694 | kept as approximate legacy pin | Missing Wife (0.82) |
| pin-open-weapon-spawn-066 | Money Bag & Deadringer 1922 Pistols | weapon | 443.3, 263 | kept as approximate legacy pin | Quinton Allen - Bronze (0.13) |
| pin-open-unique-weapon-061 | Moneymaker W-10 | weapon | 474.9, 549.4 | kept as approximate legacy pin | Tequesta Guns (0.32) |
| pin-open-unique-weapon-091 | Monty's 1922 | weapon | 526.4, 465.6 | kept as approximate legacy pin | Pool tables (0.33) |
| pin-open-unique-weapon-054 | Mossy Mediator | weapon | 310.9, 710.4 | kept as approximate legacy pin | Drunk on a Police Car (0.40) |
| pin-open-unique-weapon-060 | Neon Sunset Type 9 | weapon | 469.3, 530.6 | kept as approximate legacy pin | Vice City Firearms (0.13) |
| pin-open-unique-weapon-050 | Nightmare KZ-59 | weapon | 325.2, 369.8 | kept as approximate legacy pin | Rodgers Ranch & Shooting Range (0.34) |
| pin-open-weapon-spawn-119 | Nipper .38 Pistol | weapon | 460.8, 529.6 | kept as approximate legacy pin | Safe (0.08) |
| pin-open-weapon-spawn-134 | Nipper .38 Pistol | weapon | 312.2, 390.4 | kept as approximate legacy pin | Unnamed building (0.59) |
| pin-open-weapon-spawn-220 | Nipper .38 Pistol | weapon | 308.3, 393.2 | kept as approximate legacy pin | Unnamed building (0.09) |
| pin-open-unique-weapon-065 | Nite Raptor K17 | weapon | 432.3, 469 | kept as approximate legacy pin | Unnamed building (0.65) |
| pin-open-unique-weapon-057 | Nitepower AZ1200 | weapon | 431.5, 469 | kept as approximate legacy pin | Black Eagle (0.14) |
| pin-open-unique-weapon-074 | Pete's KZ-59 | weapon | 487.6, 374.8 | kept as approximate legacy pin | Gang Execution (0.56) |
| pin-open-weapon-spawn-222 | Pipe | weapon | 368.7, 602.9 | kept as approximate legacy pin | B&G Ark Royal Quantum - Watson Bay Safehouse (0.62) |
| pin-open-weapon-spawn-252 | Pipe | weapon | 487.6, 520.3 | kept as approximate legacy pin | Quick Picks Mini Mart (0.57) |
| pin-open-weapon-spawn-187 | Pipe Wrench | weapon | 311.9, 410.7 | kept as approximate legacy pin | Scoop Containers (0.22) |
| pin-open-weapon-spawn-199 | Pipe Wrench | weapon | 306.6, 376.9 | kept as approximate legacy pin | Safe (0.38) |
| pin-open-weapon-spawn-207 | Pipe Wrench | weapon | 312.7, 378.3 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-weapon-spawn-245 | Pipe Wrench | weapon | 280.8, 495.3 | kept as approximate legacy pin | Unnamed building (0.22) |
| pin-open-unique-weapon-049 | Pocketblast DSG | weapon | 439.2, 473 | kept as approximate legacy pin | Griffin Shooting Range (0.28) |
| pin-open-weapon-spawn-136 | Pool Cue | weapon | 310.7, 411.1 | kept as approximate legacy pin | Arcade machines (0.24) |
| pin-open-weapon-spawn-192 | Pool Cue | weapon | 313, 411 | kept as approximate legacy pin | Arcade machines (0.07) |
| pin-open-unique-weapon-040 | President Russo's Pistol | weapon | 517, 346.5 | kept as approximate legacy pin | Sharktooth Island (0.23) |
| pin-open-unique-weapon-004 | PTT Youngin$ K17 | weapon | 459.4, 573.6 | kept as approximate legacy pin | Novak Laurent Argonaut - Kamar Devon Community Center (0.29) |
| pin-open-weapon-spawn-015 | Pump Shotgun | weapon | 425.8, 702.4 | kept as approximate legacy pin | Unnamed building (0.11) |
| pin-open-unique-weapon-003 | Quarter Mile ES9 | weapon | 515.9, 500.8 | kept as approximate legacy pin | Chatfield Storage & Logistics (0.18) |
| pin-open-weapon-spawn-110 | Ratchet Wrench | weapon | 434.6, 701 | kept as approximate legacy pin | Unnamed building (0.63) |
| pin-open-unique-weapon-086 | Raul's 1922 | weapon | 501.5, 459.7 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-unique-weapon-098 | Raul's CQB 556 | weapon | 553.7, 516.8 | kept as approximate legacy pin | Vice Beach Marina (1.48) |
| pin-open-unique-weapon-099 | Raul's Heist 556 | weapon | 553.9, 516.8 | kept as approximate legacy pin | Vice Beach Marina (1.40) |
| pin-open-unique-weapon-022 | Ride Free H&L .38 | weapon | 449.7, 388.8 | kept as approximate legacy pin | Final Chapter: Biker Hideout (1.15) |
| pin-open-weapon-spawn-040 | Rocket Launcher | weapon | 349.3, 258.1 | kept as approximate legacy pin | MonaLi$a - Silver (1.15) |
| pin-open-weapon-spawn-056 | Rocket Launcher | weapon | 433.2, 634.4 | kept as approximate legacy pin | Scoop Crate (0.06) |
| pin-open-weapon-spawn-065 | Rocket Launcher | weapon | 307.5, 376.6 | kept as approximate legacy pin | Kolt & Associates: Brooks Boatworks (0.38) |
| pin-open-weapon-spawn-129 | Rocket Launcher (bunker) | weapon | 436.4, 475 | kept as approximate legacy pin | Yellow box #426 (0.75) |
| pin-open-weapon-spawn-269 | Rocket Launcher (coast guard depot) | weapon | 546.2, 512.9 | kept as approximate legacy pin | National Coast Guard (0.15) |
| pin-open-weapon-spawn-180 | Rocket Launcher (crate) | weapon | 461.6, 543.1 | kept as approximate legacy pin | G. Hanson (0.75) |
| pin-open-weapon-spawn-111 | Rocket Launcher H-AT | weapon | 410.9, 576.1 | kept as approximate legacy pin | Train Bridge (2.51) |
| pin-open-unique-weapon-064 | Rogue Alpha DRX | weapon | 491.2, 505.2 | kept as approximate legacy pin | Quickscope (0.55) |
| pin-open-unique-weapon-102 | Roxy's W-10 | weapon | 484, 483.1 | kept as approximate legacy pin | Synthetics Lab - Crosstown 5 (0.57) |
| pin-open-unique-weapon-026 | San4San Gorse 425 | weapon | 471.1, 489.4 | kept as approximate legacy pin | Venture Apts North (0.60) |
| pin-open-unique-weapon-005 | San4San K17 | weapon | 499.8, 452 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-unique-weapon-034 | San4San KZ-59 | weapon | 473.2, 473.7 | kept as approximate legacy pin | Kerven's Building & Home Supply (0.25) |
| pin-open-unique-weapon-066 | Sand Storm ES9 | weapon | 439.3, 618.3 | kept as approximate legacy pin | Big Shots (0.16) |
| pin-open-weapon-spawn-186 | Schlamm DW-9 | weapon | 312, 410.8 | kept as approximate legacy pin | Scoop Containers (0.35) |
| pin-open-weapon-spawn-031 | Scorpio Nipper .38 | weapon | 449.1, 678.5 | kept as approximate legacy pin | Marbles - Key Lento (0.29) |
| pin-open-weapon-spawn-206 | Scorpio Nipper .38 | weapon | 315.6, 372.2 | kept as approximate legacy pin | Unnamed building (0.29) |
| pin-open-weapon-spawn-260 | Scorpio Nipper .38 | weapon | 475.7, 470.8 | kept as approximate legacy pin | Georgia - Pink (0.14) |
| pin-open-weapon-spawn-263 | Scorpio Nipper .38 | weapon | 572.4, 458.6 | kept as approximate legacy pin | Safe (0.19) |
| pin-open-weapon-spawn-277 | Scorpio Nipper .38 | weapon | 447.5, 691.5 | kept as approximate legacy pin | Yellow box (BBQ) (1.37) |
| pin-open-weapon-spawn-178 | Scorpio Revolver (billboard) | weapon | 317.4, 407.2 | kept as approximate legacy pin | President Blunt - Red (0.87) |
| pin-open-weapon-spawn-048 | Scraper VF5C | weapon | 298, 387.3 | kept as approximate legacy pin | Safe (0.50) |
| pin-open-unique-weapon-051 | Shack Attack W-14 | weapon | 337.7, 557.1 | kept as approximate legacy pin | Richardson Hunting (0.36) |
| pin-open-unique-weapon-019 | Shark Knife | weapon | 408.2, 225.4 | kept as approximate legacy pin | Meteorite Fragment (1.91) |
| pin-open-weapon-spawn-218 | Shotgun and Sniper Rifle (Mer-Can Blast) | weapon | 398.5, 398.5 | kept as approximate legacy pin | Yellow box (shed) (1.13) |
| pin-open-weapon-spawn-163 | Shovel | weapon | 309.4, 398.9 | kept as approximate legacy pin | Sammy Woodsworth - Standard (0.05) |
| pin-open-weapon-spawn-202 | Shovel | weapon | 353.7, 397.2 | kept as approximate legacy pin | Unnamed building (0.71) |
| pin-open-weapon-spawn-259 | Shovel | weapon | 443.1, 682.6 | kept as approximate legacy pin | Mandy's House (0.18) |
| pin-open-weapon-spawn-262 | Shovel | weapon | 572.4, 458.4 | kept as approximate legacy pin | Safe (0.27) |
| pin-open-weapon-spawn-284 | Shovel | weapon | 387.4, 392.7 | kept as approximate legacy pin | — |
| pin-open-weapon-spawn-155 | Shovel and Spade | weapon | 339.1, 395.2 | kept as approximate legacy pin | Scoop Containers (3.15) |
| pin-open-weapon-spawn-099 | Shovels (hangar wall) | weapon | 386.1, 385.2 | kept as approximate legacy pin | Crop Dusting Job (0.46) |
| pin-open-weapon-spawn-204 | Shrewsbury Hobo | weapon | 465.4, 283.7 | kept as approximate legacy pin | Scoop Crate (0.97) |
| pin-open-weapon-spawn-275 | Shrewsbury SM-69 | weapon | 424.2, 319.6 | kept as approximate legacy pin | Boulder Cabin (0.23) |
| pin-open-weapon-spawn-106 | Shrewsbury SM-69 Longarm | weapon | 347.8, 415.8 | kept as approximate legacy pin | Radio Mast (0.05) |
| pin-open-weapon-spawn-030 | Shrewsbury SM69 Sniper Rifle | weapon | 418.7, 379.5 | kept as approximate legacy pin | Water Tower (0.19) |
| pin-open-weapon-spawn-174 | Sledgehammer | weapon | 491.2, 475.5 | kept as approximate legacy pin | Meghan - Bronze (0.16) |
| pin-open-weapon-spawn-258 | Sledgehammer | weapon | 401.8, 652.5 | kept as approximate legacy pin | Safe (1.16) |
| pin-open-weapon-spawn-261 | Sledgehammer | weapon | 572.9, 457.8 | kept as approximate legacy pin | Safe (0.85) |
| pin-open-weapon-spawn-271 | Sledgehammer | weapon | 426.7, 703.6 | kept as approximate legacy pin | Unnamed building (0.45) |
| pin-open-weapon-spawn-127 | SM-69 Sniper Rifle | weapon | 300.4, 390.3 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-weapon-spawn-239 | SM-69 Sniper Rifle | weapon | 336.2, 315.1 | kept as approximate legacy pin | The Cowboy's Prayer Is To Die Young (0.12) |
| pin-open-weapon-spawn-243 | SM-69 Sniper Rifle | weapon | 429.8, 490.9 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-weapon-spawn-126 | Small Hunting Rifle (rooftop) | weapon | 308.4, 386 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-weapon-spawn-173 | Smasher Aluminum Bat | weapon | 312.8, 409.8 | kept as approximate legacy pin | Unnamed building (0.21) |
| pin-open-weapon-spawn-135 | Smasher Baseball Bat | weapon | 311.8, 387 | kept as approximate legacy pin | Unnamed building (1.01) |
| pin-open-weapon-spawn-001 | Sniper Rifle | weapon | 372.8, 728.6 | kept as approximate legacy pin | Unnamed building (0.02) |
| pin-open-weapon-spawn-026 | Sniper Rifle | weapon | 400.3, 639.8 | kept as approximate legacy pin | — |
| pin-open-weapon-spawn-102 | Sniper Rifle (hunter stand) | weapon | 333.7, 405.4 | kept as approximate legacy pin | Suspicious Abandoned Car (2.74) |
| pin-open-weapon-spawn-093 | Sniper Rifle & Cleaver (butcher's workshop) | weapon | 493.4, 491.2 | kept as approximate legacy pin | Scoop Crate (0.07) |
| pin-open-weapon-spawn-005 | Sniper SM69 - Early game | weapon | 429.5, 700.7 | kept as approximate legacy pin | Thelma - Standard (0.21) |
| pin-open-unique-weapon-021 | Soldier's Combat Knife | weapon | 304.8, 565.8 | kept as approximate legacy pin | — |
| pin-open-weapon-spawn-148 | Spade | weapon | 309.1, 420.7 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-weapon-spawn-152 | Spade | weapon | 309.5, 415 | kept as approximate legacy pin | Unnamed building (0.24) |
| pin-open-weapon-spawn-153 | Spade | weapon | 309.5, 413.1 | kept as approximate legacy pin | Yellow box (0.17) |
| pin-open-weapon-spawn-211 | Spade | weapon | 298.9, 392.8 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-weapon-spawn-059 | Spangled Vatra | weapon | 458.1, 498.5 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-unique-weapon-055 | Star Spangled 556 | weapon | 455.8, 589.3 | kept as approximate legacy pin | Phil's Ammu-Nation (0.37) |
| pin-open-weapon-spawn-191 | Sticky Bomb | weapon | 312.8, 411 | kept as approximate legacy pin | Arcade machines (0.26) |
| pin-open-weapon-spawn-010 | Sticky Bombs | weapon | 455.8, 600.8 | kept as approximate legacy pin | Scoop Crate (1.04) |
| pin-open-weapon-spawn-042 | Sticky Bombs | weapon | 308.3, 390.1 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-weapon-spawn-043 | Sticky Bombs | weapon | 313.3, 372.4 | kept as approximate legacy pin | Unnamed building (0.33) |
| pin-open-weapon-spawn-046 | Sticky Bombs | weapon | 304.2, 398.2 | kept as approximate legacy pin | Scoop Crate (0.14) |
| pin-open-weapon-spawn-058 | Sticky Bombs | weapon | 476.5, 525.3 | kept as approximate legacy pin | Scoop Crate (0.12) |
| pin-open-weapon-spawn-236 | Sticky Bombs | weapon | 479.2, 462 | kept as approximate legacy pin | Calypso's Crab House (0.12) |
| pin-open-weapon-spawn-289 | Sticky Bombs | weapon | 369, 604.1 | kept as approximate legacy pin | Unnamed building (0.41) |
| pin-open-weapon-spawn-122 | Sticky Bombs (ammo box) | weapon | 311.8, 401.9 | kept as approximate legacy pin | Unnamed building (0.06) |
| pin-open-weapon-spawn-084 | Sticky Bombs (crate) | weapon | 504.5, 440.9 | kept as approximate legacy pin | Scoop Crate (0.01) |
| pin-open-weapon-spawn-117 | Sticky Bombs (highway construction site) | weapon | 413.2, 425.3 | kept as approximate legacy pin | Scoop Crate (0.30) |
| pin-open-weapon-spawn-171 | Sticky Bombs (monster truck shed) | weapon | 419.7, 278.6 | kept as approximate legacy pin | Animal Crackers: Strip Mine (3.70) |
| pin-open-weapon-spawn-104 | Sticky Bombs (Wastelander crate) | weapon | 403.4, 651.1 | kept as approximate legacy pin | Unnamed building (0.19) |
| pin-open-weapon-spawn-267 | Sticky Bombs & Frag Grenades (IAA Blacksite) | weapon | 333.6, 562.6 | kept as approximate legacy pin | Secret Bunker (tank) (0.62) |
| pin-open-unique-weapon-007 | Stoner K17 MCD | weapon | 424.3, 371 | kept as approximate legacy pin | Quinton Allen - Silver (0.16) |
| pin-open-weapon-spawn-055 | Swamp Bait Akulus | weapon | 397, 462.8 | kept as approximate legacy pin | — |
| pin-open-unique-weapon-018 | Tallaloko Knife | weapon | 452.9, 292.3 | kept as approximate legacy pin | Badge - Gold (0.50) |
| pin-open-weapon-spawn-251 | Tennis Racket | weapon | 516.7, 400.9 | kept as approximate legacy pin | Unnamed building (0.13) |
| pin-open-unique-weapon-044 | The Guardian ES18 | weapon | 468.4, 505.6 | kept as approximate legacy pin | Perfecto Boatyard & Marina (0.84) |
| pin-open-unique-weapon-008 | The Patriarch DRX | weapon | 420.3, 305.3 | kept as approximate legacy pin | Meteorite Fragment (1.14) |
| pin-open-unique-weapon-067 | The Silver 1922 | weapon | 440.2, 618.3 | kept as approximate legacy pin | Unnamed building (0.64) |
| pin-open-unique-weapon-028 | Throttler Verro | weapon | 475.4, 394.9 | kept as approximate legacy pin | Searing Zombie Bobber (0.31) |
| pin-open-weapon-spawn-076 | Turnt Nipper .38 | weapon | 281.9, 534 | kept as approximate legacy pin | — |
| pin-open-unique-weapon-013 | Twin's Laird 350 | weapon | 429.8, 299.2 | kept as approximate legacy pin | 11:59 (Dawson Dam) (0.71) |
| pin-open-unique-weapon-094 | Tyrone's W-10 | weapon | 486.4, 467.3 | kept as approximate legacy pin | Tyrone (0.35) |
| pin-open-weapon-spawn-146 | Vatra SMG | weapon | 309.5, 400.2 | kept as approximate legacy pin | Truth & Justice Caracara (0.63) |
| pin-open-weapon-spawn-221 | Vegetable Knife | weapon | 373, 629.2 | kept as approximate legacy pin | Fracking Site (0.23) |
| pin-open-unique-weapon-037 | Vice City Heathen | weapon | 564.6, 469.2 | kept as approximate legacy pin | Prestige Firearms (0.26) |
| pin-open-weapon-spawn-120 | W-10 SMG (roadhouse) | weapon | 316, 390.4 | kept as approximate legacy pin | Gellhorn Roadhouse (0.28) |
| pin-open-weapon-spawn-115 | W-22 Small Game Rifle | weapon | 446.5, 692.6 | kept as approximate legacy pin | Yellow box (BBQ) (0.12) |
| pin-open-weapon-spawn-154 | W-22 Small Game Rifle | weapon | 459.2, 327 | kept as approximate legacy pin | Unnamed building (0.44) |
| pin-open-weapon-spawn-232 | W-22 Small Game Rifle | weapon | 353.2, 291 | kept as approximate legacy pin | Moses Vehicle: '74 Declasse Vamos (0.41) |
| pin-open-weapon-spawn-100 | W-22 Small Hunting Rifle | weapon | 439.8, 682.8 | kept as approximate legacy pin | "House D" (0.24) |
| pin-open-unique-weapon-059 | Watcher Pro Moreland 850 | weapon | 448.7, 424.1 | kept as approximate legacy pin | Tactical Outlet Guns (0.33) |
| pin-open-weapon-spawn-156 | WCR-1 Compact Revolver | weapon | 325.8, 371.1 | kept as approximate legacy pin | Hunting Range (0.17) |
| pin-open-weapon-spawn-160 | WCR-1 Compact Revolver | weapon | 314.3, 371.3 | kept as approximate legacy pin | Unnamed building (0.16) |
| pin-open-weapon-spawn-270 | WCR1 Compact Revolver | weapon | 482.6, 521.5 | kept as approximate legacy pin | Yellow box (billboard) (0.56) |
| pin-open-weapon-spawn-292 | WCR1 Compact Revolver | weapon | 438.4, 688 | kept as approximate legacy pin | Unnamed building (0.42) |
| pin-open-weapon-spawn-246 | Weapon Stash (armoury room) | weapon | 414.7, 575.9 | kept as approximate legacy pin | Scoop Crate (2.72) |
| pin-open-weapon-spawn-089 | Weapons in Two Parked Cars | weapon | 427.8, 611.6 | kept as approximate legacy pin | Law & Litigation In Leonida (0.35) |
| pin-open-weapon-spawn-223 | Whee Disc | weapon | 356.9, 602.6 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-unique-weapon-046 | Woodhatch Longshot | weapon | 300.8, 515.2 | aliased to pin-gtadb-l2874 (near-duplicate) | Woodhatch (0.22) |
| pin-open-weapon-spawn-215 | Wortham W-10 | weapon | 443, 675.5 | kept as approximate legacy pin | Unnamed building (0.27) |
| pin-open-weapon-spawn-230 | Wortham W-14 | weapon | 325.5, 369.3 | kept as approximate legacy pin | Unnamed building (0.52) |
| pin-open-weapon-spawn-197 | Wortham W-22 | weapon | 427.7, 699.1 | kept as approximate legacy pin | Unnamed building (0.32) |
| pin-open-weapon-spawn-079 | Wortham WCR-1 | weapon | 423.5, 706.4 | kept as approximate legacy pin | Unnamed building (0.07) |
| pin-open-weapon-spawn-242 | Wortham WCR-1 | weapon | 438.5, 688 | kept as approximate legacy pin | Unnamed building (0.34) |
| pin-open-weapon-spawn-264 | Wortham WCR-1 | weapon | 496.8, 440.1 | kept as approximate legacy pin | Under the Bridge (2.22) |
| pin-open-weapon-spawn-090 | Wrench | weapon | 451.7, 675 | kept as approximate legacy pin | Key Lento Fire Dept (1.21) |
| pin-open-weapon-spawn-107 | Wrench | weapon | 531.1, 394.8 | kept as approximate legacy pin | Maximus Goldbart - Yellow (1.08) |
| pin-open-weapon-spawn-112 | Wrench | weapon | 440.3, 694.7 | kept as approximate legacy pin | Unnamed building (0.23) |
| pin-open-weapon-spawn-138 | Wrench | weapon | 310.1, 407 | kept as approximate legacy pin | Unnamed building (0.20) |
| pin-open-weapon-spawn-144 | Wrench | weapon | 308.2, 401.2 | kept as approximate legacy pin | Safe (0.59) |
| pin-open-weapon-spawn-159 | Wrench | weapon | 314.5, 368.9 | kept as approximate legacy pin | Unnamed building (0.12) |
| pin-open-weapon-spawn-249 | Wrench | weapon | 490.5, 464.7 | kept as approximate legacy pin | Unnamed building (0.10) |
| pin-open-weapon-spawn-272 | Wrench | weapon | 464.3, 479.8 | kept as approximate legacy pin | Landmarks: Fleeca Field (1.66) |
| pin-open-weapon-spawn-147 | Wrench (trailer tool box) | weapon | 312.6, 410.2 | kept as approximate legacy pin | Unnamed building (0.17) |
| pin-open-weapon-spawn-175 | Wrench, Shovel and Gasoline (barn) | weapon | 426.3, 645.1 | kept as approximate legacy pin | — |
| pin-open-weapon-spawn-276 | Zhang Wu Type 9 | weapon | 496.1, 463.8 | kept as approximate legacy pin | Nirvana Spa (0.43) |
| pin-open-weapon-spawn-064 | Zodiac Nipper .38 | weapon | 568.4, 493.1 | kept as approximate legacy pin | Safe (0.15) |
| pin-open-meditation-009 | Seaside Meditation | yoga | 523.5, 355.1 | kept as approximate legacy pin | Yellow box (lifeguard tower) (1.12) |
| pin-open-meditation-004 | Worn Stone Meditation | yoga | 377.6, 447.6 | kept as approximate legacy pin | Weed (treehouse) (2.51) |
| pin-yoga-ascent-mountain | Yoga / Meditation: Ascent Mountain (Summit — Final) | yoga | 412, 272 | kept as approximate legacy pin | Stunt jump (1.14) |
| pin-yoga-jasons-house | Yoga / Meditation: Jason's House (Key Lento) | yoga | 438.5, 684.8 | aliased to pin-open-safehouse-001 (near-duplicate) | Jason's House (0.01) |
| pin-yoga-jutting-cliff | Yoga / Meditation: Jutting Cliff (Mount Kalaga) | yoga | 383.6, 311.2 | kept as approximate legacy pin | Landmarks: Kalaga Lookout (0.23) |
| pin-yoga-seaside | Yoga / Meditation: Seaside (Waning Sands) | yoga | 526, 362 | kept as approximate legacy pin | Seaside Meditation (3.10) |
| pin-yoga-swamp | Yoga / Meditation: Swamp (Buckskin Swamp) | yoga | 382, 474 | kept as approximate legacy pin | Sculptures: Buckskin Swamp Totem (1.72) |
| pin-yoga-water-wheel | Yoga / Meditation: Water Wheel (South Moreau) | yoga | 384.6, 281 | kept as approximate legacy pin | Landmarks: Lawton Co. Paper Mill (0.07) |
| pin-yoga-waterfall | Yoga / Meditation: Waterfall (Frampton Islands) | yoga | 471.6, 249.7 | kept as approximate legacy pin | Unnamed building (0.04) |
| pin-yoga-worn-stone | Yoga / Meditation: Worn Stone (Camp Moonflower) | yoga | 368, 444 | kept as approximate legacy pin | — |
