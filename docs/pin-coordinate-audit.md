# Pin Coordinate Audit — 2026-12-25

Report: land pins showing in water.

## Method
- Stitched gtadb tiles at zooms 0–5 exactly as Leaflet renders them
  (fileRow = 4·2^z + tileY, fileCol = tileX; pin latLng = [1024−y, x]).
  Land bounding box is identical at every zoom (x 212–586, y 216–745/759),
  so tile alignment and pin transform (768×1024 logical space) are correct.
  No systematic shift/flip/scale: transform search minimising water pins
  returned identity.
- Sampled all 9,011 pins against land/water colour mask of the rendered map.

## Findings
- Water-category pins legitimately in water: doubloon 100%, treasure 100%,
  underwater 97%, fishing 90%, meteorite 73% (coastal/seabed fragments).
- Land categories: shop 2.8%, safehouse 3.3%, safe 5.3%, card 6.5%,
  encounter 6.1%, loot 7.6% on water pixels at low zoom — coastal/islet pins
  and low-res sampling. Only 76 land-category pins are >12 logical units
  from land, and they are genuine water content (whales, shipwrecks,
  lighthouses, sunken facilities).
- Cross-dataset control points agree (e.g. Jason's House 438.4,684.9 in
  three files; Ocean View 572.8–573.3,491.6–492.0).

## Root cause of visible displacement
1. Overlap separation (default ON) spiralled colliding pins up to ~33
   logical units from their true position — coastal pins landed in water.
2. Cluster markers used group centroids, which average into water for
   coastal groups.

## Fix
- separateOverlaps default OFF (prefs key bumped to v2 to reset saved ON),
  spiral displacement capped at ~1 threshold when enabled.
- Cluster position = medoid (real pin nearest centroid).
