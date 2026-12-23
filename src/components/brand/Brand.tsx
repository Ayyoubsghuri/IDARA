import { cn } from "@/src/lib/utils";

/** The logo: the twisted ring, simplified to 14 slanted plates with an orange arc. */
export function BrandMark({ className }: { className?: string }) {
  const N = 14;
  return (
    <svg viewBox="0 0 64 64" className={cn("h-5 w-5", className)} aria-hidden="true">
      {Array.from({ length: N }, (_, i) => {
        const hot = i < 6;
        return (
          <rect
            key={i}
            x="28.4"
            y="3"
            width="7.2"
            height="21"
            rx="3.4"
            fill={hot ? "#f2551f" : "currentColor"}
            opacity={hot ? 1 - i * 0.11 : 0.3 + ((i - 6) / (N - 7)) * 0.45}
            transform={`rotate(${(i * 360) / N} 32 32) rotate(24 32 13.5)`}
          />
        );
      })}
    </svg>
  );
}

/** The tick-ring loader: the ticks grow one after the other, as a hand going round. */
export function TickSpinner({ className, ticks = 24 }: { className?: string; ticks?: number }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("tick-spinner h-4 w-4", className)} aria-hidden="true">
      {Array.from({ length: ticks }, (_, i) => (
        <g key={i} transform={`rotate(${(i * 360) / ticks} 32 32)`}>
          <line x1="32" y1="18" x2="32" y2="3" style={{ animationDelay: `${(i / ticks - 1) * 1.4}s` }} />
        </g>
      ))}
    </svg>
  );
}
