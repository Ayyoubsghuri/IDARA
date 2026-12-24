/** How a printed document looks: one style for the PDF of the window and the PDF made from a file. */
import fs from "fs";
import path from "path";
import { DATA_DIR } from "./config.ts";

const FACE = "ibm-plex-sans-arabic";
let faces = "";
/** IBM Plex Sans Arabic (SIL Open Font License), put into the page itself: the same on every computer. */
function arabicFaces(): string {
  if (faces) return faces;
  const dir = path.join(DATA_DIR, "fonts");
  try {
    // The Latin letters and the figures come from the same family.
    faces = ["arabic", "latin"].flatMap((script) => [400, 500, 700].map((w) => `@font-face{font-family:"Paper-${script}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(dir, `${FACE}-${script}-${w}.woff2`)).toString("base64")}) format("woff2")}`)).join("\n");
  } catch {
    return "";
  }
  return faces;
}
export function paperCss(rtl: boolean): string {
  const text = rtl ? '"Paper-latin","Paper-arabic","Segoe UI","Noto Sans Arabic",Arial,sans-serif' : "Arial,sans-serif";
  return `${rtl ? arabicFaces() : ""}
body{font-family:${text};font-size:${rtl ? "11.5pt" : "12pt"};line-height:${rtl ? 1.85 : 1.6};color:#1B2421;margin:0 6mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3{color:#2F5D50;font-weight:700;line-height:1.5;break-after:avoid}h1{font-size:17pt;margin:22px 0 8px}h2{font-size:14.5pt;margin:20px 0 6px}h3{font-size:12.5pt;margin:16px 0 4px}
h1.title{font-size:23pt;line-height:1.4;border-bottom:1.5pt solid #2F5D50;padding-bottom:10px;margin:0 0 18px}
p{margin:0 0 9px;orphans:3;widows:3}.small,.sub{font-size:9.5pt;color:#5F6B66}.nth{padding-inline-start:18px;text-indent:-18px}a{color:#1F6FB2}
ul{margin:4px 0 10px;padding-inline-start:20px}li{margin:0 0 5px}li::marker{color:#2F5D50}
table{border-collapse:collapse;width:100%;margin:12px 0}thead{display:table-header-group}tr{break-inside:avoid}td,th{border:1px solid #C9D3CE;padding:6px 8px;font-size:10.5pt;line-height:1.6;text-align:start}th{background:#2F5D50;color:#fff;font-weight:700}tr:nth-child(odd) td{background:#F2F6F4}
.img{text-align:center}img{max-width:100%;max-height:230mm}`;
}
