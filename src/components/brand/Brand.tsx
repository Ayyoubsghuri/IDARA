import { useId } from "react";
import { cn } from "@/src/lib/utils";

/** The logo: the O of IDARA, a ring of fire, open to the day in light mode, in eclipse in dark mode. The same drawing as public/logo.svg (scripts/build-logo.mjs), light enough for small sizes. */
export function BrandMark({ className }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const u = (n: string) => `url(#${id}${n})`;
  return (
    <svg viewBox="0 0 64 64" className={cn("h-5 w-5 shrink-0", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}a`} x1=".12" y1=".06" x2=".84" y2=".95">
          <stop offset="0" stopColor="var(--mark-1)" />
          <stop offset=".42" stopColor="var(--mark-2)" />
          <stop offset=".7" stopColor="var(--mark-3)" />
          <stop offset="1" stopColor="var(--mark-3)" />
        </linearGradient>
        <radialGradient id={`${id}b`} cx=".8" cy=".66" r=".5">
          <stop offset="0" stopColor="var(--mark-4)" />
          <stop offset=".55" stopColor="var(--mark-4)" stopOpacity=".72" />
          <stop offset="1" stopColor="var(--mark-4)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}c`} cx=".5" cy=".5" r=".5">
          <stop offset=".68" stopColor="var(--mark-0)" />
          <stop offset="1" stopColor="var(--mark-0)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30.5" fill={u("a")} />
      <circle cx="32" cy="32" r="30.5" fill={u("b")} />
      <circle cx="28.8" cy="29.2" r="24" fill={u("c")} />
      <circle cx="32" cy="32" r="30.2" fill="none" stroke="var(--mark-4)" strokeOpacity=".65" strokeWidth="1" />
    </svg>
  );
}

/** Something is being done: the light goes round the ball. */
export function OrbSpinner({ className }: { className?: string }) {
  return <BrandMark className={cn("orb-spinner h-4 w-4", className)} />;
}
