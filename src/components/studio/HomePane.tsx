import { Orb, type OrbMode } from "@/src/components/brand/Orb";
import { Words } from "@/src/components/brand/Words";

const STATUS: Record<OrbMode, string> = {
  idle: "IDARA is ready · جاهز",
  listening: "IDARA is listening… · يستمع",
  thinking: "IDARA is thinking… · يفكر",
  working: "IDARA is working… · ينجز",
  writing: "IDARA is writing… · يكتب",
};

/** The main page: a ball of light, quiet at rest, that flows faster and grows while the agent works. */
export function HomePane({ mode, level, doing }: { mode: OrbMode; level?: () => number; doing?: string }) {
  const busy = mode !== "idle";
  return (
    <div className="relative flex h-full min-h-[420px] w-full flex-col items-center justify-center overflow-hidden px-6 text-center">
      <Orb
        mode={mode}
        level={level}
        className="aspect-square w-[min(88%,68vh,640px)] min-h-0 shrink transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{ transform: busy ? "scale(1.12)" : "none" }}
      />
      <div className="relative -mt-[min(6vh,56px)] flex min-h-[9.5rem] flex-col items-center gap-3">
        <p className="text-[12px] font-medium text-muted-foreground" role="status">{STATUS[mode]}</p>
        {busy ? (
          doing && <Words text={doing} className="line-clamp-3 max-w-[34rem] font-display text-[21px] font-medium leading-snug tracking-tight text-foreground" />
        ) : (
          <>
            <Words text="وكيل ذكي للعمل الإداري: ملفات، تقارير، عروض وأخبار" className="max-w-[34rem] font-display text-[clamp(1.35rem,2.3vw,1.95rem)] font-medium leading-snug text-foreground" />
            <Words text="Ask for a file, a report, a presentation or an answer: it makes it." delay={0.45} className="text-[13.5px] text-muted-foreground" />
          </>
        )}
      </div>
    </div>
  );
}
