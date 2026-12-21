/*
 * ============================================================================
 * FILE: src/components/map/MapSidebar.tsx — The Map's Left Category Control Panel
 * ============================================================================
 * In plain English:
 *   The collapsible left panel attached to the Interactive Map. Lets you search
 *   pins, switch between Explore and Routes modes, show or hide individual
 *   category layers (Vaults, Banks, Drones, Stunts, etc.), hide completed pins,
 *   and right-click any category for quick actions.
 * ============================================================================
 */
import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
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

interface MapSidebarProps {
  open: boolean;
  onToggleOpen: () => void;
  mode: 'explore' | 'routes';
  onModeChange: (m: 'explore' | 'routes') => void;
  routeRemainingCount: number;
  allPins: MapPin[];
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

export function MapSidebar({
  open,
  onToggleOpen,
  mode,
  onModeChange,
  routeRemainingCount,
  allPins,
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
  const [confirmClearCustom, setConfirmClearCustom] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<{
    cat: MapPinCategory;
    x: number;
    y: number;
  } | null>(null);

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

  const q = search.trim().toLowerCase();
  const searchMatches = q
    ? allPins
        .filter((pin) => {
          const isMasked =
            spoilerFree &&
            (pin.category === 'secret' ||
              (pin.trophyId && state.trophies[pin.trophyId]?.spoilerRevealed === false));
          const haystack = isMasked
            ? `${pin.region ?? ''} ${PIN_CATEGORY_META[pin.category].label}`
            : `${pin.title} ${pin.region ?? ''} ${pin.notes ?? ''} ${PIN_CATEGORY_META[pin.category].label}`;
          return haystack.toLowerCase().includes(q);
        })
        .slice(0, 20)
    : [];

  return (
    <div
      className={`relative z-[540] shrink-0 transition-all duration-200 ${
        open
          ? 'fixed inset-y-20 left-3 w-[280px] lg:static lg:inset-auto lg:w-[280px] lg:h-full'
          : 'w-0 h-0 lg:h-full'
      }`}
    >
      {/* Protruding Collapse/Expand Handle Tab on Right Edge (matches reference UI) */}
      <button
        onClick={onToggleOpen}
        className={`hidden lg:flex items-center justify-center absolute top-24 z-[550] h-9 w-5 rounded-r-lg bg-[#0d0f17]/95 border border-l-0 border-white/15 text-slate-300 hover:text-white shadow-lg transition ${
          open ? '-right-5' : 'left-0'
        }`}
        aria-label={open ? 'Collapse sidebar' : 'Expand sidebar'}
        title={open ? 'Collapse sidebar' : 'Expand sidebar'}
      >
        {open ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>

      {open && (
        <aside
          className="flex flex-col h-full w-[280px] bg-[#0d0f17]/95 backdrop-blur-xl text-slate-100 rounded-[22px] lg:rounded-none lg:rounded-l-[24px] border border-white/12 lg:border-0 lg:border-r lg:border-white/10 overflow-hidden shadow-2xl lg:shadow-none"
          aria-label="Explore Leonida Sidebar"
        >
          {/* Header: VI badge + Explore Leonida + Community Map pill */}
          <div className="px-3.5 pt-3.5 pb-2.5 space-y-2.5 border-b border-white/8">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex h-7 w-7 items-center justify-center cp-cut-sm rounded-[var(--radius-btn)] bg-[var(--hero-accent)] text-[12px] font-display font-bold text-[#07080c] shadow-sm shrink-0">
                  VI
                </div>
                <span className="text-[13px] font-bold tracking-tight truncate">
                  Explore Leonida
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-slate-300 shrink-0">
                  TRACKER MAP
                </span>
              </div>
              <button
                onClick={onToggleOpen}
                className="lg:hidden rounded-full p-1 text-slate-400 hover:text-white"
                aria-label="Close sidebar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Search Input */}
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="Search map pins or counties"
                placeholder="Search pins or counties"
                className="w-full rounded bg-[#0c0f16] border border-white/15 pl-8 pr-7 py-1.5 font-mono text-xs text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-[var(--hero-accent)]"
              />
              {search && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-2 text-slate-400 hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>

            {/* Segmented Mode Toggle: Explore | Routes + Filters */}
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onModeChange('explore')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    mode === 'explore'
                      ? 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] font-display font-bold uppercase tracking-wider shadow-sm'
                      : 'bg-[#161923] text-slate-300 border border-white/10 hover:text-white'
                  }`}
                >
                  Explore
                </button>
                <button
                  onClick={() => onModeChange('routes')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    mode === 'routes'
                      ? 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] font-display font-bold uppercase tracking-wider shadow-sm'
                      : 'bg-[#161923] text-slate-300 border border-white/10 hover:text-white'
                  }`}
                >
                  <Bookmark className="h-3 w-3" />
                  Routes
                  {routeRemainingCount > 0 && (
                    <span className="rounded-full bg-amber-400 px-1.5 text-[9px] font-bold text-slate-950 tabular-nums">
                      {routeRemainingCount}
                    </span>
                  )}
                </button>
              </div>

              <button
                onClick={() => setFiltersOpen((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                  filtersOpen || hideCompleted || addMode || moveMode || measureMode
                    ? 'text-[var(--hero-secondary)] bg-white/10 border border-white/25'
                    : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <SlidersHorizontal className="h-3 w-3" />
                Filters
              </button>
            </div>

            {/* Expandable Quick Tools / Filters */}
            {filtersOpen && (
              <div className="rounded-xl bg-[#141722] border border-white/10 p-2 space-y-1.5 text-[11px]">
                <label className="flex items-center justify-between px-1 py-0.5 cursor-pointer">
                  <span className="text-slate-300">Hide completed pins</span>
                  <input
                    type="checkbox"
                    checked={hideCompleted}
                    onChange={onToggleHideCompleted}
                    className="accent-[var(--hero-accent)]"
                  />
                </label>
                <div className="grid grid-cols-3 gap-1 pt-0.5">
                  <button
                    onClick={onToggleAddMode}
                    className={`inline-flex items-center justify-center gap-1 rounded-lg py-1 text-[10px] font-semibold transition ${
                      addMode ? 'bg-teal-600 text-white' : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    <Plus className="h-3 w-3" /> Add
                  </button>
                  <button
                    onClick={onToggleMoveMode}
                    className={`inline-flex items-center justify-center gap-1 rounded-lg py-1 text-[10px] font-semibold transition ${
                      moveMode ? 'bg-amber-600 text-white' : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    <Move className="h-3 w-3" /> Move
                  </button>
                  <button
                    onClick={onToggleMeasureMode}
                    className={`inline-flex items-center justify-center gap-1 rounded-lg py-1 text-[10px] font-semibold transition ${
                      measureMode ? 'bg-rose-600 text-white' : 'bg-white/8 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    <Ruler className="h-3 w-3" /> Measure
                  </button>
                </div>
                {canResetMap && (
                  <button
                    onClick={onResetMap}
                    className="w-full inline-flex items-center justify-center gap-1 rounded-lg bg-white/8 hover:bg-white/15 py-1 text-[10px] font-semibold text-sky-300"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset filters &amp; route
                  </button>
                )}
              </div>
            )}

            {/* Search Dropdown Results */}
            {q && (
              <div className="max-h-44 overflow-y-auto rounded-xl bg-[#141722] border border-white/10 divide-y divide-white/5">
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {searchMatches.length} result{searchMatches.length === 1 ? '' : 's'}
                </div>
                {searchMatches.length === 0 ? (
                  <div className="px-2.5 py-3 text-[11px] text-slate-500 text-center">
                    No matching markers
                  </div>
                ) : (
                  searchMatches.map((pin) => {
                    const done = isPinCompleted(pin, state);
                    const meta = PIN_CATEGORY_META[pin.category];
                    return (
                      <button
                        key={pin.id}
                        onClick={() => onSelectSearchResult(pin)}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-left hover:bg-white/10 transition"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ background: done ? '#10b981' : pin.color ?? meta.color }}
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={`block truncate text-[11px] font-semibold ${
                              done ? 'line-through text-slate-400' : 'text-slate-100'
                            }`}
                          >
                            {pin.title}
                          </span>
                          <span className="block truncate text-[10px] text-slate-400">
                            {meta.short}
                            {pin.region ? ` · ${pin.region}` : ''}
                          </span>
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Categories Section Header */}
          <div className="px-3.5 pt-2.5 pb-1.5 space-y-1">
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-bold uppercase tracking-wider text-slate-400">Categories</span>
              <span className="text-slate-400 tabular-nums">
                {activeCategories.length === Object.keys(PIN_CATEGORY_META).length
                  ? 'All shown'
                  : `${activeCategories.length} active`}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <button onClick={onShowAll} className="text-slate-400 hover:text-white transition">
                Show all
              </button>
              <button onClick={onHideAll} className="text-sky-400 hover:text-sky-300 font-medium transition">
                Hide all
              </button>
            </div>
          </div>

          {/* Scrollable Category Groups matching Reference Checkboxes & Circular Icons */}
          <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-3">
            {PIN_CATEGORY_GROUPS.map((group) => {
              const groupPins = allPins.filter((p) => group.categories.includes(p.category));
              const allGroupActive = group.categories.every((c) => activeCategories.includes(c));
              return (
                <div key={group.id} className="space-y-1">
                  {/* Group Row */}
                  <button
                    onClick={() => onToggleGroup(group.categories)}
                    className="w-full flex items-center justify-between py-1 text-left hover:opacity-90 transition"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-[5px] border transition shrink-0 ${
                          allGroupActive
                            ? 'bg-white border-white text-slate-950'
                            : 'border-slate-500 bg-transparent text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                      <span className="text-xs font-bold text-slate-100 truncate">
                        {group.label}
                      </span>
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                      {groupPins.length}
                    </span>
                  </button>

                  {/* Subcategory Rows */}
                  <div className="space-y-0.5 pl-0.5">
                    {group.categories.map((cat) => {
                      const meta = PIN_CATEGORY_META[cat];
                      const catPins = allPins.filter((p) => p.category === cat);
                      const donePins = catPins.filter((p) => isPinCompleted(p, state)).length;
                      const trackerProg = getCategoryTrackerProgress(cat, state);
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
                          className={`group flex items-center gap-2 rounded-xl px-1 py-1 transition ${
                            active ? 'opacity-100' : 'opacity-50 hover:opacity-85'
                          } hover:bg-white/[0.05]`}
                        >
                          {/* Color-coded rounded-square checkbox */}
                          <button
                            onClick={() => onToggleCategory(cat)}
                            className="flex h-4 w-4 items-center justify-center rounded-[5px] shrink-0 transition"
                            style={{
                              background: active ? meta.color : 'transparent',
                              border: `1.5px solid ${active ? meta.color : '#64748b'}`,
                            }}
                            aria-label={`Toggle ${meta.label}`}
                          >
                            {active && <Check className="h-3 w-3 stroke-[3] text-slate-950" />}
                          </button>

                          {/* Circular tinted icon badge */}
                          <button
                            onClick={() => onToggleCategory(cat)}
                            className="flex flex-1 items-center gap-2 min-w-0 text-left"
                          >
                            <span
                              className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] shrink-0"
                              style={{
                                background: `${meta.color}28`,
                                border: `1px solid ${meta.color}55`,
                              }}
                            >
                              {meta.glyph}
                            </span>
                            <span className="truncate text-[11.5px] font-medium text-slate-200">
                              {meta.short}
                            </span>
                            {inRoute && (
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0"
                                title="In active route"
                              />
                            )}
                          </button>

                          <span className="text-[11px] tabular-nums text-slate-400 shrink-0">
                            {catPins.length > 0
                              ? `${donePins}/${catPins.length}`
                              : trackerProg
                                ? `${trackerProg.done}/${trackerProg.total}`
                                : '0'}
                          </span>

                          {catPins.length === 0 ? (
                            <button
                              onClick={() => onStartPlaceCustomInCategory(cat)}
                              className="rounded-md p-0.5 text-slate-400 hover:text-white"
                              title={`Place a ${meta.short} pin`}
                              aria-label={`Place ${meta.short} pin`}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => onShowOnly(cat)}
                              className="rounded-md p-0.5 text-slate-500 hover:text-white transition"
                              title={`Show only ${meta.short}`}
                              aria-label={`Show only ${meta.short}`}
                            >
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {customPinCount > 0 && (
              <div className="pt-1">
                {confirmClearCustom ? (
                  <div className="flex items-center gap-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 px-2.5 py-2">
                    <span className="text-[10px] text-rose-200 flex-1">
                      Delete {customPinCount} custom pin{customPinCount === 1 ? '' : 's'}?
                    </span>
                    <button
                      onClick={() => {
                        onClearAllCustomPins();
                        setConfirmClearCustom(false);
                      }}
                      className="rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-bold text-white"
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setConfirmClearCustom(false)}
                      className="rounded-lg bg-white/10 px-2 py-1 text-[10px] text-slate-200"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmClearCustom(true)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 py-1.5 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20 transition"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove my markers ({customPinCount})
                  </button>
                )}
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Category Right-Click Context Menu */}
      {ctxMenu && (
        <div
          className="fixed z-[900] w-44 rounded-2xl bg-[#141722]/95 backdrop-blur-xl border border-white/15 p-1.5 shadow-2xl space-y-0.5 text-slate-100"
          style={{ left: ctxMenu.x, top: ctxMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
            {PIN_CATEGORY_META[ctxMenu.cat].short}
          </div>
          <button
            onClick={() => {
              onShowOnly(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/10 transition"
          >
            <Eye className="h-3.5 w-3.5 text-sky-400" /> Show only
          </button>
          <button
            onClick={() => {
              onShowAll();
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/10 transition"
          >
            <Layers className="h-3.5 w-3.5 text-slate-300" /> Show all
          </button>
          <button
            onClick={() => {
              onHideAll();
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/10 transition"
          >
            <EyeOff className="h-3.5 w-3.5 text-slate-400" /> Hide all
          </button>
          <div className="my-1 border-t border-white/10" />
          <button
            onClick={() => {
              onAddCategoryToRoute(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/10 transition"
          >
            <Route className="h-3.5 w-3.5 text-amber-400" /> Add to route
          </button>
          <button
            onClick={() => {
              onCopyCategoryLink(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/10 transition"
          >
            <Copy className="h-3.5 w-3.5 text-emerald-400" /> Copy link
          </button>
        </div>
      )}
    </div>
  );
}
