/*
 * ============================================================================
 * FILE: src/components/map/MapRoutePanel.tsx — Step-by-Step Map Route Guide
 * ============================================================================
 * In plain English:
 *   When you activate a route (like Vault Loop or a custom category route),
 *   this panel shows the ordered list of stops, total estimated miles, and lets
 *   you check off each stop as you finish it in the game.
 * ============================================================================
 */
import { Check, MapPin, Navigation, Route, Trash2, X } from 'lucide-react';
import { PIN_CATEGORY_META, type RouteStrategy } from '../../data/mapPins';
import type { MapPin as MapPinType, MapPinCategory } from '../../types';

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
  'drone',
  'garage',
  'shooting',
  'gang',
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
      className="absolute top-14 right-3 z-[530] w-[calc(100%-1.5rem)] sm:w-80 max-h-[calc(100%-4.5rem)] flex flex-col glass-panel-strong rounded-2xl border border-white/20 shadow-2xl overflow-hidden animate-fade-up"
      aria-label="Route Planner"
    >
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Route className="h-4 w-4 text-amber-400" />
          <span className="text-xs font-bold uppercase tracking-wide">Auto-Route Builder</span>
          {remaining.length > 0 && (
            <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 tabular-nums">
              {remaining.length} left
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {routeOrderedPins.length > 0 && (
            <button
              onClick={onClearRoute}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold text-rose-300 hover:bg-rose-500/20 transition"
            >
              <Trash2 className="h-3 w-3" /> Clear
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white transition"
            aria-label="Close route planner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="overflow-y-auto p-3 space-y-3 text-xs">
        {/* Quick Presets */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => onLoadPreset('vault')}
            className="glass-pill rounded-xl py-1.5 text-[11px] font-semibold text-amber-300 hover:bg-amber-500/15 transition"
          >
            ⚡ Vault Loop (8)
          </button>
          <button
            onClick={() => onLoadPreset('drone')}
            className="glass-pill rounded-xl py-1.5 text-[11px] font-semibold text-pink-300 hover:bg-pink-500/15 transition"
          >
            🛸 Drone Loop (14)
          </button>
        </div>

        {/* Category toggles */}
        <div>
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Include categories
          </div>
          <div className="flex flex-wrap gap-1">
            {ROUTEABLE_CATS.map((cat) => {
              const active = routeCategories.includes(cat);
              const meta = PIN_CATEGORY_META[cat];
              return (
                <button
                  key={cat}
                  onClick={() => onToggleRouteCategory(cat)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold border transition ${
                    active
                      ? 'border-amber-400/60 bg-amber-500/25 text-white'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {meta.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Options */}
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="block text-[10px] font-semibold text-slate-400">Order</span>
            <select
              value={strategy}
              onChange={(e) => onStrategyChange(e.target.value as RouteStrategy)}
              className="glass-subtle w-full rounded-xl px-2 py-1.5 text-[11px] outline-none"
            >
              <option value="nearest">Nearest first</option>
              <option value="region">Group by region</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-[10px] font-semibold text-slate-400">Max stops</span>
            <select
              value={maxStops === null ? 'all' : String(maxStops)}
              onChange={(e) =>
                onMaxStopsChange(e.target.value === 'all' ? null : Number(e.target.value))
              }
              className="glass-subtle w-full rounded-xl px-2 py-1.5 text-[11px] outline-none"
            >
              <option value="25">25 stops</option>
              <option value="50">50 stops</option>
              <option value="100">100 stops</option>
              <option value="all">Unlimited</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <span className="block text-[10px] font-semibold text-slate-400">Starting point</span>
          <select
            value={startMode}
            onChange={(e) =>
              onStartModeChange(e.target.value as 'first' | 'center' | 'custom')
            }
            className="glass-subtle w-full rounded-xl px-2 py-1.5 text-[11px] outline-none"
          >
            <option value="first">First stop</option>
            <option value="center">Current map center</option>
            {customStartPoint && (
              <option value="custom">
                Custom ({Math.round(customStartPoint.x)}, {Math.round(customStartPoint.y)})
              </option>
            )}
          </select>
        </label>

        <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={autoOpenNext}
            onChange={(e) => onAutoOpenNextChange(e.target.checked)}
            className="rounded accent-amber-400"
          />
          Auto-open next stop popup
        </label>

        {/* Active route summary & ordered list */}
        {routeOrderedPins.length === 0 ? (
          <div className="rounded-xl bg-white/5 border border-white/10 p-3 text-center text-[11px] text-slate-400">
            Select a preset or category above — or right-click any spot on the map and choose{' '}
            <strong className="text-slate-200">Start route from here</strong>.
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-xl bg-amber-500/10 border border-amber-500/25 px-3 py-2 text-[11px]">
              <span className="font-semibold text-amber-200 inline-flex items-center gap-1.5">
                <Navigation className="h-3.5 w-3.5" />
                {routeOrderedPins.length} stops
              </span>
              <span className="tabular-nums font-bold text-amber-300">
                ~{routeTotalMiles.toFixed(1)} mi ({totalKm.toFixed(1)} km)
              </span>
            </div>

            <div className="max-h-52 overflow-y-auto space-y-1 pr-0.5">
              {routeOrderedPins.map((pin, idx) => {
                const done = routeCompletedIds.includes(pin.id);
                const isNext = pin.id === nextStopId;
                return (
                  <div
                    key={pin.id}
                    className={`flex items-center gap-2 rounded-xl px-2 py-1.5 border transition ${
                      isNext
                        ? 'border-emerald-400/50 bg-emerald-500/15'
                        : done
                          ? 'border-white/5 bg-white/[0.02] opacity-55'
                          : 'border-white/8 bg-white/5'
                    }`}
                  >
                    <button
                      onClick={() => onFocusStop(pin)}
                      className={`h-5 w-5 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                        isNext
                          ? 'bg-amber-400 text-slate-950'
                          : done
                            ? 'bg-emerald-600 text-white'
                            : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {done ? '✓' : idx + 1}
                    </button>
                    <button
                      onClick={() => onFocusStop(pin)}
                      className="flex-1 min-w-0 text-left"
                    >
                      <span
                        className={`block truncate text-[11px] font-semibold ${
                          done ? 'line-through text-slate-400' : ''
                        }`}
                      >
                        {pin.title}
                      </span>
                      <span className="block truncate text-[9.5px] text-slate-400">
                        {pin.region ?? PIN_CATEGORY_META[pin.category].short}
                        {isNext ? ' · Next stop' : ''}
                      </span>
                    </button>
                    <button
                      onClick={() => onFocusStop(pin)}
                      className="p-1 text-slate-400 hover:text-white"
                      title="Jump to stop"
                      aria-label="Jump to stop"
                    >
                      <MapPin className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => onFinishStop(pin)}
                      className={`rounded-md p-1 transition ${
                        done
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white/10 text-slate-300 hover:bg-emerald-600 hover:text-white'
                      }`}
                      title={done ? 'Undo route stop' : 'Finish this stop'}
                      aria-label={done ? 'Undo route stop' : 'Finish this stop'}
                    >
                      <Check className="h-3 w-3" />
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
