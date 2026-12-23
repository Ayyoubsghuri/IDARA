/**
 * Tables inside Word and PDF files, so every Excel tool can use them as data.
 * A .docx or .pdf given to a table tool is converted once to an Excel file in resultats/.tables/
 * (cached while the source file does not change).
 */
import fs from "fs";
import path from "path";
import { OUT, TABLES_DIR, rel, safeName, workPath } from "./config.ts";
import { wordText } from "./docxText.ts";
import { doclingPages } from "./docling.ts";
import { pdfBlocks } from "./pdfText.ts";
import { type Block, asGrid, isLabel, tableReader } from "./tableShape.ts";
import { Cell, saveExcel } from "./files.ts";

export type Grid = string[][];

/** Tables of a Word file, merged cells repeated so columns stay aligned. */
export async function docxTables(p: string): Promise<Grid[]> {
  const grids = await wordText(p).then((w) => gridsOf(w.blocks, w.above));
  return joinCut(grids);
}

/** The second part of a table cut by a page has the names of the first. */
const gridsOf = (all: Block[], above?: string[][]) => {
  // The data of the charts only when the file has no table of its own.
  const blocks = all.some((b) => "rows" in b && !b.figure) ? all.filter((b) => !("rows" in b && b.figure)) : all;
  const reader = tableReader(above);
  return blocks.flatMap((b) => {
    if (!("rows" in b)) return reader.text(), [];
    return [asGrid(b, reader.table(b))];
  });
};
const sameNames = (a: string[], b: string[]) => a.length === b.length && a.map(plainName).join("|") === b.map(plainName).join("|");
/** The same name can be read with other spaces on the next page. */
const plainName = (s: string) => s.normalize("NFKC").replace(/[\s\u0640\u200e\u200f]+/g, "").toLowerCase();
/** One form per person: all of them in one table. A list cut by a page: put together again. */
const joinCut = (grids: Grid[]) => grids.reduce<Grid[]>((out, g) => {
  const last = out[out.length - 1];
  if (last && last[0].length > 1 && sameNames(last[0], g[0]) && last[0].some(isLabel)) last.push(...g.slice(1));
  else out.push([...g]);
  return out;
}, []);

/** Tables of a PDF (ruled tables first, then text aligned in columns). */
export async function pdfTables(p: string): Promise<Grid[]> {
  if (doclingPages(p).size) {
    const exact = joinCut(gridsOf((await pdfBlocks(p)).blocks));
    if (exact.length) return exact;
  }
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: fs.readFileSync(p) });
  try {
    let tables: Grid[] = [];
    try {
      const r = await parser.getTable();
      tables = (r.mergedTables?.length ? r.mergedTables : r.pages.flatMap((pg) => pg.tables)).map((t) => t.map((row) => row.map((c) => String(c ?? "").replace(/\s+/g, " ").trim())));
    } catch {
      /* no ruled tables */
    }
    tables = tables.filter((t) => t.length >= 2 && Math.max(...t.map((r) => r.length)) >= 2);
    if (tables.length) return tables;
    // Not ruled: by the place of the words.
    tables = gridsOf((await pdfBlocks(p)).blocks);
    if (tables.length) return joinCut(tables);
    // Fallback 1: text items separated by a horizontal gap (tabs), with a normal then a small gap.
    for (const cellThreshold of [7, 2]) {
      const text = (await parser.getText({ cellSeparator: "\t", cellThreshold })).text;
      tables = splitBlocks(text.split(/\r?\n/).map((line) => line.trim().split(/\t+|\s{2,}/).map((c) => c.trim()).filter(Boolean)));
      if (tables.length) return tables;
    }
    // Fallback 2: lines that end with the same number of numbers (statistics tables).
    const lines = (await parser.getText()).text.split(/\r?\n/).map((l) => l.trim());
    return numericTailTables(lines);
  } finally {
    await parser.destroy();
  }
}

/** Consecutive rows with about the same number of cells (3+ rows, 2+ cells). */
function splitBlocks(rows: string[][]): Grid[] {
  const tables: Grid[] = [];
  let block: Grid = [];
  const flush = () => {
    if (block.length >= 3) tables.push(block);
    block = [];
  };
  for (const cells of rows) {
    if (cells.length >= 2 && (!block.length || Math.abs(cells.length - block[0].length) <= 1)) block.push(cells);
    else {
      flush();
      if (cells.length >= 2) block.push(cells);
    }
  }
  flush();
  return tables;
}

const NUM_TOKEN = /^[-+]?\d[\d\s.,]*%?$/;

function numericTailTables(lines: string[]): Grid[] {
  const tail = (l: string) => {
    const toks = l.split(/\s+/).filter(Boolean);
    let k = 0;
    while (k < toks.length - 1 && NUM_TOKEN.test(toks[toks.length - 1 - k])) k++;
    return { toks, k };
  };
  const tables: Grid[] = [];
  let i = 0;
  while (i < lines.length) {
    const { k } = tail(lines[i]);
    if (!k) { i++; continue; }
    let j = i;
    while (j < lines.length && tail(lines[j]).k === k) j++;
    if (j - i >= 2) {
      const rows = lines.slice(i, j).map((l) => {
        const { toks } = tail(l);
        return [toks.slice(0, toks.length - k).join(" "), ...toks.slice(toks.length - k)];
      });
      // Header: the line just above, its last k words as the number columns.
      const h = i > 0 ? lines[i - 1].split(/\s+/).filter(Boolean) : [];
      const header = h.length > k ? [h.slice(0, h.length - k).join(" "), ...h.slice(h.length - k)] : ["col_1", ...Array.from({ length: k }, (_, n) => `col_${n + 2}`)];
      tables.push([header, ...rows]);
    }
    i = Math.max(j, i + 1);
  }
  return tables;
}

export async function tablesOf(file: string): Promise<Grid[]> {
  const p = workPath(file);
  if (!fs.existsSync(p)) throw new Error(`file not found: ${file}. Use list_files.`);
  const ext = path.extname(p).toLowerCase();
  if (ext === ".docx") return docxTables(p);
  if (ext === ".pdf") return pdfTables(p);
  throw new Error(`${ext} is not a Word or PDF file`);
}

/** Grid -> columns + rows (first row = header; pads short rows). */
export function gridToFrame(g: Grid): { columns: string[]; rows: Record<string, Cell>[] } {
  const width = Math.max(...g.map((r) => r.length));
  const seen: Record<string, number> = {};
  const columns = Array.from({ length: width }, (_, i) => {
    const c = (g[0][i] ?? "").trim() || `col_${i + 1}`;
    seen[c] = (seen[c] ?? 0) + 1;
    return seen[c] > 1 ? `${c}_${seen[c]}` : c;
  });
  const rows = g.slice(1).map((r) => {
    const o: Record<string, Cell> = {};
    columns.forEach((c, i) => {
      const v = (r[i] ?? "").trim();
      const n = !/^0\d/.test(v) && /^-?[\d\s]+([.,]\d+)?$/.test(v) && v.replace(/\s/g, "").length < 16 ? Number(v.replace(/\s/g, "").replace(",", ".")) : NaN;
      o[c] = v === "" ? null : Number.isFinite(n) ? n : v;
    });
    return o;
  });
  return { columns, rows };
}

/**
 * A Word / PDF file given where a table is expected: returns the path of an Excel copy of its table
 * (`table` = 1-based index; 0 = the largest table). Other files are returned unchanged.
 */
export async function asTable(file: string, table = 0): Promise<string> {
  if (!file || !/\.(docx|pdf)$/i.test(file)) return file;
  const p = workPath(file);
  if (!fs.existsSync(p)) return file;
  const dir = TABLES_DIR;
  // "v3": the copies made by older versions could hold mixed columns.
  const cached = path.join(dir, `${safeName(path.parse(p).name)}${/\.pdf$/i.test(p) && doclingPages(p).size ? `_d${doclingPages(p).size}` : ""}_v3_t${table}.xlsx`);
  if (fs.existsSync(cached) && fs.statSync(cached).mtimeMs >= fs.statSync(p).mtimeMs) return rel(cached);
  const tables = await tablesOf(file);
  if (!tables.length) throw new Error(`no table found in ${file}. Use read_document to read its text.`);
  const pick = table > 0 ? tables[table - 1] : [...tables].sort((a, b) => b.length - a.length)[0];
  if (!pick) throw new Error(`${file} has ${tables.length} tables (table must be 1..${tables.length})`);
  const f = gridToFrame(pick);
  saveExcel(cached, f.columns, f.rows);
  return rel(cached);
}

/** extract_tables tool: every table of a Word/PDF file saved to one Excel file (one sheet each). */
export async function extract_tables(args: { path: string; output?: string; to?: string }) {
  if (!args.path) return { text: 'ERROR: path is missing: the PDF or Word file that has the tables.' };
  const XLSX = await import("xlsx");
  const tables = await tablesOf(String(args.path));
  if (!tables.length) return { text: `No table found in ${args.path}. Use read_document to read its text.` };
  if (/docx?|word/i.test(`${args.to ?? ""} ${path.extname(args.output ?? "")}`)) {
    const { tablesToWord } = await import("./pdfWord.ts");
    const stem = path.parse(String(args.path)).name;
    fs.mkdirSync(OUT, { recursive: true });
    let out = path.join(OUT, `${safeName(args.output ? path.parse(args.output).name : `${stem}_tableaux`)}.docx`);
    // The file the tables come from is never written over.
    if (path.resolve(out) === path.resolve(workPath(String(args.path)))) out = path.join(OUT, `${safeName(`${stem}_tableaux`)}.docx`);
    fs.writeFileSync(out, await tablesToWord(tables, stem.replace(/_/g, " ")));
    return { text: `Extracted ${tables.length} table(s) from ${args.path} to ${rel(out)}, from all the pages, ${tables.reduce((n, t) => n + t.length - 1, 0)} rows in all (a table that goes on over several pages is one table):\n${tables.map((t, i) => `Table ${i + 1}: ${t.length - 1} rows × ${t[0].length} columns — ${t[0].slice(0, 8).join(" | ")}`).slice(0, 60).join("\n")}`, links: [out] };
  }
  const wb = XLSX.utils.book_new();
  const lines: string[] = [];
  tables.forEach((t, i) => {
    const f = gridToFrame(t);
    const ws = XLSX.utils.aoa_to_sheet([f.columns, ...f.rows.map((r) => f.columns.map((c) => r[c] ?? null))]);
    XLSX.utils.book_append_sheet(wb, ws, `Tableau ${i + 1}`);
    lines.push(`Tableau ${i + 1}: ${f.rows.length} rows × ${f.columns.length} columns — ${f.columns.slice(0, 8).join(" | ")}`);
  });
  wb.Workbook = { Views: [{ RTL: tables.some((t) => t.some((r) => r.some((c) => /[\u0600-\u06FF]/.test(c)))) }] };
  const name = safeName(args.output ? (/\.xlsx$/i.test(args.output) ? args.output : `${args.output}.xlsx`) : `${path.parse(String(args.path)).name}_tableaux.xlsx`);
  const out = path.join(OUT, name);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(out, XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
  const first = gridToFrame(tables[0]);
  return {
    text: `Extracted ${tables.length} table(s) from ${args.path} to ${rel(out)} (one sheet per table):\n${lines.join("\n")}`,
    links: [out],
    first,
  };
}
