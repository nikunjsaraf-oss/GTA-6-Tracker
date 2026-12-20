/*
 * ============================================================================
 * FILE: src/components/common/ProgressRing.tsx — Circular Completion Meter
 * ============================================================================
 * In plain English:
 *   Draws the smooth circular progress rings used on the Dashboard cards,
 *   showing a percentage or trophy count inside a glowing colored ring.
 * ============================================================================
 */
interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  strokeColor?: string;
  trackColor?: string;
  label?: string;
  sublabel?: string;
}

export function ProgressRing({
  percent,
  size = 104,
  strokeWidth = 8,
  strokeColor = '#fb7185',
  trackColor = 'rgba(148, 163, 184, 0.2)',
  label,
  sublabel,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-lg font-bold tracking-tight tabular-nums leading-none">
          {label ?? `${clamped.toFixed(clamped % 1 === 0 ? 0 : 1)}%`}
        </span>
        {sublabel && (
          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-1 leading-none">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
