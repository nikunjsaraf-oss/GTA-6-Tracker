/*
 * ============================================================================
 * FILE: src/components/map/MapRoutePanel.tsx — Liquid Glass Route Builder
 * ============================================================================
 */
import { Check, MapPin, Navigation, Route, Trash2, X } from 'lucide-react';
import { PIN_CATEGORY_META, type RouteStrategy } from '../../data/mapPins';
import type { MapPin as MapPinType, MapPinCategory } from '../../types';
import { CategoryIcon } from './categoryIcons';

interface MapRoutePanelProps {
  open: boolean;
  onClose: () => void;
  routeCategories: MapPinCategory[];
  routeOrderedPins: MapPinType[];
  routeCompletedIds: string[];
  routeTotalMiles: number;
  strategy: RouteStrategy;
  startMode: 'first' | 'center' | 'custom';
  customStartPoint: { x: number; y: number } | null;
  maxStops: number | null;
  autoOpenNext: boolean;
  onStrategyChange: (s: RouteStrategy) => void;
  onStartModeChange: (m: 'first' | 'center' | 'custom') => void;
  onMaxStopsChange: (n: number | null) => void;
  onAutoOpenNextChange: (v: boolean) => void;
  onToggleRouteCategory: (cat: MapPinCategory) => void;
  onLoadPreset: (preset: 'vault' | 'drone') => void;
  onFinishStop: (pin: MapPinType) => void;
  onFocusStop: (pin: MapPinType) => void;
  onClearRoute: () => void;
}

const ROUTEABLE_CATS: MapPinCategory[] = [
  'vault',
  'small_bank',
  'payday',
  'drone',
  'garage',
  'safehouse',
  'shooting',
  'gang',
  'yoga',
  'race',
  'weapon',
  'secret',
  'custom',
];

export function MapRoutePanel({
  open,
  onClose,
  routeCategories,
  routeOrderedPins,
  routeCompletedIds,
  routeTotalMiles,
  strategy,
  startMode,
  customStartPoint,
  maxStops,
  autoOpenNext,
  onStrategyChange,
  onStartModeChange,
  onMaxStopsChange,
  onAutoOpenNextChange,
  onToggleRouteCategory,
  onLoadPreset,
  onFinishStop,
  onFocusStop,
  onClearRoute,
}: MapRoutePanelProps) {
  if (!open) return null;

  const remaining = routeOrderedPins.filter((p) => !routeCompletedIds.includes(p.id));
  const nextStopId = remaining[0]?.id ?? null;
  const totalKm = routeTotalMiles * 1.60934;

  return (
    <div
      className="absolute top-14 right-3 z-[530] w-[calc(100%-1.5rem)] sm:w-80 max-h-[calc(100%-5rem)] flex flex-col liquid-glass-sheet rounded-[26px] overflow-hidden text-[var(--text-primary)] animate-fade-up"
      aria-label="Route Planner"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2">
          <Route className="h-4 w-4 text-amber-500" />
          <span className="text-sm font-bold tracking-tight">Route Builder</span>
          {remaining.length > 0 && (
            <span className="rounded-full bg-amber-500/18 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300 tabular-nums">
              {remaining.length} left
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {routeOrderedPins.length > 0 && (
            <button
              onClick={onClearRoute}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-rose-500 hover:bg-rose-500/12"
            >
              <Trash2 className="h-3 w-3" /> Clear
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded-full p-1.5 glass-well text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close route planner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="overflow-y-auto p-3.5 space-y-3 text-xs pwa-scroll-contain">
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => onLoadPreset('vault')} className="glass-pill py-2 text-xs font-semibold text-amber-600 dark:text-amber-300">
            Vault Loop (8)
          </button>
          <button onClick={() => onLoadPreset('drone')} className="glass-pill py-2 text-xs font-semibold text-pink-600 dark:text-pink-300">
            Drone Loop (14)
          </button>
        </div>

        <div>
          <div className="mb-1.5 text-[11px] font-semibold text-[var(--text-muted)]">Include categories</div>
          <div className="flex flex-wrap gap-1.5">
            {ROUTEABLE_CATS.map((cat) => {
              const active = routeCategories.includes(cat);
              const meta = PIN_CATEGORY_META[cat];
              return (
                <button
                  key={cat}
                  onClick={() => onToggleRouteCategory(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-full pl-1 pr-2.5 py-1 text-[11px] font-semibold border transition ${
                    active
                      ? 'glass-primary border-transparent'
                      : 'glass-well text-[var(--text-secondary)]'
                  }`}
                >
                  <CategoryIcon category={cat} size={18} />
                  {meta.short}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-[var(--text-muted)]">Order</span>
            <select
              value={strategy}
              onChange={(e) => onStrategyChange(e.target.value as RouteStrategy)}
              className="glass-well w-full rounded-xl px-2.5 py-2 text-xs outline-none"
            >
              <option value="nearest">Nearest first</option>
              <option value="region">By region</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-[11px] font-medium text-[var(--text-muted)]">Max stops</span>
            <select
              value={maxStops === null ? 'all' : String(maxStops)}
              onChange={(e) => onMaxStopsChange(e.target.value === 'all' ? null : Number(e.target.value))}
              className="glass-well w-full rounded-xl px-2.5 py-2 text-xs outline-none"
            >
              <option value="25">25 stops</option>
              <option value="50">50 stops</option>
              <option value="100">100 stops</option>
              <option value="all">All</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <span className="block text-[11px] font-medium text-[var(--text-muted)]">Start from</span>
          <select
            value={startMode}
            onChange={(e) => onStartModeChange(e.target.value as 'first' | 'center' | 'custom')}
            className="glass-well w-full rounded-xl px-2.5 py-2 text-xs outline-none"
          >
            <option value="first">First stop</option>
            <option value="center">Map center</option>
            {customStartPoint && (
              <option value="custom">Custom ({Math.round(customStartPoint.x)}, {Math.round(customStartPoint.y)})</option>
            )}
          </select>
        </label>

        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
          <input
            type="checkbox"
            checked={autoOpenNext}
            onChange={(e) => onAutoOpenNextChange(e.target.checked)}
            className="accent-[var(--accent-primary)]"
          />
          Auto-open next stop
        </label>

        {routeOrderedPins.length === 0 ? (
          <div className="glass-well rounded-2xl p-3.5 text-center text-xs text-[var(--text-muted)]">
            Choose a preset or category above to build an optimized route.
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-2xl bg-amber-500/12 border border-amber-500/25 px-3 py-2 text-xs">
              <span className="font-semibold text-amber-700 dark:text-amber-300 inline-flex items-center gap-1.5">
                <Navigation className="h-3.5 w-3.5" /> {routeOrderedPins.length} stops
              </span>
              <span className="tabular-nums font-bold text-amber-700 dark:text-amber-300">
                ~{routeTotalMiles.toFixed(1)} mi ({totalKm.toFixed(1)} km)
              </span>
            </div>

            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-0.5">
              {routeOrderedPins.map((pin, idx) => {
                const done = routeCompletedIds.includes(pin.id);
                const isNext = pin.id === nextStopId;
                return (
                  <div
                    key={pin.id}
                    className={`flex items-center gap-2 rounded-2xl px-2.5 py-2 border transition ${
                      isNext
                        ? 'border-emerald-500/35 bg-emerald-500/12'
                        : done
                          ? 'border-[var(--border-hairline)] opacity-50'
                          : 'glass-well'
                    }`}
                  >
                    <button
                      onClick={() => onFocusStop(pin)}
                      className={`h-6 w-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                        isNext ? 'bg-amber-400 text-slate-950' : done ? 'bg-emerald-500 text-white' : 'bg-[var(--accent-primary)] text-white'
                      }`}
                    >
                      {done ? '✓' : idx + 1}
                    </button>
                    <CategoryIcon category={pin.category} size={24} done={done} />
                    <button onClick={() => onFocusStop(pin)} className="flex-1 min-w-0 text-left">
                      <span className={`block truncate text-xs font-semibold ${done ? 'line-through text-[var(--text-muted)]' : ''}`}>
                        {pin.title}
                      </span>
                      <span className="block truncate text-[10px] text-[var(--text-muted)]">
                        {pin.region ?? PIN_CATEGORY_META[pin.category].short}
                        {isNext ? ' · Next' : ''}
                      </span>
                    </button>
                    <button onClick={() => onFocusStop(pin)} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]" aria-label="Jump to stop">
                      <MapPin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onFinishStop(pin)}
                      className={`rounded-full p-1 transition ${
                        done ? 'bg-emerald-500 text-white' : 'glass-well text-[var(--text-secondary)] hover:bg-emerald-500 hover:text-white'
                      }`}
                      aria-label={done ? 'Undo route stop' : 'Finish this stop'}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
