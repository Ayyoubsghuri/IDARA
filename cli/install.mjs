/**
 * Makes "ordo" a command of Windows for this user (no administrator needed): a small ordo.cmd in the WindowsApps folder,
 * which is in the PATH of every Windows 10 / 11 user. The installer runs it, and the app again at each start (the app may have moved).
 *   node install.mjs            add        node install.mjs --remove   remove
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MARK = "rem ORDO in a terminal";

export function install({ remove = false } = {}) {
  if (process.platform !== "win32" || !process.env.LOCALAPPDATA) return null;
  const node = path.join(ROOT, "bin", "node", "node.exe");
  const dir = path.join(process.env.LOCALAPPDATA, "Microsoft", "WindowsApps");
  const file = path.join(dir, "ordo.cmd");
  const old = fs.existsSync(file) ? fs.readFileSync(file, "utf-8") : "";
  // Never touch a command of the same name that is not ours.
  if (old && !old.includes(MARK)) return null;
  if (remove) {
    // The scheduled requests would call a program that is gone.
    try {
      execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "Get-ScheduledTask -TaskPath '\\ORDO\\' -ErrorAction SilentlyContinue | Unregister-ScheduledTask -Confirm:$false"], { windowsHide: true, timeout: 30000, stdio: "ignore" });
    } catch {
      /* none */
    }
    fs.rmSync(file, { force: true });
    return file;
  }
  if (!fs.existsSync(node)) return null;
  // The path goes through %LOCALAPPDATA% when it can: a user name in Arabic or with accents would be garbled in a .cmd file.
  const local = process.env.LOCALAPPDATA.toLowerCase();
  const root = ROOT.toLowerCase().startsWith(`${local}\\`) ? `%LOCALAPPDATA%${ROOT.slice(local.length)}` : ROOT.replace(/%/g, "%%");
  const text = ["@echo off", MARK, "chcp 65001 >nul", "setlocal", `set "ORDO_APP=${root}"`, 'if not exist "%ORDO_APP%\\bin\\node\\node.exe" (', "  echo ORDO was moved or removed. Start the ORDO app once, or install it again.", "  exit /b 1", ")", '"%ORDO_APP%\\bin\\node\\node.exe" "%ORDO_APP%\\cli\\ordo.mjs" %*', ""].join("\r\n");
  if (text !== old) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, text);
  }
  // Some editions of Windows do not have this folder in the PATH.
  const has = (p) => String(p ?? "").toLowerCase().split(";").some((x) => x.trim().replace(/\\+$/, "").replace(/%localappdata%/g, local).replace(/%userprofile%/g, String(process.env.USERPROFILE).toLowerCase()) === dir.toLowerCase());
  if (!has(process.env.PATH ?? process.env.Path)) {
    const ps = "$k=[Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Environment',$true);$p=[string]$k.GetValue('Path','','DoNotExpandEnvironmentNames');if(-not (($p -split ';') -contains $env:ORDO_DIR)){$k.SetValue('Path',($p.TrimEnd(';')+';'+$env:ORDO_DIR).TrimStart(';'),'ExpandString')}";
    try {
      execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", ps], { windowsHide: true, timeout: 20000, env: { ...process.env, ORDO_DIR: dir } });
    } catch {
      /* the command still works from its own folder */
    }
  }
  return file;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(install({ remove: process.argv.includes("--remove") }) ?? "nothing to do");
