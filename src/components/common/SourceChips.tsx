/*
 * ============================================================================
 * FILE: src/components/common/SourceChips.tsx — Clickable Guide Source Links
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
          className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary-ink)]"
          title={src.title}
        >
          <span>{src.name}</span>
          <ExternalLink className="h-3 w-3 opacity-65" />
        </a>
      ))}
    </div>
  );
}
