/*
 * ============================================================================
 * FILE: src/components/map/MapSidebar.tsx — Liquid Glass Map Layers Panel
 * ============================================================================
 * Phone-first GlassBottomSheet (half snap, map stays visible) with:
 *  - Segmented All / 100% / Trophies drawer tabs (persisted)
 *  - Icon-rail jump navigation with IntersectionObserver scrollspy
 *  - Group eye toggles separate from collapse chevrons
 *  - Category rows with ONLY/ALL solo pill + expandable marker lists
 *    (per-pin found checkboxes)
 *  - Layer presets + user-saved filter sets (persisted)
 *  - Marker search, layer filter, Tools (add/move/measure), context menu
 *  - Sticky footer: Hide found + Save set
 * ============================================================================
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  Filter,
  Layers,
  List,
  Move,
  Plus,
  RotateCcw,
  Route,
  Ruler,
  Save,
  SlidersHorizontal,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { CHECKLIST_MAP } from '../../data/checklist';
import {
  getCategoryTrackerProgress,
  PIN_CATEGORY_GROUPS,
  PIN_CATEGORY_META,
} from '../../data/mapPins';
import type { MapPin, MapPinCategory, TrackerState } from '../../types';
import { MAP_LAYER_PRESETS, type MapLayerPreset } from '../../utils/mapPipeline';
import { computeAnalytics } from '../../utils/progress';
import { GlassBottomSheet, triggerHaptic } from '../ui/LiquidGlass';
import { CategoryIcon } from './categoryIcons';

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
  onApplyFilterSet: (categories: MapPinCategory[], hideCompleted: boolean) => void;
  onTogglePinDone: (pin: MapPin) => void;
}

type DrawerTab = 'all' | 'hundred' | 'trophies';

interface SavedFilterSet {
  name: string;
  categories: MapPinCategory[];
  hideCompleted: boolean;
}

const TAB_STORAGE_KEY = 'gta6-map-drawer-tab-v1';
const FILTER_SETS_STORAGE_KEY = 'gta6-map-filter-sets-v1';
const MARKER_PAGE_INITIAL = 60;
const MARKER_PAGE_STEP = 120;

// Icon-rail jump nav uses a representative category's SVG marker per group.
const GROUP_RAIL_CATEGORY: Record<string, MapPinCategory> = {
  robberies: 'vault',
  activities: 'race',
  services: 'safehouse',
  collections: 'flamingo',
  custom: 'custom',
};

const DRAWER_TABS: { id: DrawerTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'hundred', label: '100%' },
  { id: 'trophies', label: 'Trophies' },
];

function loadDrawerTab(): DrawerTab {
  try {
    const raw = window.localStorage.getItem(TAB_STORAGE_KEY);
    if (raw === 'hundred' || raw === 'trophies' || raw === 'all') return raw;
  } catch {
    /* storage unavailable — fall through to default */
  }
  return 'all';
}

function loadFilterSets(): SavedFilterSet[] {
  try {
    const raw = window.localStorage.getItem(FILTER_SETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const sets: SavedFilterSet[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const candidate = entry as Partial<SavedFilterSet>;
      if (typeof candidate.name !== 'string' || !candidate.name.trim()) continue;
      if (!Array.isArray(candidate.categories)) continue;
      const categories = candidate.categories.filter(
        (c): c is MapPinCategory =>
          typeof c === 'string' &&
          Object.prototype.hasOwnProperty.call(PIN_CATEGORY_META, c),
      );
      sets.push({
        name: candidate.name,
        categories,
        hideCompleted: Boolean(candidate.hideCompleted),
      });
    }
    return sets;
  } catch {
    return [];
  }
}

function MiniCompletionRing({
  done,
  total,
  color,
  category,
  active,
}: {
  done: number;
  total: number;
  color: string;
  category: MapPinCategory;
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
      <CategoryIcon category={category} size={19} />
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
  onApplyFilterSet,
  onTogglePinDone,
}: MapSidebarProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [layerQuery, setLayerQuery] = useState('');
  const [confirmClearCustom, setConfirmClearCustom] = useState(false);
  const [ctxMenu, setCtxMenu] = useState<{ cat: MapPinCategory; x: number; y: number } | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>(loadDrawerTab);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [activeGroupId, setActiveGroupId] = useState<string | null>(
    PIN_CATEGORY_GROUPS[0]?.id ?? null,
  );
  const [expandedCategory, setExpandedCategory] = useState<MapPinCategory | null>(null);
  const [visibleMarkerCount, setVisibleMarkerCount] = useState(MARKER_PAGE_INITIAL);
  const [filterSets, setFilterSets] = useState<SavedFilterSet[]>(loadFilterSets);
  const [savedFlash, setSavedFlash] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const groupRefs = useRef(new Map<string, HTMLDivElement>());

  useEffect(() => {
    try {
      window.localStorage.setItem(TAB_STORAGE_KEY, drawerTab);
    } catch {
      /* storage unavailable */
    }
  }, [drawerTab]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FILTER_SETS_STORAGE_KEY, JSON.stringify(filterSets));
    } catch {
      /* storage unavailable */
    }
  }, [filterSets]);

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

  const isMasked = (pin: MapPin) =>
    spoilerFree &&
    (pin.category === 'secret' ||
      Boolean(pin.trophyId && state.trophies[pin.trophyId]?.spoilerRevealed === false));


  // Trophy linkage per category: direct meta link, any scoped pin's trophyId,
  // or the linked checklist item's related trophies.
  const trophyIdsByCategory = useMemo(() => {
    const map = new Map<MapPinCategory, Set<string>>();
    if (drawerTab !== 'trophies') return map;
    const add = (cat: MapPinCategory, trophyId: string) => {
      let set = map.get(cat);
      if (!set) {
        set = new Set<string>();
        map.set(cat, set);
      }
      set.add(trophyId);
    };
    for (const cat of Object.keys(PIN_CATEGORY_META) as MapPinCategory[]) {
      const meta = PIN_CATEGORY_META[cat];
      if (meta.linkedTrophyId) add(cat, meta.linkedTrophyId);
      if (meta.linkedChecklistId) {
        const item = CHECKLIST_MAP[meta.linkedChecklistId];
        if (item) {
          for (const trophyId of item.relatedTrophyIds) add(cat, trophyId);
        }
      }
    }
    for (const pin of scopedPins) {
      if (pin.trophyId) add(pin.category, pin.trophyId);
    }
    return map;
  }, [drawerTab, scopedPins]);

  const analytics = useMemo(
    () => (drawerTab === 'all' ? null : computeAnalytics(state)),
    [drawerTab, state],
  );

  const lq = layerQuery.trim().toLowerCase();
  const filteredGroups = useMemo(() => {
    return PIN_CATEGORY_GROUPS.map((group) => ({
      ...group,
      categories: group.categories.filter((cat) => {
        const meta = PIN_CATEGORY_META[cat];
        if (drawerTab === 'hundred' && !meta.linkedChecklistId) return false;
        if (drawerTab === 'trophies' && !(trophyIdsByCategory.get(cat)?.size)) return false;
        if (!lq) return true;
        return (
          meta.label.toLowerCase().includes(lq) ||
          meta.short.toLowerCase().includes(lq) ||
          group.label.toLowerCase().includes(lq)
        );
      }),
    })).filter((group) => group.categories.length > 0);
  }, [drawerTab, lq, trophyIdsByCategory]);

  const visibleGroupIds = filteredGroups.map((g) => g.id).join('|');

  // Scrollspy: highlight the rail icon for the group at the top of the list.
  useEffect(() => {
    const root = scrollRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = (entry.target as HTMLElement).dataset.groupId;
            if (id) setActiveGroupId(id);
          }
        }
      },
      { root, rootMargin: '0px 0px -70% 0px', threshold: 0 },
    );
    for (const id of visibleGroupIds.split('|')) {
      const el = groupRefs.current.get(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [visibleGroupIds, open]);

  const expandedPins = useMemo(() => {
    if (!expandedCategory) return [];
    return scopedPins.filter((pin) => pin.category === expandedCategory);
  }, [expandedCategory, scopedPins]);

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

  const jumpToGroup = (groupId: string) => {
    triggerHaptic('light');
    setCollapsedGroups((prev) => ({ ...prev, [groupId]: false }));
    setActiveGroupId(groupId);
    // Wait a frame so an uncollapsing group has its full height before scrolling.
    window.requestAnimationFrame(() => {
      const container = scrollRef.current;
      const el = groupRefs.current.get(groupId);
      if (!container || !el) return;
      container.scrollTo({ top: Math.max(0, el.offsetTop - 4), behavior: 'smooth' });
    });
  };

  const toggleExpandedCategory = (cat: MapPinCategory) => {
    triggerHaptic('light');
    setVisibleMarkerCount(MARKER_PAGE_INITIAL);
    setExpandedCategory((prev) => (prev === cat ? null : cat));
  };

  const saveFilterSet = () => {
    if (activeCategories.length === 0) return;
    triggerHaptic('success');
    setFilterSets((prev) => {
      let n = prev.length + 1;
      let name = `Set ${n}`;
      while (prev.some((s) => s.name === name)) {
        n += 1;
        name = `Set ${n}`;
      }
      return [...prev, { name, categories: [...activeCategories], hideCompleted }];
    });
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1600);
  };

  const categorySubtitle = (cat: MapPinCategory): string | null => {
    const meta = PIN_CATEGORY_META[cat];
    if (drawerTab === 'hundred' && meta.linkedChecklistId) {
      const item = CHECKLIST_MAP[meta.linkedChecklistId];
      if (!item) return null;
      const current = state.checklist[meta.linkedChecklistId]?.current ?? 0;
      return `${current}/${item.requiredCount} needed · ${item.weightPercent}% weight`;
    }
    if (drawerTab === 'trophies') {
      const count = trophyIdsByCategory.get(cat)?.size ?? 0;
      return `${count} linked ${count === 1 ? 'trophy' : 'trophies'}`;
    }
    return null;
  };

  const heroCard =
    drawerTab === 'hundred' && analytics ? (
      <div className="glass-well rounded-2xl px-3 py-2.5 shrink-0">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              Story 100%
            </div>
            <div className="text-xl font-extrabold leading-tight tabular-nums">
              {analytics.story100WeightedPercent}%
            </div>
          </div>
          <div className="text-right text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
            {analytics.story100ItemsCompleted}/{analytics.story100ItemsTotal}
            <span className="block font-medium text-[var(--text-muted)]">checklist items</span>
          </div>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--hover-btn-bg)]">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)] transition-[width] duration-500"
            style={{ width: `${Math.min(100, Math.max(0, analytics.story100WeightedPercent))}%` }}
          />
        </div>
      </div>
    ) : drawerTab === 'trophies' && analytics ? (
      <div className="glass-well rounded-2xl px-3 py-2.5 shrink-0">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
              <Trophy className="h-3.5 w-3.5 text-amber-500" /> Trophies
            </div>
            <div className="text-xl font-extrabold leading-tight tabular-nums">
              {analytics.trophiesPercent}%
            </div>
          </div>
          <div className="text-right text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
            {analytics.trophiesUnlocked}/{analytics.trophiesTotal}
            <span className="block font-medium text-[var(--text-muted)]">unlocked</span>
          </div>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--hover-btn-bg)]">
          <div
            className="h-full rounded-full bg-amber-400 transition-[width] duration-500"
            style={{ width: `${Math.min(100, Math.max(0, analytics.trophiesPercent))}%` }}
          />
        </div>
      </div>
    ) : null;

  const bodyContent = (
    <div className="flex flex-col h-full min-h-0">
      <div className="space-y-2 pb-2.5 border-b border-[var(--border-hairline)] shrink-0">
        {/* Explore / Routes / Tools Row */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="glass-well inline-flex items-center gap-1 rounded-full p-0.5">
            <button
              type="button"
              onClick={() => onModeChange('explore')}
              aria-pressed={mode === 'explore'}
              className={`min-h-[44px] rounded-full px-4 text-xs font-semibold transition ${
                mode === 'explore'
                  ? 'bg-[var(--glass-tab-indicator)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Explore
            </button>
            <button
              type="button"
              onClick={() => onModeChange('routes')}
              aria-pressed={mode === 'routes'}
              className={`inline-flex min-h-[44px] items-center gap-1 rounded-full px-4 text-xs font-semibold transition ${
                mode === 'routes'
                  ? 'bg-[var(--glass-tab-indicator)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              Routes
              {routeRemainingCount > 0 && (
                <span className="rounded-full bg-[var(--accent-primary)] px-1.5 text-[10px] font-bold text-white tabular-nums">
                  {routeRemainingCount}
                </span>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className={`inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 text-xs font-semibold transition ${
              filtersOpen || addMode || moveMode || measureMode
                ? 'bg-[var(--accent-soft-primary)] text-[var(--accent-primary-ink)]'
                : 'text-[var(--text-muted)] hover:bg-[var(--hover-btn-bg)]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Tools
          </button>
        </div>

        {/* Layer Presets + Saved Filter Sets (in Tools, keeps half-sheet list visible) */}
        {filtersOpen && (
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
                aria-pressed={active}
                className={`min-h-[44px] shrink-0 rounded-full px-3.5 text-[11px] font-semibold transition active:scale-95 ${
                  active
                    ? 'glass-primary'
                    : 'glass-well text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
          {filterSets.map((set) => (
            <span
              key={set.name}
              className="glass-pill inline-flex shrink-0 items-center rounded-full"
            >
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onApplyFilterSet([...set.categories], set.hideCompleted);
                }}
                className="min-h-[44px] pl-3.5 pr-1 text-[11px] font-semibold text-[var(--text-secondary)]"
                aria-label={`Apply saved filter set ${set.name}`}
              >
                {set.name}
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setFilterSets((prev) => prev.filter((s) => s.name !== set.name));
                }}
                className="-ml-1 flex h-11 w-11 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                aria-label={`Delete saved filter set ${set.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
        )}

        {filtersOpen && (
          <div className="glass-well rounded-2xl p-2.5 space-y-2 text-xs">
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={onToggleAddMode}
                aria-pressed={addMode}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full text-[11px] font-semibold transition ${
                  addMode ? 'bg-teal-500 text-white' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
              <button
                type="button"
                onClick={onToggleMoveMode}
                aria-pressed={moveMode}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full text-[11px] font-semibold transition ${
                  moveMode ? 'bg-amber-500 text-white' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                <Move className="h-3.5 w-3.5" /> Move
              </button>
              <button
                type="button"
                onClick={onToggleMeasureMode}
                aria-pressed={measureMode}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full text-[11px] font-semibold transition ${
                  measureMode ? 'bg-rose-500 text-white' : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                <Ruler className="h-3.5 w-3.5" /> Ruler
              </button>
            </div>
            {canResetMap && (
              <button
                type="button"
                onClick={onResetMap}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1 rounded-full bg-[var(--bg-surface)] text-[11px] font-semibold text-[var(--accent-secondary-ink)]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset filters &amp; route
              </button>
            )}
          </div>
        )}

      </div>

      {/* Segmented Drawer Tabs: All / 100% / Trophies */}
      <div className="pt-2.5 shrink-0">
        <div
          role="tablist"
          aria-label="Map layer filter"
          className="glass-well grid grid-cols-3 gap-1 rounded-full p-0.5"
        >
          {DRAWER_TABS.map((tab) => {
            const selected = drawerTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  triggerHaptic('light');
                  setDrawerTab(tab.id);
                }}
                className={`min-h-[44px] rounded-full text-xs font-bold transition ${
                  selected
                    ? 'bg-[var(--glass-tab-indicator)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {heroCard && <div className="pt-2 shrink-0">{heroCard}</div>}

      {/* Layers Header + Filter Within Layers */}
      <div className="flex items-center gap-1.5 pt-2 pb-2 shrink-0">
        <label className="relative flex flex-1 items-center min-w-0">
          <Filter className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <input
            value={layerQuery}
            onChange={(e) => setLayerQuery(e.target.value)}
            aria-label="Filter layer categories"
            placeholder={
              activeCountyLabel ? `Filter layers · ${activeCountyLabel}…` : 'Filter layers…'
            }
            className="w-full glass-well rounded-full pl-8 pr-11 min-h-[44px] text-[11px] outline-none placeholder:text-[var(--text-muted)]"
          />
          {layerQuery && (
            <button
              type="button"
              onClick={() => setLayerQuery('')}
              className="absolute right-0.5 flex h-11 w-11 items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Clear layer filter"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
        <button
          type="button"
          onClick={onShowAll}
          className="min-h-[44px] shrink-0 rounded-full px-2.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          All
        </button>
        <button
          type="button"
          onClick={onHideAll}
          className="min-h-[44px] shrink-0 rounded-full px-2.5 text-xs font-semibold text-[var(--accent-primary-ink)]"
        >
          None
        </button>
      </div>

      {/* Icon-Rail Jump Nav + Grouped Layer Toggles */}
      <div className="flex flex-1 min-h-0 gap-1">
        <nav
          aria-label="Jump to layer group"
          className="flex w-11 shrink-0 flex-col items-center gap-1 overflow-y-auto no-scrollbar py-0.5"
        >
          {filteredGroups.map((group) => {
            const isActive = activeGroupId === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => jumpToGroup(group.id)}
                aria-label={`Jump to ${group.label}`}
                aria-current={isActive ? 'true' : undefined}
                title={group.label}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-base transition active:scale-95 ${
                  isActive
                    ? 'bg-[var(--accent-soft-primary)]'
                    : 'hover:bg-[var(--hover-btn-bg)] opacity-70'
                }`}
                style={
                  isActive
                    ? { boxShadow: 'inset 0 0 0 1.5px var(--accent-primary)' }
                    : undefined
                }
              >
                <CategoryIcon category={GROUP_RAIL_CATEGORY[group.id] ?? 'custom'} size={28} />
              </button>
            );
          })}
        </nav>

        <div
          ref={scrollRef}
          className="relative flex-1 min-w-0 overflow-y-auto pr-0.5 pb-3 space-y-3 pwa-scroll-contain"
        >
          {filteredGroups.length === 0 ? (
            <div className="py-6 text-center text-xs text-[var(--text-muted)]">
              {lq
                ? `No layer matches “${layerQuery}”`
                : 'No layers in this tab'}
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
              const allGroupActive = group.categories.every((c) =>
                activeCategories.includes(c),
              );
              const anyGroupActive = group.categories.some((c) =>
                activeCategories.includes(c),
              );
              const collapsed = Boolean(collapsedGroups[group.id]);

              return (
                <div
                  key={group.id}
                  data-group-id={group.id}
                  ref={(el) => {
                    if (el) groupRefs.current.set(group.id, el);
                    else groupRefs.current.delete(group.id);
                  }}
                  className="space-y-0.5 scroll-mt-1"
                >
                  {/* Group header: eye toggle separate from collapse chevron */}
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        onToggleGroup(group.categories);
                      }}
                      aria-pressed={allGroupActive}
                      aria-label={
                        allGroupActive ? `Hide ${group.label}` : `Show ${group.label}`
                      }
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-95 ${
                        allGroupActive
                          ? 'bg-[var(--accent-soft-primary)] text-[var(--accent-primary-ink)]'
                          : anyGroupActive
                            ? 'text-[var(--text-secondary)] hover:bg-[var(--hover-btn-bg)]'
                            : 'text-[var(--text-muted)] opacity-60 hover:bg-[var(--hover-btn-bg)]'
                      }`}
                    >
                      {anyGroupActive ? (
                        <Eye className="h-4.5 w-4.5" />
                      ) : (
                        <EyeOff className="h-4.5 w-4.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedGroups((prev) => ({
                          ...prev,
                          [group.id]: !prev[group.id],
                        }))
                      }
                      aria-expanded={!collapsed}
                      className="flex min-h-[44px] flex-1 items-center justify-between gap-2 px-1 text-left min-w-0"
                    >
                      <span className="truncate text-xs font-bold">{group.label}</span>
                      <span className="flex shrink-0 items-center gap-1">
                        <span className="text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                          {groupDone}/{groupTotal}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-[var(--text-muted)] transition-transform ${
                            collapsed ? '-rotate-90' : ''
                          }`}
                        />
                      </span>
                    </button>
                  </div>

                  {!collapsed && (
                    <div className="space-y-0.5">
                      {group.categories.map((cat) => {
                        const meta = PIN_CATEGORY_META[cat];
                        const stats = catStats.get(cat) ?? { total: 0, done: 0 };
                        const trackerProg = !activeCountyLabel
                          ? getCategoryTrackerProgress(cat, state)
                          : null;
                        const active = activeCategories.includes(cat);
                        const inRoute = routeCategories.includes(cat);
                        const soloed =
                          activeCategories.length === 1 && activeCategories[0] === cat;
                        const subtitle = categorySubtitle(cat);
                        const expanded = expandedCategory === cat;

                        return (
                          <div key={cat}>
                            <div
                              onContextMenu={(e) => {
                                e.preventDefault();
                                setCtxMenu({
                                  cat,
                                  x: Math.min(window.innerWidth - 196, e.clientX),
                                  y: Math.min(window.innerHeight - 300, e.clientY),
                                });
                              }}
                              className={`flex min-h-[44px] items-center gap-0.5 rounded-xl px-0.5 transition ${
                                active ? 'opacity-100' : 'opacity-45'
                              } hover:bg-[var(--hover-btn-bg)]`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  triggerHaptic('light');
                                  onToggleCategory(cat);
                                }}
                                aria-pressed={active}
                                aria-label={`Toggle ${meta.label}`}
                                className="flex min-h-[44px] flex-1 items-center gap-2 px-1 py-1 text-left min-w-0"
                              >
                                <MiniCompletionRing
                                  done={stats.total > 0 ? stats.done : trackerProg?.done ?? 0}
                                  total={stats.total > 0 ? stats.total : trackerProg?.total ?? 0}
                                  color={meta.color}
                                  category={cat}
                                  active={active}
                                />
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center gap-1.5">
                                    <span className="truncate text-xs font-medium">
                                      {meta.short}
                                    </span>
                                    {inRoute && (
                                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                                    )}
                                  </span>
                                  {subtitle && (
                                    <span className="block truncate text-[11px] text-[var(--text-muted)] tabular-nums">
                                      {subtitle}
                                    </span>
                                  )}
                                </span>
                                <span className="shrink-0 text-[11px] tabular-nums text-[var(--text-muted)]">
                                  {stats.total > 0
                                    ? `${stats.done}/${stats.total}`
                                    : trackerProg
                                      ? `${trackerProg.done}/${trackerProg.total}`
                                      : '0'}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleExpandedCategory(cat)}
                                aria-expanded={expanded}
                                aria-label={`${expanded ? 'Hide' : 'List'} ${meta.short} markers`}
                                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-95 ${
                                  expanded
                                    ? 'bg-[var(--accent-soft-primary)] text-[var(--accent-primary-ink)]'
                                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                                }`}
                              >
                                <List className="h-4 w-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  triggerHaptic('light');
                                  if (soloed) onShowAll();
                                  else onShowOnly(cat);
                                }}
                                aria-pressed={soloed}
                                aria-label={
                                  soloed
                                    ? `Show all layers`
                                    : `Show only ${meta.short}`
                                }
                                className={`h-11 shrink-0 rounded-full px-2.5 text-[10px] font-extrabold tracking-wide transition active:scale-95 ${
                                  soloed
                                    ? 'glass-primary'
                                    : 'glass-pill text-[var(--text-secondary)]'
                                }`}
                              >
                                {soloed ? 'ALL' : 'ONLY'}
                              </button>
                            </div>

                            {expanded && (
                              <div className="glass-well ml-1 mr-0.5 mb-1.5 rounded-2xl p-1.5">
                                <div className="px-2 py-1 text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                                  {expandedPins.length} marker
                                  {expandedPins.length === 1 ? '' : 's'}
                                  {activeCountyLabel ? ` in ${activeCountyLabel}` : ''}
                                </div>
                                {expandedPins.length === 0 ? (
                                  <div className="px-2 pb-1.5">
                                    <p className="py-1 text-xs text-[var(--text-muted)]">
                                      No markers here yet.
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => onStartPlaceCustomInCategory(cat)}
                                      className="glass-pill inline-flex min-h-[44px] items-center gap-1 rounded-full px-3.5 text-[11px] font-semibold text-[var(--text-secondary)]"
                                    >
                                      <Plus className="h-3.5 w-3.5" /> Place a pin
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <div className="divide-y divide-[var(--border-hairline)]">
                                      {expandedPins
                                        .slice(0, visibleMarkerCount)
                                        .map((pin) => {
                                          const done = isPinCompleted(pin, state);
                                          const masked = isMasked(pin);
                                          const title = masked ? 'Hidden marker' : pin.title;
                                          return (
                                            <div
                                              key={pin.id}
                                              className="flex items-center gap-0.5 rounded-xl hover:bg-[var(--hover-btn-bg)] transition"
                                            >
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  triggerHaptic('light');
                                                  onTogglePinDone(pin);
                                                }}
                                                aria-pressed={done}
                                                aria-label={
                                                  done
                                                    ? `Mark ${title} not found`
                                                    : `Mark ${title} found`
                                                }
                                                className="flex h-11 w-11 shrink-0 items-center justify-center"
                                              >
                                                <span
                                                  className={`flex h-6 w-6 items-center justify-center rounded-md border transition ${
                                                    done
                                                      ? 'border-transparent bg-emerald-500 text-white'
                                                      : 'border-[var(--text-muted)]/50 text-transparent'
                                                  }`}
                                                >
                                                  <Check className="h-4 w-4 stroke-[3]" />
                                                </span>
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => onSelectSearchResult(pin)}
                                                className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 py-1 pr-2 text-left"
                                              >
                                                <CategoryIcon category={pin.category} size={24} done={done} />
                                                <span className="min-w-0">
                                                <span
                                                  className={`block truncate text-xs font-semibold ${
                                                    done
                                                      ? 'line-through text-[var(--text-muted)]'
                                                      : ''
                                                  }`}
                                                >
                                                  {title}
                                                </span>
                                                <span className="block truncate text-[11px] text-[var(--text-muted)]">
                                                  {pin.region ?? meta.short}
                                                </span>
                                                </span>
                                              </button>
                                            </div>
                                          );
                                        })}
                                    </div>
                                    {expandedPins.length > visibleMarkerCount && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setVisibleMarkerCount(
                                            (v) => v + MARKER_PAGE_STEP,
                                          )
                                        }
                                        className="min-h-[44px] w-full rounded-full text-xs font-bold text-[var(--accent-primary-ink)]"
                                      >
                                        Show more (
                                        {expandedPins.length - visibleMarkerCount} remaining)
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {customPinCount > 0 && (
            <div className="pt-1">
              {confirmClearCustom ? (
                <div className="flex items-center gap-2 rounded-2xl bg-rose-500/12 border border-rose-500/25 px-3 py-2 text-xs">
                  <span className="text-rose-700 dark:text-rose-200 flex-1">
                    Delete {customPinCount} custom?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllCustomPins();
                      setConfirmClearCustom(false);
                    }}
                    className="min-h-[44px] rounded-full bg-rose-500 px-4 text-[11px] font-semibold text-white"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearCustom(false)}
                    className="glass-well min-h-[44px] rounded-full px-4 text-[11px] font-semibold"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearCustom(true)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 text-xs font-semibold text-rose-600 dark:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                  Remove custom ({customPinCount})
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Footer: Hide found + Save filter set */}
      <div
        className="sticky bottom-0 z-10 flex shrink-0 items-center gap-2 border-t border-[var(--border-hairline)] pt-2 backdrop-blur-xl"
        style={{ backgroundColor: 'var(--bg-surface)' }}
      >
        <label className="flex min-h-[44px] flex-1 cursor-pointer items-center gap-2.5 px-1">
          <input
            type="checkbox"
            checked={hideCompleted}
            onChange={onToggleHideCompleted}
            className="h-5 w-5 shrink-0 accent-[var(--accent-primary)]"
          />
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            Hide found
          </span>
        </label>
        <button
          type="button"
          onClick={saveFilterSet}
          disabled={activeCategories.length === 0}
          className="glass-primary inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition active:scale-95 disabled:opacity-40"
        >
          {savedFlash ? (
            <>
              <Check className="h-4 w-4" /> Saved
            </>
          ) : (
            <>
              <Save className="h-4 w-4" /> Save set
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Phone-Only Map Layers Bottom Sheet — half snap keeps the map visible */}
      <GlassBottomSheet
        open={open}
        onClose={onToggleOpen}
        title="Map Layers"
        subtitle={
          activeCountyLabel
            ? `${scopedPins.length} locations in ${activeCountyLabel}`
            : `${allPins.length} total locations`
        }
        initialSnap="half"
      >
        <div className="-my-4 flex h-[calc(100%+2rem)] min-h-0 flex-col">{bodyContent}</div>
      </GlassBottomSheet>

      {ctxMenu && (
        <div
          className="fixed z-[900] w-48 rounded-2xl liquid-glass-sheet p-1.5 shadow-2xl space-y-0.5 text-[var(--text-primary)]"
          style={{ left: ctxMenu.x, top: ctxMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)] truncate">
            {PIN_CATEGORY_META[ctxMenu.cat].short}
          </div>
          <button
            type="button"
            onClick={() => {
              onShowOnly(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-2.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <Eye className="h-4 w-4 text-sky-500" /> Solo layer
          </button>
          <button
            type="button"
            onClick={() => {
              onShowAll();
              setCtxMenu(null);
            }}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-2.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <Layers className="h-4 w-4" /> Show all
          </button>
          <button
            type="button"
            onClick={() => {
              onHideAll();
              setCtxMenu(null);
            }}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-2.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <EyeOff className="h-4 w-4" /> Hide all
          </button>
          <div className="my-1 border-t border-[var(--border-hairline)]" />
          <button
            type="button"
            onClick={() => {
              onAddCategoryToRoute(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-2.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <Route className="h-4 w-4 text-amber-500" /> Add to route
          </button>
          <button
            type="button"
            onClick={() => {
              onCopyCategoryLink(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-2.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <Copy className="h-4 w-4 text-emerald-500" /> Copy link
          </button>
          <button
            type="button"
            onClick={() => {
              onStartPlaceCustomInCategory(ctxMenu.cat);
              setCtxMenu(null);
            }}
            className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-2.5 text-xs hover:bg-[var(--hover-btn-bg)]"
          >
            <Plus className="h-4 w-4 text-teal-500" /> Place pin here
          </button>
        </div>
      )}
    </>
  );
}
