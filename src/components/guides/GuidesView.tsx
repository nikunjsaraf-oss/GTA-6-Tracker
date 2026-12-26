/*
 * ============================================================================
 * FILE: src/components/guides/GuidesView.tsx — Liquid Glass Walkthroughs
 * ============================================================================
 */
import { useEffect, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckSquare,
  ChevronRight,
  MessageSquareText,
  Sparkles,
  Trophy,
  TriangleAlert,
} from 'lucide-react';
import { CHECKLIST_MAP } from '../../data/checklist';
import { COMMUNITY_DISCOVERIES, PLATINUM_GUIDE, STORY_100_GUIDE } from '../../data/guides';
import { TROPHY_MAP } from '../../data/trophies';
import type { GuideSection, TrackerState } from '../../types';
import { CONFIDENCE_META } from '../../utils/format';
import { GlassBadge } from '../common/GlassBadge';
import { MissablesView } from '../missables/MissablesView';
import { CHEAT_SHEET_CARDS } from '../../data/companion';
import type { TrackerAnalytics } from '../../utils/progress';
import { SourceChips } from '../common/SourceChips';
import { GlassBottomSheet, GlassChip, GlassSegmentedControl, triggerHaptic } from '../ui/LiquidGlass';

interface GuidesViewProps {
  state: TrackerState;
  initialTrack: 'story_100' | 'platinum';
  highlightedGuideId: string | null;
  onClearHighlight: () => void;
  onToggleBookmark: (guideId: string, title: string) => void;
  onJumpToTrophy: (trophyId: string) => void;
  onJumpToChecklist: (checklistId: string) => void;
  analytics: TrackerAnalytics;
  onToggleSaveSlot: (slotKey: string) => void;
}

export function GuidesView({
  state,
  initialTrack,
  highlightedGuideId,
  onClearHighlight,
  onToggleBookmark,
  onJumpToTrophy,
  onJumpToChecklist,
  analytics,
  onToggleSaveSlot,
}: GuidesViewProps) {
  const [tab, setTab] = useState<'story_100' | 'platinum' | 'community' | 'saves' | 'reference'>(initialTrack);
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [activeGuide, setActiveGuide] = useState<GuideSection | null>(null);

  useEffect(() => {
    setTab(initialTrack);
  }, [initialTrack]);

  useEffect(() => {
    if (highlightedGuideId) {
      const found = [...STORY_100_GUIDE, ...PLATINUM_GUIDE].find((g) => g.id === highlightedGuideId);
      if (found) setActiveGuide(found);
      const timer = window.setTimeout(onClearHighlight, 2500);
      return () => window.clearTimeout(timer);
    }
  }, [highlightedGuideId, onClearHighlight]);

  const activeSections = tab === 'story_100' ? STORY_100_GUIDE : PLATINUM_GUIDE;
  const visibleSections = bookmarkedOnly
    ? activeSections.filter((s) => state.bookmarkedGuideIds.includes(s.id))
    : activeSections;

  return (
    <div className="space-y-4">
      <div className="glass-card p-4 sm:p-5 flex flex-col items-start sm:flex-row sm:items-center justify-between gap-3">
        <GlassSegmentedControl
          ariaLabel="Guide track"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'story_100', label: 'Story 100%' },
            { value: 'platinum', label: 'Platinum' },
            { value: 'community', label: 'Community' },
            { value: 'saves', label: 'Saves' },
            { value: 'reference', label: 'Reference' },
          ]}
        />
        {(tab === 'story_100' || tab === 'platinum') && (
          <GlassChip
            active={bookmarkedOnly}
            icon={<Bookmark className="h-3.5 w-3.5" />}
            label="Saved"
            count={state.bookmarkedGuideIds.length}
            onClick={() => setBookmarkedOnly((v) => !v)}
          />
        )}
      </div>

      {tab === 'saves' ? (
        <MissablesView state={state} analytics={analytics} onToggleSaveSlot={onToggleSaveSlot} onJumpToTrophy={onJumpToTrophy} onJumpToChecklist={onJumpToChecklist} />
      ) : tab === 'reference' ? (
        <div className="space-y-3">
          {CHEAT_SHEET_CARDS.map((card) => (
            <div key={card.id} className="glass-card p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold tracking-tight">{card.title}</h3>
                <GlassBadge tone={card.tone}>{card.badge}</GlassBadge>
              </div>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                {card.points.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2"><span className="text-[var(--text-muted)] mt-0.5">•</span><span>{pt}</span></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : tab !== 'community' ? (
        <div className="space-y-3">
          {visibleSections.length === 0 ? (
            <div className="glass-card p-10 text-center text-sm text-[var(--text-muted)]">
              No saved guide sections yet. Tap the bookmark button on any chapter to save it.
            </div>
          ) : (
            visibleSections.map((section) => {
              const bookmarked = state.bookmarkedGuideIds.includes(section.id);
              const highlighted = highlightedGuideId === section.id;
              return (
                <div
                  key={section.id}
                  id={`guide-${section.id}`}
                  className={`glass-card bento-interactive p-5 flex items-start justify-between gap-3 ${
                    highlighted ? 'ring-2 ring-[var(--accent-primary)]' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveGuide(section)}
                    className="min-w-0 flex-1 text-left space-y-2 group"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <GlassBadge tone={tab === 'story_100' ? 'vice' : 'info'}>
                        {section.phaseLabel}
                      </GlassBadge>
                      {section.estimatedHours && (
                        <GlassBadge tone="neutral">{section.estimatedHours}</GlassBadge>
                      )}
                      <span className="text-[11px] font-medium text-[var(--text-muted)] tabular-nums">
                        {section.steps.length} steps
                      </span>
                    </div>
                    <h3 className="text-[16px] font-bold tracking-tight flex items-start justify-between gap-2 leading-snug">
                      <span>{section.title}</span>
                      <ChevronRight className="h-4 w-4 text-[var(--text-muted)] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                      {section.summary}
                    </p>
                  </button>
                  <button
                    onClick={() => {
                      triggerHaptic('light');
                      onToggleBookmark(section.id, section.title);
                    }}
                    className={`glass-pill flex h-9 w-9 shrink-0 items-center justify-center ${
                      bookmarked ? 'text-amber-500 border-amber-500/30' : 'text-[var(--text-muted)]'
                    }`}
                    aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark guide'}
                  >
                    {bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {COMMUNITY_DISCOVERIES.map((d) => {
            const conf = CONFIDENCE_META[d.confidence];
            return (
              <div key={d.id} className="glass-card p-5 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <GlassBadge tone={d.category === 'Bug & Workaround' ? 'danger' : d.category === 'Disputed Fact' ? 'warning' : 'info'}>
                    <MessageSquareText className="h-3 w-3" />
                    {d.category}
                  </GlassBadge>
                  <GlassBadge tone={conf.tone}>{conf.label}</GlassBadge>
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">{d.title}</h3>
                  <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">{d.summary}</p>
                  <p className="mt-2 text-xs text-[var(--text-muted)] leading-relaxed">{d.details}</p>
                </div>
                <div className="mt-auto pt-2 border-t border-[var(--border-hairline)]">
                  <SourceChips sourceIds={d.sourceIds} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Guide Reader Bottom Sheet */}
      {activeGuide && (
        <GlassBottomSheet
          open
          onClose={() => setActiveGuide(null)}
          title={activeGuide.title}
          subtitle={`${activeGuide.phaseLabel}${activeGuide.estimatedHours ? ` · ${activeGuide.estimatedHours}` : ''}`}
          initialSnap="full"
          headerRight={
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onToggleBookmark(activeGuide.id, activeGuide.title);
              }}
              className={`glass-well flex h-8 w-8 items-center justify-center rounded-full ${
                state.bookmarkedGuideIds.includes(activeGuide.id) ? 'text-amber-500' : 'text-[var(--text-muted)]'
              }`}
              aria-label="Toggle bookmark"
            >
              {state.bookmarkedGuideIds.includes(activeGuide.id) ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>
          }
        >
          <div className="space-y-4 text-xs">
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{activeGuide.summary}</p>

            {activeGuide.warnings && activeGuide.warnings.length > 0 && (
              <div className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-3.5 space-y-1.5">
                {activeGuide.warnings.map((w, i) => (
                  <div key={i} className="flex items-start gap-2 text-rose-800 dark:text-rose-200 leading-relaxed">
                    <TriangleAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}

            <ol className="space-y-2.5 text-[13px] text-[var(--text-primary)] leading-relaxed">
              {activeGuide.steps.map((st, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft-primary)] text-[var(--accent-primary-ink)] text-[11px] font-bold tabular-nums mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{st}</span>
                </li>
              ))}
            </ol>

            {activeGuide.tips && activeGuide.tips.length > 0 && (
              <div className="glass-well rounded-2xl p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-secondary-ink)]">
                  <Sparkles className="h-3.5 w-3.5" /> Tips
                </div>
                {activeGuide.tips.map((tip, i) => (
                  <p key={i} className="text-[var(--text-secondary)] leading-relaxed">• {tip}</p>
                ))}
              </div>
            )}

            {((activeGuide.relatedChecklistIds && activeGuide.relatedChecklistIds.length > 0) ||
              (activeGuide.relatedTrophyIds && activeGuide.relatedTrophyIds.length > 0)) && (
              <div className="pt-2 border-t border-[var(--border-hairline)] flex flex-wrap gap-2">
                {activeGuide.relatedChecklistIds?.map((cid) => {
                  const c = CHECKLIST_MAP[cid];
                  if (!c) return null;
                  return (
                    <button
                      key={cid}
                      onClick={() => {
                        setActiveGuide(null);
                        onJumpToChecklist(cid);
                      }}
                      className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                    >
                      <CheckSquare className="h-3.5 w-3.5 text-rose-500" />
                      {c.name}
                    </button>
                  );
                })}
                {activeGuide.relatedTrophyIds?.map((tid) => {
                  const t = TROPHY_MAP[tid];
                  if (!t) return null;
                  return (
                    <button
                      key={tid}
                      onClick={() => {
                        setActiveGuide(null);
                        onJumpToTrophy(tid);
                      }}
                      className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                    >
                      <Trophy className="h-3.5 w-3.5 text-amber-500" />
                      {t.name}
                    </button>
                  );
                })}
              </div>
            )}

            <SourceChips sourceIds={activeGuide.sourceIds} />
          </div>
        </GlassBottomSheet>
      )}
    </div>
  );
}
