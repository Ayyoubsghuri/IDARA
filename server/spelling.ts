/**
 * Arabic words that look wrong in a table that was read or typed, each with what it could be. Nothing is changed here: the user decides.
 * The words, their number of uses and the way to look for near words are those of ar-corrector (Bassel Kassem, MIT). Added for scans:
 * the letters a reader takes for one another, two words written as one, and the other words of the same table.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { DATA_DIR } from "./config.ts";

export interface Suspect { word: string; to: string[]; cells: Array<[number, number]> }

let words: Map<string, number> | null = null;
function known(): Map<string, number> {
  if (words) return words;
  words = new Map();
  for (const l of zlib.gunzipSync(fs.readFileSync(path.join(DATA_DIR, "spelling", "ar.txt.gz"))).toString("utf-8").split("\n")) {
    const [n, ...w] = l.split(" ");
    for (const x of w) words.set(x, Number(n));
  }
  return words;
}
const ABC = [..."ابتثجحخدذرزسشصضطظعغفقكلمنهويءآأؤإئةى"];
/** Letters that differ by their dots, or that are drawn nearly alike. */
const ALIKE = ["بتثنيئ", "جحخ", "دذ", "رز", "سش", "صض", "طظ", "عغ", "فق", "ةه", "ىيئ", "اأإآ", "وؤ", "كل", "زو", "رو", "حعم"];
const near = (a: string, b: string) => ALIKE.some((g) => g.includes(a) && g.includes(b));
const plain = (w: string) => w.replace(/[\u064b-\u0652\u0670\u0640]/g, "");
/** People write these one for the other: that is not a mistake to report. */
const loose = (w: string) => w.replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة$/, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
let loosely: Map<string, number> | null = null;
function used(w: string): number {
  const k = known();
  if (!loosely) {
    loosely = new Map();
    for (const [x, n] of k) { const l = loose(x); loosely.set(l, (loosely.get(l) ?? 0) + n); }
  }
  const n = (x: string) => loosely!.get(loose(x)) ?? 0;
  let best = n(w);
  // "وبالجماعة": what is written before the word counts for less.
  for (const p of ["و", "ف", "ب", "ك", "ل", "ال", "وال", "بال", "فال", "كال", "لل", "ولل"]) if (w.startsWith(p) && w.length - p.length >= 3) best = Math.max(best, Math.floor(n(w.slice(p.length)) / 20));
  // "الترتيبي", "جماعاتية": a known word with an ending.
  for (const p of ["ي", "ية", "ات", "ون", "ين", "ها", "هم", "نا"]) if (w.endsWith(p) && w.length - p.length >= 4) best = Math.max(best, Math.floor(n(w.slice(0, -p.length)) / 20));
  return best;
}
const WORD = /[\u0621-\u063a\u0640-\u0652\u0670]+/g;
export const NAMES = /(ال)?[اإأ]?سم|النسب|اللقب|\b(nom|pr[ée]nom|name|surname)\b/i;

/** The near words of ar-corrector (one letter more, less, other, or two that changed places) that exist, the most likely first. */
function nearWords(w: string, here: Map<string, number>, before = "", after = "", pairs?: Set<string>): Array<{ to: string; score: number }> {
  const k = known(), out = new Map<string, number>(), bare = (x: string) => x.replace(/^ال/, "");
  const met = (a: string, b: string) => !!a && !!b && !!pairs && (pairs.has(`${a} ${b}`) || pairs.has(`${a} ${bare(b)}`));
  const add = (x: string, bonus: number) => {
    if (x === w || x.length < 2 || loose(x) === loose(w)) return;
    const n = k.get(x) ?? 0, h = here.get(x) ?? 0;
    // A word of this same table is a better witness than any list.
    if (n < 5 && h < 2) return;
    const s = Math.log10(n + 1) + bonus + (h ? 1.5 + Math.min(1.5, Math.log2(h + 1) / 2) : 0) + (met(before, x) || met(x, after) ? 2.5 : 0);
    if (s > (out.get(x) ?? -9)) out.set(x, s);
  };
  for (let i = 0; i <= w.length; i++) {
    const a = w.slice(0, i), b = w.slice(i);
    if (b) add(a + b.slice(1), -0.3);
    if (b.length > 1) add(a + b[1] + b[0] + b.slice(2), 0.2);
    for (const c of ABC) {
      if (b) add(a + c + b.slice(1), near(c, b[0]) ? 1.6 : 0);
      add(a + c + b, 0);
    }
  }
  const list = [...out].map(([to, score]) => ({ to, score }));
  // Two words that lost their space: both must be common, or of this table.
  for (let i = 2; i <= w.length - 2 && w.length >= 7; i++) {
    const a = w.slice(0, i), b = w.slice(i), good = (x: string) => (here.get(x) ?? 0) * 60 + (k.get(x) ?? 0);
    if (a.length < 3 && !/^(بن|ام|أم|من|في|لا)$/.test(a)) continue;
    const x = good(a), y = good(b);
    // Two words written as one: the name after a common word may be in no list.
    if (x >= 100 && !y && a.startsWith("ال") && a.length >= 5 && b.length >= 5) { list.push({ to: `${a} ${b}`, score: Math.log10(x + 1) + a.length * 0.12 }); continue; }
    if (Math.max(x, y) < 100 || Math.min(x, y) < 1 || b.length < 3) continue;
    list.push({ to: `${a} ${b}`, score: Math.log10(x + 1) + Math.log10(y + 1) * 0.8 + (a.length + b.length) * 0.12 - 1 });
  }
  return list.sort((p, q) => q.score - p.score);
}

/** The words to look at in a table (its first row holds the names of the columns). keep = the words the user left as they are. */
export function suspects(rows: unknown[][], keep: string[] = []): Suspect[] {
  const here = new Map<string, number>(), pairs = new Map<string, number>(), at = new Map<string, { cells: Array<[number, number]>; before: string; after: string; names: boolean }>();
  const left = new Set(keep), head = rows[0] ?? [];
  const cells = rows.slice(0, 5000).flatMap((r, i) => r.map((v, c) => ({ i, c, w: typeof v === "string" ? [...v.matchAll(WORD)].map((m) => m[0]) : [] })));
  for (const { w } of cells) w.forEach((x, n) => {
    here.set(plain(x), (here.get(plain(x)) ?? 0) + 1);
    if (n) { const p = `${plain(w[n - 1])} ${plain(x)}`; pairs.set(p, (pairs.get(p) ?? 0) + 1); }
  });
  const often = new Set([...pairs].filter(([, n]) => n > 1).map(([p]) => p));
  for (const { i, c, w } of cells) w.forEach((x, n) => {
    if (left.has(x) || left.has(`${x}@${i}:${c}`) || plain(x).length < 3) return;
    const o = at.get(x);
    if (o) { if (!o.cells.some(([a, b]) => a === i && b === c)) o.cells.push([i, c]); return; }
    at.set(x, { cells: [[i, c]], before: plain(w[n - 1] ?? ""), after: plain(w[n + 1] ?? ""), names: i > 0 && NAMES.test(String(head[c] ?? "")) });
  });
  const out: Suspect[] = [];
  for (const [raw, o] of at) {
    const w = plain(raw), n = used(w), h = here.get(w) ?? 0;
    if (n >= 40) continue;
    const list = nearWords(w, here, o.before, o.after, often).slice(0, 4);
    if (!list.length) continue;
    const best = list[0], weight = Math.max(...best.to.split(" ").map((x) => (known().get(x) ?? 0) + (here.get(x) ?? 0) * 100));
    // A rare word is only doubtful beside a much more common one; a name of a person needs still more.
    if (n >= 3 && weight < n * 200) continue;
    if (o.names && best.score < 4.2) continue;
    if (best.score < 2.2 || (h >= 4 && best.score < 3)) continue;
    out.push({ word: raw, to: list.filter((x) => x.score > best.score - 2.5).slice(0, 3).map((x) => x.to), cells: o.cells });
  }
  return out.slice(0, 300);
}

/** One word of a cell takes the place of another, whole words only. */
export const swap = (s: string, word: string, to: string) => s.replace(WORD, (m) => (m === word ? to : m));
