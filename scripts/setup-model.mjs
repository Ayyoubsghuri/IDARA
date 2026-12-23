#!/usr/bin/env node
/**
 * ORDO model setup from the command line (Windows, macOS, Linux). The desktop app does the same from its
 * "Install the model" button. See scripts/setup-core.mjs for the steps.
 *
 * Usage:   npm run setup            (or: node scripts/setup-model.mjs)
 * Options: --skip-pull   --no-test
 * Env:     ORDO_MODEL (default qwen3.6:35b-a3b), OLLAMA_HOST
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setupModel, testModel } from "./setup-core.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));
const log = (m) => console.log(`\x1b[36m[ORDO]\x1b[0m ${m}`);

let lastPct = -1;
const progress = ({ status, completed, total }) => {
  if (total > 0) {
    const pct = Math.floor((100 * completed) / total);
    if (pct !== lastPct) {
      lastPct = pct;
      process.stdout.write(`\r  ${status.slice(0, 40).padEnd(40)} ${String(pct).padStart(3)}%  (${(completed / 1e9).toFixed(2)} / ${(total / 1e9).toFixed(2)} GB)`);
    }
  } else if (status) {
    if (lastPct >= 0) process.stdout.write("\n");
    lastPct = -1;
    console.log(`  ${status}`);
  }
};

try {
  await setupModel({ root: ROOT, log, progress, skipPull: args.has("--skip-pull") });
  if (!args.has("--no-test")) {
    log("Quick test: « من أنت؟ » …");
    try {
      console.log(`\n  ${(await testModel()).slice(0, 400)}\n`);
    } catch (e) {
      log(`Test skipped: ${e.message}`);
    }
  }
  log("Done. Start ORDO with:  npm run dev   (or start.bat on Windows), then open http://localhost:3000");
} catch (e) {
  console.error(`\x1b[31m[ORDO] ${e.message}\x1b[0m`);
  process.exit(1);
}
