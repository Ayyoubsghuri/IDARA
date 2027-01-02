/** The colours of the cells of an Excel file, in words: "green", "light blue". Without them a model cannot know which rows are marked. */
import fs from "node:fs";
import path from "node:path";
import * as XLSX from "xlsx";

/** The fixed colours that old files name by a number (8 to 63). */
const OLD = "000000 FFFFFF FF0000 00FF00 0000FF FFFF00 FF00FF 00FFFF 800000 008000 000080 808000 800080 008080 C0C0C0 808080 9999FF 993366 FFFFCC CCFFFF 660066 FF8080 0066CC CCCCFF 000080 FF00FF FFFF00 00FFFF 800080 800000 008080 0000FF 00CCFF CCFFFF CCFFCC FFFF99 99CCFF FF99CC CC99FF FFCC99 3366FF 33CCCC 99CC00 FFCC00 FF9900 FF6600 666699 969696 003366 339966 003300 333300 993300 993366 333399 333333".split(" ");

/** The name a person gives to this colour; "" for white. */
export function colorName(hex: string): string {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  if (min > 0.985) return "";
  if (d < 0.06) return max < 0.15 ? "black" : l > 0.75 ? "light grey" : l < 0.35 ? "dark grey" : "grey";
  const h = (60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4)) % 360;
  if (h >= 14 && h < 45 && l < 0.42) return "brown";
  const name = h < 14 || h >= 345 ? "red" : h < 47 ? "orange" : h < 68 ? "yellow" : h < 165 ? "green" : h < 200 ? "turquoise" : h < 255 ? "blue" : h < 292 ? "purple" : "pink";
  if (name === "red" && l > 0.72) return "pink";
  return l > 0.72 ? `light ${name}` : l < 0.27 ? `dark ${name}` : name;
}

export interface Colored { r: number; c: number; color: string; hex: string }
const MOST = 4 * 1024 * 1024;
/** The coloured cells of a sheet, white ones left out. Colours that a rule of Excel gives (conditional formatting) are not in the cells. */
export function coloredCells(p: string, sheet: string): Colored[] {
  if (!/^\.(xlsx|xlsm|xls)$/i.test(path.extname(p)) || fs.statSync(p).size > MOST) return [];
  const ws = XLSX.read(fs.readFileSync(p), { type: "buffer", cellStyles: true, sheetStubs: true, sheets: sheet }).Sheets[sheet], out: Colored[] = [];
  for (const [k, v] of Object.entries(ws ?? {})) {
    if (k[0] === "!") continue;
    const s = (v as any)?.s, f = s?.fgColor;
    if (!f || !s.patternType || s.patternType === "none") continue;
    const at = f.indexed ?? f.index, hex = String(f.rgb ?? (at >= 8 ? OLD[at - 8] : "") ?? "").slice(-6).toUpperCase();
    const color = /^[0-9A-F]{6}$/.test(hex) ? colorName(hex) : "";
    if (color) out.push({ ...XLSX.utils.decode_cell(k), color, hex });
  }
  return out;
}

/** "B2:D4, F7": the cells as blocks, in the order of the sheet. */
function blocks(cells: Colored[], most: number): string {
  const left = new Set(cells.map((x) => `${x.r},${x.c}`)), out: string[] = [];
  for (const { r, c } of [...cells].sort((a, b) => a.r - b.r || a.c - b.c)) {
    if (!left.has(`${r},${c}`)) continue;
    if (out.length === most) return `${out.join(", ")}, … (${left.size} more cells)`;
    let w = 1, h = 1;
    while (left.has(`${r},${c + w}`)) w++;
    while (Array.from({ length: w }, (_, i) => left.has(`${r + h},${c + i}`)).every(Boolean)) h++;
    for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) left.delete(`${y},${x}`);
    out.push(XLSX.utils.encode_range({ s: { r, c }, e: { r: r + h - 1, c: c + w - 1 } }));
  }
  return out.join(", ");
}
/** What read_excel says of the colours, "" when there are none. */
export function colorsSaid(all: Colored[]): string {
  if (!all.length) return "";
  const kinds = new Map<string, Colored[]>();
  for (const x of all) kinds.set(x.hex, [...(kinds.get(x.hex) ?? []), x]);
  const list = [...kinds.values()].sort((a, b) => b.length - a.length), twice = (c: string) => list.filter((k) => k[0].color === c).length > 1;
  return `\nColours of the cells (addresses as in Excel): ${list.slice(0, 10).map((k) => `${k[0].color}${twice(k[0].color) ? ` #${k[0].hex}` : ""} = ${blocks(k, 14)} (${k.length})`).join("; ")}${list.length > 10 ? `; and ${list.length - 10} other colours` : ""}. To count or add by colour, run_code: readExcel gives also colors (for each row of rows, {column: colour}) and colorOf ({"B3": "green"}).`;
}
