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
import { BookOpen, CheckSquare, ExternalLink, MapPin, Search, ShieldAlert, Trophy, X } from 'lucide-react';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { PLATINUM_GUIDE, STORY_100_GUIDE } from '../../data/guides';
import { DEFAULT_MAP_PINS, PIN_CATEGORY_META } from '../../data/mapPins';
import { MISSABLE_ENTRIES } from '../../data/missables';
import { RESEARCH_SOURCES } from '../../data/sources';
import { TROPHIES } from '../../data/trophies';
import type { NavSection } from '../../types';
import { GlassBadge } from '../common/GlassBadge';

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
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;

    const trophies = TROPHIES.filter((t) => {
      const hay = `${t.name} ${t.officialDescription} ${t.unlockExplanation} ${t.category} ${t.relatedMissions.join(' ')} ${t.tips.join(' ')}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 6);

    const checklist = CHECKLIST_ITEMS.filter((c) => {
      const hay = `${c.name} ${c.oneLiner} ${c.category} ${c.instructions.join(' ')} ${c.tips.join(' ')}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 6);

    const guides = [...STORY_100_GUIDE, ...PLATINUM_GUIDE].filter((g) => {
      const hay = `${g.title} ${g.summary} ${g.steps.join(' ')} ${g.phaseLabel}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 4);

    const missables = MISSABLE_ENTRIES.filter((m) => {
      const hay = `${m.title} ${m.whatCanBeMissed} ${m.howToPrevent}`.toLowerCase();
      return hay.includes(q);
    }).slice(0, 3);

    const sources = RESEARCH_SOURCES.filter((s) =>
      `${s.name} ${s.title} ${s.summary}`.toLowerCase().includes(q)
    ).slice(0, 3);

    const pins = DEFAULT_MAP_PINS.filter((p) => {
      if (spoilerFree && p.category === 'secret') return false;
      return `${p.title} ${p.region ?? ''} ${p.notes ?? ''} ${PIN_CATEGORY_META[p.category]?.label ?? ''}`
        .toLowerCase()
        .includes(q);
    }).slice(0, 6);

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
            <div className="py-6 px-3 text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try searching for <button onClick={() => setQuery('vault')} className="underline">vault</button>,{' '}
                <button onClick={() => setQuery('meditation')} className="underline">meditation</button>,{' '}
                <button onClick={() => setQuery('Felipe')} className="underline">Felipe</button>,{' '}
                <button onClick={() => setQuery('drone')} className="underline">drone</button>, or{' '}
                <button onClick={() => setQuery('bug')} className="underline">bug</button>.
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
