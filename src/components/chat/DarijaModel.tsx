import { useEffect, useState } from "react";
import type { WorkspaceSettings } from "@/src/types/chat";

interface Row { name: string; label: string; provider?: string }

/** A model for one thing: the Darija of a recording put into standard Arabic, before the notes. */
export function DarijaModel({ open, settings, onUpdateSettings }: { open: boolean; settings: WorkspaceSettings; onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void }) {
  const [models, setModels] = useState<Row[]>([]);
  useEffect(() => {
    if (open) fetch("/api/models").then((r) => r.json()).then((d) => setModels(Array.isArray(d?.models) ? d.models : [])).catch(() => {});
  }, [open]);
  const now = settings.darijaModel ?? "", online = /^(claude|openai|xai):/.test(now);
  return (
    <section className="space-y-2">
      <h3 className="font-display text-xs font-semibold text-foreground">Darija model · نموذج الدارجة</h3>
      <p className="text-[11px] text-subtle-foreground">
        Optional. Puts the Darija of a recording into standard Arabic, once, and it is kept. Your usual model then makes the notes and the documents from it
      </p>
      <select
        aria-label="Darija model"
        value={now}
        onChange={(e) => onUpdateSettings({ darijaModel: e.target.value })}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground"
      >
        <option value="">None</option>
        {now && !models.some((m) => m.name === now) && <option value={now}>{now} (not found)</option>}
        {models.map((m) => <option key={m.name} value={m.name}>{m.label}{m.provider ? " (online)" : ""}</option>)}
      </select>
      {online && <p className="text-[11px] text-accent-text">This model is online: the text of your recordings leaves your computer.</p>}
    </section>
  );
}
