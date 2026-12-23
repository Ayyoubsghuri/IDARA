/**
 * Local Ollama models the user can switch to (MODEL from config is the default).
 * Capabilities come from /api/show, so the agent can adapt: no tools → plain chat,
 * thinking levels only for gpt-oss models, true/false for other thinking models.
 */
import { MODEL, OLLAMA_HOST } from "./config.ts";

export interface ModelInfo {
  name: string;
  label: string;
  size: number;
  family: string;
  parameterSize: string;
  quantization: string;
  /** null when Ollama did not say (older versions). */
  tools: boolean | null;
  thinking: boolean | null;
  vision: boolean | null;
  isDefault: boolean;
}

interface ShowInfo {
  capabilities?: string[];
  details?: { family?: string; parameter_size?: string; quantization_level?: string };
}

const showCache = new Map<string, ShowInfo>();

async function show(name: string, digest: string): Promise<ShowInfo> {
  const key = `${name}@${digest}`;
  const hit = showCache.get(key);
  if (hit) return hit;
  try {
    const r = await fetch(`${OLLAMA_HOST}/api/show`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: name }),
      signal: AbortSignal.timeout(5000),
    });
    const info = r.ok ? ((await r.json()) as ShowInfo) : {};
    showCache.set(key, info);
    return info;
  } catch {
    return {};
  }
}

const bare = (n: string) => n.replace(/:latest$/, "");
/** The name to show: without the address of the site it came from. */
const shown = (n: string) => bare(n).replace(/^(huggingface\.co|hf\.co)\/[^/]+\//, "").replace(/^.*:(.+)\.gguf$/i, "$1").replace(/:gguf$/i, "");
export const isDefaultModel = (n: string) => bare(n) === bare(MODEL);

export async function listModels(): Promise<ModelInfo[]> {
  const r = await fetch(`${OLLAMA_HOST}/api/tags`, { signal: AbortSignal.timeout(4000) });
  const tags = (await r.json()) as { models?: Array<{ name: string; size?: number; digest?: string; details?: ShowInfo["details"] }> };
  const list = await Promise.all(
    (tags.models ?? []).map(async (m) => {
      const s = await show(m.name, m.digest ?? "");
      const caps = Array.isArray(s.capabilities) ? s.capabilities : null;
      const d = { ...(m.details ?? {}), ...(s.details ?? {}) };
      return {
        caps,
        info: {
          name: m.name,
          label: shown(m.name),
          size: m.size ?? 0,
          family: String(d.family ?? ""),
          parameterSize: String(d.parameter_size ?? ""),
          quantization: String(d.quantization_level ?? ""),
          tools: caps ? caps.includes("tools") : null,
          thinking: caps ? caps.includes("thinking") : null,
          vision: caps ? caps.includes("vision") : null,
          isDefault: isDefaultModel(m.name),
        } satisfies ModelInfo,
      };
    })
  );
  return list
    .filter((x) => !x.caps || x.caps.includes("completion")) // embedding-only models cannot chat
    .map((x) => x.info)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || a.name.localeCompare(b.name));
}

const fallback = (name: string): ModelInfo => ({
  name,
  label: shown(name),
  size: 0,
  family: "",
  parameterSize: "",
  quantization: "",
  tools: null,
  thinking: null,
  vision: null,
  isDefault: isDefaultModel(name),
});

/** The model to use: the one the user picked if it is installed, else the default. */
/** The model of the conversation, for the tools that show a picture to it. */
export const inUse: { name?: string } = {};

export async function resolveModel(requested?: string): Promise<ModelInfo> {
  let models: ModelInfo[] = [];
  try {
    models = await listModels();
  } catch {
    return fallback(MODEL);
  }
  const want = String(requested ?? "").trim();
  const pick = (n: string) => models.find((m) => m.name === n || bare(m.name) === bare(n));
  return (want && pick(want)) || pick(MODEL) || fallback(want || MODEL);
}

export const isGptOss = (m: ModelInfo) => /gpt-?oss/i.test(m.family + " " + m.name);

/** The "think" option for this model: levels for gpt-oss, true for other thinking models. */
export function thinkFor(m: ModelInfo, level: string): string | boolean | undefined {
  if (m.thinking === false) return undefined;
  if (isGptOss(m)) return level;
  if (m.thinking === true) return level !== "low";
  return level; // unknown: try it, the agent retries without it if the model refuses
}
