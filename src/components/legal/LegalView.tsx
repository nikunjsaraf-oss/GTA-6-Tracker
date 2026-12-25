/*
 * ============================================================================
 * FILE: src/components/legal/LegalView.tsx — Liquid Glass Legal & Privacy
 * ============================================================================
 */
import { FileText, ShieldCheck, Trash2, Accessibility, Scale, HeartHandshake } from 'lucide-react';
import { GlassCard } from '../ui/LiquidGlass';

const LEGAL_VERSION = '2026-12-25 (v1.0)';

export function LegalView() {
  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <GlassCard className="p-5 sm:p-6 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary-ink)]">
          <Scale className="h-3.5 w-3.5" />
          Version {LEGAL_VERSION}
        </div>
        <h2 className="text-lg font-bold tracking-tight">Policies, Disclaimers &amp; Attributions</h2>
        <p className="text-xs text-[var(--text-muted)]">Last updated December 25, 2026</p>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <FileText className="h-4 w-4 text-[var(--accent-primary-ink)]" />
          Unofficial Fan Disclaimer
        </h3>
        <p>
          GTA VI Tracker is an independent, free, unofficial fan-made completion companion. It is{' '}
          <strong>not affiliated with, endorsed by, sponsored by, or connected to Rockstar Games or Take-Two Interactive</strong>.
          Grand Theft Auto, GTA VI, Leonida, Vice City, and all related names and marks are trademarks of their respective owners.
        </p>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <HeartHandshake className="h-4 w-4 text-[var(--accent-secondary-ink)]" />
          Attributions &amp; Licences
        </h3>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Interactive Map Tiles:</strong>{' '}
            <a href="https://map.gtadb.org/" target="_blank" rel="noopener noreferrer" className="underline text-[var(--accent-secondary-ink)]">
              gtadb.org &amp; contributors
            </a>{' '}
            — licensed under CC BY 4.0.
          </li>
          <li>
            <strong>Research Credits:</strong> PowerPyx, PlayStationTrophies, TrueTrophies, GTA Base, IGN, Mobalytics, Eurogamer, Rock Paper Shotgun, RadioTimes, Beebom, and r/GTA6.
          </li>
          <li>
            <strong>Open-Source Libraries:</strong> React (MIT), TypeScript (Apache-2.0), Vite (MIT), Tailwind CSS (MIT), Leaflet (BSD-2-Clause), Lucide Icons (ISC), Firebase JS SDK (Apache-2.0).
          </li>
        </ul>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          Privacy Policy
        </h3>
        <p>
          When signed out, all progress stays strictly on your device in browser storage. When signed in with Google, we store only your progress data keyed to your Firebase Auth UID, plus basic display name and avatar shown in the UI. We do not sell, rent, or share personal data, and run zero ad trackers.
        </p>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Trash2 className="h-4 w-4 text-rose-500" />
          Data Deletion
        </h3>
        <ol className="list-decimal pl-5 space-y-1">
          <li>Open <strong>Settings → Delete cloud save</strong> to remove your cloud document immediately.</li>
          <li>Use <strong>Clear Map Cache</strong> and <strong>Reset Everything</strong> in Settings to wipe local storage.</li>
          <li>Sign out to clear your active session and cached mirror.</li>
        </ol>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Scale className="h-4 w-4 text-amber-500" />
          Terms of Use
        </h3>
        <p>
          This is a free, unofficial fan tool provided "as is" without warranty. Use it
          lawfully and do not attempt to access other users' data, abuse the sync
          service, or submit unlawful content in custom pins or journal entries. Your
          progress data remains yours; you grant only the licence needed to store and
          sync it for you. The service may change or be discontinued at any time;
          export a backup regularly. Liability is limited to the maximum extent
          permitted by law. Last updated: 25 December 2026.
        </p>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Accessibility className="h-4 w-4 text-sky-500" />
          Accessibility &amp; Security
        </h3>
        <p>
          Supports WCAG 2.2 AA contrast, keyboard shortcuts, visible focus rings, reduced motion, reduced transparency, high contrast, and S/M/L text sizing. Security disclosures are published at{' '}
          <a href="/.well-known/security.txt" className="underline text-[var(--accent-secondary-ink)]">
            /.well-known/security.txt
          </a>.
        </p>
      </GlassCard>
    </div>
  );
}
