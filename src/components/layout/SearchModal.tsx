/*
 * ============================================================================
 * FILE: src/components/layout/SearchModal.tsx — Frosted Spotlight Search
 * ============================================================================
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckSquare, Clock, ExternalLink, Search, ShieldAlert, Trophy, X } from 'lucide-react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { PLATINUM_GUIDE, STORY_100_GUIDE } from '../../data/guides';
import { DEFAULT_MAP_PINS, PIN_CATEGORY_META } from '../../data/mapPins';
import { CategoryIcon } from '../map/categoryIcons';
import { MISSABLE_ENTRIES } from '../../data/missables';
import { RESEARCH_SOURCES } from '../../data/sources';
import { TROPHIES } from '../../data/trophies';
import type { NavSection } from '../../types';
import { SearchIndex, type SearchDoc } from '../../utils/searchIndex';
import { GlassBadge } from '../common/GlassBadge';
import { useShellScaleEffect } from '../ui/LiquidGlass';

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

  useShellScaleEffect(open);

  useEffect(() => {
    if (open) {
      setRecent(loadRecentSearches());
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      if (query.trim().length >= 2) saveRecentSearch(query);
      setQuery('');
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return null;

    const hits = GLOBAL_SEARCH_INDEX.search(q, 60);
    return {
      trophies: hits.filter((d) => d.kind === 'trophy').map((d) => TROPHY_MAP[d.id]).filter(Boolean).slice(0, 6),
      checklist: hits.filter((d) => d.kind === 'checklist').map((d) => CHECKLIST_MAP[d.id]).filter(Boolean).slice(0, 6),
      guides: hits.filter((d) => d.kind === 'guide').map((d) => GUIDE_MAP[d.id]).filter(Boolean).slice(0, 4),
      missables: hits.filter((d) => d.kind === 'missable').map((d) => MISSABLE_MAP[d.id]).filter(Boolean).slice(0, 3),
      sources: hits.filter((d) => d.kind === 'source').map((d) => SOURCE_MAP[d.id]).filter(Boolean).slice(0, 3),
      pins: hits
        .filter((d) => d.kind === 'pin')
        .map((d) => PIN_MAP[d.id])
        .filter((p) => Boolean(p) && !(spoilerFree && p.category === 'secret'))
        .slice(0, 6),
    };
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
      className="fixed inset-0 z-[85] flex items-start justify-center bg-slate-950/38 dark:bg-black/55 backdrop-blur-md p-3 pt-[max(1rem,env(safe-area-inset-top))] sm:pt-20 drawer-scrim-in"
      onClick={onClose}
    >
      <div
        className="liquid-glass-sheet w-full max-w-2xl rounded-[28px] overflow-hidden animate-fade-up"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Global search"
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5">
          <Search className="h-4.5 w-4.5 text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search trophies, 100% tasks, map pins, and guides"
            placeholder="Search tasks, trophies, map pins, guides…"
            className="w-full bg-transparent text-[15px] outline-none placeholder:text-[var(--text-muted)]"
          />
          <button
            onClick={onClose}
            className="rounded-full p-1.5 glass-well text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[68dvh] overflow-y-auto p-3 space-y-4 pwa-scroll-contain">
          {!results && (
            <div className="py-6 px-3 text-center space-y-3">
              {recent.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)] mr-1">
                    <Clock className="h-3 w-3" /> Recent
                  </span>
                  {recent.map((r) => (
                    <button
                      key={r}
                      onClick={() => setQuery(r)}
                      className="glass-pill px-3 py-1 text-xs font-medium"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
              <p className="text-xs text-[var(--text-muted)]">
                Try{' '}
                <button onClick={() => setQuery('yoga')} className="text-[var(--accent-primary-ink)] font-semibold hover:underline">yoga</button>,{' '}
                <button onClick={() => setQuery('vault')} className="text-[var(--accent-primary-ink)] font-semibold hover:underline">vault</button>,{' '}
                <button onClick={() => setQuery('waink')} className="text-[var(--accent-primary-ink)] font-semibold hover:underline">waink</button>, or{' '}
                <button onClick={() => setQuery('drone')} className="text-[var(--accent-primary-ink)] font-semibold hover:underline">drone</button>.
              </p>
            </div>
          )}

          {results && !hasAny && (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              No matches found for &ldquo;{query}&rdquo;.
            </div>
          )}

          {results && results.trophies.length > 0 && (
            <div>
              <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-muted)]">Trophies</div>
              <div className="space-y-1">
                {results.trophies.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      onSelectTrophy(t.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-[var(--hover-btn-bg)] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Trophy className="h-4 w-4 text-amber-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">
                          {spoilerFree && t.hidden ? `${t.name} (Hidden)` : t.name}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] truncate">
                          {spoilerFree && t.hidden ? 'Hidden description — tap to inspect' : t.officialDescription}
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
              <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-muted)]">Story 100%</div>
              <div className="space-y-1">
                {results.checklist.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      onSelectChecklist(c.id);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-[var(--hover-btn-bg)] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckSquare className="h-4 w-4 text-rose-500 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{c.name}</div>
                        <div className="text-xs text-[var(--text-muted)] truncate">{c.oneLiner}</div>
                      </div>
                    </div>
                    <span className="text-xs text-[var(--text-muted)] tabular-nums shrink-0">
                      {c.isCurrency ? `$${c.requiredCount.toLocaleString()}` : `${c.requiredCount}`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results && results.pins.length > 0 && (
            <div>
              <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-muted)]">Map Locations</div>
              <div className="space-y-1">
                {results.pins.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      if (onSelectPin) onSelectPin(p.id);
                      else onNavigate('map');
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-[var(--hover-btn-bg)] transition"
                  >
                    <CategoryIcon category={p.category} size={28} />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{p.title}</div>
                      <div className="text-xs text-[var(--text-muted)] truncate">
                        {PIN_CATEGORY_META[p.category]?.label ?? p.category}
                        {p.region ? ` · ${p.region}` : ''}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results && results.guides.length > 0 && (
            <div>
              <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-muted)]">Guides</div>
              <div className="space-y-1">
                {results.guides.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => {
                      onSelectGuide(g.id, g.track);
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-[var(--hover-btn-bg)] transition"
                  >
                    <BookOpen className="h-4 w-4 text-sky-500 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate">{g.title}</div>
                      <div className="text-xs text-[var(--text-muted)] truncate">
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
              <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-muted)]">Save Strategy</div>
              <div className="space-y-1">
                {results.missables.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      onNavigate('missables');
                      onClose();
                    }}
                    className="w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-[var(--hover-btn-bg)] transition"
                  >
                    <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{m.title}</div>
                      <div className="text-xs text-[var(--text-muted)] truncate">{m.whatCanBeMissed}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results && results.sources.length > 0 && (
            <div>
              <div className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--text-muted)]">Sources</div>
              <div className="space-y-1">
                {results.sources.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-between gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-[var(--hover-btn-bg)] transition"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{s.name}</div>
                      <div className="text-xs text-[var(--text-muted)] truncate">{s.title}</div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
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
