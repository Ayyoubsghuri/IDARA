import { useCallback, useEffect, useState } from "react";
import { openGguf } from "./GgufDialog";
import { LocalTip, MODELS_CHANGED, openModels } from "./ModelsDialog";
import {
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
import { Words } from "@/src/components/brand/Words";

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
  /** The model chosen in the menu: IDARA is ready when it can answer. */
  model?: string;
  onSelectStarter: (prompt: string) => void;
}

/** Shown while no model can answer: the ways to have one. IDARA downloads none by itself. */
function ChooseModel({ health, chosen, onRefresh }: { health: Health; chosen: string; onRefresh: () => void }) {
  const button = "inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-[12px] font-medium text-muted-foreground hover:text-foreground cursor-pointer";
  return (
    <div className="glass-card rounded-[18px] p-3.5 text-[12.5px] leading-relaxed text-foreground">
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

/** The question of the first page, in the language of the computer. */
function greeting() {
  const l = navigator.language.slice(0, 2);
  return l === "ar" ? "ماذا ننجز اليوم؟" : l === "fr" ? "Que faisons-nous aujourd’hui\u00a0?" : "What are we making today?";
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

  // While IDARA is not ready, check again every few seconds (e.g. after installing Ollama).
  const ready = Boolean(health?.ready);
  useEffect(() => {
    if (!health || ready) return;
    const t = window.setInterval(refresh, 5000);
    return () => window.clearInterval(t);
  }, [health, ready, refresh]);

  return (
    <div className="flex flex-col pb-1 pt-6">
      <h1 lang={navigator.language} className="on-sky max-w-[15ch] font-display text-[clamp(2rem,3.1vw,2.7rem)] font-medium leading-[1.06] tracking-[-0.035em] text-foreground" dir="auto">
        <Words text={greeting()} step={0.09} />
      </h1>
      <p className="word-in on-sky mt-3 text-[12.5px] leading-relaxed text-muted-foreground" style={{ animationDelay: "0.5s" }}>
        {ready && (health?.provider ? `With ${health.label}: messages and file contents are sent to its provider. ` : "Runs 100% on this computer. ")}
        Attach Excel, CSV, Word or PDF files with the + button.
      </p>

      {health && !ready && <div className="mt-4"><ChooseModel health={health} chosen={model} onRefresh={refresh} /></div>}

      <div className="card-row -mx-4 mt-5 flex gap-2.5 overflow-x-auto px-4 pb-2 pt-1">
        {STARTERS.map((starter, idx) => {
          const Icon = starter.icon;
          return (
            <motion.button
              key={starter.title}
              type="button"
              initial={{ opacity: 0, y: 14, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.6, delay: 0.35 + idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onSelectStarter(starter.prompt)}
              title={starter.description}
              className="glass-card group flex h-[134px] w-[158px] shrink-0 flex-col justify-between rounded-[18px] p-3.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
            >
              <Icon className="h-[18px] w-[18px] text-accent" />
              <span dir="auto" className="block w-full">
                <span className="block text-start font-display text-[13.5px] font-semibold leading-snug text-foreground">{starter.title}</span>
                <span className="mt-1 line-clamp-2 block text-start text-[11.5px] leading-snug text-muted-foreground">{starter.description}</span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {window.ordoDesktop && (
        <button
          type="button"
          onClick={() => window.ordoDesktop?.openWorkFolder()}
          className="glass mt-2 inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1.5 text-[12px] font-medium text-accent-text hover:underline cursor-pointer"
        >
          <FolderOpen className="h-3.5 w-3.5" />
          Ouvrir le dossier IDARA (fichiers) · فتح مجلد الملفات
        </button>
      )}
    </div>
  );
}
