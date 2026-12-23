/** Videos made on this computer: titles, texts, figures, charts and pictures, animated and joined. */
import fs from "fs";
import path from "path";
import { DATA_DIR, FOLDER_STATE, OUT, fileUrl, rel, safeName, workPath } from "./config.ts";
import { cssColor } from "./colors.ts";
import { runInPage, svgToPng } from "./render.ts";
import { findImage } from "./files.ts";
import { chartNumber } from "./tools.ts";

import { TEMPLATE_NAMES, VIDEO_TEMPLATES, chooseTemplate } from "./videoTemplates.ts";

export const SCENE_TYPES = ["title", "text", "bullets", "number", "chart", "image"];
const SIZES: Record<string, [number, number]> = { "16:9": [1920, 1080], "9:16": [1080, 1920], "1:1": [1080, 1080] };
const MAX_SECONDS = 180;
const MAX_SCENES = 30;

interface VideoArgs {
  template?: string;
  filename?: string;
  format?: string;
  scenes?: any[];
  style?: Record<string, unknown>;
  /** false = a silent video. */
  music?: boolean;
}
export interface VideoResult {
  text: string;
  file?: string;
  web?: { url: string; path: string; kind: string };
}

const specFile = (out: string) => path.join(FOLDER_STATE, "videos", `${path.parse(out).name}.json`);
/** Photos of the news videos. */
const PHOTOS = path.join(FOLDER_STATE, "video-photos");
const words = (s: unknown) => String(s ?? "").trim().split(/\s+/).filter(Boolean).length;
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => (x && typeof x === "object" ? String((x as any).text ?? (x as any).label ?? "") : String(x))) : typeof v === "string" ? v.split(/\n+/) : []).map((x) => x.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);

/** Half a bar of the music: the scenes change there. */
const HALF = 4 / 3;
/** The scenes end on the music: each change goes to the nearest half bar, so the whole keeps its length. */
export function onTheBeat(durations: number[]): number[] {
  let [asked, at] = [0, 0];
  return durations.map((d) => {
    asked += d;
    // Never less than two half bars, nor less than was needed to read by more than half a second.
    const n = Math.max(2, Math.round((asked - at * HALF) / HALF), Math.ceil((d - 0.6) / HALF));
    at += n;
    return n * HALF;
  });
}
/** The music of the videos (data/sound): bars of the loop before its ending, which takes the last 4 to 5.3 seconds. */
function musicFor(seconds: number) {
  const dir = path.join(DATA_DIR, "sound");
  const m = JSON.parse(fs.readFileSync(path.join(dir, "theme.json"), "utf-8"));
  return { ...m, bars: Math.max(0, Math.ceil((Math.round(seconds / HALF) - 4) / 2)), data: fs.readFileSync(path.join(dir, "theme.aac")).toString("base64") };
}

/** Chart values: [{label, value}], {"name": value} or [["name", value]]. */
export function chartPoints(v: any): Array<{ label: string; value: number }> {
  const n = (x: unknown) => {
    const v = x === undefined || x === null ? "" : chartNumber(x);
    return typeof v === "number" ? v : NaN;
  };
  const rows = Array.isArray(v)
    ? v.map((r: any) => {
        if (Array.isArray(r)) return { label: String(r[0]), value: n(r[1]) };
        const keys = Object.keys(r ?? {});
        const lk = keys.find((k) => /^(label|name|x|service|category)$/i.test(k)) ?? keys.find((k) => !Number.isFinite(n(r[k]))) ?? keys[0];
        const vk = keys.find((k) => /^(value|y|count|total)$/i.test(k)) ?? keys.find((k) => k !== lk && Number.isFinite(n(r[k])));
        return { label: String(r?.[lk] ?? ""), value: vk ? n(r[vk]) : NaN };
      })
    : v && typeof v === "object"
      ? Object.entries(v).map(([label, x]) => ({ label, value: n(x) }))
      : [];
  return rows.filter((r) => r.label && Number.isFinite(r.value));
}

function kindOf(s: any): string {
  const t = String(s.type ?? "").toLowerCase();
  if (SCENE_TYPES.includes(t)) return t;
  if (s.image || /image|map|photo|picture/.test(t)) return "image";
  if (s.data || /chart|graph|bar|line|pie/.test(t)) return "chart";
  if (s.items || /list|bullet/.test(t)) return "bullets";
  if (s.value !== undefined || /stat|figure|kpi/.test(t)) return "number";
  return /intro|outro|end/.test(t) ? "title" : "text";
}

/** Fonts shipped with ORDO (data/fonts, SIL Open Font License): the same look on every computer, offline. */
const FONTS: Record<string, RegExp> = {
  condensed: /condensed|ضيق/i,
  alexandria: /alexandria/i,
  cairo: /cairo|القاهرة/i,
  "ibm-plex-sans-arabic": /plex/i,
  tajawal: /tajawal|تجوال/i,
  amiri: /amiri|أميري|naskh|نسخ/i,
};
/** The @font-face rules and the font list of the canvas, for the font asked (ORDO's own comes next). */
function fontsFor(asked: string, also?: string): { css: string; family: string } {
  const dir = path.join(DATA_DIR, "fonts");
  const own = Object.keys(FONTS).find((k) => FONTS[k].test(asked));
  const css: string[] = [];
  const names = [...new Set([own ?? "alexandria", "alexandria", ...(also ? [also] : [])])].flatMap((k) =>
    ["latin", "arabic"].map((script) => {
      for (const f of fs.readdirSync(dir).filter((x) => x.startsWith(`${k}-${script}-`) && x.endsWith(".woff2"))) {
        const w = f.match(/-(var|\d+)\.woff2$/)![1];
        css.push(`@font-face{font-family:"ordo-${k}-${script}";font-weight:${w === "var" ? "100 900" : w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(dir, f)).toString("base64")}) format("woff2")}`);
      }
      return `"ordo-${k}-${script}"`;
    })
  );
  return { css: css.join("\n"), family: [...(asked && !own ? [`"${asked}"`] : []), ...names.filter((n) => !also || own === also || !n.includes(`ordo-${also}-`))].join(", ") };
}

async function build(a: VideoArgs) {
  const problems: string[] = [];
  const scenes: any[] = [];
  const given = (Array.isArray(a.scenes) ? a.scenes : []).filter((s) => s && typeof s === "object").slice(0, MAX_SCENES);
  for (const [i, s] of given.entries()) {
    const type = kindOf(s);
    const where = `scene ${i + 1} (${type})`;
    const o: any = { type, title: String(s.title ?? "").trim(), text: String(s.text ?? s.subtitle ?? s.caption ?? "").trim() };
    // News: the subject above the headline, the paper and the date below.
    for (const k of ["kicker", "foot"]) if (s[k]) o[k] = String(s[k]).slice(0, 90);
    // Photos of the first and last pictures of the news.
    if (type === "title" && Array.isArray(s.gallery)) o.gallery = s.gallery.slice(0, 3).map((x: unknown) => /^news:([\w-]+)$/.exec(String(x))?.[1]).filter((x?: string) => x && fs.existsSync(path.join(PHOTOS, x))).map((x: string) => fs.readFileSync(path.join(PHOTOS, x), "utf-8"));
    let need = 3.5;
    if (type === "title" && !o.title) [o.title, o.text] = [o.text, ""];
    if (type === "text") {
      if (!o.text) [o.text, o.title] = [o.title, ""];
      need = 2.2 + words(`${o.title} ${o.text}`) / 2.6;
    }
    if (type === "bullets") {
      o.items = list(s.items ?? s.text);
      if (s.items) o.text = "";
      if (o.items.length > 8) problems.push(`${where}: only the first 8 of ${o.items.length} lines are shown`);
      need = 2 + o.items.length * 0.4 + words(o.items.slice(0, 8).join(" ")) / 2.6;
    }
    if (type === "number") {
      o.value = String(s.value ?? "").trim();
      need = 4;
    }
    if (type === "chart") {
      o.data = chartPoints(s.data ?? s.values);
      o.chart = String(s.chart ?? s.chartType ?? s.kind ?? "bar").toLowerCase();
      if (!o.data.length) {
        problems.push(`${where}: no usable data ([{label, value}]), left out`);
        continue;
      }
      if (o.data.length > 10 && !/line|area|pie/.test(o.chart)) problems.push(`${where}: the bars show the first ${a.format === "9:16" ? 12 : 10} of ${o.data.length} values`);
      need = 5.5;
    }
    const news = type === "image" ? /^news:([\w-]+)$/.exec(String(s.image ?? ""))?.[1] : undefined;
    if (news) {
      need = 5;
      o.photo = true;
      if (fs.existsSync(path.join(PHOTOS, news))) o.image = fs.readFileSync(path.join(PHOTOS, news), "utf-8");
      else o.type = "text";
    } else if (type === "image") {
      let found: ReturnType<typeof findImage> = null;
      try {
        found = findImage(String(s.image ?? s.path ?? s.src ?? ""));
      } catch { /* outside the work folder */ }
      if (!found) {
        problems.push(`${where}: image not found (${s.image ?? s.path ?? "no image given"}), left out`);
        continue;
      }
      if (found.note) problems.push(`${where}: ${found.note}`);
      const buf = fs.readFileSync(found.path);
      const ext = path.extname(found.path).toLowerCase().slice(1);
      if (ext === "svg") {
        const r = await svgToPng(buf.toString("utf-8"));
        if (!r) throw new Error("videos need the ORDO desktop app");
        o.image = `data:image/png;base64,${r.png.toString("base64")}`;
      } else o.image = `data:image/${ext === "jpg" ? "jpeg" : ext};base64,${buf.toString("base64")}`;
      o.photo = /^(jpe?g|webp|avif)$/.test(ext);
      need = 5;
    }
    if (type !== "image" && type !== "chart" && ![o.title, o.text, o.value, ...(o.items ?? [])].some(Boolean)) {
      problems.push(`${where}: empty, left out`);
      continue;
    }
    const d = Number(s.duration);
    o.duration = Math.min(30, Math.max(1.5, Number.isFinite(d) && d > 0 ? d : Math.min(14, need)));
    scenes.push(o);
  }
  const total = scenes.reduce((n, s) => n + s.duration, 0);
  if (total > MAX_SECONDS) {
    for (const s of scenes) s.duration = Math.max(1.5, (s.duration * MAX_SECONDS) / total);
    problems.push(`shortened to ${MAX_SECONDS} seconds, the longest video ORDO makes`);
  }
  onTheBeat(scenes.map((s) => s.duration)).forEach((d, i) => (scenes[i].duration = d));
  // The ending of the music takes 4 seconds.
  const all = scenes.reduce((n, s) => n + s.duration, 0);
  if (scenes.length && all < 3 * HALF - 0.01) scenes[scenes.length - 1].duration += 3 * HALF - all;
  const template = TEMPLATE_NAMES.includes(String(a.template)) ? String(a.template) : "ordo";
  return { scenes, style: styleOf(a, template, problems), problems };
}
/** The colours and the font: those of the template, or of the user. */
function styleOf(a: VideoArgs, template: string, problems: string[]) {
  const look = VIDEO_TEMPLATES[template];
  const st = (a.style ?? {}) as Record<string, unknown>;
  const hex = (v: unknown, d: string) => {
    const c = v ? cssColor(v) : undefined;
    if (v && !c) problems.push(`colour not understood: ${v}`);
    return c ?? d;
  };
  return { template, background: hex(st.background, look.background), text_color: hex(st.text_color ?? st.color, look.text_color), accent: hex(st.accent, look.accent), second: hex(st.second, look.second), font: String(st.font || look.font).replace(/["\\;{}]/g, "").slice(0, 60) };
}

/** The page that draws a video, or only pictures of it at some moments (tests, the README). */
async function pageOf(a: VideoArgs, stills?: number[]) {
  // No template given: chosen from the title and from what the scenes are.
  if (!TEMPLATE_NAMES.includes(String(a.template))) a = { ...a, template: chooseTemplate(`${a.filename ?? ""} ${a.scenes?.[0]?.title ?? ""}`.replace(/_/g, " "), a.scenes ?? [], a.format) };
  const template = String(a.template);
  const format = SIZES[String(a.format)] ? String(a.format) : VIDEO_TEMPLATES[template].format ?? "16:9";
  const [width, height] = SIZES[format];
  const { scenes, style, problems } = await build({ ...a, format });
  if (!scenes.length) return { error: `ERROR: no scene to show. ${problems.join("; ") || `Give scenes: [{type: ${SCENE_TYPES.join(" | ")}, ...}]`}.` };
  const js = fs.readFileSync(path.join(DATA_DIR, "vendor", "video-renderer.js"), "utf-8").replace(/<\/script/gi, "<\\/script");
  // The news has its headlines in a tall narrow type, unless the user chose a font.
  const narrow = template === "news" && !a.style?.font;
  const fonts = fontsFor(style.font, narrow ? "condensed" : template === "data" ? "amiri" : undefined);
  const first = String(scenes.find((s) => s.title)?.title ?? "");
  const tag = /[\u0600-\u06ff]/.test(first) ? "أخبار" : /[éèàêçù]|\b(le|la|les|des|du|une?)\b/i.test(first) ? "INFOS" : "NEWS";
  const music = a.music === false ? undefined : musicFor(scenes.reduce((n, s) => n + s.duration, 0));
  const spec = JSON.stringify({ width, height, fps: 30, scenes, style: { ...style, font: fonts.family, ...(narrow ? { head: '"ordo-condensed-latin", "ordo-condensed-arabic"' } : {}), ...(template === "data" ? { serif: '"ordo-amiri-latin", "ordo-amiri-arabic", Georgia, serif' } : {}) }, tag, about: first, stills, music }).replace(/</g, "\\u003c");
  return {
    html: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${fonts.css}</style></head><body><script>${js}</script><script>window.SPEC=${spec}</script></body></html>`,
    a, template, format, width, height, scenes, problems,
  };
}
type Rendered = { data: string; ext: string; seconds: number; codec: string };

/** Pictures (data: URLs) of a video at the given seconds. */
export async function videoStills(a: VideoArgs, at: number[]): Promise<string[]> {
  const p = await pageOf(a, at);
  if ("error" in p) throw new Error(p.error);
  return JSON.parse((await runInPage<Rendered>(p.html!, "window.renderVideo(window.SPEC)"))!.data);
}

export async function makeVideo(asked: VideoArgs, keep?: string, mapArgs?: object): Promise<VideoResult> {
  const p = await pageOf(asked);
  if ("error" in p) return { text: p.error! };
  const { a, template, format, width, height, scenes, problems } = p;
  const r = await runInPage<Rendered>(p.html, "window.renderVideo(window.SPEC)");
  if (!r) return { text: "ERROR: videos need the ORDO desktop app." };
  fs.mkdirSync(OUT, { recursive: true });
  const base = keep ?? (safeName(String(a.filename || scenes[0].title || "video")).replace(/\.(mp4|webm|mov|avi)$/i, "").slice(0, 60) || "video");
  const out = path.join(OUT, `${base}.${r.ext}`);
  fs.writeFileSync(out, Buffer.from(r.data, "base64"));
  fs.mkdirSync(path.dirname(specFile(out)), { recursive: true });
  fs.writeFileSync(specFile(out), JSON.stringify({ filename: base, format, template, ...(mapArgs ? { mapArgs } : { scenes: a.scenes }), style: a.style ?? {}, ...(a.music === false ? { music: false } : {}), file: rel(out) }), "utf-8");
  const lines = [
    `Video saved: ${rel(out)} (${Math.round(r.seconds)} s, ${width}×${height}, ${a.music === false ? "no sound" : "with music, the scenes on its beat"}), opened in the side panel.`,
    `Template: ${template} (${VIDEO_TEMPLATES[template].use}). Others: ${TEMPLATE_NAMES.filter((n) => n !== template).join(", ")} (edit_video, template).`,
    `Scenes: ${scenes.map((s, i) => `${i + 1} ${s.type}${s.title ? ` "${s.title.slice(0, 40)}"` : ""} ${s.duration.toFixed(1)}s`).join("; ")}. Change it with edit_video.`,
    ...problems.map((p) => `NOTE: ${p}.`),
  ];
  if (r.codec !== "avc") lines.push("NOTE: this computer has no H.264 encoder, so the video is in VP9: browsers and VLC play it, PowerPoint may not.");
  return { text: lines.join("\n"), file: out, web: { url: `${fileUrl(out)}?v=${Date.now()}`, path: rel(out), kind: r.ext } };
}

/** Photo of an article, kept so that the video can be changed later. Gives the name to put in a scene. */
export function savePhoto(id: string, dataUrl: string): string {
  fs.mkdirSync(PHOTOS, { recursive: true });
  for (const f of fs.readdirSync(PHOTOS)) if (Date.now() - fs.statSync(path.join(PHOTOS, f)).mtimeMs > 60 * 86400_000) fs.rmSync(path.join(PHOTOS, f), { force: true });
  const name = id.replace(/[^\w-]/g, "");
  fs.writeFileSync(path.join(PHOTOS, name), dataUrl);
  return `news:${name}`;
}

export const create_video = (a: VideoArgs) => makeVideo(a);

export async function edit_video(a: Record<string, any>): Promise<VideoResult> {
  const dir = path.join(FOLDER_STATE, "videos");
  const specs = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => path.join(dir, f)).sort((x, y) => fs.statSync(y).mtimeMs - fs.statSync(x).mtimeMs) : [];
  const wanted = a.path ? specFile(workPath(String(a.path).replace(/\?v=\d+$/, ""))) : specs[0];
  if (!wanted || !fs.existsSync(wanted)) return { text: `ERROR: ${a.path ? `${a.path} is not a video made by ORDO` : "no video to edit yet"}. Make one with create_video.` };
  const spec = JSON.parse(fs.readFileSync(wanted, "utf-8"));
  let scenes: any[] = Array.isArray(spec.scenes) ? spec.scenes : [];
  const changed: string[] = [];
  for (const c of Array.isArray(a.change_scenes) ? a.change_scenes : []) {
    const i = Number(c?.scene) - 1;
    if (!scenes[i]) return { text: `ERROR: there is no scene ${c?.scene}. The video has ${scenes.length}: ${scenes.map((s, k) => `${k + 1} ${s.title ?? s.text ?? s.type ?? ""}`.slice(0, 50)).join("; ")}.` };
    const { scene: _n, ...rest } = c;
    scenes[i] = { ...scenes[i], ...rest };
    changed.push(`scene ${i + 1}`);
  }
  const gone = (Array.isArray(a.remove_scenes) ? a.remove_scenes : a.remove_scenes ? [a.remove_scenes] : []).map(Number);
  if (gone.length) {
    const before = scenes.length;
    scenes = scenes.filter((_, i) => !gone.includes(i + 1));
    if (scenes.length === before) return { text: `ERROR: remove_scenes: the video has scenes 1 to ${before}.` };
    changed.push(`removed ${gone.join(", ")}`);
  }
  if (Array.isArray(a.add_scenes) && a.add_scenes.length) {
    const at = Number(a.add_at) >= 1 ? Math.min(scenes.length, Number(a.add_at) - 1) : scenes.length;
    scenes = [...scenes.slice(0, at), ...a.add_scenes, ...scenes.slice(at)];
    changed.push(`added ${a.add_scenes.length} scene(s)`);
  }
  if (a.style && typeof a.style === "object" && Object.keys(a.style).length) {
    spec.style = { ...spec.style, ...a.style };
    changed.push("style");
  }
  if (a.template && TEMPLATE_NAMES.includes(a.template)) {
    // The colours of the new template replace the old ones, except those given now.
    if (a.template !== spec.template) spec.style = a.style && typeof a.style === "object" ? a.style : {};
    spec.template = a.template;
    changed.push(`template ${a.template}`);
  }
  if (a.format && SIZES[a.format]) {
    spec.format = a.format;
    changed.push("format");
  }
  if (typeof a.music === "boolean" && a.music !== (spec.music !== false)) {
    spec.music = a.music;
    changed.push(a.music ? "music added" : "music removed");
  }
  if (!changed.length) return { text: "ERROR: say what to change: change_scenes, add_scenes, remove_scenes, template, style, format or music." };
  const r = await makeVideo({ ...spec, scenes }, spec.filename);
  if (r.file) r.text = `Changed: ${changed.join(", ")}.\n${r.text}`;
  return r;
}
