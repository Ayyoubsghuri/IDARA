import { useCallback, useEffect, useState } from "react";
import { openGguf } from "./GgufDialog";
import { LocalTip, MODELS_CHANGED, openModels } from "./ModelsDialog";
import {
  ArrowUpRight,
  Cpu,
  ExternalLink,
  FolderOpen,
  KeyRound,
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
  ollamaDownload?: string;
  /** The model that will answer; empty when there is none. */
  model: string;
  label: string;
  provider: string | null;
  ready: boolean;
}

interface EmptyStateProps {
  /** The model chosen in the menu: ORDO is ready when it can answer. */
  model?: string;
  onSelectStarter: (prompt: string) => void;
}

/** Shown while no model can answer: the ways to have one. ORDO downloads none by itself. */
function ChooseModel({ health, chosen, onRefresh }: { health: Health; chosen: string; onRefresh: () => void }) {
  const button = "inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-[12px] font-medium text-muted-foreground hover:text-foreground cursor-pointer";
  return (
    <div className="mb-4 rounded-xl border border-accent/40 bg-accent-soft/20 p-3.5 text-[12.5px] leading-relaxed text-foreground">
      <div className="flex gap-2.5">
        <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Choisir un modèle · اختيار النموذج</p>
          <p className="text-muted-foreground">
            {chosen && `“${chosen.replace(/^(claude|openai|xai):/, "")}” cannot answer now. `}
            Use Claude, ChatGPT or Grok with your API key, or a free model on this computer
            {health.ollama ? " (Ollama is ready, any of its models works)." : health.ollamaInstalled ? ": start the Ollama app." : " with Ollama."}
          </p>
          <div className="my-2.5 flex flex-wrap gap-2">
            <button type="button" onClick={openModels} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-foreground px-3 text-[12px] font-medium text-background hover:opacity-90 cursor-pointer">
              <KeyRound className="h-3.5 w-3.5" />
              Add an API key
            </button>
            {!health.ollama && !health.ollamaInstalled ? (
              <a href={health.ollamaDownload || "https://ollama.com/download"} target="_blank" rel="noopener noreferrer" className={button}>
                <ExternalLink className="h-3.5 w-3.5" />
                Download Ollama
              </a>
            ) : (
              <button type="button" onClick={() => openGguf()} className={button}>Use a GGUF file</button>
            )}
            <button type="button" onClick={onRefresh} className={button}>
              <RefreshCw className="h-3.5 w-3.5" />
              Check again
            </button>
          </div>
          <LocalTip />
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
    window.addEventListener(MODELS_CHANGED, refresh);
    return () => window.removeEventListener(MODELS_CHANGED, refresh);
  }, [refresh]);

  // While ORDO is not ready, check again every few seconds (e.g. after installing Ollama).
  const ready = Boolean(health?.ready);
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
          {ready && (health?.provider ? `With ${health.label}: messages and file contents are sent to its provider. ` : "Runs 100% on this computer. ")}
          Attach Excel, CSV, Word or PDF files with the + button.
        </p>
      </motion.div>

      {health && !ready && <ChooseModel health={health} chosen={model} onRefresh={refresh} />}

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
