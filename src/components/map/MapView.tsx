/*
 * ============================================================================
 * FILE: src/components/map/MapView.tsx — Interactive Leonida Map Screen
 * ============================================================================
 * In plain English:
 *   Powers the zoomable, pannable map of Leonida built with the Leaflet map
 *   library and crisp multi-resolution map tiles (credited to gtadb.org, CC BY 4.0).
 *   Lets you:
 *     - Zoom from the full island down to individual Vice City streets.
 *     - Group nearby pins into numbered clusters when zoomed out.
 *     - Click any pin to open its detail card, copy coordinates, mark it done,
 *       or jump to its matching Checklist / Trophy entry.
 *     - Add your own custom pins, move pins, measure distances, and build
 *       shortest-path collection routes (like the 8-stop Vault Loop).
 *     - Safely escape all user text so imported pins can never run harmful code.
 * ============================================================================
 */
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  MoreHorizontal,
  Move,
  Plus,
  RotateCcw,
  Route,
  Ruler,
  Scan,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  getCountyBounds,
  getCountyForPin,
  LEONIDA_COUNTIES,
} from '../../data/counties';
import {
  buildAutoRoute,
  clusterPins,
  computeOverlapOffsets,
  CUSTOM_PIN_COLORS,
  CUSTOM_PIN_ICONS,
  DEFAULT_MAP_PINS,
  DRONE_ROUTE_PIN_IDS,
  loadMapPrefs,
  MAP_HEIGHT,
  MAP_REGION_PRESETS,
  MAP_WIDTH,
  type MapBaseStyle,
  type MapPreferences,
  PIN_CATEGORY_META,
  type RouteStrategy,
  saveMapPrefs,
  toGtadbWorldCoords,
  VAULT_ROUTE_PIN_IDS,
} from '../../data/mapPins';
import type { MapPin as MapPinType, MapPinCategory, MapPinShape, TrackerState } from '../../types';
import { MapRoutePanel } from './MapRoutePanel';
import { MapSidebar } from './MapSidebar';

interface MapViewProps {
  state: TrackerState;
  focusedPinId?: string | null;
  focusedCategory?: MapPinCategory | null;
  onClearFocusedPin?: () => void;
  onClearFocusedCategory?: () => void;
  onToggleChecklistSubItem: (checklistId: string, subId: string) => void;
  onToggleTrophySubItem: (trophyId: string, subId: string) => void;
  onToggleTrophyUnlocked: (trophyId: string, unlocked: boolean) => void;
  onToggleDroneCell: (vanId: string, raceNum: 1 | 2 | 3) => void;
  onToggleCustomPinDone: (pinId: string) => void;
  onAddCustomPin: (pin: Omit<MapPinType, 'id' | 'isCustom'>) => void;
  onDeleteCustomPin: (pinId: string) => void;
  onClearAllCustomPins: () => void;
  onMovePin: (pinId: string, x: number, y: number) => void;
  onResetPinPositions: () => void;
  onImportPins: (pins: MapPinType[], overrides: Record<string, { x: number; y: number }>) => void;
  onJumpToChecklist: (id: string) => void;
  onJumpToTrophy: (id: string) => void;
  onNotify: (title: string, detail?: string, tone?: 'info' | 'success' | 'warning') => void;
}

const ALL_CATEGORIES = Object.keys(PIN_CATEGORY_META) as MapPinCategory[];
const PX_PER_MILE = 48;

// Exact CC BY 4.0 tile coverage bounds from rolux/gtadb.org (maps/tiles/6/day/{z}/{z},{y},{x}.jpg)
const GTADB_TILE_BOUNDS: Record<number, { minX: number; maxX: number; minY: number; maxY: number }> = {
  0: { minX: 0, maxX: 2, minY: 0, maxY: 3 },
  1: { minX: 1, maxX: 5, minY: 1, maxY: 6 },
  2: { minX: 2, maxX: 10, minY: 2, maxY: 12 },
  3: { minX: 4, maxX: 20, minY: 4, maxY: 25 },
  4: { minX: 8, maxX: 41, minY: 8, maxY: 51 },
  5: { minX: 17, maxX: 83, minY: 17, maxY: 103 },
};

const OCEAN_TILE_DATA_URI =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Crect width='256' height='256' fill='%232f90ae'/%3E%3C/svg%3E";

const ISLAND_FIT_BOUNDS: L.LatLngBoundsExpression = [
  [250, 195],
  [825, 595],
];

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHexColor(val: string | undefined, fallback: string): string {
  return val && /^#[0-9a-fA-F]{3,8}$/.test(val.trim()) ? val.trim() : fallback;
}

function isPinCompleted(pin: MapPinType, state: TrackerState): boolean {
  if (pin.droneVanId) {
    return (
      Boolean(state.droneMatrix[`${pin.droneVanId}-1`]) &&
      Boolean(state.droneMatrix[`${pin.droneVanId}-2`]) &&
      Boolean(state.droneMatrix[`${pin.droneVanId}-3`])
    );
  }
  if (pin.checklistId && pin.subItemId) {
    return Boolean(state.checklist[pin.checklistId]?.subChecked?.includes(pin.subItemId));
  }
  if (pin.trophyId && pin.subItemId) {
    return Boolean(state.trophies[pin.trophyId]?.subChecked?.includes(pin.subItemId));
  }
  if (pin.trophyId && !pin.subItemId) {
    return Boolean(state.trophies[pin.trophyId]?.unlocked);
  }
  if (pin.checklistId && !pin.subItemId) {
    return Boolean(state.checklist[pin.checklistId]?.completed);
  }
  return state.hiddenPinIds.includes(pin.id);
}

function getBaseFilter(style: MapBaseStyle, zoomLevel: number): string {
  if (style === 'day') return 'none';
  if (style === 'night') {
    return 'brightness(0.55) contrast(1.2) saturate(0.75) hue-rotate(192deg)';
  }
  if (zoomLevel >= 4.0) return 'brightness(0.86) contrast(1.07) saturate(0.94)';
  if (zoomLevel >= 2.5) return 'brightness(0.93) contrast(1.05) saturate(0.97)';
  return 'contrast(1.02) saturate(1.02)';
}

function getClusterColor(count: number): { bg: string; text: string } {
  if (count >= 20) return { bg: '#8b5cf6', text: '#ffffff' }; // violet
  if (count >= 10) return { bg: '#ec4899', text: '#ffffff' }; // magenta
  if (count >= 5) return { bg: '#f97316', text: '#ffffff' }; // orange
  return { bg: '#eab308', text: '#0f172a' }; // yellow
}

export function MapView({
  state,
  focusedPinId,
  focusedCategory,
  onClearFocusedPin,
  onClearFocusedCategory,
  onToggleChecklistSubItem,
  onToggleTrophySubItem,
  onToggleTrophyUnlocked,
  onToggleDroneCell,
  onToggleCustomPinDone,
  onAddCustomPin,
  onDeleteCustomPin,
  onClearAllCustomPins,
  onMovePin,
  onResetPinPositions,
  onImportPins,
  onJumpToChecklist,
  onJumpToTrophy,
  onNotify,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const countyLayerRef = useRef<L.LayerGroup | null>(null);
  const canvasRendererRef = useRef<L.Canvas | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const measureLayerRef = useRef<L.LayerGroup | null>(null);
  const vectorLayerRef = useRef<L.SVGOverlay | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const pinImportRef = useRef<HTMLInputElement>(null);

  const [prefs, setPrefs] = useState<MapPreferences>(() => loadMapPrefs());
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [sidebarMode, setSidebarMode] = useState<'explore' | 'routes'>('explore');
  const [layersPopoverOpen, setLayersPopoverOpen] = useState(false);
  const [morePopoverOpen, setMorePopoverOpen] = useState(false);

  const [activeCategories, setActiveCategories] = useState<MapPinCategory[]>(ALL_CATEGORIES);
  const [hideCompleted, setHideCompleted] = useState(false);
  const [search, setSearch] = useState('');
  const [addMode, setAddMode] = useState(false);
  const [moveMode, setMoveMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeRegion, setActiveRegion] = useState('all');
  const [activeCounty, setActiveCounty] = useState<string>(() => {
    try {
      const c = new URLSearchParams(window.location.search).get('county');
      if (c && LEONIDA_COUNTIES.some((lc) => lc.id === c)) return c;
    } catch {
      // ignore
    }
    return 'all';
  });
  const [zoomLevel, setZoomLevel] = useState(0);
  const [measurePts, setMeasurePts] = useState<{ x: number; y: number }[]>([]);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [revealedSpoilerPinIds, setRevealedSpoilerPinIds] = useState<string[]>([]);
  const [pendingCoords, setPendingCoords] = useState<{ x: number; y: number } | null>(null);

  const [mapCtxMenu, setMapCtxMenu] = useState<{
    screenX: number;
    screenY: number;
    mapX: number;
    mapY: number;
  } | null>(null);

  // Route Builder state
  const [routeCategories, setRouteCategories] = useState<MapPinCategory[]>([]);
  const [routePresetIds, setRoutePresetIds] = useState<string[] | null>(null);
  const [routeStrategy, setRouteStrategy] = useState<RouteStrategy>('nearest');
  const [routeStartMode, setRouteStartMode] = useState<'first' | 'center' | 'custom'>('first');
  const [routeCustomStart, setRouteCustomStart] = useState<{ x: number; y: number } | null>(null);
  const [routeMaxStops, setRouteMaxStops] = useState<number | null>(50);
  const [routeAutoOpenNext, setRouteAutoOpenNext] = useState(true);
  const [routeCompletedIds, setRouteCompletedIds] = useState<string[]>([]);
  const [mapCenterCoords, setMapCenterCoords] = useState<{ x: number; y: number }>({
    x: MAP_WIDTH / 2,
    y: MAP_HEIGHT / 2,
  });

  // Rich Custom Pin Form fields
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<MapPinCategory>('custom');
  const [newNotes, setNewNotes] = useState('');
  const [newIcon, setNewIcon] = useState('📍');
  const [newColor, setNewColor] = useState('#14b8a6');
  const [newShape, setNewShape] = useState<MapPinShape>('circle');
  const [newScale, setNewScale] = useState(1.0);

  const updatePrefs = (patch: Partial<MapPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveMapPrefs(next);
      return next;
    });
  };

  const allPins = useMemo<MapPinType[]>(() => {
    const builtIn = DEFAULT_MAP_PINS.map((pin) => {
      const ov = state.pinOverrides[pin.id];
      return ov ? { ...pin, x: ov.x, y: ov.y, isApprox: false } : pin;
    });
    return [...builtIn, ...state.customPins];
  }, [state.pinOverrides, state.customPins]);

  const isPinSpoilerMasked = (pin: MapPinType) => {
    if (!state.settings.spoilerFree) return false;
    if (revealedSpoilerPinIds.includes(pin.id)) return false;
    if (pin.category === 'secret') return true;
    if (pin.trophyId && state.trophies[pin.trophyId]?.spoilerRevealed === false) return true;
    return false;
  };

  const visiblePins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPins.filter((pin) => {
      if (!activeCategories.includes(pin.category)) return false;
      if (activeCounty !== 'all' && getCountyForPin(pin) !== activeCounty) return false;
      if (hideCompleted && isPinCompleted(pin, state)) return false;
      if (q && !`${pin.title} ${pin.region ?? ''} ${pin.notes ?? ''}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allPins, activeCategories, activeCounty, hideCompleted, search, state]);

  const countyCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allPins.length };
    for (const c of LEONIDA_COUNTIES) counts[c.id] = 0;
    for (const p of allPins) {
      const cid = getCountyForPin(p);
      if (cid) counts[cid] = (counts[cid] ?? 0) + 1;
    }
    return counts;
  }, [allPins]);

  const yogaCount = useMemo(
    () => allPins.filter((p) => p.category === 'yoga').length,
    [allPins]
  );

  // Dynamic Route Computation
  const { ordered: routeOrderedPins, totalMiles: routeTotalMiles } = useMemo(() => {
    if (routePresetIds) {
      const byId = Object.fromEntries(allPins.map((p) => [p.id, p]));
      const ordered = routePresetIds.map((id) => byId[id]).filter(Boolean);
      let px = 0;
      for (let i = 1; i < ordered.length; i++) {
        px += Math.hypot(ordered[i].x - ordered[i - 1].x, ordered[i].y - ordered[i - 1].y);
      }
      return { ordered, totalMiles: px / PX_PER_MILE };
    }
    if (routeCategories.length === 0) return { ordered: [], totalMiles: 0 };
    const candidates = allPins.filter((p) => routeCategories.includes(p.category));
    const startPoint =
      routeStartMode === 'custom' && routeCustomStart
        ? routeCustomStart
        : routeStartMode === 'center'
          ? mapCenterCoords
          : null;
    return buildAutoRoute(candidates, routeStrategy, startPoint, routeMaxStops);
  }, [
    allPins,
    routePresetIds,
    routeCategories,
    routeStartMode,
    routeCustomStart,
    mapCenterCoords,
    routeStrategy,
    routeMaxStops,
  ]);

  const routeOrderIndex = useMemo(() => {
    const map = new Map<string, number>();
    routeOrderedPins.forEach((p, idx) => map.set(p.id, idx + 1));
    return map;
  }, [routeOrderedPins]);

  const nextRouteStopId = useMemo(() => {
    return routeOrderedPins.find((p) => !routeCompletedIds.includes(p.id))?.id ?? null;
  }, [routeOrderedPins, routeCompletedIds]);

  const selectedPin = useMemo(
    () => allPins.find((p) => p.id === selectedPinId) ?? null,
    [allPins, selectedPinId]
  );

  const toLatLng = (x: number, y: number): L.LatLngExpression => [MAP_HEIGHT - y, x];

  useEffect(() => {
    if (!mapCtxMenu) return;
    const close = () => setMapCtxMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [mapCtxMenu]);

  // Initialize Leaflet map with zoomSnap: 1 (exact native pyramid z=0..5)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const bounds: L.LatLngBoundsExpression = [
      [0, 0],
      [MAP_HEIGHT, MAP_WIDTH],
    ];
    const map = L.map(containerRef.current, {
      crs: L.CRS.Simple,
      minZoom: 0,
      maxZoom: 5,
      zoomSnap: 1,
      zoomDelta: 1,
      preferCanvas: true,
      zoomControl: false,
      attributionControl: false,
      maxBounds: [
        [-48, -48],
        [MAP_HEIGHT + 48, MAP_WIDTH + 48],
      ],
      maxBoundsViscosity: 0.8,
    });

    class GtadbTileLayer extends L.TileLayer {
      getTileUrl(coords: L.Coords): string {
        const z = coords.z;
        const b = GTADB_TILE_BOUNDS[z];
        if (!b) return OCEAN_TILE_DATA_URI;
        const rowsAtZ = 4 * Math.pow(2, z);
        const fileCol = coords.x;
        const fileRow = rowsAtZ + coords.y;
        if (fileCol < b.minX || fileCol > b.maxX || fileRow < b.minY || fileRow > b.maxY) {
          return OCEAN_TILE_DATA_URI;
        }
        return `${import.meta.env.BASE_URL}map/gtadb/${z}/${z},${fileRow},${fileCol}.jpg`;
      }
    }

    const tileLayer = new GtadbTileLayer('', {
      tileSize: 256,
      minZoom: -1,
      maxZoom: 5,
      minNativeZoom: 0,
      maxNativeZoom: 5,
      noWrap: true,
      bounds,
      keepBuffer: 8,
      updateWhenZooming: true,
      updateWhenIdle: false,
      zIndex: 200,
      className: 'gta6-raster-base',
    }).addTo(map);

    tileLayer.on('tileerror', (ev) => {
      const img = ev.tile as HTMLImageElement | undefined;
      if (!img || img.dataset.retried === '1' || !img.src || img.src.startsWith('data:')) return;
      img.dataset.retried = '1';
      window.setTimeout(() => {
        const base = img.src.split('?')[0];
        img.src = `${base}?r=1`;
      }, 150);
    });

    // Crisp infinite-sharp SVG coordinate grid + district labels
    const svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svgEl.setAttribute('viewBox', `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`);
    svgEl.setAttribute('class', 'gta6-vector-overlay');
    const colW = (582 - 212) / 6;
    const rowH = (743 - 216) / 8;
    const rowLetters = 'ABCDEFGH';
    let gridMarkup = '';
    for (let c = 0; c <= 6; c++) {
      const gx = (212 + c * colW).toFixed(1);
      gridMarkup += `<line x1="${gx}" y1="216" x2="${gx}" y2="743" stroke="rgba(226,232,240,0.16)" stroke-width="0.6" stroke-dasharray="4 5" />`;
    }
    for (let r = 0; r <= 8; r++) {
      const gy = (216 + r * rowH).toFixed(1);
      gridMarkup += `<line x1="212" y1="${gy}" x2="582" y2="${gy}" stroke="rgba(226,232,240,0.16)" stroke-width="0.6" stroke-dasharray="4 5" />`;
    }
    let sectorMarkup = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 6; c++) {
        const sx = (212 + c * colW + 4).toFixed(1);
        const sy = (216 + r * rowH + 9).toFixed(1);
        sectorMarkup += `<text x="${sx}" y="${sy}" font-family="-apple-system, BlinkMacSystemFont, 'SF Mono', ui-monospace, monospace" font-size="6" font-weight="700" fill="rgba(241,245,249,0.48)" stroke="rgba(15,23,42,0.55)" stroke-width="1.4" paint-order="stroke">${rowLetters[r]}${c + 1}</text>`;
      }
    }
    const districtLabels: [string, number, number, number][] = [
      ['MOREAU', 415, 255, 8],
      ['MILLPORT', 488, 295, 7],
      ['WANING SANDS', 530, 355, 6.5],
      ['AMBROSIA', 436, 378, 8.5],
      ['BELVILLE', 484, 422, 7.5],
      ['DRAPER ISLAND', 274, 338, 6],
      ['PORT GELLHORN', 310, 392, 8.5],
      ['KELLY COUNTY', 370, 420, 7],
      ['BUCKSKIN SWAMP', 392, 470, 6],
      ['BALSERO', 442, 486, 7],
      ['CAPRI', 312, 504, 7],
      ['VICE CITY', 494, 514, 11],
      ['VCIA', 428, 540, 8],
      ['VICE BEACH', 562, 485, 8],
      ['OCEAN BEACH', 566, 526, 6.5],
      ['DALTON ISLAND', 568, 560, 6],
      ['PEACOCK BAY', 488, 588, 6.5],
      ['WATSON BAY', 370, 622, 7],
      ['HAMLET', 428, 616, 7.5],
      ['KEY LENTO', 432, 686, 7],
      ['MILE ZERO', 298, 708, 7],
    ];
    let labelMarkup = '';
    for (const [text, lx, ly, sz] of districtLabels) {
      labelMarkup += `<text x="${lx}" y="${ly}" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif" font-size="${sz}" font-weight="800" letter-spacing="0.8" text-anchor="middle" fill="#f8fafc" stroke="rgba(9,13,22,0.86)" stroke-width="2.2" paint-order="stroke">${text}</text>`;
    }
    svgEl.innerHTML = `<g class="gta6-grid-lines">${gridMarkup}</g><g class="gta6-sector-marks">${sectorMarkup}</g><g class="gta6-district-labels">${labelMarkup}</g>`;

    const vecOverlay = L.svgOverlay(svgEl, bounds, { interactive: false, opacity: 0.9 }).addTo(map);
    const countyLayer = L.layerGroup().addTo(map);
    const routeLayer = L.layerGroup().addTo(map);
    const measureLayer = L.layerGroup().addTo(map);
    const markerLayer = L.layerGroup().addTo(map);
    const canvasRenderer = L.canvas({ padding: 0.5 });

    let restoredCamera = false;
    try {
      const savedCam = window.localStorage.getItem('gta6-map-camera-v1');
      if (savedCam && !new URLSearchParams(window.location.search).get('pin')) {
        const parsed = JSON.parse(savedCam) as { lat?: number; lng?: number; zoom?: number };
        if (
          typeof parsed.lat === 'number' && Number.isFinite(parsed.lat) &&
          typeof parsed.lng === 'number' && Number.isFinite(parsed.lng) &&
          typeof parsed.zoom === 'number' && Number.isFinite(parsed.zoom)
        ) {
          map.setView([parsed.lat, parsed.lng], Math.max(0, Math.min(5, parsed.zoom)), { animate: false });
          restoredCamera = true;
        }
      }
    } catch {
      // ignore corrupted camera cache
    }
    if (!restoredCamera) {
      map.fitBounds(ISLAND_FIT_BOUNDS);
    }
    setZoomLevel(map.getZoom());

    const persistCamera = () => {
      const c = map.getCenter();
      setMapCenterCoords({ x: c.lng, y: MAP_HEIGHT - c.lat });
      try {
        window.localStorage.setItem(
          'gta6-map-camera-v1',
          JSON.stringify({ lat: c.lat, lng: c.lng, zoom: map.getZoom() })
        );
      } catch {
        // ignore quota errors
      }
    };

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom());
      persistCamera();
    });
    map.on('moveend', persistCamera);

    map.on('contextmenu', (e: L.LeafletMouseEvent) => {
      e.originalEvent.preventDefault();
      const mapX = Math.max(0, Math.min(MAP_WIDTH, Math.round(e.latlng.lng)));
      const mapY = Math.max(0, Math.min(MAP_HEIGHT, Math.round(MAP_HEIGHT - e.latlng.lat)));
      setMapCtxMenu({
        screenX: Math.min(window.innerWidth - 205, e.originalEvent.clientX),
        screenY: Math.min(window.innerHeight - 165, e.originalEvent.clientY),
        mapX,
        mapY,
      });
    });

    mapRef.current = map;
    tileLayerRef.current = tileLayer;
    vectorLayerRef.current = vecOverlay;
    countyLayerRef.current = countyLayer;
    routeLayerRef.current = routeLayer;
    measureLayerRef.current = measureLayer;
    markerLayerRef.current = markerLayer;
    canvasRendererRef.current = canvasRenderer;

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    if (containerRef.current) ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      vectorLayerRef.current = null;
      countyLayerRef.current = null;
      routeLayerRef.current = null;
      measureLayerRef.current = null;
      markerLayerRef.current = null;
      canvasRendererRef.current = null;
    };
  }, []);

  // Invalidate map size on fullscreen or sidebar toggle
  useEffect(() => {
    const map = mapRef.current;
    if (map) {
      window.setTimeout(() => map.invalidateSize(), 120);
    }
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen, sidebarOpen]);

  // Handle deep-link or "Show on Map" pin focus
  useEffect(() => {
    if (!focusedPinId || !mapRef.current) return;
    const pin = allPins.find((p) => p.id === focusedPinId);
    if (pin) {
      setActiveCategories((prev) => (prev.includes(pin.category) ? prev : [...prev, pin.category]));
      setHideCompleted(false);
      setSelectedPinId(pin.id);
      mapRef.current.flyTo(toLatLng(pin.x, pin.y), 4, { duration: 0.6 });
    }
    onClearFocusedPin?.();
  }, [focusedPinId, allPins, onClearFocusedPin]);

  useEffect(() => {
    if (!focusedCategory) return;
    if (PIN_CATEGORY_META[focusedCategory]) {
      setActiveCategories([focusedCategory]);
    }
    onClearFocusedCategory?.();
  }, [focusedCategory, onClearFocusedCategory]);

  // Map click handler for "+ Add Pin" & "Measure" modes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const handleClick = (e: L.LeafletMouseEvent) => {
      const x = Math.max(0, Math.min(MAP_WIDTH, e.latlng.lng));
      const y = Math.max(0, Math.min(MAP_HEIGHT, MAP_HEIGHT - e.latlng.lat));
      if (addMode) {
        setPendingCoords({ x: Math.round(x), y: Math.round(y) });
      } else if (measureMode) {
        setMeasurePts((prev) => [...prev, { x: Math.round(x), y: Math.round(y) }]);
      }
    };
    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [addMode, measureMode]);

  // Draw active route polyline
  useEffect(() => {
    const layer = routeLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (routeOrderedPins.length < 2) return;

    const coords = routeOrderedPins.map((p) => toLatLng(p.x, p.y));
    L.polyline(coords, { color: '#0f172a', weight: 6, opacity: 0.55 }).addTo(layer);
    L.polyline(coords, {
      color: routePresetIds && routePresetIds[0] === DRONE_ROUTE_PIN_IDS[0] ? '#f472b6' : '#2dd4bf',
      weight: 3.5,
      dashArray: '9 8',
      opacity: 0.96,
    }).addTo(layer);
  }, [routeOrderedPins, routePresetIds]);

  // Draw measure route tool
  useEffect(() => {
    const layer = measureLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (measurePts.length === 0) return;
    if (measurePts.length >= 2) {
      L.polyline(
        measurePts.map((pt) => toLatLng(pt.x, pt.y)),
        { color: '#f43f5e', weight: 3, dashArray: '5 6', opacity: 0.95 }
      ).addTo(layer);
    }
    for (const pt of measurePts) {
      L.circleMarker(toLatLng(pt.x, pt.y), {
        radius: 5,
        color: '#fff',
        weight: 2,
        fillColor: '#f43f5e',
        fillOpacity: 1,
      }).addTo(layer);
    }
  }, [measurePts]);

  // Base Style + SVG Grid/District Labels
  useEffect(() => {
    const tileContainer = tileLayerRef.current?.getContainer();
    const vecOverlay = vectorLayerRef.current;
    if (!vecOverlay) return;

    const filter = getBaseFilter(prefs.baseStyle, zoomLevel);
    if (tileContainer) tileContainer.style.filter = filter;

    if (!prefs.showGrid) {
      vecOverlay.setOpacity(0);
    } else if (prefs.baseStyle === 'night') {
      vecOverlay.setOpacity(zoomLevel >= 2 ? 0.92 : 0.72);
    } else if (prefs.baseStyle === 'tactical') {
      vecOverlay.setOpacity(zoomLevel >= 3 ? 0.85 : 0.78);
    } else {
      vecOverlay.setOpacity(zoomLevel >= 3 ? 0.72 : 0.55);
    }

    const vecEl = vecOverlay.getElement();
    const labelGroup = vecEl?.querySelector('.gta6-district-labels') as SVGElement | null;
    if (labelGroup) {
      labelGroup.style.transition = 'opacity 0.25s ease';
      labelGroup.style.opacity = zoomLevel >= 3.5 ? '0' : '1';
    }
  }, [zoomLevel, prefs.baseStyle, prefs.showGrid]);

  // Sync activeCounty boundary polygon & URL ?county= query param (§8.7)
  useEffect(() => {
    const layer = countyLayerRef.current;
    const map = mapRef.current;
    try {
      const url = new URL(window.location.href);
      if (activeCounty === 'all') url.searchParams.delete('county');
      else url.searchParams.set('county', activeCounty);
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // ignore
    }
    if (!layer || !map) return;
    layer.clearLayers();
    if (activeCounty === 'all') return;
    const county = LEONIDA_COUNTIES.find((c) => c.id === activeCounty);
    if (!county) return;
    const latLngs = county.polygon.map(([px, py]) => toLatLng(px, py));
    L.polygon(latLngs, {
      color: county.color,
      weight: 2.5,
      dashArray: '6 5',
      fillColor: county.color,
      fillOpacity: 0.08,
      interactive: false,
    }).addTo(layer);
    const b = getCountyBounds(county);
    map.fitBounds(
      [
        [MAP_HEIGHT - b.maxY, b.minX],
        [MAP_HEIGHT - b.minY, b.maxX],
      ],
      { padding: [36, 36], maxZoom: 3, animate: true }
    );
  }, [activeCounty]);

  // Render density-tiered clusters (at z < 3 when not routing) + individual pins (Canvas fast-path > 250)
  useEffect(() => {
    const layer = markerLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const shouldCluster = !moveMode && routeOrderedPins.length === 0 && zoomLevel < 3;
    const { singles, clusters } = clusterPins(visiblePins, zoomLevel, shouldCluster);

    // 1) Render density-tiered cluster badges (matching reference yellow/orange/magenta/violet)
    for (const cl of clusters) {
      const count = cl.pins.length;
      const { bg, text } = getClusterColor(count);
      const size = count >= 20 ? 34 : count >= 10 ? 30 : count >= 5 ? 27 : 24;
      const icon = L.divIcon({
        className: 'gta6-map-pin-wrapper',
        html: `<div style="
          width:${size}px;height:${size}px;border-radius:9999px;
          background:${bg};color:${text};
          border:2px solid #0d0f17;
          box-shadow:0 4px 12px rgba(0,0,0,0.45);
          display:flex;align-items:center;justify-content:center;
          font-size:${count >= 20 ? 12 : 11}px;font-weight:800;
          cursor:pointer;
        ">${count}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });
      const marker = L.marker(toLatLng(cl.x, cl.y), { icon, zIndexOffset: 200 });
      marker.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        mapRef.current?.flyTo(toLatLng(cl.x, cl.y), Math.min(5, Math.max(3, zoomLevel + 2)), {
          duration: 0.45,
        });
      });
      marker.addTo(layer);
    }

    // 2) Render individual pins (Canvas fast-path for >250 unclustered pins so 10k+ stays smooth)
    const offsets = computeOverlapOffsets(singles, zoomLevel, prefs.separateOverlaps && !moveMode);
    const rawBase = zoomLevel >= 3 ? 24 : zoomLevel >= 1.5 ? 18 : 14;
    const baseSize = Math.round(rawBase * prefs.markerScale);
    const useCanvasFastPath = singles.length > 250 && !moveMode && routeOrderedPins.length === 0;

    for (const pin of singles) {
      const done = isPinCompleted(pin, state);
      const routeNum = routeOrderIndex.get(pin.id);
      const routeDone = routeCompletedIds.includes(pin.id);
      const isNextStop = pin.id === nextRouteStopId;
      const meta = PIN_CATEGORY_META[pin.category];
      const baseColor = done ? '#10b981' : safeHexColor(pin.color, meta.color);
      const color = isNextStop
        ? '#f43f5e'
        : routeNum
          ? routeDone
            ? '#10b981'
            : '#7c3aed'
          : baseColor;
      const isSelected = selectedPinId === pin.id;
      const pinScale = pin.scale ?? 1;
      const size = Math.round((isSelected ? baseSize + 6 : routeNum ? baseSize + 4 : baseSize) * pinScale);
      const masked = isPinSpoilerMasked(pin);
      const displayTitle = masked ? 'Hidden Pin (Spoiler-Free)' : pin.title;

      if (useCanvasFastPath && canvasRendererRef.current && !isSelected) {
        const cm = L.circleMarker(toLatLng(pin.x, pin.y), {
          renderer: canvasRendererRef.current,
          radius: Math.max(5, Math.round(size * 0.36)),
          fillColor: color,
          fillOpacity: done ? 0.5 : 0.92,
          color: '#0d0f17',
          weight: 1.5,
        });
        cm.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          setSelectedPinId(pin.id);
        });
        cm.addTo(layer);
        continue;
      }

      const shape: MapPinShape = routeNum ? 'circle' : pin.shape ?? 'circle';
      const borderRadius = shape === 'circle' ? '9999px' : shape === 'square' ? '7px' : '4px';
      const transform = shape === 'diamond' ? 'rotate(45deg)' : 'none';
      const innerTransform = shape === 'diamond' ? 'rotate(-45deg)' : 'none';

      const glyph = routeNum
        ? routeDone
          ? '✓'
          : String(routeNum)
        : done
          ? '✓'
          : masked
            ? '?'
            : pin.icon ?? (size >= 20 ? meta.glyph : '');

      const icon = L.divIcon({
        className: 'gta6-map-pin-wrapper',
        html: `<div style="
          width:${size}px;
          height:${size}px;
          border-radius:${borderRadius};
          transform:${transform};
          background:${color};
          border:${isSelected || isNextStop ? 2.5 : 1.75}px solid ${isSelected || isNextStop ? '#ffffff' : '#0d0f17'};
          box-shadow:0 3px 10px rgba(0,0,0,0.45)${isSelected ? ', 0 0 0 4px rgba(236,72,153,0.45)' : isNextStop ? ', 0 0 0 4px rgba(244,63,94,0.4)' : ''};
          display:flex;align-items:center;justify-content:center;
          color:#fff;
          font-size:${routeNum ? Math.max(9, Math.round(size * 0.44)) : Math.max(8, Math.round(size * 0.46))}px;
          font-weight:800;
          opacity:${done && !routeNum ? 0.65 : routeDone ? 0.6 : 1};
          cursor:${moveMode ? 'grab' : 'pointer'};
        "><span style="transform:${innerTransform};line-height:1;">${escapeHtml(glyph)}</span></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const [dx, dy] = offsets.get(pin.id) ?? [pin.x, pin.y];
      const marker = L.marker(toLatLng(moveMode ? pin.x : dx, moveMode ? pin.y : dy), {
        icon,
        draggable: moveMode,
        title: displayTitle,
        zIndexOffset: isSelected ? 1000 : isNextStop ? 900 : routeNum ? 500 : 100,
      });

      const isPermanentLabel = prefs.baseStyle !== 'day' && zoomLevel >= 4 && !moveMode;
      const tooltipEl = document.createElement('span');
      tooltipEl.textContent = displayTitle;
      marker.bindTooltip(tooltipEl, {
        direction: 'top',
        offset: [0, -(size / 2 + 2)],
        permanent: isPermanentLabel,
        className: isPermanentLabel
          ? 'gta6-pin-tooltip gta6-pin-tooltip-compact'
          : 'gta6-pin-tooltip',
      });

      marker.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        setSelectedPinId(pin.id);
      });

      if (moveMode) {
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          const nx = Math.max(0, Math.min(MAP_WIDTH, pos.lng));
          const ny = Math.max(0, Math.min(MAP_HEIGHT, MAP_HEIGHT - pos.lat));
          onMovePin(pin.id, nx, ny);
        });
      }

      marker.addTo(layer);
    }
  }, [
    visiblePins,
    state,
    selectedPinId,
    moveMode,
    zoomLevel,
    prefs.baseStyle,
    prefs.separateOverlaps,
    prefs.markerScale,
    revealedSpoilerPinIds,
    routeOrderIndex,
    routeCompletedIds,
    routeOrderedPins.length,
    nextRouteStopId,
    onMovePin,
  ]);

  const measureDistanceMiles = useMemo(() => {
    let px = 0;
    for (let i = 1; i < measurePts.length; i++) {
      px += Math.hypot(measurePts[i].x - measurePts[i - 1].x, measurePts[i].y - measurePts[i - 1].y);
    }
    return px / PX_PER_MILE;
  }, [measurePts]);

  const recenterMap = () => {
    setActiveRegion('all');
    mapRef.current?.fitBounds(ISLAND_FIT_BOUNDS);
  };

  const jumpToRegion = (regionId: string) => {
    setActiveRegion(regionId);
    const map = mapRef.current;
    if (!map) return;
    const preset = MAP_REGION_PRESETS.find((r) => r.id === regionId);
    if (!preset || !preset.center) {
      recenterMap();
      return;
    }
    map.flyTo(toLatLng(preset.center[0], preset.center[1]), preset.zoom ?? 3, {
      duration: 0.55,
    });
  };

  const toggleCategory = (cat: MapPinCategory) => {
    setActiveCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleGroup = (cats: MapPinCategory[]) => {
    const allOn = cats.every((c) => activeCategories.includes(c));
    if (allOn) {
      setActiveCategories((prev) => prev.filter((c) => !cats.includes(c)));
    } else {
      setActiveCategories((prev) => [...new Set([...prev, ...cats])]);
    }
  };

  const copyShareLink = (params: Record<string, string>, label: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('tab', 'map');
    url.searchParams.delete('pin');
    url.searchParams.delete('category');
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    navigator.clipboard
      ?.writeText(url.toString())
      .then(() => onNotify('Link copied', label, 'success'))
      .catch(() => onNotify('Share link ready', url.toString(), 'info'));
  };

  const handleTogglePinDone = (pin: MapPinType) => {
    if (pin.droneVanId) {
      const doneAll = isPinCompleted(pin, state);
      ([1, 2, 3] as const).forEach((r) => {
        const cur = Boolean(state.droneMatrix[`${pin.droneVanId}-${r}`]);
        if (doneAll && cur) onToggleDroneCell(pin.droneVanId!, r);
        if (!doneAll && !cur) onToggleDroneCell(pin.droneVanId!, r);
      });
      return;
    }
    if (pin.checklistId && pin.subItemId) {
      onToggleChecklistSubItem(pin.checklistId, pin.subItemId);
      return;
    }
    if (pin.trophyId && pin.subItemId) {
      onToggleTrophySubItem(pin.trophyId, pin.subItemId);
      return;
    }
    if (pin.trophyId && !pin.subItemId) {
      onToggleTrophyUnlocked(pin.trophyId, !isPinCompleted(pin, state));
      return;
    }
    onToggleCustomPinDone(pin.id);
  };

  const handleFinishRouteStop = (pin: MapPinType) => {
    setRouteCompletedIds((prev) => {
      const alreadyDone = prev.includes(pin.id);
      const next = alreadyDone ? prev.filter((id) => id !== pin.id) : [...prev, pin.id];
      if (!alreadyDone && routeAutoOpenNext) {
        const upcoming = routeOrderedPins.find((p) => !next.includes(p.id));
        if (upcoming && mapRef.current) {
          setSelectedPinId(upcoming.id);
          mapRef.current.flyTo(toLatLng(upcoming.x, upcoming.y), Math.max(zoomLevel, 3), {
            duration: 0.55,
          });
        }
      }
      return next;
    });
  };

  const handleAddCategoryToRoute = (cat: MapPinCategory) => {
    setRoutePresetIds(null);
    setRouteCategories((prev) => (prev.includes(cat) ? prev : [...prev, cat]));
    setActiveCategories((prev) => (prev.includes(cat) ? prev : [...prev, cat]));
    setSidebarMode('routes');
    onNotify('Added to route', PIN_CATEGORY_META[cat].label, 'success');
  };

  const handleLoadRoutePreset = (preset: 'vault' | 'drone') => {
    const ids = preset === 'vault' ? VAULT_ROUTE_PIN_IDS : DRONE_ROUTE_PIN_IDS;
    const cat: MapPinCategory = preset === 'vault' ? 'vault' : 'drone';
    setRoutePresetIds(ids);
    setRouteCategories([cat]);
    setRouteCompletedIds([]);
    setActiveCategories((prev) => (prev.includes(cat) ? prev : [...prev, cat]));
    const first = allPins.find((p) => p.id === ids[0]);
    if (first && mapRef.current) {
      setSelectedPinId(first.id);
      mapRef.current.flyTo(toLatLng(first.x, first.y), 3, { duration: 0.6 });
    }
    onNotify(
      preset === 'vault' ? 'Vault Loop loaded' : 'Drone Loop loaded',
      `${ids.length} stops ordered.`,
      'info'
    );
  };

  const handleExportPins = () => {
    const payload = {
      type: 'gta6-map-pins-v1',
      exportedAt: new Date().toISOString(),
      customPins: state.customPins,
      pinOverrides: state.pinOverrides,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gta-vi-map-pins-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('Pins exported', 'Saved custom pins & adjusted positions to JSON.', 'success');
  };

  const handleImportPinsFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1 * 1024 * 1024) {
      onNotify('File too large', 'Pin pack JSON must be 1 MB or smaller.', 'warning');
      e.target.value = '';
      return;
    }
    try {
      const parsed = JSON.parse(await file.text());
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed) ||
        (!Array.isArray(parsed.customPins) &&
          (!parsed.pinOverrides || typeof parsed.pinOverrides !== 'object' || Array.isArray(parsed.pinOverrides)))
      ) {
        onNotify('Invalid pin file', 'Expected customPins and/or pinOverrides JSON.', 'warning');
        return;
      }
      onImportPins(
        Array.isArray(parsed.customPins) ? parsed.customPins : [],
        parsed.pinOverrides && typeof parsed.pinOverrides === 'object' && !Array.isArray(parsed.pinOverrides)
          ? parsed.pinOverrides
          : {}
      );
    } catch {
      onNotify('Import failed', 'Could not parse pin pack JSON.', 'warning');
    } finally {
      e.target.value = '';
    }
  };

  const submitNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingCoords || !newTitle.trim()) return;
    onAddCustomPin({
      title: newTitle.trim(),
      category: newCategory,
      x: pendingCoords.x,
      y: pendingCoords.y,
      notes: newNotes.trim() || undefined,
      icon: newIcon,
      color: newColor,
      shape: newShape,
      scale: newScale,
    });
    setActiveCategories((prev) => (prev.includes(newCategory) ? prev : [...prev, newCategory]));
    setPendingCoords(null);
    setNewTitle('');
    setNewNotes('');
    setAddMode(false);
  };

  const handleResetMap = () => {
    setActiveCategories(ALL_CATEGORIES);
    setHideCompleted(false);
    setSearch('');
    setRoutePresetIds(null);
    setRouteCategories([]);
    setRouteCompletedIds([]);
    setMeasurePts([]);
    setAddMode(false);
    setMoveMode(false);
    setMeasureMode(false);
    recenterMap();
    onNotify('Map reset', 'All filters, route, and view restored.', 'info');
  };

  const canResetMap =
    activeCategories.length !== ALL_CATEGORIES.length ||
    hideCompleted ||
    search.trim().length > 0 ||
    routeOrderedPins.length > 0 ||
    measurePts.length > 0;

  const remainingRouteCount = routeOrderedPins.filter((p) => !routeCompletedIds.includes(p.id)).length;
  const selectedMasked = selectedPin ? isPinSpoilerMasked(selectedPin) : false;
  const selectedWorld = selectedPin ? toGtadbWorldCoords(selectedPin.x, selectedPin.y) : null;

  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-[70] bg-[#2f90ae] flex flex-row'
          : 'relative flex flex-row rounded-[24px] overflow-hidden border border-white/12 shadow-2xl h-[74vh] sm:h-[78vh] min-h-[520px] animate-fade-up'
      }
    >
      {/* Hidden file input for Import Pins JSON */}
      <input
        ref={pinImportRef}
        type="file"
        accept="application/json"
        onChange={handleImportPinsFile}
        className="hidden"
      />

      {/* Left-Docked 280px Sidebar */}
      <MapSidebar
        open={sidebarOpen}
        onToggleOpen={() => setSidebarOpen((v) => !v)}
        mode={sidebarMode}
        onModeChange={(m) => setSidebarMode(m)}
        routeRemainingCount={remainingRouteCount}
        allPins={allPins}
        state={state}
        activeCategories={activeCategories}
        routeCategories={routeCategories}
        search={search}
        onSearchChange={setSearch}
        hideCompleted={hideCompleted}
        onToggleHideCompleted={() => setHideCompleted((v) => !v)}
        addMode={addMode}
        onToggleAddMode={() => {
          setAddMode((v) => !v);
          setMoveMode(false);
          setMeasureMode(false);
        }}
        moveMode={moveMode}
        onToggleMoveMode={() => {
          setMoveMode((v) => !v);
          setAddMode(false);
          setMeasureMode(false);
        }}
        measureMode={measureMode}
        onToggleMeasureMode={() => {
          setMeasureMode((v) => !v);
          setAddMode(false);
          setMoveMode(false);
          if (measureMode) setMeasurePts([]);
        }}
        canResetMap={canResetMap}
        onResetMap={handleResetMap}
        onToggleCategory={toggleCategory}
        onToggleGroup={toggleGroup}
        onShowAll={() => setActiveCategories(ALL_CATEGORIES)}
        onHideAll={() => setActiveCategories([])}
        onShowOnly={(cat) => setActiveCategories([cat])}
        onAddCategoryToRoute={handleAddCategoryToRoute}
        onCopyCategoryLink={(cat) =>
          copyShareLink({ category: cat }, `Isolated ${PIN_CATEGORY_META[cat].label}`)
        }
        onSelectSearchResult={(pin) => {
          setActiveCategories((prev) =>
            prev.includes(pin.category) ? prev : [...prev, pin.category]
          );
          setSelectedPinId(pin.id);
          mapRef.current?.flyTo(toLatLng(pin.x, pin.y), 4, { duration: 0.55 });
          if (window.innerWidth < 1024) setSidebarOpen(false);
        }}
        onStartPlaceCustomInCategory={(cat) => {
          setNewCategory(cat);
          setAddMode(true);
          onNotify('Tap anywhere on the map', `Places a new ${PIN_CATEGORY_META[cat].short} pin.`, 'info');
          if (window.innerWidth < 1024) setSidebarOpen(false);
        }}
        onClearAllCustomPins={onClearAllCustomPins}
        customPinCount={state.customPins.length}
        spoilerFree={state.settings.spoilerFree}
        isPinCompleted={isPinCompleted}
      />

      {/* Full-Height Map Canvas Wrapper */}
      <div className="relative flex-1 h-full min-w-0">
        <div
          ref={containerRef}
          className="w-full h-full z-0"
          style={{
            height: '100%',
            width: '100%',
            background: prefs.baseStyle === 'night' ? '#0e172a' : '#2f90ae',
            cursor: addMode || measureMode ? 'crosshair' : undefined,
          }}
        />

        {/* Mobile / Collapsed Sidebar Trigger (Top-Left) */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden absolute top-3 left-3 z-[460] flex items-center gap-1.5 liquid-glass-pill rounded-xl px-3 py-2 text-xs font-semibold text-white"
          >
            <Layers className="h-3.5 w-3.5 text-[var(--hero-accent)]" />
            Layers
          </button>
        )}

        {/* Phase 5: County Filter & Quick Preset Chip Rail (§8.6 / §8.7) */}
        <div
          className="absolute bottom-[68px] inset-x-2.5 z-[455] flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 pointer-events-auto"
          aria-label="Map quick filters and county picker"
        >
          <button
            onClick={() => {
              setActiveCategories(ALL_CATEGORIES);
              setActiveCounty('all');
            }}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold border backdrop-blur-xl transition ${
              activeCounty === 'all' && activeCategories.length === ALL_CATEGORIES.length
                ? 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] border-transparent'
                : 'bg-[#12151f]/88 text-slate-100 border-white/15 hover:bg-white/15'
            }`}
          >
            All ({allPins.length})
          </button>
          <button
            onClick={() => setActiveCategories(['yoga'])}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold border backdrop-blur-xl transition ${
              activeCategories.length === 1 && activeCategories[0] === 'yoga'
                ? 'bg-emerald-500 text-white border-transparent'
                : 'bg-[#12151f]/88 text-emerald-200 border-emerald-400/35 hover:bg-emerald-500/20'
            }`}
          >
            🧘 Yoga ({yogaCount})
          </button>
          <button
            onClick={() => setActiveCategories(['waink', 'flamingo', 'card', 'underwater', 'collectible', 'stunt'])}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold border backdrop-blur-xl transition ${
              activeCategories.length === 6 && activeCategories.includes('waink')
                ? 'bg-sky-500 text-white border-transparent'
                : 'bg-[#12151f]/88 text-sky-200 border-sky-400/35 hover:bg-sky-500/20'
            }`}
          >
            Collectibles
          </button>
          <div className="h-4 w-px bg-white/20 shrink-0 mx-0.5" />
          {LEONIDA_COUNTIES.map((c) => {
            const selected = activeCounty === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setActiveCounty(selected ? 'all' : c.id)}
                className={`shrink-0 rounded-full px-2.5 py-1.5 text-[11px] font-semibold border backdrop-blur-xl transition ${
                  selected
                    ? 'text-white border-white/60 shadow-lg'
                    : 'bg-[#12151f]/85 text-slate-200 border-white/12 hover:bg-white/12'
                }`}
                style={selected ? { backgroundColor: c.color } : undefined}
              >
                {c.name.replace(' / Lummox', '')} ({countyCounts[c.id] ?? 0})
              </button>
            );
          })}
        </div>

        {/* Top-Right Quick Zoom Chips + North Compass */}
        <div className="absolute top-3 right-3 z-[450] flex flex-col items-end gap-2">
          <div className="hidden sm:flex flex-wrap items-center justify-end gap-1 rounded-2xl bg-[#12151f]/90 backdrop-blur-xl border border-white/12 p-1 shadow-xl">
            {MAP_REGION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => jumpToRegion(preset.id)}
                className={`rounded-xl px-2.5 py-1 text-[11px] font-semibold transition ${
                  activeRegion === preset.id
                    ? 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] font-display font-bold uppercase tracking-wider'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Minimalist North Indicator matching reference */}
          <div
            className="pointer-events-none select-none flex flex-col items-center text-white/85 drop-shadow mr-1.5"
            aria-hidden="true"
          >
            <span className="text-[10px] font-black leading-none tracking-wider">N</span>
            <span className="text-sm font-bold leading-none">↑</span>
          </div>
        </div>

        {/* Active Mode Banner (Add Pin / Move Pins / Measure) */}
        {(addMode || moveMode || measureMode) && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[460] flex items-center gap-2 rounded-full bg-[#12151f]/95 backdrop-blur-xl border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xl">
            <span>
              {addMode
                ? 'Tap anywhere on the map to place a pin'
                : moveMode
                  ? 'Drag any pin to fine-tune its coordinates'
                  : measurePts.length > 0
                    ? `~${measureDistanceMiles.toFixed(2)} mi (${(measureDistanceMiles * 1.60934).toFixed(2)} km)`
                    : 'Tap points on map to measure distance'}
            </span>
            <button
              onClick={() => {
                setAddMode(false);
                setMoveMode(false);
                setMeasureMode(false);
                setMeasurePts([]);
              }}
              className="text-[var(--hero-secondary)] hover:underline text-[11px]"
            >
              Done
            </button>
          </div>
        )}

        {/* Bottom-Center Floating Dark Pill Dock (+ | - | Recenter | Layers | ...) matching reference UI */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[460] flex items-center rounded-2xl bg-[#12151f]/95 backdrop-blur-xl border border-white/15 p-1 shadow-2xl text-slate-100">
          <button
            onClick={() => mapRef.current?.zoomIn()}
            disabled={zoomLevel >= 5}
            className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-white/10 disabled:opacity-35 transition"
            title="Zoom in"
            aria-label="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={() => mapRef.current?.zoomOut()}
            disabled={zoomLevel <= 0}
            className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-white/10 disabled:opacity-35 transition"
            title="Zoom out"
            aria-label="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </button>

          <div className="mx-1 h-5 w-px bg-white/12" />

          <button
            onClick={recenterMap}
            className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-white/10 transition"
            title="Show all Leonida"
            aria-label="Show all Leonida"
          >
            <Scan className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setLayersPopoverOpen((v) => !v);
              setMorePopoverOpen(false);
            }}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
              layersPopoverOpen ? 'bg-white/15 text-[var(--hero-accent)]' : 'hover:bg-white/10 hover:text-[var(--hero-secondary)]'
            }`}
            title="Map style & appearance"
            aria-label="Map style & appearance"
          >
            <Layers className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setMorePopoverOpen((v) => !v);
              setLayersPopoverOpen(false);
            }}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
              morePopoverOpen ? 'bg-white/15 text-[var(--hero-accent)]' : 'hover:bg-white/10 hover:text-[var(--hero-secondary)]'
            }`}
            title="More map options"
            aria-label="More map options"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>

        {/* Map Appearance Popover (above bottom-center dock) */}
        {layersPopoverOpen && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-[530] w-72 rounded-2xl bg-[#12151f]/95 backdrop-blur-xl border border-white/15 p-3.5 shadow-2xl space-y-3 text-xs text-slate-100 animate-fade-up">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Map Appearance
              </span>
              <button
                onClick={() => setLayersPopoverOpen(false)}
                className="text-slate-400 hover:text-white"
                aria-label="Close appearance"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['day', 'tactical', 'night'] as MapBaseStyle[]).map((style) => (
                <button
                  key={style}
                  onClick={() => updatePrefs({ baseStyle: style })}
                  className={`rounded-xl py-1.5 text-[11px] font-semibold capitalize transition ${
                    prefs.baseStyle === style
                      ? 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] font-display font-bold uppercase tracking-wider'
                      : 'bg-white/8 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>

            <label className="flex items-center justify-between text-[11px] cursor-pointer">
              <span>District Labels &amp; Grid (A1–H6)</span>
              <input
                type="checkbox"
                checked={prefs.showGrid}
                onChange={(e) => updatePrefs({ showGrid: e.target.checked })}
                className="accent-[var(--hero-accent)]"
              />
            </label>

            <label className="flex items-center justify-between text-[11px] cursor-pointer">
              <span>Separate overlapping pins</span>
              <input
                type="checkbox"
                checked={prefs.separateOverlaps}
                onChange={(e) => updatePrefs({ separateOverlaps: e.target.checked })}
                className="accent-[var(--hero-accent)]"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span>Marker size</span>
                <span className="tabular-nums font-mono font-bold text-[var(--hero-accent)]">
                  {Math.round(prefs.markerScale * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.7}
                max={2.0}
                step={0.1}
                value={prefs.markerScale}
                onChange={(e) => updatePrefs({ markerScale: Number(e.target.value) })}
                className="w-full accent-[var(--hero-accent)]"
              />
            </label>
          </div>
        )}

        {/* More Map Options Popover (above bottom-center dock) */}
        {morePopoverOpen && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 z-[530] w-60 rounded-2xl bg-[#12151f]/95 backdrop-blur-xl border border-white/15 p-1.5 shadow-2xl space-y-0.5 text-xs text-slate-100 animate-fade-up">
            <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Map Options
            </div>
            <button
              onClick={() => {
                setFullscreen((v) => !v);
                setMorePopoverOpen(false);
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-white/10 transition"
            >
              {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              {fullscreen ? 'Exit full-screen' : 'Enter full-screen'}
            </button>
            <button
              onClick={() => {
                setAddMode(true);
                setMorePopoverOpen(false);
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-white/10 transition"
            >
              <Plus className="h-3.5 w-3.5 text-teal-400" /> Add custom pin
            </button>
            <button
              onClick={() => {
                setMoveMode((v) => !v);
                setMorePopoverOpen(false);
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-white/10 transition"
            >
              <Move className="h-3.5 w-3.5 text-amber-400" /> {moveMode ? 'Stop moving pins' : 'Move pins mode'}
            </button>
            <button
              onClick={() => {
                setMeasureMode((v) => !v);
                setMorePopoverOpen(false);
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-white/10 transition"
            >
              <Ruler className="h-3.5 w-3.5 text-rose-400" /> Measure distance
            </button>
            <div className="my-1 border-t border-white/10" />
            <button
              onClick={() => {
                handleExportPins();
                setMorePopoverOpen(false);
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-white/10 transition"
            >
              <Download className="h-3.5 w-3.5 text-sky-400" /> Export pins JSON
            </button>
            <button
              onClick={() => {
                pinImportRef.current?.click();
                setMorePopoverOpen(false);
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 hover:bg-white/10 transition"
            >
              <Upload className="h-3.5 w-3.5 text-sky-400" /> Import pins JSON
            </button>
            {Object.keys(state.pinOverrides).length > 0 && (
              <button
                onClick={() => {
                  onResetPinPositions();
                  setMorePopoverOpen(false);
                }}
                className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-amber-300 hover:bg-white/10 transition"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset moved pins ({Object.keys(state.pinOverrides).length})
              </button>
            )}
            {canResetMap && (
              <button
                onClick={() => {
                  handleResetMap();
                  setMorePopoverOpen(false);
                }}
                className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sky-300 hover:bg-white/10 transition"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset filters &amp; route
              </button>
            )}
          </div>
        )}

        {/* Auto-Route Builder Panel (opens when sidebarMode === 'routes') */}
        <MapRoutePanel
          open={sidebarMode === 'routes'}
          onClose={() => setSidebarMode('explore')}
          routeCategories={routeCategories}
          routeOrderedPins={routeOrderedPins}
          routeCompletedIds={routeCompletedIds}
          routeTotalMiles={routeTotalMiles}
          strategy={routeStrategy}
          startMode={routeStartMode}
          customStartPoint={routeCustomStart}
          maxStops={routeMaxStops}
          autoOpenNext={routeAutoOpenNext}
          onStrategyChange={(s) => {
            setRoutePresetIds(null);
            setRouteStrategy(s);
          }}
          onStartModeChange={(m) => {
            setRoutePresetIds(null);
            setRouteStartMode(m);
          }}
          onMaxStopsChange={(n) => {
            setRoutePresetIds(null);
            setRouteMaxStops(n);
          }}
          onAutoOpenNextChange={setRouteAutoOpenNext}
          onToggleRouteCategory={(cat) => {
            setRoutePresetIds(null);
            setRouteCategories((prev) =>
              prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
            );
          }}
          onLoadPreset={handleLoadRoutePreset}
          onFinishStop={handleFinishRouteStop}
          onFocusStop={(pin) => {
            setSelectedPinId(pin.id);
            mapRef.current?.flyTo(toLatLng(pin.x, pin.y), Math.max(zoomLevel, 3), {
              duration: 0.55,
            });
          }}
          onClearRoute={() => {
            setRoutePresetIds(null);
            setRouteCategories([]);
            setRouteCompletedIds([]);
          }}
        />

        {/* Right-Side Floating Pin Detail Drawer (matches reference detail card) */}
        {selectedPin && (
          <div className="absolute top-16 right-3 z-[520] w-[calc(100%-1.5rem)] sm:w-84 max-h-[calc(100%-6.5rem)] overflow-y-auto rounded-2xl bg-[#12151f]/95 backdrop-blur-xl border border-white/15 p-4 space-y-3 text-slate-100 shadow-2xl animate-fade-up">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      background: `${PIN_CATEGORY_META[selectedPin.category].color}25`,
                      color: PIN_CATEGORY_META[selectedPin.category].color,
                    }}
                  >
                    {PIN_CATEGORY_META[selectedPin.category].glyph}{' '}
                    {PIN_CATEGORY_META[selectedPin.category].short}
                  </span>
                  {selectedPin.isApprox && (
                    <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                      Approx.
                    </span>
                  )}
                  {routeOrderIndex.has(selectedPin.id) && (
                    <span className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-bold text-zinc-100">
                      Stop #{routeOrderIndex.get(selectedPin.id)}
                    </span>
                  )}
                </div>
                <h3 className="mt-1.5 text-sm font-extrabold uppercase tracking-tight leading-snug">
                  {selectedMasked ? 'Hidden Pin (Spoiler-Free)' : selectedPin.title}
                </h3>
                {selectedPin.region && (
                  <div className="text-[11px] text-slate-400">{selectedPin.region}</div>
                )}
              </div>
              <button
                onClick={() => setSelectedPinId(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close pin details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Copyable Map Reference Coordinate Box */}
            {selectedWorld && (
              <div className="rounded-xl bg-[#181b26] border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Map Reference
                  </div>
                  <div className="font-mono text-[11px] font-semibold text-slate-200 tabular-nums">
                    {selectedWorld.grid} · X {selectedWorld.wx} · Y {selectedWorld.wy}
                  </div>
                </div>
                <button
                  onClick={() => {
                    const txt = `${selectedWorld.grid} X ${selectedWorld.wx} Y ${selectedWorld.wy}`;
                    navigator.clipboard?.writeText(txt).catch(() => undefined);
                    onNotify('Coordinates copied', txt, 'info');
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
                  title="Copy coordinates"
                  aria-label="Copy coordinates"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {selectedMasked ? (
              <button
                onClick={() => setRevealedSpoilerPinIds((prev) => [...prev, selectedPin.id])}
                className="w-full rounded-xl bg-amber-500/15 border border-amber-500/30 py-2 text-xs font-semibold text-amber-300"
              >
                Tap to reveal hidden pin details
              </button>
            ) : (
              selectedPin.notes && (
                <p className="text-xs text-slate-300 leading-relaxed">{selectedPin.notes}</p>
              )
            )}

            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                onClick={() => handleTogglePinDone(selectedPin)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  isPinCompleted(selectedPin, state)
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] font-display font-bold uppercase tracking-wider shadow-md'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                {isPinCompleted(selectedPin, state) ? 'Completed' : 'Mark Complete'}
              </button>
              <button
                onClick={() => {
                  mapRef.current?.flyTo(toLatLng(selectedPin.x, selectedPin.y), 5, { duration: 0.5 });
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-white/8 hover:bg-white/15 px-2.5 py-2 text-[11px] font-semibold"
                title="Zoom to street level"
              >
                <MapPin className="h-3 w-3 text-sky-400" /> Locate
              </button>
              <button
                onClick={() => handleAddCategoryToRoute(selectedPin.category)}
                className="inline-flex items-center gap-1 rounded-xl bg-white/8 hover:bg-white/15 px-2.5 py-2 text-[11px] font-semibold"
              >
                <Route className="h-3 w-3 text-amber-400" /> Route
              </button>
              <button
                onClick={() =>
                  copyShareLink(
                    { pin: selectedPin.id },
                    selectedMasked ? 'Hidden pin link' : selectedPin.title
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl bg-white/8 hover:bg-white/15 px-2.5 py-2 text-[11px] font-semibold"
              >
                <Copy className="h-3 w-3" /> Share
              </button>
              {selectedPin.checklistId && (
                <button
                  onClick={() => {
                    setFullscreen(false);
                    onJumpToChecklist(selectedPin.checklistId!);
                  }}
                  className="rounded-xl bg-white/8 hover:bg-white/15 px-2.5 py-2 text-[11px] font-semibold"
                >
                  Checklist
                </button>
              )}
              {selectedPin.trophyId && (
                <button
                  onClick={() => {
                    setFullscreen(false);
                    onJumpToTrophy(selectedPin.trophyId!);
                  }}
                  className="rounded-xl bg-white/8 hover:bg-white/15 px-2.5 py-2 text-[11px] font-semibold"
                >
                  Trophy
                </button>
              )}
              {selectedPin.isCustom && (
                <button
                  onClick={() => {
                    onDeleteCustomPin(selectedPin.id);
                    setSelectedPinId(null);
                  }}
                  className="rounded-xl bg-rose-500/15 border border-rose-500/30 px-2.5 py-2 text-xs font-medium text-rose-400"
                  aria-label="Delete custom pin"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Flush Bottom-Right CC BY 4.0 Attribution Bar */}
        <div className="hidden sm:flex absolute bottom-0 right-0 z-[440] items-center gap-1 rounded-tl-xl bg-[#0d0f17]/90 border-t border-l border-white/10 px-2.5 py-1 text-[10px] text-slate-300">
          <span>GTA VI Map Tiles ·</span>
          <a
            href="https://map.gtadb.org"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-sky-300 hover:underline"
          >
            gtadb.org &amp; contributors
          </a>
          <span>·</span>
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-300 hover:underline"
          >
            CC BY 4.0
          </a>
        </div>

        {/* Right-Click Map Context Menu */}
        {mapCtxMenu && (
          <div
            className="fixed z-[900] w-48 rounded-2xl bg-[#141722]/95 backdrop-blur-xl border border-white/15 p-1.5 shadow-2xl space-y-0.5 text-slate-100"
            style={{ left: mapCtxMenu.screenX, top: mapCtxMenu.screenY }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-2.5 py-1 text-[10px] font-semibold text-slate-400 tabular-nums">
              Map ({mapCtxMenu.mapX}, {mapCtxMenu.mapY})
            </div>
            <button
              onClick={() => {
                setPendingCoords({ x: mapCtxMenu.mapX, y: mapCtxMenu.mapY });
                setMapCtxMenu(null);
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/10 transition"
            >
              <Plus className="h-3.5 w-3.5 text-teal-400" /> Add marker here
            </button>
            <button
              onClick={() => {
                setRoutePresetIds(null);
                setRouteCustomStart({ x: mapCtxMenu.mapX, y: mapCtxMenu.mapY });
                setRouteStartMode('custom');
                if (routeCategories.length === 0) setRouteCategories(['vault']);
                setSidebarMode('routes');
                setMapCtxMenu(null);
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/10 transition"
            >
              <Route className="h-3.5 w-3.5 text-amber-400" /> Start route from here
            </button>
            <button
              onClick={() => {
                recenterMap();
                setMapCtxMenu(null);
              }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/10 transition"
            >
              <Scan className="h-3.5 w-3.5 text-sky-400" /> Show all Leonida
            </button>
          </div>
        )}

        {/* Rich Custom Pin Form Modal */}
        {pendingCoords && (
          <div className="absolute inset-0 z-[600] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
            <form
              onSubmit={submitNewPin}
              className="w-full max-w-sm rounded-3xl bg-[#12151f]/95 backdrop-blur-xl p-5 space-y-3 border border-white/15 text-slate-100 animate-fade-up max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">
                  Place Marker ({pendingCoords.x}, {pendingCoords.y})
                </h3>
                <button
                  type="button"
                  onClick={() => setPendingCoords(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 p-2.5">
                <div
                  className="flex h-9 w-9 items-center justify-center border-2 border-white/90 shadow-lg text-sm font-bold"
                  style={{
                    background: newColor,
                    borderRadius:
                      newShape === 'circle' ? '9999px' : newShape === 'square' ? '9px' : '5px',
                    transform:
                      newShape === 'diamond'
                        ? `rotate(45deg) scale(${0.8 + newScale * 0.2})`
                        : `scale(${0.8 + newScale * 0.2})`,
                  }}
                >
                  <span style={{ transform: newShape === 'diamond' ? 'rotate(-45deg)' : 'none' }}>
                    {newIcon}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold">{newTitle.trim() || 'Pin Preview'}</div>
                  <div className="text-[10px] text-slate-400">
                    {PIN_CATEGORY_META[newCategory].label}
                  </div>
                </div>
              </div>

              <input
                autoFocus
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Title (e.g., Flamingo #14 — Rooftop)"
                className="w-full rounded-2xl bg-[#181b26] border border-white/10 px-3 py-2 text-xs outline-none placeholder:text-slate-500"
              />

              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as MapPinCategory)}
                className="w-full rounded-2xl bg-[#181b26] border border-white/10 px-3 py-2 text-xs outline-none"
              >
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {PIN_CATEGORY_META[cat].glyph} {PIN_CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>

              <textarea
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                rows={2}
                placeholder="Optional description or clue…"
                className="w-full rounded-2xl bg-[#181b26] border border-white/10 px-3 py-2 text-xs outline-none placeholder:text-slate-500 resize-none"
              />

              <div>
                <div className="text-[10px] font-semibold text-slate-400 mb-1">Icon</div>
                <div className="grid grid-cols-8 gap-1">
                  {CUSTOM_PIN_ICONS.map((ic) => (
                    <button
                      type="button"
                      key={ic}
                      onClick={() => setNewIcon(ic)}
                      className={`rounded-lg py-1 text-sm transition ${
                        newIcon === ic ? 'bg-white/25 ring-1 ring-zinc-300' : 'bg-white/5 hover:bg-white/15'
                      }`}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[10px] font-semibold text-slate-400 mb-1">Color</div>
                <div className="flex flex-wrap gap-1.5">
                  {CUSTOM_PIN_COLORS.map((col) => (
                    <button
                      type="button"
                      key={col}
                      onClick={() => setNewColor(col)}
                      className={`h-6 w-6 rounded-full transition ${
                        newColor === col ? 'ring-2 ring-white scale-110' : 'opacity-80 hover:opacity-100'
                      }`}
                      style={{ background: col }}
                      aria-label={`Color ${col}`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-[10px] font-semibold text-slate-400 mb-1">Shape</div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['circle', 'square', 'diamond'] as MapPinShape[]).map((sh) => (
                      <button
                        type="button"
                        key={sh}
                        onClick={() => setNewShape(sh)}
                        className={`rounded-lg py-1 text-[10px] font-semibold capitalize ${
                          newShape === sh ? 'bg-zinc-100 text-zinc-950' : 'bg-white/5 text-slate-300'
                        }`}
                      >
                        {sh}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="block">
                  <div className="flex justify-between text-[10px] font-semibold text-slate-400 mb-1">
                    <span>Scale</span>
                    <span className="tabular-nums">{Math.round(newScale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.7}
                    max={1.6}
                    step={0.1}
                    value={newScale}
                    onChange={(e) => setNewScale(Number(e.target.value))}
                    className="w-full accent-[var(--hero-accent)]"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingCoords(null)}
                  className="rounded-full bg-white/8 px-3.5 py-1.5 text-xs font-medium hover:bg-white/15"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-zinc-100 px-4 py-1.5 text-xs font-semibold text-zinc-950"
                >
                  Save marker
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
