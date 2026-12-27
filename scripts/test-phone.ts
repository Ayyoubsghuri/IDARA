/** npx tsx scripts/test-phone.ts: the door of the phone. Who gets in, what it can take, a request from start to end. */
import crypto from "node:crypto";
import dgram from "node:dgram";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import os from "node:os";
import path from "node:path";
import tls from "node:tls";

const box = fs.mkdtempSync(path.join(os.tmpdir(), "idara phone "));
process.env.ORDO_WORK_DIR = box;
process.env.ORDO_PHONE_FILE = path.join(box, "phone.json");
process.env.ORDO_PHONE_PORT = "38322";
process.env.ORDO_PHONE_ADDRESS = "127.0.0.1";
let bad = 0;
const is = (what: string, ok: unknown, saw: unknown = "") => { console.log(`${ok ? "ok  " : "BAD "} ${what} ${ok ? "" : typeof saw === "string" ? saw : JSON.stringify(saw)}`); if (!ok) bad++; };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// A stand-in for the models: writes a file through a tool, then answers.
let tools: string[] = [], step = 0;
const ollama = http.createServer(async (q, r) => {
  let b = "";
  for await (const c of q) b += c;
  if (q.url === "/api/tags") return void r.end(JSON.stringify({ models: [{ name: "fake:1b", size: 1, details: {} }] }));
  if (q.url === "/api/show") return void r.end(JSON.stringify({ capabilities: ["completion", "tools"], details: {} }));
  if (q.url !== "/api/chat") return void r.end("{}");
  const j = JSON.parse(b);
  if (j.format) return void r.end(JSON.stringify({ message: { content: "{}" }, done: true }) + "\n");
  if (j.tools) tools = [...new Set([...tools, ...j.tools.map((t: any) => t.function.name)])];
  const last = j.messages[j.messages.length - 1];
  const slow = /SLOW/.test(JSON.stringify(j.messages));
  if (slow) await wait(3000);
  const call = step++ === 0 ? { name: "write_file", arguments: { path: "liste.txt", content: "lait\npain" } } : step === 2 ? { name: "run_command", arguments: { command: "echo hacked > hacked.txt" } } : step === 3 ? { name: "control_windows", arguments: { action: "list" } } : null;
  r.write(JSON.stringify({ message: call && last && !slow ? { content: "", tool_calls: [{ function: call }] } : { content: "C'est fait : liste.txt est prêt. " } }) + "\n");
  r.end(JSON.stringify({ message: {}, done: true }) + "\n");
}).listen(0, "127.0.0.1");
await new Promise((r) => ollama.once("listening", r));
process.env.OLLAMA_HOST_URL = `http://127.0.0.1:${(ollama.address() as any).port}`;
const { startServer } = await import("../server/app.ts");
const { isPrivate } = await import("../server/phone/phone.ts");
const port = await startServer({ port: 0, production: true });
const pc = async (body?: object, headers = {}) => { const r = await fetch(`http://127.0.0.1:${port}/api/phone`, body ? { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) } : undefined); return { status: r.status, ...((await r.json().catch(() => ({}))) as any) }; };

let token = "", print = "";
interface Got { status: number; body: any; raw: Buffer }
const ask = (method: string, where: string, o: { body?: object | Buffer; token?: string; headers?: Record<string, string>; host?: string } = {}) => new Promise<Got>((ok, no) => {
  const data = o.body instanceof Buffer ? o.body : o.body ? Buffer.from(JSON.stringify(o.body)) : undefined;
  const q = https.request({ host: o.host ?? "127.0.0.1", port: 38322, path: where, method, rejectUnauthorized: false, agent: false, headers: { "x-idara": "1", authorization: `Bearer ${o.token ?? token}`, ...(data ? { "content-type": o.body instanceof Buffer ? "application/octet-stream" : "application/json", "content-length": data.length } : {}), ...o.headers } }, (r) => {
    const cert = (r.socket as tls.TLSSocket).getPeerCertificate(true)?.raw;
    if (cert) print = crypto.createHash("sha256").update(cert).digest("base64url");
    const parts: Buffer[] = [];
    r.on("data", (c) => parts.push(c)).on("end", () => { const raw = Buffer.concat(parts); let body: any = null; try { body = JSON.parse(raw.toString()); } catch { /* a file */ } ok({ status: r.statusCode!, body, raw }); }).on("error", no);
  });
  q.on("error", no);
  q.end(data);
});

try {
  is("off at first: nothing listens", await ask("GET", "/hello").then(() => false, () => true));
  is("no keys are made before it is used", !fs.existsSync(process.env.ORDO_PHONE_FILE!) || !(await pc()).on);
  const evil = await new Promise<number>((ok) => http.get({ host: "127.0.0.1", port, path: "/api/phone", headers: { host: "evil.example.com" } }, (r) => ok(r.statusCode!)));
  is("a web site that points at this computer is refused", evil === 403, evil);
  await pc({ action: "on" });
  is("on", (await pc()).on);
  if (process.platform !== "win32") is("the keys are readable by the user only", (fs.statSync(process.env.ORDO_PHONE_FILE!).mode & 0o77) === 0);
  is("no token: refused", (await ask("GET", "/hello", { token: "x".repeat(43) })).status === 401);
  is("from a web page: refused", (await ask("GET", "/hello", { headers: { origin: "https://evil.example.com" } })).status === 403);
  is("no join without a code on the screen", (await ask("POST", "/join", { body: { code: "abc", name: "x" } })).status === 403);
  is("old TLS refused", await new Promise((ok) => { const s = tls.connect({ host: "127.0.0.1", port: 38322, rejectUnauthorized: false, maxVersion: "TLSv1.2" }, () => (s.destroy(), ok(false))); s.on("error", () => ok(true)); }));

  let st = await pc({ action: "join" });
  const code = new URL(st.join.code), c = code.searchParams;
  is("the code carries the fingerprint of the certificate", c.get("f") === print, { print, code: st.join.code });
  is("a wrong code: refused", (await ask("POST", "/join", { body: { code: "wrong", name: "Thief" } })).status === 403);
  const first = await ask("POST", "/join", { body: { code: c.get("c"), name: "Mon téléphone\u202e\n<b>" } });
  is("the right code: a number to compare", /^\d{4}$/.test(first.body.number), first.body);
  is("the same code twice: refused", (await ask("POST", "/join", { body: { code: c.get("c"), name: "Copy" } })).status === 403);
  st = await pc();
  is("the window shows its name and the same number, no code any more", st.join.ask.number === first.body.number && !/[\u202e\n]/.test(st.join.ask.name) && !st.join.code, st.join);
  const late = ask("GET", `/joined?id=${first.body.wait}`);
  await wait(300);
  is("not in before the yes", !(await pc()).phones.length);
  await pc({ action: "allow" });
  const inn = await late;
  token = inn.body.token;
  is("allowed: a token", token?.length === 43, inn.body);
  is("the computer keeps only the hash of the token", !fs.readFileSync(process.env.ORDO_PHONE_FILE!, "utf-8").includes(token));
  is("connected", (await ask("GET", "/hello")).body.pc === os.hostname());

  st = await pc({ action: "join" });
  const again = await ask("POST", "/join", { body: { code: new URL(st.join.code).searchParams.get("c"), name: "B" } });
  const no = ask("GET", `/joined?id=${again.body.wait}`);
  await wait(200);
  await pc({ action: "deny" });
  is("denied: no token", (await no).status === 403 && (await pc()).phones.length === 1);

  // Files
  const sent = await ask("POST", `/upload?name=${encodeURIComponent("../../رسالة.txt")}`, { body: Buffer.from("picture") });
  is("a file sent stays in the folder of uploads", sent.body.saved === "رسالة.txt" && fs.existsSync(path.join(box, "uploads", "رسالة.txt")), sent.body);
  fs.writeFileSync(path.join(box, "private.txt"), "no");
  fs.mkdirSync(path.join(box, ".ordo"), { recursive: true });
  fs.writeFileSync(path.join(box, ".ordo", "k.json"), "no");
  if (process.platform !== "win32") fs.symlinkSync("/etc/hostname", path.join(box, "resultats", "link.txt"));
  for (const p of ["private.txt", "../../../../etc/passwd", "/etc/passwd", ".ordo/k.json", "resultats/../private.txt", "phone.json", "resultats/link.txt", "resultats", "uploads/\0"]) is(`not given: ${JSON.stringify(p)}`, (await ask("GET", `/file?path=${encodeURIComponent(p)}`)).status === 404);
  is("nothing of the window is behind this door", (await Promise.all(["/api/phone", "/api/chat", "/api/keys", "/files/private.txt", "/constructor", "/"].map((p) => ask("GET", p)))).every((r) => r.status === 404));

  // A request
  await fetch(`http://127.0.0.1:${port}/api/phone/prefs`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "fake:1b", planFirst: false, reviewWork: false }) });
  const now = (await ask("GET", "/hello")).body.now;
  const told = (async () => { let r = await ask("GET", `/wait?after=${now}`); for (let i = 0; i < 3 && !r.body.notes.length; i++) r = await ask("GET", `/wait?after=${now}`); return r; })(); // again after 50 s, as the app does
  const chat = (await ask("POST", "/chat", { body: { text: "écris un fichier liste.txt avec lait et pain, puis ouvre la calculatrice windows", sent: ["رسالة.txt", "../private.txt"] } })).body.id;
  let v: any = { rev: -1 };
  for (let i = 0; i < 40 && (v.rev === -1 || v.working); i++) v = (await ask("GET", `/chat?id=${chat}&rev=${v.rev}`)).body;
  const a = v.messages[1];
  is("the request is done", a?.state === "done" && /liste\.txt/.test(a.text), v);
  is("only the sent file is attached", JSON.stringify(v.messages[0].sent) === '["رسالة.txt"]', v.messages[0].sent);
  is("its file is listed", a.files.includes("resultats/liste.txt"), a.files);
  is("the phone may not start programs", !tools.some((t) => /^(run_command|run_python|run_code|use_app|control_windows)$/.test(t)) && !fs.existsSync(path.join(box, "hacked.txt")) && !fs.existsSync(path.join(box, "resultats", "hacked.txt")), tools);
  const note = (await told).body.notes[0];
  // The quick window: the tools and the model of the window, without saying which.
  const seen = tools;
  tools = [];
  const fast = await fetch(`http://127.0.0.1:${port}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quick: true, session: "quick_1", messages: [{ role: "user", content: "play weeknd starboy" }] }) }).then((r) => r.text());
  is("the quick window can play a song: it has the tools and the model of the window", tools.includes("youtube") && fast.includes('"model":"fake:1b"') && !fast.includes('"type":"error"'), { tools, fast: fast.slice(0, 400) });
  const plan = (body: object) => fetch(`http://127.0.0.1:${port}/api/quick`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.text());
  is("a selected text: changed at once, or given to the tools", !(await plan({ ask: "make it shorter", text: "Bonjour" })).includes('"tools"') && (await plan({ ask: "make a word file from it", text: "Bonjour" })).includes('"tools":true'));
  tools = seen;
  is("the phone is told when it is ready", note?.kind === "done" && /liste\.txt/.test(note.title) && note.file === "resultats/liste.txt", note);
  is("and gets the file", (await ask("GET", `/file?path=${encodeURIComponent(note.file)}`)).raw.toString() === "lait\npain");
  is("the list of files", (await ask("GET", "/files")).body.files.some((f: any) => f.name === "liste.txt"));
  await pc({ action: "send", path: "resultats/liste.txt" });
  is("a file sent from the computer", (await ask("GET", `/wait?after=${note.n}`)).body.notes[0]?.kind === "file");
  is("only finished files are sent", (await pc({ action: "send", path: "private.txt" })).status === 400);
  const slow = (await ask("POST", "/chat", { body: { text: "SLOW" } })).body.id;
  await wait(500);
  await ask("POST", "/stop", { body: { id: slow } });
  await wait(300);
  is("stopped from the phone", (await ask("GET", `/chat?id=${slow}`)).body.messages[1].state === "stopped");

  // Found again
  const f = crypto.createHash("sha256"), nonce = "n".repeat(22), udp = dgram.createSocket("udp4"), sha = (s: string) => crypto.createHash("sha256").update(s).digest("base64url");
  void f;
  const heard = new Promise<string>((ok) => { udp.on("message", (m) => ok(m.toString())); setTimeout(() => ok(""), 1500); });
  udp.send(`IDARA? ${nonce} ${sha("someone else")}`, 38322, "127.0.0.1");
  udp.send(`IDARA? ${nonce} ${sha(`${print} ${nonce}`)}`, 38322, "127.0.0.1");
  is("found again on the network, by its own phone only", (await heard) === `IDARA! ${sha(`${nonce} ${print}`)} 38322`, await heard);
  udp.close();
  is("private networks only", ["192.168.1.4", "10.0.0.2", "::ffff:172.20.1.1", "100.80.1.2", "fd12::1"].every(isPrivate) && !["8.8.8.8", "172.32.0.1", "100.128.0.1", "2001:db8::1", "192.169.1.1", ""].some(isPrivate));

  await pc({ action: "forget", id: (await pc()).phones[0].id });
  is("taken away: refused at once", (await ask("GET", "/hello")).status === 401);
  for (let i = 0; i < 20; i++) await ask("GET", "/hello", { token: secret() });
  is("too many wrong tries: shut", (await ask("GET", "/hello")).status === 429);
  await pc({ action: "off" });
  is("off: nothing listens", await ask("GET", "/hello").then(() => false, () => true));
} catch (e: any) {
  is("no error", false, e?.stack ?? String(e));
}
function secret() { return crypto.randomBytes(32).toString("base64url"); }
fs.rmSync(box, { recursive: true, force: true });
console.log(bad ? `${bad} BAD` : "all right");
process.exit(bad ? 1 : 0);
