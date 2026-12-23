import { Suspense, lazy } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandMark, TickSpinner } from "@/src/components/brand/Brand";
import type { RingMode } from "@/src/components/brand/Ring3D";
import { cn } from "@/src/lib/utils";

const Ring3D = lazy(() => import("@/src/components/brand/Ring3D"));

const STATUS: Record<RingMode, string> = {
  idle: "Ready · جاهز",
  thinking: "Thinking · يفكر",
  working: "Working · ينجز",
  writing: "Writing · يكتب",
};

/** The main page: the ring turns slowly at rest, and becomes a big, faster circle while the agent works. */
export function HomePane({ mode }: { mode: RingMode }) {
  const busy = mode !== "idle";
  return (
    <div className="relative h-full min-h-[420px] w-full overflow-hidden bg-background">
      <Suspense fallback={null}>
        <Ring3D mode={mode} className={cn("absolute inset-x-0 top-0 transition-[bottom] duration-700", busy ? "bottom-0" : "bottom-[22%]")} />
      </Suspense>

      <div className="pointer-events-none absolute inset-x-5 top-4 flex items-center justify-between text-[11px] font-medium text-foreground sm:inset-x-7">
        <span className="flex items-center gap-1.5">
          <BrandMark className="h-4 w-4" />
          ORDO
        </span>
        <span className="flex items-center gap-1.5" role="status">
          {busy && <TickSpinner className="h-4 w-4" />}
          {STATUS[mode]}
        </span>
      </div>

      <AnimatePresence>
        {!busy && (
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: "spring", stiffness: 90, damping: 16 }}
            className="pointer-events-none absolute inset-x-5 bottom-5 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 sm:inset-x-7 sm:bottom-7"
          >
            <h2 className="font-display text-[clamp(3rem,7vw,6rem)] font-medium leading-[0.86] tracking-[-0.055em] text-foreground">
              ORDO
            </h2>
            <p dir="rtl" className="max-w-[21rem] text-[15px] leading-relaxed text-foreground">
              وكيل ذكي للعمل الإداري: ملفات، تقارير وأخبار، <span className="text-accent-text">يعمل على حاسوبك.</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
