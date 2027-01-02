/**
 * "Draw a house" over Paint: the AI says the parts of the drawing (drawing.ts), IDARA puts the picture on the sheet and looks whether
 * it is there. One Ctrl+Z in Paint brings back what was on it. "Make the roof blue" changes the same drawing.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { type Plan, drawPrompt, drawn, planOf } from "./drawing.ts";
import { agreedFor } from "./folder.ts";
import { svgToPng } from "./render.ts";
import type { ScreenWork } from "./screen.ts";
import { drawAsk } from "./sheet.ts";
import { type Win, aim, control_windows, onPc, stepAside } from "./windows.ts";

const CHART = /\b(charts?|graph(?:s|ique)?|diagram(?:me)?s?|histogram(?:me)?|pie|camembert|figures of)\b|رسم بياني|مبيان/i;
const HELLO = /^\W*(?:hi|hello|hey|thanks?|thank you|bonjour|salut|merci|سلام|السلام|مرحبا|شكرا)(?!\p{L}).{0,12}$/iu;
const last = new Map<string, { plan: Plan; at: number }>();
const before = (conv: string) => { const l = last.get(conv); return l && Date.now() - l.at < 1_800_000 ? l.plan : null; };
const ASKS = /\?\s*$|؟\s*$|^\W*(?:what|who|when|where|why|how|which|is|are|does|did|can you (?:see|tell)|quel|quelle|qui|quand|pourquoi|comment|combien|est-ce)\b|^\W*(?:ما|ماذا|من|متى|أين|لماذا|كيف|كم|هل|شنو|واش|فين|علاش)(?!\p{L})/iu;
const CHANGES = /\b(?:add|make|change|remove|delete|erase|move|put|colou?r|paint|fill|replace|turn|bigger|larger|smaller|taller|wider|again|redo|better|nicer|ajoute[rz]?|mets|fais|change[rz]?|enl[eè]ve[rz]?|supprime[rz]?|d[ée]place[rz]?|colorie[rz]?|remplace[rz]?|plus (?:grand|petit|haut|large)e?|refais|encore|mieux)\b|(?<!\p{L})(?:أضف|اضف|زيد|زد|غير|غيّر|بدل|احذف|حيد|امسح|لون|لوّن|اجعل|دير|كبر|كبّر|صغر|صغّر|انقل|حرك|أعد|عاود|أحسن)(?!\p{L})/iu, OTHER = /\b(?:volume|brightness|bluetooth|wi-?fi|louder|music|song|video|window|screen|wallpaper|file|folder|mail|e-?mail|message|reminder|alarm|timer|brush|save|print|zoom|undo|son|musique|fichier|dossier|fen[eê]tre|[ée]cran)\b|الصوت|النافذة|الشاشة|ملف|مجلد|رسالة|احفظ/i;
/** "Make the roof blue", after a drawing: about it. A question or the sound of the computer is not. */
const aboutIt = (ask: string, plan: Plan | null) => !!plan && ask.length < 400 && !ASKS.test(ask) && !OTHER.test(ask) && CHANGES.test(ask);
/** front: the program behind the small window. */
export const forPaint = (ask: string, conv: string, front: string) => !CHART.test(ask) && !HELLO.test(ask) && ask.length < 3000 && ((/^mspaint$/i.test(front) && (drawAsk(ask) || aboutIt(ask, before(conv)))) || (drawAsk(ask) && /\b(?:in|on|with|using|open|launch|dans|avec|ouvre|sur) (?:(?:ms|microsoft|the) )?paint\b|الرسام/i.test(ask)));
let picture = svgToPng;
/** For the tests. */
export const setPaintDraw = (f: typeof svgToPng) => (picture = f);

type Seen = { ok: boolean; why?: string; x?: number; y?: number };
const pixels = async (file: string) => { const { createCanvas, loadImage } = (await import("@napi-rs/canvas")) as any, i = await loadImage(fs.readFileSync(file)), c = createCanvas(i.width, i.height).getContext("2d"); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height) as { data: Uint8ClampedArray; width: number; height: number }; };
/** How much of each colour is in a picture, a place out of a few. */
const colours = (i: { data: Uint8ClampedArray; width: number; height: number }) => { const n = new Map<number, number>(); let all = 0; for (let y = 1; y < i.height; y += 3) for (let x = 1; x < i.width; x += 3) { const k = (y * i.width + x) * 4, c = ((i.data[k] >> 3) << 10) | ((i.data[k + 1] >> 3) << 5) | (i.data[k + 2] >> 3); n.set(c, (n.get(c) ?? 0) + 1); all++; } return { n, all }; };
/** Is the drawing in the window: its large colours are seen there. The white of a sheet proves nothing. */
export async function isThere(window: string, made: string): Promise<boolean> {
  const want = colours(await pixels(made)), have = colours(await pixels(window)), big = [...want.n].filter(([c, n]) => n > want.all * 0.006 && c !== 0x7fff);
  const near = (c: number) => { let n = 0; for (const r of [-1, 0, 1]) for (const g of [-1, 0, 1]) for (const b of [-1, 0, 1]) n += have.n.get(c + (r << 10) + (g << 5) + b) ?? 0; return n; };
  return big.length > 0 && big.filter(([c]) => near(c) > have.all * 0.0015).length >= big.length * 0.6;
}
const SAY: Record<string, { did: (t: string) => string; not: string; no: string }> = {
  en: { did: (t) => `Drawn in Paint: **${t}**. Ctrl+Z there brings back what was before.`, not: "⚠️ The drawing is not seen on the sheet of Paint. Click once on the sheet, then ask me again.", no: "Nothing was drawn." },
  fr: { did: (t) => `Dessiné dans Paint : **${t}**. Ctrl+Z y remet ce qu'il y avait avant.`, not: "⚠️ Le dessin n'apparaît pas sur la feuille de Paint. Cliquez une fois sur la feuille, puis redemandez-moi.", no: "Rien n'a été dessiné." },
  ar: { did: (t) => `رسمت في الرسام: **${t}**. Ctrl+Z يعيد ما كان قبله.`, not: "⚠️ الرسم لا يظهر على ورقة الرسام. اضغط مرة على الورقة ثم اطلب مني من جديد.", no: "لم أرسم شيئا." },
};
/** null: it is not about the drawing, or the model gave none. */
export async function onPaint(w: ScreenWork, conv: string): Promise<{ text: string } | null> {
  const s = SAY[w.lang] ?? SAY.en, had = before(conv);
  const find = async () => { const [r] = await onPc({ steps: [{ do: "under" }] }, w.signal); return (r?.windows ?? []).find((x: Win) => /^mspaint$/i.test(x.program)); };
  if (w.online && !(await agreedFor("screen:paint", "drawing in Paint", "DRAW in Paint", `Your request goes to ${w.online}, whose model you chose.`, false, true))) return { text: s.no };
  w.say("Thinking of the drawing…");
  let plan: Plan | null = null;
  for (let i = 0; i < 2 && !plan; i++) {
    const text = String((await w.model(`${drawPrompt(w.ask, w.before, had)}${had ? "\n(Only when the user does not speak of a drawing at all, write just: NO)" : ""}`, null, 3000, []))?.text ?? "");
    if (had && /^\W*NO\b/.test(text)) return null;
    plan = planOf(text);
  }
  if (!plan || w.signal?.aborted) return null;
  if (!(await find())) {
    w.say("Opening Paint…");
    const o = await control_windows({ steps: [{ do: "open", what: "mspaint" }] }, w.signal);
    if (/^ERROR/.test(o.text)) return { text: o.text.split("\n")[0].replace(/^ERROR: /, "⚠️ ") };
    for (let i = 0; i < 12 && !(await find()); i++) await new Promise((r) => setTimeout(r, 500));
  }
  const win = await aim("mspaint", "DRAW a picture", plan.title || "a drawing", w.signal);
  if (typeof win === "string") return { text: /^ERROR/.test(win) ? win.split("\n")[0].replace(/^ERROR: /, "⚠️ ") : s.no };
  w.say("Drawing…");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "idara-draw-")), room = stepAside();
  try {
    const hand = async (steps: Array<Record<string, unknown>>) => { const r = (await onPc({ window: win.id, program: win.program, steps }, w.signal)) as Array<Seen & { elements?: Array<{ name: string; value: string }> }>, bad = r.find((x) => !x.ok); if (bad) throw new Error(bad.why || "Paint did not answer"); return r; };
    // The size of the sheet stands below it in Paint. What is selected has one too: the larger is the sheet.
    const read = await hand([{ do: "read" }]).catch(() => []), sizes = (read[0]?.elements ?? []).flatMap((e) => [...`${e.name} ${e.value ?? ""}`.replace(/[\u200e\u200f\u202a-\u202e]/g, "").matchAll(/(\d{2,5})\s*[×x]\s*(\d{2,5})\s*px/gi)]).map((m) => [Number(m[1]), Number(m[2])]).sort((a, b) => b[0] * b[1] - a[0] * a[1]);
    const [wide, high] = sizes[0] && sizes[0][0] >= 100 && sizes[0][1] >= 80 ? [Math.min(5000, sizes[0][0]), Math.min(5000, sizes[0][1])] : [1152, 720];
    const made = await picture(drawn(plan, wide, high));
    if (!made) throw new Error("the picture could not be made");
    const file = path.join(dir, "drawing.png"), look = path.join(dir, "look.png");
    fs.writeFileSync(file, made.png);
    const put = async () => { await hand([{ do: "put_picture", file }, { do: "wait", ms: 400 }]); return seen(); }, seen = async () => { await hand([{ do: "grab", file: look }]); return isThere(look, file); };
    let there = await put();
    if (!there) there = await put();
    // Esc lets go of what was put in; should it take it away, it is put in once more and stays selected.
    if (there) { await hand([{ do: "keys", keys: ["esc"] }, { do: "wait", ms: 250 }]); if (!(await seen())) there = await put(); }
    if (!there) return { text: s.not };
    last.set(conv, { plan, at: Date.now() });
    for (const k of [...last.keys()].slice(0, -20)) last.delete(k);
    return { text: s.did(plan.title || "…") };
  } catch (e: any) {
    if (w.signal?.aborted) return null;
    return { text: `⚠️ ${String(e?.message ?? e).slice(0, 300)}` };
  } finally { room(); fs.rmSync(dir, { recursive: true, force: true }); }
}
