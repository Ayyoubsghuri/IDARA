/** On Windows: electron scripts/test-shortcuts.mjs. The shortcuts of IDARA take the icon of the theme, the others stay as they are. */
import { app, shell } from "electron";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { colourShortcuts, placesOf } from "../electron/shortcuts.mjs";

const icons = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "electron", "icons"), exe = process.execPath, other = path.join(process.env.SystemRoot ?? "C:\\Windows", "System32", "notepad.exe");
app.whenReady().then(() => {
  let bad = 0;
  const is = (what, ok, saw = "") => { console.log(`${ok ? "ok  " : "BAD "} ${what} ${saw}`); if (!ok) bad++; };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ordo سطح "));
  const lnk = (n) => path.join(dir, `${n}.lnk`), icon = (n) => shell.readShortcutLink(lnk(n)).icon;
  try {
    shell.writeShortcutLink(lnk("IDARA"), "create", { target: exe, args: "--x", description: "IDARA", appUserModelId: "ma.ordo.test" });
    shell.writeShortcutLink(lnk("notepad"), "create", { target: other });
    shell.writeShortcutLink(lnk("own icon"), "create", { target: exe, icon: other, iconIndex: 0 });
    for (const look of ["emerald", "cobalt", "ember"]) {
      const done = colourShortcuts({ shell, places: [dir, path.join(dir, "missing")], exe, icons, look });
      is(look, done.length === 1 && icon("IDARA").toLowerCase() === path.join(icons, `${look}.ico`).toLowerCase(), icon("IDARA"));
    }
    is("a second time: nothing to do", colourShortcuts({ shell, places: [dir], exe, icons, look: "ember" }).length === 0);
    const l = shell.readShortcutLink(lnk("IDARA"));
    is("the rest of the shortcut is kept", l.target.toLowerCase() === exe.toLowerCase() && l.args === "--x" && l.description === "IDARA" && l.appUserModelId === "ma.ordo.test", JSON.stringify(l));
    is("another program is not touched", !/electron.icons/i.test(icon("notepad")));
    is("an icon chosen by the user stays", icon("own icon").toLowerCase() === other.toLowerCase());
    is("the folders of Windows", fs.existsSync(placesOf(app)[0]) && fs.existsSync(placesOf(app)[1]), placesOf(app).join(" | "));
  } catch (e) {
    is("no error", false, String(e?.stack ?? e));
  }
  fs.rmSync(dir, { recursive: true, force: true });
  app.exit(bad ? 1 : 0);
});
