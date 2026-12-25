/*
 * ============================================================================
 * FILE: src/components/legal/LegalView.tsx — In-App Legal & Compliance Center
 * ============================================================================
 * In plain English:
 *   Provides transparent legal documentation required for public fan tools:
 *   unofficial fan disclaimer, open-source/map attributions, privacy policy,
 *   terms of use, self-serve data deletion instructions, security disclosure,
 *   and accessibility statement. Versioned with clear last-updated date.
 * ============================================================================
 */
import { FileText, ShieldCheck, Trash2, Accessibility, Scale, HeartHandshake } from 'lucide-react';
import { GlassCard } from '../ui/LiquidGlass';

const LEGAL_VERSION = '2026-12-25 (v1.0)';

export function LegalView() {
  return (
    <div className="space-y-4 animate-fade-up max-w-3xl mx-auto">
      <GlassCard className="p-5 sm:p-6 space-y-2">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary-ink)]">
          <Scale className="h-3.5 w-3.5" />
          Legal &amp; Compliance
        </div>
        <h2 className="text-xl font-bold tracking-tight">Policies, Disclaimers &amp; Attributions</h2>
        <p className="text-xs text-[var(--text-muted)]">
          Version {LEGAL_VERSION} · Last updated December 25, 2026
        </p>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <FileText className="h-4 w-4 text-[var(--accent-primary-ink)]" />
          Unofficial Fan Disclaimer
        </h3>
        <p>
          GTA VI Tracker is an independent, free, unofficial fan-made completion companion. It is{' '}
          <strong>not affiliated with, endorsed by, sponsored by, or connected to Rockstar Games or Take-Two Interactive</strong>.
          Grand Theft Auto, GTA VI, Leonida, Vice City, and all related names and marks are trademarks of their respective owners
          and are referenced here under nominative fair use solely to help players track their personal game progress.
        </p>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <HeartHandshake className="h-4 w-4 text-[var(--accent-secondary-ink)]" />
          Attributions &amp; Open-Source Licences
        </h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong>Interactive Map Tiles &amp; Calibration:</strong>{' '}
            <a href="https://map.gtadb.org/" target="_blank" rel="noopener noreferrer" className="underline text-[var(--accent-secondary-ink)]">
              gtadb.org &amp; contributors
            </a>{' '}
            — licensed under CC BY 4.0 (see <code>public/map/gtadb/LICENSE-CC-BY-4.0.txt</code>).
          </li>
          <li>
            <strong>Guide &amp; Collectible Research Credits:</strong> PowerPyx, PlayStationTrophies, TrueTrophies, GTA Base, IGN, Mobalytics, Eurogamer, Rock Paper Shotgun, RadioTimes, Beebom, and the r/GTA6 community.
          </li>
          <li>
            <strong>Core Open-Source Libraries:</strong> React (MIT), TypeScript (Apache-2.0), Vite (MIT), Tailwind CSS (MIT), Leaflet (BSD-2-Clause), Lucide Icons (ISC), Firebase JS SDK (Apache-2.0).
          </li>
          <li>
            <strong>Typography:</strong> Loaded via Google Fonts under the SIL Open Font License (OFL).
          </li>
        </ul>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          Privacy Policy (DPDP / GDPR Aligned)
        </h3>
        <p>
          <strong>Data Collected:</strong> When signed out, all progress stays 100% on your device in browser{' '}
          <code>localStorage</code>. When you sign in with Google, we store only your progress JSON (checklist, trophies, notes, journal, custom pins, preferences) keyed to your Firebase Auth UID, plus basic Google display name/avatar shown in the UI.
        </p>
        <p>
          <strong>Storage &amp; Sharing:</strong> Cloud saves are hosted on Google Cloud Firestore protected by owner-only rules (<code>firestore.rules</code>); the web app is served by Cloudflare Workers. We do <strong>not</strong> sell, rent, or share personal data, and we run zero third-party ad trackers.
        </p>
        <p>
          <strong>Local Storage &amp; Service Worker:</strong> Used strictly for guest persistence (<code>gta6_guest_state_v1</code>), signed-in instant-load mirror (<code>gta6_swr_state_v1:*</code>, wiped on sign-out), map preferences, and bounded map tile cache (<code>gta6-tiles-v1</code>, max 2,500 tiles).
        </p>
        <p>
          <strong>Your Rights:</strong> Self-serve JSON export (Portability) and Delete Cloud Save / Reset Tracker (Erasure) are available anytime inside Settings.
        </p>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Trash2 className="h-4 w-4 text-rose-500" />
          Data Deletion Instructions
        </h3>
        <ol className="list-decimal pl-5 space-y-1">
          <li>Open <strong>Settings → Cloud Sync → Delete cloud save</strong> to permanently remove your Firestore document immediately.</li>
          <li>Click <strong>Settings → Clear Map Cache</strong> and <strong>Reset Entire Tracker</strong> to clear local cached tiles and browser progress.</li>
          <li>Sign out of Google to immediately clear the in-memory session and SWR mirror cache.</li>
        </ol>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)]">Terms of Use</h3>
        <p>
          Provided &ldquo;as is&rdquo; without warranty of any kind. Do not abuse cloud endpoints, upload malicious payloads, or impersonate others. You retain full ownership of your personal notes and custom pins. The maintainer is not liable for lost game saves or data inaccuracies as game patches evolve.
        </p>
      </GlassCard>

      <GlassCard className="p-5 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
          <Accessibility className="h-4 w-4 text-sky-500" />
          Security Disclosure &amp; Accessibility
        </h3>
        <p>
          <strong>Security:</strong> Responsible disclosure details are published at{' '}
          <a href="/.well-known/security.txt" className="underline text-[var(--accent-secondary-ink)]">
            /.well-known/security.txt
          </a>{' '}
          and via GitHub Security Advisories on{' '}
          <a href="https://github.com/nikunjsaraf-oss/GTA-6-Tracker/security/advisories" target="_blank" rel="noopener noreferrer" className="underline text-[var(--accent-secondary-ink)]">
            github.com/nikunjsaraf-oss/GTA-6-Tracker
          </a>.
        </p>
        <p>
          <strong>Accessibility:</strong> We target WCAG 2.2 AA contrast, keyboard navigation (<code>⌘K</code>, <code>⌘Z</code>, visible focus rings), screen-reader labels, reduced-motion support, reduced-transparency support, high-contrast mode, and independent S/M/L font sizing.
        </p>
        <p>
          <strong>Contact:</strong> Nikunj Saraf —{' '}
          <a href="https://www.instagram.com/nikunj.saraf.22/" target="_blank" rel="noopener noreferrer" className="underline text-[var(--accent-secondary-ink)]">
            @nikunj.saraf.22
          </a>
        </p>
      </GlassCard>
    </div>
  );
}
