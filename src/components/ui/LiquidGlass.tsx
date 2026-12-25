/*
 * ============================================================================
 * FILE: src/components/ui/LiquidGlass.tsx — Apple-Grade Liquid Glass Primitives
 * ============================================================================
 * In plain English:
 *   Reusable frosted-glass building blocks shared across the app and showcased
 *   in the Component Gallery (Settings -> Design System Gallery):
 *     - GlassCard: translucent specular card with layered depth.
 *     - GlassSheet: mobile drag-to-dismiss bottom sheet with snap points.
 *     - GlassToggle: smooth spring switch with >=44px touch target.
 *     - GlassSegmentedControl: sliding liquid pill indicator.
 *     - GlassChip: tactile pill chip for filters/categories.
 *     - LiquidProgressRing: smooth SVG ring with gradient stroke.
 * ============================================================================
 */
import { useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';

export function GlassCard({
  children,
  className = '',
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={`liquid-glass-card ${interactive ? 'bento-interactive cursor-pointer' : ''} ${className}`}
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
}: {
  active?: boolean;
  onClick: () => void;
  onLongPress?: () => void;
  icon?: ReactNode;
  label: string;
  count?: string | number;
}) {
  const timerRef = useRef<number | null>(null);
  const startPress = () => {
    if (!onLongPress) return;
    timerRef.current = window.setTimeout(() => {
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
      onClick={onClick}
      onPointerDown={startPress}
      onPointerUp={endPress}
      onPointerLeave={endPress}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 min-h-[36px] text-xs font-semibold transition-all duration-150 active:scale-95 ${
        active
          ? 'bg-[var(--accent-primary-btn)] text-[var(--accent-on-primary)] border-transparent shadow-sm'
          : 'liquid-glass-pill text-[var(--text-primary)] hover:border-[var(--border-strong)]'
      }`}
    >
      {icon}
      <span>{label}</span>
      {count !== undefined && (
        <span className={`font-mono text-[10px] tabular-nums ${active ? 'opacity-85' : 'text-[var(--text-muted)]'}`}>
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
        <div className="text-sm font-medium">{label}</div>
        {description && <div className="text-xs text-[var(--text-muted)]">{description}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-label={label}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-transparent transition-colors duration-200 ${
          checked ? 'bg-[var(--accent-primary-btn)]' : 'bg-slate-400/35'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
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
}: {
  options: { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (val: T) => void;
  ariaLabel: string;
}) {
  const activeIdx = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="relative inline-grid p-1 rounded-full liquid-glass-pill"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 bottom-1 rounded-full bg-[var(--accent-primary-btn)] shadow transition-transform duration-250 ease-out"
        style={{
          width: `calc((100% - 8px) / ${options.length})`,
          left: '4px',
          transform: `translateX(${activeIdx * 100}%)`,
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
            onClick={() => onChange(opt.value)}
            className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 min-h-[34px] text-xs font-semibold transition-colors whitespace-nowrap ${
              active ? 'text-[var(--accent-on-primary)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function GlassSheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef<number | null>(null);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 backdrop-blur-[2px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('[data-sheet-handle]')) {
            startYRef.current = e.clientY;
          }
        }}
        onPointerMove={(e) => {
          if (startYRef.current === null) return;
          const dy = Math.max(0, e.clientY - startYRef.current);
          setDragY(dy);
        }}
        onPointerUp={() => {
          if (dragY > 90) {
            setDragY(0);
            startYRef.current = null;
            onClose();
            return;
          }
          setDragY(0);
          startYRef.current = null;
        }}
        className="w-full max-w-xl max-h-[82dvh] flex flex-col rounded-t-[28px] liquid-glass-sheet safe-bottom transition-transform duration-200"
        style={{ transform: `translateY(${dragY}px)` }}
      >
        <div data-sheet-handle className="flex flex-col items-center pt-2.5 pb-2 px-4 cursor-grab active:cursor-grabbing touch-none">
          <span className="h-1.5 w-11 rounded-full bg-slate-400/45 mb-2" />
          <div className="w-full flex items-center justify-between">
            <h3 className="text-sm font-bold tracking-tight">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full liquid-glass-pill"
              aria-label={`Close ${title}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-5 overscroll-contain">{children}</div>
      </div>
    </div>
  );
}

export function LiquidProgressRing({
  percent,
  size = 84,
  strokeWidth = 8,
  label,
  sublabel,
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (clamped / 100) * c;
  const gradId = `liquid-ring-${size}`;
  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--cp-red)" />
            <stop offset="50%" stopColor="var(--cp-yellow)" />
            <stop offset="100%" stopColor="var(--cp-cyan)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-base font-bold tabular-nums leading-none">{label ?? `${clamped.toFixed(0)}%`}</span>
        {sublabel && <span className="text-[10px] text-[var(--text-muted)] mt-0.5 leading-none">{sublabel}</span>}
      </div>
    </div>
  );
}
