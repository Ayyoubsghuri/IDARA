/**
 * Speech to text for voice notes and audio / video files, fully local after the first download.
 *
 * The page decodes the audio itself (Web Audio) and sends 16 kHz mono 16-bit PCM, so no ffmpeg is
 * needed. The desktop app uses a model made for Moroccan Darija (darija.ts); without it, Whisper runs here
 * with ONNX Runtime.
 * The model is downloaded once into the work folder; transcripts are cached by audio hash, because
 * every chat request sends the whole conversation again.
 */
import { heard } from "./fileAsk.ts";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { STATE } from "./config.ts";
import { transcribeDarija } from "./darija.ts";

/** Multilingual Whisper; "small" is the smallest size that understands Arabic and Darija well enough. */
const MODEL_ID = process.env.ORDO_WHISPER_MODEL || "Xenova/whisper-small";
const CACHE = path.join(STATE, "transcripts");
const MODELS = path.join(STATE, "models");
/** Longest audio transcribed (seconds): longer files are cut, to keep the wait reasonable. */
const MAX_SECONDS = 15 * 60;

type Asr = (audio: Float32Array, opts: Record<string, unknown>) => Promise<{ text?: string } | Array<{ text?: string }>>;
let asrPromise: Promise<Asr> | null = null;

async function loadAsr(onStatus: (s: string) => void): Promise<Asr> {
  if (!asrPromise) {
    asrPromise = (async () => {
      const t = await import("@huggingface/transformers");
      t.env.cacheDir = MODELS;
      t.env.allowLocalModels = true;
      t.env.localModelPath = MODELS;
      let lastPct = -10;
      const asr = await t.pipeline("automatic-speech-recognition", MODEL_ID, {
        dtype: "q8",
        device: "cpu",
        progress_callback: (p: any) => {
          if (p?.status === "progress" && typeof p.progress === "number" && /encoder|decoder/.test(String(p.file))) {
            const pct = Math.floor(p.progress);
            if (pct >= lastPct + 10) {
              lastPct = pct;
              onStatus(`downloading the speech model (first time only): ${String(p.file).split("/").pop()} ${pct}%`);
            }
          }
        },
      });
      return asr as unknown as Asr;
    })();
    asrPromise.catch(() => (asrPromise = null)); // try again next time (e.g. no internet the first time)
  }
  return asrPromise;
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

export interface Transcript {
  text: string;
  seconds: number;
  cached: boolean;
}

/** Transcribe 16 kHz mono PCM (base64 of 16-bit samples). Throws with a readable message on failure. */
export async function transcribePcm(pcm16k: string, onStatus: (s: string) => void = () => {}): Promise<Transcript> {
  const hash = crypto.createHash("sha1").update("v3").update(pcm16k).digest("hex");
  const cacheFile = path.join(CACHE, `${hash}.json`);
  if (fs.existsSync(cacheFile)) {
    try {
      const old = JSON.parse(fs.readFileSync(cacheFile, "utf-8")) as Transcript;
      return { ...old, text: heard(old.text), cached: true };
    } catch {
      /* re-transcribe */
    }
  }
  const audio = pcmToFloat(pcm16k);
  const seconds = Math.round(audio.length / 16000);
  if (seconds < 1) throw new Error("the audio is empty or too short");
  // Silence check: nothing to transcribe if the recording is (almost) silent.
  let peak = 0;
  for (let i = 0; i < audio.length; i++) peak = Math.max(peak, Math.abs(audio[i]));
  if (peak < 0.003) throw new Error("the recording is silent: the microphone is muted, or it is not the right one");
  // A quiet microphone is made louder before the transcription.
  if (peak < 0.5) for (let i = 0, k = Math.min(30, 0.8 / peak); i < audio.length; i++) audio[i] = Math.max(-1, Math.min(1, audio[i] * k));

  const keep = (said: string): Transcript => {
    const text = heard(said);
    if (!text) throw new Error("no speech was recognised in the audio");
    const out: Transcript = { text, seconds, cached: false };
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(cacheFile, JSON.stringify(out));
    return out;
  };
  const darija = process.env.ORDO_WHISPER_MODEL ? null : await transcribeDarija(audio, onStatus);
  if (darija !== null) return keep(darija);

  // Without the speech engine of the desktop app: Whisper, which does not know Darija.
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
  const language = await detectLanguage(asr, audio);
  onStatus(`transcribing ${seconds} s of audio (${language})…`);
  const result = await asr(audio, {
    task: "transcribe",
    language,
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: false,
  });
  const text = (Array.isArray(result) ? result.map((r) => r.text ?? "").join(" ") : result.text ?? "").replace(/\s+/g, " ").trim();
  return keep(text);
}
