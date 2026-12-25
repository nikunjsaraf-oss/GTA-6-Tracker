/*
 * ============================================================================
 * FILE: src/components/gallery/ComponentGalleryView.tsx — Design System
 * ============================================================================
 */
import { useState } from 'react';
import { Layers, Moon, Sparkles, Sun } from 'lucide-react';
import {
  CheckBounce,
  GlassBottomSheet,
  GlassCard,
  GlassChip,
  GlassSegmentedControl,
  GlassToggle,
  LiquidProgressRing,
} from '../ui/LiquidGlass';

export function ComponentGalleryView() {
  const [seg, setSeg] = useState<'all' | 'active' | 'done'>('all');
  const [chip, setChip] = useState<string>('Yoga');
  const [sheetChip, setSheetChip] = useState<string>('Vice City');
  const [toggleA, setToggleA] = useState(true);
  const [toggleB, setToggleB] = useState(false);
  const [checked, setChecked] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <GlassCard className="p-5 sm:p-6 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary-ink)]">
          <Sparkles className="h-3.5 w-3.5" />
          Liquid Glass Design System
        </div>
        <h2 className="text-lg font-bold tracking-tight">Primitives &amp; Motion</h2>
        <p className="text-xs text-[var(--text-muted)]">
          Frosted surfaces, specular hairline borders, spring deformation, drag-to-dismiss sheets, and accessible light/dark tokens.
        </p>
      </GlassCard>

      <GlassCard className="p-5 space-y-3">
        <h3 className="text-sm font-bold">Segmented Control</h3>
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
        <h3 className="text-sm font-bold">Glass Chips &amp; Check Bounce</h3>
        <div className="flex flex-wrap items-center gap-2">
          <CheckBounce checked={checked} onClick={() => setChecked((c) => !c)} ariaLabel="Sample check" size="lg" />
          {([
            ['Yoga', '10'],
            ['WAiNK', '29'],
            ['Vaults', '8'],
            ['Stunts', '8'],
          ] as const).map(([label, count]) => (
            <GlassChip key={label} active={chip === label} label={label} count={count} onClick={() => setChip(label)} />
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-5 space-y-3">
        <h3 className="text-sm font-bold">Liquid Progress Rings</h3>
        <div className="flex flex-wrap items-center gap-6">
          <LiquidProgressRing percent={75.4} size={96} label="75.4%" sublabel="Story" />
          <LiquidProgressRing percent={52.7} size={84} label="29/55" sublabel="Trophies" />
          <LiquidProgressRing percent={100} size={72} label="100%" sublabel="Done" />
        </div>
      </GlassCard>

      <GlassCard className="p-5 divide-y divide-[var(--border-hairline)]">
        <h3 className="text-sm font-bold pb-2">Spring Toggles</h3>
        <GlassToggle label="Reduced Transparency" description="Solid surfaces instead of blur." checked={toggleA} onChange={setToggleA} />
        <GlassToggle label="Haptic Tick Feedback" description="Subtle tap vibration where supported." checked={toggleB} onChange={setToggleB} />
      </GlassCard>

      <GlassCard className="p-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold">Bottom Sheet</h3>
          <p className="text-xs text-[var(--text-muted)]">Drag, snap half/full, scales background shell.</p>
        </div>
        <button type="button" onClick={() => setSheetOpen(true)} className="glass-primary inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-semibold">
          <Layers className="h-3.5 w-3.5" /> Open
        </button>
      </GlassCard>

      <GlassBottomSheet open={sheetOpen} title="Bottom Sheet" subtitle="Drag handle to resize or dismiss" onClose={() => setSheetOpen(false)}>
        <div className="space-y-3 text-sm text-[var(--text-secondary)]">
          <p>Smooth spring sheet with half and full snap points, safe-area inset padding, and background scale-down.</p>
          <div className="flex flex-wrap gap-2">
            {([
              ['Vice City', '48'],
              ['Keys', '24'],
              ['Moreau', '6'],
            ] as const).map(([label, count]) => (
              <GlassChip key={label} active={sheetChip === label} label={label} count={count} onClick={() => setSheetChip(label)} />
            ))}
          </div>
        </div>
      </GlassBottomSheet>
    </div>
  );
}
