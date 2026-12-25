import { fireEvent, render, screen } from '@testing-library/react';
import { Home, Map as MapIcon } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { Fast100View } from '../../src/components/fast/Fast100View';
import {
  CheckBounce,
  GlassBottomSheet,
  GlassSegmentedControl,
  GlassTabBar,
  GlassToggle,
} from '../../src/components/ui/LiquidGlass';
import { computeAnalytics } from '../../src/utils/progress';
import { createInitialState } from '../../src/utils/storage';

describe('LiquidGlass UI primitives (RTL)', () => {
  it('GlassToggle reflects aria-checked and toggles cleanly', () => {
    const onChange = vi.fn();
    render(<GlassToggle label="Spoiler-safe mode" checked={false} onChange={onChange} />);
    const sw = screen.getByRole('switch', { name: 'Spoiler-safe mode' });
    expect(sw).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('GlassSegmentedControl marks selected tab and invokes onChange', () => {
    const onChange = vi.fn();
    render(
      <GlassSegmentedControl
        ariaLabel="Budget"
        value="30"
        onChange={onChange}
        options={[
          { value: '30', label: '30m' },
          { value: '60', label: '1h' },
        ]}
      />
    );
    expect(screen.getByRole('tab', { name: '30m' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: '1h' }));
    expect(onChange).toHaveBeenCalledWith('60');
  });

  it('GlassBottomSheet renders portal, closes on Escape & button, and locks body scroll', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <GlassBottomSheet open title="Test Sheet" onClose={onClose}>
        <p>Sheet content</p>
      </GlassBottomSheet>
    );
    expect(screen.getByRole('dialog', { name: 'Test Sheet' })).toBeInTheDocument();
    expect(document.documentElement.getAttribute('data-sheet-open')).toBe('true');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Close Test Sheet' }));
    expect(onClose).toHaveBeenCalledTimes(2);
    rerender(
      <GlassBottomSheet open={false} title="Test Sheet" onClose={onClose}>
        <p>Sheet content</p>
      </GlassBottomSheet>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('GlassTabBar marks active tab and CheckBounce triggers callback', () => {
    const onSelect = vi.fn();
    const onCheck = vi.fn();
    render(
      <>
        <GlassTabBar
          items={[
            { id: 'home', label: 'Home', icon: Home },
            { id: 'map', label: 'Map', icon: MapIcon },
          ]}
          activeId="home"
          onSelect={onSelect}
        />
        <CheckBounce checked={false} onClick={onCheck} ariaLabel="Complete item" />
      </>
    );
    expect(screen.getByRole('button', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: 'Map' }));
    expect(onSelect).toHaveBeenCalledWith('map');
    fireEvent.click(screen.getByRole('button', { name: 'Complete item' }));
    expect(onCheck).toHaveBeenCalledTimes(1);
  });
});

describe('Fast100View component', () => {
  it('renders ROI queue, switches session budget, opens filters & triggers Mark Done', () => {
    const st = createInitialState();
    const analytics = computeAnalytics(st);
    const onDone = vi.fn();
    render(
      <Fast100View
        state={st}
        analytics={analytics}
        onToggleChecklistComplete={onDone}
        onSetEstimateOverride={vi.fn()}
        onToggleSnoozeTask={vi.fn()}
        onClearSnoozed={vi.fn()}
        onSetCurrentRegion={vi.fn()}
        onShowOnMap={vi.fn()}
        onJumpToChecklist={vi.fn()}
      />
    );
    expect(screen.getByText(/DO NEXT/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: '4h' }));
    expect(screen.getByText(/After 4h plan/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Filters/i }));
    expect(screen.getByRole('dialog', { name: 'Fast 100% Filters' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close Fast 100% Filters' }));
    fireEvent.click(screen.getAllByRole('button', { name: /Mark Done/i })[0]);
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
