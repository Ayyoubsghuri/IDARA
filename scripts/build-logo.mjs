/**
 * Writes the logo: public/logo.svg, build-res/icon.svg and build-res/icon.png (1024 px, the icon of the app on Windows, macOS and Linux).
 *
 *     node scripts/build-logo.mjs
 *
 * The mark is the O of IDARA: a ring of fire around a light heart. (In dark mode the window draws it in eclipse: src/components/brand/Brand.tsx.)
 * Needs a Chromium for the PNG (playwright, or the browser given in CHROME).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
/** The ball alone, in a square of 512 whose centre is 256,256. */
export const ball = (r = 168) => {
  const k = r / 168, p = (x, y) => `${(256 + x * k).toFixed(1)} ${(256 + y * k).toFixed(1)}`;
  return `<g clip-path="url(#ball)"><circle cx="256" cy="256" r="${r}" fill="url(#molten)"/>
<g filter="url(#soft)"><path d="M${p(-150, 96)}C${p(-60, 190)} ${p(96, 176)} ${p(150, 60)}C${p(196, -50)} ${p(120, -150)} ${p(36, -176)}C${p(128, -92)} ${p(124, 36)} ${p(44, 84)}C${p(-30, 130)} ${p(-104, 122)} ${p(-150, 96)}Z" fill="url(#light)"/>
<ellipse cx="${256 - 17 * k}" cy="${256 - 15 * k}" rx="${111 * k}" ry="${106 * k}" transform="rotate(-24 256 256)" fill="#FFFAF2"/></g>
<g filter="url(#soft2)"><path d="M${p(-120, -96)}C${p(-60, -168)} ${p(30, -178)} ${p(70, -150)}C${p(10, -150)} ${p(-60, -124)} ${p(-120, -96)}Z" fill="#FF9A3D" fill-opacity=".7"/></g></g>
<circle cx="256" cy="256" r="${r - 1.6}" fill="none" stroke="url(#rim)" stroke-width="${3.4 * k}"/>`;
};
const defs = (r) => `<clipPath id="ball"><circle cx="256" cy="256" r="${r}"/></clipPath>
<linearGradient id="molten" x1=".12" y1=".06" x2=".84" y2=".95"><stop offset="0" stop-color="#A93204"/><stop offset=".36" stop-color="#DB4E07"/><stop offset=".68" stop-color="#FF7A14"/><stop offset="1" stop-color="#FF9F3A"/></linearGradient>
<linearGradient id="light" x1=".1" y1=".95" x2=".95" y2=".2"><stop offset="0" stop-color="#FF7A14"/><stop offset=".45" stop-color="#FFB452"/><stop offset=".72" stop-color="#FFC876"/><stop offset="1" stop-color="#FF9A33"/></linearGradient>
<linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9420A" stop-opacity=".7"/><stop offset=".5" stop-color="#FF8A1F" stop-opacity=".5"/><stop offset="1" stop-color="#F26A10" stop-opacity=".8"/></linearGradient>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${(r / 168) * 15}"/></filter>
<filter id="soft2" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="${(r / 168) * 11}"/></filter>`;

/** The icon: the ball by day, under the fire. */
const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><defs>${defs(158)}
<clipPath id="tile"><rect x="16" y="16" width="480" height="480" rx="112"/></clipPath>
<linearGradient id="fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A1A"/><stop offset=".3" stop-color="#FFA656"/><stop offset=".62" stop-color="#FFD0A3"/><stop offset="1" stop-color="#FFE3CB"/></linearGradient>
<filter id="pit" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="38"/></filter></defs>
<g clip-path="url(#tile)"><rect width="512" height="512" fill="url(#fire)"/><rect x="38" y="170" width="436" height="420" rx="150" fill="#FFF8F0" filter="url(#pit)"/></g>
<rect x="17.5" y="17.5" width="477" height="477" rx="110.5" fill="none" stroke="#B85A1A" stroke-opacity=".3" stroke-width="3"/>
${ball(158)}</svg>
`;
const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="80 80 352 352"><defs>${defs(168)}</defs>${ball(168)}</svg>
`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(path.join(ROOT, "public", "logo.svg"), logo);
  fs.writeFileSync(path.join(ROOT, "build-res", "icon.svg"), icon);
  const { createRequire } = await import("node:module");
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{width:1024px;height:1024px;display:block}</style>${icon}`);
  await page.screenshot({ path: path.join(ROOT, "build-res", "icon.png"), omitBackground: true });
  await browser.close();
  console.log("logo.svg, icon.svg and icon.png written");
}
