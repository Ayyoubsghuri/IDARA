/** npx tsx scripts/test-plays.ts (Windows): what plays on the computer is paused and played again, whatever program plays it. */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

if (process.platform !== "win32") { console.log("only on Windows"); process.exit(0); }
const box = fs.mkdtempSync(path.join(os.tmpdir(), "idara plays "));
process.env.ORDO_WORK_DIR = box;
const { onPc } = await import("../server/windows.ts");
let bad = 0;
const is = (what: string, ok: unknown, saw: unknown = "") => { console.log(`${ok ? "ok  " : "BAD "} ${what} ${JSON.stringify(saw)}`); if (!ok) bad++; };
const media = async (what: string, value = "") => (await onPc({ steps: [{ do: "media", what, value }] }))[0];
// Two minutes of a low sound.
const rate = 8000, n = rate * 120, wav = Buffer.alloc(44 + n * 2);
wav.write("RIFF", 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(rate, 24); wav.writeUInt32LE(rate * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36); wav.writeUInt32LE(n * 2, 40);
for (let i = 0; i < n; i++) wav.writeInt16LE(Math.round(6000 * Math.sin((i * 440 * 6.283) / rate)), 44 + i * 2);
fs.writeFileSync(path.join(box, "a.wav"), wav);
fs.writeFileSync(path.join(box, "a.html"), `<title>plays</title><audio id=a src=a.wav autoplay controls></audio><script>setInterval(()=>document.title=(a.paused?"paused":"on")+" "+a.currentTime.toFixed(1),300)</script>`);
const none = await media("pause");
is("nothing plays: no error", none.ok, none);
const edge = [process.env["ProgramFiles(x86)"], process.env.ProgramFiles].map((d) => path.join(d ?? "", "Microsoft", "Edge", "Application", "msedge.exe")).find((f) => fs.existsSync(f));
const p = edge ? spawn(edge, [`--user-data-dir=${path.join(box, "profile")}`, "--no-first-run", "--autoplay-policy=no-user-gesture-required", "--new-window", String(pathToFileURL(path.join(box, "a.html")))], { stdio: "ignore" }) : null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const title = async () => (await onPc({ steps: [{ do: "windows" }] }))[0].windows?.map((w) => w.title).find((t) => /^(paused|on) /.test(t)) ?? "";
for (let i = 0; i < 12 && !/^on [1-9]/.test(await title()); i++) await wait(1500);
await wait(4000);
const on = await title();
console.log("the page:", on);
if (/^on [1-9]/.test(on)) {
  const a = await media("pause"); await wait(1500);
  is("paused", a.ok && a.count === 1 && /^paused/.test(await title()), [a, await title()]);
  const b = await media("play"); await wait(1500);
  is("played again", b.ok && b.count === 1 && /^on/.test(await title()), [b, await title()]);
} else console.log("no sound can be played on this computer: only the call was tried");
const v = await media("volume", "-4");
is("the volume", v.ok && v.count === 1, v);
if (p?.pid) spawn("taskkill", ["/pid", String(p.pid), "/t", "/f"], { stdio: "ignore" });
await wait(1000);
console.log(bad ? `${bad} BAD` : "all right");
process.exit(bad ? 1 : 0);
