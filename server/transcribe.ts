/**
 * Speech to text for voice notes and audio / video files, fully local after the first download.
 *
 * Two models, each for what it does best. Arabic, French, English and Spanish: Whisper large-v3-turbo (OpenAI, MIT),
 * run here with ONNX Runtime. Moroccan Darija mixed with French: darija.ts, in the desktop app. A voice note goes to the
 * second one (people speak Darija to ORDO); a file goes to Whisper, and to the other when Darija is heard in it.
 * The models are downloaded once into the work folder; transcripts are cached by audio hash, because
 * every chat request sends the whole conversation again.
 */
import { heard } from "./fileAsk.ts";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { STATE } from "./config.ts";
import { llamaServer, pieces, transcribeDarija } from "./darija.ts";
import { fetchFiles } from "./downloads.ts";

const TURBO = "onnx-community/whisper-large-v3-turbo";
const TURBO_URL = `https://huggingface.co/${TURBO}/resolve/360ebcde2559d60bb474678be3c1de9ef347d01a`;
const TURBO_FILES = [
  { name: "config.json", size: 1332, sha256: "35cd83669f75bc2867f3b3a4461850392d5e308cd6ea951c3700539883c28df1" },
  { name: "generation_config.json", size: 3897, sha256: "16f95291d2f47c944d3c2b19390bba7965666555c1ea2a0bdc850d1fab45612f" },
  { name: "preprocessor_config.json", size: 340, sha256: "7ccc62c6f2765af1f3b46c00c9b5894426835a05021c8b9c01eecb6dfb542711" },
  { name: "tokenizer.json", size: 2480617, sha256: "6d8cbd7cd0d8d5815e478dac67b85a26bbe77c1f5e0c6d76d1ce2abc0e5f21ca" },
  { name: "tokenizer_config.json", size: 282843, sha256: "844b642c73a91359722f47b35705f7174686df33d252695d8572cf9ac03a6389" },
  { name: "onnx/encoder_model_q4.onnx", size: 424942775, sha256: "7e64b20dd7b556cb7a2c1c65d9fbf31af985323c006f993d2a9dd10083547d78" },
  { name: "onnx/decoder_model_merged_q4.onnx", size: 334147222, sha256: "8b933ac24074a24a1635084d06a4ed37e387ef22d980f184a5fc27418e9ceeb8" },
];
/** Another Whisper of Hugging Face, by its name. */
const OTHER = process.env.ORDO_WHISPER_MODEL;
const CACHE = path.join(STATE, "transcripts");
const MODELS = path.join(STATE, "models");
const RATE = 16000;
/** The longest voice note. A file is heard to its end, up to six hours. */
const MAX_SECONDS = 15 * 60, MAX_FILE = 6 * 3600;

type Heard = { text?: string; chunks?: Array<{ timestamp: [number, number | null]; text: string }> };
type Asr = ((audio: Float32Array, opts: Record<string, unknown>) => Promise<Heard | Heard[]>) & { dispose?: () => Promise<unknown> };
let asrPromise: Promise<Asr> | null = null;

async function loadAsr(onStatus: (s: string) => void): Promise<Asr> {
  if (!asrPromise) {
    asrPromise = (async () => {
      if (!OTHER) {
        let shown = -5;
        await fetchFiles(TURBO_FILES.map((f) => ({ ...f, url: `${TURBO_URL}/${f.name}` })), path.join(MODELS, TURBO), "the speech model", (pct) => {
          if (pct < shown + 5) return;
          shown = pct;
          onStatus(`downloading the speech model (0.8 GB, first time only): ${pct}%`);
        }, () => onStatus("checking the speech model…"));
      }
      onStatus("starting the speech model…");
      const t = await import("@huggingface/transformers");
      t.env.cacheDir = MODELS;
      t.env.allowLocalModels = true;
      t.env.localModelPath = MODELS;
      const asr = await t.pipeline("automatic-speech-recognition", OTHER || TURBO, { dtype: OTHER ? "q8" : { encoder_model: "q4", decoder_model_merged: "q4" }, device: "cpu", local_files_only: !OTHER } as any);
      return asr as unknown as Asr;
    })();
    asrPromise.catch(() => (asrPromise = null)); // try again next time (e.g. no internet the first time)
  }
  return asrPromise;
}
let idle: NodeJS.Timeout | undefined;
let busy = 0;
/** Its memory (about 2 GB) is given back when nothing is heard for five minutes. */
function rest() {
  if (--busy) return;
  idle = setTimeout(() => {
    const old = asrPromise;
    asrPromise = null;
    void old?.then((x) => x.dispose?.()).catch(() => {});
  }, 5 * 60_000);
  idle.unref();
}

/** Languages spoken here (Darija and Tamazight speakers' Arabic are heard as Arabic). */
const LANGUAGES = { ar: "arabic", fr: "french", en: "english", es: "spanish" } as const;

/**
 * The library takes everything for English unless told: ask Whisper itself, by its first step, which language it hears.
 */
async function detectLanguage(asr: any, audio: Float32Array): Promise<string> {
  try {
    const { Tensor } = await import("@huggingface/transformers");
    // From the first word on: a recording often starts with a silence.
    let start = 0;
    while (start < audio.length && Math.abs(audio[start]) < 0.1) start++;
    const from = Math.max(0, Math.min(start - 3200, audio.length - 16000));
    const inputs = await asr.processor(audio.subarray(from, from + 30 * 16000));
    const sot = BigInt(asr.model.generation_config?.decoder_start_token_id ?? asr.model.config.decoder_start_token_id);
    const { logits } = await asr.model({ ...inputs, decoder_input_ids: new Tensor("int64", BigInt64Array.from([sot]), [1, 1]) });
    const ids = asr.model.generation_config.lang_to_id as Record<string, number>;
    let best = "ar";
    for (const l of Object.keys(LANGUAGES)) if (logits.data[ids[`<|${l}|>`]] > logits.data[ids[`<|${best}|>`]]) best = l;
    return LANGUAGES[best as keyof typeof LANGUAGES];
  } catch {
    return "arabic";
  }
}

/** 16-bit little-endian PCM (base64) → float samples in [-1, 1]. */
function pcmToFloat(b64: string): Float32Array {
  const buf = Buffer.from(b64, "base64");
  const n = Math.min(Math.floor(buf.length / 2), MAX_SECONDS * 16000);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = buf.readInt16LE(i * 2) / 32768;
  return out;
}

/** One stretch of speech, in seconds from the start. */
export interface Said { from: number; to: number; text: string }
export interface Transcript {
  text: string;
  seconds: number;
  cached: boolean;
  said: Said[];
  language: string;
}

/** Words of Darija that standard Arabic does not have. */
const DARIJA = /(?<!\p{L})(ديال\p{L}*|دیال\p{L}*|واش|بزاف|دابا|داك|هاد|هادي|هادشي|علاش|كيفاش|فين|شنو|غادي|غاد|ماشي|راه|راني|حيت|باش|بغيت|بغينا|كاين|كاينة|ماكاينش|خاصنا|خاصك|خاص[ةه]?ا?|دير|نديرو|كن?دير\p{L}*|مزيان|شوية|ليا|معايا|هاكا|هاكدا|ما\p{L}{2,}ش)(?!\p{L})/gu;
export const isDarija = (text: string) => {
  const n = (text.match(DARIJA) ?? []).length, words = text.split(/\s+/).length;
  return n >= 1 && n / words > 0.04;
};
/** Said again and again over noise or music: Whisper invents it. */
const once = (t: string) => t.replace(/(\S+(?:\s+\S+){0,7}?)(?:\s+\1){3,}/gu, "$1").replace(/\s+/g, " ").trim();

async function whisper(audio: Float32Array, asked: string | undefined, onStatus: (s: string) => void, darijaToo: boolean): Promise<{ said: Said[]; language: string } | "darija"> {
  clearTimeout(idle);
  busy++;
  try {
    let asr: Asr;
    try {
      asr = await loadAsr(onStatus);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      throw new Error(
        /fetch|network|ENOTFOUND|ECONN|getaddrinfo|Could not locate/i.test(msg)
          ? "the speech model could not be downloaded (an internet connection is needed the first time only)"
          : `the speech model could not be loaded: ${msg.slice(0, 200)}`
      );
    }
    const parts = pieces(audio);
    const language = asked ?? (parts.length ? await detectLanguage(asr, parts[0]) : "arabic");
    const said: Said[] = [];
    for (const [i, p] of parts.entries()) {
      const start = (p.byteOffset - audio.byteOffset) / 4 / RATE;
      onStatus(`listening (${language})${parts.length > 1 ? `: ${Math.round((100 * i) / parts.length)}%` : "…"}`);
      const r = await asr(p, { task: "transcribe", language, return_timestamps: true });
      for (const x of (Array.isArray(r) ? r : [r]).flatMap((y) => (y.chunks?.length ? y.chunks : [{ timestamp: [0, null] as [number, null], text: y.text ?? "" }]))) {
        const text = once(x.text);
        if (/[\p{L}\p{N}]/u.test(text)) said.push({ from: start + (x.timestamp[0] ?? 0), to: start + Math.min(p.length / RATE, x.timestamp[1] ?? p.length / RATE), text });
      }
      // The first minute tells: Darija is heard better by the other model.
      if (darijaToo && language === "arabic" && i < 3 && isDarija(said.map((x) => x.text).join(" "))) return "darija";
    }
    return { said, language };
  } finally {
    rest();
  }
}

/** Where each sentence of a piece is: the model of Darija does not say it, the length of the text does (about). */
function spread(from: number, to: number, text: string): Said[] {
  const lines = text.split(/(?<=[.!?؟…])\s+/).flatMap((l) => l.match(/\S+(?:\s+\S+){0,13}/g) ?? []);
  const all = lines.reduce((n, l) => n + l.length, 0) || 1;
  let at = from;
  return lines.map((l) => ({ from: at, to: (at += ((to - from) * l.length) / all), text: l }));
}

/** What is said in this sound (16 kHz mono, -1 to 1). note: a voice note, for the model of Darija first. */
export async function transcribeSamples(audio: Float32Array, o: { language?: unknown; note?: boolean; onStatus?: (s: string) => void } = {}): Promise<Transcript> {
  const onStatus = o.onStatus ?? (() => {});
  const seconds = Math.round(audio.length / RATE);
  if (audio.length < RATE / 2) throw new Error("the audio is empty or too short");
  if (seconds > MAX_FILE) throw new Error("the recording is longer than six hours: split it first (edit_audio, split)");
  const said = String(o.language ?? "").toLowerCase();
  const asked = said === "darija" ? "darija" : (Object.entries(LANGUAGES).find(([k, v]) => said === k || said === v)?.[1] as string | undefined);
  const hash = crypto.createHash("sha1").update(`v4 ${asked ?? ""} ${Boolean(o.note)} ${OTHER ?? ""}`).update(new Uint8Array(audio.buffer, audio.byteOffset, audio.byteLength)).digest("hex");
  const cacheFile = path.join(CACHE, `${hash}.json`);
  try {
    return { ...(JSON.parse(fs.readFileSync(cacheFile, "utf-8")) as Transcript), cached: true };
  } catch {
    /* not heard before */
  }
  // Silence check: nothing to transcribe if the recording is (almost) silent.
  let peak = 0;
  for (let i = 0; i < audio.length; i++) peak = Math.max(peak, Math.abs(audio[i]));
  if (peak < 0.003) throw new Error("the recording is silent: the microphone is muted, or it is not the right one");
  // A quiet microphone is made louder before the transcription.
  if (peak < 0.5) audio = audio.map((v) => Math.max(-1, Math.min(1, v * Math.min(30, 0.8 / peak))));

  const engine = Boolean(llamaServer()) && !OTHER;
  let got: { said: Said[]; language: string } | "darija" = "darija";
  if (!engine || !(asked === "darija" || (o.note && !asked))) got = await whisper(audio, asked === "darija" ? "arabic" : asked, onStatus, engine && !asked);
  if (got === "darija") got = { said: ((await transcribeDarija(audio, onStatus)) ?? []).flatMap((x) => spread(x.from, x.to, x.text)), language: "darija" };
  const text = heard(got.said.map((x) => x.text).join(" ").replace(/\s+/g, " ").trim());
  if (!text) throw new Error("no speech was recognised in the audio");
  const out: Transcript = { text, seconds, cached: false, ...got };
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(cacheFile, JSON.stringify(out));
  return out;
}

/** Transcribe 16 kHz mono PCM (base64 of 16-bit samples). Throws with a readable message on failure. */
export const transcribePcm = (pcm16k: string, onStatus: (s: string) => void = () => {}, note = true): Promise<Transcript> => transcribeSamples(pcmToFloat(pcm16k), { note, onStatus });
