/*
 * ============================================================================
 * FILE: src/hooks/useSwipeTabs.ts — Touch Swipe Navigation Between Core Tabs
 * ============================================================================
 * Enables smooth left/right swipes between the 5 primary phone tabs while
 * staying completely out of the way of Leaflet map panning, horizontal chip
 * rails, dialogs, and form inputs. Scroll restoration is handled by App.tsx.
 * ============================================================================
 */
import { useEffect } from 'react';
import type { NavSection } from '../types';
import { triggerHaptic } from '../components/ui/LiquidGlass';

export const SWIPE_TAB_ORDER: NavSection[] = [
  'dashboard',
  'fast',
  'play',
  'checklist',
  'trophies',
  'sweep',
  'map',
];

export function resolveSwipeTarget(
  current: NavSection,
  deltaX: number,
  deltaY: number,
  elapsedMs: number
): NavSection | null {
  // Never steal horizontal drags from the interactive map
  if (current === 'map') return null;
  const idx = SWIPE_TAB_ORDER.indexOf(current);
  if (idx === -1) return null;
  if (elapsedMs > 520) return null;
  if (Math.abs(deltaX) < 68) return null;
  if (Math.abs(deltaX) < Math.abs(deltaY) * 1.8) return null;

  const nextIdx = deltaX < 0 ? idx + 1 : idx - 1;
  if (nextIdx < 0 || nextIdx >= SWIPE_TAB_ORDER.length) return null;
  return SWIPE_TAB_ORDER[nextIdx];
}

function shouldIgnoreTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (
    target.closest(
      'input, textarea, select, [contenteditable="true"], [role="dialog"], [role="tablist"], [data-no-swipe], .leaflet-container, .overflow-x-auto'
    )
  ) {
    return true;
  }
  return false;
}

export function useSwipeTabs(
  activeSection: NavSection,
  onNavigate: (section: NavSection) => void,
  enabled = true
): void {
  useEffect(() => {
    if (!enabled || activeSection === 'map') return;
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let tracking = false;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || shouldIgnoreTarget(e.target)) {
        tracking = false;
        return;
      }
      const t = e.touches[0];
      startX = t.clientX;
      startY = t.clientY;
      startTime = Date.now();
      tracking = true;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!tracking || e.changedTouches.length !== 1) return;
      tracking = false;
      const t = e.changedTouches[0];
      const target = resolveSwipeTarget(
        activeSection,
        t.clientX - startX,
        t.clientY - startY,
        Date.now() - startTime
      );
      if (target) {
        triggerHaptic('light');
        onNavigate(target);
      }
    };

    const onTouchCancel = () => {
      tracking = false;
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchCancel, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchCancel);
    };
  }, [activeSection, onNavigate, enabled]);
}
