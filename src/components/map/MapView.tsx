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
  ChevronDown,
  ChevronLeft,
  ChevronRight,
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
  Search,
  Star,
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
  computeOverlapOffsets,
  CUSTOM_PIN_COLORS,
  CUSTOM_PIN_ICONS,
  DEFAULT_MAP_PINS,
  loadCollectiblePins,
  DRONE_ROUTE_PIN_IDS,
  loadMapPrefs,
  MAP_HEIGHT,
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
import {
  buildGtadbTileUrl,
  buildWorkerQuadtree,
  type ClusterResultItem,
  MAP_TILE_BOUNDS,
  type MapLayerPreset,
  runFilterAndClusterPipeline,
  type WorkerPinRecord,
} from '../../utils/mapPipeline';
import type { BoundingBox, Quadtree } from '../../utils/spatialIndex';
import { prefetchBaseTiles, prefetchRegionAndAdjacentZoom } from '../../utils/tilePrefetch';
import type { ClusterWorkerResponse } from '../../workers/cluster.worker';
import { MapRoutePanel } from './MapRoutePanel';
import {
  CategoryIcon,
  categoryGlyphSvgMarkup,
  drawCategoryGlyph,
  resolveIconCategory,
} from './categoryIcons';
import { MapSidebar } from './MapSidebar';
import { GlassBottomSheet, GlassChip, triggerHaptic } from '../ui/LiquidGlass';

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
const COUNTY_STORAGE_KEY = 'gta6-map-county-v1';
const FILTERS_STORAGE_KEY = 'gta6-map-filters-v1';
const FAVOURITES_STORAGE_KEY = 'gta6-map-favourites-v1';

// Curated first-run default (never an all-on pin carpet); persisted after that.
const CURATED_DEFAULT_CATEGORIES: MapPinCategory[] = [
  'vault', 'small_bank', 'payday', 'gang', 'drone', 'shooting', 'yoga',
  'stunt', 'race', 'garage', 'safehouse', 'secret', 'flamingo', 'underwater',
];

function loadPersistedFilters(): { categories: MapPinCategory[]; hideCompleted: boolean } | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('category');
    if (catParam && PIN_CATEGORY_META[catParam as MapPinCategory]) {
      return { categories: [catParam as MapPinCategory], hideCompleted: false };
    }
    const raw = window.localStorage.getItem(FILTERS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { categories?: string[]; hideCompleted?: boolean };
    if (!Array.isArray(parsed.categories)) return null;
    const categories = parsed.categories.filter(
      (c): c is MapPinCategory => Boolean(PIN_CATEGORY_META[c as MapPinCategory])
    );
    return { categories, hideCompleted: Boolean(parsed.hideCompleted) };
  } catch {
    return null;
  }
}

function loadFavourites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVOURITES_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

// Quick thumb-zone category chips (long-press any chip to solo it)
const CHIP_RAIL_CATEGORIES: MapPinCategory[] = [
  'vault',
  'small_bank',
  'payday',
  'gang',
  'drone',
  'yoga',
  'stunt',
  'garage',
  'weapon',
  'waink',
  'landmark',
  'shop',
  'secret',
];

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

interface GlyphMarkerOptions extends L.CircleMarkerOptions {
  glyphCategory: MapPinCategory;
  glyphDone: boolean;
  glyphMasked: boolean;
}

/**
 * Canvas pin: coloured disc + white ring + original SVG glyph, drawn with
 * cached Path2D strokes on Leaflet's shared canvas renderer. Keeps the
 * 9,011-pin map DOM-free (clustering + canvas) while every single pin shows
 * its category icon at constant screen size. Click/tolerance behaviour is
 * inherited from CircleMarker.
 */
class GlyphCircleMarker extends L.CircleMarker {
  declare options: GlyphMarkerOptions;

  constructor(latlng: L.LatLngExpression, options: GlyphMarkerOptions) {
    super(latlng, options);
  }

  // Leaflet internal: called by the canvas renderer on every redraw.
  _updatePath(): void {
    const renderer = (this as unknown as { _renderer?: { _ctx?: CanvasRenderingContext2D } })
      ._renderer;
    const ctx = renderer?._ctx;
    const point = (this as unknown as { _point?: L.Point })._point;
    if (!ctx || !point) return;
    const r = this.getRadius();
    const { glyphCategory, glyphDone, glyphMasked } = this.options;
    const opacity = this.options.fillOpacity ?? 1;

    ctx.save();
    ctx.globalAlpha = opacity;
    // soft shadow
    ctx.beginPath();
    ctx.arc(point.x, point.y + 1.6, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fill();
    // disc
    ctx.beginPath();
    ctx.arc(point.x, point.y, r, 0, Math.PI * 2);
    ctx.fillStyle = this.options.fillColor ?? '#64748b';
    ctx.fill();
    // white inner ring + dark outer ring
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(point.x, point.y, r + 1.1, 0, Math.PI * 2);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(13,15,23,0.85)';
    ctx.stroke();
    // glyph (or spoiler ?)
    if (glyphMasked) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 ${Math.round(r * 1.15)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', point.x, point.y + 0.5);
    } else if (r >= 6) {
      drawCategoryGlyph(ctx, glyphCategory, point.x, point.y, r * 1.42);
    }
    ctx.restore();

    if (glyphDone) {
      // green check badge, bottom-right
      const br = Math.max(4.2, r * 0.42);
      const bx = point.x + r * 0.78;
      const by = point.y + r * 0.78;
      ctx.save();
      ctx.globalAlpha = Math.min(1, opacity + 0.25);
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fillStyle = '#10b981';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - br * 0.48, by + br * 0.02);
      ctx.lineTo(bx - br * 0.14, by + br * 0.38);
      ctx.lineTo(bx + br * 0.52, by - br * 0.4);
      ctx.lineWidth = Math.max(1.6, br * 0.34);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();
    }
  }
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

const DISTRICT_LABELS: [string, number, number, boolean][] = [
  ['MOREAU', 415, 255, true],
  ['MILLPORT', 488, 295, false],
  ['WANING SANDS', 530, 355, false],
  ['AMBROSIA', 436, 378, true],
  ['BELVILLE', 484, 422, false],
  ['DRAPER ISLAND', 274, 338, false],
  ['PORT GELLHORN', 310, 392, true],
  ['KELLY COUNTY', 370, 420, false],
  ['BUCKSKIN SWAMP', 392, 470, false],
  ['BALSERO', 442, 486, false],
  ['CAPRI', 312, 504, false],
  ['VICE CITY', 494, 514, true],
  ['VCIA', 428, 540, false],
  ['VICE BEACH', 562, 485, false],
  ['OCEAN BEACH', 566, 526, false],
  ['DALTON ISLAND', 568, 560, false],
  ['PEACOCK BAY', 488, 588, false],
  ['WATSON BAY', 370, 622, false],
  ['HAMLET', 428, 616, false],
  ['KEY LENTO', 432, 686, true],
  ['MILE ZERO', 298, 708, true],
];

function getVibrantClusterColor(count: number, dominantColor: string): string {
  // Neutral slate (#64748b shop-heavy clusters) gets vibrant density coloring
  if (dominantColor && dominantColor.toLowerCase() !== '#64748b') return dominantColor;
  if (count >= 20) return '#8b5cf6';
  if (count >= 10) return '#ec4899';
  if (count >= 5) return '#f97316';
  return '#eab308';
}

function getClusterSvgRing(count: number, completedCount: number, size: number, accent: string): string {
  if (count <= 0 || completedCount <= 0) return '';
  const r = size / 2 - 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(1, completedCount / count);
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="position:absolute;inset:0;transform:rotate(-90deg);pointer-events:none;" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="2.5" />
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${pct >= 1 ? '#10b981' : accent}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - pct)}" />
  </svg>`;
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
  const labelLayerRef = useRef<L.LayerGroup | null>(null);
  const vectorLayerRef = useRef<L.SVGOverlay | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const underlayTileLayerRef = useRef<L.TileLayer | null>(null);
  const pinImportRef = useRef<HTMLInputElement>(null);
  const clusterWorkerRef = useRef<Worker | null>(null);
  const fallbackTreeRef = useRef<Quadtree<WorkerPinRecord> | null>(null);
  const queryReqIdRef = useRef(0);
  const cameraTimerRef = useRef<number | null>(null);

  const [prefs, setPrefs] = useState<MapPreferences>(() => loadMapPrefs());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useState<'explore' | 'routes'>('explore');
  const [countyPickerOpen, setCountyPickerOpen] = useState(false);
  const [layersPopoverOpen, setLayersPopoverOpen] = useState(false);
  const [morePopoverOpen, setMorePopoverOpen] = useState(false);

  const [activeCategories, setActiveCategories] = useState<MapPinCategory[]>(
    () => loadPersistedFilters()?.categories ?? CURATED_DEFAULT_CATEGORIES
  );
  const [hideCompleted, setHideCompleted] = useState<boolean>(
    () => loadPersistedFilters()?.hideCompleted ?? false
  );
  const [search, setSearch] = useState('');
  const [topSearchFocused, setTopSearchFocused] = useState(false);
  const [favouriteIds, setFavouriteIds] = useState<string[]>(() => loadFavourites());
  const [addMode, setAddMode] = useState(false);
  const [moveMode, setMoveMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeCounty, setActiveCounty] = useState<string>(() => {
    try {
      const c = new URLSearchParams(window.location.search).get('county');
      if (c && LEONIDA_COUNTIES.some((lc) => lc.id === c)) return c;
      const saved = window.localStorage.getItem(COUNTY_STORAGE_KEY);
      if (saved && LEONIDA_COUNTIES.some((lc) => lc.id === saved)) return saved;
    } catch {
      // ignore
    }
    return 'all';
  });
  const [zoomLevel, setZoomLevel] = useState(0);
  const [viewportBounds, setViewportBounds] = useState<BoundingBox | null>(null);
  const [pipelineOut, setPipelineOut] = useState<{
    singleIds: string[];
    clusters: ClusterResultItem[];
    totalFiltered: number;
    culledCount: number;
    elapsedMs: number;
  }>({ singleIds: [], clusters: [], totalFiltered: 0, culledCount: 0, elapsedMs: 0 });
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
  const [newIcon, setNewIcon] = useState<MapPinCategory>('custom');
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

  // Persist guest filters + favourites across visits
  useEffect(() => {
    try {
      window.localStorage.setItem(
        FILTERS_STORAGE_KEY,
        JSON.stringify({ categories: activeCategories, hideCompleted })
      );
    } catch {
      // ignore quota
    }
  }, [activeCategories, hideCompleted]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(favouriteIds));
    } catch {
      // ignore quota
    }
  }, [favouriteIds]);

  const toggleFavourite = (pinId: string) => {
    setFavouriteIds((prev) =>
      prev.includes(pinId) ? prev.filter((id) => id !== pinId) : [...prev, pinId]
    );
  };

  const [collectiblePins, setCollectiblePins] = useState<MapPinType[]>([]);
  useEffect(() => {
    let alive = true;
    loadCollectiblePins().then((pins) => { if (alive) setCollectiblePins(pins); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  const allPins = useMemo<MapPinType[]>(() => {
    const builtIn = [...DEFAULT_MAP_PINS, ...collectiblePins].map((pin) => {
      const ov = state.pinOverrides[pin.id];
      return ov ? { ...pin, x: ov.x, y: ov.y, isApprox: false } : pin;
    });
    return [...builtIn, ...state.customPins];
  }, [state.pinOverrides, state.customPins, collectiblePins]);

  const isPinSpoilerMasked = (pin: MapPinType) => {
    if (!state.settings.spoilerFree) return false;
    if (revealedSpoilerPinIds.includes(pin.id)) return false;
    if (pin.category === 'secret') return true;
    if (pin.trophyId && state.trophies[pin.trophyId]?.spoilerRevealed === false) return true;
    return false;
  };

  const allPinsById = useMemo(() => {
    const map = new Map<string, MapPinType>();
    for (const p of allPins) map.set(p.id, p);
    return map;
  }, [allPins]);

  const pinCountyMap = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const p of allPins) map.set(p.id, getCountyForPin(p));
    return map;
  }, [allPins]);

  const countyScopedPins = useMemo(() => {
    if (activeCounty === 'all') return allPins;
    return allPins.filter((p) => pinCountyMap.get(p.id) === activeCounty);
  }, [allPins, activeCounty, pinCountyMap]);

  const activeCountyDef = useMemo(
    () => (activeCounty === 'all' ? null : LEONIDA_COUNTIES.find((c) => c.id === activeCounty) ?? null),
    [activeCounty]
  );

  // Pre-flattened records sent to the Web Worker once per dataset/completion update
  const workerPins = useMemo<WorkerPinRecord[]>(() => {
    return allPins.map((pin) => {
      const done = isPinCompleted(pin, state);
      const meta = PIN_CATEGORY_META[pin.category];
      const masked = isPinSpoilerMasked(pin);
      const searchText = masked
        ? `${pin.region ?? ''} ${meta.label}`.toLowerCase()
        : `${pin.title} ${pin.region ?? ''} ${pin.notes ?? ''} ${meta.label}`.toLowerCase();
      return {
        id: pin.id,
        x: pin.x,
        y: pin.y,
        category: pin.category,
        county: pinCountyMap.get(pin.id) ?? null,
        completed: done,
        searchText,
        color: done ? '#10b981' : safeHexColor(pin.color, meta.color),
      };
    });
  }, [allPins, state, pinCountyMap, revealedSpoilerPinIds]);

  const countyCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allPins.length };
    const doneCounts: Record<string, number> = { all: 0 };
    for (const c of LEONIDA_COUNTIES) {
      counts[c.id] = 0;
      doneCounts[c.id] = 0;
    }
    for (const wp of workerPins) {
      if (wp.completed) doneCounts.all += 1;
      if (wp.county) {
        counts[wp.county] = (counts[wp.county] ?? 0) + 1;
        if (wp.completed) doneCounts[wp.county] = (doneCounts[wp.county] ?? 0) + 1;
      }
    }
    return { total: counts, done: doneCounts };
  }, [allPins.length, workerPins]);

  // Spawn dedicated module Web Worker for off-thread Quadtree culling + clustering
  useEffect(() => {
    fallbackTreeRef.current = buildWorkerQuadtree(workerPins);
    if (typeof Worker === 'undefined') return;
    let worker = clusterWorkerRef.current;
    if (!worker) {
      try {
        worker = new Worker(new URL('../../workers/cluster.worker.ts', import.meta.url), {
          type: 'module',
        });
        worker.onmessage = (ev: MessageEvent<ClusterWorkerResponse>) => {
          const data = ev.data;
          if (!data || data.type !== 'RESULT') return;
          if (data.requestId !== queryReqIdRef.current) return;
          setPipelineOut(data.result);
        };
        clusterWorkerRef.current = worker;
      } catch {
        return;
      }
    }
    worker.postMessage({ type: 'LOAD_PINS', version: Date.now(), pins: workerPins });
  }, [workerPins]);

  useEffect(() => {
    return () => {
      clusterWorkerRef.current?.terminate();
      clusterWorkerRef.current = null;
    };
  }, []);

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

  // Focus a pin cleanly above the mobile bottom sheet (~27% from top instead of hidden behind sheet)
  const focusPinAboveSheet = (pin: MapPinType, targetZoom: number, duration = 0.45) => {
    const map = mapRef.current;
    if (!map) return;
    const z = Math.max(0, Math.min(5, targetZoom));
    const containerH = containerRef.current?.clientHeight ?? 600;
    const latLng = toLatLng(pin.x, pin.y);
    const pinPt = map.project(latLng, z);
    const shiftedCenter = map.unproject([pinPt.x, pinPt.y + Math.round(containerH * 0.21)], z);
    map.flyTo(shiftedCenter, z, { duration });
  };

  useEffect(() => {
    if (!mapCtxMenu) return;
    const close = () => setMapCtxMenu(null);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [mapCtxMenu]);

  // Initialize Leaflet map with smooth finger-centered pinch, inertia & progressive underlay
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const bounds: L.LatLngBoundsExpression = [
      [0, 0],
      [MAP_HEIGHT, MAP_WIDTH],
    ];
    const canvasRenderer = L.canvas({ padding: 0.5, tolerance: 8 });
    // Leaflet race: a queued canvas redraw can run after _destroyContainer()
    // deletes _ctx (fast tab switch/unmount), throwing "reading 'clearRect'".
    // Guard the internal redraw path so post-teardown frames are no-ops.
    // This renderer is also the map default (preferCanvas), so county/route
    // vector layers share the guard — a separate default renderer was the
    // unguarded source of the flake.
    const rendererInternals = canvasRenderer as unknown as {
      _ctx?: CanvasRenderingContext2D;
      _redraw?: () => void;
    };
    const origRedraw = rendererInternals._redraw?.bind(canvasRenderer);
    if (origRedraw) {
      rendererInternals._redraw = () => {
        if (!rendererInternals._ctx) return;
        origRedraw();
      };
    }
    const map = L.map(containerRef.current, {
      renderer: canvasRenderer,
      crs: L.CRS.Simple,
      minZoom: 0,
      maxZoom: 5,
      zoomSnap: 0.5,
      zoomDelta: 1,
      touchZoom: true,
      doubleClickZoom: true,
      inertia: true,
      inertiaDeceleration: 2600,
      inertiaMaxSpeed: 1800,
      wheelDebounceTime: 25,
      wheelPxPerZoomLevel: 90,
      bounceAtZoomLimits: true,
      preferCanvas: true,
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
        if (!b) return OCEAN_TILE_DATA_URI;
        const rowsAtZ = 4 * Math.pow(2, z);
        const fileCol = coords.x;
        const fileRow = rowsAtZ + coords.y;
        if (fileCol < b.minX || fileCol > b.maxX || fileRow < b.minY || fileRow > b.maxY) {
          return OCEAN_TILE_DATA_URI;
        }
        return buildGtadbTileUrl(import.meta.env.BASE_URL, z, fileRow, fileCol);
      }
    }

    // Progressive low-res z=0..1 underlay guarantees zero blank ocean flashes during fast pinch/zoom
    const underlayTileLayer = new GtadbTileLayer('', {
      tileSize: 256,
      minZoom: 0,
      maxZoom: 5,
      minNativeZoom: 0,
      maxNativeZoom: 1,
      noWrap: true,
      bounds,
      keepBuffer: 6,
      updateWhenZooming: true,
      updateWhenIdle: false,
      zIndex: 150,
      className: 'gta6-raster-base gta6-underlay',
    }).addTo(map);

    const tileLayer = new GtadbTileLayer('', {
      tileSize: 256,
      minZoom: 0,
      maxZoom: 5,
      minNativeZoom: 0,
      maxNativeZoom: 5,
      noWrap: true,
      bounds,
      keepBuffer: 10,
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

    // Crisp infinite-sharp SVG coordinate grid + zoom-tiered district labels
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
        sectorMarkup += `<text x="${sx}" y="${sy}" font-family="-apple-system, BlinkMacSystemFont, sans-serif" font-size="5.5" font-weight="700" fill="rgba(241,245,249,0.44)" stroke="rgba(15,23,42,0.52)" stroke-width="1.2" paint-order="stroke">${rowLetters[r]}${c + 1}</text>`;
      }
    }
    svgEl.innerHTML = `<g class="gta6-grid-lines">${gridMarkup}</g><g class="gta6-sector-marks">${sectorMarkup}</g>`;

    const vecOverlay = L.svgOverlay(svgEl, bounds, { interactive: false, opacity: 0.9 }).addTo(map);
    const labelLayer = L.layerGroup().addTo(map);
    const countyLayer = L.layerGroup().addTo(map);
    const routeLayer = L.layerGroup().addTo(map);
    const measureLayer = L.layerGroup().addTo(map);
    const markerLayer = L.layerGroup().addTo(map);

    let restoredCamera = false;
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const urlZ = Number(urlParams.get('z'));
      const urlX = Number(urlParams.get('x'));
      const urlY = Number(urlParams.get('y'));
      if (
        urlParams.get('z') !== null &&
        Number.isFinite(urlZ) && Number.isFinite(urlX) && Number.isFinite(urlY)
      ) {
        map.setView(
          [
            Math.max(0, Math.min(MAP_HEIGHT, MAP_HEIGHT - urlY)),
            Math.max(0, Math.min(MAP_WIDTH, urlX)),
          ],
          Math.max(0, Math.min(5, urlZ)),
          { animate: false }
        );
        restoredCamera = true;
      }
    } catch {
      // ignore bad deep-link camera
    }
    try {
      const savedCam = restoredCamera ? null : window.localStorage.getItem('gta6-map-camera-v1');
      if (savedCam && !new URLSearchParams(window.location.search).get('pin')) {
        const parsed = JSON.parse(savedCam) as { lat?: number; lng?: number; zoom?: number };
        if (
          typeof parsed.lat === 'number' && Number.isFinite(parsed.lat) &&
          typeof parsed.lng === 'number' && Number.isFinite(parsed.lng) &&
          typeof parsed.zoom === 'number' && Number.isFinite(parsed.zoom)
        ) {
          const clampedLat = Math.max(0, Math.min(MAP_HEIGHT, parsed.lat));
          const clampedLng = Math.max(0, Math.min(MAP_WIDTH, parsed.lng));
          const clampedZ = Math.max(0, Math.min(5, parsed.zoom));
          map.setView([clampedLat, clampedLng], clampedZ, { animate: false });
          restoredCamera = true;
        }
      }
    } catch {
      // ignore corrupted camera cache
    }
    if (!restoredCamera) {
      map.fitBounds(ISLAND_FIT_BOUNDS);
    }

    const syncViewportBounds = () => {
      const b = map.getBounds();
      setViewportBounds({
        minX: b.getWest(),
        maxX: b.getEast(),
        minY: MAP_HEIGHT - b.getNorth(),
        maxY: MAP_HEIGHT - b.getSouth(),
      });
    };

    const zNow = map.getZoom();
    setZoomLevel(zNow);
    syncViewportBounds();

    // Warm base z=0..1 island tiles during idle time
    prefetchBaseTiles(import.meta.env.BASE_URL);

    const persistCamera = () => {
      const c = map.getCenter();
      const b = map.getBounds();
      const z = map.getZoom();
      setMapCenterCoords({ x: c.lng, y: MAP_HEIGHT - c.lat });
      const logicalBounds = {
        minX: b.getWest(),
        maxX: b.getEast(),
        minY: MAP_HEIGHT - b.getNorth(),
        maxY: MAP_HEIGHT - b.getSouth(),
      };
      setViewportBounds(logicalBounds);

      if (cameraTimerRef.current !== null) window.clearTimeout(cameraTimerRef.current);
      cameraTimerRef.current = window.setTimeout(() => {
        try {
          window.localStorage.setItem(
            'gta6-map-camera-v1',
            JSON.stringify({ lat: c.lat, lng: c.lng, zoom: z })
          );
          const url = new URL(window.location.href);
          url.searchParams.set('z', z.toFixed(1));
          url.searchParams.set('x', String(Math.round(c.lng)));
          url.searchParams.set('y', String(Math.round(MAP_HEIGHT - c.lat)));
          window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
        } catch {
          // ignore quota errors
        }
        prefetchRegionAndAdjacentZoom(import.meta.env.BASE_URL, logicalBounds, z);
      }, 180);
    };

    map.on('zoomend', () => {
      setZoomLevel(map.getZoom());
      persistCamera();
    });
    map.on('moveend', persistCamera);

    // One-hand double-tap-and-drag vertical zoom (Google / Apple Maps gesture)
    const el = containerRef.current;
    let lastTapTime = 0;
    let lastTapX = 0;
    let lastTapY = 0;
    let dtDragging = false;
    let dtActive = false;
    let dtStartY = 0;
    let dtStartZoom = 0;
    let dtAnchor: L.LatLng | null = null;

    const onTouchStart = (ev: TouchEvent) => {
      if (ev.touches.length !== 1) {
        dtActive = false;
        if (dtDragging) {
          dtDragging = false;
          map.dragging.enable();
        }
        return;
      }
      const target = ev.target as HTMLElement | null;
      if (target?.closest('button, a, input, select, textarea, .gta6-map-pin-wrapper')) return;
      const t = ev.touches[0];
      const now = Date.now();
      const dt = now - lastTapTime;
      const dist = Math.hypot(t.clientX - lastTapX, t.clientY - lastTapY);
      if (dt > 40 && dt < 320 && dist < 30) {
        const rect = el.getBoundingClientRect();
        dtActive = true;
        dtDragging = false;
        dtStartY = t.clientY;
        dtStartZoom = map.getZoom();
        dtAnchor = map.containerPointToLatLng([t.clientX - rect.left, t.clientY - rect.top]);
        lastTapTime = 0;
      } else {
        lastTapTime = now;
        lastTapX = t.clientX;
        lastTapY = t.clientY;
        dtActive = false;
      }
    };

    const onTouchMove = (ev: TouchEvent) => {
      if (!dtActive || !dtAnchor || ev.touches.length !== 1) return;
      const dy = ev.touches[0].clientY - dtStartY;
      if (!dtDragging && Math.abs(dy) < 6) return;
      if (!dtDragging) {
        dtDragging = true;
        map.dragging.disable();
      }
      ev.preventDefault();
      const nextZoom = Math.max(0, Math.min(5, dtStartZoom + dy * 0.014));
      map.setZoomAround(dtAnchor, nextZoom, { animate: false });
    };

    const onTouchEnd = () => {
      if (dtDragging) {
        dtDragging = false;
        map.dragging.enable();
      }
      dtActive = false;
      dtAnchor = null;
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });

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
    underlayTileLayerRef.current = underlayTileLayer;
    tileLayerRef.current = tileLayer;
    vectorLayerRef.current = vecOverlay;
    labelLayerRef.current = labelLayer;
    countyLayerRef.current = countyLayer;
    routeLayerRef.current = routeLayer;
    measureLayerRef.current = measureLayer;
    markerLayerRef.current = markerLayer;
    canvasRendererRef.current = canvasRenderer;

    const ro = new ResizeObserver(() => {
      if (mapRef.current) mapRef.current.invalidateSize({ animate: false });
    });
    ro.observe(el);

    return () => {
      if (cameraTimerRef.current !== null) window.clearTimeout(cameraTimerRef.current);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
      ro.disconnect();
      // Tear down canvas layers before map.remove(): Leaflet's canvas renderer
      // schedules redraws via rAF; if the map is removed first, a pending redraw
      // dereferences an undefined 2d context ("reading 'clearRect'") — seen as a
      // flaky pageerror on fast bottom-tab switches (Firefox mobile E2E).
      try {
        map.stop();
        map.off();
        markerLayer.clearLayers();
        routeLayer.clearLayers();
        measureLayer.clearLayers();
        countyLayer.clearLayers();
        canvasRenderer.remove();
      } catch {
        // ignore teardown races
      }
      mapRef.current = null;
      underlayTileLayerRef.current = null;
      tileLayerRef.current = null;
      vectorLayerRef.current = null;
      labelLayerRef.current = null;
      countyLayerRef.current = null;
      routeLayerRef.current = null;
      measureLayerRef.current = null;
      markerLayerRef.current = null;
      canvasRendererRef.current = null;
      try {
        map.stop();
        map.remove();
      } catch {
        // ignore Leaflet unmount race if mid-animation
      }
    };
  }, []);

  // Invalidate map size on fullscreen or sidebar toggle
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (mapRef.current) mapRef.current.invalidateSize({ animate: false });
    }, 120);
    if (!fullscreen) return () => window.clearTimeout(t);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreen, sidebarOpen]);

  // Run off-thread worker query (with instant sync fallback) on filter/viewport/zoom changes
  const shouldCluster =
    prefs.clustering && !moveMode && routeOrderedPins.length === 0 && zoomLevel < 3;
  useEffect(() => {
    const query = {
      activeCategories,
      activeCounty,
      hideCompleted,
      searchQuery: search,
      viewportBounds: shouldCluster ? null : viewportBounds,
      zoomLevel,
      clusterEnabled: shouldCluster,
    };
    const reqId = (queryReqIdRef.current += 1);
    const worker = clusterWorkerRef.current;
    if (worker) {
      worker.postMessage({ type: 'QUERY', requestId: reqId, query });
      return;
    }
    const result = runFilterAndClusterPipeline(workerPins, fallbackTreeRef.current, query);
    setPipelineOut(result);
  }, [activeCategories, activeCounty, hideCompleted, search, viewportBounds, zoomLevel, shouldCluster, workerPins]);

  // Handle deep-link or "Show on Map" pin focus
  useEffect(() => {
    if (!focusedPinId || !mapRef.current) return;
    const pin = allPinsById.get(focusedPinId);
    if (pin) {
      setActiveCategories((prev) => (prev.includes(pin.category) ? prev : [...prev, pin.category]));
      setHideCompleted(false);
      setSelectedPinId(pin.id);
      focusPinAboveSheet(pin, 4, 0.55);
    }
    onClearFocusedPin?.();
  }, [focusedPinId, allPinsById, onClearFocusedPin]);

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

  // Base Style + Zoom-Tiered SVG Grid/District Labels
  useEffect(() => {
    const tileContainer = tileLayerRef.current?.getContainer();
    const underlayContainer = underlayTileLayerRef.current?.getContainer();
    const vecOverlay = vectorLayerRef.current;
    if (!vecOverlay) return;

    const filter = getBaseFilter(prefs.baseStyle, zoomLevel);
    if (tileContainer) tileContainer.style.filter = filter;
    if (underlayContainer) underlayContainer.style.filter = filter;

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
    const gridGroup = vecEl?.querySelector('.gta6-grid-lines') as SVGElement | null;
    const sectorGroup = vecEl?.querySelector('.gta6-sector-marks') as SVGElement | null;

    const setOp = (node: SVGElement | null | undefined, visible: boolean) => {
      if (!node) return;
      node.style.transition = 'opacity 0.2s ease';
      node.style.opacity = visible ? '1' : '0';
    };
    setOp(gridGroup, zoomLevel >= 1.5);
    setOp(sectorGroup, zoomLevel >= 1.5 && zoomLevel < 3.5);

    // Fixed screen-size HTML district labels by zoom tier (never giant scaled SVG text!)
    const lblLayer = labelLayerRef.current;
    if (lblLayer) {
      lblLayer.clearLayers();
      if (prefs.showGrid && zoomLevel < 3.5) {
        for (const [text, lx, ly, isMajor] of DISTRICT_LABELS) {
          if (!isMajor && zoomLevel < 1.5) continue;
          const icon = L.divIcon({
            className: 'gta6-map-pin-wrapper',
            html: `<div style="
              pointer-events:none;white-space:nowrap;transform:translate(-50%,-50%);
              font-size:${isMajor ? 10.5 : 9.5}px;font-weight:800;letter-spacing:0.06em;
              color:#f8fafc;
              text-shadow:0 1px 3px rgba(5,8,17,0.95), 0 0 2px rgba(5,8,17,0.95);
              opacity:${isMajor ? 0.96 : 0.84};
            ">${text}</div>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0],
          });
          L.marker(toLatLng(lx, ly), { icon, interactive: false, zIndexOffset: -100 }).addTo(lblLayer);
        }
      }
    }
  }, [zoomLevel, prefs.baseStyle, prefs.showGrid]);

  // Deep-link category isolation (?category=flamingo) mirrors solo state
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (activeCategories.length === 1) {
        url.searchParams.set('category', activeCategories[0]);
      } else {
        url.searchParams.delete('category');
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // ignore
    }
  }, [activeCategories]);

  // Sync activeCounty inverse-dim boundary mask, persistence, prefetch & URL ?county=
  useEffect(() => {
    const layer = countyLayerRef.current;
    const map = mapRef.current;
    try {
      const url = new URL(window.location.href);
      if (activeCounty === 'all') {
        url.searchParams.delete('county');
        window.localStorage.removeItem(COUNTY_STORAGE_KEY);
      } else {
        url.searchParams.set('county', activeCounty);
        window.localStorage.setItem(COUNTY_STORAGE_KEY, activeCounty);
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // ignore
    }
    if (!layer || !map) return;
    layer.clearLayers();
    if (activeCounty === 'all') return;
    const county = LEONIDA_COUNTIES.find((c) => c.id === activeCounty);
    if (!county) return;
    const hole = county.polygon.map(([px, py]) => toLatLng(px, py));
    // Inverse world-dim polygon with hole cut out for the active county
    const outerRing: L.LatLngExpression[] = [
      [MAP_HEIGHT + 240, -240],
      [MAP_HEIGHT + 240, MAP_WIDTH + 240],
      [-240, MAP_WIDTH + 240],
      [-240, -240],
    ];
    L.polygon([outerRing, hole], {
      stroke: false,
      fillColor: '#050811',
      fillOpacity: 0.44,
      interactive: false,
    }).addTo(layer);
    L.polygon(hole, {
      color: county.color,
      weight: 2.5,
      dashArray: '6 5',
      fillColor: county.color,
      fillOpacity: 0.05,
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
    prefetchRegionAndAdjacentZoom(import.meta.env.BASE_URL, b, 2);
  }, [activeCounty]);

  // Render Canvas-first pins + SVG completion-ring cluster badges from worker output
  useEffect(() => {
    const layer = markerLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const { singleIds, clusters, totalFiltered, culledCount, elapsedMs } = pipelineOut;
    const singles: MapPinType[] = [];
    for (let i = 0; i < singleIds.length; i++) {
      const p = allPinsById.get(singleIds[i]);
      if (p) singles.push(p);
    }

    // Expose live metrics for headless Chrome perf proof
    try {
      (window as Window & { __gta6MapMetrics?: Record<string, unknown> }).__gta6MapMetrics = {
        pinCount: allPins.length,
        totalFiltered,
        culledCount,
        clusterCount: clusters.length,
        singleCount: singles.length,
        lastPipelineMs: Number(elapsedMs.toFixed(2)),
        renderMode: moveMode || routeOrderedPins.length > 0 ? 'dom' : 'canvas',
        zoomLevel,
        activeCounty,
      };
    } catch {
      // ignore
    }

    // 1) Density-tiered cluster badges with completion arc ring
    for (const cl of clusters) {
      const count = cl.count;
      const size = count >= 20 ? 34 : count >= 10 ? 30 : count >= 5 ? 27 : 24;
      const ringHtml = getClusterSvgRing(count, cl.completedCount, size, '#34d399');
      // Dark count badge with white ring; dominant category colour as accent edge
      const accent = getVibrantClusterColor(count, cl.dominantColor);
      const bg = 'rgba(13,15,23,0.88)';
      const textCol = '#ffffff';
      const icon = L.divIcon({
        className: 'gta6-map-pin-wrapper',
        html: `<div style="
          position:relative;width:${size}px;height:${size}px;border-radius:9999px;
          background:${bg};color:${textCol};
          border:2px solid rgba(255,255,255,0.9);
          box-shadow:0 4px 12px rgba(0,0,0,0.45), 0 0 0 2px ${accent};
          display:flex;align-items:center;justify-content:center;
          font-size:${count >= 20 ? 12 : 11}px;font-weight:800;
          cursor:pointer;
        ">${ringHtml}<span style="position:relative;z-index:1;">${count}</span></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });
      const marker = L.marker(toLatLng(cl.x, cl.y), { icon, zIndexOffset: 200 });
      marker.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        mapRef.current?.flyTo(toLatLng(cl.x, cl.y), Math.min(5, Math.max(3, zoomLevel + 1.5)), {
          duration: 0.4,
        });
      });
      marker.addTo(layer);
    }

    // 2) Canvas-first individual pins (DOM divIcon only for selected, route stops, or moveMode)
    const offsets = computeOverlapOffsets(singles, zoomLevel, prefs.separateOverlaps && !moveMode);
    const rawBase = zoomLevel >= 3.5 ? 22 : zoomLevel >= 2 ? 17 : 13;
    const baseSize = Math.round(rawBase * prefs.markerScale);
    const showCompactLabels = prefs.baseStyle !== 'day' && zoomLevel >= 4 && !moveMode;
    let labelBudget = 28;

    for (const pin of singles) {
      const done = isPinCompleted(pin, state);
      const routeNum = routeOrderIndex.get(pin.id);
      const routeDone = routeCompletedIds.includes(pin.id);
      const isNextStop = pin.id === nextRouteStopId;
      const isSelected = selectedPinId === pin.id;
      const meta = PIN_CATEGORY_META[pin.category];
      const baseColor = safeHexColor(pin.color, meta.color);
      const color = isNextStop
        ? '#f43f5e'
        : routeNum
          ? routeDone
            ? '#10b981'
            : '#7c3aed'
          : baseColor;
      const pinScale = pin.scale ?? 1;
      const size = Math.round((isSelected ? baseSize + 6 : routeNum ? baseSize + 4 : baseSize) * pinScale);
      const masked = isPinSpoilerMasked(pin);
      const displayTitle = masked ? 'Hidden Pin (Spoiler-Free)' : pin.title;
      const [dx, dy] = offsets.get(pin.id) ?? [pin.x, pin.y];
      const needsDom = moveMode || isSelected || isNextStop || Boolean(routeNum);

      if (!needsDom && canvasRendererRef.current) {
        const cm = new GlyphCircleMarker(toLatLng(dx, dy), {
          renderer: canvasRendererRef.current,
          radius: Math.max(6.5, size / 2),
          fillColor: color,
          fillOpacity: (done ? 0.62 : 0.97) * prefs.markerOpacity,
          color: '#0d0f17',
          weight: 1.6,
          glyphCategory: resolveIconCategory(pin.icon, pin.category),
          glyphDone: done,
          glyphMasked: masked,
        });
        if (showCompactLabels && labelBudget > 0) {
          labelBudget -= 1;
          const tooltipEl = document.createElement('span');
          tooltipEl.textContent = displayTitle;
          cm.bindTooltip(tooltipEl, {
            direction: 'top',
            offset: [0, -8],
            permanent: true,
            className: 'gta6-pin-tooltip gta6-pin-tooltip-compact',
          });
        }
        cm.on('click', (ev) => {
          L.DomEvent.stopPropagation(ev);
          setSelectedPinId(pin.id);
          focusPinAboveSheet(pin, Math.max(zoomLevel, 3), 0.4);
        });
        cm.addTo(layer);
        continue;
      }

      const shape: MapPinShape = routeNum ? 'circle' : pin.shape ?? 'circle';
      const borderRadius = shape === 'circle' ? '9999px' : shape === 'square' ? '7px' : '4px';
      const transform = shape === 'diamond' ? 'rotate(45deg)' : 'none';
      const innerTransform = shape === 'diamond' ? 'rotate(-45deg)' : 'none';

      const glyphHtml = routeNum
        ? `<span style="transform:${innerTransform};line-height:1;">${escapeHtml(routeDone ? '✓' : String(routeNum))}</span>`
        : masked
          ? `<span style="transform:${innerTransform};line-height:1;">?</span>`
          : `<span style="transform:${innerTransform};line-height:1;display:flex;">${categoryGlyphSvgMarkup(resolveIconCategory(pin.icon, pin.category), Math.max(11, Math.round(size * 0.72)))}</span>${done ? '<span aria-hidden="true" style="position:absolute;right:-3px;bottom:-3px;width:11px;height:11px;border-radius:9999px;background:#10b981;border:1.5px solid #fff;display:flex;align-items:center;justify-content:center;"><svg width="7" height="7" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' : ''}`;

      const icon = L.divIcon({
        className: 'gta6-map-pin-wrapper',
        html: `<div style="
          position:relative;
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
          opacity:${(done && !routeNum ? 0.72 : routeDone ? 0.6 : 1) * prefs.markerOpacity};
          cursor:${moveMode ? 'grab' : 'pointer'};
        }">${glyphHtml}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker(toLatLng(moveMode ? pin.x : dx, moveMode ? pin.y : dy), {
        icon,
        draggable: moveMode,
        title: displayTitle,
        zIndexOffset: isSelected ? 1000 : isNextStop ? 900 : routeNum ? 500 : 100,
      });

      if (showCompactLabels && (isSelected || labelBudget > 0)) {
        if (!isSelected) labelBudget -= 1;
        const tooltipEl = document.createElement('span');
        tooltipEl.textContent = displayTitle;
        marker.bindTooltip(tooltipEl, {
          direction: 'top',
          offset: [0, -(size / 2 + 2)],
          permanent: true,
          className: 'gta6-pin-tooltip gta6-pin-tooltip-compact',
        });
      }

      marker.on('click', (ev) => {
        L.DomEvent.stopPropagation(ev);
        setSelectedPinId(pin.id);
        focusPinAboveSheet(pin, Math.max(zoomLevel, 3), 0.4);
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
    pipelineOut,
    allPins.length,
    allPinsById,
    state,
    selectedPinId,
    moveMode,
    zoomLevel,
    activeCounty,
    prefs.baseStyle,
    prefs.separateOverlaps,
    prefs.markerScale,
    prefs.markerOpacity,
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
    mapRef.current?.fitBounds(ISLAND_FIT_BOUNDS);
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
          focusPinAboveSheet(upcoming, Math.max(zoomLevel, 3), 0.5);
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
    activeCategories.length !== CURATED_DEFAULT_CATEGORIES.length ||
    !CURATED_DEFAULT_CATEGORIES.every((c) => activeCategories.includes(c)) ||
    hideCompleted ||
    search.trim().length > 0 ||
    routeOrderedPins.length > 0 ||
    measurePts.length > 0;

  const remainingRouteCount = routeOrderedPins.filter((p) => !routeCompletedIds.includes(p.id)).length;
  const selectedMasked = selectedPin ? isPinSpoilerMasked(selectedPin) : false;
  const selectedWorld = selectedPin ? toGtadbWorldCoords(selectedPin.x, selectedPin.y) : null;
  const selectedIsFavourite = selectedPin ? favouriteIds.includes(selectedPin.id) : false;

  // Prev/next within category (county-scoped, south-to-north sweep order)
  const categorySiblings = selectedPin
    ? countyScopedPins
        .filter((p) => p.category === selectedPin.category)
        .sort((a, b) => b.y - a.y || a.x - b.x)
    : [];
  const siblingIndex = selectedPin
    ? categorySiblings.findIndex((p) => p.id === selectedPin.id)
    : -1;
  const goToSibling = (dir: 1 | -1) => {
    if (categorySiblings.length === 0 || siblingIndex < 0) return;
    const next =
      categorySiblings[
        (siblingIndex + dir + categorySiblings.length) % categorySiblings.length
      ];
    triggerHaptic('light');
    setSelectedPinId(next.id);
    focusPinAboveSheet(next, Math.max(zoomLevel, 3.5), 0.45);
  };

  // Persistent top search suggestions (category + county subtitle)
  const topSearchMatches = (() => {
    const q = search.trim().toLowerCase();
    if (!q || !topSearchFocused) return [];
    const out: MapPinType[] = [];
    for (let i = 0; i < countyScopedPins.length && out.length < 8; i++) {
      const pin = countyScopedPins[i];
      if (isPinSpoilerMasked(pin)) continue;
      const haystack =
        `${pin.title} ${pin.region ?? ''} ${PIN_CATEGORY_META[pin.category].label}`.toLowerCase();
      if (haystack.includes(q)) out.push(pin);
    }
    return out;
  })();

  return (
    <div
      className={
        fullscreen
          ? 'fixed inset-0 z-[70] bg-[#2f90ae] flex flex-row'
          : 'relative flex flex-row rounded-[28px] overflow-hidden border border-[var(--glass-border)] shadow-[var(--glass-shadow)] h-[calc(100dvh-10.75rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-[260px]'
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

      {/* Left-Docked 296px Sidebar (Desktop) / GlassBottomSheet (Mobile) */}
      <MapSidebar
        open={sidebarOpen}
        onToggleOpen={() => setSidebarOpen((v) => !v)}
        mode={sidebarMode}
        onModeChange={(m) => setSidebarMode(m)}
        routeRemainingCount={remainingRouteCount}
        allPins={allPins}
        scopedPins={countyScopedPins}
        activeCountyLabel={activeCountyDef ? activeCountyDef.name.replace(' / Lummox', '') : null}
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
        onApplyPreset={(preset: MapLayerPreset) => {
          setActiveCategories(preset.categories === 'all' ? ALL_CATEGORIES : [...preset.categories]);
          setHideCompleted(Boolean(preset.hideCompleted));
          onNotify('Layer preset applied', preset.label, 'info');
        }}
        onShowAll={() => setActiveCategories(ALL_CATEGORIES)}
        onHideAll={() => setActiveCategories([])}
        onShowOnly={(cat) => {
          setActiveCategories([cat]);
          onNotify('Layer soloed', `${PIN_CATEGORY_META[cat].short} — tap All to reset`, 'info');
        }}
        onAddCategoryToRoute={handleAddCategoryToRoute}
        onCopyCategoryLink={(cat) =>
          copyShareLink({ category: cat }, `Isolated ${PIN_CATEGORY_META[cat].label}`)
        }
        onSelectSearchResult={(pin) => {
          // Find-it loop: isolate category, fly to pin, open detail sheet
          setActiveCategories([pin.category]);
          setSearch('');
          setTopSearchFocused(false);
          setSelectedPinId(pin.id);
          focusPinAboveSheet(pin, 4, 0.5);
          setSidebarOpen(false);
        }}
        onApplyFilterSet={(categories: MapPinCategory[], hide: boolean) => {
          setActiveCategories(categories);
          setHideCompleted(hide);
          onNotify('Filter set applied', `${categories.length} layers`, 'info');
        }}
        onTogglePinDone={handleTogglePinDone}
        onStartPlaceCustomInCategory={(cat) => {
          setNewCategory(cat);
          setAddMode(true);
          onNotify('Tap anywhere on the map', `Places a new ${PIN_CATEGORY_META[cat].short} pin.`, 'info');
          setSidebarOpen(false);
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

        {/* Top-Left Controls: Layers Trigger + County Picker Pill */}
        <div className="absolute top-3 left-3 z-[460] flex items-center gap-2 max-w-[calc(100%-64px)]">
          {!sidebarOpen && (
            <button
              onClick={() => {
                triggerHaptic('light');
                setSidebarOpen(true);
              }}
              className="shrink-0 flex items-center gap-1.5 liquid-glass-dock rounded-full px-3.5 py-2 min-h-[44px] text-xs font-semibold text-[var(--text-primary)] active:scale-95 transition"
            >
              <Layers className="h-4 w-4 text-[var(--accent-primary-ink)]" />
              Layers
            </button>
          )}

          <button
            onClick={() => {
              triggerHaptic('light');
              setCountyPickerOpen(true);
            }}
            aria-label="Select county filter"
            className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-2 min-h-[44px] text-xs font-semibold transition active:scale-95 ${
              activeCountyDef
                ? 'text-white border border-white/40 shadow-lg'
                : 'liquid-glass-dock text-[var(--text-primary)]'
            }`}
            style={activeCountyDef ? { backgroundColor: activeCountyDef.color } : undefined}
          >
            {activeCountyDef ? (
              <span className="h-2 w-2 rounded-full bg-white/90 shrink-0" />
            ) : (
              <MapPin className="h-3.5 w-3.5 text-[var(--accent-secondary-ink)] shrink-0" />
            )}
            <span className="truncate max-w-[125px]">
              {activeCountyDef ? activeCountyDef.name.replace(' / Lummox', '') : 'All Counties'}
            </span>
            <span className="text-[11px] tabular-nums opacity-85">
              {countyCounts.total[activeCounty] ?? allPins.length}
            </span>
            {activeCountyDef ? (
              <span
                role="button"
                aria-label="Clear county filter"
                onClick={(ev) => {
                  ev.stopPropagation();
                  triggerHaptic('light');
                  setActiveCounty('all');
                  recenterMap();
                }}
                className="ml-0.5 rounded-full bg-black/25 p-0.5 hover:bg-black/40"
              >
                <X className="h-3 w-3" />
              </span>
            ) : (
              <ChevronDown className="h-3.5 w-3.5 opacity-70 shrink-0" />
            )}
          </button>
        </div>

        {/* Persistent top search: live suggestions, tap = isolate + fly + detail */}
        <div className="absolute top-[64px] inset-x-3 z-[458]">
          <label className="relative flex items-center liquid-glass-dock rounded-full">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setTopSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setTopSearchFocused(false), 180)}
              aria-label="Search places and categories"
              placeholder={`Search ${countyScopedPins.length} places…`}
              className="w-full rounded-full bg-transparent pl-10 pr-11 py-2.5 min-h-[44px] text-xs outline-none placeholder:text-[var(--text-muted)] text-[var(--text-primary)]"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-1 flex h-11 w-11 items-center justify-center text-[var(--text-muted)]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          {topSearchMatches.length > 0 && (
            <div className="mt-1.5 overflow-hidden rounded-3xl liquid-glass-sheet divide-y divide-[var(--border-hairline)] shadow-2xl">
              {topSearchMatches.map((pin) => {
                const meta = PIN_CATEGORY_META[pin.category];
                const done = isPinCompleted(pin, state);
                return (
                  <button
                    key={pin.id}
                    onClick={() => {
                      setActiveCategories([pin.category]);
                      setSearch('');
                      setTopSearchFocused(false);
                      setSelectedPinId(pin.id);
                      focusPinAboveSheet(pin, 4, 0.5);
                    }}
                    className="flex w-full min-h-[44px] items-center gap-2.5 px-3.5 py-2 text-left hover:bg-[var(--hover-btn-bg)] transition"
                  >
                    <CategoryIcon category={pin.category} size={26} done={done} />
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-xs font-semibold ${done ? 'line-through text-[var(--text-muted)]' : ''}`}>
                        {pin.title}
                      </span>
                      <span className="block truncate text-[11px] text-[var(--text-muted)]">
                        {meta.short}
                        {pin.region ? ` · ${pin.region}` : ''}
                        {activeCountyDef ? ` · ${activeCountyDef.name.replace(' / Lummox', '')}` : ''}
                      </span>
                    </span>
                    {favouriteIds.includes(pin.id) && (
                      <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category Chip Rail (Thumb-Zone — Tap to toggle, Long-Press to Solo) */}
        <div
          className="absolute bottom-[74px] inset-x-2.5 z-[455] flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 pointer-events-auto"
          aria-label="Map category quick filter (long-press to solo)"
        >
          <GlassChip
            active={activeCategories.length === ALL_CATEGORIES.length}
            label="All"
            count={countyScopedPins.length}
            onClick={() => {
              setActiveCategories(ALL_CATEGORIES);
              setHideCompleted(false);
            }}
          />
          {CHIP_RAIL_CATEGORIES.map((cat) => {
            const meta = PIN_CATEGORY_META[cat];
            const active = activeCategories.includes(cat);
            const count = countyScopedPins.filter((p) => p.category === cat).length;
            return (
              <GlassChip
                key={cat}
                active={active && activeCategories.length < ALL_CATEGORIES.length}
                label={meta.short}
                count={count}
                icon={<CategoryIcon category={cat} size={20} />}
                onClick={() => toggleCategory(cat)}
                onLongPress={() => {
                  setActiveCategories([cat]);
                  onNotify('Layer soloed', `${meta.short} — tap All to show all`, 'info');
                }}
                className={!active ? 'opacity-50' : ''}
              />
            );
          })}
        </div>

        {/* Top-Right North Compass & Zoom Readout */}
        <div className="absolute top-3 right-3 z-[450] flex flex-col items-end gap-2">
          <div
            className="pointer-events-none select-none flex flex-col items-center justify-center h-9 w-9 rounded-full liquid-glass-pill text-[var(--text-primary)]"
            aria-hidden="true"
          >
            <span className="text-[9px] font-bold leading-none">N</span>
            <span className="text-xs font-bold leading-none">↑</span>
          </div>
          <div
            className="pointer-events-none select-none rounded-full liquid-glass-pill px-2 py-0.5 text-[10px] font-bold tabular-nums text-[var(--text-secondary)]"
            aria-hidden="true"
          >
            z{zoomLevel.toFixed(1).replace(/\.0$/, '')}
          </div>
        </div>

        {/* Active Mode Banner */}
        {(addMode || moveMode || measureMode) && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[460] flex items-center gap-2 rounded-full liquid-glass-dock px-4 py-2 text-xs font-semibold text-[var(--text-primary)]">
            <span>
              {addMode
                ? 'Tap map to place a pin'
                : moveMode
                  ? 'Drag any pin to reposition'
                  : measurePts.length > 0
                    ? `~${measureDistanceMiles.toFixed(2)} mi (${(measureDistanceMiles * 1.60934).toFixed(2)} km)`
                    : 'Tap points to measure'}
            </span>
            <button
              onClick={() => {
                setAddMode(false);
                setMoveMode(false);
                setMeasureMode(false);
                setMeasurePts([]);
              }}
              className="text-[var(--accent-primary-ink)] hover:underline"
            >
              Done
            </button>
          </div>
        )}

        {/* Bottom-Center Floating Liquid Glass Thumb-Zone Dock (48px targets) */}
        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-[460] flex items-center rounded-full liquid-glass-dock p-1 text-[var(--text-primary)]">
          <button
            onClick={() => {
              triggerHaptic('light');
              mapRef.current?.zoomIn(1);
            }}
            disabled={zoomLevel >= 5}
            className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-[var(--hover-btn-bg)] disabled:opacity-35 transition active:scale-90"
            aria-label="Zoom in"
          >
            <Plus className="h-5 w-5" />
          </button>
          <button
            onClick={() => {
              triggerHaptic('light');
              mapRef.current?.zoomOut(1);
            }}
            disabled={zoomLevel <= 0}
            className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-[var(--hover-btn-bg)] disabled:opacity-35 transition active:scale-90"
            aria-label="Zoom out"
          >
            <Minus className="h-5 w-5" />
          </button>

          <div className="mx-0.5 h-5 w-px bg-[var(--border-hairline)]" />

          <button
            onClick={() => {
              triggerHaptic('light');
              recenterMap();
            }}
            className="flex h-12 w-12 items-center justify-center rounded-full hover:bg-[var(--hover-btn-bg)] transition active:scale-90"
            aria-label="Show all Leonida"
          >
            <Scan className="h-5 w-5" />
          </button>
          <button
            onClick={() => {
              triggerHaptic('light');
              setLayersPopoverOpen((v) => !v);
              setMorePopoverOpen(false);
            }}
            className={`flex h-12 w-12 items-center justify-center rounded-full transition active:scale-90 ${
              layersPopoverOpen ? 'bg-[var(--accent-soft-primary)] text-[var(--accent-primary-ink)]' : 'hover:bg-[var(--hover-btn-bg)]'
            }`}
            aria-label="Map style & appearance"
          >
            <Layers className="h-5 w-5" />
          </button>
          <button
            onClick={() => {
              triggerHaptic('light');
              setMorePopoverOpen((v) => !v);
              setLayersPopoverOpen(false);
            }}
            className={`flex h-12 w-12 items-center justify-center rounded-full transition active:scale-90 ${
              morePopoverOpen ? 'bg-[var(--accent-soft-primary)] text-[var(--accent-primary-ink)]' : 'hover:bg-[var(--hover-btn-bg)]'
            }`}
            aria-label="More map options"
          >
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </div>

        {/* County Picker Bottom Sheet (highlight + outside dim + rescope) */}
        <GlassBottomSheet
          open={countyPickerOpen}
          onClose={() => setCountyPickerOpen(false)}
          title="Filter by County"
          subtitle="Dims outside areas & rescopes layer counts"
          initialSnap="half"
        >
          <div className="space-y-2 text-sm">
            <button
              onClick={() => {
                triggerHaptic('light');
                setActiveCounty('all');
                setCountyPickerOpen(false);
                recenterMap();
              }}
              className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 text-left transition ${
                activeCounty === 'all' ? 'glass-primary' : 'glass-well hover:bg-[var(--hover-btn-bg)]'
              }`}
            >
              <span className="font-semibold">All Leonida Counties</span>
              <span className="text-xs tabular-nums opacity-85">
                {countyCounts.done.all ?? 0}/{countyCounts.total.all ?? allPins.length}
              </span>
            </button>
            {LEONIDA_COUNTIES.map((c) => {
              const selected = activeCounty === c.id;
              const tot = countyCounts.total[c.id] ?? 0;
              const dn = countyCounts.done[c.id] ?? 0;
              const pct = tot > 0 ? Math.round((dn / tot) * 100) : 0;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveCounty(c.id);
                    setCountyPickerOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition ${
                    selected ? 'text-white shadow-lg' : 'glass-well hover:bg-[var(--hover-btn-bg)]'
                  }`}
                  style={selected ? { backgroundColor: c.color } : undefined}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-3 w-3 rounded-full shrink-0 border border-white/50"
                      style={{ backgroundColor: selected ? '#fff' : c.color }}
                    />
                    <span className="font-semibold truncate">{c.name}</span>
                  </span>
                  <span className="text-xs tabular-nums shrink-0 opacity-90">
                    {dn}/{tot} ({pct}%)
                  </span>
                </button>
              );
            })}
          </div>
        </GlassBottomSheet>

        {/* Map Appearance Bottom Sheet */}
        <GlassBottomSheet
          open={layersPopoverOpen}
          onClose={() => setLayersPopoverOpen(false)}
          title="Map Appearance"
          subtitle="Base style, grid & marker scale"
          initialSnap="half"
        >
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-2">
              {(['day', 'tactical', 'night'] as MapBaseStyle[]).map((style) => (
                <button
                  key={style}
                  onClick={() => updatePrefs({ baseStyle: style })}
                  className={`rounded-2xl py-2.5 text-xs font-semibold capitalize transition ${
                    prefs.baseStyle === style
                      ? 'glass-primary'
                      : 'glass-well text-[var(--text-secondary)]'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="font-medium">District Labels &amp; Grid (A1–H6)</span>
              <input
                type="checkbox"
                checked={prefs.showGrid}
                onChange={(e) => updatePrefs({ showGrid: e.target.checked })}
                className="h-5 w-5 accent-[var(--accent-primary)]"
              />
            </label>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="font-medium">Separate overlapping pins</span>
              <input
                type="checkbox"
                checked={prefs.separateOverlaps}
                onChange={(e) => updatePrefs({ separateOverlaps: e.target.checked })}
                className="h-5 w-5 accent-[var(--accent-primary)]"
              />
            </label>

            <label className="flex min-h-[44px] items-center justify-between py-1 cursor-pointer">
              <span className="font-medium">Cluster pins when zoomed out</span>
              <input
                type="checkbox"
                checked={prefs.clustering}
                onChange={(e) => updatePrefs({ clustering: e.target.checked })}
                className="h-5 w-5 accent-[var(--accent-primary)]"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-muted)]">Marker opacity</span>
                <span className="tabular-nums font-bold text-[var(--accent-primary-ink)]">
                  {Math.round(prefs.markerOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.35}
                max={1}
                step={0.05}
                value={prefs.markerOpacity}
                onChange={(e) => updatePrefs({ markerOpacity: Number(e.target.value) })}
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-muted)]">Marker size</span>
                <span className="tabular-nums font-bold text-[var(--accent-primary-ink)]">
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
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>
          </div>
        </GlassBottomSheet>

        {/* More Map Options Bottom Sheet */}
        <GlassBottomSheet
          open={morePopoverOpen}
          onClose={() => setMorePopoverOpen(false)}
          title="Map Options"
          initialSnap="half"
        >
          <div className="space-y-1.5 text-sm">
            <button
              onClick={() => { setFullscreen((v) => !v); setMorePopoverOpen(false); }}
              className="w-full flex items-center gap-3 rounded-2xl glass-well px-4 py-3 font-medium hover:bg-[var(--hover-btn-bg)]"
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              {fullscreen ? 'Exit full-screen' : 'Enter full-screen'}
            </button>
            <button
              onClick={() => { setAddMode(true); setMorePopoverOpen(false); }}
              className="w-full flex items-center gap-3 rounded-2xl glass-well px-4 py-3 font-medium hover:bg-[var(--hover-btn-bg)]"
            >
              <Plus className="h-4 w-4 text-teal-500" /> Add custom pin
            </button>
            <button
              onClick={() => { setMoveMode((v) => !v); setMorePopoverOpen(false); }}
              className="w-full flex items-center gap-3 rounded-2xl glass-well px-4 py-3 font-medium hover:bg-[var(--hover-btn-bg)]"
            >
              <Move className="h-4 w-4 text-amber-500" /> {moveMode ? 'Stop moving pins' : 'Move pins mode'}
            </button>
            <button
              onClick={() => { setMeasureMode((v) => !v); setMorePopoverOpen(false); }}
              className="w-full flex items-center gap-3 rounded-2xl glass-well px-4 py-3 font-medium hover:bg-[var(--hover-btn-bg)]"
            >
              <Ruler className="h-4 w-4 text-rose-500" /> Measure distance
            </button>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => { handleExportPins(); setMorePopoverOpen(false); }}
                className="glass-pill flex items-center justify-center gap-2 py-2.5 text-xs font-semibold"
              >
                <Download className="h-4 w-4 text-sky-500" /> Export JSON
              </button>
              <button
                onClick={() => { pinImportRef.current?.click(); setMorePopoverOpen(false); }}
                className="glass-pill flex items-center justify-center gap-2 py-2.5 text-xs font-semibold"
              >
                <Upload className="h-4 w-4 text-sky-500" /> Import JSON
              </button>
            </div>
            {Object.keys(state.pinOverrides).length > 0 && (
              <button
                onClick={() => { onResetPinPositions(); setMorePopoverOpen(false); }}
                className="w-full flex items-center gap-3 rounded-2xl glass-well px-4 py-3 font-medium text-amber-600 dark:text-amber-300"
              >
                <RotateCcw className="h-4 w-4" /> Reset moved pins ({Object.keys(state.pinOverrides).length})
              </button>
            )}
            {canResetMap && (
              <button
                onClick={() => { handleResetMap(); setMorePopoverOpen(false); }}
                className="w-full flex items-center gap-3 rounded-2xl glass-well px-4 py-3 font-medium text-[var(--accent-secondary-ink)]"
              >
                <RotateCcw className="h-4 w-4" /> Reset filters &amp; route
              </button>
            )}
          </div>
        </GlassBottomSheet>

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
            focusPinAboveSheet(pin, Math.max(zoomLevel, 3), 0.45);
          }}
          onClearRoute={() => {
            setRoutePresetIds(null);
            setRouteCategories([]);
            setRouteCompletedIds([]);
          }}
        />

        {/* Pin Detail Bottom Sheet (drag, snap points, background scale-down) */}
        {selectedPin && (
          <GlassBottomSheet
            open
            onClose={() => setSelectedPinId(null)}
            title={selectedMasked ? 'Hidden Pin' : selectedPin.title}
            subtitle={selectedPin.region ?? PIN_CATEGORY_META[selectedPin.category].label}
            initialSnap="half"
          >
            <div className="space-y-3.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    background: `${PIN_CATEGORY_META[selectedPin.category].color}22`,
                    color: PIN_CATEGORY_META[selectedPin.category].color,
                  }}
                >
                  <CategoryIcon category={selectedPin.category} size={18} />
                  {PIN_CATEGORY_META[selectedPin.category].short}
                </span>
                {selectedPin.confidence === 'verified' && !selectedPin.isApprox ? (
                  <span className="rounded-full bg-emerald-500/14 px-2.5 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                    Verified{selectedPin.lastVerified ? ` · ${selectedPin.lastVerified}` : ''}
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                    Approx.
                  </span>
                )}
                {routeOrderIndex.has(selectedPin.id) && (
                  <span className="rounded-full bg-[var(--accent-soft-primary)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-primary-ink)]">
                    Stop #{routeOrderIndex.get(selectedPin.id)}
                  </span>
                )}
              </div>

              {selectedWorld && (
                <div className="glass-well rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium text-[var(--text-muted)]">Map Reference</div>
                    <div className="text-xs font-semibold tabular-nums">
                      {selectedWorld.grid} · X {selectedWorld.wx} · Y {selectedWorld.wy}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const txt = `${selectedWorld.grid} X ${selectedWorld.wx} Y ${selectedWorld.wy}`;
                      navigator.clipboard?.writeText(txt).catch(() => undefined);
                      onNotify('Coordinates copied', txt, 'info');
                    }}
                    className="glass-pill p-2 text-[var(--text-secondary)]"
                    aria-label="Copy coordinates"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {selectedMasked ? (
                <button
                  onClick={() => setRevealedSpoilerPinIds((prev) => [...prev, selectedPin.id])}
                  className="w-full rounded-2xl bg-amber-500/15 border border-amber-500/30 py-3 text-xs font-semibold text-amber-700 dark:text-amber-300"
                >
                  Tap to reveal hidden pin details
                </button>
              ) : (
                selectedPin.notes && (
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{selectedPin.notes}</p>
                )
              )}

              {/* Big thumb-friendly found toggle */}
              <button
                onClick={() => {
                  triggerHaptic('success');
                  handleTogglePinDone(selectedPin);
                }}
                aria-pressed={isPinCompleted(selectedPin, state)}
                className={`flex w-full min-h-[52px] items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-bold transition active:scale-[0.98] ${
                  isPinCompleted(selectedPin, state)
                    ? 'bg-emerald-500 text-white'
                    : 'glass-primary'
                }`}
              >
                <Check className="h-5 w-5" />
                {isPinCompleted(selectedPin, state) ? 'Found ✓' : 'Mark as Found'}
              </button>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    toggleFavourite(selectedPin.id);
                  }}
                  aria-pressed={selectedIsFavourite}
                  className={`glass-pill inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold ${
                    selectedIsFavourite ? 'text-amber-500' : ''
                  }`}
                >
                  <Star
                    className={`h-4 w-4 ${selectedIsFavourite ? 'fill-amber-400 text-amber-400' : ''}`}
                  />
                  {selectedIsFavourite ? 'Favourited' : 'Favourite'}
                </button>
                <button
                  onClick={() => {
                    mapRef.current?.flyTo(toLatLng(selectedPin.x, selectedPin.y), 5, { duration: 0.5 });
                    setSelectedPinId(null);
                  }}
                  className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold"
                >
                  <MapPin className="h-3.5 w-3.5 text-sky-500" /> Locate
                </button>
                <button
                  onClick={() => handleAddCategoryToRoute(selectedPin.category)}
                  className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold"
                >
                  <Route className="h-3.5 w-3.5 text-amber-500" /> Route
                </button>
                <button
                  onClick={() =>
                    copyShareLink({ pin: selectedPin.id }, selectedMasked ? 'Hidden pin link' : selectedPin.title)
                  }
                  className="glass-pill inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold"
                >
                  <Copy className="h-3.5 w-3.5" /> Share
                </button>
                {selectedPin.checklistId && (
                  <button
                    onClick={() => { setFullscreen(false); onJumpToChecklist(selectedPin.checklistId!); }}
                    className="glass-pill px-3.5 py-2.5 text-xs font-semibold"
                  >
                    Checklist
                  </button>
                )}
                {selectedPin.trophyId && (
                  <button
                    onClick={() => { setFullscreen(false); onJumpToTrophy(selectedPin.trophyId!); }}
                    className="glass-pill px-3.5 py-2.5 text-xs font-semibold"
                  >
                    Trophy
                  </button>
                )}
                {selectedPin.isCustom && (
                  <button
                    onClick={() => { onDeleteCustomPin(selectedPin.id); setSelectedPinId(null); }}
                    className="rounded-full bg-rose-500/15 border border-rose-500/30 px-3.5 py-2.5 text-xs font-medium text-rose-500"
                    aria-label="Delete custom pin"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Prev/next within category: guided checklist navigation */}
              {categorySiblings.length > 1 && siblingIndex >= 0 && (
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-hairline)]">
                  <button
                    onClick={() => goToSibling(-1)}
                    aria-label="Previous in category"
                    className="glass-pill inline-flex min-h-[44px] items-center gap-1 px-3.5 py-2.5 text-xs font-semibold active:scale-95 transition"
                  >
                    <ChevronLeft className="h-4 w-4" /> Prev
                  </button>
                  <span className="text-[11px] font-semibold tabular-nums text-[var(--text-muted)]">
                    {siblingIndex + 1} of {categorySiblings.length}{' '}
                    {PIN_CATEGORY_META[selectedPin.category].short}
                  </span>
                  <button
                    onClick={() => goToSibling(1)}
                    aria-label="Next in category"
                    className="glass-pill inline-flex min-h-[44px] items-center gap-1 px-3.5 py-2.5 text-xs font-semibold active:scale-95 transition"
                  >
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {selectedPin.sourceUrls && selectedPin.sourceUrls.length > 0 && (
                <div className="pt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-[var(--text-muted)] mr-1">Sources:</span>
                  {selectedPin.sourceUrls.map((url) => {
                    let host = url;
                    try { host = new URL(url).hostname.replace(/^www\./, ''); } catch { /* ignore */ }
                    return (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-well rounded-full px-2.5 py-1 text-[11px] font-medium text-[var(--accent-secondary-ink)] hover:underline"
                      >
                        {host}
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </GlassBottomSheet>
        )}

        {/* Subtle CC BY 4.0 Attribution Pill (clear of dock, chip rail & compass on every viewport) */}
        <div className="absolute top-[118px] right-3 z-[440] flex items-center gap-1 rounded-full liquid-glass-pill px-2.5 py-0.5 text-[9px] text-[var(--text-secondary)]">
          <a href="https://map.gtadb.org" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--accent-secondary-ink)] hover:underline">
            gtadb.org
          </a>
          <span>·</span>
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="hover:underline">
            CC BY 4.0
          </a>
        </div>

        {/* Right-Click Map Context Menu */}
        {mapCtxMenu && (
          <div
            className="fixed z-[900] w-48 rounded-2xl liquid-glass-sheet p-1.5 shadow-2xl space-y-0.5 text-[var(--text-primary)]"
            style={{ left: mapCtxMenu.screenX, top: mapCtxMenu.screenY }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
              Map ({mapCtxMenu.mapX}, {mapCtxMenu.mapY})
            </div>
            <button
              onClick={() => { setPendingCoords({ x: mapCtxMenu.mapX, y: mapCtxMenu.mapY }); setMapCtxMenu(null); }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-[var(--hover-btn-bg)] transition"
            >
              <Plus className="h-3.5 w-3.5 text-teal-500" /> Add marker here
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
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-[var(--hover-btn-bg)] transition"
            >
              <Route className="h-3.5 w-3.5 text-amber-500" /> Start route from here
            </button>
            <button
              onClick={() => { recenterMap(); setMapCtxMenu(null); }}
              className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-[var(--hover-btn-bg)] transition"
            >
              <Scan className="h-3.5 w-3.5 text-sky-500" /> Show all Leonida
            </button>
          </div>
        )}

        {/* Custom Pin Creator Bottom Sheet */}
        {pendingCoords && (
          <GlassBottomSheet
            open
            onClose={() => setPendingCoords(null)}
            title="New Marker"
            subtitle={`Position (${pendingCoords.x}, ${pendingCoords.y})`}
            initialSnap="full"
          >
            <form onSubmit={submitNewPin} className="space-y-3.5">
              <div className="flex items-center gap-3 glass-well rounded-2xl p-3">
                <div
                  className="flex h-10 w-10 items-center justify-center border-2 border-white shadow-md text-sm font-bold"
                  style={{
                    background: newColor,
                    borderRadius: newShape === 'circle' ? '9999px' : newShape === 'square' ? '10px' : '6px',
                    transform: newShape === 'diamond' ? `rotate(45deg) scale(${0.8 + newScale * 0.2})` : `scale(${0.8 + newScale * 0.2})`,
                  }}
                >
                  <span style={{ transform: newShape === 'diamond' ? 'rotate(-45deg)' : 'none', display: 'flex' }}>
                    <CategoryIcon category={newIcon} size={26} color={newColor} />
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">{newTitle.trim() || 'Pin Preview'}</div>
                  <div className="text-xs text-[var(--text-muted)]">{PIN_CATEGORY_META[newCategory].label}</div>
                </div>
              </div>

              <input
                autoFocus
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Title (e.g., Flamingo #14)"
                className="glass-well w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none placeholder:text-[var(--text-muted)]"
              />

              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as MapPinCategory)}
                className="glass-well w-full rounded-2xl px-3.5 py-2.5 text-xs outline-none"
              >
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {PIN_CATEGORY_META[cat].label}
                  </option>
                ))}
              </select>

              <textarea
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                rows={2}
                placeholder="Optional note or clue…"
                className="glass-well w-full rounded-2xl p-3 text-xs outline-none placeholder:text-[var(--text-muted)] resize-none"
              />

              <div>
                <div className="text-xs font-semibold text-[var(--text-muted)] mb-1.5">Icon</div>
                <div className="grid grid-cols-8 gap-1.5">
                  {CUSTOM_PIN_ICONS.map((ic) => (
                    <button
                      type="button"
                      key={ic}
                      onClick={() => setNewIcon(ic)}
                      aria-label={`${PIN_CATEGORY_META[ic].short} icon`}
                      aria-pressed={newIcon === ic}
                      className={`flex items-center justify-center rounded-xl py-1.5 transition ${
                        newIcon === ic ? 'bg-[var(--accent-soft-primary)] ring-1 ring-[var(--accent-primary)]' : 'glass-well'
                      }`}
                    >
                      <CategoryIcon category={ic} size={24} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[var(--text-muted)] mb-1.5">Color</div>
                <div className="flex flex-wrap gap-2">
                  {CUSTOM_PIN_COLORS.map((col) => (
                    <button
                      type="button"
                      key={col}
                      onClick={() => setNewColor(col)}
                      className={`h-7 w-7 rounded-full transition ${newColor === col ? 'ring-2 ring-[var(--text-primary)] scale-110' : 'opacity-85'}`}
                      style={{ background: col }}
                      aria-label={`Color ${col}`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-muted)] mb-1.5">Shape</div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['circle', 'square', 'diamond'] as MapPinShape[]).map((sh) => (
                      <button
                        type="button"
                        key={sh}
                        onClick={() => setNewShape(sh)}
                        className={`rounded-xl py-1.5 text-[11px] font-semibold capitalize ${
                          newShape === sh ? 'glass-primary' : 'glass-well text-[var(--text-secondary)]'
                        }`}
                      >
                        {sh}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="block">
                  <div className="flex justify-between text-xs font-semibold text-[var(--text-muted)] mb-1.5">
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
                    className="w-full accent-[var(--accent-primary)]"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setPendingCoords(null)} className="glass-pill px-4 py-2.5 text-xs font-semibold">
                  Cancel
                </button>
                <button type="submit" className="glass-primary px-5 py-2.5 text-xs font-semibold">
                  Save Marker
                </button>
              </div>
            </form>
          </GlassBottomSheet>
        )}
      </div>
    </div>
  );
}
