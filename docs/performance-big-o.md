# Phase 5 — Data Structures, Algorithms & Big-O Reference

All hot paths in **GTA VI Tracker** are bounded with explicit complexity targets and enforced in CI via `npm run bench` ([scripts/benchmark.mjs](../scripts/benchmark.mjs)).

## Complexity Table

| Subsystem | Data Structure / Algorithm | Source File | Time Complexity | Space Complexity | CI Budget |
| --- | --- | --- | --- | --- | --- |
| Map Viewport Culling | `Quadtree` (capacity 16, max depth 10) | `src/utils/spatialIndex.ts` | Build `O(n log n)`, Range `O(log n + k)` | `O(n)` | `< 50 ms` (10k pins) |
| Map Pin Clustering | Spatial Hash-Grid (`fastGridCluster`) off-thread in `cluster.worker.ts` | `src/utils/mapPipeline.ts` | `O(n)` | `O(n)` | `< 40 ms` (10k pins) |
| Nearest Pin Lookup | Quadtree branch-and-bound pruning | `src/utils/spatialIndex.ts` | Avg `O(log n)` | `O(log n)` stack | Covered in `TC-DSA-01` |
| Route Optimization | Nearest-Neighbor seed + `optimizeRoute2Opt` TSP polish | `src/utils/routing.ts` | `O(n² · iters)` | `O(n)` | `< 50 ms` (100 stops) |
| Global Search (Exact) | Inverted Index (`Map<token, Set<docId>>`) | `src/utils/searchIndex.ts` | `O(1)` lookup | `O(V + E)` | `< 120 ms` (100×, 5k docs) |
| Global Search (Prefix) | `Trie` (max depth 18) | `src/utils/searchIndex.ts` | `O(L)` | `O(∑L)` | `< 120 ms` |
| Global Search (Fuzzy) | `BKTree` (Burkhard-Keller metric tree, triangle-inequality pruning) | `src/utils/searchIndex.ts` | Avg `O(log V)` | `O(V)` | `< 120 ms` |
| Query & Selector Memo | `LruCache` + `WeakMap` (`computeAnalyticsMemoized`) | `src/utils/lruCache.ts`, `src/utils/progress.ts` | `O(1)` get/set/evict | `O(cap)` | `< 10 ms` (1,000× hit) |
| Fast 100% Session Plan | Exact 0/1 Dynamic Programming Knapsack (integer basis points) | `src/utils/fastQueue.ts` | `O(n · B)` | `O(n · B)` `Uint8Array` | `< 25 ms` (35 items, 240m) |
| Cloud Sync Delta | Slice-level state diff (`computeStateDiff`) | `src/utils/stateDiff.ts` | `O(S)` serialized slices | `O(Δ)` | `< 15 ms` |
| Background Compute | Bounded round-robin `WorkerPool` (with sync fallback) | `src/utils/workerPool.ts` | `O(1)` dispatch | `O(W)` workers | Off-thread |
| Deep-Link Pin Lookups | Pre-built `O(1)` dictionary (`pinLinks.ts`) | `src/data/pinLinks.ts` | `O(1)` | `O(C + T)` (~1 kB) | Zero map-data boot cost |

## Bundle & Code-Splitting Architecture

- **Lazy Firebase SDK (`src/lib/firebase.ts`)**: `firebase/app`, `firebase/auth`, and `firebase/firestore` (`~170 kB` gzip) load dynamically via `import()` only after initial paint or on Sign-In, completely eliminating Firebase from initial `<link rel="modulepreload">`.
- **Lazy `SearchModal` (`src/App.tsx`)**: Defers `SearchIndex` construction and full 505-pin search indexing until the user opens Search.
- **Separated `map-pins-verified` chunk (`vite.config.ts`)**: Keeps the 380 CC BY 4.0 pins out of the initial `game-data` chunk.
- **Native CSS Paint Virtualization (`.virtual-list-item`)**: Uses `content-visibility: auto; contain-intrinsic-size: auto 128px;` for off-screen layout/paint skipping with zero scroll-jump artifacts.
