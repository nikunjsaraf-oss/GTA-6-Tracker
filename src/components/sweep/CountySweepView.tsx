import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, MapPin as MapPinIcon, Navigation, Search } from 'lucide-react';
import { loadAllMapPins, PIN_CATEGORY_META } from '../../data/mapPins';
import { CHECKLIST_MAP } from '../../data/checklist';
import type { MapPin, MapPinCategory, TrackerState } from '../../types';
import {
  currentCounty, groupPinsByCounty, isMissablePin, isPinFound, nextStop,
} from '../../utils/countySweep';
import { CategoryIcon } from '../map/categoryIcons';
import { isPlatinumFocus, isPlatinumPin, platinumChecklistIds } from '../../utils/focus';
import { analyseCoach, loadCoachMemory } from '../../utils/coach';
import { computeAnalyticsMemoized } from '../../utils/progress';

interface Props {
  state: TrackerState;
  onToggleChecklistSubItem: (checklistId: string, subId: string) => void;
  onToggleTrophySubItem: (trophyId: string, subId: string) => void;
  onToggleTrophyUnlocked: (trophyId: string, unlocked: boolean) => void;
  onToggleDroneCell: (vanId: string, raceNum: 1 | 2 | 3) => void;
  onToggleCustomPinDone: (pinId: string) => void;
  onSetChecklistValue: (itemId: string, value: number) => void;
  onMigratePinIds?: (aliases: Record<string, string>) => void;
  onShowOnMap: (pinId: string) => void;
}

const RESUME_KEY = 'gta6-county-sweep-resume-v1';
const PAGE = 60;

interface Resume { countyId?: string; hideCompleted?: boolean; category?: string; lastPinId?: string; x?: number; y?: number }

function loadResume(): Resume {
  try { return JSON.parse(window.localStorage.getItem(RESUME_KEY) ?? '{}') as Resume; } catch { return {}; }
}

export function CountySweepView(props: Props) {
  const { state } = props;
  const [dataPins, setDataPins] = useState<MapPin[]>([]);
  const [search, setSearch] = useState('');
  const [resume, setResume] = useState<Resume>(() => loadResume());
  const [hideCompleted, setHideCompleted] = useState(Boolean(resume.hideCompleted));
  const [category, setCategory] = useState<string>(resume.category ?? 'all');
  const [expanded, setExpanded] = useState<string | null>(resume.countyId ?? null);
  const [visibleCount, setVisibleCount] = useState(PAGE);
  const platinum = isPlatinumFocus(state);
  const [platinumOnly, setPlatinumOnly] = useState(platinum);
  useEffect(() => { setPlatinumOnly(platinum); }, [platinum]);
  const platinumIds = useMemo(() => platinumChecklistIds(state), [state]);
  const coach = useMemo(
    () => analyseCoach(state, computeAnalyticsMemoized(state), loadCoachMemory()),
    [state],
  );
  const migratedRef = useRef(false);

  useEffect(() => {
    let alive = true;
    loadAllMapPins().then(({ pins, aliases }) => {
      if (!alive) return;
      setDataPins(pins);
      if (!migratedRef.current) { migratedRef.current = true; props.onMigratePinIds?.(aliases); }
    }).catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const allPins = useMemo<MapPin[]>(() => {
    const builtIn = dataPins.map((pin) => {
      const ov = state.pinOverrides[pin.id];
      return ov ? { ...pin, x: ov.x, y: ov.y, isApprox: false } : pin;
    });
    return [...builtIn, ...state.customPins];
  }, [dataPins, state.pinOverrides, state.customPins]);

  const groups = useMemo(() => groupPinsByCounty(allPins, state), [allPins, state]);
  const current = useMemo(() => currentCounty(groups), [groups]);
  const expandedId = expanded ?? current?.id ?? null;
  const hiddenSet = useMemo(() => new Set(state.hiddenPinIds), [state.hiddenPinIds]);
  const totalFound = groups.reduce((s, g) => s + g.found, 0);
  const totalPins = groups.reduce((s, g) => s + g.total, 0);

  const persist = (patch: Resume) => {
    setResume((prev) => {
      const next = { ...prev, ...patch };
      try { window.localStorage.setItem(RESUME_KEY, JSON.stringify(next)); } catch { /* quota */ }
      return next;
    });
  };

  const togglePin = (pin: MapPin) => {
    const wasFound = isPinFound(pin, state, hiddenSet);
    persist({ countyId: expandedId ?? undefined, lastPinId: pin.id, x: pin.x, y: pin.y });
    if (pin.droneVanId) {
      ([1, 2, 3] as const).forEach((r) => {
        const cur = Boolean(state.droneMatrix[`${pin.droneVanId}-${r}`]);
        if (wasFound === cur) props.onToggleDroneCell(pin.droneVanId as string, r);
      });
      return;
    }
    if (pin.checklistId && pin.subItemId) return props.onToggleChecklistSubItem(pin.checklistId, pin.subItemId);
    if (pin.trophyId && pin.subItemId) return props.onToggleTrophySubItem(pin.trophyId, pin.subItemId);
    if (pin.trophyId) return props.onToggleTrophyUnlocked(pin.trophyId, !wasFound);
    props.onToggleCustomPinDone(pin.id);
    // Category-linked count sync: ticking a flamingo/card/etc. here moves the
    // 100% checklist count (and therefore Fast) by one, and vice versa.
    const linkedId = PIN_CATEGORY_META[pin.category]?.linkedChecklistId;
    if (linkedId && linkedId !== 'main-story' && CHECKLIST_MAP[linkedId] && !CHECKLIST_MAP[linkedId].isCurrency) {
      const cur = state.checklist[linkedId]?.current ?? 0;
      props.onSetChecklistValue(linkedId, cur + (wasFound ? -1 : 1));
    }
  };

  const categories = useMemo(() => {
    const set = new Set<MapPinCategory>();
    for (const g of groups) for (const p of g.pins) set.add(p.category);
    return [...set].sort((a, b) => PIN_CATEGORY_META[a].label.localeCompare(PIN_CATEGORY_META[b].label));
  }, [groups]);

  const matches = (pin: MapPin) => {
    if (platinumOnly && !isPlatinumPin(pin, platinumIds, PIN_CATEGORY_META[pin.category]?.linkedChecklistId)) return false;
    if (category !== 'all' && pin.category !== category) return false;
    if (hideCompleted && isPinFound(pin, state, hiddenSet)) return false;
    const q = search.trim().toLowerCase();
    if (q && !`${pin.title} ${PIN_CATEGORY_META[pin.category].label} ${pin.region ?? ''}`.toLowerCase().includes(q)) return false;
    return true;
  };

  const next = current ? nextStop(current, state, resume.x != null ? { x: resume.x, y: resume.y ?? 0 } : null) : null;

  if (!dataPins.length) {
    return <div className="glass-card p-8 text-center text-xs text-[var(--text-muted)]">Loading county sweep…</div>;
  }

  return (
    <div className="space-y-3">
      <div className="glass-card rounded-3xl p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">South → North sweep</div>
            <div className="text-2xl font-bold tabular-nums">{totalFound.toLocaleString()} / {totalPins.toLocaleString()}</div>
            <div className="text-xs text-[var(--text-muted)]">{platinum ? 'Platinum focus · trophy-needed items first' : 'Everything except main missions'} · ticks sync Map, 100% &amp; Fast</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold tabular-nums">{totalPins ? Math.round((totalFound / totalPins) * 1000) / 10 : 0}%</div>
            <div className="text-xs text-[var(--text-muted)]">{(totalPins - totalFound).toLocaleString()} remaining</div>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${totalPins ? (totalFound / totalPins) * 100 : 0}%` }} />
        </div>
      </div>

      {coach.enabled && coach.countyFocus && (
        <div className="glass-well rounded-2xl px-3.5 py-2.5 text-xs" aria-label="Coach county focus">
          <span className="font-semibold">Coach: </span>
          <span className="text-[var(--text-muted)]">
            {coach.headline} · fatigue {coach.fatigueScore}/100 ({coach.fatigueLevel}) · {coach.sessionPlan.summary}
          </span>
        </div>
      )}

      {next && current && (
        <div className="glass-card rounded-3xl p-4" aria-label="Next stop">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Navigation className="h-3.5 w-3.5" /> Next stop · {current.name}
            {isMissablePin(next) && <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400"><AlertTriangle className="h-3.5 w-3.5" /> Missable</span>}
          </div>
          <div className="mt-2 flex items-center gap-3">
            <CategoryIcon category={next.category} size={40} />
            <div className="min-w-0 flex-1">
              <div className="break-words font-bold leading-snug">{next.title}</div>
              <div className="break-words text-xs leading-relaxed text-[var(--text-muted)]">
                {PIN_CATEGORY_META[next.category].label}{next.region ? ` · ${next.region}` : ''}{next.isApprox ? ' · Approximate' : ''}
              </div>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => togglePin(next)} className="glass-primary min-h-11 flex-1 px-4 text-sm font-bold">
              Mark done — next
            </button>
            <button type="button" onClick={() => props.onShowOnMap(next.id)} className="glass-pill min-h-11 px-4 text-sm font-bold" aria-label={`Show ${next.title} on map`}>
              Map
            </button>
          </div>
        </div>
      )}

      <div className="glass-card space-y-2 rounded-3xl p-3">
        <label className="flex min-h-11 items-center gap-2 rounded-full bg-slate-900/5 px-3 dark:bg-white/10">
          <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setVisibleCount(PAGE); }}
            placeholder="Search sweep items"
            aria-label="Search sweep items"
            className="w-full bg-transparent text-base outline-none"
          />
        </label>
        <div className="flex gap-2">
          <select
            value={category}
            aria-label="Filter by category"
            onChange={(e) => { setCategory(e.target.value); setVisibleCount(PAGE); persist({ category: e.target.value }); }}
            className="min-h-11 min-w-0 flex-1 rounded-full bg-slate-900/5 px-3 text-sm font-semibold dark:bg-white/10"
          >
            <option value="all">All categories</option>
            {categories.map((c) => <option key={c} value={c}>{PIN_CATEGORY_META[c].label}</option>)}
          </select>
          <button
            type="button"
            aria-pressed={hideCompleted}
            onClick={() => { const v = !hideCompleted; setHideCompleted(v); persist({ hideCompleted: v }); }}
            className={`min-h-11 shrink-0 rounded-full px-3.5 text-sm font-bold ${hideCompleted ? 'glass-primary' : 'glass-pill'}`}
          >
            Hide done
          </button>
          <button
            type="button"
            aria-pressed={platinumOnly}
            onClick={() => { setPlatinumOnly(!platinumOnly); setVisibleCount(PAGE); }}
            className={`min-h-11 shrink-0 rounded-full px-3.5 text-sm font-bold ${platinumOnly ? 'glass-primary' : 'glass-pill'}`}
          >
            Platinum only
          </button>
        </div>
      </div>

      {groups.map((group) => {
        const isOpen = expandedId === group.id;
        const filtered = isOpen ? group.pins.filter(matches) : [];
        const shown = filtered.slice(0, visibleCount);
        return (
          <section key={group.id} className="glass-card overflow-hidden rounded-3xl" aria-label={group.name}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => { setExpanded(isOpen ? '' : group.id); setVisibleCount(PAGE); persist({ countyId: group.id }); }}
              className="flex min-h-[64px] w-full items-center gap-3 p-4 text-left"
            >
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: group.color }} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{group.name}{current?.id === group.id ? ' · current' : ''}</span>
                <span className="block text-xs tabular-nums text-[var(--text-muted)]">
                  {group.found.toLocaleString()}/{group.total.toLocaleString()} · {group.remaining.toLocaleString()} remaining
                </span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                  <span className="block h-full rounded-full" style={{ width: `${group.percent}%`, background: group.color }} />
                </span>
              </span>
              <span className="shrink-0 text-sm font-bold tabular-nums">{group.percent}%</span>
              <ChevronDown className={`h-5 w-5 shrink-0 transition ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
              <div className="border-t border-[var(--border-hairline)]">
                {shown.length === 0 && <p className="p-4 text-sm text-[var(--text-muted)]">Nothing matches here.</p>}
                {shown.map((pin) => {
                  const found = isPinFound(pin, state, hiddenSet);
                  return (
                    <div key={pin.id} className="flex min-h-[56px] items-center gap-2 border-b border-[var(--border-hairline)] px-3 py-2 last:border-b-0">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={found}
                        aria-label={`Mark ${pin.title} ${found ? 'not done' : 'done'}`}
                        onClick={() => togglePin(pin)}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 transition ${found ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-400/50 text-transparent'}`}
                      >
                        <Check className="h-5 w-5" strokeWidth={3} />
                      </button>
                      <CategoryIcon category={pin.category} size={32} done={found} />
                      <div className="min-w-0 flex-1">
                        <div className={`break-words text-sm font-semibold leading-snug ${found ? 'line-through opacity-55' : ''}`}>{pin.title}</div>
                        <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-[var(--text-muted)]">
                          <span>{PIN_CATEGORY_META[pin.category].label}</span>
                          {pin.region && <span>· {pin.region}</span>}
                          {pin.isApprox && <span>· Approximate</span>}
                          {isPlatinumPin(pin, platinumIds, PIN_CATEGORY_META[pin.category]?.linkedChecklistId) && <span className="font-bold text-[var(--accent-secondary-ink)]">· Trophy</span>}
                          {isMissablePin(pin) && <span className="inline-flex items-center gap-0.5 font-bold text-amber-600 dark:text-amber-400"><AlertTriangle className="h-3 w-3" /> Missable</span>}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => props.onShowOnMap(pin.id)}
                        aria-label={`Show ${pin.title} on map`}
                        className="glass-pill flex h-11 w-11 shrink-0 items-center justify-center"
                      >
                        <MapPinIcon className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  );
                })}
                {filtered.length > shown.length && (
                  <button type="button" onClick={() => setVisibleCount((v) => v + PAGE)} className="min-h-11 w-full text-sm font-bold text-[var(--accent-primary-ink)]">
                    Show more ({shown.length.toLocaleString()} of {filtered.length.toLocaleString()})
                  </button>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
