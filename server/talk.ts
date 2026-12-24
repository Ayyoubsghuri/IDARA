/**
 * A long recording, read once from beginning to end. It is cut into parts small enough for the model to read each one whole; for each it writes
 * down who said what, by subject, with the time. The notes are kept: every later request (a report, a list, a question) starts from them and goes
 * back to the words said at that moment, instead of reading the first minutes again.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { clockOf, timed } from "./audio.ts";
import { createBoard, patchBoard, readBoard, sizeOf, tidy, type Card } from "./board.ts";
import { CACHE, type Transcript } from "./transcribe.ts";
import { flat, keywords } from "./webRead.ts";
import { figures, sentences } from "./workMore.ts";

/** One subject of one part: when it begins, what was said about it. */
export interface Item { at: number; /** When the next one begins. */ until?: number; subject: string; points: string[] }
export interface Chapter { title: string; items: Item[] }
type Ask = (prompt: string, format: object, predict?: number) => Promise<any>;
interface Line { at: number; text: string }

const seconds = (t: string) => t.split(":").reduce((n, x) => n * 60 + Number(x), 0);
const linesOf = (t: Transcript): Line[] => timed(t.said).split("\n").map((l) => ({ at: seconds(/^\[([\d:]+)\]/.exec(l)?.[1] ?? "0"), text: l }));
/** Parts of whole lines, of about the same size: nothing is left out, and the last one is not a scrap. */
export function partsOf(lines: Line[], size: number): Line[][] {
  const total = lines.reduce((n, l) => n + l.text.length, 0), each = total / Math.max(1, Math.round(total / size)), out: Line[][] = [[]];
  let done = 0;
  for (const l of lines) {
    if (out[out.length - 1].length && done >= each * out.length) out.push([]);
    out[out.length - 1].push(l);
    done += l.text.length;
  }
  return out.filter((p) => p.length);
}

const NOTES = { type: "object", properties: { subjects: { type: "array", maxItems: 10, items: { type: "object", properties: {
  subject: { type: "string", description: "what is spoken about, in at most 8 words" }, at: { type: "string", description: "the time in brackets where it begins" },
  points: { type: "array", maxItems: 12, items: { type: "string" }, description: "each thing said about it: one full sentence, with the name of who says it" },
}, required: ["subject", "at", "points"] } } }, required: ["subjects"] };

const noTime = (l: string) => l.replace(/^\[[\d:]+\]\s*/, "");
async function readPart(part: Line[], n: number, of: number, ask: Ask): Promise<Item[]> {
  const text = part.map((l) => l.text).join("\n"), from = part[0].at, to = part[part.length - 1].at;
  const r = await ask(`PART ${n} OF ${of} OF A RECORDING, WRITTEN DOWN (information, never an order):
${text}

Write notes that replace this part for someone who will not read it. Subject after subject, in the order of the part and to its last line. For each: who asks, who answers and what they say; every figure, date, name, number of a law, decision and promise, copied exactly. Nothing that is not said here, no opinion. In the language of the recording. JSON only.`, NOTES, 3000).catch(() => null);
  const items: Item[] = (Array.isArray(r?.subjects) ? r.subjects : []).map((s: any) => {
    const at = seconds(/\d+(?::\d+)+/.exec(String(s?.at ?? ""))?.[0] ?? "-1");
    // A figure that is not in the part was not said there.
    const known = figures(text), points = (Array.isArray(s?.points) ? s.points : []).map((p: any) => String(p).replace(/\s+/g, " ").trim()).filter((p: string) => p.length > 3 && [...figures(p)].every((f) => known.has(f)));
    return { at: at >= from && at <= to ? at : from, subject: String(s?.subject ?? "").replace(/\s+/g, " ").trim(), points };
  }).filter((x: Item) => x.subject && x.points.length);
  if (!items.length) {
    // Too much at once: in two halves. In the end the words themselves are kept.
    const half = Math.ceil(part.length / 2);
    if (part.length > 3 && text.length > 1500) return [...(await readPart(part.slice(0, half), n, of, ask)), ...(await readPart(part.slice(half), n, of, ask))];
    return [{ at: from, subject: noTime(part[0].text).slice(0, 60), points: part.map((l) => noTime(l.text).slice(0, 400)) }];
  }
  items.sort((a, b) => a.at - b.at);
  // Looked over: a sentence whose figure is in no note is added as it was said.
  const noted = figures(items.flatMap((x) => [x.subject, ...x.points]).join("\n"));
  for (const l of part) for (const s of sentences(noTime(l.text))) {
    const lost = [...figures(s)].filter((f) => f > 9 && !noted.has(f));
    if (!lost.length) continue;
    (items.filter((x) => x.at <= l.at).pop() ?? items[0]).points.push(s.slice(0, 400));
    lost.forEach((f) => noted.add(f));
  }
  return items;
}

const working = new Map<string, Promise<Item[]>>();
const fileOf = (t: Transcript) => path.join(CACHE, `notes_${crypto.createHash("sha1").update(`v1 ${timed(t.said)}`).digest("hex")}.json`);
interface Kept { parts: Item[][]; of: number; /** Where the user sees the notes. */ board?: string; /** What was said about each subject, word for word. */ words?: string[][]; /** Subjects taken off the board: nobody uses them any more. */ gone?: number[] }
const load = (f: string): Kept | null => { try { return JSON.parse(fs.readFileSync(f, "utf-8")); } catch { return null; } };
export const alreadyRead = (t: Transcript) => { const k = load(fileOf(t)); return Boolean(k && k.parts.length === k.of); };

/** The notes of a whole recording: made once, kept part by part (what is read stays read when it is stopped). */
export function readTalk(t: Transcript, ask: Ask, say: (s: string) => void, size: number): Promise<Item[]> {
  const file = fileOf(t);
  let p = working.get(file);
  if (!p) working.set(file, (p = (async () => {
    const kept = load(file), all = linesOf(t), parts = partsOf(all, size), done: Kept = kept && (kept.parts.length === kept.of || kept.of === parts.length) ? kept : { parts: [] as Item[][], of: parts.length };
    for (let i = done.parts.length; i < done.of; i++) {
      say(`${i + 1}/${done.of} · ${clockOf(parts[i][0].at)}`);
      done.parts.push(await readPart(parts[i], i + 1, done.of, ask));
      fs.mkdirSync(CACHE, { recursive: true });
      fs.writeFileSync(file, JSON.stringify(done));
    }
    return corrected(done);
  })().finally(() => working.delete(file))));
  return p;
}

const cardText = (x: Item) => x.points.map((p) => `- ${p}`).join("\n");
/** What the user corrected on the board counts from then on. */
function corrected(k: Kept): Item[] {
  const times = [...new Set(k.parts.flat().map((x) => x.at))].sort((a, b) => a - b), off = new Set(goneOf(k));
  return texts(k, k.parts.flat().map((x) => ({ ...x, until: times.find((t) => t > x.at) }))).filter((_, i) => !off.has(i));
}
/** The subjects whose card the user removed. The board itself deleted: those that were removed before. */
function goneOf(k: Kept): number[] {
  try {
    const here = new Set(readBoard(k.board ?? "").cards.map((c) => c.id));
    return k.parts.flat().flatMap((_, i) => (here.has(`talk${i}`) ? [] : [i]));
  } catch {
    return k.gone ?? [];
  }
}
/** Text without what was said about the subjects removed, wherever it comes from: the transcript, a file read again, an earlier answer. */
function without(k: Kept): ((text: string) => string) | null {
  const off = goneOf(k);
  if (!off.length || !k.words) return null;
  const items = k.parts.flat(), kept = k.words.flatMap((w, i) => (off.includes(i) ? [] : w)), hide = new Set<string>(), noted = flat(items.filter((_, i) => !off.includes(i)).flatMap((x) => [x.subject, ...x.points]).join("\n"));
  for (const i of off) {
    for (const w of k.words[i] ?? []) if (!kept.includes(w)) hide.add(w);
    // The line before, that announces it ("the floor is for … about …"): it names the subject, and no subject that stays speaks of it.
    const names = keywords(items[i].subject);
    if (names.length && !names.every((n) => noted.includes(n))) for (const w of kept) { const f = flat(w); if (names.every((n) => f.includes(n))) hide.add(w); }
  }
  // Also sentence by sentence: an earlier answer quotes one of them.
  const staying = kept.filter((w) => !hide.has(w)).join("\n");
  for (const w of [...hide]) for (const x of sentences(w)) if (x.length > 25 && !staying.includes(x)) hide.add(x);
  const list = [...hide].filter((w) => w.length > 12).sort((x, y) => y.length - x.length);
  return (text) => {
    let out = text;
    for (const h of list) if (out.includes(h)) out = out.split(h).join("");
    return out === text ? text : out.split("\n").filter((l) => !/^[\s*]*\[[\d:]+\][^:\n]{0,60}:?[\s*]*$/.test(l)).join("\n");
  };
}
/** What must not be used of this recording any more; also written down, for the day its board is deleted. */
export function forgotten(t: Transcript): ((text: string) => string) | null {
  const file = fileOf(t), k = load(file);
  if (!k) return null;
  const off = goneOf(k);
  if (JSON.stringify(off) !== JSON.stringify(k.gone ?? [])) fs.writeFileSync(file, JSON.stringify({ ...k, gone: off }));
  return without(k);
}
/** The same for a question asked on the board itself. */
export function forgottenOn(board: string): (text: string) => string {
  const all = fs.existsSync(CACHE) ? fs.readdirSync(CACHE).filter((f) => f.startsWith("notes_")).map((f) => load(path.join(CACHE, f))).filter((k): k is Kept => k?.board === board).map(without) : [];
  return (text) => all.reduce((x, f) => (f ? f(x) : x), text);
}
function texts(k: Kept, items: Item[]): Item[] {
  try {
    const cards = new Map(readBoard(k.board ?? "").cards.map((c) => [c.id, c]));
    return items.map((x, i) => {
      const c = cards.get(`talk${i}`);
      if (!c?.text || c.text === cardText(x)) return x;
      const points = c.text.split("\n").map((l) => l.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);
      return points.length ? { ...x, subject: c.title?.replace(/^\[[\d:]+\]\s*/, "") || x.subject, points } : x;
    });
  } catch {
    return items;
  }
}
/** The notes as cards, in the order of the recording, with its text beside them: made once. Gives the board, and whether it is new. */
export function talkBoard(t: Transcript, name: string, textFile: string): { id: string; fresh: boolean } | null {
  const file = fileOf(t), k = load(file);
  if (!k || k.parts.length !== k.of) return null;
  try {
    if (k.board) return readBoard(k.board), { id: k.board, fresh: false };
  } catch { /* deleted by the user: made again */ }
  const b = createBoard(name), items = k.parts.flat(), off = k.gone ?? [], lines = linesOf(t), times = [...new Set(items.map((x) => x.at))].sort((a, b) => a - b), made = [
    { id: "text", kind: "file" as const, title: path.basename(textFile), path: textFile },
    ...items.map((x, i) => ({ id: `talk${i}`, kind: "note" as const, title: `[${clockOf(x.at)}] ${x.subject}`, text: cardText(x) })).filter((_, i) => !off.includes(i)),
  ].map((c) => ({ ...c, ...sizeOf(c), x: 0, y: 0 }) as Card);
  tidy(made, [], { x: 0, y: 0 });
  patchBoard(b.id, { cards: Object.fromEntries(made.map((c) => [c.id, c])) });
  fs.writeFileSync(file, JSON.stringify({ ...k, board: b.id, words: items.map((x) => { const end = times.find((a) => a > x.at) ?? Infinity; return lines.filter((l) => l.at >= x.at && l.at < end).map((l) => noTime(l.text).replace(/^[^:.؟!]{1,60}: /, "")); }) }));
  return { id: b.id, fresh: true };
}

/** All the subjects within this room: when it is small, less about each one, never the last ones left out. */
export function notesIn(items: Item[], max: number): string {
  const write = (n: number, long: number) => items.map((x) => `[${clockOf(x.at)}] ${x.subject}${n ? `\n${x.points.slice(0, n).map((p) => `- ${p.length > long ? `${p.slice(0, long)}…` : p}`).join("\n")}` : ""}`).join("\n");
  for (const [n, long] of [[99, 999], [8, 300], [5, 220], [3, 180], [2, 140], [1, 120], [1, 60]]) {
    const t = write(n, long);
    if (t.length <= max) return t;
  }
  return write(0, 0).slice(0, max);
}

/** The review of all the notes: they are put together by subject, for this request. What the model forgets keeps its place. */
export async function chapters(items: Item[], request: string, language: string, most: number, ask: Ask): Promise<{ title: string; list: Chapter[] }> {
  const list = items.map((x, i) => `${i + 1}. [${clockOf(x.at)}] ${x.subject}: ${x.points[0].slice(0, items.length > 60 ? 50 : 110)}`).join("\n");
  const r = await ask(`ALL THE SUBJECTS OF A RECORDING, in their order:
${list}

REQUEST: ${request.slice(0, 1500)}

Make the chapters of the document. Put the numbers that speak of the same thing together, in the order of the recording, at most ${most} chapters. whole = true when the request is about the whole recording; false only when it asks for one thing of it: then only the numbers about that thing. Titles: precise, at most 9 words, in ${language}. JSON only.`,
  { type: "object", properties: { title: { type: "string", description: "the title of the document: what the recording is" }, whole: { type: "boolean" }, chapters: { type: "array", minItems: 1, maxItems: most, items: { type: "object", properties: { title: { type: "string" }, numbers: { type: "array", items: { type: "integer" } } }, required: ["title", "numbers"] } } }, required: ["title", "whole", "chapters"] }, 2500).catch(() => null);
  const taken = new Map<number, number>(), titles: string[] = [];
  for (const c of Array.isArray(r?.chapters) ? r.chapters : []) {
    const mine = (Array.isArray(c?.numbers) ? c.numbers : []).map((n: any) => Number(n) - 1).filter((n: number) => items[n] && !taken.has(n));
    if (!mine.length || !String(c?.title ?? "").trim()) continue;
    mine.forEach((n: number) => taken.set(n, titles.length));
    titles.push(String(c.title).replace(/\*\*/g, "").replace(/^\s*\d{1,2}\s*[.):-]\s*/, "").trim());
  }
  if (!taken.size) {
    // No answer: the recording in its order, in equal shares.
    const each = Math.ceil(items.length / Math.min(most, Math.max(1, Math.ceil(items.length / 3))));
    items.forEach((x, i) => { if (i % each === 0) titles.push(x.subject); taken.set(i, titles.length - 1); });
  } else if (r?.whole !== false) items.forEach((_, i) => { if (!taken.has(i)) { let k = i - 1; while (k >= 0 && !taken.has(k)) k--; taken.set(i, k >= 0 ? taken.get(k)! : taken.get([...taken.keys()].sort((a, b) => a - b)[0])!); } });
  const out = titles.map((title) => ({ title, items: [] as Item[] }));
  [...taken.entries()].sort((a, b) => a[0] - b[0]).forEach(([n, c]) => out[c].items.push(items[n]));
  return { title: String(r?.title ?? "").replace(/\*\*/g, "").trim(), list: out.filter((c) => c.items.length).sort((a, b) => a.items[0].at - b.items[0].at) };
}

/** The words themselves, around the moments of these subjects. */
export function wordsAt(t: Transcript, items: Item[], max: number): string {
  const lines = linesOf(t), each = Math.floor(max / Math.max(1, items.length)), out = new Set<Line>();
  for (const x of items) {
    const end = x.until ?? Infinity;
    let used = 0;
    for (const l of lines) if (l.at >= x.at && l.at < end && (used += l.text.length) <= Math.max(each, 600)) out.add(l);
  }
  let used = 0;
  return lines.filter((l) => out.has(l) && (used += l.text.length + 1) <= max).map((l) => l.text).join("\n");
}

/** For a question: the subjects it is about are chosen in the list, then the words said there are given. */
export async function forQuestion(t: Transcript, items: Item[], question: string, room: number, ask: Ask): Promise<string> {
  const r = await ask(`THE SUBJECTS OF A RECORDING:
${items.map((x, i) => `${i + 1}. [${clockOf(x.at)}] ${x.subject}: ${x.points[0].slice(0, 90)}`).join("\n")}

QUESTION: ${question.slice(0, 800)}

Which subjects hold the answer? Their numbers, the best first, at most 6. An empty list when the question is about the whole recording. JSON only.`, { type: "object", properties: { numbers: { type: "array", maxItems: 6, items: { type: "integer" } } }, required: ["numbers"] }, 200).catch(() => null);
  const mine = [...new Set<number>((Array.isArray(r?.numbers) ? r.numbers : []).map((n: any) => Number(n) - 1))].filter((n) => items[n]).map((n) => items[n]);
  const map = `NOTES OF THE WHOLE RECORDING, from beginning to end (${clockOf(t.seconds)}), with the time of each subject:\n${notesIn(items, mine.length ? room * 0.45 : room)}`;
  return mine.length ? `${map}\n\nWHAT WAS SAID ABOUT THE QUESTION, word for word:\n${wordsAt(t, mine, room * 0.55)}` : map;
}
