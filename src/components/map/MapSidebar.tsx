import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Plus,
  Route,
  Search,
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
  onClose: () => void;
  allPins: MapPin[];
  state: TrackerState;
  activeCategories: MapPinCategory[];
  routeCategories: MapPinCategory[];
  search: string;
  onSearchChange: (q: string) => void;
  onToggleCategory: (cat: MapPinCategory) => void;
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
  onClose,
  allPins,
  state,
  activeCategories,
  routeCategories,
  search,
  onSearchChange,
  onToggleCategory,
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
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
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

  if (!open) return null;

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

  const toggleGroup = (id: string) =>
    setCollapsedGroups((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <aside
      className="fixed inset-x-3 top-20 bottom-24 z-[700] lg:static lg:inset-auto lg:z-[520] flex flex-col w-auto sm:w-80 lg:w-76 max-h-none lg:max-h-full glass-panel-strong rounded-[26px] overflow-hidden border border-white/15 shrink-0 shadow-2xl lg:shadow-none"
      aria-label="Map Layers & Search"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-sky-400" />
          <span className="text-xs font-bold tracking-wide uppercase">Layers & Pins</span>
        </div>
        <button
          onClick={onClose}
          className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white transition"
          aria-label="Collapse layers sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Show All / Hide All + Search */}
      <div className="p-3 space-y-2.5 border-b border-white/10">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={onShowAll}
            className="glass-pill inline-flex items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold hover:bg-white/15 transition"
          >
            <Eye className="h-3 w-3" /> Show all
          </button>
          <button
            onClick={onHideAll}
            className="glass-pill inline-flex items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold hover:bg-white/15 transition"
          >
            <EyeOff className="h-3 w-3" /> Hide all
          </button>
        </div>

        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search pins & districts…"
            className="glass-subtle w-full rounded-xl pl-8 pr-7 py-2 text-xs outline-none placeholder:text-slate-400"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-2.5 text-slate-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>

        {q && (
          <div className="max-h-44 overflow-y-auto rounded-xl bg-slate-950/60 border border-white/10 divide-y divide-white/5">
            <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              {searchMatches.length} marker{searchMatches.length === 1 ? '' : 's'} found
            </div>
            {searchMatches.length === 0 ? (
              <div className="px-2.5 py-3 text-[11px] text-slate-400 text-center">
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
                    className="w-full flex items-center gap-2 px-2.5 py-2 text-left hover:bg-white/10 transition"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ background: done ? '#10b981' : pin.color ?? meta.color }}
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-[11px] font-semibold ${
                          done ? 'line-through text-slate-400' : ''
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

      {/* Grouped Category List */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        <p className="px-1.5 text-[10px] text-slate-400">
          Right-click any category for Show only, Route, or Copy link.
        </p>

        {PIN_CATEGORY_GROUPS.map((group) => {
          const isCollapsed = Boolean(collapsedGroups[group.id]);
          const groupPins = allPins.filter((p) => group.categories.includes(p.category));
          return (
            <div key={group.id} className="rounded-2xl bg-slate-900/25 dark:bg-white/[0.03] border border-white/8 overflow-hidden">
              <button
                onClick={() => toggleGroup(group.id)}
                className="w-full flex items-center justify-between px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-300 hover:bg-white/5 transition"
              >
                <span className="flex items-center gap-1.5">
                  {isCollapsed ? (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  {group.label}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 tabular-nums">
                  {groupPins.length} pin{groupPins.length === 1 ? '' : 's'}
                </span>
              </button>

              {!isCollapsed && (
                <div className="px-1.5 pb-2 grid grid-cols-1 gap-1">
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
                        className={`group flex items-center gap-2 rounded-xl px-2 py-1.5 text-left transition ${
                          active
                            ? 'bg-white/10 text-white'
                            : 'text-slate-400 opacity-65 hover:opacity-100 hover:bg-white/5'
                        }`}
                      >
                        <button
                          onClick={() => onToggleCategory(cat)}
                          className="flex flex-1 items-center gap-2 min-w-0 text-left"
                          title={`Toggle ${meta.label} (right-click for options)`}
                        >
                          <span
                            className="flex h-5 w-5 items-center justify-center rounded-md text-[10px] shrink-0"
                            style={{
                              background: active ? meta.color : 'rgba(148,163,184,0.2)',
                              color: '#fff',
                            }}
                          >
                            {meta.glyph}
                          </span>
                          <span
                            className={`truncate text-[11px] font-semibold ${
                              active ? '' : 'line-through'
                            }`}
                          >
                            {meta.short}
                          </span>
                          {inRoute && (
                            <span
                              className="h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0"
                              title="In active route"
                            />
                          )}
                        </button>

                        <span className="text-[10px] tabular-nums text-slate-400 shrink-0">
                          {catPins.length > 0
                            ? `${donePins}/${catPins.length}`
                            : trackerProg
                              ? `${trackerProg.done}/${trackerProg.total}`
                              : '0'}
                        </span>

                        {catPins.length === 0 ? (
                          <button
                            onClick={() => onStartPlaceCustomInCategory(cat)}
                            className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white transition"
                            title={`Place a ${meta.short} pin on the map`}
                            aria-label={`Place ${meta.short} pin`}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        ) : (
                          <button
                            onClick={() => onShowOnly(cat)}
                            className="opacity-0 group-hover:opacity-100 focus:opacity-100 rounded-md px-1.5 py-0.5 text-[9px] font-semibold bg-white/10 hover:bg-white/20 text-slate-200 transition"
                            title={`Show only ${meta.short}`}
                          >
                            Only
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Remove Custom Pins control */}
        {customPinCount > 0 && (
          <div className="pt-1 px-1">
            {confirmClearCustom ? (
              <div className="flex items-center gap-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 px-2.5 py-2">
                <span className="text-[10px] text-rose-200 flex-1">
                  Remove all {customPinCount} custom pins?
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

      {/* Category Right-Click Context Menu */}
      {ctxMenu && (
        <div
          className="fixed z-[900] w-44 glass-panel-strong rounded-2xl border border-white/20 p-1.5 shadow-2xl space-y-0.5"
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
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/15 transition"
          >
            <Eye className="h-3.5 w-3.5 text-sky-400" /> Show only
          </button>
          <button
            onClick={() => {
              onShowAll();
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/15 transition"
          >
            <Layers className="h-3.5 w-3.5 text-slate-300" /> Show all
          </button>
          <button
            onClick={() => {
              onHideAll();
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/15 transition"
          >
            <EyeOff className="h-3.5 w-3.5 text-slate-400" /> Hide all
          </button>
          <div className="my-1 border-t border-white/10" />
          <button
            onClick={() => {
              onAddCategoryToRoute(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/15 transition"
          >
            <Route className="h-3.5 w-3.5 text-amber-400" /> Add to route
          </button>
          <button
            onClick={() => {
              onCopyCategoryLink(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="w-full flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/15 transition"
          >
            <Copy className="h-3.5 w-3.5 text-emerald-400" /> Copy link
          </button>
        </div>
      )}
    </aside>
  );
}
