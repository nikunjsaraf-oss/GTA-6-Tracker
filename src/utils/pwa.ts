/*
 * ============================================================================
 * FILE: src/utils/pwa.ts — Standalone Detection, Keyboard & Resume Helpers
 * ============================================================================
 * Handles iOS Home Screen standalone quirks cleanly:
 *   - Detects display-mode: standalone and navigator.standalone (iOS Safari).
 *   - Detects iOS/iPadOS devices for safe-area and keyboard handling.
 *   - Computes visualViewport keyboard inset safely (clamped >= 0).
 *   - Fires callbacks cleanly on foreground resume (visibilitychange/pageshow).
 * ============================================================================
 */

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const mq = window.matchMedia('(display-mode: standalone)').matches;
    const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    return mq || iosStandalone;
  } catch {
    return false;
  }
}

export function isIosDevice(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  try {
    const ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) return true;
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  } catch {
    return false;
  }
}

export function getDisplayMode(): 'standalone' | 'browser' {
  return isStandalonePwa() ? 'standalone' : 'browser';
}

/** Stamps data-standalone / data-ios on <html> so CSS safe-area tuning can react immediately. */
export function applyPwaRootAttributes(): { standalone: boolean; ios: boolean } {
  const standalone = isStandalonePwa();
  const ios = isIosDevice();
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-standalone', standalone ? 'true' : 'false');
    root.setAttribute('data-ios', ios ? 'true' : 'false');
  }
  return { standalone, ios };
}

/** Safely computes soft-keyboard bottom inset from visualViewport dimensions. */
export function getKeyboardInset(
  innerHeight: number,
  vvHeight: number,
  vvOffsetTop = 0
): number {
  if (!Number.isFinite(innerHeight) || !Number.isFinite(vvHeight) || !Number.isFinite(vvOffsetTop)) {
    return 0;
  }
  const raw = innerHeight - vvHeight - vvOffsetTop;
  // Ignore tiny browser toolbar fluctuations (<80px) and overflow (+/-Infinity)
  if (!Number.isFinite(raw) || raw < 80) return 0;
  return Math.min(Math.round(raw), Math.max(0, Math.round(innerHeight)));
}

/** Subscribes to foreground resume events (including iOS BFCache pageshow). */
export function subscribeAppResume(callback: () => void): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => undefined;
  }
  const onVis = () => {
    if (document.visibilityState === 'visible') callback();
  };
  const onPageShow = (ev: PageTransitionEvent) => {
    if (ev.persisted) callback();
  };
  document.addEventListener('visibilitychange', onVis);
  window.addEventListener('pageshow', onPageShow);
  return () => {
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('pageshow', onPageShow);
  };
}

/** Solid (non-translucent) iOS status bar matching light/dark theme.
 *  black-translucent overlays the page under the status bar, so the
 *  blurred ambient backdrop showed through as a blur band at the top. */
export function applyAppleStatusBarStyle(isDark: boolean): void {
  if (typeof document === 'undefined') return;
  const el = document.getElementById('apple-status-bar-meta') as HTMLMetaElement | null;
  if (el) el.content = isDark ? 'black' : 'default';
}
