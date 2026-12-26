/*
 * ============================================================================
 * FILE: src/components/journal/JournalView.tsx — Liquid Glass Journal
 * ============================================================================
 */
import { useState } from 'react';
import {
  CheckSquare,
  Plus,
  Trash2,
  Trophy,
} from 'lucide-react';
import { CHAPTERS } from '../../data/chapters';
import { CHECKLIST_ITEMS } from '../../data/checklist';
import { PLATINUM_GUIDE, STORY_100_GUIDE } from '../../data/guides';
import { TROPHY_MAP } from '../../data/trophies';
import type { ChapterId, JournalEntry, TrackerState } from '../../types';
import { formatDateTime } from '../../utils/format';
import { GlassBadge } from '../common/GlassBadge';
import { GlassSegmentedControl, triggerHaptic } from '../ui/LiquidGlass';

interface JournalViewProps {
  state: TrackerState;
  onAddJournal: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  onDeleteJournal: (id: string) => void;
  onJumpToChecklist: (id: string) => void;
  onJumpToTrophy: (id: string) => void;
  onJumpToGuide: (guideId: string, track: 'story_100' | 'platinum') => void;
}

export function JournalView({
  state,
  onAddJournal,
  onDeleteJournal,
  onJumpToChecklist,
  onJumpToTrophy,
  onJumpToGuide,
}: JournalViewProps) {
  const [subTab, setSubTab] = useState<'journal' | 'history' | 'dual' | 'bookmarks'>('journal');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [chapter, setChapter] = useState<ChapterId>(state.settings.currentChapter);
  const [tagInput, setTagInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const tags = tagInput.split(',').map((t) => t.trim()).filter(Boolean);
    triggerHaptic('success');
    onAddJournal({ title: title.trim(), body: body.trim(), chapter, tags });
    setTitle('');
    setBody('');
    setTagInput('');
  };

  const dualItems = CHECKLIST_ITEMS.filter((c) =>
    c.relatedTrophyIds.some((id) => id !== 'a-long-road')
  );
  const bookmarkedGuides = [...STORY_100_GUIDE, ...PLATINUM_GUIDE].filter((g) =>
    state.bookmarkedGuideIds.includes(g.id)
  );

  return (
    <div className="space-y-4">
      <div className="glass-card p-3 sm:p-4">
        <GlassSegmentedControl
          fullWidth
          ariaLabel="Journal sections"
          value={subTab}
          onChange={setSubTab}
          options={[
            { value: 'journal', label: 'Journal' },
            { value: 'history', label: 'History' },
            { value: 'dual', label: 'Dual' },
            { value: 'bookmarks', label: 'Saved' },
          ]}
        />
      </div>

      {subTab === 'journal' && (
        <div className="grid grid-cols-1 gap-4">
          <form onSubmit={handleSubmit} className="glass-card lg:col-span-2 p-5 space-y-3 h-fit">
            <h3 className="text-sm font-bold tracking-tight flex items-center gap-2">
              <Plus className="h-4 w-4 text-[var(--accent-primary-ink)]" />
              New Entry
            </h3>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={140}
              aria-label="Journal entry title"
              placeholder="Title (e.g., Cleared Kingpin Bowling)"
              className="glass-well w-full rounded-2xl px-3.5 py-2.5 text-sm outline-none placeholder:text-[var(--text-muted)]"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Journal entry chapter"
                value={chapter}
                onChange={(e) => setChapter(Number(e.target.value) as ChapterId)}
                className="glass-well rounded-2xl px-3 py-2.5 text-xs outline-none"
              >
                {CHAPTERS.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white dark:bg-slate-900">
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                maxLength={120}
                aria-label="Journal entry tags"
                placeholder="Tags"
                className="glass-well rounded-2xl px-3 py-2.5 text-xs outline-none placeholder:text-[var(--text-muted)]"
              />
            </div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={4000}
              aria-label="Journal entry notes"
              rows={4}
              placeholder="Save slots, discoveries, or goals for next session…"
              className="glass-well w-full rounded-2xl p-3.5 text-xs outline-none resize-none placeholder:text-[var(--text-muted)]"
              required
            />
            <button type="submit" className="w-full glass-primary py-3 text-sm font-semibold">
              Save Entry
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            {state.journal.length === 0 ? (
              <div className="glass-card p-10 text-center text-xs text-[var(--text-muted)]">
                No journal entries yet. Record your session notes and discoveries here.
              </div>
            ) : (
              state.journal.map((entry) => (
                <div key={entry.id} className="glass-card p-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <GlassBadge tone="vice">
                          {entry.chapter === 6 ? 'Post-Game' : entry.chapter === 0 ? 'General' : `Chapter ${entry.chapter}`}
                        </GlassBadge>
                        <span className="text-[11px] text-[var(--text-muted)]">{formatDateTime(entry.createdAt)}</span>
                      </div>
                      <h4 className="mt-1.5 text-sm font-bold">{entry.title}</h4>
                    </div>
                    <button
                      onClick={() => onDeleteJournal(entry.id)}
                      className="rounded-full p-2 text-[var(--text-muted)] hover:bg-rose-500/12 hover:text-rose-500 transition"
                      aria-label="Delete journal entry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed">
                    {entry.body}
                  </p>
                  {entry.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {entry.tags.map((tag, i) => (
                        <GlassBadge key={i} tone="neutral">#{tag}</GlassBadge>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {subTab === 'history' && (
        <div className="glass-card p-5">
          {state.history.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--text-muted)]">
              No activity yet. Trophy unlocks and checklist updates appear here automatically.
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {state.history.map((h) => (
                <div key={h.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <GlassBadge tone={h.type === 'milestone' ? 'platinum' : h.type === 'trophy' ? 'amber' : h.type === 'checklist' ? 'vice' : 'info'}>
                        {h.type}
                      </GlassBadge>
                      <span className="text-xs font-semibold truncate">{h.title}</span>
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5 truncate">{h.detail}</div>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] shrink-0 tabular-nums">
                    {formatDateTime(h.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'dual' && (
        <div className="grid grid-cols-1 gap-3">
          {dualItems.map((item) => {
            const linkedTrophies = item.relatedTrophyIds
              .filter((id) => id !== 'a-long-road')
              .map((id) => TROPHY_MAP[id])
              .filter(Boolean);
            return (
              <div key={item.id} className="glass-card p-4 space-y-2.5">
                <button
                  onClick={() => onJumpToChecklist(item.id)}
                  className="text-left flex items-center gap-2 hover:text-[var(--accent-primary-ink)] transition"
                >
                  <CheckSquare className="h-4 w-4 text-rose-500 shrink-0" />
                  <span className="text-sm font-bold">{item.name}</span>
                </button>
                <p className="text-xs text-[var(--text-muted)]">{item.oneLiner}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {linkedTrophies.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => onJumpToTrophy(t.id)}
                      className="glass-pill inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                    >
                      <Trophy className="h-3.5 w-3.5 text-amber-500" />
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'bookmarks' && (
        <div className="grid grid-cols-1 gap-3">
          {bookmarkedGuides.length === 0 ? (
            <div className="glass-card md:col-span-2 p-10 text-center text-xs text-[var(--text-muted)]">
              No saved guides yet. Tap the bookmark button in Guides to save a section.
            </div>
          ) : (
            bookmarkedGuides.map((g) => (
              <button
                key={g.id}
                onClick={() => onJumpToGuide(g.id, g.track)}
                className="glass-card bento-interactive p-4 text-left"
              >
                <GlassBadge tone={g.track === 'story_100' ? 'vice' : 'info'}>
                  {g.track === 'story_100' ? 'Story 100%' : 'Platinum'} · {g.phaseLabel}
                </GlassBadge>
                <div className="mt-2 text-sm font-bold">{g.title}</div>
                <p className="mt-1 text-xs text-[var(--text-muted)] line-clamp-2">{g.summary}</p>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
