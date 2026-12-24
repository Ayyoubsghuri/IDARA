/**
 * Speech to text for Moroccan Darija mixed with French and English (also Arabic, French, English): fihrIA-ASR 1.7B
 * (fihriaLab, Apache 2.0), run on the processor by llama.cpp's llama-server, which is shipped with the desktop app
 * (bin/llama). The model (1.6 GB) is downloaded once into the work folder; nothing leaves the computer.
 */
import { spawn, type ChildProcess } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { ROOT, STATE } from "./config.ts";
import { fetchFiles } from "./downloads.ts";

const REPO = "https://huggingface.co/fihriaLab/fihrIA-ASR-1.7B-GGUF/resolve/954aa95cfc17651e02970357950528c01bfc7fb6";
const FILES = [
  { name: "fihria-asr-1.7b-Q4_K_M.gguf", size: 999944608, sha256: "f7cd488acee8dc3379bf51dedae0e698a7388b44d94e3b327ed22fd839b3850e" },
  { name: "mmproj-fihria-asr-1.7b-BF16.gguf", size: 641773952, sha256: "63be5803069b43c290e03b78833e81c2343c75cde5969c6370b826a3341fd65a" },
];
const TOTAL = FILES.reduce((s, f) => s + f.size, 0);
const DIR = process.env.ORDO_SPEECH_DIR || path.join(STATE, "models", "fihria-asr-1.7b");
const RATE = 16000;
const IDLE_MS = 5 * 60_000; // the memory (about 2.5 GB) is given back when nobody speaks

export function llamaServer(): string | null {
  const exe = process.platform === "win32" ? "llama-server.exe" : "llama-server";
  return [process.env.ORDO_LLAMA_SERVER, path.join(ROOT, "bin", "llama", exe)].find((p) => p && fs.existsSync(p)) ?? null;
}

// ---------------------------------------------------------------- model files
async function fetchModel(onStatus: (s: string) => void) {
  let shown = -1;
  await fetchFiles(FILES.map((f) => ({ ...f, url: `${REPO}/${f.name}` })), DIR, "the Darija speech model", (pct) => {
    if (pct < shown + 5 && shown >= 0) return;
    shown = pct;
    onStatus(`downloading the Darija speech model (${(TOTAL / 1e9).toFixed(1)} GB, first time only): ${pct}%`);
  }, () => onStatus("checking the speech model…"));
}

let ready: Promise<void> | null = null;
/** One download at a time, whoever asks. */
function ensureModel(onStatus: (s: string) => void) {
  ready ??= fetchModel(onStatus).finally(() => (ready = null));
  return ready;
}

// ---------------------------------------------------------------- engine
interface Engine { proc: ChildProcess; url: string; key: string }
let engine: Promise<Engine> | null = null;
let idle: NodeJS.Timeout | undefined;
let busy = 0;

function stop() {
  const e = engine;
  engine = null;
  void e?.then((x) => x.proc.kill()).catch(() => {});
}
const freePort = () =>
  new Promise<number>((ok, no) => {
    const s = net.createServer().once("error", no);
    s.listen(0, "127.0.0.1", () => {
      const { port } = s.address() as net.AddressInfo;
      s.close(() => ok(port));
    });
  });

async function launch(bin: string): Promise<Engine> {
  const port = await freePort();
  const key = crypto.randomBytes(16).toString("hex");
  const threads = Math.max(2, Math.min(8, Math.floor(os.cpus().length / (os.cpus().length > 4 ? 2 : 1))));
  const proc = spawn(bin, [
    "-m", path.join(DIR, FILES[0].name), "--mmproj", path.join(DIR, FILES[1].name),
    // On the processor: the graphics memory is for the chat model.
    "--jinja", "-c", "4096", "-np", "1", "-ngl", "0", "--no-mmproj-offload", "-t", String(threads), "--host", "127.0.0.1", "--port", String(port),
  ], { cwd: path.dirname(bin), windowsHide: true, stdio: ["ignore", "ignore", "pipe"], env: { ...process.env, LLAMA_API_KEY: key } });
  let log = "";
  proc.stderr?.on("data", (d) => (log = (log + d).slice(-3000)));
  let dead = "";
  proc.once("error", (e) => (dead = e.message));
  proc.once("exit", (code) => {
    dead ||= `stopped (code ${code})`;
    void engine?.then((x) => x.proc === proc && (engine = null)).catch(() => {});
  });
  const kill = () => proc.kill();
  process.once("exit", kill);
  proc.once("exit", () => process.removeListener("exit", kill));
  const url = `http://127.0.0.1:${port}`;
  for (const end = Date.now() + 90_000; Date.now() < end; ) {
    if (dead) throw new Error(`the speech engine did not start: ${dead} ${log.trim().split("\n").slice(-2).join(" ").slice(0, 300)}`);
    if (await fetch(`${url}/health`, { signal: AbortSignal.timeout(2000) }).then((r) => r.ok, () => false)) return { proc, url, key };
    await new Promise((ok) => setTimeout(ok, 150));
  }
  proc.kill();
  throw new Error("the speech engine did not start in time");
}

// ---------------------------------------------------------------- audio
function wav(samples: Float32Array): Buffer {
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write("RIFF", 0);
  b.writeUInt32LE(36 + samples.length * 2, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24);
  b.writeUInt32LE(RATE * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(samples[i] * 32767))), 44 + i * 2);
  return b;
}

/** Pieces of at most 28 s, cut where the speaker is the quietest; the silent ones are left out (a model invents words there). */
export function pieces(audio: Float32Array): Float32Array[] {
  const MAX = 28 * RATE;
  const FRAME = RATE / 20;
  const level = (at: number) => {
    let s = 0;
    for (let i = at; i < Math.min(audio.length, at + FRAME); i++) s += audio[i] * audio[i];
    return Math.sqrt(s / FRAME);
  };
  const out: Float32Array[] = [];
  for (let start = 0; start < audio.length; ) {
    let end = audio.length;
    if (end - start > MAX) {
      let best = Infinity;
      for (let t = start + 15 * RATE; t + FRAME * 4 <= start + MAX; t += FRAME) {
        const l = level(t) + level(t + FRAME) + level(t + 2 * FRAME);
        if (l <= best) (best = l), (end = Math.round(t + 1.5 * FRAME));
      }
    }
    let loud = 0;
    for (let t = start; t < end; t += FRAME) if (level(t) > 0.006) loud++;
    if (loud >= 3) out.push(audio.subarray(start, end));
    start = end;
  }
  return out;
}

/** "language Darija" is stuck to the first word, which can be a French one ("language DarijaDessine la carte"). */
const LABEL = /^\s*language\s+(?:None|Darija|Arabic|French|English|Spanish|German|Italian|Portuguese|Dutch|Turkish|Persian|Chinese|Cantonese|Japanese|Korean|Russian|Hindi|[A-Z][a-z]+)\s*(?:<asr_text>)?/;

async function listen(e: Engine, audio: Float32Array): Promise<string> {
  const seconds = audio.length / RATE;
  const r = await fetch(`${e.url}/v1/chat/completions`, {
    method: "POST",
    signal: AbortSignal.timeout(Math.round(60_000 + seconds * 15_000)),
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${e.key}` },
    body: JSON.stringify({
      temperature: 0,
      max_tokens: Math.min(512, Math.ceil(40 + seconds * 14)),
      messages: [
        { role: "system", content: "" },
        { role: "user", content: [{ type: "input_audio", input_audio: { data: wav(audio).toString("base64"), format: "wav" } }] },
      ],
    }),
  });
  if (!r.ok) throw new Error(`the speech engine answered ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const raw = String(((await r.json()) as any).choices?.[0]?.message?.content ?? "");
  return raw
    .replace(LABEL, "")
    .replace(/<\|?[a-z_]+\|?>/g, "")
    // The same words again and again: noise, not speech.
    .replace(/(\S+(?:\s+\S+){0,5}?)(?:\s+\1){4,}/gu, "$1")
    .replace(/\s+/g, " ").trim();
}

/** What is said, piece by piece, with its time in seconds (16 kHz mono, -1 to 1). Null when this computer has no speech engine. */
export async function transcribeDarija(audio: Float32Array, onStatus: (s: string) => void): Promise<Array<{ from: number; to: number; text: string }> | null> {
  const bin = llamaServer();
  if (!bin) return null;
  await ensureModel(onStatus);
  clearTimeout(idle);
  busy++;
  try {
    engine ??= launch(bin);
    const mine = engine;
    const e = await mine.catch((err) => {
      if (engine === mine) engine = null;
      throw err;
    });
    const parts = pieces(audio);
    const said: Array<{ from: number; to: number; text: string }> = [];
    for (const [i, p] of parts.entries()) {
      onStatus(parts.length > 1 ? `listening: part ${i + 1} of ${parts.length}…` : `listening to ${Math.round(audio.length / RATE)} s of speech…`);
      const from = (p.byteOffset - audio.byteOffset) / 4 / RATE, text = await listen(e, p);
      if (text) said.push({ from, to: from + p.length / RATE, text });
    }
    return said;
  } finally {
    if (--busy === 0) {
      idle = setTimeout(stop, IDLE_MS);
      idle.unref();
    }
  }
}
