/** The look of the Excel files ORDO makes: names of the columns, borders, widths, numbers, printing; from the right when they are in Arabic. The data stays as it is, from cell A1. */
import fs from "node:fs";
import { rawExcel } from "./files.ts";
import { type Suspect } from "./spelling.ts";

const AR = /[\u0600-\u06ff]/, FONT = "Calibri", INK = "FF1F2937", LINE = "FFCBD5E1", HEAD = "FF1F3A5F", ZEBRA = "FFF4F7FB", TOTAL = "FFE2E8F0", DOUBT = "FFFFF2B3";
const fill = (argb: string) => ({ type: "pattern", pattern: "solid", fgColor: { argb } }) as const;
const shown = (v: any): string => (v === null || v === undefined ? "" : typeof v === "object" ? String(v.text ?? v.result ?? (v.richText ? v.richText.map((x: any) => x.text).join("") : "")) : String(v));
export const colName = (c: number): string => (c >= 26 ? colName(Math.floor(c / 26) - 1) : "") + String.fromCharCode(65 + (c % 26));

/** marks: for each sheet, the words to check in it (cells counted from the row of the names). They are shown in yellow with a note, and listed in a last sheet. */
export async function dressExcel(file: string, marks: Suspect[][] = []): Promise<void> {
  // A very big file would take too long and too much memory: it keeps the plain look.
  if (fs.statSync(file).size > 6_000_000) return;
  const mod: any = await import("exceljs"), wb = new (mod.default ?? mod).Workbook();
  await wb.xlsx.readFile(file);
  const sheets = [...wb.worksheets], todo: any[][] = [];
  let arabic = false;
  sheets.forEach((ws: any, k: number) => {
    const rows = ws.rowCount, cols = ws.columnCount;
    if (!rows || !cols || rows * cols > 250_000) return;
    const grid: string[][] = [];
    for (let r = 1; r <= rows; r++) grid.push(Array.from({ length: cols }, (_, c) => shown(ws.getCell(r, c + 1).value)));
    const some = grid.slice(0, 200).flat().filter((x) => /\p{L}/u.test(x)), rtl = some.filter((x) => AR.test(x)).length * 2 > some.length;
    arabic ||= rtl;
    ws.views = [{ state: "frozen", ySplit: 1, xSplit: 0, rightToLeft: rtl, showGridLines: false }];
    const widths = Array.from({ length: cols }, (_, c) => {
      const long = grid.slice(1, 400).map((r) => Math.max(0, ...r[c].split("\n").map((x) => x.length))).sort((a, b) => a - b), most = long[Math.floor(long.length * 0.95)] ?? 0;
      const word = Math.max(0, ...grid[0][c].split(/\s+/).map((x) => x.length));
      return Math.round(Math.min(44, Math.max(9, word + 4, Math.min(grid[0][c].length + 4, 20), most * 1.1 + 3)));
    });
    widths.forEach((w, c) => (ws.getColumn(c + 1).width = w));
    const line = { style: "thin", color: { argb: LINE } }, border = { top: line, left: line, bottom: line, right: line };
    const lines = (r: string[]) => Math.max(1, ...r.map((x, c) => x.split("\n").reduce((n, l) => n + Math.max(1, Math.ceil((l.length * 1.08) / (widths[c] - 1))), 0)));
    for (let r = 1; r <= rows; r++) {
      const g = grid[r - 1], row = ws.getRow(r), first = g.find((x) => x.trim()) ?? "", total = r > 2 && /^\s*(total|totaux|somme|sum|(ال)?مجموع|(ال)?إجمالي|الاجمالي)/i.test(first);
      row.height = Math.min(400, r === 1 ? Math.max(28, lines(g) * 16 + 10) : Math.max(20, lines(g) * 15.5 + 5));
      for (let c = 1; c <= cols; c++) {
        const x = ws.getCell(r, c), s = g[c - 1], number = typeof x.value === "number" || /^[\d\s.,/%:+-]+$/.test(s);
        // Cells of a file just read share their style: each one gets its own.
        x.style = { numFmt: x.numFmt };
        x.border = border;
        x.font = r === 1 ? { name: FONT, size: 11.5, bold: true, color: { argb: "FFFFFFFF" } } : { name: FONT, size: 11, bold: total, color: { argb: INK } };
        x.alignment = { vertical: "middle", horizontal: r === 1 || number ? "center" : AR.test(s) ? "right" : "left", indent: r === 1 || number ? 0 : 1, wrapText: true, readingOrder: AR.test(s) ? "rtl" : undefined };
        if (r === 1) x.fill = fill(HEAD);
        else if (total) x.fill = fill(TOTAL);
        else if (r % 2) x.fill = fill(ZEBRA);
      }
    }
    if (rows > 2 && !ws.autoFilter) ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: rows, column: cols } };
    ws.pageSetup = { paperSize: 9, orientation: cols > 5 || widths.reduce((a, b) => a + b, 0) > 95 ? "landscape" : "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0, horizontalCentered: true, printTitlesRow: "1:1", margins: { left: 0.4, right: 0.4, top: 0.55, bottom: 0.55, header: 0.25, footer: 0.25 } };
    ws.headerFooter = { oddFooter: "&C&P / &N" };
    const notes = new Map<string, string[]>();
    for (const m of marks[k] ?? []) for (const [r, c] of m.cells) {
      if (r >= rows || c >= cols) continue;
      const at = `${colName(c)}${r + 1}`;
      notes.set(at, [...(notes.get(at) ?? []), `${m.word} ← ${m.to.join(rtl ? " أو " : " / ")}`]);
      todo.push([ws.name, at, grid[r][c], m.word, m.to[0], m.to.slice(1).join(rtl ? "، " : ", ")]);
    }
    for (const [at, l] of notes) {
      const x = ws.getCell(at);
      x.style = { ...x.style, fill: fill(DOUBT) };
      x.font = { ...x.font, color: { argb: INK } };
      x.note = { texts: [{ font: { name: FONT, size: 10 }, text: `${rtl ? "للتحقق" : "To check"}:\n${l.join("\n")}` }], margins: { insetmode: "auto" } };
    }
  });
  if (todo.length) {
    let name = arabic ? "كلمات للتحقق" : "Words to check";
    while (wb.getWorksheet(name)) name += " 2";
    const ws = wb.addWorksheet(name, { views: [{ state: "frozen", ySplit: 1, rightToLeft: arabic, showGridLines: false }] });
    const several = new Set(todo.map((t) => t[0])).size > 1;
    ws.addRow([...(several ? [arabic ? "الجدول" : "Table"] : []), ...(arabic ? ["الخلية", "الكلمة كما هي", "الاقتراح", "اقتراحات أخرى", "النص الكامل"] : ["Cell", "As it is", "Suggestion", "Others", "Whole text"])]);
    for (const [sheet, at, text, word, to, more] of todo.slice(0, 3000)) {
      const row = ws.addRow([...(several ? [sheet] : []), at, word, to, more, text]);
      row.getCell(several ? 2 : 1).value = { text: at, hyperlink: `#'${String(sheet).replace(/'/g, "''")}'!${at}` };
    }
    const wide = [...(several ? [16] : []), 9, 20, 20, 26, 60];
    wide.forEach((w, i) => (ws.getColumn(i + 1).width = w));
    ws.eachRow((row: any, r: number) => (row.height = r === 1 ? 28 : 22 * Math.max(1, Math.ceil(shown(row.getCell(several ? 6 : 5).value).length / 58)), row.eachCell({ includeEmpty: true }, (x: any, c: number) => {
      const i = c - (several ? 1 : 0), line = { style: "thin", color: { argb: LINE } };
      x.border = { top: line, left: line, bottom: line, right: line };
      x.alignment = { vertical: "middle", horizontal: r === 1 || i <= 1 ? "center" : arabic ? "right" : "left", indent: r === 1 || i <= 1 ? 0 : 1, wrapText: true };
      x.font = { name: FONT, size: 11, bold: r === 1 || i === 3, underline: r > 1 && i === 1, color: { argb: r === 1 ? "FFFFFFFF" : i === 1 ? "FF1D4ED8" : i === 3 ? "FF166534" : INK } };
      if (r === 1) x.fill = fill(HEAD);
      else if (i === 2) x.fill = fill(DOUBT);
    })));
    ws.pageSetup = { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
  }
  // Written beside first: a file that cannot be finished never takes the place of the good one.
  const part = `${file}.part`;
  try {
    await wb.xlsx.writeFile(part);
    fs.renameSync(part, file);
  } finally {
    fs.rmSync(part, { force: true });
  }
}

/** The plain files that the tools have just written get their look. */
export async function dressNew(files: string[]): Promise<void> {
  for (const f of files) if (rawExcel.delete(f) && fs.existsSync(f)) await dressExcel(f).catch((e) => console.warn("[excel]", e?.message ?? e));
}
