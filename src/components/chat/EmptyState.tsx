import { useCallback, useEffect, useState } from "react";
import { openGguf } from "./GgufDialog";
import { cn } from "@/src/lib/utils";
import {
  ArrowUpRight,
  Download,
  ExternalLink,
  FolderOpen,
  Loader2,
  RefreshCw,
  BarChart3,
  FileSpreadsheet,
  Landmark,
  Newspaper,
  Presentation,
} from "lucide-react";
import { motion } from "framer-motion";

interface StarterPrompt {
  title: string;
  description: string;
  prompt: string;
  icon: typeof Landmark;
}

const STARTERS: StarterPrompt[] = [
  {
    title: "رسالة إدارية",
    description: "رأسية، موضوع، تحية رسمية وتوقيع في ملف Word",
    prompt: "اكتب رسالة إدارية في ملف Word لطلب تجهيز قاعة الاجتماعات بحواسيب جديدة. اسألني عن المرسل والمرسل إليه إن لزم.",
    icon: Landmark,
  },
  {
    title: "أخبار اليوم",
    description: "الصحافة المغربية: ملخص أو جريدة PDF",
    prompt: "لخص أهم أخبار اليوم في الصحافة المغربية، ثم اجمعها في جريدة PDF.",
    icon: Newspaper,
  },
  {
    title: "عرض تقديمي",
    description: "PowerPoint بالعناوين والصور والمبيانات",
    prompt: "أنجز عرضا تقديميا من 6 شرائح حول رقمنة الخدمات الإدارية في المغرب.",
    icon: Presentation,
  },
  {
    title: "Fichiers Excel",
    description: "Joindre un fichier : tri, tableau croisé et graphique",
    prompt:
      "Dans le fichier Excel joint, décris les colonnes, fais un tableau croisé avec les totaux, puis un graphique en barres des 10 plus grandes valeurs.",
    icon: BarChart3,
  },
  {
    title: "حلل ملف Excel",
    description: "أرفق ملفا: تقسيم حسب عمود، إحصائيات، مبيان وتقرير Word",
    prompt:
      "حلل الملف المرفق: اعرض الأعمدة، احسب عدد الصفوف لكل فئة، ارسم مبيانا، ثم اكتب تقرير Word مختصرا بالنتائج.",
    icon: FileSpreadsheet,
  },
];

interface Health {
  ollama: boolean;
  ollamaInstalled: boolean;
  model: string;
  modelInstalled: boolean;
  ollamaHost?: string;
  ollamaDownload?: string;
  setupRunning?: boolean;
  /** Number of models installed in Ollama. */
  models?: number;
}

interface SetupState {
  running: boolean;
  status: string;
  completed: number;
  total: number;
  log: string[];
  error?: string;
}

interface EmptyStateProps {
  /** The model chosen in the menu: ORDO is ready when it is installed. */
  model?: string;
  onSelectStarter: (prompt: string) => void;
}

function formatGb(bytes: number) {
  return `${(bytes / 1e9).toFixed(1)} GB`;
}

/** Shows whether Ollama and the model are ready, and installs the model with one click. */
function SetupPanel({ health, onRefresh }: { health: Health; onRefresh: () => void }) {
  const [setup, setSetup] = useState<SetupState>({ running: false, status: "", completed: 0, total: 0, log: [] });

  const runSetup = async () => {
    setSetup({ running: true, status: "Démarrage…", completed: 0, total: 0, log: [] });
    try {
      const res = await fetch("/api/setup", { method: "POST" });
      if (!res.body) throw new Error("No response from the ORDO server.");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";
        for (const part of parts) {
          const line = part.split("\n").find((l) => l.startsWith("data:"));
          if (!line) continue;
          const ev = JSON.parse(line.slice(5));
          if (ev.type === "log") setSetup((st) => ({ ...st, status: ev.text, log: [...st.log.slice(-6), ev.text] }));
          else if (ev.type === "progress")
            setSetup((st) => ({ ...st, status: ev.status || st.status, completed: ev.completed || 0, total: ev.total || 0 }));
          else if (ev.type === "error") setSetup((st) => ({ ...st, running: false, error: ev.error }));
          else if (ev.type === "done") setSetup((st) => ({ ...st, running: false, status: "ORDO est prêt / ORDO جاهز" }));
        }
      }
    } catch (err) {
      setSetup((st) => ({ ...st, running: false, error: err instanceof Error ? err.message : String(err) }));
    } finally {
      setSetup((st) => ({ ...st, running: false }));
      onRefresh();
    }
  };

  const pct = setup.total > 0 ? Math.min(100, Math.round((100 * setup.completed) / setup.total)) : 0;
  const busy = setup.running || health.setupRunning;
  const noOllama = !health.ollama && !health.ollamaInstalled;

  return (
    <div className="mb-4 rounded-xl border border-accent/40 bg-accent-soft/20 p-3.5 text-[12.5px] leading-relaxed text-foreground">
      <div className="flex gap-2.5">
        <Download className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
        <div className="min-w-0 flex-1">
          {noOllama ? (
            <>
              <p className="font-semibold">Installer Ollama · تثبيت Ollama</p>
              <p className="text-muted-foreground">
                ORDO runs its AI model with Ollama (free). Install it, then come back here and click “Check again”.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold">Installer le modèle · تثبيت النموذج</p>
              <p className="text-muted-foreground">
                One-time download of “{health.model}” (about 24 GB).
                {!health.ollama && " Ollama will be started automatically."}
              </p>
              {Boolean(health.models) && (
                <p className="text-muted-foreground">
                  Meanwhile you can use another installed model: pick it in the model menu under the message box.
                </p>
              )}
            </>
          )}

          {(busy || setup.log.length > 0) && (
            <div className="mt-2.5 space-y-1.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                <div
                  className={cn("h-full rounded-full bg-accent transition-[width] duration-300", busy && !setup.total && "w-1/3 animate-pulse")}
                  style={setup.total ? { width: `${pct}%` } : undefined}
                />
              </div>
              <p className="truncate font-mono text-[11px] text-subtle-foreground">
                {setup.status}
                {setup.total > 0 && ` · ${pct}% (${formatGb(setup.completed)} / ${formatGb(setup.total)})`}
              </p>
            </div>
          )}
          {setup.error && <p className="mt-2 text-[12px] text-danger">{setup.error}</p>}

          <div className="mt-2.5 flex flex-wrap gap-2">
            {noOllama ? (
              <a
                href={health.ollamaDownload || "https://ollama.com/download"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-[12px] font-medium text-background hover:opacity-90"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Download Ollama
              </a>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => void runSetup()}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-[12px] font-medium text-background hover:opacity-90 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                {busy ? "Installation…" : "Install the model"}
              </button>
            )}
            {!noOllama && (
              <button
                type="button"
                onClick={() => openGguf()}
                className="inline-flex h-8 items-center rounded-lg border border-border bg-surface px-3 text-[12px] font-medium text-muted-foreground hover:text-foreground cursor-pointer"
              >
                Use a GGUF file
              </button>
            )}
            <button
              type="button"
              onClick={onRefresh}
              disabled={busy}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-[12px] font-medium text-muted-foreground hover:text-foreground cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Check again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ model = "", onSelectStarter }: EmptyStateProps) {
  const [health, setHealth] = useState<Health | null>(null);

  const refresh = useCallback(() => {
    fetch(`/api/health?model=${encodeURIComponent(model)}`)
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setHealth(null));
  }, [model]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // While ORDO is not ready, check again every few seconds (e.g. after installing Ollama).
  const ready = Boolean(health?.ollama && health.modelInstalled);
  useEffect(() => {
    if (!health || ready) return;
    const t = window.setInterval(refresh, 5000);
    return () => window.clearInterval(t);
  }, [health, ready, refresh]);

  return (
    <div className="flex flex-col py-6">
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="mb-5"
      >
        <h1 className="font-display text-lg font-semibold tracking-tight text-foreground">
          ORDO
        </h1>
        <p dir="auto" className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
          مساعد ذكي ووكيل للعمل الإداري: تحليل ملفات Excel وWord وPDF، وإنشاء الجداول والمبيانات والتقارير والمراسلات والعروض، وتتبع الأخبار والبحث في الأنترنت.
        </p>
        <p className="mt-1 text-[12px] leading-relaxed text-subtle-foreground">
          Runs 100% locally with Ollama. Attach Excel, CSV, Word or PDF files with the + button.
        </p>
      </motion.div>

      {health && !ready && <SetupPanel health={health} onRefresh={refresh} />}

      {window.ordoDesktop && (
        <button
          type="button"
          onClick={() => window.ordoDesktop?.openWorkFolder()}
          className="mb-3 inline-flex items-center gap-1.5 self-start text-[12px] font-medium text-accent-text hover:underline cursor-pointer"
        >
          <FolderOpen className="h-3.5 w-3.5" />
          Ouvrir le dossier ORDO (fichiers) · فتح مجلد الملفات
        </button>
      )}

      <div className="space-y-2">
        {STARTERS.map((starter, idx) => {
          const Icon = starter.icon;
          return (
            <motion.button
              key={starter.title}
              type="button"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.2,
                delay: idx * 0.035,
                ease: [0.16, 1, 0.3, 1],
              }}
              onClick={() => onSelectStarter(starter.prompt)}
              className="group flex w-full items-center gap-3 rounded-xl border border-border bg-surface p-3 text-left transition-colors hover:border-border-strong hover:bg-surface-hover/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-muted-foreground group-hover:text-foreground">
                <Icon className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <p dir="auto" className="truncate text-start font-display text-[13px] font-semibold text-foreground">
                  {starter.title}
                </p>
                <p dir="auto" className="truncate text-start text-[11.5px] text-subtle-foreground">
                  {starter.description}
                </p>
              </div>

              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-subtle-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
