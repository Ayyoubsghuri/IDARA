import { useEffect, useState } from "react";
import type { WorkspaceSettings } from "@/src/types/chat";

interface Row { name: string; label: string; provider?: string }

/** Another model for the writing: the one of the conversation keeps the tools, the files and the plan. */
export function WritingModel({ open, settings, onUpdateSettings }: { open: boolean; settings: WorkspaceSettings; onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void }) {
  const [models, setModels] = useState<Row[]>([]);
  useEffect(() => {
    if (open) fetch("/api/models").then((r) => r.json()).then((d) => setModels(Array.isArray(d?.models) ? d.models : [])).catch(() => {});
  }, [open]);
  const now = settings.writingModel ?? "", online = /^(claude|openai|xai):/.test(now);
  return (
    <section className="space-y-2">
      <h3 className="font-display text-xs font-semibold text-foreground">Writing model · نموذج الكتابة</h3>
      <p className="text-[11px] text-subtle-foreground">
        Corrects transcripts, writes Word and PDF reports and fixes the language of a file. Your usual model keeps the chat, the tools and the files. Changing model takes a moment each time
      </p>
      <select
        aria-label="Writing model"
        value={now}
        onChange={(e) => onUpdateSettings({ writingModel: e.target.value })}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground"
      >
        <option value="">Same as the chat</option>
        {now && !models.some((m) => m.name === now) && <option value={now}>{now} (not found)</option>}
        {models.map((m) => <option key={m.name} value={m.name}>{m.label}{m.provider ? " (online)" : ""}</option>)}
      </select>
      {online && <p className="text-[11px] text-accent-text">This model is online: the text it corrects or writes leaves your computer.</p>}
      {/^(claude|openai|xai):/.test(settings.model) && now && <p className="text-[11px] text-subtle-foreground">Not used now: your chat model is online and writes by itself.</p>}
    </section>
  );
}
