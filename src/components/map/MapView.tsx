/*
 * ============================================================================
 * FILE: src/components/map/MapView.tsx — Interactive Leonida Map Screen
 * ============================================================================
 * Map rebuild v2: the map fills the space between the slim app header and
 * the bottom tab bar, edge to edge. The only surface controls are Filters
 * (top-left), View (top-right), zoom + fullscreen (right edge) and a small
 * data credit (bottom-left). Everything else lives in the Filters panel
 * (search, county, category groups) or the View sheet (found display,
 * grouping, names, tools, attribution, reset).
 *
 * Pins render on a single canvas with viewport culling: only on-screen
 * pins are drawn, glyphs are centred on the exact coordinate, and nearby
 * pins group into plain count clusters only when 150+ are on screen
 * (Group nearby: Auto). Pin data is the generated GTA6Help dataset
 * (src/data/gta6helpPins.ts) with legacy ids/links preserved.
 * ============================================================================
 */
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Filter,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Route,
  Ruler,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { COUNTY_MAP, getCountyForPin, LEONIDA_COUNTIES } from '../../data/counties';
import {
  DRONE_ROUTE_PIN_IDS,
  loadAllMapPins,
  loadMapPrefs,
  MAP_HEIGHT,
  MAP_WIDTH,
  PIN_CATEGORY_GROUPS,
  PIN_CATEGORY_META,
  saveMapPrefs,
  VAULT_ROUTE_PIN_IDS,
  type MapPreferences,
} from '../../data/mapPins';
import type { MapPin as MapPinType, MapPinCategory, TrackerState } from '../../types';
import { buildGtadbTileUrl, MAP_TILE_BOUNDS } from '../../utils/mapPipeline';
import { exportStateAsJson } from '../../utils/storage';
import { CategoryIcon, drawCategoryGlyph, resolveIconCategory } from './categoryIcons';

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
  onMigratePinIds?: (aliases: Record<string, string>) => void;
  onAddCustomPin: (pin: Omit<MapPinType, 'id' | 'isCustom'>) => void;
  onDeleteCustomPin: (pinId: string) => void;
  onClearAllCustomPins: () => void;
  onMovePin: (pinId: string, x: number, y: number) => void;
  onResetPinPositions: () => void;
  onImportPins: (pins: MapPinType[], overrides: Record<string, { x: number; y: number }>) => void;
  onJumpToChecklist: (id: string) => void;
  onJumpToTrophy: (id: string) => void;
  onNotify: (title: string, detail?: string, tone?: 'info' | 'success' | 'warning') => void;
  onExitMap?: () => void;
  onOpenFast?: () => void;
}

const ALL_CATEGORIES = Object.keys(PIN_CATEGORY_META) as MapPinCategory[];
const FILTERS_KEY = 'gta6-map-filters-v3'; // v3: rebuild — first visit safehouses only
const FAVOURITES_KEY = 'gta6-map-favourites-v1';
const CAMERA_KEY = 'gta6-map-camera-v1';
const CLUSTER_MIN_ON_SCREEN = 150;
const OCEAN_TILE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='256' height='256'%3E%3Crect width='256' height='256' fill='%232f90ae'/%3E%3C/svg%3E";
const ISLAND_FIT: L.LatLngBoundsExpression = [
  [250, 195],
  [825, 595],
];

/** District labels: [name, logical x, logical y, major]. */
const DISTRICT_LABELS: [string, number, number, boolean][] = [
  ['MOREAU', 415, 255, true], ['MILLPORT', 488, 295, false],
  ['WANING SANDS', 530, 355, false], ['AMBROSIA', 436, 378, true],
  ['BELVILLE', 484, 422, false], ['DRAPER ISLAND', 274, 338, false],
  ['PORT GELLHORN', 310, 392, true], ['KELLY COUNTY', 370, 420, false],
  ['BUCKSKIN SWAMP', 392, 470, false], ['BALSERO', 442, 486, false],
  ['CAPRI', 312, 504, false], ['VICE CITY', 494, 514, true],
  ['VCIA', 428, 540, false], ['VICE BEACH', 562, 485, false],
  ['OCEAN BEACH', 566, 526, false], ['DALTON ISLAND', 568, 560, false],
  ['PEACOCK BAY', 488, 588, false], ['WATSON BAY', 370, 622, false],
  ['HAMLET', 428, 616, false], ['KEY LENTO', 432, 686, true],
  ['MILE ZERO', 298, 708, true],
];

interface PersistedFilters {
  categories: MapPinCategory[];
  county: string;
}

function loadPersistedFilters(): PersistedFilters | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('category');
    const countyParam = params.get('county');
    const raw = window.localStorage.getItem(FILTERS_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<PersistedFilters>) : null;
    const categories = Array.isArray(parsed?.categories)
      ? parsed.categories.filter((c): c is MapPinCategory => Boolean(PIN_CATEGORY_META[c as MapPinCategory]))
      : null;
    const county =
      countyParam && LEONIDA_COUNTIES.some((c) => c.id === countyParam)
        ? countyParam
        : parsed?.county && (parsed.county === 'all' || LEONIDA_COUNTIES.some((c) => c.id === parsed.county))
          ? parsed.county
          : 'all';
    if (catParam && PIN_CATEGORY_META[catParam as MapPinCategory]) {
      return { categories: [catParam as MapPinCategory], county };
    }
    return { categories: categories ?? ['safehouse'], county };
  } catch {
    return null;
  }
}

function loadFavourites(): string[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(FAVOURITES_KEY) ?? '[]') as unknown;
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function isPinFound(pin: MapPinType, state: TrackerState, hidden: Set<string>): boolean {
  if (hidden.has(pin.id)) return true;
  if (pin.droneVanId) {
    return ([1, 2, 3] as const).every((r) => state.droneMatrix[`${pin.droneVanId}-${r}`]);
  }
  if (pin.checklistId && pin.subItemId) {
    return Boolean(state.checklist[pin.checklistId]?.subChecked?.includes(pin.subItemId));
  }
  if (pin.trophyId && pin.subItemId) {
    return Boolean(state.trophies[pin.trophyId]?.subChecked?.includes(pin.subItemId));
  }
  if (pin.trophyId && !pin.subItemId) return Boolean(state.trophies[pin.trophyId]?.unlocked);
  return false;
}

interface DrawnItem {
  kind: 'pin' | 'cluster';
  sx: number;
  sy: number;
  pinId?: string;
  count?: number;
  x: number;
  y: number;
}

const panelBtn =
  'pointer-events-auto flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-white/20 bg-[#141922] px-3.5 text-xs font-bold tracking-wide text-white shadow-[0_4px_16px_rgba(0,0,0,0.35)] active:bg-[#1e2635] disabled:opacity-40';

function Seg<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: [T, string][];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="text-sm text-white/85">{label}</span>
      <span className="flex shrink-0 overflow-hidden rounded-full border border-white/25" role="group" aria-label={label}>
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            aria-pressed={value === v}
            className={`min-h-11 px-3.5 text-xs font-bold transition ${
              value === v ? 'bg-white text-[#141922]' : 'text-white/75 active:bg-white/10'
            }`}
          >
            {text}
          </button>
        ))}
      </span>
    </div>
  );
}

export function MapView(props: MapViewProps) {
  const { state, onNotify } = props;
  const wrapRef = useRef<HTMLDivElement>(null);

  /*
   * Zoom isolation: pinch/double-tap must zoom the MAP only, never the page
   * (header, tab bar, other tabs). iOS Safari ignores touch-action for its
   * own page pinch-zoom, so while the map is mounted we (a) lock the
   * viewport scale, (b) preventDefault Safari's gesturestart/change/end,
   * and (c) swallow multi-touch touchmove at document level. Leaflet still
   * receives the raw touch events and performs its own pinch zoom.
   * Everything is restored on unmount, so other tabs keep normal
   * accessibility pinch-zoom.
   */
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const originalViewport = meta?.getAttribute('content') ?? null;
    if (meta && originalViewport && !/maximum-scale/.test(originalViewport)) {
      meta.setAttribute('content', `${originalViewport}, maximum-scale=1.0, user-scalable=no`);
    }
    const preventGesture = (e: Event) => e.preventDefault();
    const preventMultiTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };
    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });
    document.addEventListener('gestureend', preventGesture, { passive: false });
    document.addEventListener('touchmove', preventMultiTouchMove, { passive: false });
    return () => {
      if (meta && originalViewport) meta.setAttribute('content', originalViewport);
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
      document.removeEventListener('gestureend', preventGesture);
      document.removeEventListener('touchmove', preventMultiTouchMove);
    };
  }, []);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef<() => void>(() => {});
  const drawnRef = useRef<DrawnItem[]>([]);
  const clickRef = useRef<(x: number, y: number, sx: number, sy: number) => void>(() => {});
  const importRef = useRef<HTMLInputElement>(null);
  const migratedRef = useRef(false);

  const [prefs, setPrefs] = useState<MapPreferences>(() => loadMapPrefs());
  const [dataPins, setDataPins] = useState<MapPinType[]>([]);
  const [attribution, setAttribution] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [activeCategories, setActiveCategories] = useState<MapPinCategory[]>(
    () => loadPersistedFilters()?.categories ?? ['safehouse'],
  );
  const [activeCounty, setActiveCounty] = useState<string>(
    () => loadPersistedFilters()?.county ?? 'all',
  );
  const [search, setSearch] = useState('');
  const [favouriteIds, setFavouriteIds] = useState<string[]>(() => loadFavourites());
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<string[]>(
    () => PIN_CATEGORY_GROUPS.map((g) => g.id),
  );
  const [fullscreen, setFullscreen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(0);
  const [routeIds, setRouteIds] = useState<string[]>([]);
  const [addMode, setAddMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [measurePts, setMeasurePts] = useState<{ x: number; y: number }[]>([]);
  const [pendingCoords, setPendingCoords] = useState<{ x: number; y: number } | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<MapPinCategory>('custom');
  const [confirmReset, setConfirmReset] = useState(false);

  const updatePrefs = (patch: Partial<MapPreferences>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveMapPrefs(next);
      return next;
    });
  };

  /* Load generated pin data + apply id-alias migration once. */
  useEffect(() => {
    let alive = true;
    loadAllMapPins()
      .then(async ({ pins, aliases }) => {
        if (!alive) return;
        setDataPins(pins);
        if (!migratedRef.current) {
          migratedRef.current = true;
          props.onMigratePinIds?.(aliases);
          setFavouriteIds((prev) => [...new Set(prev.map((id) => aliases[id] ?? id))]);
        }
        const mod = await import('../../data/gta6helpPins');
        if (alive) setAttribution(mod.MAP_DATA_ATTRIBUTION);
      })
      .catch(() => onNotify('Map data failed to load', 'Reload the app to retry.', 'warning'));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        FILTERS_KEY,
        JSON.stringify({ categories: activeCategories, county: activeCounty }),
      );
    } catch { /* quota */ }
  }, [activeCategories, activeCounty]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favouriteIds));
    } catch { /* quota */ }
  }, [favouriteIds]);

  const allPins = useMemo<MapPinType[]>(() => {
    const builtIn = dataPins.map((pin) => {
      const ov = state.pinOverrides[pin.id];
      return ov ? { ...pin, x: ov.x, y: ov.y, isApprox: false } : pin;
    });
    return [...builtIn, ...state.customPins];
  }, [dataPins, state.pinOverrides, state.customPins]);

  const pinsById = useMemo(() => new Map(allPins.map((p) => [p.id, p])), [allPins]);
  const hiddenSet = useMemo(() => new Set(state.hiddenPinIds), [state.hiddenPinIds]);
  const foundSet = useMemo(() => {
    const set = new Set<string>();
    for (const pin of allPins) if (isPinFound(pin, state, hiddenSet)) set.add(pin.id);
    return set;
  }, [allPins, state, hiddenSet]);

  const pinCounty = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const pin of allPins) map.set(pin.id, getCountyForPin(pin));
    return map;
  }, [allPins]);

  const countyScoped = useMemo(
    () => (activeCounty === 'all' ? allPins : allPins.filter((p) => pinCounty.get(p.id) === activeCounty)),
    [allPins, activeCounty, pinCounty],
  );

  const categoryCounts = useMemo(() => {
    const map = new Map<MapPinCategory, { found: number; total: number }>();
    for (const pin of countyScoped) {
      const entry = map.get(pin.category) ?? { found: 0, total: 0 };
      entry.total += 1;
      if (foundSet.has(pin.id)) entry.found += 1;
      map.set(pin.category, entry);
    }
    return map;
  }, [countyScoped, foundSet]);

  const visiblePins = useMemo(() => {
    const cats = new Set(activeCategories);
    const favs = favouritesOnly ? new Set(favouriteIds) : null;
    return countyScoped.filter((pin) => {
      if (!cats.has(pin.category)) return false;
      if (favs && !favs.has(pin.id)) return false;
      if (prefs.foundMode === 'hide' && foundSet.has(pin.id)) return false;
      return true;
    });
  }, [countyScoped, activeCategories, favouritesOnly, favouriteIds, prefs.foundMode, foundSet]);

  const selectedPin = selectedPinId ? pinsById.get(selectedPinId) ?? null : null;
  const namesOn = prefs.countyLabels && prefs.cityLabels !== 'off';

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q.length < 2) return [];
    const out: MapPinType[] = [];
    for (const pin of allPins) {
      if (
        pin.title.toLowerCase().includes(q) ||
        PIN_CATEGORY_META[pin.category].label.toLowerCase().includes(q) ||
        (pin.region ?? '').toLowerCase().includes(q)
      ) {
        out.push(pin);
        if (out.length >= 30) break;
      }
    }
    return out;
  }, [search, allPins]);

  const toLatLng = (x: number, y: number): L.LatLngExpression => [MAP_HEIGHT - y, x];
  const flyToPin = (pin: MapPinType, zoom = 4) => {
    const map = mapRef.current;
    if (!map) return;
    map.flyTo(toLatLng(pin.x, pin.y), Math.max(map.getZoom(), zoom), { duration: 0.55 });
  };
  const selectPin = (pin: MapPinType, fly = false) => {
    setActiveCategories((prev) => (prev.includes(pin.category) ? prev : [...prev, pin.category]));
    if (activeCounty !== 'all' && pinCounty.get(pin.id) !== activeCounty) setActiveCounty('all');
    setSelectedPinId(pin.id);
    if (fly) flyToPin(pin);
  };

  /* Focused pin / category from other tabs + ?pin= deep link. */
  useEffect(() => {
    if (!props.focusedPinId || dataPins.length === 0) return;
    const pin = pinsById.get(props.focusedPinId);
    if (pin) selectPin(pin, true);
    props.onClearFocusedPin?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.focusedPinId, dataPins.length]);
  useEffect(() => {
    if (!props.focusedCategory) return;
    setActiveCategories([props.focusedCategory]);
    props.onClearFocusedCategory?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.focusedCategory]);
  useEffect(() => {
    if (dataPins.length === 0) return;
    const pinId = new URLSearchParams(window.location.search).get('pin');
    if (pinId) {
      const pin = pinsById.get(pinId);
      if (pin) selectPin(pin, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataPins.length]);

  /* ---- Leaflet init (once) ---- */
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
      zoomSnap: 0.5,
      zoomDelta: 1,
      touchZoom: true,
      doubleClickZoom: true,
      inertia: true,
      inertiaDeceleration: 2600,
      wheelDebounceTime: 25,
      wheelPxPerZoomLevel: 90,
      zoomControl: false,
      attributionControl: false,
      maxBounds: [
        [-64, -64],
        [MAP_HEIGHT + 64, MAP_WIDTH + 64],
      ],
      maxBoundsViscosity: 0.78,
    });

    class GtadbTileLayer extends L.TileLayer {
      getTileUrl(coords: L.Coords): string {
        const z = coords.z;
        const b = MAP_TILE_BOUNDS[z];
        if (!b) return OCEAN_TILE;
        const fileCol = coords.x;
        const fileRow = 4 * Math.pow(2, z) + coords.y;
        if (fileCol < b.minX || fileCol > b.maxX || fileRow < b.minY || fileRow > b.maxY) {
          return OCEAN_TILE;
        }
        return buildGtadbTileUrl(import.meta.env.BASE_URL, z, fileRow, fileCol);
      }
    }
    new GtadbTileLayer('', {
      tileSize: 256, minZoom: 0, maxZoom: 5, minNativeZoom: 0, maxNativeZoom: 1,
      noWrap: true, bounds, keepBuffer: 4, zIndex: 150, className: 'gta6-raster-base',
    }).addTo(map);
    const tiles = new GtadbTileLayer('', {
      tileSize: 256, minZoom: 0, maxZoom: 5, minNativeZoom: 0, maxNativeZoom: 5,
      noWrap: true, bounds, keepBuffer: 6, zIndex: 200, className: 'gta6-raster-base',
    }).addTo(map);
    tiles.on('tileerror', (ev) => {
      const img = ev.tile as HTMLImageElement | undefined;
      if (!img || img.dataset.retried === '1' || !img.src || img.src.startsWith('data:')) return;
      img.dataset.retried = '1';
      window.setTimeout(() => { img.src = `${img.src.split('?')[0]}?r=1`; }, 150);
    });

    /* Pin canvas in the overlay pane, redrawn on move/zoom. */
    const canvas = L.DomUtil.create('canvas', 'gta6-pin-canvas') as HTMLCanvasElement;
    canvas.style.pointerEvents = 'none';
    map.getPanes().overlayPane.appendChild(canvas);
    canvasRef.current = canvas;

    let restored = false;
    try {
      const params = new URLSearchParams(window.location.search);
      const z = Number(params.get('z'));
      const x = Number(params.get('x'));
      const y = Number(params.get('y'));
      if (params.get('z') !== null && [z, x, y].every(Number.isFinite)) {
        map.setView(
          [Math.max(0, Math.min(MAP_HEIGHT, MAP_HEIGHT - y)), Math.max(0, Math.min(MAP_WIDTH, x))],
          Math.max(0, Math.min(5, z)),
          { animate: false },
        );
        restored = true;
      } else {
        const saved = window.localStorage.getItem(CAMERA_KEY);
        if (saved && !params.get('pin')) {
          const cam = JSON.parse(saved) as { lat?: number; lng?: number; zoom?: number };
          if ([cam.lat, cam.lng, cam.zoom].every((v) => typeof v === 'number' && Number.isFinite(v))) {
            map.setView([cam.lat as number, cam.lng as number], cam.zoom as number, { animate: false });
            restored = true;
          }
        }
      }
    } catch { /* ignore bad camera cache */ }
    if (!restored) map.fitBounds(ISLAND_FIT);
    setZoomLevel(map.getZoom());

    let raf = 0;
    const scheduleDraw = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => drawRef.current());
    };
    const persistCamera = () => {
      setZoomLevel(map.getZoom());
      scheduleDraw();
      try {
        const c = map.getCenter();
        window.localStorage.setItem(
          CAMERA_KEY,
          JSON.stringify({ lat: c.lat, lng: c.lng, zoom: map.getZoom() }),
        );
      } catch { /* quota */ }
    };
    map.on('move zoom resize', scheduleDraw);
    map.on('moveend zoomend', persistCamera);
    map.on('click', (e: L.LeafletMouseEvent) => {
      const pt = map.latLngToContainerPoint(e.latlng);
      clickRef.current(e.latlng.lng, MAP_HEIGHT - e.latlng.lat, pt.x, pt.y);
    });

    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
      scheduleDraw();
    });
    ro.observe(containerRef.current);
    mapRef.current = map;
    scheduleDraw();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      map.off();
      map.remove();
      mapRef.current = null;
      canvasRef.current = null;
    };
  }, []);

  /* ---- Canvas drawing (viewport-culled) ---- */
  const routeIndex = useMemo(() => new Map(routeIds.map((id, i) => [id, i + 1])), [routeIds]);
  const masked = (pin: MapPinType) =>
    state.settings.spoilerFree && pin.category === 'secret' && !revealedIds.includes(pin.id);

  useEffect(() => {
    drawRef.current = () => {
      const map = mapRef.current;
      const canvas = canvasRef.current;
      if (!map || !canvas) return;
      const size = map.getSize();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== size.x * dpr || canvas.height !== size.y * dpr) {
        canvas.width = size.x * dpr;
        canvas.height = size.y * dpr;
        canvas.style.width = `${size.x}px`;
        canvas.style.height = `${size.y}px`;
      }
      const topLeft = map.containerPointToLayerPoint([0, 0]);
      L.DomUtil.setPosition(canvas, topLeft);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size.x, size.y);

      const zoom = map.getZoom();
      const b = map.getBounds();
      const minX = b.getWest() - 20;
      const maxX = b.getEast() + 20;
      const minY = MAP_HEIGHT - b.getNorth() - 20;
      const maxY = MAP_HEIGHT - b.getSouth() + 20;
      const onScreen = visiblePins.filter(
        (p) => p.x >= minX && p.x <= maxX && p.y >= minY && p.y <= maxY,
      );
      const project = (x: number, y: number) => map.latLngToContainerPoint([MAP_HEIGHT - y, x]);
      const drawn: DrawnItem[] = [];

      /* Selected county outline */
      if (activeCounty !== 'all' && COUNTY_MAP[activeCounty]) {
        ctx.beginPath();
        COUNTY_MAP[activeCounty].polygon.forEach(([x, y], i) => {
          const pt = project(x, y);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      /* Route line */
      if (routeIds.length > 1) {
        ctx.beginPath();
        let started = false;
        for (const id of routeIds) {
          const pin = pinsById.get(id);
          if (!pin) continue;
          const pt = project(pin.x, pin.y);
          if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = 'rgba(20,25,34,0.85)';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      /* Measure line */
      if (measurePts.length > 1) {
        ctx.beginPath();
        measurePts.forEach((p, i) => {
          const pt = project(p.x, p.y);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.strokeStyle = '#141922';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      const group = prefs.clustering && onScreen.length >= CLUSTER_MIN_ON_SCREEN;
      if (group) {
        /* Plain count clusters, no coloured rings. */
        const cell = 56 / Math.pow(2, zoom);
        const buckets = new Map<string, MapPinType[]>();
        for (const pin of onScreen) {
          const key = `${Math.floor(pin.x / cell)},${Math.floor(pin.y / cell)}`;
          const list = buckets.get(key);
          if (list) list.push(pin);
          else buckets.set(key, [pin]);
        }
        for (const list of buckets.values()) {
          if (list.length === 1) {
            const pin = list[0];
            const pt = project(pin.x, pin.y);
            drawPin(ctx, pin, pt.x, pt.y, zoom, foundSet.has(pin.id), pin.id === selectedPinId);
            drawn.push({ kind: 'pin', sx: pt.x, sy: pt.y, pinId: pin.id, x: pin.x, y: pin.y });
            continue;
          }
          const cx = list.reduce((s, p) => s + p.x, 0) / list.length;
          const cy = list.reduce((s, p) => s + p.y, 0) / list.length;
          const pt = project(cx, cy);
          const r = list.length >= 1000 ? 19 : list.length >= 100 ? 16 : list.length >= 20 ? 14 : 12;
          ctx.save();
          ctx.beginPath();
          ctx.arc(pt.x, pt.y + 1.5, r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0,0,0,0.35)';
          ctx.fill();
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
          ctx.fillStyle = '#141922';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.font = `700 ${list.length >= 1000 ? 11 : 12}px system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(list.length), pt.x, pt.y + 0.5);
          ctx.restore();
          drawn.push({ kind: 'cluster', sx: pt.x, sy: pt.y, count: list.length, x: cx, y: cy });
        }
      } else {
        const sorted = [...onScreen].sort((a, b2) =>
          Number(foundSet.has(a.id)) - Number(foundSet.has(b2.id)) ||
          Number(a.id === selectedPinId) - Number(b2.id === selectedPinId),
        );
        for (const pin of sorted) {
          const pt = project(pin.x, pin.y);
          drawPin(ctx, pin, pt.x, pt.y, zoom, foundSet.has(pin.id), pin.id === selectedPinId);
          drawn.push({ kind: 'pin', sx: pt.x, sy: pt.y, pinId: pin.id, x: pin.x, y: pin.y });
        }
      }
      drawnRef.current = drawn;

      /* County / city names */
      if (namesOn) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const [name, x, y, major] of DISTRICT_LABELS) {
          if (!major && zoom < 2) continue;
          if (x < minX || x > maxX || y < minY || y > maxY) continue;
          const pt = project(x, y);
          ctx.font = `${major ? 700 : 600} ${major ? 12 : 10}px system-ui, sans-serif`;
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = 'rgba(20,25,34,0.55)';
          ctx.strokeText(name, pt.x, pt.y);
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.fillText(name, pt.x, pt.y);
        }
        ctx.restore();
      }
    };

    function drawPin(
      ctx: CanvasRenderingContext2D,
      pin: MapPinType,
      sx: number,
      sy: number,
      zoom: number,
      found: boolean,
      selected: boolean,
    ) {
      const r = zoom < 1 ? 5 : zoom < 2 ? 6.5 : zoom < 3 ? 8 : zoom < 4 ? 9.5 : 11;
      const dim = found && prefs.foundMode === 'dim';
      const tick = found && prefs.foundMode === 'check';
      ctx.save();
      ctx.globalAlpha = dim ? 0.45 : 1;
      ctx.beginPath();
      ctx.arc(sx, sy + 1.5, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = pin.color && /^#[0-9a-f]{6}$/i.test(pin.color)
        ? pin.color
        : PIN_CATEGORY_META[pin.category].color;
      ctx.fill();
      ctx.lineWidth = selected ? 2.5 : 1.6;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, sy, r + 1.2, 0, Math.PI * 2);
      ctx.lineWidth = selected ? 2.5 : 1.3;
      ctx.strokeStyle = selected ? '#141922' : 'rgba(13,15,23,0.8)';
      ctx.stroke();
      const routeNum = routeIndex.get(pin.id);
      if (routeNum) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${Math.round(r * 1.05)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(routeNum), sx, sy + 0.5);
      } else if (masked(pin)) {
        ctx.fillStyle = '#ffffff';
        ctx.font = `800 ${Math.round(r * 1.15)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', sx, sy + 0.5);
      } else if (r >= 7.5) {
        drawCategoryGlyph(ctx, resolveIconCategory(pin.icon, pin.category), sx, sy, r * 1.42);
      }
      ctx.restore();
      if (tick) {
        const br = Math.max(4.5, r * 0.45);
        const bx = sx + r * 0.78;
        const by = sy + r * 0.78;
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = '#10b981';
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(bx - br * 0.48, by);
        ctx.lineTo(bx - br * 0.14, by + br * 0.38);
        ctx.lineTo(bx + br * 0.52, by - br * 0.4);
        ctx.lineWidth = Math.max(1.6, br * 0.34);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.restore();
      }
    }

    drawRef.current();
  }, [visiblePins, foundSet, selectedPinId, prefs, namesOn, activeCounty, routeIds, routeIndex, pinsById, measurePts, state.settings.spoilerFree, revealedIds]);

  /* Tile base style filter */
  useEffect(() => {
    const el = containerRef.current?.querySelector('.leaflet-tile-pane') as HTMLElement | null;
    if (el) {
      el.style.filter = prefs.baseStyle === 'night'
        ? 'brightness(0.55) contrast(1.2) saturate(0.75) hue-rotate(192deg)'
        : 'none';
    }
  }, [prefs.baseStyle, dataPins.length]);

  /* ---- Map click: pin / cluster / tool / close card ---- */
  useEffect(() => {
    clickRef.current = (x, y, sx, sy) => {
      const cx = Math.max(0, Math.min(MAP_WIDTH, x));
      const cy = Math.max(0, Math.min(MAP_HEIGHT, y));
      if (addMode) {
        setPendingCoords({ x: Math.round(cx), y: Math.round(cy) });
        return;
      }
      if (measureMode) {
        setMeasurePts((prev) => [...prev, { x: cx, y: cy }]);
        return;
      }
      let best: DrawnItem | null = null;
      let bestD = 24;
      for (const item of drawnRef.current) {
        const d = Math.hypot(item.sx - sx, item.sy - sy);
        if (d < bestD) { bestD = d; best = item; }
      }
      if (!best) {
        setSelectedPinId(null);
        return;
      }
      if (best.kind === 'cluster') {
        const map = mapRef.current;
        if (map) map.flyTo(toLatLng(best.x, best.y), Math.min(5, map.getZoom() + 1.5), { duration: 0.5 });
        return;
      }
      if (best.pinId) setSelectedPinId(best.pinId);
    };
  }, [addMode, measureMode]);

  /* ---- Actions ---- */
  const toggleCategory = (cat: MapPinCategory) =>
    setActiveCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));

  const toggleFound = (pin: MapPinType) => {
    if (pin.droneVanId) {
      const doneAll = foundSet.has(pin.id);
      ([1, 2, 3] as const).forEach((r) => {
        const cur = Boolean(state.droneMatrix[`${pin.droneVanId}-${r}`]);
        if (doneAll === cur) props.onToggleDroneCell(pin.droneVanId as string, r);
      });
      return;
    }
    if (pin.checklistId && pin.subItemId) return props.onToggleChecklistSubItem(pin.checklistId, pin.subItemId);
    if (pin.trophyId && pin.subItemId) return props.onToggleTrophySubItem(pin.trophyId, pin.subItemId);
    if (pin.trophyId) return props.onToggleTrophyUnlocked(pin.trophyId, !foundSet.has(pin.id));
    props.onToggleCustomPinDone(pin.id);
  };

  const toggleFavourite = (pinId: string) =>
    setFavouriteIds((prev) => (prev.includes(pinId) ? prev.filter((id) => id !== pinId) : [...prev, pinId]));

  const loadRoute = (ids: string[], cat: MapPinCategory, label: string) => {
    const existing = ids.filter((id) => pinsById.has(id));
    setRouteIds(existing);
    setActiveCategories((prev) => (prev.includes(cat) ? prev : [...prev, cat]));
    setViewOpen(false);
    const first = pinsById.get(existing[0]);
    if (first) selectPin(first, true);
    onNotify(`${label} loaded`, `${existing.length} stops in order.`, 'info');
  };

  const exportPins = () => {
    const payload = {
      type: 'gta6-map-pins-v1',
      exportedAt: new Date().toISOString(),
      customPins: state.customPins,
      pinOverrides: state.pinOverrides,
      hiddenPinIds: state.hiddenPinIds,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `gta-vi-map-pins-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Pins exported', 'Custom pins, moved positions and found-ticks saved.', 'success');
  };

  const importPinsFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 1024 * 1024) return onNotify('File too large', 'Pin pack JSON must be 1 MB or smaller.', 'warning');
    try {
      const parsed = JSON.parse(await file.text()) as { customPins?: unknown; pinOverrides?: unknown };
      if (!parsed || typeof parsed !== 'object' || (!Array.isArray(parsed.customPins) && !parsed.pinOverrides)) {
        return onNotify('Invalid pin file', 'Expected customPins and/or pinOverrides JSON.', 'warning');
      }
      props.onImportPins(
        Array.isArray(parsed.customPins) ? (parsed.customPins as MapPinType[]) : [],
        parsed.pinOverrides && typeof parsed.pinOverrides === 'object'
          ? (parsed.pinOverrides as Record<string, { x: number; y: number }>)
          : {},
      );
    } catch {
      onNotify('Import failed', 'Could not parse pin pack JSON.', 'warning');
    }
  };

  const submitNewPin = () => {
    if (!pendingCoords || !newTitle.trim()) return;
    props.onAddCustomPin({
      title: newTitle.trim(),
      category: newCategory,
      x: pendingCoords.x,
      y: pendingCoords.y,
      icon: newCategory,
    });
    setActiveCategories((prev) => (prev.includes(newCategory) ? prev : [...prev, newCategory]));
    setPendingCoords(null);
    setNewTitle('');
    setAddMode(false);
  };

  const resetProgress = () => {
    setActiveCategories(['safehouse']);
    setActiveCounty('all');
    setSearch('');
    setFavouriteIds([]);
    setFavouritesOnly(false);
    setRouteIds([]);
    setMeasurePts([]);
    setSelectedPinId(null);
    props.onClearAllCustomPins();
    try { window.localStorage.removeItem(CAMERA_KEY); } catch { /* ignore */ }
    mapRef.current?.fitBounds(ISLAND_FIT);
    setConfirmReset(false);
    setViewOpen(false);
    onNotify('Map progress reset', 'Filters, favourites and custom pins cleared. Found ticks kept.', 'info');
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await wrapRef.current?.requestFullscreen();
    } catch {
      onNotify('Fullscreen unavailable', 'Your browser blocked fullscreen.', 'warning');
    }
  };
  useEffect(() => {
    const onChange = () => {
      setFullscreen(Boolean(document.fullscreenElement));
      window.setTimeout(() => mapRef.current?.invalidateSize({ animate: false }), 80);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const measureMiles = useMemo(() => {
    let px = 0;
    for (let i = 1; i < measurePts.length; i++) {
      px += Math.hypot(measurePts[i].x - measurePts[i - 1].x, measurePts[i].y - measurePts[i - 1].y);
    }
    return px / 48;
  }, [measurePts]);

  const siblings = useMemo(() => {
    if (!selectedPin) return [];
    return countyScoped
      .filter((p) => p.category === selectedPin.category)
      .sort((a, b) => b.y - a.y || a.x - b.x);
  }, [selectedPin, countyScoped]);
  const siblingIndex = selectedPin ? siblings.findIndex((p) => p.id === selectedPin.id) : -1;
  const stepSibling = (dir: 1 | -1) => {
    if (!siblings.length || siblingIndex < 0) return;
    const next = siblings[(siblingIndex + dir + siblings.length) % siblings.length];
    setSelectedPinId(next.id);
    flyToPin(next, 3.5);
  };

  const countyLabel = activeCounty === 'all' ? 'Leonida' : COUNTY_MAP[activeCounty]?.name ?? activeCounty;
  const selectedFound = selectedPin ? foundSet.has(selectedPin.id) : false;
  const selectedMasked = selectedPin ? masked(selectedPin) : false;
  const selectedCounty = selectedPin ? pinCounty.get(selectedPin.id) : null;

  return (
    <div ref={wrapRef} className="map-zoom-isolated relative h-full w-full overflow-hidden bg-[#2f90ae]">
      <div ref={containerRef} className="absolute inset-0" aria-label="Leonida map" />

      {/* Surface controls: Filters TL, View TR, zoom+fullscreen right, credit BL */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] flex items-start justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <button type="button" className={panelBtn} aria-label="Open filters" onClick={() => { setFiltersOpen(true); setViewOpen(false); }}>
          <Filter className="h-4 w-4" aria-hidden />
          Filters
          <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">{activeCategories.length}</span>
        </button>
        <button type="button" className={panelBtn} aria-label="Open view options" onClick={() => { setViewOpen(true); setFiltersOpen(false); }}>
          <Eye className="h-4 w-4" aria-hidden />
          View
        </button>
      </div>

      <div className="pointer-events-none absolute right-3 top-1/2 z-[500] flex -translate-y-1/2 flex-col gap-2">
        <button type="button" className={`${panelBtn} !px-0`} aria-label="Zoom in" disabled={zoomLevel >= 5} onClick={() => mapRef.current?.zoomIn(1)}>
          <Plus className="h-5 w-5" aria-hidden />
        </button>
        <button type="button" className={`${panelBtn} !px-0`} aria-label="Zoom out" disabled={zoomLevel <= 0} onClick={() => mapRef.current?.zoomOut(1)}>
          <Minus className="h-5 w-5" aria-hidden />
        </button>
        <button
          type="button"
          className={`${panelBtn} !px-0`}
          aria-label={fullscreen ? 'Exit full-screen' : 'Enter full-screen'}
          onClick={() => void toggleFullscreen()}
        >
          {fullscreen ? <Minimize2 className="h-4.5 w-4.5" aria-hidden /> : <Maximize2 className="h-4.5 w-4.5" aria-hidden />}
        </button>
      </div>

      {!selectedPin && (
      <button
        type="button"
        onClick={() => setViewOpen(true)}
        className="absolute bottom-2 left-2 z-[500] rounded bg-[#141922]/85 px-1.5 py-1 text-[10px] font-medium text-white/85"
        aria-label="Map data credits"
      >
        gtadb.org · GTA6Help · CC BY 4.0
      </button>
      )}

      {dataPins.length === 0 && (
        <div className="absolute left-1/2 top-16 z-[500] -translate-x-1/2 rounded-full bg-[#141922] px-4 py-2 text-xs font-bold text-white">
          Loading pins…
        </div>
      )}

      {(addMode || measureMode) && (
        <div className="absolute left-1/2 top-16 z-[500] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#141922] py-1 pl-4 pr-1 text-xs font-bold text-white shadow-lg">
          {addMode ? 'Tap the map to drop your pin' : `Measure: ${measureMiles.toFixed(2)} mi — tap to add points`}
          <button
            type="button"
            className="min-h-11 rounded-full bg-white px-3 text-xs font-bold text-[#141922]"
            onClick={() => { setAddMode(false); setMeasureMode(false); setMeasurePts([]); }}
          >
            Done
          </button>
        </div>
      )}

      {/* ---- Filters panel ---- */}
      {filtersOpen && (
        <div className="absolute inset-0 z-[600]" role="dialog" aria-modal="true" aria-label="Map filters">
          <button type="button" aria-label="Dismiss filters" className="absolute inset-0 h-full w-full bg-black/35" onClick={() => setFiltersOpen(false)} />
          <aside className="map-dark-panel map-drawer-in absolute inset-y-0 left-0 flex w-[88%] max-w-[340px] flex-col shadow-2xl">
            <div className="flex items-center justify-between px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
              <h2 className="text-base font-bold">Filters</h2>
              <button type="button" aria-label="Close filters" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10" onClick={() => setFiltersOpen(false)}>
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="px-4">
              <input
                type="text" inputMode="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search places"
                aria-label="Search places and categories"
                className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white outline-none placeholder:text-white/50 focus:border-white/50"
              />
              <label className="mt-3 block text-[11px] font-bold uppercase tracking-wider text-white/60">
                County
                <select
                  aria-label="Select county filter"
                  value={activeCounty}
                  onChange={(e) => setActiveCounty(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-white/20 bg-[#1e2635] px-3 text-sm font-semibold normal-case tracking-normal text-white outline-none"
                >
                  <option value="all">All Leonida</option>
                  {LEONIDA_COUNTIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <p className="mt-2 text-xs text-white/60">
                {countyScoped.length.toLocaleString()} locations in {countyLabel} · {visiblePins.length.toLocaleString()} shown
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  aria-pressed={prefs.foundMode === 'hide'}
                  onClick={() => updatePrefs({ foundMode: prefs.foundMode === 'hide' ? 'dim' : 'hide' })}
                  className={`min-h-11 flex-1 rounded-full border px-2 text-xs font-bold ${prefs.foundMode === 'hide' ? 'border-white bg-white text-[#141922]' : 'border-white/25 text-white/85'}`}
                >
                  Hide found
                </button>
                <button type="button" onClick={() => setActiveCategories(ALL_CATEGORIES)} className="min-h-11 flex-1 rounded-full border border-white/25 px-2 text-xs font-bold text-white/85">
                  Show all
                </button>
                <button type="button" onClick={() => setActiveCategories([])} className="min-h-11 flex-1 rounded-full border border-white/25 px-2 text-xs font-bold text-white/85">
                  Hide all
                </button>
              </div>
            </div>

            <div className="mt-2 flex-1 overflow-y-auto px-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {search.trim().length >= 2 && (
                <div className="px-2 py-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">
                    {searchResults.length ? 'Places' : 'No places found'}
                  </p>
                  {searchResults.map((pin) => (
                    <button
                      key={pin.id}
                      type="button"
                      className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left active:bg-white/10"
                      onClick={() => { setFiltersOpen(false); selectPin(pin, true); }}
                    >
                      <CategoryIcon category={pin.category} size={26} done={foundSet.has(pin.id)} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-white">{pin.title}</span>
                        <span className="block truncate text-[11px] text-white/55">
                          {PIN_CATEGORY_META[pin.category].label}
                          {pin.region ? ` · ${pin.region}` : ''}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {PIN_CATEGORY_GROUPS.map((group) => {
                const cats = group.categories.filter((cat) => {
                  const q = search.trim().toLowerCase();
                  return q.length < 2 || PIN_CATEGORY_META[cat].label.toLowerCase().includes(q);
                });
                if (!cats.length) return null;
                const expanded = expandedGroups.includes(group.id);
                const groupFound = group.categories.reduce((s, c) => s + (categoryCounts.get(c)?.found ?? 0), 0);
                const groupTotal = group.categories.reduce((s, c) => s + (categoryCounts.get(c)?.total ?? 0), 0);
                return (
                  <section key={group.id} className="border-t border-white/10">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      className="flex min-h-11 w-full items-center justify-between px-2 py-2 text-left"
                      onClick={() => setExpandedGroups((prev) => (expanded ? prev.filter((g) => g !== group.id) : [...prev, group.id]))}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-white/70">{group.label}</span>
                      <span className="flex items-center gap-1.5 text-[11px] tabular-nums text-white/50">
                        {groupFound.toLocaleString()}/{groupTotal.toLocaleString()}
                        <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden />
                      </span>
                    </button>
                    {expanded && cats.map((cat) => {
                      const meta = PIN_CATEGORY_META[cat];
                      const counts = categoryCounts.get(cat) ?? { found: 0, total: 0 };
                      const on = activeCategories.includes(cat);
                      return (
                        <div key={cat} className="flex min-h-11 items-center gap-2.5 rounded-lg px-2 py-1">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={on}
                            aria-label={`Toggle ${meta.label}`}
                            className="flex min-h-11 min-w-0 flex-1 items-center gap-2.5 text-left"
                            onClick={() => toggleCategory(cat)}
                          >
                            <CategoryIcon category={cat} size={28} />
                            <span className="min-w-0 flex-1">
                              <span className={`block truncate text-sm font-semibold ${on ? 'text-white' : 'text-white/55'}`}>{meta.label}</span>
                              <span className="block text-[11px] tabular-nums text-white/50">
                                {counts.found.toLocaleString()}/{counts.total.toLocaleString()} found
                              </span>
                            </span>
                            <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? 'bg-emerald-500' : 'bg-white/20'}`} aria-hidden>
                              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-[22px]' : 'left-0.5'}`} />
                            </span>
                          </button>
                          <button
                            type="button"
                            aria-label={`Show only ${meta.label}`}
                            className="min-h-11 shrink-0 rounded-full border border-white/25 px-3 text-[11px] font-bold text-white/85 active:bg-white active:text-[#141922]"
                            onClick={() => setActiveCategories([cat])}
                          >
                            Only
                          </button>
                        </div>
                      );
                    })}
                  </section>
                );
              })}

              <div className="border-t border-white/10 px-2 py-3">
                <button
                  type="button"
                  aria-pressed={favouritesOnly}
                  onClick={() => setFavouritesOnly((v) => !v)}
                  className={`min-h-11 w-full rounded-full border px-3 text-xs font-bold ${favouritesOnly ? 'border-white bg-white text-[#141922]' : 'border-white/25 text-white/85'}`}
                >
                  Favourites only ({favouriteIds.length})
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ---- View sheet ---- */}
      {viewOpen && (
        <div className="absolute inset-0 z-[600]" role="dialog" aria-modal="true" aria-label="Map view options">
          <button type="button" aria-label="Dismiss view options" className="absolute inset-0 h-full w-full bg-black/35" onClick={() => setViewOpen(false)} />
          <div className="map-dark-panel map-sheet-in absolute inset-x-0 bottom-0 max-h-[84%] overflow-y-auto rounded-t-3xl px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl">
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/30" aria-hidden />
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">View</h2>
              <button type="button" aria-label="Close view options" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10" onClick={() => setViewOpen(false)}>
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <div className="divide-y divide-white/10">
              <Seg
                label="Found"
                options={[['dim', 'Dim'], ['check', 'Tick'], ['hide', 'Hide']]}
                value={prefs.foundMode === 'only' ? 'dim' : prefs.foundMode}
                onChange={(v) => updatePrefs({ foundMode: v })}
              />
              <div>
                <Seg
                  label="Group nearby"
                  options={[['auto', 'Auto'], ['off', 'Off']]}
                  value={prefs.clustering ? 'auto' : 'off'}
                  onChange={(v) => updatePrefs({ clustering: v === 'auto' })}
                />
                <p className="-mt-1 pb-2 text-[11px] text-white/50">Auto groups pins only when 150+ are on screen.</p>
              </div>
              <Seg
                label="County & city names"
                options={[['on', 'On'], ['off', 'Off']]}
                value={namesOn ? 'on' : 'off'}
                onChange={(v) => updatePrefs({ countyLabels: v === 'on', cityLabels: v === 'on' ? 'main' : 'off' })}
              />
              <Seg
                label="Map style"
                options={[['day', 'Day'], ['night', 'Night']]}
                value={prefs.baseStyle === 'night' ? 'night' : 'day'}
                onChange={(v) => updatePrefs({ baseStyle: v })}
              />
            </div>

            <h3 className="mt-4 text-[11px] font-bold uppercase tracking-wider text-white/60">Tools</h3>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white/90" onClick={() => loadRoute(VAULT_ROUTE_PIN_IDS, 'vault', 'Vault Loop')}>
                <Route className="h-4 w-4" aria-hidden /> Vault Loop
              </button>
              <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white/90" onClick={() => loadRoute(DRONE_ROUTE_PIN_IDS, 'drone', 'Drone Loop')}>
                <Route className="h-4 w-4" aria-hidden /> Drone Loop
              </button>
              {routeIds.length > 0 && (
                <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white/90" onClick={() => setRouteIds([])}>
                  <X className="h-4 w-4" aria-hidden /> Clear route
                </button>
              )}
              <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white/90" onClick={() => { setAddMode(true); setMeasureMode(false); setViewOpen(false); }}>
                <Plus className="h-4 w-4" aria-hidden /> Add custom pin
              </button>
              <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white/90" onClick={() => { setMeasureMode(true); setAddMode(false); setMeasurePts([]); setViewOpen(false); }}>
                <Ruler className="h-4 w-4" aria-hidden /> Measure distance
              </button>
              <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white/90" onClick={() => exportStateAsJson(state)}>
                <Download className="h-4 w-4" aria-hidden /> Export progress backup
              </button>
              <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white/90" onClick={exportPins}>
                <Download className="h-4 w-4" aria-hidden /> Export pins
              </button>
              <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white/90" onClick={() => importRef.current?.click()}>
                <Upload className="h-4 w-4" aria-hidden /> Import pins
              </button>
              {Object.keys(state.pinOverrides).length > 0 && (
                <button type="button" className="flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 text-xs font-bold text-white/90" onClick={props.onResetPinPositions}>
                  <Trash2 className="h-4 w-4" aria-hidden /> Reset moved pins
                </button>
              )}
            </div>
            <input ref={importRef} type="file" accept="application/json" className="hidden" aria-label="Import pins file" onChange={(e) => void importPinsFile(e)} />

            <h3 className="mt-5 text-[11px] font-bold uppercase tracking-wider text-white/60">Map data</h3>
            <p className="mt-1.5 text-[11px] leading-relaxed text-white/60">
              {allPins.length.toLocaleString()} locations. Tiles: gtadb.org (CC BY 4.0).{' '}
              {attribution || 'Map data: GTA6Help (CC BY 4.0), Open GTA 6 Map, GTAVIMap, gtadb.'}
            </p>

            <div className="mt-5 border-t border-white/10 pt-4">
              {!confirmReset ? (
                <button type="button" className="min-h-11 w-full rounded-full border border-rose-400/50 px-4 text-xs font-bold text-rose-300" onClick={() => setConfirmReset(true)}>
                  Reset progress
                </button>
              ) : (
                <div>
                  <p className="text-xs leading-relaxed text-white/70">
                    Reset filters, favourites, custom pins and camera? Found ticks and checklist progress are kept.
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" className="min-h-11 flex-1 rounded-full bg-rose-600 px-4 text-xs font-bold text-white" onClick={resetProgress}>
                      Confirm reset
                    </button>
                    <button type="button" className="min-h-11 flex-1 rounded-full border border-white/25 px-4 text-xs font-bold text-white/85" onClick={() => setConfirmReset(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ---- Pin card ---- */}
      {selectedPin && !filtersOpen && !viewOpen && (
        <div
          className="map-dark-panel map-sheet-in absolute inset-x-3 bottom-3 z-[550] rounded-2xl p-3 shadow-2xl"
          role="dialog"
          aria-label={selectedMasked ? 'Hidden pin' : selectedPin.title}
        >
          <div className="flex items-start gap-3">
            <CategoryIcon category={selectedPin.category} size={40} done={selectedFound} selected />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-bold leading-tight text-white">
                {selectedMasked ? 'Hidden pin' : selectedPin.title}
              </p>
              <p className="mt-0.5 truncate text-xs text-white/60">
                {PIN_CATEGORY_META[selectedPin.category].label}
                {selectedCounty ? ` · ${COUNTY_MAP[selectedCounty]?.name ?? selectedCounty}` : ''}
                {selectedPin.region ? ` · ${selectedPin.region}` : ''}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {selectedPin.isApprox && (
                  <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">Approximate</span>
                )}
                {selectedPin.isLegacy && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/70">Legacy pin</span>
                )}
                {siblingIndex >= 0 && siblings.length > 1 && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold tabular-nums text-white/70">
                    {siblingIndex + 1} of {siblings.length}
                  </span>
                )}
              </div>
              {!selectedMasked && selectedPin.notes && (
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/65">{selectedPin.notes}</p>
              )}
            </div>
            <button type="button" aria-label="Close pin details" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10" onClick={() => setSelectedPinId(null)}>
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2">
            {selectedMasked ? (
              <button
                type="button"
                className="min-h-11 flex-1 rounded-full bg-white px-4 text-sm font-bold text-[#141922]"
                onClick={() => setRevealedIds((prev) => [...prev, selectedPin.id])}
              >
                Reveal pin
              </button>
            ) : (
              <button
                type="button"
                aria-pressed={selectedFound}
                className={`flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-sm font-bold ${
                  selectedFound ? 'bg-emerald-500 text-white' : 'bg-white text-[#141922]'
                }`}
                onClick={() => toggleFound(selectedPin)}
              >
                {selectedFound && <Check className="h-4 w-4" aria-hidden />}
                {selectedFound ? 'Found' : 'Mark found'}
              </button>
            )}
            <button
              type="button"
              aria-label={favouriteIds.includes(selectedPin.id) ? 'Remove from favourites' : 'Add to favourites'}
              aria-pressed={favouriteIds.includes(selectedPin.id)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25"
              onClick={() => toggleFavourite(selectedPin.id)}
            >
              <Star className={`h-4.5 w-4.5 ${favouriteIds.includes(selectedPin.id) ? 'fill-amber-400 text-amber-400' : 'text-white/80'}`} aria-hidden />
            </button>
            {siblings.length > 1 && (
              <>
                <button type="button" aria-label="Previous in category" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25" onClick={() => stepSibling(-1)}>
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button type="button" aria-label="Next in category" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25" onClick={() => stepSibling(1)}>
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </>
            )}
          </div>
          {(selectedPin.checklistId || selectedPin.trophyId || selectedPin.isCustom) && (
            <div className="mt-2 flex gap-2">
              {selectedPin.checklistId && (
                <button type="button" className="min-h-11 flex-1 rounded-full border border-white/20 px-3 text-xs font-bold text-white/85" onClick={() => props.onJumpToChecklist(selectedPin.checklistId as string)}>
                  Open in 100% checklist
                </button>
              )}
              {selectedPin.trophyId && (
                <button type="button" className="min-h-11 flex-1 rounded-full border border-white/20 px-3 text-xs font-bold text-white/85" onClick={() => props.onJumpToTrophy(selectedPin.trophyId as string)}>
                  Open trophy
                </button>
              )}
              {selectedPin.isCustom && (
                <button
                  type="button"
                  aria-label="Delete custom pin"
                  className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full border border-rose-400/50 px-3 text-xs font-bold text-rose-300"
                  onClick={() => { props.onDeleteCustomPin(selectedPin.id); setSelectedPinId(null); }}
                >
                  <Trash2 className="h-4 w-4" aria-hidden /> Delete pin
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ---- Custom pin form ---- */}
      {pendingCoords && (
        <div className="absolute inset-0 z-[650]" role="dialog" aria-modal="true" aria-label="Add custom pin">
          <button type="button" aria-label="Dismiss custom pin" className="absolute inset-0 h-full w-full bg-black/35" onClick={() => setPendingCoords(null)} />
          <div className="map-dark-panel map-sheet-in absolute inset-x-0 bottom-0 rounded-t-3xl px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 shadow-2xl">
            <h2 className="text-base font-bold">Add custom pin</h2>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Pin name"
              aria-label="Custom pin name"
              className="mt-3 h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white outline-none placeholder:text-white/50"
            />
            <select
              aria-label="Custom pin category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as MapPinCategory)}
              className="mt-2 h-11 w-full rounded-xl border border-white/20 bg-[#1e2635] px-3 text-sm font-semibold text-white outline-none"
            >
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{PIN_CATEGORY_META[cat].label}</option>
              ))}
            </select>
            <div className="mt-3 flex gap-2">
              <button type="button" className="min-h-11 flex-1 rounded-full bg-white px-4 text-sm font-bold text-[#141922] disabled:opacity-40" disabled={!newTitle.trim()} onClick={submitNewPin}>
                Save pin
              </button>
              <button type="button" className="min-h-11 flex-1 rounded-full border border-white/25 px-4 text-sm font-bold text-white/85" onClick={() => setPendingCoords(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
