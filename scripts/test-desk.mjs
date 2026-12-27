/** electron scripts/test-desk.mjs: closing keeps IDARA near the clock, the small window opens, and on Windows takes a selected text and writes in its place. */
import { BrowserWindow, app, clipboard, screen } from "electron";
import { execFile } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { desk, hands } from "../electron/desk.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "idara desk "));
app.setPath("userData", path.join(folder, "data"));
app.on("window-all-closed", () => {});
app.whenReady().then(async () => {
  let bad = 0;
  const is = (what, ok, saw = "") => { console.log(`${ok ? "ok  " : "BAD "} ${what} ${ok ? "" : JSON.stringify(saw)}`); if (!ok) bad++; };
  const server = http.createServer((q, r) => {
    const f = path.join(root, "public", path.basename(q.url));
    if (q.url !== "/" && fs.existsSync(f)) return void (r.setHeader("content-type", f.endsWith("js") ? "text/javascript" : f.endsWith("svg") ? "image/svg+xml" : "text/html"), r.end(fs.readFileSync(f)));
    r.setHeader("content-type", "text/html");
    r.end("<body>IDARA</body>");
  }).listen(0, "127.0.0.1");
  await new Promise((ok) => server.once("listening", ok));
  const url = `http://127.0.0.1:${server.address().port}`;
  const win = new BrowserWindow({ width: 700, height: 500, webPreferences: { preload: path.join(root, "electron", "preload.cjs"), contextIsolation: true, sandbox: true } });
  try {
    const d = desk({ window: () => (win.isDestroyed() ? null : win), url: () => url, icon: () => path.join(root, "electron", "icons", "ember.png"), folder });
    win.on("close", (e) => d.closing(e));
    await win.loadURL(url);
    d.start();
    const page = (code) => win.webContents.executeJavaScript(code);
    const first = await page("ordoDesktop.desk.get()");
    is("at first: closing closes, notifications and quick key on", first.keep === false && first.notify && first.quick && !first.problem, first);
    is("switched on and kept", (await page("ordoDesktop.desk.set({ keep: true })")).keep && JSON.parse(fs.readFileSync(path.join(folder, "desk.json"), "utf-8")).keep);
    is("a wrong key is not taken", (await page("ordoDesktop.desk.set({ key: 'A' })")).key === first.key);
    win.close();
    await wait(400);
    is("closed: it goes on, out of sight", !win.isDestroyed() && !win.isVisible());
    d.show();
    await wait(400);
    is("shown again", win.isVisible());
    await d.quick("");
    await wait(700);
    const quick = BrowserWindow.getAllWindows().find((w) => /quick\.html/.test(w.webContents.getURL())), at = quick.getBounds(), { workArea: area } = screen.getDisplayMatching(at), look = (code) => quick.webContents.executeJavaScript(code);
    const small = await look("({ ask: document.activeElement?.id, bubble: document.getElementById('bubble').offsetHeight, hint: !document.getElementById('hint').hidden, bridge: Boolean(window.quick) })");
    is("the quick key opens the bubble, ready to write", small.ask === "ask" && small.hint && small.bridge && small.bubble > 80 && small.bubble < 220, small);
    is("its tab is at the right edge of the screen", at.x + at.width === area.x + area.width && at.y >= area.y && at.y + at.height <= area.y + area.height, { at, area });
    await look("document.getElementById('close').click()");
    await wait(400);
    is("closed, then opened again", !quick.isVisible() && (await d.quick("Bonjour"), await wait(400), quick.isVisible()) && (await look("document.getElementById('given').textContent")) === "Bonjour");
    quick.webContents.send("quick:selected", "Bonsoir");
    await wait(300);
    is("another text selected takes its place", (await look("document.getElementById('given').textContent")) === "Bonsoir");
    await look("document.getElementById('follow').click()");
    await wait(300);
    is("it can be told not to follow, and this is kept", JSON.parse(fs.readFileSync(path.join(folder, "desk.json"), "utf-8")).follow === false);
    await page("window.got = null, ordoDesktop.desk.onAsk((t) => (window.got = t)), ordoDesktop.desk.small({ id: 'conv_1', turns: [{ role: 'user', content: 'Hello' }, { role: 'assistant', content: 'Good morning' }] })");
    await wait(900);
    is("from the big window to the small one, with the conversation", quick.isVisible() && /Good morning/.test(await look("document.getElementById('out').textContent")), await look("document.body.innerText"));
    await look("document.getElementById('ask').value = 'and now?', document.getElementById('open').click()");
    await wait(600);
    const got = await page("window.got");
    is("and back", !quick.isVisible() && win.isVisible() && got?.id === "conv_1" && got.ask === "and now?" && !got.turns.length, got);
    globalThis.ordoDesk.news({ title: "Ready: a.docx", text: "test", always: true });
    globalThis.ordoDesk.awake(true);
    globalThis.ordoDesk.awake(false);
    if (process.platform === "win32") {
      // Another window plays the other program.
      const other = new BrowserWindow({ width: 600, height: 300, alwaysOnTop: true });
      await other.loadURL("data:text/html;charset=utf-8," + encodeURIComponent("<textarea id=t style='width:90%;height:200px'>Bonjour, le dossier est prêt. الملف جاهز</textarea>"));
      other.focus();
      const see = (c) => other.webContents.executeJavaScript(c);
      await see("t.focus(), t.select()");
      await wait(600);
      const h = hands();
      h.start();
      await wait(5000);
      await clipboard.writeText("what the user had copied");
      const got = await h.take();
      is("the selected text is taken", got === "Bonjour, le dossier est prêt. الملف جاهز", got);
      is("what was copied before is back", (await clipboard.readText()) === "what the user had copied", (await clipboard.readText()));
      is("written in its place", (await h.put("C'est fait.\nتم")) && (await see("t.value")) === "C'est fait.\nتم", await see("t.value"));
      is("what was copied before is back again", (await clipboard.readText()) === "what the user had copied", (await clipboard.readText()));
      await see("t.setSelectionRange(0, 0)");
      is("nothing selected: nothing is taken", (await h.take()) === "" && (await clipboard.readText()) === "what the user had copied");
      // The mouse, as a person moves it: a text is drawn over, then another one, while the small window is open.
      await see("document.body.innerHTML = '<p id=a style=\"font:24px Arial;margin:30px\">The first text</p><p id=b style=\"font:24px Arial;margin:30px\">النص الثاني</p>'");
      const mouse = async (id, act) => {
        const r = await see(`(() => { const s = document.createRange(); s.selectNodeContents(${id}); const r = s.getBoundingClientRect(); return { l: r.left - 3, r: r.right + 3, y: r.top + r.height / 2 }; })()`), c = other.getContentBounds();
        const at = (x) => { const q = screen.dipToScreenPoint({ x: Math.round(c.x + x), y: Math.round(c.y + r.y) }); return `[M]::SetCursorPos(${q.x},${q.y});Start-Sleep -m 150;`; };
        const mid = (r.l + r.r) / 2, code = act === "click" ? `${at(mid)}[M]::mouse_event(2,0,0,0,[UIntPtr]::Zero);Start-Sleep -m 60;[M]::mouse_event(4,0,0,0,[UIntPtr]::Zero)` : `${at(r.l)}[M]::mouse_event(2,0,0,0,[UIntPtr]::Zero);Start-Sleep -m 150;${at(mid)}${at(r.r)}[M]::mouse_event(4,0,0,0,[UIntPtr]::Zero)`;
        await new Promise((ok) => execFile("powershell.exe", ["-NoProfile", "-Command", `Add-Type 'using System;using System.Runtime.InteropServices;public class M{[DllImport("user32.dll")]public static extern bool SetCursorPos(int x,int y);[DllImport("user32.dll")]public static extern void mouse_event(uint f,uint x,uint y,uint d,UIntPtr e);}';${code}`], ok));
        await wait(1500);
      };
      const told = [];
      await clipboard.writeText("what the user had copied");
      h.watch((t) => told.push(t.trim()), 0);
      await mouse("a");
      await mouse("b");
      is("each text selected with the mouse is told", told.join("|") === "The first text|النص الثاني", told);
      await mouse("a", "click");
      is("a click alone tells nothing", told.length === 2, told);
      is("and what was copied before is still there", (await clipboard.readText()) === "what the user had copied", await clipboard.readText());
      h.watch(null);
      await mouse("a");
      is("not watched any more: nothing is told", told.length === 2, told);
      is("the orders still work", (await h.take()).trim() === "The first text");
      h.stop();
      other.destroy();
    } else console.log("not Windows: the selected text is not tried here");
  } catch (e) {
    is("no error", false, String(e?.stack ?? e));
  }
  console.log(bad ? `${bad} BAD` : "all right");
  app.exit(bad ? 1 : 0);
});
