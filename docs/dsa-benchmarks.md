# DSA Architecture & Measured Benchmarks (v1.1.0)

This document records the core Data Structures & Algorithms introduced in the GTA VI Tracker overhaul, their Big-O complexity guarantees, and measured before/after benchmark results on this repo (`npm test`).

## Big-O Complexity Summary

| Subsystem | Module | Algorithm / Structure | Time Complexity | Space Complexity |
| --- | --- | --- | --- | --- |
| Map pin clustering | `src/utils/spatialIndex.ts` | Spatial hash-grid (`fastGridCluster`) | `O(n)` avg (vs prior `O(n^2)` greedy) | `O(n)` |
| Map spatial queries | `src/utils/spatialIndex.ts` | 2D `Quadtree` (`insert`, `queryRange`, `findNearest`) | `O(log n + k)` avg | `O(n)` |
| County containment | `src/data/counties.ts` | Ray-casting point-in-polygon + `COUNTY_BY_REGION` O(1) lookup | `O(1)` fast path / `O(v)` fallback | `O(v)` |
| Global search (`Cmd+K`) | `src/utils/searchIndex.ts` | Trie prefix + Inverted Index + bounded Levenshtein | `O(L)` prefix / `O(1)` token / `O(V·m·d)` bounded typo fallback | `O(N·T)` |
| Route optimization | `src/utils/routing.ts` | Nearest-neighbor seed + 2-opt TSP edge uncrossing | `O(n^2)` bounded iterations | `O(n)` |
| Result memoization | `src/utils/lruCache.ts` | Map-backed doubly-ordered `LruCache` with TTL | `O(1)` get / set / evict | `O(cap)` |
| Progress merge | `src/utils/merge.ts` | Monotonic max-counter + OR-unlock + union merge | `O(C + T + J + P)` | `O(C + T + J + P)` |
| Map rendering | `src/components/map/MapView.tsx` | Density clustering (`z < 3`) + Leaflet Canvas fast-path (`> 250` singles) | `O(n)` draw pass | `O(n)` |

## Measured Before vs. After

| Metric | Baseline (`v1.0.31` / `b42e6b4`) | Current (`v1.1.0`) | Delta |
| --- | --- | --- | --- |
| `clusterPins` / `fastGridCluster` (10,000 pins, `z=1`) | `68.801 ms` | `0.43 ms` | **160x faster** |
| `optimizeRoute2Opt` (crossed 4-node test loop) | `1531.4 px` | `1200.0 px` | **-21.6% shorter** |
| `100x` analytics/cluster/route stress test | — | `23.0 ms` (`< 500 ms` budget) | Pass |
| Initial app shell JS (`index-*.js`) | Monolithic bundle (`351.49 kB` gzip total) | `42.84 kB` gzip (lazy-loaded views) | Views split into 14 async chunks |
| Built-in map pins | `64` pins | `125` pins | **+95%** |
| Populated built-in pin categories | `7 / 16` | `16 / 16` (+ `custom` = 17) | **100% populated** |
| Yoga & Meditation pins | `0` | `10 / 10` | Complete |
| Regression suite | `28 / 28` | `38 / 38` | +10 tests |

## Honest Note on Remaining External Benchmarks
- **Lighthouse Mobile CI, WebKit/Firefox Playwright E2E, and real iPhone Home Screen measurements** are not yet executed locally because `lighthouse`, `playwright`, and `vitest` are not installed in `devDependencies`.
- **Total initial page transfer** still includes `vendor-firebase` (`170.19 kB` gzip), `vendor-react` (`76.62 kB` gzip), and `game-data` (`52.57 kB` gzip); deferring Firebase Auth/Firestore initialization behind a dynamic import after first paint is the recommended next step to bring total initial JS under `200 kB` gzip.
