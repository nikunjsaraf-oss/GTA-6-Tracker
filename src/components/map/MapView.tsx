import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  EyeOff,
  MapPin,
  Maximize2,
  Minimize2,
  Move,
  Plus,
  Route,
  Ruler,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  DEFAULT_MAP_PINS,
  DRONE_ROUTE_PIN_IDS,
  MAP_HEIGHT,
  MAP_REGION_PRESETS,
  MAP_WIDTH,
  PIN_CATEGORY_META,
  VAULT_ROUTE_PIN_IDS,
} from '../../data/mapPins';
import type { MapPin as MapPinType, MapPinCategory, TrackerState } from '../../types';
import { GlassBadge } from '../common/GlassBadge';

interface MapViewProps {
  state: TrackerState;
  focusedPinId?: string | null;
  onClearFocusedPin?: () => void;
  onToggleChecklistSubItem: (checklistId: string, subId: string) => void;
  onToggleTrophySubItem: (trophyId: string, subId: string) => void;
  onToggleTrophyUnlocked: (trophyId: string, unlocked: boolean) => void;
  onToggleDroneCell: (vanId: string, raceNum: 1 | 2 | 3) => void;
  onToggleCustomPinDone: (pinId: string) => void;
  onAddCustomPin: (pin: Omit<MapPinType, 'id' | 'isCustom'>) => void;
  onDeleteCustomPin: (pinId: string) => void;
  onMovePin: (pinId: string, x: number, y: number) => void;
  onResetPinPositions: () => void;
  onImportPins: (pins: MapPinType[], overrides: Record<string, { x: number; y: number }>) => void;
  onJumpToChecklist: (id: string) => void;
  onJumpToTrophy: (id: string) => void;
  onNotify: (title: string, detail?: string, tone?: 'info' | 'success' | 'warning') => void;
}

const ALL_CATEGORIES = Object.keys(PIN_CATEGORY_META) as MapPinCategory[];

// Rough approximate scale from printed map legend (1 grid square ≈ ~1.0–1.1 mi visually)
const PX_PER_MILE = 150;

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

export function MapView({
  state,
  focusedPinId,
  onClearFocusedPin,
  onToggleChecklistSubItem,
  onToggleTrophySubItem,
  onToggleTrophyUnlocked,
  onToggleDroneCell,
  onToggleCustomPinDone,
  onAddCustomPin,
  onDeleteCustomPin,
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
  const pinImportRef = useRef<HTMLInputElement>(null);

  const [activeCategories, setActiveCategories] = useState<MapPinCategory[]>(ALL_CATEGORIES);
  const [hideCompleted, setHideCompleted] = useState(false);
  const [search, setSearch] = useState('');
  const [addMode, setAddMode] = useState(false);
  const [moveMode, setMoveMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showVaultRoute, setShowVaultRoute] = useState(false);
  const [showDroneRoute, setShowDroneRoute] = useState(false);
  const [activeRegion, setActiveRegion] = useState('all');
  const [zoomLevel, setZoomLevel] = useState(-1);
  const [measurePts, setMeasurePts] = useState<{ x: number; y: number }[]>([]);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [pendingCoords, setPendingCoords] = useState<{ x: number; y: number } | null>(null);

  // Add-pin form fields
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<MapPinCategory>('custom');
  const [newNotes, setNewNotes] = useState('');

  const allPins = useMemo<MapPinType[]>(() => {
    const builtIn = DEFAULT_MAP_PINS.map((pin) => {
      const ov = state.pinOverrides[pin.id];
      return ov ? { ...pin, x: ov.x, y: ov.y, isApprox: false } : pin;
    });
    return [...builtIn, ...state.customPins];
  }, [state.pinOverrides, state.customPins]);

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

  const selectedPin = useMemo(
    () => allPins.find((p) => p.id === selectedPinId) ?? null,
    [allPins, selectedPinId]
  );

  const toLatLng = (x: number, y: number): L.LatLngExpression => [MAP_HEIGHT - y, x];

  // Initialize Leaflet map once with edge-to-edge cropped official map (1408×1948)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const bounds: L.LatLngBoundsExpression = [
      [0, 0],
      [MAP_HEIGHT, MAP_WIDTH],
    ];
    const map = L.map(containerRef.current, {
      crs: L.CRS.Simple,
      minZoom: -2.25,
      maxZoom: 2.5,
      zoomSnap: 0.25,
      attributionControl: false,
      maxBounds: [
        [-180, -180],
        [MAP_HEIGHT + 180, MAP_WIDTH + 180],
      ],
      maxBoundsViscosity: 0.75,
    });
    L.imageOverlay('/map/leonida-map.jpg', bounds).addTo(map);
    const routeLayer = L.layerGroup().addTo(map);
    const measureLayer = L.layerGroup().addTo(map);
    const markerLayer = L.layerGroup().addTo(map);
    map.fitBounds(bounds);
    setZoomLevel(map.getZoom());

    map.on('zoomend', () => setZoomLevel(map.getZoom()));

    mapRef.current = map;
    routeLayerRef.current = routeLayer;
    measureLayerRef.current = measureLayer;
    markerLayerRef.current = markerLayer;

    return () => {
      map.remove();
      mapRef.current = null;
      routeLayerRef.current = null;
      measureLayerRef.current = null;
      markerLayerRef.current = null;
    };
  }, []);

  // Invalidate map size cleanly on fullscreen toggle + Escape exits fullscreen
  useEffect(() => {
    const map = mapRef.current;
    if (map) {
      window.setTimeout(() => map.invalidateSize(), 60);
    }
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  // Handle "Show on Map" deep-focus from Checklist / Trophy cards
  useEffect(() => {
    if (!focusedPinId || !mapRef.current) return;
    const pin = allPins.find((p) => p.id === focusedPinId);
    if (pin) {
      setActiveCategories((prev) => (prev.includes(pin.category) ? prev : [...prev, pin.category]));
      setHideCompleted(false);
      setSelectedPinId(pin.id);
      mapRef.current.flyTo(toLatLng(pin.x, pin.y), 0.75, { duration: 0.65 });
    }
    onClearFocusedPin?.();
  }, [focusedPinId, allPins, onClearFocusedPin]);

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

  // Draw optimal route loop polylines
  useEffect(() => {
    const layer = routeLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    const byId = Object.fromEntries(allPins.map((p) => [p.id, p]));

    if (showVaultRoute) {
      const coords = VAULT_ROUTE_PIN_IDS.map((id) => byId[id])
        .filter(Boolean)
        .map((p) => toLatLng(p.x, p.y));
      L.polyline(coords, {
        color: '#f59e0b',
        weight: 4,
        dashArray: '9 8',
        opacity: 0.95,
      }).addTo(layer);
    }

    if (showDroneRoute) {
      const coords = DRONE_ROUTE_PIN_IDS.map((id) => byId[id])
        .filter(Boolean)
        .map((p) => toLatLng(p.x, p.y));
      L.polyline(coords, {
        color: '#f472b6',
        weight: 3.5,
        dashArray: '8 7',
        opacity: 0.95,
      }).addTo(layer);
    }
  }, [allPins, showVaultRoute, showDroneRoute]);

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

  // Render zoom-aware pins + hover tooltips
  useEffect(() => {
    const layer = markerLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const baseSize = zoomLevel >= 0.5 ? 24 : zoomLevel >= -0.5 ? 20 : 15;

    for (const pin of visiblePins) {
      const done = isPinCompleted(pin, state);
      const meta = PIN_CATEGORY_META[pin.category];
      const color = done ? '#10b981' : meta.color;
      const isSelected = selectedPinId === pin.id;
      const size = isSelected ? baseSize + 6 : baseSize;

      const icon = L.divIcon({
        className: 'gta6-map-pin-wrapper',
        html: `<div style="
          width:${size}px;
          height:${size}px;
          border-radius:9999px;
          background:${color};
          border:${isSelected ? 3 : 2}px solid ${isSelected ? '#ffffff' : 'rgba(15,23,42,0.88)'};
          box-shadow:0 3px 10px rgba(0,0,0,0.45)${isSelected ? ', 0 0 0 4px rgba(56,189,248,0.45)' : ''};
          display:flex;align-items:center;justify-content:center;
          color:#fff;font-size:${size >= 20 ? 10 : 8}px;font-weight:800;
          opacity:${done ? 0.65 : 1};
          cursor:${moveMode ? 'grab' : 'pointer'};
        ">${done ? '✓' : ''}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker(toLatLng(pin.x, pin.y), {
        icon,
        draggable: moveMode,
        title: pin.title,
      });

      marker.bindTooltip(pin.title, {
        direction: 'top',
        offset: [0, -(size / 2 + 2)],
        className: 'gta6-pin-tooltip',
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
  }, [visiblePins, state, selectedPinId, moveMode, zoomLevel, onMovePin]);

  const measureDistanceMiles = useMemo(() => {
    let px = 0;
    for (let i = 1; i < measurePts.length; i++) {
      const dx = measurePts[i].x - measurePts[i - 1].x;
      const dy = measurePts[i].y - measurePts[i - 1].y;
      px += Math.hypot(dx, dy);
    }
    return px / PX_PER_MILE;
  }, [measurePts]);

  const jumpToRegion = (regionId: string) => {
    setActiveRegion(regionId);
    const map = mapRef.current;
    if (!map) return;
    const preset = MAP_REGION_PRESETS.find((r) => r.id === regionId);
    if (!preset || !preset.center) {
      map.fitBounds([
        [0, 0],
        [MAP_HEIGHT, MAP_WIDTH],
      ]);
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
    });
    setPendingCoords(null);
    setNewTitle('');
    setNewNotes('');
    setAddMode(false);
  };

  const completedVisibleCount = allPins.filter((p) => isPinCompleted(p, state)).length;

  return (
    <div className={fullscreen ? 'fixed inset-0 z-[70] bg-[#007ea8] flex flex-col' : 'space-y-3.5 animate-fade-up'}>
      {/* Toolbar Panel (compact when fullscreen) */}
      {!fullscreen && (
        <div className="glass-panel rounded-[26px] p-4 sm:p-5 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-300">
                <MapPin className="h-3.5 w-3.5" />
                Official Visit Leonida Map
              </div>
              <h2 className="mt-0.5 text-xl font-bold tracking-tight">Leonida Map &amp; Pin Tracker</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {completedVisibleCount}/{allPins.length} pins completed · Hover pins for labels, drag in <strong>Move Pins</strong> mode to fine-tune.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 shrink-0">
              <button
                onClick={() => {
                  setAddMode((v) => !v);
                  setMoveMode(false);
                  setMeasureMode(false);
                  setPendingCoords(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  addMode ? 'bg-rose-600 text-white' : 'glass-pill text-slate-700 dark:text-slate-200'
                }`}
              >
                <Plus className="h-3.5 w-3.5" />
                {addMode ? 'Click Map…' : 'Add Pin'}
              </button>

              <button
                onClick={() => {
                  setMoveMode((v) => !v);
                  setAddMode(false);
                  setMeasureMode(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  moveMode ? 'bg-amber-600 text-white' : 'glass-pill text-slate-700 dark:text-slate-200'
                }`}
              >
                <Move className="h-3.5 w-3.5" />
                {moveMode ? 'Dragging' : 'Move Pins'}
              </button>

              <button
                onClick={() => {
                  setMeasureMode((v) => {
                    if (v) setMeasurePts([]);
                    return !v;
                  });
                  setAddMode(false);
                  setMoveMode(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  measureMode ? 'bg-rose-600 text-white' : 'glass-pill text-slate-700 dark:text-slate-200'
                }`}
                title="Click points on map to measure distance"
              >
                <Ruler className="h-3.5 w-3.5" />
                {measureMode ? `${measureDistanceMiles.toFixed(1)} mi` : 'Measure'}
              </button>

              <button
                onClick={() => setShowVaultRoute((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition ${
                  showVaultRoute ? 'bg-amber-500 text-white' : 'glass-pill text-amber-600 dark:text-amber-300'
                }`}
                title="Toggle 8 Large Vaults loop"
              >
                <Route className="h-3.5 w-3.5" /> Vaults
              </button>

              <button
                onClick={() => setShowDroneRoute((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition ${
                  showDroneRoute ? 'bg-pink-500 text-white' : 'glass-pill text-pink-600 dark:text-pink-300'
                }`}
                title="Toggle 14 Top Fun Drone Vans loop"
              >
                <Route className="h-3.5 w-3.5" /> Drones
              </button>

              <button
                onClick={handleExportPins}
                className="glass-pill inline-flex items-center rounded-full px-2.5 py-1.5 text-xs font-medium"
                title="Export custom pins JSON"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => pinImportRef.current?.click()}
                className="glass-pill inline-flex items-center rounded-full px-2.5 py-1.5 text-xs font-medium"
                title="Import pins JSON"
              >
                <Upload className="h-3.5 w-3.5" />
              </button>
              <input
                ref={pinImportRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportPinsFile}
                className="hidden"
              />
            </div>
          </div>

          {/* Search + Region Quick-Zoom */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="glass-subtle flex-1 flex items-center gap-2 rounded-2xl px-3 py-1.5">
              <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pins (Lombank, Kingpin, UFO, Ambrosia, Guardia…)"
                className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
              />
              {search && (
                <button onClick={() => setSearch('')} className="text-slate-400">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button
              onClick={() => setHideCompleted((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition shrink-0 ${
                hideCompleted ? 'bg-emerald-600 text-white' : 'glass-pill text-slate-600 dark:text-slate-300'
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" /> Hide Completed
            </button>
            {Object.keys(state.pinOverrides).length > 0 && (
              <button
                onClick={onResetPinPositions}
                className="glass-pill rounded-full px-3 py-1.5 text-[11px] font-medium text-slate-500 shrink-0"
              >
                Reset Pos ({Object.keys(state.pinOverrides).length})
              </button>
            )}
          </div>

          {/* Quick-Zoom Region Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 pr-1">
              Zoom:
            </span>
            {MAP_REGION_PRESETS.map((reg) => (
              <button
                key={reg.id}
                onClick={() => jumpToRegion(reg.id)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                  activeRegion === reg.id
                    ? 'bg-sky-600 text-white'
                    : 'glass-pill text-slate-600 dark:text-slate-300'
                }`}
              >
                {reg.label}
              </button>
            ))}
          </div>

          {/* Category Layer Toggles */}
          <div className="flex flex-wrap gap-1.5">
            {ALL_CATEGORIES.map((cat) => {
              const meta = PIN_CATEGORY_META[cat];
              const active = activeCategories.includes(cat);
              const count = allPins.filter((p) => p.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'bg-slate-900 text-white border-transparent dark:bg-white dark:text-slate-950'
                      : 'glass-subtle text-slate-500 dark:text-slate-400 opacity-65'
                  }`}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
                  {meta.short}
                  <span className="opacity-65 tabular-nums">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Map Canvas — height sits on the wrapper so Leaflet's containerRef className stays static */}
      <div
        className={
          fullscreen
            ? 'relative flex-1 w-full h-full'
            : 'relative glass-panel rounded-[26px] overflow-hidden h-[64vh] sm:h-[72vh] min-h-[440px]'
        }
      >
        <div
          ref={containerRef}
          className="w-full h-full z-0"
          style={{
            background: '#007ea8',
            cursor: addMode || measureMode ? 'crosshair' : undefined,
          }}
        />

        {/* Fullscreen Toggle Button — pinned top-left next to zoom controls so it's never occluded by mobile nav or pin card */}
        <button
          onClick={() => setFullscreen((v) => !v)}
          className="absolute top-3 left-14 z-[450] glass-panel-strong flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold hover:scale-105 transition"
          title={fullscreen ? 'Exit Full-Screen (Esc)' : 'Full-Screen Map'}
        >
          {fullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          <span className="hidden sm:inline">{fullscreen ? 'Exit Full-Screen' : 'Full-Screen'}</span>
        </button>

        {/* Live Measure Pill */}
        {measureMode && measurePts.length > 0 && (
          <div className="absolute bottom-20 lg:bottom-3 left-3 z-[450] glass-panel-strong rounded-full px-3.5 py-2 flex items-center gap-2 text-xs font-semibold">
            <Ruler className="h-3.5 w-3.5 text-rose-500" />
            <span className="tabular-nums">~{measureDistanceMiles.toFixed(2)} mi ({measurePts.length} pts)</span>
            <button
              onClick={() => setMeasurePts([])}
              className="text-[11px] text-rose-500 underline"
            >
              Clear
            </button>
          </div>
        )}

        {/* Selected Pin Floating Glass Card */}
        {selectedPin && (
          <div className="absolute top-3 right-3 left-3 sm:left-auto sm:w-84 z-[500] glass-panel-strong rounded-2xl p-4 space-y-2.5 animate-fade-up">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <GlassBadge tone={isPinCompleted(selectedPin, state) ? 'success' : 'info'}>
                    {PIN_CATEGORY_META[selectedPin.category].label}
                  </GlassBadge>
                  {selectedPin.isApprox && <GlassBadge tone="warning">Approx. Pos</GlassBadge>}
                  {selectedPin.isCustom && <GlassBadge tone="vice">Custom</GlassBadge>}
                </div>
                <h3 className="mt-1.5 text-sm font-bold leading-snug">{selectedPin.title}</h3>
                <div className="text-[10px] text-slate-400 tabular-nums">
                  {selectedPin.region ? `${selectedPin.region} · ` : ''}({Math.round(selectedPin.x)}, {Math.round(selectedPin.y)})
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

            {selectedPin.notes && (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedPin.notes}
              </p>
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
              {selectedPin.checklistId && (
                <button
                  onClick={() => {
                    setFullscreen(false);
                    onJumpToChecklist(selectedPin.checklistId!);
                  }}
                  className="glass-pill rounded-full px-3 py-1.5 text-xs font-medium"
                >
                  Open Checklist
                </button>
              )}
              {selectedPin.trophyId && (
                <button
                  onClick={() => {
                    setFullscreen(false);
                    onJumpToTrophy(selectedPin.trophyId!);
                  }}
                  className="glass-pill rounded-full px-3 py-1.5 text-xs font-medium"
                >
                  Open Trophy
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

        {/* New Custom Pin Form Modal */}
        {pendingCoords && (
          <div className="absolute inset-0 z-[600] flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-4">
            <form
              onSubmit={submitNewPin}
              className="glass-panel-strong w-full max-w-sm rounded-3xl p-5 space-y-3 animate-fade-up"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Place New Pin ({pendingCoords.x}, {pendingCoords.y})</h3>
                <button type="button" onClick={() => setPendingCoords(null)} className="text-slate-400">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                autoFocus
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Pin title (e.g., Unmarked Gang Op #14)"
                className="glass-subtle w-full rounded-2xl px-3 py-2 text-xs outline-none placeholder:text-slate-400"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as MapPinCategory)}
                className="glass-subtle w-full rounded-2xl px-3 py-2 text-xs outline-none"
              >
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c} className="bg-white dark:bg-slate-900">
                    {PIN_CATEGORY_META[c].label}
                  </option>
                ))}
              </select>
              <textarea
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                rows={2}
                placeholder="Notes, safe code, or collectible clue…"
                className="glass-subtle w-full rounded-2xl p-2.5 text-xs outline-none resize-none placeholder:text-slate-400"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setPendingCoords(null)} className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-medium">
                  Cancel
                </button>
                <button type="submit" className="rounded-full bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-500">
                  Save Pin
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* External Reference Map Links */}
      {!fullscreen && (
        <div className="glass-subtle rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Need exact road-level references while placing pins?</span>
          <div className="flex flex-wrap gap-1.5">
            {[
              ['GTABase Map', 'https://www.gtabase.com/gta-6/map/'],
              ['MapGenie GTA 6', 'https://mapgenie.io/gta-6'],
              ['GTA6Map', 'https://gta6map.io/'],
            ].map(([label, url]) => (
              <a
                key={url}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-sky-600 dark:text-sky-300"
              >
                {label} <ExternalLink className="h-2.5 w-2.5" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
