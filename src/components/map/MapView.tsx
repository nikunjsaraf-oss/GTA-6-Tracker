import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Crosshair,
  Download,
  Eye,
  EyeOff,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  Move,
  Plus,
  RotateCcw,
  Route,
  Ruler,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  buildAutoRoute,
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
  VAULT_ROUTE_PIN_IDS,
} from '../../data/mapPins';
import type { MapPin as MapPinType, MapPinCategory, MapPinShape, TrackerState } from '../../types';
import { GlassBadge } from '../common/GlassBadge';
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

// Tight island bounds inside gtadb.org z=0 (768×1024) so initial view frames Leonida cleanly
const ISLAND_FIT_BOUNDS: L.LatLngBoundsExpression = [
  [250, 195],
  [825, 595],
];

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
  // tactical
  if (zoomLevel >= 4.0) return 'brightness(0.84) contrast(1.08) saturate(0.92)';
  if (zoomLevel >= 2.5) return 'brightness(0.92) contrast(1.06) saturate(0.96)';
  return 'contrast(1.03) saturate(1.03)';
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
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const measureLayerRef = useRef<L.LayerGroup | null>(null);
  const vectorLayerRef = useRef<L.SVGOverlay | null>(null);
  const mapImageOverlayRef = useRef<L.ImageOverlay | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const pinImportRef = useRef<HTMLInputElement>(null);

  const [prefs, setPrefs] = useState<MapPreferences>(() => loadMapPrefs());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [layersPopoverOpen, setLayersPopoverOpen] = useState(false);
  const [routePanelOpen, setRoutePanelOpen] = useState(false);

  const [activeCategories, setActiveCategories] = useState<MapPinCategory[]>(ALL_CATEGORIES);
  const [hideCompleted, setHideCompleted] = useState(false);
  const [search, setSearch] = useState('');
  const [addMode, setAddMode] = useState(false);
  const [moveMode, setMoveMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeRegion, setActiveRegion] = useState('all');
  const [zoomLevel, setZoomLevel] = useState(-1);
  const [measurePts, setMeasurePts] = useState<{ x: number; y: number }[]>([]);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [revealedSpoilerPinIds, setRevealedSpoilerPinIds] = useState<string[]>([]);
  const [pendingCoords, setPendingCoords] = useState<{ x: number; y: number } | null>(null);

  // Right-click map context menu
  const [mapCtxMenu, setMapCtxMenu] = useState<{
    screenX: number;
    screenY: number;
    mapX: number;
    mapY: number;
  } | null>(null);

  // Dynamic Route Builder state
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
      if (hideCompleted && isPinCompleted(pin, state)) return false;
      if (q && !`${pin.title} ${pin.region ?? ''} ${pin.notes ?? ''}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allPins, activeCategories, hideCompleted, search, state]);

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

  // Close map context menu on outside click / escape
  useEffect(() => {
    if (!mapCtxMenu) return;
    const close = () => setMapCtxMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [mapCtxMenu]);

  // Initialize Leaflet map once with dedicated baseMapPane (150) + pyramid tileLayer (200)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const bounds: L.LatLngBoundsExpression = [
      [0, 0],
      [MAP_HEIGHT, MAP_WIDTH],
    ];
    const map = L.map(containerRef.current, {
      crs: L.CRS.Simple,
      minZoom: -1,
      maxZoom: 5,
      zoomSnap: 1,
      zoomDelta: 1,
      attributionControl: false,
      maxBounds: [
        [-64, -64],
        [MAP_HEIGHT + 64, MAP_WIDTH + 64],
      ],
      maxBoundsViscosity: 0.75,
    });

    const baseMapPane = map.createPane('baseMapPane');
    baseMapPane.style.zIndex = '150';
    baseMapPane.style.pointerEvents = 'none';

    const imgOverlay = L.imageOverlay(`${import.meta.env.BASE_URL}map/leonida-map.jpg`, bounds, {
      pane: 'baseMapPane',
      className: 'gta6-raster-base',
    }).addTo(map);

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
      keepBuffer: 6,
      updateWhenZooming: true,
      updateWhenIdle: false,
      zIndex: 200,
      className: 'gta6-raster-base',
    }).addTo(map);

    // Retry once if a tile request transiently aborts during rapid +/- zooming
    tileLayer.on('tileerror', (ev) => {
      const img = ev.tile as HTMLImageElement | undefined;
      if (!img || img.dataset.retried === '1' || !img.src || img.src.startsWith('data:')) return;
      img.dataset.retried = '1';
      window.setTimeout(() => {
        const base = img.src.split('?')[0];
        img.src = `${base}?r=1`;
      }, 150);
    });

    // Crisp infinite-sharp SVG district labels + subtle tactical grid (gtadb tiles are clean/label-free!)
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
    const routeLayer = L.layerGroup().addTo(map);
    const measureLayer = L.layerGroup().addTo(map);
    const markerLayer = L.layerGroup().addTo(map);
    map.fitBounds(ISLAND_FIT_BOUNDS);
    setZoomLevel(map.getZoom());

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom());
      const c = map.getCenter();
      setMapCenterCoords({ x: c.lng, y: MAP_HEIGHT - c.lat });
    });
    map.on('moveend', () => {
      const c = map.getCenter();
      setMapCenterCoords({ x: c.lng, y: MAP_HEIGHT - c.lat });
    });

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
    mapImageOverlayRef.current = imgOverlay;
    tileLayerRef.current = tileLayer;
    vectorLayerRef.current = vecOverlay;
    routeLayerRef.current = routeLayer;
    measureLayerRef.current = measureLayer;
    markerLayerRef.current = markerLayer;

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    if (containerRef.current) ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      mapImageOverlayRef.current = null;
      tileLayerRef.current = null;
      vectorLayerRef.current = null;
      routeLayerRef.current = null;
      measureLayerRef.current = null;
      markerLayerRef.current = null;
    };
  }, []);

  // Invalidate map size on fullscreen or sidebar toggle
  useEffect(() => {
    const map = mapRef.current;
    if (map) {
      window.setTimeout(() => map.invalidateSize(), 100);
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
      mapRef.current.flyTo(toLatLng(pin.x, pin.y), 3.0, { duration: 0.65 });
    }
    onClearFocusedPin?.();
  }, [focusedPinId, allPins, onClearFocusedPin]);

  // Handle deep-link category isolation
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

  // Draw dynamic active route polyline
  useEffect(() => {
    const layer = routeLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (routeOrderedPins.length < 2) return;

    const coords = routeOrderedPins.map((p) => toLatLng(p.x, p.y));
    L.polyline(coords, {
      color: '#0f172a',
      weight: 6,
      opacity: 0.55,
    }).addTo(layer);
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

  // Base Style (Day / Night / Tactical) + SVG Grid Overlay opacity
  useEffect(() => {
    const imgEl = mapImageOverlayRef.current?.getElement();
    const tileContainer = tileLayerRef.current?.getContainer();
    const vecOverlay = vectorLayerRef.current;
    if (!imgEl || !vecOverlay) return;

    const filter = getBaseFilter(prefs.baseStyle, zoomLevel);
    imgEl.style.filter = filter;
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

    // Fade out district titles at extreme street zoom (z >= 3.5) so huge letters don't cover roads
    const vecEl = vecOverlay.getElement();
    const labelGroup = vecEl?.querySelector('.gta6-district-labels') as SVGElement | null;
    if (labelGroup) {
      labelGroup.style.transition = 'opacity 0.25s ease';
      labelGroup.style.opacity = zoomLevel >= 3.5 ? '0' : '1';
    }
  }, [zoomLevel, prefs.baseStyle, prefs.showGrid]);

  // Render zoom-aware pins with anti-overlap offset, marker scaling, custom shapes/icons, and numbered route badges
  useEffect(() => {
    const layer = markerLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const offsets = computeOverlapOffsets(visiblePins, zoomLevel, prefs.separateOverlaps && !moveMode);
    const rawBase = zoomLevel >= 3 ? 22 : zoomLevel >= 1.5 ? 16 : 11;
    const baseSize = Math.round(rawBase * prefs.markerScale);

    for (const pin of visiblePins) {
      const done = isPinCompleted(pin, state);
      const routeNum = routeOrderIndex.get(pin.id);
      const routeDone = routeCompletedIds.includes(pin.id);
      const isNextStop = pin.id === nextRouteStopId;
      const meta = PIN_CATEGORY_META[pin.category];
      const baseColor = done ? '#10b981' : pin.color ?? meta.color;
      const color = isNextStop ? '#f59e0b' : routeNum ? (routeDone ? '#10b981' : '#4f46e5') : baseColor;
      const isSelected = selectedPinId === pin.id;
      const pinScale = pin.scale ?? 1;
      const size = Math.round((isSelected ? baseSize + 6 : routeNum ? baseSize + 4 : baseSize) * pinScale);
      const masked = isPinSpoilerMasked(pin);
      const displayTitle = masked ? 'Hidden Pin (Spoiler-Free)' : pin.title;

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
            : pin.icon ?? (size >= 22 ? meta.glyph : '');

      const icon = L.divIcon({
        className: 'gta6-map-pin-wrapper',
        html: `<div style="
          width:${size}px;
          height:${size}px;
          border-radius:${borderRadius};
          transform:${transform};
          background:${color};
          border:${isSelected || isNextStop ? 3 : 2}px solid ${isSelected || isNextStop ? '#ffffff' : 'rgba(15,23,42,0.88)'};
          box-shadow:0 3px 10px rgba(0,0,0,0.45)${isSelected ? ', 0 0 0 4px rgba(56,189,248,0.45)' : isNextStop ? ', 0 0 0 4px rgba(245,158,11,0.5)' : ''};
          display:flex;align-items:center;justify-content:center;
          color:${isNextStop ? '#0f172a' : '#fff'};
          font-size:${routeNum ? Math.max(9, Math.round(size * 0.44)) : Math.max(8, Math.round(size * 0.46))}px;
          font-weight:800;
          opacity:${done && !routeNum ? 0.65 : routeDone ? 0.6 : 1};
          cursor:${moveMode ? 'grab' : 'pointer'};
        "><span style="transform:${innerTransform};line-height:1;">${glyph}</span></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const [dx, dy] = offsets.get(pin.id) ?? [pin.x, pin.y];
      const marker = L.marker(toLatLng(moveMode ? pin.x : dx, moveMode ? pin.y : dy), {
        icon,
        draggable: moveMode,
        title: displayTitle,
        zIndexOffset: isSelected ? 1000 : isNextStop ? 900 : routeNum ? 500 : 0,
      });

      const isPermanentLabel = prefs.baseStyle !== 'day' && zoomLevel >= 3.5 && !moveMode;
      marker.bindTooltip(displayTitle, {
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
    map.flyTo(toLatLng(preset.center[0], preset.center[1]), preset.zoom ?? 0.25, {
      duration: 0.6,
    });
  };

  const toggleCategory = (cat: MapPinCategory) => {
    setActiveCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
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
          mapRef.current.flyTo(toLatLng(upcoming.x, upcoming.y), Math.max(zoomLevel, 3.0), {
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
    setRoutePanelOpen(true);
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
      mapRef.current.flyTo(toLatLng(first.x, first.y), 3.0, { duration: 0.6 });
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
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || (!Array.isArray(parsed.customPins) && typeof parsed.pinOverrides !== 'object')) {
        onNotify('Invalid pin file', 'Expected customPins and/or pinOverrides JSON.', 'warning');
        return;
      }
      onImportPins(
        Array.isArray(parsed.customPins) ? parsed.customPins : [],
        parsed.pinOverrides && typeof parsed.pinOverrides === 'object' ? parsed.pinOverrides : {}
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

  const completedCount = allPins.filter((p) => isPinCompleted(p, state)).length;
  const remainingRouteCount = routeOrderedPins.filter((p) => !routeCompletedIds.includes(p.id)).length;
  const selectedMasked = selectedPin ? isPinSpoilerMasked(selectedPin) : false;

  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-[70] bg-[#007ea8] flex flex-col lg:flex-row'
          : 'space-y-3 animate-fade-up'
      }
    >
      {/* Compact Header Toolbar */}
      {!fullscreen && (
        <div className="glass-panel rounded-[26px] p-3.5 sm:p-4 space-y-2.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-300">
                <MapPin className="h-3.5 w-3.5" />
                GTA VI Map · gtadb.org (CC BY 4.0)
              </div>
              <h2 className="text-lg font-bold tracking-tight leading-tight">
                Leonida Map &amp; Route Tracker
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {completedCount}/{allPins.length} pins completed · Right-click map for quick marker &amp; routing
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setSidebarOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  sidebarOpen ? 'bg-sky-600 text-white' : 'glass-pill hover:scale-105'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Layers
              </button>
              <button
                onClick={() => {
                  setAddMode((v) => !v);
                  setMeasureMode(false);
                  setMoveMode(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  addMode ? 'bg-teal-600 text-white' : 'glass-pill hover:scale-105'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                {addMode ? 'Tap Map' : 'Add Pin'}
              </button>
              <button
                onClick={() => {
                  setMoveMode((v) => !v);
                  setAddMode(false);
                  setMeasureMode(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  moveMode ? 'bg-amber-600 text-white' : 'glass-pill hover:scale-105'
                }`}
              >
                <Move className="h-3.5 w-3.5" />
                {moveMode ? 'Dragging' : 'Move'}
              </button>
              <button
                onClick={() => {
                  setMeasureMode((v) => !v);
                  setAddMode(false);
                  setMoveMode(false);
                  if (measureMode) setMeasurePts([]);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  measureMode ? 'bg-rose-600 text-white' : 'glass-pill hover:scale-105'
                }`}
              >
                <Ruler className="h-3.5 w-3.5" />
                Measure
              </button>
              <button
                onClick={() => setRoutePanelOpen((v) => !v)}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  routePanelOpen || routeOrderedPins.length > 0
                    ? 'bg-amber-500 text-slate-950'
                    : 'glass-pill hover:scale-105'
                }`}
              >
                <Route className="h-3.5 w-3.5" />
                Routes
                {remainingRouteCount > 0 && (
                  <span className="rounded-full bg-slate-950/80 px-1.5 text-[10px] text-amber-300 tabular-nums">
                    {remainingRouteCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => setHideCompleted((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold transition ${
                  hideCompleted ? 'bg-emerald-600 text-white' : 'glass-pill'
                }`}
                title="Hide completed pins"
              >
                {hideCompleted ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{hideCompleted ? 'Hidden Done' : 'Done Shown'}</span>
              </button>
              <button
                onClick={handleExportPins}
                className="glass-pill rounded-full p-1.5"
                title="Export pins JSON"
                aria-label="Export pins JSON"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => pinImportRef.current?.click()}
                className="glass-pill rounded-full p-1.5"
                title="Import pins JSON"
                aria-label="Import pins JSON"
              >
                <Upload className="h-3.5 w-3.5" />
              </button>
              <input
                ref={pinImportRef}
                type="file"
                accept="application/json"
                onChange={handleImportPinsFile}
                className="hidden"
              />
            </div>
          </div>

          {/* Region quick-zoom chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Zoom:
            </span>
            {MAP_REGION_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => jumpToRegion(preset.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  activeRegion === preset.id
                    ? 'bg-sky-500 text-white'
                    : 'glass-pill hover:bg-white/15'
                }`}
              >
                {preset.label}
              </button>
            ))}
            {(activeCategories.length !== ALL_CATEGORIES.length ||
              hideCompleted ||
              search.trim().length > 0 ||
              routeOrderedPins.length > 0 ||
              measurePts.length > 0) && (
              <button
                onClick={() => {
                  setActiveCategories(ALL_CATEGORIES);
                  setHideCompleted(false);
                  setSearch('');
                  setRoutePresetIds(null);
                  setRouteCategories([]);
                  setRouteCompletedIds([]);
                  setMeasurePts([]);
                  recenterMap();
                  onNotify('Map reset', 'All filters, route, and view restored.', 'info');
                }}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[10px] font-semibold text-sky-300 transition"
              >
                <RotateCcw className="h-3 w-3" /> Reset Map
              </button>
            )}
            {Object.keys(state.pinOverrides).length > 0 && (
              <button
                onClick={onResetPinPositions}
                className="ml-auto text-[10px] font-semibold text-amber-400 hover:underline"
              >
                Reset moved pins ({Object.keys(state.pinOverrides).length})
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Split Workspace: Collapsible Sidebar + Map Canvas */}
      <div
        className={
          fullscreen
            ? 'relative flex flex-col lg:flex-row flex-1 w-full h-full gap-2 p-2'
            : 'relative flex flex-col lg:flex-row gap-3 items-stretch lg:h-[74vh] min-h-[480px]'
        }
      >
        <MapSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          allPins={allPins}
          state={state}
          activeCategories={activeCategories}
          routeCategories={routeCategories}
          search={search}
          onSearchChange={setSearch}
          onToggleCategory={toggleCategory}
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
            mapRef.current?.flyTo(toLatLng(pin.x, pin.y), Math.max(zoomLevel, 3.0), {
              duration: 0.6,
            });
            if (window.innerWidth < 1024) setSidebarOpen(false);
          }}
          onStartPlaceCustomInCategory={(cat) => {
            setNewCategory(cat);
            setAddMode(true);
            onNotify(
              'Tap anywhere on the map',
              `Places a new ${PIN_CATEGORY_META[cat].short} marker.`,
              'info'
            );
            if (window.innerWidth < 1024) setSidebarOpen(false);
          }}
          onClearAllCustomPins={onClearAllCustomPins}
          customPinCount={state.customPins.length}
          spoilerFree={state.settings.spoilerFree}
          isPinCompleted={isPinCompleted}
        />

        {/* Map Canvas Container (Leaflet containerRef keeps STATIC className!) */}
        <div
          className={
            fullscreen
              ? 'relative flex-1 w-full h-full rounded-[22px] overflow-hidden'
              : 'relative flex-none lg:flex-1 w-full glass-panel rounded-[26px] overflow-hidden h-[64vh] lg:h-full min-h-[440px]'
          }
        >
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

          {/* Top-Left Controls: Full-Screen + Recenter (never occluded by mobile bottom nav!) */}
          <div className="absolute top-3 left-14 z-[450] flex items-center gap-1.5">
            <button
              onClick={() => setFullscreen((v) => !v)}
              className="glass-panel-strong flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold hover:scale-105 transition"
              title={fullscreen ? 'Exit Full-Screen (Esc)' : 'Full-Screen Map'}
            >
              {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{fullscreen ? 'Exit' : 'Full-Screen'}</span>
            </button>
            <button
              onClick={recenterMap}
              className="glass-panel-strong rounded-full p-2 hover:scale-105 transition"
              title="Recenter full map"
              aria-label="Recenter full map"
            >
              <Crosshair className="h-3.5 w-3.5" />
            </button>
            {fullscreen && (
              <button
                onClick={() => setSidebarOpen((v) => !v)}
                className="glass-panel-strong rounded-full p-2 hover:scale-105 transition"
                title="Toggle layers sidebar"
                aria-label="Toggle layers sidebar"
              >
                <Layers className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Top-Right Floating Map Controls: Map Styles & Customization + Routes */}
          <div className="absolute top-3 right-3 z-[460] flex items-center gap-1.5">
            <button
              onClick={() => {
                setLayersPopoverOpen((v) => !v);
                setRoutePanelOpen(false);
              }}
              className={`glass-panel-strong inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                layersPopoverOpen ? 'ring-2 ring-sky-400' : 'hover:scale-105'
              }`}
              title="Map style & marker settings"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-sky-400" />
              <span className="hidden sm:inline capitalize">{prefs.baseStyle}</span>
            </button>
            <button
              onClick={() => {
                setRoutePanelOpen((v) => !v);
                setLayersPopoverOpen(false);
              }}
              className={`glass-panel-strong inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                routePanelOpen ? 'ring-2 ring-amber-400' : 'hover:scale-105'
              }`}
              title="Open Auto-Route Builder"
            >
              <Route className="h-3.5 w-3.5 text-amber-400" />
              {remainingRouteCount > 0 && (
                <span className="h-2 w-2 rounded-full bg-amber-400" />
              )}
            </button>
          </div>

          {/* Floating Map Style & Marker Customization Popover */}
          {layersPopoverOpen && (
            <div className="absolute top-14 right-3 z-[530] w-72 glass-panel-strong rounded-2xl border border-white/20 p-3.5 shadow-2xl space-y-3 animate-fade-up text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  Map Style &amp; Markers
                </span>
                <button
                  onClick={() => setLayersPopoverOpen(false)}
                  className="text-slate-400 hover:text-white"
                  aria-label="Close style panel"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div>
                <div className="mb-1.5 text-[10px] font-semibold text-slate-400">Base Style</div>
                <div className="grid grid-cols-3 gap-1">
                  {(['day', 'tactical', 'night'] as MapBaseStyle[]).map((style) => (
                    <button
                      key={style}
                      onClick={() => updatePrefs({ baseStyle: style })}
                      className={`rounded-xl py-1.5 text-[11px] font-semibold capitalize transition ${
                        prefs.baseStyle === style
                          ? 'bg-sky-500 text-white'
                          : 'bg-white/8 text-slate-300 hover:bg-white/15'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between text-[11px] cursor-pointer">
                <span>District Labels &amp; Grid (A1–H6)</span>
                <input
                  type="checkbox"
                  checked={prefs.showGrid}
                  onChange={(e) => updatePrefs({ showGrid: e.target.checked })}
                  className="accent-sky-400"
                />
              </label>

              <label className="flex items-center justify-between text-[11px] cursor-pointer">
                <span>Separate overlapping pins</span>
                <input
                  type="checkbox"
                  checked={prefs.separateOverlaps}
                  onChange={(e) => updatePrefs({ separateOverlaps: e.target.checked })}
                  className="accent-sky-400"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span>Marker size</span>
                  <span className="tabular-nums font-semibold text-sky-300">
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
                  className="w-full accent-sky-400"
                />
              </label>
            </div>
          )}

          {/* Auto-Route Builder Panel */}
          <MapRoutePanel
            open={routePanelOpen}
            onClose={() => setRoutePanelOpen(false)}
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
              mapRef.current?.flyTo(toLatLng(pin.x, pin.y), Math.max(zoomLevel, 3.0), {
                duration: 0.55,
              });
            }}
            onClearRoute={() => {
              setRoutePresetIds(null);
              setRouteCategories([]);
              setRouteCompletedIds([]);
            }}
          />

          {/* Live Measure Pill */}
          {measureMode && measurePts.length > 0 && (
            <div className="absolute bottom-20 lg:bottom-3 left-3 z-[450] glass-panel-strong rounded-full px-3.5 py-2 flex items-center gap-2 text-xs font-semibold">
              <Ruler className="h-3.5 w-3.5 text-rose-500" />
              <span className="tabular-nums">
                ~{measureDistanceMiles.toFixed(2)} mi ({(measureDistanceMiles * 1.60934).toFixed(2)} km · {measurePts.length} pts)
              </span>
              <button
                onClick={() => setMeasurePts([])}
                className="text-[11px] text-rose-500 underline"
              >
                Clear
              </button>
            </div>
          )}

          {/* Required CC BY 4.0 Attribution Pill for gtadb.org tiles */}
          <div className="hidden sm:flex absolute bottom-2.5 right-2.5 z-[440] items-center gap-1 rounded-full bg-slate-950/65 backdrop-blur-md border border-white/10 px-2.5 py-1 text-[10px] text-slate-300">
            <span>Map tiles:</span>
            <a
              href="https://map.gtadb.org"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-sky-300 hover:underline"
            >
              gtadb.org &amp; contributors
            </a>
            <span>·</span>
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noreferrer"
              className="text-slate-300 hover:underline"
            >
              CC BY 4.0
            </a>
          </div>

          {/* Selected Pin Floating Card — sits bottom-left on desktop so it never collides with top-right Routes/Style drawers */}
          {selectedPin && (
            <div className="absolute bottom-20 lg:bottom-3 left-3 right-3 sm:right-auto sm:w-84 z-[500] glass-panel-strong rounded-2xl p-4 space-y-2.5 border border-white/20 animate-fade-up">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <GlassBadge tone={isPinCompleted(selectedPin, state) ? 'success' : 'info'}>
                      {PIN_CATEGORY_META[selectedPin.category].label}
                    </GlassBadge>
                    {selectedPin.isApprox && <GlassBadge tone="warning">Approx.</GlassBadge>}
                    {selectedPin.isCustom && <GlassBadge tone="vice">Custom</GlassBadge>}
                    {routeOrderIndex.has(selectedPin.id) && (
                      <GlassBadge tone="info">Stop #{routeOrderIndex.get(selectedPin.id)}</GlassBadge>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold leading-snug">
                    {selectedMasked ? 'Hidden Pin (Spoiler-Free)' : selectedPin.title}
                  </h3>
                  <div className="text-[10px] text-slate-400 tabular-nums">
                    {selectedPin.region ? `${selectedPin.region} · ` : ''}(
                    {Math.round(selectedPin.x)}, {Math.round(selectedPin.y)})
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPinId(null)}
                  className="rounded-full p-1 text-slate-400 hover:bg-slate-500/15"
                  aria-label="Close pin card"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {selectedMasked ? (
                <button
                  onClick={() => setRevealedSpoilerPinIds((prev) => [...prev, selectedPin.id])}
                  className="glass-pill w-full rounded-xl py-2 text-xs font-semibold text-amber-300"
                >
                  Tap to reveal hidden pin details
                </button>
              ) : (
                selectedPin.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {selectedPin.notes}
                  </p>
                )
              )}

              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  onClick={() => handleTogglePinDone(selectedPin)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    isPinCompleted(selectedPin, state)
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" />
                  {isPinCompleted(selectedPin, state) ? 'Completed' : 'Mark Complete'}
                </button>
                <button
                  onClick={() => handleAddCategoryToRoute(selectedPin.category)}
                  className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium"
                  title="Add this category to route"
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
                  className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium"
                  title="Copy direct link to this pin"
                >
                  <Copy className="h-3 w-3" /> Link
                </button>
                {selectedPin.checklistId && (
                  <button
                    onClick={() => {
                      setFullscreen(false);
                      onJumpToChecklist(selectedPin.checklistId!);
                    }}
                    className="glass-pill rounded-full px-2.5 py-1.5 text-[11px] font-medium"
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
                    className="glass-pill rounded-full px-2.5 py-1.5 text-[11px] font-medium"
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
                    className="rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-1.5 text-xs font-medium text-rose-500"
                    aria-label="Delete custom pin"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Right-Click Map Context Menu */}
          {mapCtxMenu && (
            <div
              className="fixed z-[900] w-48 glass-panel-strong rounded-2xl border border-white/20 p-1.5 shadow-2xl space-y-0.5"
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
                className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/15 transition"
              >
                <Plus className="h-3.5 w-3.5 text-teal-400" /> Add marker here
              </button>
              <button
                onClick={() => {
                  setRoutePresetIds(null);
                  setRouteCustomStart({ x: mapCtxMenu.mapX, y: mapCtxMenu.mapY });
                  setRouteStartMode('custom');
                  if (routeCategories.length === 0) setRouteCategories(['vault']);
                  setRoutePanelOpen(true);
                  setMapCtxMenu(null);
                }}
                className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/15 transition"
              >
                <Route className="h-3.5 w-3.5 text-amber-400" /> Start route from here
              </button>
              <button
                onClick={() => {
                  recenterMap();
                  setMapCtxMenu(null);
                }}
                className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/15 transition"
              >
                <Crosshair className="h-3.5 w-3.5 text-sky-400" /> Recenter map
              </button>
            </div>
          )}

          {/* Rich New Custom Pin Modal */}
          {pendingCoords && (
            <div className="absolute inset-0 z-[600] flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
              <form
                onSubmit={submitNewPin}
                className="glass-panel-strong w-full max-w-sm rounded-3xl p-5 space-y-3 border border-white/20 animate-fade-up max-h-[90vh] overflow-y-auto"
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

                {/* Live Preview */}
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
                  className="glass-subtle w-full rounded-2xl px-3 py-2 text-xs outline-none placeholder:text-slate-400"
                />

                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as MapPinCategory)}
                  className="glass-subtle w-full rounded-2xl px-3 py-2 text-xs outline-none"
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
                  className="glass-subtle w-full rounded-2xl px-3 py-2 text-xs outline-none placeholder:text-slate-400 resize-none"
                />

                {/* Icon picker */}
                <div>
                  <div className="text-[10px] font-semibold text-slate-400 mb-1">Icon</div>
                  <div className="grid grid-cols-8 gap-1">
                    {CUSTOM_PIN_ICONS.map((ic) => (
                      <button
                        type="button"
                        key={ic}
                        onClick={() => setNewIcon(ic)}
                        className={`rounded-lg py-1 text-sm transition ${
                          newIcon === ic ? 'bg-sky-500/40 ring-1 ring-sky-400' : 'bg-white/5 hover:bg-white/15'
                        }`}
                      >
                        {ic}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color picker */}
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

                {/* Shape + Size */}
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
                            newShape === sh ? 'bg-sky-600 text-white' : 'bg-white/5 text-slate-300'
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
                      className="w-full accent-sky-400"
                    />
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPendingCoords(null)}
                    className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-full bg-teal-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-teal-500 transition"
                  >
                    Save marker
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
