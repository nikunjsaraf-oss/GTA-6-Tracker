/*
 * ============================================================================
 * FILE: src/components/common/ScrollReveal.tsx — Smooth Scroll-In Animations
 * ============================================================================
 * In plain English:
 *   Watches as you scroll down a page and smoothly slides cards into view
 *   (similar to modern showcase websites). Also reports how far down the page
 *   you have scrolled so the top laser progress bar and hero card parallax
 *   stay silky smooth. Respects your device's "Reduce Motion" setting.
 * ============================================================================
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Apple-style scroll-reveal wrapper using IntersectionObserver.
 * Elements already in the viewport reveal immediately; elements below glide in as you scroll.
 */
export function ScrollReveal({
  children,
  delayMs = 0,
  className = '',
}: {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal-block ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Hook returning normalized window scroll progress (0..1) and raw scrollY
 * for Apple / GTA VI style hero parallax and top progress bars.
 */
export function useScrollMetrics() {
  const [metrics, setMetrics] = useState({ scrollY: 0, progress: 0 });

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      setMetrics((prev) =>
        Math.abs(prev.scrollY - y) < 1 && Math.abs(prev.progress - progress) < 0.004
          ? prev
          : { scrollY: y, progress }
      );
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return metrics;
}
