import { useEffect, useState } from "react";
import { Button } from "@/src/components/ui/button";

interface DoclingState { status: "ready" | "installing" | "no" | "off" | "unsupported"; step: string; error: string }

/** The exact reader of PDF files: installed once, in ORDO's own folder. */
export function DoclingSetting({ open }: { open: boolean }) {
  const [state, setState] = useState<DoclingState | null>(null);
  const [sure, setSure] = useState(false);
  const ask = (action?: "install" | "remove") =>
    fetch("/api/docling", action ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) } : undefined)
      .then((r) => r.json()).then(setState).catch(() => {});

  useEffect(() => {
    if (!open) return;
    setSure(false);
    void ask();
    const t = setInterval(() => void ask(), 2000);
    return () => clearInterval(t);
  }, [open]);

  if (!state || state.status === "unsupported") return null;
  const text = {
    ready: "Installed: titles, tables and pictures are kept, scans are read too",
    installing: state.step || "Installing…",
    no: "Keeps titles, tables and pictures, reads scans. About 0.8 GB, one time",
    off: "Removed: PDF files are read by the quick reader",
    unsupported: "",
  }[state.status];
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-foreground">Exact PDF reader (Docling)</p>
        <p className="text-[11px] text-subtle-foreground tabular-nums">{text}</p>
        {state.error && state.status !== "ready" && <p className="text-[11px] text-danger">{state.error}</p>}
      </div>
      {state.status === "ready" ? (
        <Button variant="outline" size="sm" onClick={() => (sure ? (setSure(false), void ask("remove")) : setSure(true))}>{sure ? "Remove it?" : "Remove"}</Button>
      ) : (
        <Button variant="outline" size="sm" disabled={state.status === "installing"} onClick={() => void ask("install")}>
          {state.status === "installing" ? "Installing" : "Install"}
        </Button>
      )}
    </div>
  );
}
