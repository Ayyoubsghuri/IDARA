/**
 * Sound files: write what is said in them (transcribe.ts), change them (ffmpeg), and the voices of Pocket TTS.
 * ffmpeg and Pocket TTS are fetched once, when first needed, into ORDO's own folder. Nothing of the user leaves the computer.
 */
import fs from "node:fs";
import path from "node:path";
import { CLI, DATA_DIR, OUT, rel, safeName, workPath } from "./config.ts";
import { fetchFiles, type Wanted } from "./downloads.ts";
import { writeDocx, type ToolOutput } from "./files.ts";
import { agreed, chosen } from "./folder.ts";
import { upTo } from "./room.ts";
import { HOME, WIN, cleanEnv, ownPython, runProgram, unzip } from "./toolkit.ts";
import { type Said, transcribeSamples } from "./transcribe.ts";

type Say = ((s: string) => void) | undefined;
const SOUND = /\.(mp3|wav|m4a|ogg|oga|opus|flac|aac|wma|amr|aiff?|webm|mp4|m4v|mov|mkv|avi|3gp)$/i;
/** In a terminal the user is asked before something is installed; the window says it while it does it, as for the speech model. */
const mayInstall = async (title: string, detail: string) => !CLI || (await agreed(title, detail));

// ------------------------------------------------------------------ ffmpeg
const WHEELS = "https://files.pythonhosted.org/packages";
const FFMPEG: Record<string, Wanted> = {
  "win32-x64": { url: `${WHEELS}/d9/07/73b19acba7237928a8199c5526d9370b842bf51db457c4cbe835d7d2b9cd/imageio_ffmpeg-0.8.2-py3-none-win_amd64.whl`, name: "ffmpeg.zip", size: 38893844, sha256: "c5d528e1daa9c17c71d7a600c31e1a0983ca739a20dd014159b2b7431b0b1ea7" },
  "linux-x64": { url: `${WHEELS}/5d/14/3b70aad546d18016d41ab45f41046ea0ab857a9b353fdf12f3f07a7a6f15/imageio_ffmpeg-0.8.2-py3-none-manylinux_2_28_x86_64.whl`, name: "ffmpeg.zip", size: 67998765, sha256: "4749aa8d7c46c0c194373e97d0dba0b8cee66cd1c4fcea84a91ac37d46f79dc1" },
};
const ownFfmpeg = () => {
  const dir = path.join(HOME, "ffmpeg", "imageio_ffmpeg", "binaries");
  const name = fs.existsSync(dir) ? fs.readdirSync(dir).find((n) => /^ffmpeg-/.test(n)) : undefined;
  return name ? path.join(dir, name) : null;
};
let fetching: Promise<void> | null = null;
export async function ffmpeg(say?: Say): Promise<string> {
  const there = ownFfmpeg();
  if (there) return there;
  const pack = FFMPEG[`${process.platform}-${process.arch}`];
  if (!pack) throw new Error("ffmpeg is not available for this computer");
  if (!fetching && !(await mayInstall("INSTALL ffmpeg for ORDO, one time (about 40 MB to download)", `It reads and changes sound and video files.\nIn ORDO's own folder: ${HOME}`))) throw new Error("not done: the user does not want to install ffmpeg. Ask what they want instead.");
  fetching ??= (async () => {
    const dir = path.join(HOME, "ffmpeg");
    let last = -1;
    await fetchFiles([pack], dir, "ffmpeg", (p) => p !== last && say?.(`downloading ffmpeg (first time only): ${(last = p)}%`));
    await unzip(path.join(dir, pack.name), dir);
    const exe = ownFfmpeg();
    if (!exe) throw new Error("ffmpeg is not complete: try again");
    if (!WIN) fs.chmodSync(exe, 0o755);
  })().finally(() => (fetching = null));
  await fetching;
  return ownFfmpeg()!;
}
async function start(args: string[], say: Say, seconds: number) {
  const r = await runProgram(await ffmpeg(say), ["-hide_banner", "-nostdin", ...args], { cwd: HOME, env: cleanEnv(), seconds });
  if (r.code === null) throw new Error(`ffmpeg did not finish: ${r.why}`);
  return r;
}
async function run(args: string[], say?: Say, seconds = 3600) {
  const r = await start(["-y", ...args], say, seconds);
  if (r.code !== 0) throw new Error(/does not contain any stream|matches no streams/i.test(r.err) ? "this file has no sound" : /Invalid data found|could not find codec/i.test(r.err) ? "this file could not be read: it is damaged, or not a sound or video file" : r.err.split("\n").slice(-2).join(" ").slice(0, 300) || r.why);
  return r.err;
}
/** The sound of any audio or video file, 16 kHz mono: what the speech models hear. */
export async function samplesOf(file: string, say?: Say): Promise<Float32Array> {
  const raw = path.join(HOME, `sound_${process.pid}_${Date.now()}.raw`);
  try {
    await run(["-v", "error", "-i", file, "-map", "0:a:0", "-ac", "1", "-ar", "16000", "-f", "f32le", raw], say, 900);
    const b = fs.readFileSync(raw);
    return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
  } finally {
    fs.rmSync(raw, { force: true });
  }
}

// ------------------------------------------------------------------ what is said
const two = (n: number, w = 2) => String(Math.floor(n)).padStart(w, "0");
/** 3725.4 -> 01:02:05,400 (subtitles) or 1:02:05 (to read). */
const clock = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}:${two((s / 60) % 60)}` : two(s / 60)) + `:${two(s % 60)}`;
const stamp = (s: number, sep: string) => `${two(s / 3600)}:${two((s / 60) % 60)}:${two(s % 60)}${sep}${two((s * 1000) % 1000, 3)}`;
export const timed = (said: Said[]) => said.map((x) => `[${clock(x.from)}] ${x.text}`).join("\n");
/** Subtitles: two lines of 42 letters at most at a time; a long sentence is shared out by its length. */
export function subtitles(said: Said[], vtt: boolean) {
  const cues = said.flatMap((x) => {
    const rows: string[] = [];
    for (const w of x.text.split(/\s+/)) rows.length && `${rows[rows.length - 1]} ${w}`.length <= 42 ? (rows[rows.length - 1] += ` ${w}`) : rows.push(w);
    const cards = Array.from({ length: Math.ceil(rows.length / 2) }, (_, i) => rows.slice(i * 2, i * 2 + 2).join("\n"));
    const all = cards.reduce((n, c) => n + c.length, 0) || 1;
    let at = x.from;
    return cards.map((c) => ({ from: at, to: (at += ((x.to - x.from) * c.length) / all), text: c }));
  });
  const sep = vtt ? "." : ",";
  return (vtt ? "WEBVTT\n\n" : "") + cues.map((c, i) => `${i + 1}\n${stamp(c.from, sep)} --> ${stamp(c.to, sep)}\n${c.text}\n`).join("\n");
}
/** A name that is not taken: a file of the user is never written over. */
function fresh(name: string) {
  const { name: n, ext } = path.parse(safeName(name));
  let out = path.join(OUT, `${n}${ext}`);
  for (let i = 2; fs.existsSync(out); i++) out = path.join(OUT, `${n}_${i}${ext}`);
  fs.mkdirSync(OUT, { recursive: true });
  return out;
}
export function saveText(name: string, said: Said[], as: string): string | Promise<string> {
  if (as === "docx") return writeDocx(path.basename(fresh(`${name}.docx`)), name, said.map((x) => `**${clock(x.from)}** ${x.text}`).join("\n\n"));
  const out = fresh(`${name}.${as}`);
  fs.writeFileSync(out, as === "txt" ? timed(said) : subtitles(said, as === "vtt"), "utf-8");
  return out;
}

export async function transcribe_audio(a: Record<string, any>, say?: Say): Promise<ToolOutput> {
  const files = chosen(a).filter((p) => SOUND.test(p)).slice(0, upTo(20, 200));
  if (!files.length) return { text: "ERROR: give paths (or pattern) of audio or video files: mp3, wav, m4a, ogg, opus, mp4, webm…" };
  const wanted = String(a.save_as ?? (a.save === true ? "txt" : "")).toLowerCase().replace(/^\./, "").replace("word", "docx");
  const as = ["txt", "srt", "vtt", "docx"].includes(wanted) ? wanted : "";
  const out: string[] = [], links: string[] = [];
  const room = Math.floor(upTo(8000, 190_000) / files.length);
  for (const p of files) {
    try {
      const t = await transcribeSamples(await samplesOf(p, say), { language: a.language, onStatus: (s) => say?.(`${path.basename(p)}: ${s}`) });
      const text = timed(t.said), long = text.length > room;
      // What does not fit in the answer is kept in a file, never lost.
      if (as || long) links.push(await saveText(path.parse(p).name, t.said, as || "txt"));
      out.push(`${rel(p)} (${clock(t.seconds)}, ${t.language}):\n${long ? `${text.slice(0, room)}\n… the rest is in ${rel(links[links.length - 1])}: read it (read_document) before a summary` : text}${as ? `\nSaved: ${rel(links[links.length - 1])}` : ""}`);
    } catch (e: any) {
      out.push(`${rel(p)}: ERROR: ${e?.message ?? e}`);
    }
  }
  const text = out.join("\n\n");
  return { text: out.every((x) => /: ERROR: /.test(x.slice(0, 400))) ? `ERROR: ${text}` : text, links };
}

// ------------------------------------------------------------------ change a sound file
const CODEC: Record<string, string[]> = {
  mp3: ["-c:a", "libmp3lame", "-q:a", "2"], wav: ["-c:a", "pcm_s16le"], m4a: ["-c:a", "aac", "-b:a", "192k"], ogg: ["-c:a", "libvorbis", "-q:a", "5"], opus: ["-c:a", "libopus", "-b:a", "96k"], flac: ["-c:a", "flac"],
};
/** "1:30", "90", 90, "01:02:03.5" -> seconds. */
const seconds = (v: unknown): number | null => {
  const s = String(v ?? "").trim();
  if (!/^\d+(:\d{1,2}){0,2}([.,]\d+)?$/.test(s)) return null;
  return s.replace(",", ".").split(":").reduce((n, x) => n * 60 + Number(x), 0);
};
const lengthOf = (log: string) => {
  const m = /Duration: (\d+):(\d+):([\d.]+)/.exec(log);
  return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0;
};
async function facts(p: string, say?: Say) {
  const r = await start(["-i", p], say, 60);
  return { length: lengthOf(r.err), sound: /Audio: ([^\n]+)/.exec(r.err)?.[1] ?? "", picture: /Video: ([^\n]+)/.exec(r.err.replace(/.*attached pic.*/g, ""))?.[1] ?? "" };
}
/** Speed without changing the voice: ffmpeg takes 0.5 to 2 at a time. */
const tempo = (k: number) => {
  const f: number[] = [];
  for (; k > 2; k /= 2) f.push(2);
  for (; k < 0.5; k *= 2) f.push(0.5);
  return [...f, k].map((x) => `atempo=${x.toFixed(4)}`).join(",");
};

export async function edit_audio(a: Record<string, any>, say?: Say): Promise<ToolOutput> {
  const action = String(a.action ?? "");
  const files = (Array.isArray(a.paths) ? a.paths : [a.paths ?? a.path]).filter(Boolean).map((p: unknown) => workPath(String(p)));
  const bad = files.find((p) => !fs.existsSync(p));
  if (!files.length || bad) return { text: bad ? `ERROR: not found: ${rel(bad)}` : "ERROR: give paths: the sound or video files" };
  const first = files[0], base = path.parse(first).name;
  const own = path.extname(first).slice(1).toLowerCase();
  const named = /\.(mp3|wav|m4a|ogg|opus|flac)$/i.exec(String(a.filename ?? ""))?.[1];
  const ext = [a.format, named, own].map((x) => String(x ?? "").toLowerCase().replace(/^\./, "")).find((x) => CODEC[x]) ?? "mp3";
  const target = (what: string) => fresh(`${String(a.filename || `${base}_${what}`).replace(/\.\w{2,4}$/, "")}.${ext}`);
  const made: string[] = [];
  /** One file in, one out, with this filter. */
  const filter = async (what: string, af: string, more: string[] = []) => {
    const out = target(what);
    await run(["-i", first, ...more, "-map", "0:a:0", ...(af ? ["-af", af] : []), ...CODEC[ext], out], say);
    made.push(out);
  };
  try {
    const info = await facts(first, say);
    if (!info.sound) return { text: `ERROR: ${rel(first)} has no sound.` };
    const from = seconds(a.start ?? 0), to = a.end === undefined || a.end === "" ? null : seconds(a.end);
    switch (action) {
      case "info": {
        const rows = [];
        for (const p of files) {
          const f = await facts(p, say);
          rows.push(`${rel(p)}: ${clock(f.length)}, ${(fs.statSync(p).size / 1e6).toFixed(1)} MB, sound: ${f.sound || "none"}${f.picture ? `, video: ${f.picture.split(",").slice(0, 3).join(",")}` : ""}`);
        }
        return { text: rows.join("\n") };
      }
      case "cut":
      case "remove": {
        if (from === null || (a.end !== undefined && a.end !== "" && to === null)) return { text: 'ERROR: start and end are times such as "1:30" or 90 (seconds).' };
        const end = Math.min(to ?? info.length, info.length);
        if (from >= end) return { text: `ERROR: nothing is between ${clock(from)} and ${clock(end)}: the file lasts ${clock(info.length)}.` };
        if (action === "cut") await filter("cut", `atrim=${from}:${end},asetpts=PTS-STARTPTS`);
        else if (from === 0 && end >= info.length) return { text: "ERROR: that would remove everything." };
        else await filter("without", `aselect='not(between(t,${from},${end}))',asetpts=N/SR/TB`);
        break;
      }
      case "split": {
        const every = (Number(a.minutes) || 10) * 60;
        if (every < 1) return { text: "ERROR: minutes is too small." };
        if (info.length / every > 200) return { text: "ERROR: that would make more than 200 files: give more minutes." };
        for (let i = 0; i * every < info.length; i++) {
          const out = target(`part_${two(i + 1)}`);
          await run(["-ss", String(i * every), "-t", String(every), "-i", first, "-map", "0:a:0", ...CODEC[ext], out], say);
          made.push(out);
        }
        break;
      }
      case "join": {
        if (files.length < 2) return { text: "ERROR: give two files or more in paths, in their order." };
        const out = target("joined");
        const same = files.map((_, i) => `[${i}:a:0]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo[a${i}]`).join(";");
        await run([...files.flatMap((p) => ["-i", p]), "-filter_complex", `${same};${files.map((_, i) => `[a${i}]`).join("")}concat=n=${files.length}:v=0:a=1[o]`, "-map", "[o]", ...CODEC[ext], out], say);
        made.push(out);
        break;
      }
      case "mix": {
        if (files.length !== 2) return { text: "ERROR: give two files in paths: the voice, then the music." };
        const out = target("mixed");
        // The music is put under the voice, again and again until the voice ends.
        await run(["-i", first, "-stream_loop", "-1", "-i", files[1], "-filter_complex", `[1:a:0]volume=${Math.min(1, Math.max(0.02, (Number(a.volume) || 20) / 100))}[m];[0:a:0][m]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[o]`, "-map", "[o]", ...CODEC[ext], out], say);
        made.push(out);
        break;
      }
      case "convert":
        for (const p of files) {
          const out = fresh(`${files.length === 1 && a.filename ? path.parse(String(a.filename)).name : path.parse(p).name}.${ext}`);
          await run(["-i", p, "-map", "0:a:0", ...CODEC[ext], out], say);
          made.push(out);
        }
        break;
      case "volume": {
        const v = Number(a.volume);
        if (!(v > 0 && v <= 1000)) return { text: "ERROR: volume in percent: 150 = louder, 50 = softer." };
        await filter("volume", `volume=${v / 100},alimiter=limit=0.97:level=0`);
        break;
      }
      case "speed": {
        const v = Number(a.speed);
        if (!(v >= 0.25 && v <= 4)) return { text: "ERROR: speed from 0.25 to 4: 1.5 = faster, 0.75 = slower." };
        await filter("speed", tempo(v));
        break;
      }
      case "clean": // hum and hiss away, then the loudness of a podcast
        await filter("clean", "highpass=f=80,afftdn=nr=12:nf=-35:tn=1,loudnorm=I=-16:TP=-1.5:LRA=11", ["-ar", "44100"]);
        break;
      case "remove_silence":
        await filter("no_silence", "silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_duration=0.7:stop_threshold=-42dB");
        break;
      default:
        return { text: "ERROR: action is one of: info, cut, remove, split, join, mix, convert, volume, speed, clean, remove_silence." };
    }
    const rows = [];
    for (const p of made) rows.push(`${rel(p)} (${clock((await facts(p)).length)})`);
    return { text: `Made:\n${rows.join("\n")}\nThe first file${files.length > 1 ? "s are" : " is"} unchanged (${clock(info.length)}).`, links: made };
  } catch (e: any) {
    return { text: `ERROR: ${e?.message ?? e}` };
  }
}

// ------------------------------------------------------------------ Pocket TTS
/** Its languages, with a voice for each. It has no Arabic: that stays with the voices of Windows. */
export const POCKET: Record<string, { model: string; voice: string }> = {
  en: { model: "english", voice: "alba" }, fr: { model: "french", voice: "estelle" }, es: { model: "spanish", voice: "lola" }, de: { model: "german", voice: "juergen" }, it: { model: "italian", voice: "giovanni" }, pt: { model: "portuguese", voice: "rafael" }, nl: { model: "dutch", voice: "daan" },
};
export const VOICES = ["alba", "anna", "azelma", "bill_boerst", "caro_davy", "charles", "cosette", "daan", "eponine", "estelle", "eve", "fantine", "george", "giovanni", "jane", "javert", "jean", "juergen", "lola", "marius", "mary", "michael", "paul", "peter_yearsley", "rafael", "stuart_bell", "vera"];
export async function pocket(text: string, language: string, voice: string, speed: number, out: string, say?: Say): Promise<string> {
  const own = POCKET[language];
  if (!own) throw new Error("Pocket TTS does not speak this language");
  const py = await ownPython("voice", path.join(DATA_DIR, "python", "voice.txt"), 2.5e9, say, () => mayInstall("INSTALL the voices of Pocket TTS, one time (about 250 MB to download, 1 GB on the disk)", `They read texts aloud on this computer.\nIn ORDO's own folder: ${HOME}`));
  const name = VOICES.includes(voice) ? voice : own.voice;
  const raw = `${out}.part.wav`;
  // Plain downloads: the other way of Hugging Face is closed on many office networks.
  const env = cleanEnv({ HF_HOME: path.join(HOME, "voice-models"), HF_HUB_DISABLE_XET: "1", HF_HUB_DISABLE_TELEMETRY: "1", HF_HUB_DISABLE_SYMLINKS_WARNING: "1", PYTHONUTF8: "1" });
  const go = (offline: boolean) => runProgram(py, [path.join(DATA_DIR, "python", "voice.py")], {
    cwd: HOME, env: { ...env, ...(offline ? { HF_HUB_OFFLINE: "1" } : {}) }, seconds: 3600, input: JSON.stringify({ text, language: own.model, voice: name, out: raw }),
    onText: (t) => { const s = /SAID ([\d.]+)\s*$/.exec(t); say?.(s ? `${name} is speaking: ${clock(+s[1])}` : "Pocket TTS: preparing the voice (downloaded the first time)…"); },
  });
  try {
    // What is there already is used without the internet.
    let r = await go(true);
    if (!fs.existsSync(raw)) r = await go(false);
    if (!fs.existsSync(raw)) throw new Error(`Pocket TTS could not speak: ${r.err.split("\n").filter((l) => l.trim()).slice(-1)[0]?.slice(0, 300) ?? r.why}`);
    const mp3 = /\.mp3$/i.test(out);
    if (speed !== 1 || mp3) await run(["-i", raw, ...(speed !== 1 ? ["-af", tempo(speed)] : []), ...CODEC[mp3 ? "mp3" : "wav"], out], say);
    else fs.renameSync(raw, out);
    return name;
  } finally {
    fs.rmSync(raw, { force: true });
  }
}

// ------------------------------------------------------------------ declarations
const str = (description: string, extra: object = {}) => ({ type: "string", description, ...extra });
const num = (description: string) => ({ type: "number", description });
const PATHS = { type: "array", items: { type: "string" }, description: "the sound or video files" };
const fn = (name: string, description: string, properties: Record<string, unknown>, required: string[] = []) => ({ type: "function", function: { name, description, parameters: { type: "object", properties, required } } });
export const AUDIO_DECLARATIONS: any[] = [
  fn("transcribe_audio", "Write what is said in audio or video files, with the times (Arabic, Darija, French, English, Spanish). Can save it as text, Word or subtitles.",
    { paths: PATHS, pattern: str("or a pattern: *.mp3"), language: str("only if the user says it (default: heard by itself)", { enum: ["arabic", "darija", "french", "english", "spanish"] }), save_as: str("also save: txt, docx (Word), srt or vtt (subtitles)", { enum: ["txt", "docx", "srt", "vtt"] }) }),
  fn("edit_audio", "Change sound files, or take the sound of a video: cut = keep a part, remove = take a part out, split, join, mix = music under a voice, convert, volume, speed, clean = less noise, remove_silence, info. Makes a new file.",
    { action: str("what to do", { enum: ["info", "cut", "remove", "split", "join", "mix", "convert", "volume", "speed", "clean", "remove_silence"] }), paths: PATHS, start: str('cut, remove: from, e.g. "1:30"'), end: str("cut, remove: to"), minutes: num("split: length of each part"), format: str("mp3, wav, m4a, ogg, opus, flac"), volume: num("percent: 150 = louder; mix: that of the music (20)"), speed: num("1.5 = faster"), filename: str("name of the new file") }, ["action", "paths"]),
];
export const AUDIO_TOOLS = AUDIO_DECLARATIONS.map((t) => t.function.name as string);
export const AUDIO_DISPLAY: Record<string, string> = { transcribe_audio: "Transcribe audio", edit_audio: "Edit audio" };
/** A request about sound (not one to hear a text). */
export const AUDIO_RE = /\b(transcri\w*|retranscri\w*|subtitles?|sous[- ]titres?|audios?|podcasts?|recordings?|enregistrements?|voice (note|message|over)s?|mp3|wav|m4a|ogg|opus|flac)\b|تسجيل|مقطع صوتي|ملف صوتي|الصوت|أوديو|اوديو|فرّ?غ|تفريغ/i;
