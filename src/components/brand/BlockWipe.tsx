import { useEffect, useState } from "react";

const ROWS = 12;
/** How far ahead each row is: an uneven, stepped edge. */
const LEAD = [0.32, 0.12, 0.42, 0.56, 0.24, 0.66, 0.78, 0.4, 0.08, 0.3, 0.6, 0.5];

/** A stepped sheet of blocks that crosses its container once each time `play` changes. */
export function BlockWipe({ play }: { play: string | number }) {
  const [run, setRun] = useState<{ first: string | number; n: number }>({ first: play, n: 0 });
  useEffect(() => {
    if (play === run.first) return;
    setRun((r) => ({ first: play, n: r.n + 1 }));
  }, [play, run.first]);
  useEffect(() => {
    if (!run.n) return;
    const t = window.setTimeout(() => setRun((r) => ({ ...r, n: 0 })), 1000);
    return () => window.clearTimeout(t);
  }, [run.n]);
  if (!run.n) return null;
  return (
    <div key={run.n} className="block-wipe" aria-hidden="true">
      {LEAD.slice(0, ROWS).map((d, i) => (
        <i key={i} style={{ animationDelay: `${d * 0.3}s` }} />
      ))}
    </div>
  );
}
