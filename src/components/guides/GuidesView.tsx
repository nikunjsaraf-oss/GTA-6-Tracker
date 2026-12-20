/*
 * ============================================================================
 * FILE: src/components/guides/GuidesView.tsx — Story & Platinum Walkthroughs
 * ============================================================================
 * In plain English:
 *   Houses two separate reading tracks:
 *     1. Story 100% Guide (chronological tips from Chapter 1 to cleanup).
 *     2. Platinum Trophy Guide (strategy, warnings, and trophy walkthroughs).
 *   Lets you bookmark important sections and jump directly from any guide
 *   section to its matching trophy or checklist item.
 * ============================================================================
 */
import { useEffect, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckSquare,
  MessageSquareText,
  Sparkles,
  Trophy,
  TriangleAlert,
} from 'lucide-react';
import { CHECKLIST_MAP } from '../../data/checklist';
import { COMMUNITY_DISCOVERIES, PLATINUM_GUIDE, STORY_100_GUIDE } from '../../data/guides';
import { TROPHY_MAP } from '../../data/trophies';
import type { TrackerState } from '../../types';
import { CONFIDENCE_META } from '../../utils/format';
import { GlassBadge } from '../common/GlassBadge';
import { SourceChips } from '../common/SourceChips';

interface GuidesViewProps {
  state: TrackerState;
  initialTrack: 'story_100' | 'platinum';
  highlightedGuideId: string | null;
  onClearHighlight: () => void;
  onToggleBookmark: (guideId: string, title: string) => void;
  onJumpToTrophy: (trophyId: string) => void;
  onJumpToChecklist: (checklistId: string) => void;
}

export function GuidesView({
  state,
  initialTrack,
  highlightedGuideId,
  onClearHighlight,
  onToggleBookmark,
  onJumpToTrophy,
  onJumpToChecklist,
}: GuidesViewProps) {
  const [tab, setTab] = useState<'story_100' | 'platinum' | 'community'>(initialTrack);
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  useEffect(() => {
    setTab(initialTrack);
  }, [initialTrack]);

  useEffect(() => {
    if (highlightedGuideId) {
      const el = document.getElementById(`guide-${highlightedGuideId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const timer = window.setTimeout(onClearHighlight, 2500);
      return () => window.clearTimeout(timer);
    }
  }, [highlightedGuideId, onClearHighlight]);

  const activeSections = tab === 'story_100' ? STORY_100_GUIDE : PLATINUM_GUIDE;
  const visibleSections = bookmarkedOnly
    ? activeSections.filter((s) => state.bookmarkedGuideIds.includes(s.id))
    : activeSections;

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header & Track Switcher */}
      <div className="glass-panel rounded-[26px] p-5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
          Section 03 · Complete Walkthroughs
        </div>
        <h2 className="mt-0.5 text-xl font-bold tracking-tight">Complete Guides & Community Intel</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Two independent walkthrough tracks — Story 100% and Platinum — plus verified Reddit findings, disputed facts, and bug workarounds.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="glass-subtle inline-flex rounded-full p-1 gap-1">
            <button
              onClick={() => setTab('story_100')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === 'story_100'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-500/10'
              }`}
            >
              A. Story 100% Guide
            </button>
            <button
              onClick={() => setTab('platinum')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === 'platinum'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-500/10'
              }`}
            >
              B. Platinum Trophy Guide
            </button>
            <button
              onClick={() => setTab('community')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === 'community'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-500/10'
              }`}
            >
              Community Intel
            </button>
          </div>

          {tab !== 'community' && (
            <button
              onClick={() => setBookmarkedOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                bookmarkedOnly
                  ? 'bg-amber-500 text-white'
                  : 'glass-pill text-slate-600 dark:text-slate-300'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" />
              Bookmarked ({state.bookmarkedGuideIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Story 100% or Platinum Guide Sections */}
      {tab !== 'community' ? (
        <div className="space-y-3.5">
          {visibleSections.length === 0 ? (
            <div className="glass-panel rounded-[26px] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No bookmarked sections in this track yet. Tap the bookmark icon on any guide card to save it.
            </div>
          ) : (
            visibleSections.map((section) => {
              const bookmarked = state.bookmarkedGuideIds.includes(section.id);
              const highlighted = highlightedGuideId === section.id;
              return (
                <article
                  key={section.id}
                  id={`guide-${section.id}`}
                  className={`glass-panel rounded-[26px] p-5 space-y-4 ${
                    highlighted ? 'ring-2 ring-indigo-500/70' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <GlassBadge tone={tab === 'story_100' ? 'vice' : 'info'}>
                          {section.phaseLabel}
                        </GlassBadge>
                        {section.estimatedHours && (
                          <GlassBadge tone="neutral">{section.estimatedHours}</GlassBadge>
                        )}
                      </div>
                      <h3 className="mt-2 text-lg font-bold tracking-tight">{section.title}</h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {section.summary}
                      </p>
                    </div>
                    <button
                      onClick={() => onToggleBookmark(section.id, section.title)}
                      className={`glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        bookmarked ? 'text-amber-500 bg-amber-500/12 border-amber-500/30' : 'text-slate-400'
                      }`}
                      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark guide'}
                    >
                      {bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                  </div>

                  {section.warnings && section.warnings.length > 0 && (
                    <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3 space-y-1">
                      {section.warnings.map((w, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-rose-800 dark:text-rose-200">
                          <TriangleAlert className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <ol className="space-y-2 text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
                    {section.steps.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-500/12 text-[10px] font-bold tabular-nums mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ol>

                  {section.tips && section.tips.length > 0 && (
                    <div className="glass-subtle rounded-2xl p-3 space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-600 dark:text-sky-300">
                        <Sparkles className="h-3 w-3" /> Efficiency Tips
                      </div>
                      {section.tips.map((tip, i) => (
                        <p key={i} className="text-xs text-slate-600 dark:text-slate-300">• {tip}</p>
                      ))}
                    </div>
                  )}

                  {/* Quick Jump Cross-Links */}
                  {((section.relatedChecklistIds && section.relatedChecklistIds.length > 0) ||
                    (section.relatedTrophyIds && section.relatedTrophyIds.length > 0)) && (
                    <div className="pt-2 border-t border-slate-500/12 flex flex-wrap gap-1.5">
                      {section.relatedChecklistIds?.map((cid) => {
                        const c = CHECKLIST_MAP[cid];
                        if (!c) return null;
                        return (
                          <button
                            key={cid}
                            onClick={() => onJumpToChecklist(cid)}
                            className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium hover:text-rose-600 dark:hover:text-rose-300"
                          >
                            <CheckSquare className="h-3 w-3 text-rose-500" />
                            {c.name}
                          </button>
                        );
                      })}
                      {section.relatedTrophyIds?.map((tid) => {
                        const t = TROPHY_MAP[tid];
                        if (!t) return null;
                        return (
                          <button
                            key={tid}
                            onClick={() => onJumpToTrophy(tid)}
                            className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium hover:text-amber-600 dark:hover:text-amber-300"
                          >
                            <Trophy className="h-3 w-3 text-amber-500" />
                            {t.name}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <SourceChips sourceIds={section.sourceIds} />
                </article>
              );
            })
          )}
        </div>
      ) : (
        /* Community Discoveries & Reddit Intelligence */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {COMMUNITY_DISCOVERIES.map((d) => {
            const conf = CONFIDENCE_META[d.confidence];
            return (
              <div key={d.id} className="glass-panel rounded-[26px] p-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <GlassBadge tone={d.category === 'Bug & Workaround' ? 'danger' : d.category === 'Disputed Fact' ? 'warning' : 'info'}>
                    <MessageSquareText className="h-3 w-3" />
                    {d.category}
                  </GlassBadge>
                  <GlassBadge tone={conf.tone}>{conf.label}</GlassBadge>
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">{d.title}</h3>
                  <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">{d.summary}</p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{d.details}</p>
                </div>
                <div className="mt-auto pt-2 border-t border-slate-500/12">
                  <SourceChips sourceIds={d.sourceIds} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
