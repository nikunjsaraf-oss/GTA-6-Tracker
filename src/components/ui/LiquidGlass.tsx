/*
 * ============================================================================
 * FILE: src/components/ui/LiquidGlass.tsx — Apple-Grade Liquid Glass Primitives
 * ============================================================================
 * Reusable frosted-glass components engineered for 60/120fps transform/opacity
 * motion, spring physics, light + dark vibrancy, and iOS safe-area ergonomics:
 *   - GlassCard: frosted squircle card with specular rim & optional lift.
 *   - GlassChip: tactile capsule pill with long-press & tabular count badge.
 *   - GlassToggle: smooth spring switch with >=44px accessible target.
 *   - GlassSegmentedControl: sliding glass pill with spring deformation.
 *   - GlassBottomSheet: drag, snap points (half/full), velocity dismiss,
 *     and smooth background app-shell scale-down.
 *   - GlassTabBar: floating liquid-glass tab bar with sliding indicator and
 *     spring horizontal stretch on tab transitions.
 *   - CheckBounce: spring check-off control with SVG draw + haptic tick.
 *   - LiquidProgressRing: smooth multi-stop SVG gradient ring.
 * ============================================================================
 */
import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { getKeyboardInset } from '../../utils/pwa';

// Global ref-counted shell scale-down manager so stacked sheets stay smooth
let activeSheetCount = 0;
export function useShellScaleEffect(active: boolean) {
  useEffect(() => {
    if (!active) return;
    activeSheetCount += 1;
    document.documentElement.setAttribute('data-sheet-open', 'true');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      activeSheetCount = Math.max(0, activeSheetCount - 1);
      if (activeSheetCount === 0) {
        document.documentElement.removeAttribute('data-sheet-open');
        document.body.style.overflow = prevOverflow;
      }
    };
  }, [active]);
}

export function triggerHaptic(style: 'light' | 'success' | 'celebrate' = 'light') {
  try {
    if (typeof navigator === 'undefined' || !navigator.vibrate) return;
    if (style === 'light') navigator.vibrate(10);
    else if (style === 'success') navigator.vibrate([12, 30, 14]);
    else navigator.vibrate([16, 40, 20, 40, 24]);
  } catch {
    // Ignore on browsers without Vibration API (e.g. iOS Safari)
  }
}

export function GlassCard({
  children,
  className = '',
  interactive = false,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
}) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`glass-card text-left w-full ${interactive ? 'bento-interactive cursor-pointer' : ''} ${className}`}
      >
        {children}
      </button>
    );
  }
  return (
    <div
      className={`glass-card ${interactive ? 'bento-interactive cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function GlassChip({
  active,
  onClick,
  onLongPress,
  icon,
  label,
  count,
  className = '',
}: {
  active?: boolean;
  onClick: () => void;
  onLongPress?: () => void;
  icon?: ReactNode;
  label: string;
  count?: string | number;
  className?: string;
}) {
  const timerRef = useRef<number | null>(null);
  const startPress = () => {
    if (!onLongPress) return;
    timerRef.current = window.setTimeout(() => {
      triggerHaptic('light');
      onLongPress();
      timerRef.current = null;
    }, 480);
  };
  const endPress = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };
  return (
    <button
      type="button"
      onClick={() => {
        triggerHaptic('light');
        onClick();
      }}
      onPointerDown={startPress}
      onPointerUp={endPress}
      onPointerLeave={endPress}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 min-h-[36px] text-xs font-semibold transition-all duration-200 active:scale-95 ${
        active
          ? 'glass-primary border-transparent'
          : 'glass-pill text-[var(--text-primary)]'
      } ${className}`}
    >
      {icon}
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`text-[11px] tabular-nums font-medium ${
            active ? 'opacity-85' : 'text-[var(--text-muted)]'
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export function GlassToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="py-3 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div className="text-[14px] font-medium text-[var(--text-primary)]">{label}</div>
        {description && (
          <div className="text-xs text-[var(--text-muted)] leading-relaxed mt-0.5">{description}</div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={() => {
          triggerHaptic('light');
          onChange(!checked);
        }}
        className={`relative inline-flex h-[30px] w-[50px] shrink-0 items-center rounded-full border transition-colors duration-200 ${
          checked
            ? 'bg-[var(--accent-primary)] border-transparent shadow-inner'
            : 'bg-slate-400/28 dark:bg-white/14 border-transparent'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-[24px] w-[24px] rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.22)] transition-transform duration-300 ${
            checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
          }`}
          style={{ transitionTimingFunction: 'var(--spring-bounce)' }}
        />
      </button>
    </div>
  );
}

export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  fullWidth = false,
  className = '',
}: {
  options: { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (val: T) => void;
  ariaLabel: string;
  fullWidth?: boolean;
  className?: string;
}) {
  const activeIdx = Math.max(0, options.findIndex((o) => o.value === value));
  const [deforming, setDeforming] = useState(false);

  const handleSelect = (val: T) => {
    if (val === value) return;
    triggerHaptic('light');
    setDeforming(true);
    window.setTimeout(() => setDeforming(false), 240);
    onChange(val);
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`relative ${fullWidth ? 'grid w-full' : 'inline-grid'} p-1 rounded-full glass-well ${className}`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 bottom-1 rounded-full"
        style={{
          width: `calc((100% - 8px) / ${options.length})`,
          left: '4px',
          background: 'var(--glass-tab-indicator)',
          boxShadow: 'var(--glass-tab-indicator-shadow)',
          transform: `translate3d(${activeIdx * 100}%, 0, 0) scaleX(${deforming ? 1.12 : 1}) scaleY(${deforming ? 0.94 : 1})`,
          transition: 'transform 0.38s var(--spring-bounce)',
        }}
      />
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => handleSelect(opt.value)}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 min-h-[34px] text-xs font-semibold transition-colors whitespace-nowrap ${
              active ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
            }`}
          >
            {opt.icon}
            <span className="truncate">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function CheckBounce({
  checked,
  onClick,
  ariaLabel,
  size = 'md',
}: {
  checked: boolean;
  onClick: () => void;
  ariaLabel: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [popKey, setPopKey] = useState(0);
  const dims = size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';
  const iconDims = size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-4.5 w-4.5' : 'h-3.5 w-3.5';

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setPopKey((k) => k + 1);
        triggerHaptic(checked ? 'light' : 'success');
        onClick();
      }}
      aria-label={ariaLabel}
      aria-pressed={checked}
      className={`shrink-0 inline-flex items-center justify-center rounded-full border transition-all duration-200 active:scale-90 ${dims} ${
        checked
          ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_4px_12px_-2px_rgba(16,185,129,0.5)]'
          : 'border-[var(--text-muted)]/40 bg-white/40 dark:bg-white/5 hover:border-[var(--accent-primary)]'
      }`}
    >
      {checked && (
        <svg
          key={popKey}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${iconDims} check-pop`}
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" className="check-draw" />
        </svg>
      )}
    </button>
  );
}

export type SheetSnap = 'half' | 'full';

export function GlassBottomSheet({
  open,
  title,
  subtitle,
  headerRight,
  initialSnap = 'half',
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
  initialSnap?: SheetSnap;
  onClose: () => void;
  children: ReactNode;
}) {
  const [snap, setSnap] = useState<SheetSnap>(initialSnap);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [keyboardInset, setKeyboardInset] = useState(0);
  const [viewportH, setViewportH] = useState<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  useShellScaleEffect(open);

  useEffect(() => {
    if (open) {
      setSnap(initialSnap);
      setDragY(0);
      setIsDragging(false);
    }
  }, [open, initialSnap]);

  // Keyboard-aware height & inset tracking for iOS Safari / standalone Home Screen
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      setKeyboardInset(getKeyboardInset(window.innerHeight, vv.height, vv.offsetTop));
      setViewportH(Math.round(vv.height));
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const targetHeight =
    keyboardInset > 0 && viewportH
      ? `${Math.max(260, viewportH - 20)}px`
      : snap === 'full'
        ? '92dvh'
        : '60dvh';

  const onPointerDown = (e: React.PointerEvent) => {
    if (!(e.target as HTMLElement).closest('[data-sheet-handle]')) return;
    startYRef.current = e.clientY;
    startTimeRef.current = Date.now();
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (startYRef.current === null) return;
    const rawDy = e.clientY - startYRef.current;
    // Allow slight upward stretch resistance when already full
    if (rawDy < 0 && snap === 'full') {
      setDragY(rawDy * 0.16);
    } else {
      setDragY(rawDy);
    }
  };

  const onPointerEnd = () => {
    if (startYRef.current === null) return;
    const elapsed = Math.max(1, Date.now() - startTimeRef.current);
    const velocity = dragY / elapsed; // px per ms

    if (dragY > 120 || velocity > 0.65) {
      if (snap === 'full' && dragY < 260 && velocity < 1.1) {
        setSnap('half');
      } else {
        onClose();
      }
    } else if (dragY < -65 || velocity < -0.55) {
      setSnap('full');
    }

    setDragY(0);
    setIsDragging(false);
    startYRef.current = null;
  };

  const clampedDrag = snap === 'half' && dragY < -140 ? -140 : dragY;

  const sheetNode = (
    <div
      className="fixed inset-0 z-[950] flex items-end justify-center bg-slate-950/38 dark:bg-black/52 backdrop-blur-[3px] drawer-scrim-in overscroll-none"
      style={{ paddingBottom: keyboardInset > 0 ? `${keyboardInset}px` : undefined }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        className={`w-full max-w-[430px] flex flex-col rounded-t-[30px] liquid-glass-sheet safe-bottom glass-sheet-in overflow-hidden ${
          isDragging ? '' : 'transition-[transform,max-height,height] duration-350'
        }`}
        style={{
          height: targetHeight,
          maxHeight: viewportH ? `${Math.max(260, viewportH - 16)}px` : '92dvh',
          transform: `translate3d(0, ${clampedDrag}px, 0)`,
          transitionTimingFunction: 'var(--spring-ease)',
        }}
      >
        <div
          data-sheet-handle
          className="flex flex-col items-center pt-2.5 pb-3 px-5 cursor-grab active:cursor-grabbing touch-none border-b border-[var(--border-hairline)] shrink-0"
        >
          <button
            type="button"
            onClick={() => setSnap((s) => (s === 'full' ? 'half' : 'full'))}
            aria-label="Toggle sheet height"
            className="h-1.5 w-10 rounded-full bg-slate-400/45 dark:bg-white/25 mb-3 hover:bg-slate-400/70 transition"
          />
          <div className="w-full flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-[17px] font-bold tracking-tight truncate">{title}</h3>
              {subtitle && (
                <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">{subtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {headerRight}
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full glass-well hover:bg-slate-500/15 text-[var(--text-secondary)] transition active:scale-90"
                aria-label={`Close ${title}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4 pwa-scroll-contain">
          {children}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(sheetNode, document.body) : sheetNode;
}

// Keep alias export so existing imports continue working seamlessly
export const GlassSheet = GlassBottomSheet;

export interface GlassTabItem<T extends string> {
  id: T;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

export function GlassTabBar<T extends string>({
  items,
  activeId,
  onSelect,
}: {
  items: GlassTabItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
}) {
  const activeIdx = items.findIndex((i) => i.id === activeId);
  const [stretch, setStretch] = useState(false);
  const prevIdxRef = useRef(activeIdx);

  useEffect(() => {
    if (activeIdx >= 0 && prevIdxRef.current !== activeIdx) {
      setStretch(true);
      const t = window.setTimeout(() => setStretch(false), 260);
      prevIdxRef.current = activeIdx;
      return () => window.clearTimeout(t);
    }
    prevIdxRef.current = activeIdx;
  }, [activeIdx]);

  const showIndicator = activeIdx >= 0;

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-[max(0.625rem,env(safe-area-inset-bottom))] inset-x-3 z-40 pointer-events-none"
    >
      <div className="pointer-events-auto relative mx-auto w-full max-w-[406px] rounded-full liquid-glass-dock p-1.5 grid"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {showIndicator && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 bottom-1.5 rounded-full"
            style={{
              width: `calc((100% - 12px) / ${items.length})`,
              left: '6px',
              background: 'var(--glass-tab-indicator)',
              boxShadow: 'var(--glass-tab-indicator-shadow)',
              transform: `translate3d(${activeIdx * 100}%, 0, 0) scaleX(${stretch ? 1.18 : 1}) scaleY(${stretch ? 0.92 : 1})`,
              transition: 'transform 0.42s var(--spring-bounce), opacity 0.2s ease',
            }}
          />
        )}
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onSelect(item.id);
              }}
              aria-current={active ? 'page' : undefined}
              className={`relative z-10 flex flex-col items-center justify-center gap-0.5 rounded-full py-2 min-h-[50px] transition-all duration-200 active:scale-92 ${
                active
                  ? 'text-[var(--accent-primary-ink)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon
                className={`h-[19px] w-[19px] transition-transform duration-300 ${
                  active ? 'scale-108 stroke-[2.25]' : 'stroke-[1.9]'
                }`}
              />
              <span
                className={`text-[10px] leading-none tracking-tight ${
                  active ? 'font-bold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function LiquidProgressRing({
  percent,
  size = 84,
  strokeWidth = 8,
  label,
  sublabel,
  strokeColor,
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  strokeColor?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  const gradId = `liquid-ring-${size}-${strokeColor ? strokeColor.replace(/[^a-z0-9]/gi, '') : 'g'}`;
  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        {!strokeColor && (
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--accent-tertiary)" />
              <stop offset="50%" stopColor="var(--accent-primary)" />
              <stop offset="100%" stopColor="var(--accent-secondary)" />
            </linearGradient>
          </defs>
        )}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          className="text-slate-900/8 dark:text-white/10"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={strokeColor ?? `url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.65s var(--spring-ease)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[15px] font-bold tabular-nums tracking-tight leading-none">
          {label ?? `${clamped.toFixed(0)}%`}
        </span>
        {sublabel && (
          <span className="text-[10px] text-[var(--text-muted)] mt-1 leading-none font-medium">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
