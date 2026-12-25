/*
 * ============================================================================
 * FILE: src/components/map/MapSidebar.tsx — Liquid Glass Map Layers Panel
 * ============================================================================
 * Mobile: GlassBottomSheet with grouped toggles, SVG completion rings,
 * presets, and search-within-layers. Desktop: docked 296px glass rail.
 * ============================================================================
 */
import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Eye,
  EyeOff,
  Filter,
  Layers,
  Move,
  Plus,
  RotateCcw,
  Route,
  Ruler,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {
  getCategoryTrackerProgress,
  PIN_CATEGORY_GROUPS,
  PIN_CATEGORY_META,
} from '../../data/mapPins';
import type { MapPin, MapPinCategory, TrackerState } from '../../types';
import { MAP_LAYER_PRESETS, type MapLayerPreset } from '../../utils/mapPipeline';
import { GlassBottomSheet, triggerHaptic } from '../ui/LiquidGlass';

interface MapSidebarProps {
  open: boolean;
  onToggleOpen: () => void;
  mode: 'explore' | 'routes';
  onModeChange: (m: 'explore' | 'routes') => void;
  routeRemainingCount: number;
  allPins: MapPin[];
  scopedPins: MapPin[];
  activeCountyLabel: string | null;
  state: TrackerState;
  activeCategories: MapPinCategory[];
  routeCategories: MapPinCategory[];
  search: string;
  onSearchChange: (q: string) => void;
  hideCompleted: boolean;
  onToggleHideCompleted: () => void;
  addMode: boolean;
  onToggleAddMode: () => void;
  moveMode: boolean;
  onToggleMoveMode: () => void;
  measureMode: boolean;
  onToggleMeasureMode: () => void;
  canResetMap: boolean;
  onResetMap: () => void;
  onToggleCategory: (cat: MapPinCategory) => void;
  onToggleGroup: (cats: MapPinCategory[]) => void;
  onApplyPreset: (preset: MapLayerPreset) => void;
  onShowAll: () => void;
  onHideAll: () => void;
  onShowOnly: (cat: MapPinCategory) => void;
  onAddCategoryToRoute: (cat: MapPinCategory) => void;
  onCopyCategoryLink: (cat: MapPinCategory) => void;
  onSelectSearchResult: (pin: MapPin) => void;
  onStartPlaceCustomInCategory: (cat: MapPinCategory) => void;
  onClearAllCustomPins: () => void;
  customPinCount: number;
  spoilerFree: boolean;
  isPinCompleted: (pin: MapPin, state: TrackerState) => boolean;
}

function MiniCompletionRing({
  done,
  total,
  color,
  glyph,
  active,
}: {
  done: number;
  total: number;
  color: string;
  glyph: string;
  active: boolean;
}) {
  const size = 28;
  const stroke = 2.5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = total > 0 ? Math.min(1, done / total) : 0;
  const dashOffset = circ * (1 - pct);

  return (
    <span className="relative flex h-7 w-7 shrink-0 items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={active ? `${color}30` : 'rgba(148,163,184,0.22)'}
          strokeWidth={stroke}
        />
        {pct > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={pct >= 1 ? '#10b981' : color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
          />
        )}
      </svg>
      <span className="text-[11px] leading-none">{glyph}</span>
    </span>
  );
}

export function MapSidebar({
  open,
  onToggleOpen,
  mode,
  onModeChange,
  routeRemainingCount,
  allPins,
  scopedPins,
  activeCountyLabel,
  state,
  activeCategories,
  routeCategories,
  search,
  onSearchChange,
  hideCompleted,
  onToggleHideCompleted,
  addMode,
  onToggleAddMode,
  moveMode,
  onToggleMoveMode,
  measureMode,
  onToggleMeasureMode,
  canResetMap,
  onResetMap,
  onToggleCategory,
  onToggleGroup,
  onApplyPreset,
  onShowAll,
  onHideAll,
  onShowOnly,
  onAddCategoryToRoute,
  onCopyCategoryLink,
  onSelectSearchResult,
  onStartPlaceCustomInCategory,
  onClearAllCustomPins,
  customPinCount,
  spoilerFree,
  isPinCompleted,
}: MapSidebarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [layerQuery, setLayerQuery] = useState('');
  const [confirmClearCustom, setConfirmClearCustom] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<{ cat: MapPinCategory; x: number; y: number } | null>(null);

  useEffect(() => {
    if (!ctxMenu) return;
    const close = () => setCtxMenu(null);
    window.addEventListener('click', close);
    window.addEventListener('scroll', close, true);
    return () => {
      window.removeEventListener('click', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [ctxMenu]);

  // Pre-compute county-scoped counts and completion once per state/county change (fast O(n))
  const catStats = useMemo(() => {
    const stats = new Map<MapPinCategory, { total: number; done: number }>();
    for (let i = 0; i < scopedPins.length; i++) {
      const p = scopedPins[i];
      let entry = stats.get(p.category);
      if (!entry) {
        entry = { total: 0, done: 0 };
        stats.set(p.category, entry);
      }
      entry.total += 1;
      if (isPinCompleted(p, state)) entry.done += 1;
    }
    return stats;
  }, [scopedPins, state, isPinCompleted]);

  const q = search.trim().toLowerCase();
  const searchMatches = useMemo(() => {
    if (!q) return [];
    const results: MapPin[] = [];
    for (let i = 0; i < scopedPins.length && results.length < 25; i++) {
      const pin = scopedPins[i];
      const isMasked =
        spoilerFree &&
        (pin.category === 'secret' ||
          (pin.trophyId && state.trophies[pin.trophyId]?.spoilerRevealed === false));
      const haystack = isMasked
        ? `${pin.region ?? ''} ${PIN_CATEGORY_META[pin.category].label}`
        : `${pin.title} ${pin.region ?? ''} ${pin.notes ?? ''} ${PIN_CATEGORY_META[pin.category].label}`;
      if (haystack.toLowerCase().includes(q)) results.push(pin);
    }
    return results;
  }, [q, scopedPins, spoilerFree, state.trophies]);

  const lq = layerQuery.trim().toLowerCase();
  const filteredGroups = useMemo(() => {
    if (!lq) return PIN_CATEGORY_GROUPS;
    return PIN_CATEGORY_GROUPS.map((g) => ({
      ...g,
      categories: g.categories.filter((c) => {
        const meta = PIN_CATEGORY_META[c];
        return (
          meta.label.toLowerCase().includes(lq) ||
          meta.short.toLowerCase().includes(lq) ||
          g.label.toLowerCase().includes(lq)
        );
      }),
    })).filter((g) => g.categories.length > 0);
  }, [lq]);

  const isPresetActive = (preset: MapLayerPreset) => {
    if (Boolean(preset.hideCompleted) !== hideCompleted) return false;
    if (preset.categories === 'all') {
      return activeCategories.length === Object.keys(PIN_CATEGORY_META).length;
    }
    return (
      activeCategories.length === preset.categories.length &&
      preset.categories.every((c) => activeCategories.includes(c))
    );
  };

  const bodyContent = (
    <div className="flex flex-col h-full min-h-0">
      <div className="space-y-2.5 pb-3 border-b border-[var(--border-hairline)] shrink-0">
        {/* Marker Search (rescoped to active county) */}
        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search map pins"
            placeholder={
              activeCountyLabel
                ? `Search ${scopedPins.length} pins in ${activeCountyLabel}…`
                : `Search ${allPins.length} locations…`
            }
            className="w-full glass-well rounded-full pl-9 pr-8 py-2 text-xs outline-none placeholder:text-[var(--text-muted)]"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>

        {/* Explore / Routes / Tools Row */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="glass-well inline-flex items-center gap-1 rounded-full p-1">
            <button
              onClick={() => onModeChange('explore')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                mode === 'explore'
                  ? 'bg-[var(--glass-tab-indicator)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Explore
            </button>
            <button
              onClick={() => onModeChange('routes')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                mode === 'routes'
                  ? 'bg-[var(--glass-tab-indicator)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Bookmark className="h-3 w-3" />
              Routes
              {routeRemainingCount > 0 && (
                <span className="rounded-full bg-[var(--accent-primary)] px-1.5 text-[10px] font-bold text-white tabular-nums">
                  {routeRemainingCount}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold transition ${
              filtersOpen || hideCompleted || addMode || moveMode || measureMode
                ? 'bg-[var(--accent-soft-primary)] text-[var(--accent-primary-ink)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--hover-btn-bg)]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Tools
          </button>
        </div>

        {/* Layer Presets */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {MAP_LAYER_PRESETS.map((preset) => {
            const active = isPresetActive(preset);
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onApplyPreset(preset);
                }}
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 ${
                  active
                    ? 'glass-primary'
                    : 'glass-well text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {filtersOpen && (
          <div className="glass-well rounded-2xl p-2.5 space-y-2 text-xs">
            <label className="flex items-center justify-between px-1 py-0.5 cursor-pointer">
              <span className="text-[var(--text-secondary)]">Hide completed</span>
              <input
                type="checkbox"
                checked={hideCompleted}
                onChange={onToggleHideCompleted}
                className="accent-[var(--accent-primary)]"
              />
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={onToggleAddMode}
                className={`inline-flex items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-semibold transition ${
                  addMode ? 'bg-teal-500 text-white' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                <Plus className="h-3 w-3" /> Add
              </button>
              <button
                onClick={onToggleMoveMode}
                className={`inline-flex items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-semibold transition ${
                  moveMode ? 'bg-amber-500 text-white' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                <Move className="h-3 w-3" /> Move
              </button>
              <button
                onClick={onToggleMeasureMode}
                className={`inline-flex items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-semibold transition ${
                  measureMode ? 'bg-rose-500 text-white' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                <Ruler className="h-3 w-3" /> Ruler
              </button>
            </div>
            {canResetMap && (
              <button
                onClick={onResetMap}
                className="w-full inline-flex items-center justify-center gap-1 rounded-full bg-[var(--bg-surface)] py-1.5 text-[11px] font-semibold text-[var(--accent-secondary-ink)]"
              >
                <RotateCcw className="h-3 w-3" /> Reset filters &amp; route
              </button>
            )}
          </div>
        )}

        {q && (
          <div className="max-h-44 overflow-y-auto glass-well rounded-2xl divide-y divide-[var(--border-hairline)]">
            {searchMatches.length === 0 ? (
              <div className="px-3 py-3 text-xs text-[var(--text-muted)] text-center">
                No matching markers{activeCountyLabel ? ` in ${activeCountyLabel}` : ''}
              </div>
            ) : (
              searchMatches.map((pin) => {
                const done = isPinCompleted(pin, state);
                const meta = PIN_CATEGORY_META[pin.category];
                return (
                  <button
                    key={pin.id}
                    onClick={() => onSelectSearchResult(pin)}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-left hover:bg-[var(--hover-btn-bg)] transition"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ background: done ? '#10b981' : pin.color ?? meta.color }}
                    />
                    <span className="min-w-0 flex-1">
                      <span className={`block truncate text-xs font-semibold ${done ? 'line-through text-[var(--text-muted)]' : ''}`}>
                        {pin.title}
                      </span>
                      <span className="block truncate text-[11px] text-[var(--text-muted)]">
                        {meta.short}{pin.region ? ` · ${pin.region}` : ''}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Categories Header + Search Within Layers */}
      <div className="pt-2.5 pb-2 space-y-2 shrink-0">
        <div className="flex items-center justify-between text-xs px-0.5">
          <span className="font-semibold text-[var(--text-muted)]">
            Layers{activeCountyLabel ? ` · ${activeCountyLabel}` : ''}
          </span>
          <div className="flex items-center gap-3 font-semibold">
            <button onClick={onShowAll} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              All
            </button>
            <button onClick={onHideAll} className="text-[var(--accent-primary-ink)]">
              None
            </button>
          </div>
        </div>
        <label className="relative flex items-center">
          <Filter className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <input
            value={layerQuery}
            onChange={(e) => setLayerQuery(e.target.value)}
            aria-label="Filter layer categories"
            placeholder="Filter layers…"
            className="w-full glass-well rounded-full pl-8 pr-7 py-1.5 text-[11px] outline-none placeholder:text-[var(--text-muted)]"
          />
          {layerQuery && (
            <button
              type="button"
              onClick={() => setLayerQuery('')}
              className="absolute right-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Clear layer filter"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </label>
      </div>

      {/* Grouped Layer Toggles w/ Completion Rings */}
      <div className="flex-1 overflow-y-auto pr-0.5 pb-3 space-y-3 pwa-scroll-contain">
        {filteredGroups.length === 0 ? (
          <div className="py-6 text-center text-xs text-[var(--text-muted)]">
            No layer matches “{layerQuery}”
          </div>
        ) : (
          filteredGroups.map((group) => {
            let groupTotal = 0;
            let groupDone = 0;
            for (const c of group.categories) {
              const s = catStats.get(c);
              if (s) {
                groupTotal += s.total;
                groupDone += s.done;
              }
            }
            const allGroupActive = group.categories.every((c) => activeCategories.includes(c));
            return (
              <div key={group.id} className="space-y-1">
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    onToggleGroup(group.categories);
                  }}
                  className="w-full flex items-center justify-between py-1.5 px-1 text-left"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className={`flex h-4.5 w-4.5 items-center justify-center rounded-md border transition shrink-0 ${
                        allGroupActive
                          ? 'bg-[var(--accent-primary)] border-transparent text-white'
                          : 'border-[var(--text-muted)]/45 text-transparent'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                    <span className="text-xs font-bold truncate">{group.label}</span>
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                    {groupDone}/{groupTotal}
                  </span>
                </button>

                <div className="space-y-0.5">
                  {group.categories.map((cat) => {
                    const meta = PIN_CATEGORY_META[cat];
                    const stats = catStats.get(cat) ?? { total: 0, done: 0 };
                    const trackerProg = !activeCountyLabel ? getCategoryTrackerProgress(cat, state) : null;
                    const active = activeCategories.includes(cat);
                    const inRoute = routeCategories.includes(cat);

                    return (
                      <div
                        key={cat}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          setCtxMenu({
                            cat,
                            x: Math.min(window.innerWidth - 180, e.clientX),
                            y: Math.min(window.innerHeight - 210, e.clientY),
                          });
                        }}
                        className={`group flex items-center gap-2 rounded-xl px-1.5 py-1.5 transition ${
                          active ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                        } hover:bg-[var(--hover-btn-bg)]`}
                      >
                        <button
                          onClick={() => {
                            triggerHaptic('light');
                            onToggleCategory(cat);
                          }}
                          className="flex h-4 w-4 items-center justify-center rounded-md shrink-0 transition"
                          style={{
                            background: active ? meta.color : 'transparent',
                            border: `1.5px solid ${active ? meta.color : 'rgba(148,163,184,0.6)'}`,
                          }}
                          aria-label={`Toggle ${meta.label}`}
                        >
                          {active && <Check className="h-2.5 w-2.5 stroke-[3] text-white" />}
                        </button>

                        <button
                          onClick={() => {
                            triggerHaptic('light');
                            onToggleCategory(cat);
                          }}
                          className="flex flex-1 items-center gap-2 min-w-0 text-left"
                        >
                          <MiniCompletionRing
                            done={stats.total > 0 ? stats.done : trackerProg?.done ?? 0}
                            total={stats.total > 0 ? stats.total : trackerProg?.total ?? 0}
                            color={meta.color}
                            glyph={meta.glyph}
                            active={active}
                          />
                          <span className="truncate text-xs font-medium">{meta.short}</span>
                          {inRoute && <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />}
                        </button>

                        <span className="text-[11px] tabular-nums text-[var(--text-muted)] shrink-0">
                          {stats.total > 0
                            ? `${stats.done}/${stats.total}`
                            : trackerProg
                              ? `${trackerProg.done}/${trackerProg.total}`
                              : '0'}
                        </span>

                        {stats.total === 0 ? (
                          <button
                            onClick={() => onStartPlaceCustomInCategory(cat)}
                            className="rounded-md p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            aria-label={`Place ${meta.short} pin`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => onShowOnly(cat)}
                            className="rounded-md p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            title={`Solo ${meta.short}`}
                            aria-label={`Show only ${meta.short}`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}

        {customPinCount > 0 && (
          <div className="pt-1">
            {confirmClearCustom ? (
              <div className="flex items-center gap-2 rounded-2xl bg-rose-500/12 border border-rose-500/25 px-3 py-2 text-xs">
                <span className="text-rose-700 dark:text-rose-200 flex-1">Delete {customPinCount} custom?</span>
                <button
                  onClick={() => {
                    onClearAllCustomPins();
                    setConfirmClearCustom(false);
                  }}
                  className="rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-semibold text-white"
                >
                  Yes
                </button>
                <button
                  onClick={() => setConfirmClearCustom(false)}
                  className="rounded-full glass-well px-2.5 py-1 text-[11px] font-semibold"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmClearCustom(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove custom ({customPinCount})
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Phone-Only Map Layers Bottom Sheet */}
      <GlassBottomSheet
        open={open}
        onClose={onToggleOpen}
        title="Map Layers"
        subtitle={
          activeCountyLabel
            ? `${scopedPins.length} locations in ${activeCountyLabel}`
            : `${allPins.length} total locations`
        }
        initialSnap="full"
      >
        <div className="h-[64dvh] min-h-[340px] flex flex-col">{bodyContent}</div>
      </GlassBottomSheet>

      {ctxMenu && (
        <div
          className="fixed z-[900] w-44 rounded-2xl liquid-glass-sheet p-1.5 shadow-2xl space-y-0.5 text-[var(--text-primary)]"
          style={{ left: ctxMenu.x, top: ctxMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)] truncate">
            {PIN_CATEGORY_META[ctxMenu.cat].short}
          </div>
          <button
            onClick={() => {
              onShowOnly(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <Eye className="h-3.5 w-3.5 text-sky-500" /> Solo layer
          </button>
          <button
            onClick={() => {
              onShowAll();
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <Layers className="h-3.5 w-3.5" /> Show all
          </button>
          <button
            onClick={() => {
              onHideAll();
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <EyeOff className="h-3.5 w-3.5" /> Hide all
          </button>
          <div className="my-1 border-t border-[var(--border-hairline)]" />
          <button
            onClick={() => {
              onAddCategoryToRoute(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <Route className="h-3.5 w-3.5 text-amber-500" /> Add to route
          </button>
          <button
            onClick={() => {
              onCopyCategoryLink(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <Copy className="h-3.5 w-3.5 text-emerald-500" /> Copy link
          </button>
        </div>
      )}
    </>
  );
}
