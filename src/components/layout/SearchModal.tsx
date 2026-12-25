/*
 * ============================================================================
 * FILE: src/components/layout/SearchModal.tsx — Instant Global Search (Cmd+K)
 * ============================================================================
 * In plain English:
 *   When you press Cmd+K (or tap the magnifying glass icon), this popup lets
 *   you search across the entire app at once — PS5 trophies, Story 100% tasks,
 *   Leonida map pins (like "Lombank" or "VCIA"), walkthrough guides, save notes,
 *   and research sources. Clicking a result jumps straight to it.
 * ============================================================================
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckSquare, Clock, ExternalLink, MapPin, Search, ShieldAlert, Trophy, X } from 'lucide-react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { PLATINUM_GUIDE, STORY_100_GUIDE } from '../../data/guides';
import { DEFAULT_MAP_PINS, PIN_CATEGORY_META } from '../../data/mapPins';
import { MISSABLE_ENTRIES } from '../../data/missables';
import { RESEARCH_SOURCES } from '../../data/sources';
import { TROPHIES } from '../../data/trophies';
import type { NavSection } from '../../types';
import { SearchIndex, type SearchDoc } from '../../utils/searchIndex';
import { GlassBadge } from '../common/GlassBadge';

const RECENT_SEARCHES_KEY = 'gta6-recent-searches-v1';

const TROPHY_MAP = Object.fromEntries(TROPHIES.map((t) => [t.id, t]));
const CHECKLIST_MAP = Object.fromEntries(CHECKLIST_ITEMS.map((c) => [c.id, c]));
const ALL_GUIDES = [...STORY_100_GUIDE, ...PLATINUM_GUIDE];
const GUIDE_MAP = Object.fromEntries(ALL_GUIDES.map((g) => [g.id, g]));
const MISSABLE_MAP = Object.fromEntries(MISSABLE_ENTRIES.map((m) => [m.id, m]));
const SOURCE_MAP = Object.fromEntries(RESEARCH_SOURCES.map((s) => [s.id, s]));
const PIN_MAP = Object.fromEntries(DEFAULT_MAP_PINS.map((p) => [p.id, p]));

const ALL_SEARCH_DOCS: SearchDoc[] = [
  ...TROPHIES.map((t) => ({
    id: t.id,
    kind: 'trophy' as const,
    title: t.name,
    subtitle: t.officialDescription,
    keywords: `${t.name} ${t.officialDescription} ${t.unlockExplanation} ${t.category} ${t.relatedMissions.join(' ')} ${t.tips.join(' ')}`,
    spoiler: t.hidden,
  })),
  ...CHECKLIST_ITEMS.map((c) => ({
    id: c.id,
    kind: 'checklist' as const,
    title: c.name,
    subtitle: c.oneLiner,
    keywords: `${c.name} ${c.oneLiner} ${c.category} ${c.instructions.join(' ')} ${c.tips.join(' ')}`,
  })),
  ...ALL_GUIDES.map((g) => ({
    id: g.id,
    kind: 'guide' as const,
    title: g.title,
    subtitle: g.summary,
    keywords: `${g.title} ${g.summary} ${g.steps.join(' ')} ${g.phaseLabel}`,
  })),
  ...MISSABLE_ENTRIES.map((m) => ({
    id: m.id,
    kind: 'missable' as const,
    title: m.title,
    subtitle: m.whatCanBeMissed,
    keywords: `${m.title} ${m.whatCanBeMissed} ${m.howToPrevent}`,
  })),
  ...RESEARCH_SOURCES.map((s) => ({
    id: s.id,
    kind: 'source' as const,
    title: s.name,
    subtitle: s.title,
    keywords: `${s.name} ${s.title} ${s.summary}`,
  })),
  ...DEFAULT_MAP_PINS.map((p) => ({
    id: p.id,
    kind: 'pin' as const,
    title: p.title,
    subtitle: p.region ?? PIN_CATEGORY_META[p.category]?.label,
    keywords: `${p.title} ${p.region ?? ''} ${p.notes ?? ''} ${PIN_CATEGORY_META[p.category]?.label ?? ''} ${p.category}`,
    spoiler: p.category === 'secret',
  })),
];
const GLOBAL_SEARCH_INDEX = new SearchIndex(ALL_SEARCH_DOCS);

function loadRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string').slice(0, 6) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(term: string) {
  const clean = term.trim();
  if (clean.length < 2) return;
  try {
    const next = [clean, ...loadRecentSearches().filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  spoilerFree: boolean;
  onSelectTrophy: (trophyId: string) => void;
  onSelectChecklist: (checklistId: string) => void;
  onSelectGuide: (guideId: string, track: 'story_100' | 'platinum') => void;
  onSelectPin?: (pinId: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function SearchModal({
  open,
  onClose,
  spoilerFree,
  onSelectTrophy,
  onSelectChecklist,
  onSelectGuide,
  onSelectPin,
  onNavigate,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>(() => (typeof window !== 'undefined' ? loadRecentSearches() : []));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setRecent(loadRecentSearches());
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      if (query.trim().length >= 2) saveRecentSearch(query);
      setQuery('');
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return null;

    const hits = GLOBAL_SEARCH_INDEX.search(q, 60);
    const trophies = hits
      .filter((d) => d.kind === 'trophy')
      .map((d) => TROPHY_MAP[d.id])
      .filter(Boolean)
      .slice(0, 6);
    const checklist = hits
      .filter((d) => d.kind === 'checklist')
      .map((d) => CHECKLIST_MAP[d.id])
      .filter(Boolean)
      .slice(0, 6);
    const guides = hits
      .filter((d) => d.kind === 'guide')
      .map((d) => GUIDE_MAP[d.id])
      .filter(Boolean)
      .slice(0, 4);
    const missables = hits
      .filter((d) => d.kind === 'missable')
      .map((d) => MISSABLE_MAP[d.id])
      .filter(Boolean)
      .slice(0, 3);
    const sources = hits
      .filter((d) => d.kind === 'source')
      .map((d) => SOURCE_MAP[d.id])
      .filter(Boolean)
      .slice(0, 3);
    const pins = hits
      .filter((d) => d.kind === 'pin')
      .map((d) => PIN_MAP[d.id])
      .filter((p) => Boolean(p) && !(spoilerFree && p.category === 'secret'))
      .slice(0, 6);

    return { trophies, checklist, guides, missables, sources, pins };
  }, [query, spoilerFree]);

  if (!open) return null;

  const hasAny =
    results &&
    (results.trophies.length > 0 ||
      results.checklist.length > 0 ||
      results.guides.length > 0 ||
      results.missables.length > 0 ||
      results.sources.length > 0 ||
      results.pins.length > 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 backdrop-blur-sm p-4 pt-16 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="hud-panel-strong w-full max-w-2xl rounded-[28px] overflow-hidden animate-fade-up"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Global search"
      >
        <div className="flex items-center gap-3 border-b border-slate-500/15 px-4 py-3.5">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search trophies, 100% tasks, map pins, and guides"
            placeholder="Search trophies, 100% tasks, Felipe, Kingpin Bowling, WAiNK, bugs…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
          <button
            onClick={onClose}
            className="rounded-full p-1 text-slate-400 hover:bg-slate-500/10"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {!results && (
            <div className="py-5 px-3 text-center space-y-3">
              {recent.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
                    <Clock className="h-3 w-3" /> Recent
                  </span>
                  {recent.map((r) => (
                    <button
                      key={r}
                      onClick={() => setQuery(r)}
                      className="rounded-full border border-slate-500/20 bg-slate-500/10 px-2.5 py-0.5 text-[11px] hover:bg-slate-500/20 transition"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fuzzy Trie search — try <button onClick={() => setQuery('yoga')} className="underline">yoga</button>,{' '}
                <button onClick={() => setQuery('vault')} className="underline">vault</button>,{' '}
                <button onClick={() => setQuery('waink')} className="underline">waink</button>,{' '}
                <button onClick={() => setQuery('drone')} className="underline">drone</button>, or even a typo like{' '}
                <button onClick={() => setQuery('medittation')} className="underline">medittation</button>.
              </p>
            </div>
          )}

          {results && !hasAny && (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          )}

          {results && results.trophies.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Trophies
              </div>
              <div className="space-y-1">
                {results.trophies.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      onSelectTrophy(t.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-2xl px-3 py-2 text-left hover:bg-slate-500/10 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Trophy className="h-4 w-4 text-amber-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">
                          {spoilerFree && t.hidden ? `${t.name} (Hidden)` : t.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {spoilerFree && t.hidden ? 'Hidden description — click to inspect' : t.officialDescription}
                        </div>
                      </div>
                    </div>
                    <GlassBadge tone={t.grade === 'gold' ? 'amber' : t.grade === 'platinum' ? 'platinum' : 'neutral'}>
                      {t.grade}
                    </GlassBadge>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results && results.checklist.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Story 100% Checklist
              </div>
              <div className="space-y-1">
                {results.checklist.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      onSelectChecklist(c.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-2xl px-3 py-2 text-left hover:bg-slate-500/10 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckSquare className="h-4 w-4 text-rose-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{c.name}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{c.oneLiner}</div>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                      {c.isCurrency ? `$${c.requiredCount.toLocaleString()}` : `${c.requiredCount}`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results && results.guides.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Guides
              </div>
              <div className="space-y-1">
                {results.guides.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => {
                      onSelectGuide(g.id, g.track);
                      onClose();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-2xl px-3 py-2 text-left hover:bg-slate-500/10 transition"
                  >
                    <BookOpen className="h-4 w-4 text-sky-500 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate">{g.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {g.track === 'story_100' ? 'Story 100% Guide' : 'Platinum Guide'} · {g.phaseLabel}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results && results.missables.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Save Strategy &amp; Notes
              </div>
              <div className="space-y-1">
                {results.missables.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      onNavigate('missables');
                      onClose();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-2xl px-3 py-2 text-left hover:bg-slate-500/10 transition"
                  >
                    <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{m.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {m.whatCanBeMissed}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results && results.pins.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Leonida Map Pins
              </div>
              <div className="space-y-1">
                {results.pins.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      if (onSelectPin) {
                        onSelectPin(p.id);
                      } else {
                        onNavigate('map');
                      }
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-2.5 rounded-2xl px-3 py-2 text-left hover:bg-slate-500/10 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="h-4 w-4 text-[var(--accent-secondary-ink)] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{p.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {PIN_CATEGORY_META[p.category]?.label ?? p.category}
                          {p.region ? ` · ${p.region}` : ''}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results && results.sources.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Research Sources
              </div>
              <div className="space-y-1">
                {results.sources.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-between gap-2.5 rounded-2xl px-3 py-2 text-left hover:bg-slate-500/10 transition"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{s.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{s.title}</div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
