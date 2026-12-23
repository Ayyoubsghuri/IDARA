/**
 * Model setup, shared by the command line (scripts/setup-model.mjs) and the app ("Install the model" button).
 *
 *  1. finds Ollama and starts it if it is not running,
 *  2. downloads the model (default qwen3.6:35b-a3b) with progress, same as `ollama pull`.
 * The knowledge of ORDO is not in the model: the app sends data/system_prompt.md and the tools with each request.
 */
import { execFile, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const MODEL_NAME = process.env.ORDO_MODEL || "qwen3.6:35b-a3b";
export const OLLAMA_URL = (process.env.OLLAMA_HOST || "http://127.0.0.1:11434")
  .replace(/^(?!https?:\/\/)/, "http://")
  .replace(/\/+$/, "")
  .replace("://0.0.0.0", "://127.0.0.1");
export const OLLAMA_DOWNLOAD = "https://ollama.com/download";

/** Path of the ollama executable, or null. Looks in PATH and the usual install folders. */
export function findOllama() {
  const candidates = ["ollama"];
  if (process.platform === "win32") {
    const local = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
    candidates.push(
      path.join(local, "Programs", "Ollama", "ollama.exe"),
      path.join(process.env.ProgramFiles || "C:\\Program Files", "Ollama", "ollama.exe")
    );
  } else if (process.platform === "darwin") {
    candidates.push("/usr/local/bin/ollama", "/opt/homebrew/bin/ollama", "/Applications/Ollama.app/Contents/Resources/ollama");
  } else {
    candidates.push("/usr/local/bin/ollama", "/usr/bin/ollama");
  }
  for (const c of candidates) {
    const r = spawnSync(c, ["--version"], { encoding: "utf-8", windowsHide: true });
    if (!r.error && r.status === 0) return c;
  }
  return null;
}

export async function ollamaUp() {
  try {
    const r = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(2500) });
    return r.ok;
  } catch {
    return false;
  }
}

export async function modelInstalled(name = MODEL_NAME) {
  try {
    const r = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(2500) });
    const j = await r.json();
    return (j.models ?? []).some((m) => m.name === name || m.name === `${name}:latest`);
  } catch {
    return false;
  }
}

/**
 * An Ollama started by ORDO 1.10.1 or older goes on after the update, without a console: every model it loads opens a black window.
 * It is stopped here, once per start of Windows, and started again hidden. The Ollama app, or one started by the user, is left alone.
 */
export async function stopOldOllama() {
  if (process.platform !== "win32") return false;
  const mark = path.join(os.homedir(), ".ordo-ollama");
  const boot = Math.round((Date.now() / 1000 - os.uptime()) / 60);
  try {
    if (Math.abs(Number(fs.readFileSync(mark, "utf-8")) - boot) <= 3) return false;
  } catch {
    /* not looked at yet */
  }
  const said = await new Promise((done) => execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", `
$all = Get-CimInstance Win32_Process
foreach ($p in $all | Where-Object { $_.Name -eq 'ollama.exe' -and $_.CommandLine -match '\\bserve\\b' }) {
  $console = $all | Where-Object { $_.ParentProcessId -eq $p.ProcessId -and $_.Name -match '^(conhost|OpenConsole)' }
  $parent = $all | Where-Object { $_.ProcessId -eq $p.ParentProcessId -and $_.CreationDate -le $p.CreationDate }
  if (-not $console -and (-not $parent -or $parent.Name -match '^(ORDO|electron|node)')) {
    $all | Where-Object { $_.ParentProcessId -eq $p.ProcessId -and $_.Name -match '^(ollama|llama)' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
    Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
    'stopped'
  }
}`], { windowsHide: true, timeout: 20000 }, (err, text) => done(err ? null : String(text))));
  if (said === null) return false;
  try {
    fs.writeFileSync(mark, String(boot));
  } catch {
    /* looked at again next time */
  }
  return /stopped/.test(said);
}

/** Start `ollama serve` in the background if Ollama is installed but not running. */
/** @param {string | null} ollama @param {(text: string) => void} [log] */
export async function ensureOllamaRunning(ollama, log = () => {}) {
  if ((await ollamaUp()) && !(ollama && (await stopOldOllama()))) return true;
  if (!ollama) return false;
  log("Ollama is not running: starting it in the background…");
  // On Windows a detached program has no console: each program Ollama starts would then open (and close) a black window.
  // Started this way it has a hidden one that they share, and it goes on when ORDO is closed.
  const child = process.platform === "win32"
    ? spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "Start-Process -FilePath $env:ORDO_OLLAMA -ArgumentList serve -WindowStyle Hidden"], { stdio: "ignore", windowsHide: true, env: { ...process.env, ORDO_OLLAMA: ollama } })
    : spawn(ollama, ["serve"], { detached: true, stdio: "ignore", windowsHide: true });
  child.on("error", () => {});
  child.unref();
  for (let i = 0; i < 30; i++) {
    if (await ollamaUp()) return true;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

async function pullWithProgress(onProgress, signal) {
  const res = await fetch(`${OLLAMA_URL}/api/pull`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL_NAME, stream: true }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(`Download failed: HTTP ${res.status} ${await res.text().catch(() => "")}`);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const j = JSON.parse(line);
      if (j.error) throw new Error(j.error);
      onProgress({ status: j.status ?? "", completed: j.completed ?? 0, total: j.total ?? 0 });
    }
  }
}

/**
 * Full setup. Callbacks: log(text), progress({status, completed, total}).
 * @param {{ root?: string, outDir?: string, log?: (text: string) => void,
 *   progress?: (p: { status: string, completed: number, total: number }) => void,
 *   skipPull?: boolean, signal?: AbortSignal }} options
 */
export async function setupModel({ log = () => {}, progress = () => {}, skipPull = false, signal } = {}) {
  log(`Setting up the "${MODEL_NAME}" model`);
  const ollama = findOllama();
  if (ollama) log(`Ollama found: ${ollama}`);
  if (!(await ensureOllamaRunning(ollama, log))) {
    throw new Error(
      ollama
        ? `Ollama did not start. Open the Ollama app and try again.`
        : `Ollama is not installed. Install it from ${OLLAMA_DOWNLOAD}` +
            (process.platform === "win32" ? " (or: winget install -e --id Ollama.Ollama)" : "") +
            ", then try again."
    );
  }
  log(`Ollama is running at ${OLLAMA_URL}`);
  if (!skipPull) {
    log(`Downloading ${MODEL_NAME} (about 24 GB the first time; already downloaded parts are skipped)…`);
    await pullWithProgress(progress, signal);
  }
  if (!(await modelInstalled())) throw new Error(`"${MODEL_NAME}" is not in Ollama after the download.`);
  log(`The "${MODEL_NAME}" model is ready.`);
}

/** Ask the model one question (used as a smoke test). */
export async function testModel(question = "من أنت؟") {
  const r = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL_NAME, stream: false, think: false, messages: [{ role: "user", content: question }] }),
    signal: AbortSignal.timeout(300000),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return String(j.message?.content ?? "").trim();
}
