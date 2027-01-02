/** npx tsx scripts/test-in-time.ts: the colours of Excel cells, searches in circles, the time limit, the second look, and pages about the GAIA test. Everything is invented. */
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import ExcelJS from "exceljs";

let bad = 0;
const is = (what: string, ok: unknown, saw: unknown = "") => { console.log(`${ok ? "ok  " : "BAD "} ${what} ${ok ? "" : JSON.stringify(saw)?.slice(0, 1500)}`); if (!ok) bad++; };
const home = fs.mkdtempSync(path.join(os.tmpdir(), "idara time "));
process.env.ORDO_WORK_DIR = home;
process.env.ORDO_STATE_DIR = path.join(home, ".ordo");

// The stand-in for the model; its address is read when the app is loaded.
let turn: (x: any) => any = () => ({ content: "" });
const calls: any[] = [];
const ollama = http.createServer((req, res) => {
  let b = "";
  req.on("data", (c) => (b += c)).on("end", async () => {
    if (req.url === "/api/tags") return void res.end(JSON.stringify({ models: [{ name: "fake:1b", model: "fake:1b", size: 1, details: {} }] }));
    if (req.url === "/api/show") return void res.end(JSON.stringify({ capabilities: ["completion", "tools", "thinking"], model_info: {} }));
    if (req.url !== "/api/chat") return void res.end("{}");
    const m = JSON.parse(b);
    if (m.format) return void res.end(`${JSON.stringify({ message: { role: "assistant", content: "{}" }, done: true })}\n`);
    calls.push(m);
    const r = await turn(m);
    if (r.slow) { res.write(`${JSON.stringify({ message: { role: "assistant", content: "", thinking: "It may be the harbour of Example Bay. " }, done: false })}\n`); return void setTimeout(() => res.end(), r.slow); }
    res.end(`${JSON.stringify({ message: { role: "assistant", content: r.content ?? "", ...(r.tool ? { tool_calls: [{ function: r.tool }] } : {}) }, done: true })}\n`);
  });
}).listen(0);
await new Promise((r) => setTimeout(r, 100));
process.env.OLLAMA_HOST_URL = `http://127.0.0.1:${(ollama.address() as any).port}`;

// ------------------------------------------------------------------ colours
const { colorName } = await import("../server/cellColors.ts");
const named = { FF0000: "red", "00FF00": "green", C6EFCE: "light green", FFC7CE: "pink", FFFF00: "yellow", FFEB9C: "light yellow", "4472C4": "blue", FFFFFF: "", "000000": "black", D9D9D9: "light grey", FFC000: "orange", "7030A0": "purple", "833C0B": "brown" };
for (const [hex, name] of Object.entries(named)) is(`#${hex} is ${name || "white: not said"}`, colorName(hex) === name, colorName(hex));
const wb = new ExcelJS.Workbook(), ws = wb.addWorksheet("Costs"), paint = (c: any, argb: string) => (c.fill = { type: "pattern", pattern: "solid", fgColor: { argb } });
ws.addRow(["A title over the table"]); ws.addRow([]);
ws.addRow(["Item", "Amount", "State"]);
for (const r of [["roof", 1000, "paid"], ["door", 500, "late"], [], ["wall", 250, "paid"], ["lamp", 40, "late"]]) ws.addRow(r);
for (const r of [4, 7]) for (let c = 1; c <= 3; c++) paint(ws.getCell(r, c), "FF00B050");
ws.getCell("B5").fill = { type: "pattern", pattern: "solid", fgColor: { theme: 5, tint: 0.4 } as any };
const plots = wb.addWorksheet("Plots");
for (let r = 1; r <= 4; r++) for (let c = 1; c <= 5; c++) paint(plots.getCell(r, c), (r + c) % 3 ? "FF00FF00" : "FF0000FF");
fs.mkdirSync(path.join(home, "uploads"), { recursive: true });
await wb.xlsx.writeFile(path.join(home, "uploads", "costs.xlsx"));
const F = await import("../server/files.ts"), { run_code } = await import("../server/codeRunner.ts");
const said = F.read_excel({ path: "uploads/costs.xlsx" }).text;
is("the colours are said, with where they are", /green = A4:C4, A7:C7 \(6\)/.test(said) && /B5/.test(said), said);
is("a sheet with colours and no words", /green = .*\(\d+\).*blue = /.test(F.read_excel({ path: "uploads/costs.xlsx", sheet: "Plots" }).text), F.read_excel({ path: "uploads/costs.xlsx", sheet: "Plots" }).text);
const sum = await run_code({ code: `const t = await readExcel("uploads/costs.xlsx"); return t.rows.reduce((n, r, i) => n + (t.colors[i].Amount === "green" ? r.Amount : 0), 0) + " " + (await readExcel("uploads/costs.xlsx", "Plots")).colorOf.B1`, timeout_s: undefined } as any);
is("the green rows are added, over an empty line", /1250 blue/.test(sum.text), sum.text);
fs.writeFileSync(path.join(home, "uploads", "plain.csv"), "a,b\n1,2\n");
is("no colours, no word about them", !/olour/.test(F.read_excel({ path: "uploads/plain.csv" }).text));

// ------------------------------------------------------------------ circles, second look
const T = await import("../server/inTime.ts");
const page = (n: number) => Array.from({ length: 6 }, (_, i) => `this is the line ${i} of the invented page ${n}, long enough to count`).join("\n");
let s = new T.Search();
const told = [1, 1, 1, 1].map((n) => s.see("web_search", true, page(n)));
is("the same again three times is told", !told[0] && !told[1] && !told[2] && /brought nothing new/.test(told[3]), told);
is("something new: all is well again", !s.see("web_read", true, page(2)) && !s.stuck);
for (let i = 0; i < 8; i++) s.see("web_search", true, page(2));
is("eight times nothing new: it has to answer", s.stuck);
s = new T.Search();
const many = Array.from({ length: 16 }, (_, i) => s.see(i % 2 ? "web_read" : "web_search", true, page(i + 10)));
is("new pages each time: asked at 8 and 16 what is missing, never stopped", !s.stuck && many.every((m, i) => Boolean(m) === ((i + 1) % 8 === 0)), many);
s = new T.Search();
for (let i = 0; i < 12; i++) s.see("browser_do", true, page(1));
is("clicks in a form are no circle", !s.stuck);
const ran = (name: string, files: string[] = []) => [{ name, args: {}, ok: true, text: "3", files }];
is("a second look: code, and a question about a file", T.worthALook("what is left?", ran("run_code")) && T.worthALook("Who did not give a gift?", ran("read_document")) && T.worthALook("شحال من واحد خلص؟", ran("read_excel")));
is("no second look: a summary, a file that was made, the web, no tool", !T.worthALook("summarize this", ran("read_document")) && !T.worthALook("how many? make an excel", ran("run_code", ["a.xlsx"])) && !T.worthALook("who is it", ran("web_search")) && !T.worthALook("how many", []));

// ------------------------------------------------------------------ pages about the test
const G = await import("../server/ownTest.ts"), asks = "In the invented village of Lower Mapleton, how many of the seven bakers that open before dawn also sell lamps on market days?";
G.testAsks(asks);
is("outside the test nothing is left out", !G.tells("https://huggingface.co/datasets/gaia-benchmark/GAIA"));
process.env.IDARA_GAIA = home;
is("in the test: its pages, and its question word for word", G.tells("https://huggingface.co/datasets/gaia-benchmark/GAIA") && G.tells("https://example.com", "My agent", `x ${asks.toUpperCase().replace(/,/g, "")} Answer: 4`));
is("other pages stay", !G.tells("https://example.com/gaia", "Gaia, the goddess", "Gaia is the earth in the old stories of Greece. The Gaia telescope counts stars.") && !G.tells("https://example.com", "Lower Mapleton", "The seven bakers of Lower Mapleton open before dawn."));
delete process.env.IDARA_GAIA;

// ------------------------------------------------------------------ in the app
const { startServer } = await import("../server/app.ts");
const port = await startServer({ port: 0, production: true });
const ask = async (q: string, settings = {}) => {
  calls.length = 0;
  const t = await fetch(`http://127.0.0.1:${port}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ session: `t${Math.random()}`, settings: { model: "fake:1b", ...settings }, messages: [{ role: "user", content: q }] }) }).then((r) => r.text());
  return t.split("\n\n").filter((l) => l.startsWith("data: ")).map((l) => JSON.parse(l.slice(6))).filter((e) => e.type === "text_delta").map((e) => e.text).join("");
};
const lastOf = (m: any) => String(m.messages.at(-1).content), code = { name: "run_code", arguments: { code: "return 100" } };
turn = (m) => (/Automatic check/.test(lastOf(m)) ? { content: "Three balls are left." } : m.messages.some((x: any) => x.role === "tool") ? { content: "A hundred balls are left." } : { tool: code });
let a = await ask("Use run_code: a machine takes balls away by an invented rule. How many are left at the end?", { thinkingLevel: "medium" });
is("a figure from code is looked at again, and only the last answer is shown", /Three balls/.test(a) && !/hundred/.test(a) && calls.filter((m) => /Before it goes out/.test(lastOf(m))).length === 1, [a, calls.length]);
turn = (m) => (/Automatic check/.test(lastOf(m)) ? { content: "" } : m.messages.some((x: any) => x.role === "tool") ? { content: "A hundred balls are left." } : { tool: code });
a = await ask("Use run_code: a machine takes balls away by another invented rule. How many are left at the end?", { thinkingLevel: "medium" });
is("nothing said at the second look: the first answer stands", (a.match(/hundred balls/g) ?? []).length === 1, a);
a = await ask("Use run_code: a machine takes balls away by a third invented rule. How many are left at the end?", { thinkingLevel: "low" });
is("a model that does not think is not asked again", !calls.some((m) => /Before it goes out/.test(lastOf(m))) && /hundred/.test(a), a);
turn = (m) => (/time is nearly over/.test(lastOf(m)) ? { content: "Most likely Example Bay, but that is not certain." } : { slow: 40_000 });
let from = Date.now();
a = await ask("Which invented harbour is meant in the old song of the sailors?", { minutes: 0.05 });
is("the time for work is over in the middle of a thought: the best answer comes", /Most likely Example Bay/.test(a) && Date.now() - from < 20_000, [a, Date.now() - from, calls.map(lastOf).map((x) => x.slice(0, 90))]);
is("its thoughts are not lost, and no long thinking comes before the answer", /harbour of Example Bay/.test(lastOf(calls.at(-1))) && calls.at(-1).think === false && !calls.at(-1).tools, calls.at(-1)?.think);
turn = (m) => (/time is nearly over/.test(lastOf(m)) ? { content: "Not finished in time." } : { tool: { name: "run_code", arguments: { code: "while (true) {}", timeout_s: 60 } } });
from = Date.now();
a = await ask("Use run_code: how many numbers has the invented endless list?", { minutes: 0.05 });
is("a tool that takes too long does not hold the answer", /Not finished in time/.test(a) && Date.now() - from < 20_000, [a, Date.now() - from]);
turn = () => ({ content: "Paris." });
a = await ask("What is the capital of France? One word.");
is("without a limit, and without tools: as before", /Paris/.test(a) && !calls.some((m) => /nearly over|Before it goes out/.test(lastOf(m))), a);

fs.rmSync(home, { recursive: true, force: true });
console.log(bad ? `${bad} BAD` : "all right");
process.exit(bad ? 1 : 0);
