/*
 * ============================================================================
 * FILE: src/components/journal/JournalView.tsx — Gaming Journal, History & Dual Items
 * ============================================================================
 * In plain English:
 *   Gives you three helpful tabs in one place:
 *     - Journal: Write timestamped notes about each play session or discovery.
 *     - History: Automatic log of everything you checked off or unlocked.
 *     - Bookmarks / Dual Items: Saved guides and tasks that count toward BOTH
 *       Story 100% and a PS5 trophy simultaneously.
 * ============================================================================
 */
import { useState } from 'react';
import {
  Bookmark,
  CheckSquare,
  History,
  Layers,
  NotebookPen,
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
    const tags = tagInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    onAddJournal({ title: title.trim(), body: body.trim(), chapter, tags });
    setTitle('');
    setBody('');
    setTagInput('');
  };

  const dualItems = CHECKLIST_ITEMS.filter((c) =>
    c.relatedTrophyIds.some((id) => id !== 'a-long-road')
  );

  const allGuides = [...STORY_100_GUIDE, ...PLATINUM_GUIDE];
  const bookmarkedGuides = allGuides.filter((g) => state.bookmarkedGuideIds.includes(g.id));

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="glass-panel rounded-[26px] p-5">
        <h2 className="text-xl font-bold tracking-tight">Journal, History & Dual Objectives</h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Log your Leonida sessions, review timestamped progress history, and spot tasks that advance both Story 100% and Platinum simultaneously.
        </p>

        <div className="mt-4 glass-subtle inline-flex flex-wrap rounded-full p-1 gap-1">
          {(
            [
              ['journal', 'Gaming Journal', NotebookPen],
              ['history', 'Completion History', History],
              ['dual', `Dual Objectives (${dualItems.length})`, Layers],
              ['bookmarks', `Bookmarks (${bookmarkedGuides.length})`, Bookmark],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                subTab === id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-500/10'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'journal' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <form onSubmit={handleSubmit} className="glass-panel lg:col-span-2 rounded-[26px] p-5 space-y-3 h-fit">
            <h3 className="text-sm font-bold tracking-tight flex items-center gap-2">
              <Plus className="h-4 w-4 text-rose-500" />
              New Session Entry
            </h3>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={140}
              aria-label="Journal entry title"
              placeholder="Entry title (e.g., Cleared Kingpin Bowling)"
              className="glass-subtle w-full rounded-2xl px-3 py-2 text-sm outline-none placeholder:text-slate-400"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={chapter}
                onChange={(e) => setChapter(Number(e.target.value) as ChapterId)}
                className="glass-subtle rounded-2xl px-3 py-2 text-xs outline-none"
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
                placeholder="Tags (comma separated)"
                className="glass-subtle rounded-2xl px-3 py-2 text-xs outline-none placeholder:text-slate-400"
              />
            </div>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={4000}
              aria-label="Journal entry notes"
              rows={4}
              placeholder="Note manual save slots, missing unmarked gang ops, cool discoveries, or goals for next session…"
              className="glass-subtle w-full rounded-2xl p-3 text-xs outline-none resize-none placeholder:text-slate-400"
              required
            />
            <button
              type="submit"
              className="w-full rounded-full bg-gradient-to-r from-rose-500 to-sky-500 px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition"
            >
              Save Journal Entry
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            {state.journal.length === 0 ? (
              <div className="glass-panel rounded-[26px] p-10 text-center text-xs text-slate-500 dark:text-slate-400">
                No journal entries yet. Record your session notes, manual save checkpoints, or open-world finds here.
              </div>
            ) : (
              state.journal.map((entry) => (
                <div key={entry.id} className="glass-panel rounded-[24px] p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <GlassBadge tone="vice">
                          {entry.chapter === 6 ? 'Post-Game' : entry.chapter === 0 ? 'General' : `Chapter ${entry.chapter}`}
                        </GlassBadge>
                        <span className="text-[11px] text-slate-400">{formatDateTime(entry.createdAt)}</span>
                      </div>
                      <h4 className="mt-1.5 text-sm font-bold">{entry.title}</h4>
                    </div>
                    <button
                      onClick={() => onDeleteJournal(entry.id)}
                      className="rounded-full p-1.5 text-slate-400 hover:bg-rose-500/12 hover:text-rose-500 transition"
                      aria-label="Delete journal entry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                    {entry.body}
                  </p>
                  {entry.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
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
        <div className="glass-panel rounded-[26px] p-5">
          {state.history.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No completion history yet. Every trophy unlock and checklist milestone will appear here automatically.
            </div>
          ) : (
            <div className="divide-y divide-slate-500/12">
              {state.history.map((h) => (
                <div key={h.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <GlassBadge tone={h.type === 'milestone' ? 'platinum' : h.type === 'trophy' ? 'amber' : h.type === 'checklist' ? 'vice' : 'info'}>
                        {h.type}
                      </GlassBadge>
                      <span className="text-xs font-semibold truncate">{h.title}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{h.detail}</div>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                    {formatDateTime(h.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'dual' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {dualItems.map((item) => {
            const linkedTrophies = item.relatedTrophyIds
              .filter((id) => id !== 'a-long-road')
              .map((id) => TROPHY_MAP[id])
              .filter(Boolean);
            return (
              <div key={item.id} className="glass-panel rounded-[24px] p-4 space-y-2.5">
                <button
                  onClick={() => onJumpToChecklist(item.id)}
                  className="text-left flex items-center gap-2 hover:text-rose-500 transition"
                >
                  <CheckSquare className="h-4 w-4 text-rose-500 shrink-0" />
                  <span className="text-sm font-bold">{item.name}</span>
                </button>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.oneLiner}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {linkedTrophies.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => onJumpToTrophy(t.id)}
                      className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    >
                      <Trophy className="h-3 w-3 text-amber-500" />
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {bookmarkedGuides.length === 0 ? (
            <div className="glass-panel md:col-span-2 rounded-[26px] p-10 text-center text-xs text-slate-500 dark:text-slate-400">
              No guide bookmarks yet. Bookmark any section inside Section 03: Complete Guides.
            </div>
          ) : (
            bookmarkedGuides.map((g) => (
              <button
                key={g.id}
                onClick={() => onJumpToGuide(g.id, g.track)}
                className="glass-panel rounded-[24px] p-4 text-left hover:bg-slate-500/8 transition"
              >
                <GlassBadge tone={g.track === 'story_100' ? 'vice' : 'info'}>
                  {g.track === 'story_100' ? 'Story 100%' : 'Platinum'} · {g.phaseLabel}
                </GlassBadge>
                <div className="mt-2 text-sm font-bold">{g.title}</div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{g.summary}</p>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
