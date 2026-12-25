/*
 * ============================================================================
 * FILE: src/components/gallery/ComponentGalleryView.tsx — Design System Gallery
 * ============================================================================
 * In plain English:
 *   Interactive Phase 3 showcase of our Liquid Glass design system primitives:
 *   cards, chips, spring segmented controls, toggles, progress rings, and
 *   drag-to-dismiss bottom sheets. Verify animations & contrast in light/dark.
 * ============================================================================
 */
import { useState } from 'react';
import { Layers, Sparkles, Sun, Moon } from 'lucide-react';
import {
  GlassCard,
  GlassChip,
  GlassSegmentedControl,
  GlassSheet,
  GlassToggle,
  LiquidProgressRing,
} from '../ui/LiquidGlass';

export function ComponentGalleryView() {
  const [seg, setSeg] = useState<'all' | 'active' | 'done'>('all');
  const [chip, setChip] = useState<string>('Yoga');
  const [sheetChip, setSheetChip] = useState<string>('Vice City');
  const [toggleA, setToggleA] = useState(true);
  const [toggleB, setToggleB] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="space-y-4 animate-fade-up max-w-3xl mx-auto">
      <GlassCard className="p-5 sm:p-6 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary-ink)]">
          <Sparkles className="h-3.5 w-3.5" />
          Phase 3 — Liquid Glass Design System
        </div>
        <h2 className="text-xl font-bold tracking-tight">Component Gallery</h2>
        <p className="text-xs text-[var(--text-muted)]">
          Apple-grade frosted glass primitives designed for 60/120fps transform/opacity motion, light &amp; dark vibrancy, reduced transparency, and one-hand iPhone ergonomics.
        </p>
      </GlassCard>

      <GlassCard className="p-5 space-y-3">
        <h3 className="text-sm font-bold">Segmented Control (Spring Sliding Pill)</h3>
        <GlassSegmentedControl
          ariaLabel="Sample filter"
          value={seg}
          onChange={setSeg}
          options={[
            { value: 'all', label: 'All' },
            { value: 'active', label: 'Active', icon: <Sun className="h-3.5 w-3.5" /> },
            { value: 'done', label: 'Done', icon: <Moon className="h-3.5 w-3.5" /> },
          ]}
        />
      </GlassCard>

      <GlassCard className="p-5 space-y-3">
        <h3 className="text-sm font-bold">Glass Chips (Tap / Long-Press Ready)</h3>
        <div className="flex flex-wrap gap-2">
          {([
            ['Yoga', '10'],
            ['WAiNK', '29'],
            ['Vaults', '8'],
            ['Stunts', '8'],
            ['Underwater', '3'],
          ] as const).map(([label, count]) => (
            <GlassChip
              key={label}
              active={chip === label}
              label={label}
              count={count}
              onClick={() => setChip(label)}
            />
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-5 space-y-3">
        <h3 className="text-sm font-bold">Liquid Progress Rings</h3>
        <div className="flex flex-wrap items-center gap-6">
          <LiquidProgressRing percent={75.4} size={96} label="75.4%" sublabel="Story" />
          <LiquidProgressRing percent={52.7} size={84} label="29/55" sublabel="Trophies" />
          <LiquidProgressRing percent={100} size={72} label="100%" sublabel="Yoga" />
        </div>
      </GlassCard>

      <GlassCard className="p-5 divide-y divide-[var(--border-hairline)]">
        <h3 className="text-sm font-bold pb-2">Spring Toggles</h3>
        <GlassToggle
          label="Reduced Transparency"
          description="Switches glass surfaces to high-opacity solid cards for maximum clarity."
          checked={toggleA}
          onChange={setToggleA}
        />
        <GlassToggle
          label="Haptic Tick Feedback"
          description="Triggers subtle vibration on supported devices when checking off items."
          checked={toggleB}
          onChange={setToggleB}
        />
      </GlassCard>

      <GlassCard className="p-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold">Drag-to-Dismiss Bottom Sheet</h3>
          <p className="text-xs text-[var(--text-muted)]">Grab the top handle on mobile and drag down to dismiss.</p>
        </div>
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] px-4 py-2.5 min-h-[44px] text-xs font-semibold"
        >
          <Layers className="h-3.5 w-3.5" />
          Open Sheet
        </button>
      </GlassCard>

      <GlassSheet open={sheetOpen} title="Sample Bottom Sheet" onClose={() => setSheetOpen(false)}>
        <div className="space-y-3 text-sm text-[var(--text-secondary)]">
          <p>
            This frosted sheet uses <code>100dvh</code> dynamic viewport height, <code>overscroll-behavior: contain</code>, safe-area bottom insets, and drag-to-dismiss gesture physics for iPhone Home Screen PWA.
          </p>
          <div className="flex flex-wrap gap-2">
            {([
              ['Vice City', '48'],
              ['Keys', '24'],
              ['Moreau', '6'],
            ] as const).map(([label, count]) => (
              <GlassChip
                key={label}
                active={sheetChip === label}
                label={label}
                count={count}
                onClick={() => setSheetChip(label)}
              />
            ))}
          </div>
        </div>
      </GlassSheet>
    </div>
  );
}
