/**
 * The phone of the user. Off until it is switched on in the settings.
 *
 * It does not reach the server of the window: it has its own door (TLS, the certificate of this computer, known to the
 * phone by its fingerprint) with only what is listed in `routes`. A phone gets in with a code shown once on this screen,
 * and a yes given here. Only computers of the home network (or of a private network such as Tailscale) are answered.
 */
import crypto from "node:crypto";
import dgram from "node:dgram";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import os from "node:os";
import path from "node:path";
import { DATA_DIR, OUT, STATE, UPLOADS, WORK } from "../config.ts";
import { receiveUpload } from "../files.ts";
import { signApk } from "./apk.ts";
import { makeOwn, pemOf, printOf, type Own } from "./cert.ts";

interface Phone { id: string; name: string; hash: string; at: number; seen: number }
interface Kept { on: boolean; port: number; own: Own; app: Own; phones: Phone[]; programs: boolean; prefs: Record<string, unknown> }
interface Note { n: number; kind: "done" | "ask" | "file" | "chat"; title: string; text: string; chat?: string; file?: string; for?: string }
interface Said { role: "user" | "assistant"; text: string; files: string[]; sent?: string[]; state?: "working" | "done" | "stopped" | "error"; doing?: string }
interface Asked { id: string; title: string; detail: string; danger: boolean; words: boolean; choices: string[] }
interface Chat { id: string; title: string; at: number; messages: Said[]; rev: number; model?: string; ask?: Asked | null; stop?: AbortController }

export const PHONE_FILE = path.resolve(process.env.ORDO_PHONE_FILE || path.join(os.homedir(), ".ordo-phone.json"));
const CHATS_FILE = path.join(STATE, "phone-chats.json");
const FIRST_PORT = Number(process.env.ORDO_PHONE_PORT || 37322), MAX_FILE = 500 * 1024 * 1024;

const sha = (s: string) => crypto.createHash("sha256").update(s).digest("base64url");
const secret = (n = 32) => crypto.randomBytes(n).toString("base64url");
const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const line = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]+/g, " ").trim().slice(0, n);

let kept: Kept | null = null;
function load(): Kept {
  if (kept) return kept;
  try {
    kept = JSON.parse(fs.readFileSync(PHONE_FILE, "utf-8"));
  } catch {
    /* the first time */
  }
  if (!kept?.own?.key || !kept.app?.key) kept = { on: false, port: FIRST_PORT, own: makeOwn("IDARA"), app: makeOwn("IDARA for this computer"), phones: [], programs: false, prefs: {} };
  return kept!;
}
function save() {
  const part = `${PHONE_FILE}.part`;
  fs.writeFileSync(part, JSON.stringify(load()), { mode: 0o600 });
  fs.renameSync(part, PHONE_FILE);
}

// ------------------------------------------------------------------ the network
/** The addresses of this computer on private networks. */
function addresses(): string[] {
  if (process.env.ORDO_PHONE_ADDRESS) return [process.env.ORDO_PHONE_ADDRESS]; // for the test
  const all = Object.entries(os.networkInterfaces()).flatMap(([name, l]) => (l ?? []).filter((a) => a.family === "IPv4" && !a.internal && isPrivate(a.address)).map((a) => ({ a: a.address, last: /virtual|vethernet|vmware|docker|wsl|hyper-v|vbox|loopback/i.test(name) })));
  return all.sort((x, y) => Number(x.last) - Number(y.last)).map((x) => x.a).slice(0, 6);
}
export function isPrivate(raw: string | undefined): boolean {
  const ip = String(raw ?? "").replace(/^::ffff:/, "");
  const [a, b] = ip.split(".").map(Number);
  if (/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127);
  return ip === "::1" || /^f[cd][0-9a-f]{2}:/i.test(ip) || /^fe[89ab][0-9a-f]:/i.test(ip);
}

// ------------------------------------------------------------------ wrong tries
const wrong = new Map<string, { n: number; since: number }>();
const shut = (ip: string) => { const w = wrong.get(ip); return Boolean(w && w.n >= 15 && Date.now() - w.since < 600_000); };
function failed(ip: string) {
  const w = wrong.get(ip), now = Date.now();
  if (!w || now - w.since > 600_000) wrong.set(ip, { n: 1, since: now });
  else w.n++, (w.since = now);
  if (wrong.size > 500) wrong.delete(wrong.keys().next().value!);
}

// ------------------------------------------------------------------ joining a phone
interface Joining { hash: string; code: string; until: number; tries: number; ask?: { id: string; name: string; number: string; ip: string; done: (yes: boolean) => void; answer: Promise<boolean> } }
let joining: Joining | null = null;
const open = () => (joining && joining.until > Date.now() ? joining : (joining = null));

// ------------------------------------------------------------------ what the phone is told
const notes: Note[] = [];
/** A new start of IDARA counts from the clock: a phone that was connected before does not wait for old numbers. */
let count = Date.now();
const waiting = new Set<() => void>(), window_ = new Set<http.ServerResponse>();
const wake = () => { for (const f of [...waiting]) f(); };
function tell(n: Omit<Note, "n">) {
  if (!kept?.phones.length) return;
  notes.push({ ...n, title: line(n.title, 120), text: line(n.text, 300), n: ++count });
  if (notes.length > 60) notes.shift();
  wake();
}
/** Waits until `ready` gives something, the time is over, or the phone is gone. */
async function until<T>(req: http.IncomingMessage, ms: number, ready: () => T | null): Promise<T | null> {
  const end = Date.now() + ms;
  let gone = false;
  req.socket.once("close", () => { gone = true; wake(); });
  for (;;) {
    const got = ready();
    if (got !== null || gone || Date.now() >= end) return got;
    await new Promise<void>((ok) => {
      const f = () => { clearTimeout(t); waiting.delete(f); ok(); };
      const t = setTimeout(f, end - Date.now());
      waiting.add(f);
    });
  }
}
/** The window of IDARA is told that a file came from the phone. */
function tellWindow(e: Record<string, unknown>) {
  for (const r of window_) r.write(`data: ${JSON.stringify(e)}\n\n`);
}

/** Electron, when IDARA runs in it: a notification of the computer, and no sleep while the phone waits (electron/desk.mjs). */
const outside = () => (globalThis as any).ordoDesk as { news(n: { title: string; text: string; always?: boolean }): void; awake(on: boolean): void } | undefined;

/** The window finished a work, or waits for an answer: said by the computer and on the phone. */
export const phoneNews = {
  asks: (title: string) => (outside()?.news({ title: "IDARA is waiting for you", text: line(title, 200) }), tell({ kind: "ask", title: "IDARA is waiting for you", text: title })),
  done: (d: { ask: string; ok: boolean; files: string[]; seconds: number }) => {
    if (d.seconds < 15) return;
    const title = d.ok ? (d.files.length ? `Ready: ${path.basename(d.files[d.files.length - 1])}` : "IDARA has finished") : "IDARA stopped before the end";
    outside()?.news({ title, text: line(d.ask, 200) });
    tell({ kind: "done", title, text: d.ask, ...(d.ok && d.files.length ? { file: d.files[d.files.length - 1] } : {}) });
  },
};

// ------------------------------------------------------------------ files
/** A file the phone may take: a finished work or a file sent to IDARA, nothing else of this computer. */
function mayTake(p: unknown): string | null {
  const full = path.resolve(WORK, String(p ?? ""));
  if (String(p ?? "").includes("\0") || full.slice(WORK.length).split(/[\\/]/).some((x) => x.startsWith("."))) return null;
  try {
    const real = fs.realpathSync(full);
    const inside = [OUT, UPLOADS].some((d) => fs.existsSync(d) && real.startsWith(fs.realpathSync(d) + path.sep));
    return inside && fs.statSync(real).isFile() ? real : null;
  } catch {
    return null;
  }
}
const relOf = (p: string) => path.relative(WORK, p).split(path.sep).join("/");
function recent() {
  const out: { path: string; name: string; size: number; at: number }[] = [];
  const walk = (dir: string, deep: number) => {
    for (const e of fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : []) {
      if (e.name.startsWith(".") || out.length > 3000) continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) deep && walk(p, deep - 1);
      else if (e.isFile()) { const s = fs.statSync(p); out.push({ path: relOf(p), name: e.name, size: s.size, at: s.mtimeMs }); }
    }
  };
  walk(OUT, 2);
  return out.sort((a, b) => b.at - a.at).slice(0, 80);
}

// ------------------------------------------------------------------ the conversations of the phone
let chats: Map<string, Chat> | null = null;
function allChats() {
  if (chats) return chats;
  chats = new Map();
  try {
    for (const c of JSON.parse(fs.readFileSync(CHATS_FILE, "utf-8")) as Chat[]) chats.set(c.id, { ...c, ask: null, messages: c.messages.map((m) => (m.state === "working" ? { ...m, state: "stopped", doing: "" } : m)) });
  } catch {
    /* none yet */
  }
  return chats;
}
function keepChats() {
  const l = [...allChats().values()].sort((a, b) => b.at - a.at);
  for (const c of l.slice(50)) if (!c.stop) allChats().delete(c.id);
  fs.mkdirSync(STATE, { recursive: true });
  fs.writeFileSync(CHATS_FILE, JSON.stringify(l.slice(0, 50).map(({ stop: _s, ask: _a, ...c }) => c)));
}
const changed = (c: Chat) => { c.rev++; wake(); };
const KIND = (name: string) => (/\.(png|jpe?g|webp|gif|bmp)$/i.test(name) ? "image" : /\.(mp3|m4a|wav|ogg|opus|aac|flac|amr|3gp)$/i.test(name) ? "audio" : /\.(mp4|mov|mkv|webm|avi)$/i.test(name) ? "video" : "document");
const MIME: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif" };

let inner = 0, busy = 0;
/** The window is working: the phone waits for its turn (one model, one card). */
export const windowBusy = (d: 1 | -1) => { busy += d; wake(); };
let line_: Promise<void> = Promise.resolve();

function work(c: Chat) {
  const answer: Said = { role: "assistant", text: "", files: [], state: "working", doing: "" };
  c.messages.push(answer);
  const stop = (c.stop = new AbortController()), ask = c.messages[c.messages.length - 2].text;
  changed(c);
  line_ = line_.then(async () => {
    try {
      while (busy > 0 && !stop.signal.aborted) {
        if (answer.doing !== "wait") (answer.doing = "wait"), changed(c);
        await new Promise<void>((ok) => { const f = () => { clearTimeout(t); waiting.delete(f); ok(); }; const t = setTimeout(f, 2000); waiting.add(f); });
      }
      if (stop.signal.aborted) return;
      outside()?.awake(true);
      answer.doing = "";
      const k = load(), p = k.prefs;
      const res = await fetch(`http://127.0.0.1:${inner}/api/chat`, {
        method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session: `phone_${c.id}`, phone: true,
          settings: { ...p, ...(c.model ? { model: c.model } : {}), noPrograms: !k.programs },
          messages: c.messages.slice(0, -1).filter((m) => m.role === "user" || m.text || m.files.length).map((m) => ({
            role: m.role, content: m.text, ...(m.role === "assistant" ? { made: m.files.slice(-8) } : {}),
            attachments: m.sent?.map((name) => {
              const kind = KIND(name), full = path.join(UPLOADS, name), look = kind === "image" && MIME[path.extname(name).slice(1).toLowerCase()];
              return { id: name, name, kind, mimeType: look || "application/octet-stream", saved: name, data: look && fs.existsSync(full) && fs.statSync(full).size < 20e6 ? fs.readFileSync(full).toString("base64") : "" };
            }),
          })),
        }),
      });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({})) as any).error ?? `error ${res.status}`);
      const dec = new TextDecoder();
      let buf = "";
      for await (const part of res.body as any) {
        buf += dec.decode(part, { stream: true });
        const blocks = buf.split("\n\n");
        buf = blocks.pop()!;
        for (const b of blocks) {
          if (!b.startsWith("data: ")) continue;
          const e = JSON.parse(b.slice(6));
          if (e.type === "text_delta") (answer.text += e.text), (answer.doing = "");
          else if (e.type === "tool_call") answer.doing = line(e.toolCall?.displayName, 80);
          else if (e.type === "tool_status") answer.doing = line(e.text, 80);
          else if (e.type === "transcript") {
            // A voice note alone is the request: its words take their place in the conversation.
            const q = c.messages[c.messages.length - 2];
            if (!q.text) q.text = String(e.text ?? "").slice(0, 20_000), (c.title = line(q.text, 60) || c.title);
          } else if (e.type === "tool_result") {
            for (const f of e.toolCall?.result?.files ?? []) if (mayTake(f) && !answer.files.includes(f)) answer.files.push(f);
          } else if (e.type === "confirm") {
            c.ask = { id: e.id, title: String(e.title ?? "").slice(0, 400), detail: String(e.detail ?? "").slice(0, 4000), danger: Boolean(e.danger), words: Boolean(e.words), choices: (e.choices ?? []).map(String).slice(0, 8) };
            tell({ kind: "ask", title: "IDARA asks you something", text: c.ask.title, chat: c.id });
          } else if (e.type === "error") (answer.state = "error"), (answer.text += `${answer.text ? "\n\n" : ""}${e.error}`);
          else continue;
          changed(c);
        }
      }
      if (answer.state === "working") answer.state = "done";
    } catch (e: any) {
      if (!stop.signal.aborted) (answer.state = "error"), (answer.text += `${answer.text ? "\n\n" : ""}${line(e?.message ?? e, 300)}`);
    } finally {
      outside()?.awake(false);
      if (stop.signal.aborted) answer.state = "stopped";
      answer.doing = "";
      c.ask = null;
      c.stop = undefined;
      c.at = Date.now();
      changed(c);
      keepChats();
      if (answer.state !== "stopped") tell({ kind: "done", title: answer.state === "error" ? "IDARA could not finish" : answer.files.length ? `Ready: ${path.basename(answer.files[answer.files.length - 1])}` : "IDARA has answered", text: ask, chat: c.id, ...(answer.files.length ? { file: answer.files[answer.files.length - 1] } : {}) });
    }
  });
}

// ------------------------------------------------------------------ the door of the phone
const json = (res: http.ServerResponse, o: unknown, status = 200) => { const b = JSON.stringify(o); res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store", "Content-Length": Buffer.byteLength(b) }).end(b); };
async function bodyOf(req: http.IncomingMessage): Promise<any> {
  let n = 0;
  const parts: Buffer[] = [];
  for await (const c of req) {
    if ((n += c.length) > 200_000) throw new Error("too long");
    parts.push(c as Buffer);
  }
  const v = JSON.parse(Buffer.concat(parts).toString("utf-8") || "{}");
  return v && typeof v === "object" ? v : {};
}

type Route = (a: { req: http.IncomingMessage; res: http.ServerResponse; q: URLSearchParams; me: Phone }) => unknown;
const chatOf = (id: unknown) => allChats().get(String(id ?? ""));
const brief = (c: Chat) => ({ id: c.id, title: c.title, at: c.at, working: Boolean(c.stop) });

/** The names of the models, nothing else of them. */
async function modelNames() {
  const r = (await fetch(`http://127.0.0.1:${inner}/api/models`).then((x) => x.json()).catch(() => null)) as any;
  const list = ((r?.models ?? []) as any[]).map((m) => ({ name: String(m.name), label: line(m.label ?? m.name, 60), online: Boolean(m.provider) }));
  const mine = phoneModel();
  return { list, now: list.some((m) => m.name === mine) ? mine : String(r?.default ?? "") };
}
/** All that a phone can ask for. */
const routes: Record<string, Route> = {
  "GET /hello": ({ res, me }) => json(res, { pc: os.hostname(), phone: me.name, now: count, busy: busy > 0 }),
  "GET /wait": async ({ req, res, q }) => {
    const after = Number(q.get("after")) || 0;
    const got = await until(req, Math.min(Math.max(Number(q.get("s")) || 50, 1), 240) * 1000, () => { const l = notes.filter((n) => n.n > after); return l.length ? l : null; });
    json(res, { notes: got ?? [], now: count });
  },
  "GET /chats": ({ res }) => json(res, { chats: [...allChats().values()].sort((a, b) => b.at - a.at).map(brief) }),
  "GET /chat": async ({ req, res, q }) => {
    const c = chatOf(q.get("id")), rev = Number(q.get("rev") ?? -1);
    if (!c) return json(res, { error: "This conversation is gone." }, 404);
    await until(req, 25_000, () => (c.rev !== rev ? true : null));
    if (c.stop) await new Promise((r) => setTimeout(r, 120)); // some words at a time
    json(res, { ...brief(c), rev: c.rev, model: c.model ?? "", ask: c.ask ?? null, messages: c.messages });
  },
  "POST /chat": async ({ req, res }) => {
    const b = await bodyOf(req), text = String(b.text ?? "").trim().slice(0, 20_000);
    const sent = (Array.isArray(b.sent) ? b.sent : []).map((x: unknown) => path.basename(String(x))).filter((x: string) => mayTake(path.join(UPLOADS, x))).slice(0, 10);
    if (!text && !sent.length) return json(res, { error: "Write something first." }, 400);
    let c = chatOf(b.id);
    if (c?.stop) return json(res, { error: "IDARA is still working on this one." }, 409);
    if (!c) allChats().set((c = { id: secret(9), title: line(text || sent[0], 60), at: Date.now(), messages: [], rev: 0 }).id, c);
    if (typeof b.model === "string" && (await modelNames()).list.some((m) => m.name === b.model)) c.model = b.model;
    c.messages.push({ role: "user", text, files: [], ...(sent.length ? { sent } : {}) });
    c.at = Date.now();
    work(c);
    json(res, { id: c.id });
  },
  "POST /stop": async ({ req, res }) => { chatOf((await bodyOf(req)).id)?.stop?.abort(); json(res, { ok: true }); },
  "POST /delete": async ({ req, res }) => {
    const c = chatOf((await bodyOf(req)).id);
    c?.stop?.abort();
    if (c) allChats().delete(c.id), keepChats();
    json(res, { ok: true });
  },
  "POST /answer": async ({ req, res }) => {
    const b = await bodyOf(req), c = chatOf(b.chat);
    if (!c?.ask || c.ask.id !== b.id) return json(res, { error: "This question is over." }, 409);
    const id = c.ask.id;
    c.ask = null;
    changed(c);
    await fetch(`http://127.0.0.1:${inner}/api/confirm`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, ok: b.ok === true, ...(typeof b.text === "string" ? { text: b.text.slice(0, 5000) } : {}) }) });
    json(res, { ok: true });
  },
  "GET /models": async ({ res }) => json(res, await modelNames()),
  "GET /files": ({ res }) => json(res, { files: recent() }),
  "GET /file": ({ res, q }) => {
    const p = mayTake(q.get("path"));
    if (!p) return json(res, { error: "This file is not there any more." }, 404);
    res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": fs.statSync(p).size, "Cache-Control": "no-store" });
    const s = fs.createReadStream(p);
    s.on("error", () => res.destroy());
    res.on("close", () => s.destroy());
    s.pipe(res);
  },
  "POST /upload": async ({ req, res, q, me }) => {
    if (!req.headers["content-type"]?.startsWith("application/octet-stream")) return json(res, { error: "send the bytes of the file" }, 415);
    const name = line(q.get("name"), 150) || "file";
    const saved = await receiveUpload(name, req, MAX_FILE);
    if (q.get("chat") !== "1") outside()?.news({ title: `From ${me.name}`, text: saved, always: true }), tellWindow({ type: "phone_file", name: saved, path: `uploads/${saved}`, from: me.name });
    json(res, { saved });
  },
  "POST /leave": ({ res, me }) => { forget(me.id); json(res, { ok: true }); },
};

async function join(req: http.IncomingMessage, res: http.ServerResponse, ip: string) {
  const j = open(), b = await bodyOf(req);
  if (!j || !same(sha(String(b.code ?? "")), j.hash)) {
    failed(ip);
    // Someone guesses: this code is over, a new one is needed.
    if (j && ++j.tries >= 5) joining = null;
    return json(res, { error: "This code is over. Show a new one on the computer." }, 403);
  }
  // It works once.
  j.hash = "";
  const number = String(crypto.randomInt(1000, 10_000)), id = secret();
  let done!: (yes: boolean) => void;
  const answer = new Promise<boolean>((ok) => (done = ok));
  j.until = Date.now() + 90_000;
  outside()?.news({ title: "A phone asks to join", text: "Open the settings of IDARA to say yes or no." });
  j.ask = { id, name: line(b.name, 40) || "Phone", number, ip, done, answer };
  setTimeout(() => done(false), 90_000).unref();
  json(res, { wait: id, number });
}
async function joined(res: http.ServerResponse, q: URLSearchParams, ip: string) {
  const j = open(), a = j?.ask;
  if (!a || !same(a.id, String(q.get("id") ?? ""))) return failed(ip), json(res, { error: "This code is over." }, 403);
  const yes = await a.answer;
  if (joining === j) joining = null;
  if (!yes) return json(res, { error: "The computer said no." }, 403);
  const token = secret(), me: Phone = { id: secret(9), name: a.name, hash: sha(token), at: Date.now(), seen: Date.now() };
  load().phones.push(me);
  save();
  json(res, { token, pc: os.hostname(), now: count });
}

async function answer(req: http.IncomingMessage, res: http.ServerResponse) {
  const ip = String(req.socket.remoteAddress ?? "");
  res.setHeader("X-Content-Type-Options", "nosniff");
  try {
    if (shut(ip)) return void json(res, { error: "Too many wrong tries. Wait 10 minutes." }, 429);
    // The app says who it is with this header; a web page cannot send it here without being asked first, and nobody answers that.
    if (req.headers["x-idara"] !== "1" || req.headers.origin) return void json(res, { error: "not for a browser" }, 403);
    const url = new URL(req.url ?? "/", "https://pc"), what = `${req.method} ${url.pathname}`;
    if (what === "POST /join") return void (await join(req, res, ip));
    if (what === "GET /joined") return void (await joined(res, url.searchParams, ip));
    const hash = sha(/^Bearer ([\w-]{20,100})$/.exec(req.headers.authorization ?? "")?.[1] ?? "");
    const me = load().phones.find((p) => same(p.hash, hash));
    // Without a key it is only a question ("are you there?"), with a wrong one it is a try.
    if (!me) return void (req.headers.authorization && failed(ip)), void json(res, { error: "This phone is not connected to this computer any more." }, 401);
    if (Date.now() - me.seen > 60_000) (me.seen = Date.now()), save();
    const route = Object.hasOwn(routes, what) ? routes[what] : null;
    if (!route) return void json(res, { error: "unknown" }, 404);
    await route({ req, res, q: url.searchParams, me });
  } catch (e: any) {
    if (!res.headersSent) json(res, { error: line(e?.message ?? e, 200) }, 400);
    else res.destroy();
  }
}

let door: https.Server | null = null, finder: dgram.Socket | null = null;
async function openDoor() {
  if (door) return;
  const k = load();
  const make = (port: number) => new Promise<https.Server>((ok, no) => {
    const s = https.createServer({ key: k.own.key, cert: pemOf(k.own), minVersion: "TLSv1.3", requestTimeout: 1800_000, headersTimeout: 15_000, maxHeaderSize: 8192 }, (q, r) => void answer(q, r));
    s.maxConnections = 60;
    s.on("connection", (c: import("node:net").Socket) => { if (!isPrivate(c.remoteAddress)) c.destroy(); });
    s.on("tlsClientError", (_e, c) => c.destroy());
    s.once("error", no);
    s.listen(port, "0.0.0.0", () => { s.off("error", no); s.on("error", () => {}); ok(s); });
  });
  for (let i = 0; ; i++) {
    try {
      door = await make(k.port);
      break;
    } catch (e: any) {
      if (i > 8 || !/EADDRINUSE|EACCES/.test(e?.code)) throw e;
      k.port++;
    }
  }
  save();
  // The address of the computer changes with the router: the phone asks around, and only the right computer answers.
  finder = dgram.createSocket({ type: "udp4", reuseAddr: true });
  finder.on("error", () => { finder?.close(); finder = null; });
  finder.on("message", (m, from) => {
    const [, nonce, proof] = /^IDARA\? ([\w-]{16,64}) ([\w-]{43})$/.exec(m.toString("latin1").slice(0, 200)) ?? [];
    if (!nonce || !isPrivate(from.address) || !same(proof, sha(`${printOf(k.own)} ${nonce}`))) return;
    finder?.send(`IDARA! ${sha(`${nonce} ${printOf(k.own)}`)} ${k.port}`, from.port, from.address);
  });
  finder.bind(FIRST_PORT);
}
function closeDoor() {
  door?.close();
  door?.closeAllConnections();
  door = null;
  finder?.close();
  finder = null;
  joining = null;
  stopApk();
}
function forget(id: string) {
  const k = load();
  k.phones = k.phones.filter((p) => p.id !== id);
  save();
  door?.closeAllConnections();
}

// ------------------------------------------------------------------ giving the app to the phone
const APK = path.join(DATA_DIR, "phone", "idara.apk");
let apk: { server: http.Server; url: string; timer: NodeJS.Timeout } | null = null;
function stopApk() {
  if (!apk) return;
  clearTimeout(apk.timer);
  apk.server.close();
  apk.server.closeAllConnections();
  apk = null;
}
const signed = () => signApk(fs.readFileSync(APK), load().app);
/** For 10 minutes, at an address nobody can guess. */
async function giveApk() {
  if (apk) return apk.url;
  const file = signed(), where = `/${secret(12)}/IDARA.apk`, host = addresses()[0];
  if (!host) throw new Error("This computer is not on a Wi-Fi or a network.");
  const server = http.createServer((q, r) => {
    if (q.url !== where || !isPrivate(q.socket.remoteAddress)) return void r.writeHead(404).end();
    r.writeHead(200, { "Content-Type": "application/vnd.android.package-archive", "Content-Length": file.length, "Content-Disposition": 'attachment; filename="IDARA.apk"', "Cache-Control": "no-store" }).end(q.method === "HEAD" ? undefined : file);
  });
  await new Promise<void>((ok, no) => server.once("error", no).listen(0, "0.0.0.0", ok));
  apk = { server, url: `http://${host}:${(server.address() as any).port}${where}`, timer: setTimeout(stopApk, 600_000) };
  apk.timer.unref();
  return apk.url;
}

// ------------------------------------------------------------------ for the window
export function phoneState() {
  const k = load(), j = open();
  return {
    on: Boolean(door), programs: k.programs, app: fs.existsSync(APK), pc: os.hostname(), network: addresses().length > 0,
    phones: k.phones.map(({ id, name, at, seen }) => ({ id, name, at, seen })),
    get: apk?.url ?? null,
    join: j && { ...(j.ask ? { ask: { name: j.ask.name, number: j.ask.number } } : { code: j.code }), left: Math.max(0, Math.round((j.until - Date.now()) / 1000)) },
  };
}
export async function phoneAction(b: any) {
  const k = load();
  switch (b.action) {
    case "on": await openDoor(); k.on = true; save(); break;
    case "off": closeDoor(); k.on = false; save(); break;
    case "join": {
      if (!door) throw new Error("Switch the phone access on first.");
      const code = secret(16), at = addresses();
      if (!at.length) throw new Error("This computer is not on a Wi-Fi or a network.");
      joining = { hash: sha(code), tries: 0, until: Date.now() + 120_000, code: `idara://join?${new URLSearchParams({ h: at.join(","), p: String(k.port), f: printOf(k.own), c: code, n: os.hostname() })}` };
      break;
    }
    case "allow": open()?.ask?.done(true); await new Promise((r) => setTimeout(r, 300)); break;
    case "deny": open()?.ask?.done(false); break;
    case "cancel": open()?.ask?.done(false); joining = null; break;
    case "forget": forget(String(b.id)); break;
    case "programs": k.programs = b.on === true; save(); break;
    case "get": await giveApk(); break;
    case "get_stop": stopApk(); break;
    case "save_app": {
      const to = path.join(OUT, "IDARA.apk");
      fs.mkdirSync(OUT, { recursive: true });
      fs.writeFileSync(to, signed());
      return { ...phoneState(), saved: to };
    }
    case "send": sendToPhone(b.path); break;
    default: throw new Error("unknown action");
  }
  return phoneState();
}
export const phonesOn = () => Boolean(door && load().phones.length);
/** The tool of the model. */
export function sendToPhone(p: unknown): string {
  const f = mayTake(p) ?? mayTake(path.join(path.relative(WORK, OUT), path.basename(String(p ?? ""))));
  if (!f) throw new Error(`no finished file of this name: ${line(p, 100)}`);
  if (!phonesOn()) throw new Error("no phone is connected. The user can connect one in Settings > Phone");
  tell({ kind: "file", title: path.basename(f), text: "Sent from your computer. Tap to get it.", file: relOf(f) });
  return relOf(f);
}
/** The model and the settings of the window: the phone works with the same. */
export function phonePrefs(p: any) {
  const k = load(), next = Object.fromEntries(["model", "darijaModel", "thinkingLevel", "planFirst", "reviewWork", "browserTools", "videoTools", "enableFunctionTools", "systemInstruction"].filter((x) => p?.[x] !== undefined).map((x) => [x, p[x]]));
  if (JSON.stringify(next) === JSON.stringify(k.prefs)) return;
  k.prefs = next;
  if (k.on || k.phones.length) save();
}
/** The settings of the window, for what is asked outside it. */
export const windowSettings = () => load().prefs;
/** The model chosen in the window. */
export const phoneModel = () => String(load().prefs.model ?? "");
export function phoneWindow(res: http.ServerResponse) {
  res.writeHead(200, { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache" }).write(": here\n\n");
  window_.add(res);
  const t = setInterval(() => res.write(": here\n\n"), 25_000);
  res.on("close", () => { clearInterval(t); window_.delete(res); });
}
/** Everything of the phones goes: the user starts over. */
export function phoneClear() {
  closeDoor();
  kept = null;
  chats = null;
  fs.rmSync(PHONE_FILE, { force: true });
  fs.rmSync(CHATS_FILE, { force: true });
}
/** At the start: the door opens only if it was switched on. */
export async function phoneStart(port: number) {
  inner = port;
  if (fs.existsSync(PHONE_FILE) && load().on) await openDoor().catch((e) => console.warn("Phone access did not start:", e?.message ?? e));
}
