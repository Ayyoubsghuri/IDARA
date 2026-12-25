/**
 * Scanned pages are read by PaddleOCR-VL 1.8 (PaddlePaddle, Apache 2.0), on this computer. Docling says where each text and each
 * table of the page is; PaddleOCR-VL reads them one by one. What it reads is kept with the page (docling.ts): read once.
 */
import fs from "node:fs";
import path from "node:path";
import { STATE } from "./config.ts";
import { type Crop, dropScanner, fetchScanner, readCrops, scannerHere } from "./darija.ts";
import type { PdfBlock, PdfPage } from "./docling.ts";

const OFF = path.join(STATE, "scan-off");
/** Without a graphics card a page takes about a minute: in a longer file only the tables are read again. */
const PAGES_WITHOUT_CARD = 6;
export const SCAN_MODEL = "PaddleOCR-VL 1.8";

let step = "", error = "", installing: Promise<void> | null = null, failedAt = 0;
export function scanState() {
  const m = scannerHere();
  return { status: !m.possible ? "unsupported" : fs.existsSync(OFF) ? "off" : installing ? "installing" : m.here ? "ready" : "no", step, error };
}
/** Scans are read with it: it is here, or it will be downloaded for the first one. After a failure the next try waits a little. */
export const scanOn = () => ["ready", "no", "installing"].includes(scanState().status) && Date.now() - failedAt > 10 * 60_000;
export function installScan(onStatus?: (s: string) => void): Promise<void> {
  fs.rmSync(OFF, { force: true });
  failedAt = 0;
  if (scannerHere().here) return Promise.resolve();
  installing ??= fetchScanner((s) => { step = s; onStatus?.(s); }).then(() => { error = ""; }, (e) => { error = e instanceof Error ? e.message : String(e); throw e; }).finally(() => { installing = null; step = ""; });
  installing.catch(() => {});
  return installing;
}
export async function removeScan() {
  if (installing) throw new Error("it is being installed: try again when it is finished");
  await dropScanner();
  fs.mkdirSync(STATE, { recursive: true });
  fs.writeFileSync(OFF, "");
}

const AR = /[\u0600-\u06ff]/;
const SUPER: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³" };
/** The few formula marks it writes around "m²" or "%", the spaces, the lines of one paragraph. */
const plain = (s: string) => s.replace(/\$\s*\^\s*\{?\s*([0-3])\s*\}?\s*\$/g, (_, n) => SUPER[n]).replace(/\\\(\s*([\d\s.,]+)\s*(\\?%)?\s*\\\)|\$\s*([\d\s.,]+)\s*(\\?%)?\s*\$/g, (_, a, b, c, d) => `${(a ?? c).trim()}${b || d ? "%" : ""}`).replace(/\\%/g, "%").replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff\u0640]/g, "").replace(/\s+/g, " ").trim();
/** The same words without end: the model lost its place. */
const loops = (s: string) => /(.{2,60}?)(?:\s*\1){7,}/su.test(s.slice(0, 20_000));

/** <fcel> a cell, <ecel> an empty one, <lcel> joined with its left, <ucel> with the one above, <xcel> with both, <nl> the end of a row. */
export function tableOf(text: string): { rows: string[][]; joined: Array<[number, number, number, number]> } | null {
  const marks: string[][] = [[]], rows: string[][] = [[]];
  for (const m of text.matchAll(/<(fcel|ecel|lcel|ucel|xcel|nl)>([^<]*(?:<(?!(?:fcel|ecel|lcel|ucel|xcel|nl)>)[^<]*)*)/g)) {
    if (m[1] === "nl") { marks.push([]), rows.push([]); continue; }
    marks.at(-1)!.push(m[1]);
    rows.at(-1)!.push(plain(m[2]));
  }
  while (rows.length && !rows.at(-1)!.length) rows.pop(), marks.pop();
  const wide = Math.max(0, ...rows.map((r) => r.length));
  if (rows.length < 2 || wide < 2 || rows.some((r) => !r.length)) return null;
  rows.forEach((r, i) => { while (r.length < wide) r.push(""), marks[i].push("ecel"); });
  const joined: Array<[number, number, number, number]> = [];
  for (let r = 0; r < rows.length; r++) for (let c = 0; c < wide; c++) {
    if (marks[r][c] !== "fcel" && marks[r][c] !== "ecel") continue;
    let w = 1, h = 1;
    while (c + w < wide && marks[r][c + w] === "lcel") w++;
    while (r + h < rows.length && marks[r + h][c] === "ucel") h++;
    if (w * h < 2) continue;
    joined.push([r, c, h, w]);
    for (let i = r; i < r + h; i++) for (let k = c; k < c + w; k++) rows[i][k] = rows[r][c];
  }
  return { rows, joined };
}

const digits = (s: string) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/\D/g, "");
const key = (s: string) => s.replace(/[\s.,;:()\-–—_%]/g, "").toLowerCase();
/** What was read takes the place of the first reading, when it can be trusted. */
export function take(b: PdfBlock, text: string, whole: boolean): boolean {
  if (!whole || loops(text)) return false;
  if (b.type !== "table") {
    const t = plain(text.replace(/<[a-z_|/]+>/gi, " ")), before = b.text ?? "";
    if (!t || t.length < before.length * 0.5 || t.length > before.length * 3 + 60) return false;
    // The mark of a line of a list is kept apart.
    b.text = b.mark && t.startsWith(b.mark) ? t.slice(b.mark.length).trim() : t;
    return true;
  }
  const t = tableOf(text), old = b.rows ?? [];
  if (!t || t.rows.length < old.length * 0.6) return false;
  const flipped = { rows: t.rows.map((r) => [...r].reverse()), joined: t.joined.map(([r, c, h, w]) => [r, t.rows[0].length - c - w, h, w] as [number, number, number, number]) };
  // An Arabic table begins at the right: as the first reading had it, else by its letters.
  const alike = (g: string[][]) => g.reduce((n, r, i) => n + r.filter((x, k) => x && key(x) === key(old[i]?.[k] ?? "")).length, 0);
  const a = alike(t.rows), z = alike(flipped.rows), words = t.rows.flat().filter((x) => /\p{L}/u.test(x));
  const now = a !== z ? (z > a ? flipped : t) : words.filter((x) => AR.test(x)).length * 2 > words.length ? flipped : t;
  const same = old.length === now.rows.length && old[0]?.length === now.rows[0].length;
  // Two readers, one figure: where they differ, somebody must look at the paper.
  b.doubt = same ? now.rows.flatMap((r, i) => r.flatMap((x, k) => { const [n, o] = [digits(x), digits(old[i][k])]; return n && o && n !== o ? [[i, k, old[i][k]] as [number, number, string]] : []; })) : [];
  if (!same) b.cols = null;
  const top = now.joined.filter(([r]) => r === 0).map(([, , h]) => h), heads = Math.min(3, now.rows.length - 1, Math.max(1, ...top));
  b.heads = same && b.heads?.length ? b.heads : Array.from({ length: heads }, (_, i) => i);
  b.rows = now.rows;
  b.joined = now.joined;
  return true;
}

/** Is this page still to be read by PaddleOCR-VL? */
export const waits = (pg: PdfPage) => pg.blocks.some((b) => b.crop);
/** Reads the texts and the tables of these pages; save is called for each page that is done. */
export async function readScans(pages: PdfPage[], name: string, save: (pg: PdfPage) => void, onStatus?: (s: string) => void, signal?: AbortSignal): Promise<void> {
  const of = new Map<string, { b: PdfBlock; pg: PdfPage }>(), total = pages.length;
  for (const pg of pages) for (const b of pg.blocks) if (b.crop) of.set(b.crop, { b, pg });
  let asked = new Set<string>();
  const finish = (pg: PdfPage) => {
    if (pg.blocks.some((b) => b.crop && asked.has(b.crop))) return;
    for (const b of pg.blocks) if (b.crop) fs.rmSync(b.crop, { force: true }), delete b.crop;
    pg.by = SCAN_MODEL;
    save(pg);
  };
  try {
    if (!scannerHere().here) await installScan((s) => onStatus?.(s));
    await readCrops((onCard) => {
      const list: Crop[] = [...of].filter(([f, { b }]) => fs.existsSync(f) && (onCard || total <= PAGES_WITHOUT_CARD || b.type === "table")).map(([file, { b }]) => ({ file, table: b.type === "table" }));
      asked = new Set(list.map((c) => c.file).filter((f) => of.get(f)!.b.crop));
      for (const pg of pages) if (waits(pg)) finish(pg);
      return list;
    }, (s) => onStatus?.(s), (c, text, whole, done, all) => {
      const { b, pg } = of.get(c.file)!;
      if (take(b, text, whole)) b.read = true;
      asked.delete(c.file);
      finish(pg);
      onStatus?.(`${SCAN_MODEL} reads ${name}: ${Math.floor((100 * done) / all)}% (page ${pg.page})`);
    }, signal);
  } catch (e) {
    if (!signal?.aborted) failedAt = Date.now(), error = e instanceof Error ? e.message : String(e);
    throw e;
  }
}
