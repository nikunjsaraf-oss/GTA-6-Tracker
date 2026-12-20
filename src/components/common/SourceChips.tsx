/*
 * ============================================================================
 * FILE: src/components/common/SourceChips.tsx — Clickable Guide Source Links
 * ============================================================================
 * In plain English:
 *   Displays small clickable links under checklist items and trophies that open
 *   the exact external GTA VI guide or community reference in a safe new tab.
 * ============================================================================
 */
import { ExternalLink } from 'lucide-react';
import { SOURCE_MAP } from '../../data/sources';

export function SourceChips({ sourceIds }: { sourceIds: string[] }) {
  const sources = sourceIds.map((id) => SOURCE_MAP[id]).filter(Boolean);
  if (sources.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {sources.map((src) => (
        <a
          key={src.id}
          href={src.url}
          target="_blank"
          rel="noopener noreferrer"
          className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300"
          title={src.title}
        >
          <span>{src.name}</span>
          <ExternalLink className="h-2.5 w-2.5 opacity-70" />
        </a>
      ))}
    </div>
  );
}
