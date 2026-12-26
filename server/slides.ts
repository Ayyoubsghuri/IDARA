/**
 * The design of the PowerPoint files: light grey pages with thin lines, a black label with an arrow, large thin
 * headings whose end is grey, steel blue blocks, huge figures with their dots, and the High Atlas in black ink (drawn
 * from the Copernicus elevation data). Everything but the mountains is made of real PowerPoint shapes, texts, tables
 * and charts, so that the user can change it.
 */
import fs from "fs";
import path from "path";
import { DATA_DIR } from "./config.ts";

const AR = /[\u0600-\u06ff]/;
let W = 13.333;
const H = 7.5;
/** Edges of the page: where the thin lines are. */
const X0 = 0.55;
let X1 = W - 0.55;

export interface Look { page: string; ink: string; soft: string; line: string; blue: string; card: string; dark: boolean; green?: boolean; /** Colour of the headings. */ title?: string; /** Size of the texts, 1 = as designed. */ size?: number; /** In the presentation of someone else: its own background, no number, no capitals. */ plain?: boolean;
  /** One of the styles of data/design/styles.json. */ style?: Style }
/** A style: its colours, the font of its titles, its corners and what is drawn behind. */
export interface Style {
  id: string; name: string; for: string; page: string; to: string; ink: string; soft: string; line: string; card: string; edge: string; accent: string; ramp: string[]; round: number; font: string; art: string; dark: boolean;
  stops?: string[]; glow?: Array<{ x: number; y: number; color: string; opacity: number }>;
}
let styleList: Record<string, Style> | null = null;
export function stylesOf(): Record<string, Style> {
  if (styleList) return styleList;
  try {
    const all = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "design", "styles.json"), "utf-8")).styles as Record<string, Omit<Style, "id">>;
    styleList = Object.fromEntries(Object.entries(all).map(([id, s]) => [id, { id, ...s }]));
  } catch {
    styleList = {};
  }
  return styleList;
}
/** "dark tech", "Dark_Tech", "Bauhaus style" → the name of the style. */
export function styleNamed(v: unknown): string | undefined {
  const flat = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").replace(/\b(style|theme|look|design)\b/g, "").replace(/\s+/g, " ").trim(), q = flat(String(v ?? ""));
  if (!q) return undefined;
  return Object.values(stylesOf()).find((s) => flat(s.id) === q || flat(s.name) === q)?.id;
}
/** What the user asked for one slide. */
export interface Touch { background?: string; text?: string; title?: string; size?: number }
export const blend = (a: string, b: string, k: number) => [0, 2, 4].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
const bright = (hex: string) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).reduce((n, v, i) => n + v * [0.3, 0.59, 0.11][i], 0);
export function lookOf(theme?: string, accent?: string, touch: Touch = {}): Look {
  const L = baseLook(theme, accent);
  if (touch.background) {
    const page = touch.background.replace("#", "").toUpperCase(), dark = bright(page) < 0.5, ink = dark ? "F4F4F1" : "2B2B2B";
    Object.assign(L, { page, dark, ink, soft: blend(ink, page, 0.35).toUpperCase(), line: blend(page, ink, 0.22).toUpperCase(), card: dark ? blend(page, "FFFFFF", 0.09).toUpperCase() : "FFFFFF" });
    // Blocks of the colour of the page would not be seen.
    if (Math.abs(bright(L.blue) - bright(page)) < 0.08) L.blue = blend(L.blue, dark ? "FFFFFF" : "000000", 0.3).toUpperCase();
  }
  if (touch.text) L.ink = touch.text.replace("#", "").toUpperCase();
  if (touch.title) L.title = touch.title.replace("#", "").toUpperCase();
  if (touch.size) L.size = Math.min(1.8, Math.max(0.5, touch.size));
  return L;
}
function baseLook(theme?: string, accent?: string): Look {
  const blue = (accent ?? "#6f93b5").replace("#", "").toUpperCase();
  const style = theme ? stylesOf()[theme] : undefined;
  if (style) return { page: style.page, ink: style.ink, soft: style.soft, line: style.line, blue: accent ? blue : style.accent, card: style.card, dark: style.dark, green: true, style: accent ? { ...style, accent: blue, ramp: [blue, ...style.ramp.slice(1)] } : style };
  if (theme === "green") return { page: "FBF8F4", ink: "333333", soft: "6B7570", line: "D5DDD8", blue: accent ? blue : "5C8276", card: "FFFFFF", dark: false, green: true };
  return theme === "dark"
    ? { page: "0E0F11", ink: "F5F5F5", soft: "8B8F94", line: "3A3D41", blue, card: "17191C", dark: true }
    : { page: "F5F5F5", ink: "0B0B0B", soft: "9A9A9A", line: "C4C4C4", blue, card: "FFFFFF", dark: false };
}

/** For a model of this computer, IDARA chooses the look from the subject, as the guide of the styles says. Only clear subjects: all others get the green one. */
const SUBJECTS: Array<[string, RegExp]> = [
  ["medical_pulse", /\b(medic(al|ine)|m[ée]decine|m[ée]dical\w*|hospitals?|h[ôo]pital|patients?|diabet\w*|cancer|vaccin\w*|disease|maladies?|nurs(e|ing)|pharmac\w*)\b|طب|مستشفى|مرض|الصحة/i],
  ["kindergarten_pop", /\b(kindergarten|for (kids|children)|kids|preschool|maternelle|pour (les )?enfants)\b|للأطفال|روضة/i],
  ["dark_tech", /\b(artificial intelligence|AI|IA|intelligence artificielle|machine learning|software|programming|cyber ?security|cybers[ée]curit[ée]|cloud computing|blockchain|data science|logiciels?)\b|الذكاء الاصطناعي|البرمجة|الأمن السيبراني/],
  ["cyberpunk_neon", /\b(video games?|jeux vid[ée]o|esports?|gaming)\b|ألعاب الفيديو/i],
  ["champagne_gold", /\b(wedding|mariage|award ceremony|remise des prix)\b|زفاف|عرس/i],
  ["earth_concrete", /\b(architecture|construction|civil engineering|g[ée]nie civil|urbanisme|bridges?)\b|العمارة|البناء/i],
  ["safari_savanna", /\b(safari|wildlife|travel guide|voyage|desert trip|road trip)\b|السفر|رحلة/i],
  ["botanic_forest", /\b(forests?|for[êe]ts?|biodiversity|biodiversit[ée]|climate change|changement climatique|deforestation)\b|الغابات|التنوع البيولوجي|تغير المناخ/i],
  ["fresh_green", /\b(nutrition|healthy (food|eating)|organic food|agricultur\w*|farming|vegetables?|alimentation)\b|التغذية|الفلاحة|الزراعة/i],
  ["sakura_wabi", /\b(japan(ese)?|japon(ais)?)\b|اليابان/i],
  ["noir_film", /\b(cinema|cin[ée]ma|film history|photograph(y|ers?)|photographie)\b|السينما|التصوير الفوتوغرافي/i],
  ["luxury_purple", /\b(luxury|luxe|jewel\w*|haute couture|perfumes?|parfums?)\b|الفخامة|المجوهرات|العطور/i],
  ["candy_pastel", /\b(cakes?|pastry|p[âa]tisserie|sweets|desserts?)\b|الحلويات/i],
  ["vibrant_rainbow", /\b(marketing campaign|social media|r[ée]seaux sociaux|festival)\b|وسائل التواصل|مهرجان/i],
  ["xiaomi_orange", /\b(product launch|lancement (de|d'un) produit|electric cars?|smartphones?)\b|إطلاق منتج/i],
  ["ember", /\b(start-?ups?|pitch deck|investors?)\b|شركة ناشئة/i],
];
/** The style the user names: "in bauhaus style", "theme black and gold", "dark tech". A single common word counts only next to style, theme, look or design. */
function namedStyle(asked: string): string | undefined {
  const t = ` ${asked.toLowerCase().replace(/[^a-z0-9]+/g, " ")} `;
  return Object.values(stylesOf()).find((s) => [s.id, s.name].some((n) => {
    const w = n.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    return (/^(dark_tech|cyberpunk_neon|bauhaus_block|liquid_glass|kindergarten_pop|luxury_purple|chrome_y2k|retro_70s)$/.test(s.id) && n === s.id && t.includes(` ${w} `))
      || new RegExp(` ${w} (style|theme|look|design) | (style|theme|look|design) (is |of |like )?${w} `).test(t);
  }))?.id;
}
export function subjectStyle(asked: string): string | undefined {
  const last = asked.split("\n").pop() ?? "";
  if (/\b(green|vert)\b|أخضر/i.test(last)) return undefined;
  const id = namedStyle(last) ?? SUBJECTS.find(([, re]) => re.test(last))?.[0];
  return id && stylesOf()[id] ? id : undefined;
}
/** The design and the colour follow the words of the user, then the subject, not a choice of the model: without them, the green one. */
export function askedLook(args: Record<string, unknown>, asked: string): Record<string, unknown> {
  const { theme: _t, accent, ...rest } = args;
  const dark = /\bdark\b|\bsombres?\b|\bblack (theme|design|background|slides?)|\bfond noir\b|داكن|غامق|(خلفية|تصميم) (سوداء|أسود)/i.test(asked), blue = /\bblue\b|\bbleue?s?\b|[أا]?زرقا?ء?(?![\u0600-\u06ff])/i.test(asked);
  const style = namedStyle(asked.split("\n").pop() ?? "") ?? (dark || blue ? undefined : subjectStyle(asked));
  const colour = /#[0-9a-f]{3,6}\b|\b(colou?rs?|couleurs?|red|orange|yellow|purple|violet|pink|brown|gold|rouge|jaune|rose|marron|dor[ée]e?)\b|لون|ألوان|[أا]حمر|برتقالي|[أا]صفر|بنفسجي|وردي|ذهبي/i.test(asked);
  return { ...rest, ...(style ? { theme: style } : dark ? { theme: "dark" } : blue ? { theme: "blue" } : {}), ...(accent && colour ? { accent } : {}) };
}

/** A model of an API chooses the look for the subject; a style the user names is still the one that is used. */
export function apiLook(args: Record<string, unknown>, asked: string): Record<string, unknown> {
  const last = asked.split("\n").pop() ?? "";
  const named = Object.keys(stylesOf()).find((id) => id.includes("_") && new RegExp(`\\b${id.replace(/_/g, "[ _-]")}\\b`, "i").test(last));
  return named ? { ...args, theme: named } : args;
}

export interface Picture { data: string; w: number; h: number; /** A photo: it may be cut to fill its place. */ photo?: boolean }
export interface Slide {
  title: string; subtitle?: string; label?: string; bullets: string[]; layout?: string; notes?: string; /** Where its facts come from, in small letters at the foot. */ source?: string;
  table?: { columns: string[]; rows: unknown[][] }; img?: Picture | null;
  /** Two or three things side by side. */ compare?: Array<{ title: string; points: string[] }>;
  chart?: { type: string; data: Array<{ label: string; value: number }> };
}

const art = (name: string) => `data:image/png;base64,${fs.readFileSync(path.join(DATA_DIR, "design", name)).toString("base64")}`;
const bare = (s: string) => s.replace(/\*\*|__/g, "").replace(/^\s*(?:[-*•▪◦–]|\d{1,2}[.)])\s+/, "").trim();
/** Text dark enough on the blue chosen by the user? */
const onColor = (hex: string) => {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.3 * r + 0.59 * g + 0.11 * b > 0.72 ? "0B0B0B" : "FFFFFF";
};

/** The wide ribbons of the green design, as a picture for the background. */
export function ribbons(ground: string, ribbon: string) {
  const c = ["M173-162C250 302 518 454 826 648S1152 972 1171 1296", "M2074-130C1728 302 1382 432 960 605S250 929 192 1296", "M691-130C864 216 1306 389 1613 562S1958 929 2150 1188"];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><rect width="1920" height="1080" fill="#${ground}"/><g fill="none" stroke="#${ribbon}" stroke-width="177">${c.map((d) => `<path d="${d}"/>`).join("")}</g></svg>`;
}

/** Black or white, whichever is read best on this colour. */
const readable = (hex: string) => {
  const v = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)), l = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  return 1.05 / (l + 0.05) >= 3.4 ? "FFFFFF" : "140A06";
};
/** What is behind the pages of a style: quiet on a page, stronger on the cover. */
export function styleGround(st: Style, cover: boolean): string {
  const W = 1920, H = 1080, k = cover ? 1 : 0.42, A = st.accent, B = st.ramp[1] ?? A, defs: string[] = [], out: string[] = [];
  const spot = (x: number, y: number, r: number, color: string, o: number, ry = r) => {
    const id = `g${defs.length}`;
    defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="#${color}" stop-opacity="${(o * k).toFixed(3)}"/><stop offset="1" stop-color="#${color}" stop-opacity="0"/></radialGradient>`);
    out.push(`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#${id})"/>`);
  };
  // The same drawing every time: no chance in it.
  let seed = 7;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stops = st.stops ?? [st.page, st.to];
  const ground = `<linearGradient id="bg" x1="0" y1="0" x2="${st.stops ? 1 : 0.25}" y2="1">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="#${cover ? c : blend(st.page, c, st.stops ? 0.35 : 0.6)}"/>`).join("")}</linearGradient>`;
  for (const g of st.glow ?? []) spot((g.x * W) / 100, (g.y * H) / 100, 780, g.color, g.opacity * 0.8);
  const line = (d: string, color: string, w: number, o: number) => out.push(`<path d="${d}" fill="none" stroke="#${color}" stroke-width="${w}" stroke-opacity="${(o * k).toFixed(3)}"/>`);
  switch (st.art) {
    case "dots":
      for (let x = 60; x < W; x += 60) for (let y = 60; y < H; y += 60) out.push(`<circle cx="${x}" cy="${y}" r="1.6" fill="#${st.ink}" fill-opacity="${cover ? 0.13 : 0.06}"/>`);
      if (!st.glow) spot(W * 0.8, H * 0.2, 800, A, 0.3);
      break;
    case "glow": spot(W * 0.72, H * 1.05, 900, A, 0.5, 620); break;
    case "lines":
      for (let y = 0; y < H; y += 6) out.push(`<rect y="${y}" width="${W}" height="1.5" fill="#${st.ink}" fill-opacity="${cover ? 0.04 : 0.022}"/>`);
      spot(W * 0.92, H * 0.1, 700, B, 0.4), spot(W * 0.05, H, 700, A, 0.28);
      if (cover) line(`M0 ${H - 42}H${W}`, A, 3, 0.9), line(`M0 ${H - 30}H${W * 0.62}`, B, 3, 0.9);
      break;
    case "stars":
      for (let i = 0; i < 260; i++) out.push(`<circle cx="${(next() * W).toFixed(0)}" cy="${(next() * H).toFixed(0)}" r="${(0.6 + next() * 1.8).toFixed(1)}" fill="#${st.ink}" fill-opacity="${((0.15 + next() * 0.5) * k).toFixed(2)}"/>`);
      if (cover) for (let i = 0; i < 9; i++) line(`M0 ${(H * 0.72 + i * i * 5).toFixed(0)}H${W}`, B, 1.5, 0.5);
      if (cover) for (let i = -9; i < 10; i++) line(`M${W / 2 + i * 40} ${H * 0.72}L${W / 2 + i * 330} ${H}`, B, 1.5, 0.5);
      break;
    case "frame":
      out.push(`<rect x="36" y="36" width="${W - 72}" height="${H - 72}" fill="none" stroke="#${A}" stroke-opacity="${cover ? 0.9 : 0.35}" stroke-width="2"/>`);
      if (cover) out.push(`<rect x="50" y="50" width="${W - 100}" height="${H - 100}" fill="none" stroke="#${A}" stroke-opacity=".45" stroke-width="1"/>`, `<path d="M${W - 330} ${H / 2}l130-130 130 130-130 130z" fill="none" stroke="#${A}" stroke-opacity=".5" stroke-width="2"/>`, `<path d="M${W - 290} ${H / 2}l90-90 90 90-90 90z" fill="#${A}" fill-opacity=".12" stroke="#${A}" stroke-opacity=".6"/>`);
      break;
    case "soft": spot(W * 0.95, H * 0.05, 900, A, 0.2), spot(W * 0.05, H, 760, B, 0.13); if (cover) out.push(`<path d="M${W} ${H * 0.35}C${W * 0.8} ${H * 0.5} ${W * 0.86} ${H * 0.8} ${W * 0.62} ${H}H${W}Z" fill="#${A}" fill-opacity=".12"/>`); break;
    case "rule":
      if (cover) out.push(`<rect x="${W - 260}" y="${H / 2 - 60}" width="100" height="7" fill="#${A}"/>`, `<rect x="${W - 420}" width="420" height="${H}" fill="#${A}" fill-opacity=".09"/>`, `<rect x="${W - 420}" width="3" height="${H}" fill="#${A}" fill-opacity=".5"/>`);
      else out.push(`<rect x="0" y="0" width="12" height="${H}" fill="#${A}" fill-opacity=".8"/>`);
      break;
    case "pulse": {
      const y = cover ? H * 0.72 : H - 26, s = cover ? 1 : 0.22;
      line(`M${cover ? W * 0.6 : 0} ${y}H${W * (cover ? 0.72 : 0.52)}l${30 * s}-${40 * s} ${30 * s} ${40 * s}h${40 * s}l${26 * s}-${190 * s} ${40 * s} ${290 * s} ${34 * s}-${150 * s} ${22 * s} ${50 * s}H${W}`, A, cover ? 6 : 3, cover ? 0.9 : 1.4);
      spot(W * 0.9, H * 0.1, 700, B, 0.22);
      break;
    }
    case "blocks": for (const [x, y, w, h, o] of [[1500, 0, 420, 300, 0.1], [1680, 300, 240, 480, 0.06], [1260, 780, 660, 300, 0.08]]) out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#${st.ink}" fill-opacity="${(o * k).toFixed(3)}"/>`); if (cover) out.push(`<rect x="1680" y="780" width="240" height="300" fill="#${A}"/>`); break;
    case "orbs": spot(W * 0.88, H * 0.12, 520, "FFFFFF", 0.4), spot(W * 0.1, H * 0.95, 620, "FFFFFF", 0.22); if (cover) out.push(`<circle cx="${W * 0.86}" cy="${H * 0.62}" r="210" fill="#FFFFFF" fill-opacity=".16" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2"/>`, `<circle cx="${W * 0.72}" cy="${H * 0.86}" r="90" fill="#FFFFFF" fill-opacity=".14" stroke="#FFFFFF" stroke-opacity=".4" stroke-width="2"/>`); break;
    case "bubbles": [[0.93, 0.12, 170], [0.82, 0.02, 90], [0.98, 0.42, 80], [0.03, cover ? 1.09 : 0.97, 150], [0.72, 1.03, 80], [0.9, 0.95, 120]].forEach(([x, y, r], i) => out.push(`<circle cx="${W * x}" cy="${H * y}" r="${r * (cover ? 1.25 : 0.7)}" fill="#${st.ramp[i % st.ramp.length]}" fill-opacity="${cover ? 0.55 : 0.28}"/>`)); break;
    case "shapes":
      if (cover) out.push(`<rect x="1440" y="0" width="480" height="540" fill="#${A}"/>`, `<circle cx="1440" cy="810" r="270" fill="#${B}"/>`, `<path d="M1440 540H1920V1080Z" fill="#FFD60A"/>`);
      else out.push(`<rect x="${W - 60}" width="60" height="60" fill="#${A}"/>`, `<circle cx="${W - 30}" cy="90" r="30" fill="#${B}"/>`, `<path d="M${W - 60} 120H${W}V180Z" fill="#FFD60A"/>`);
      break;
    case "sun": out.push(`<circle cx="${W * 0.87}" cy="${H * (cover ? 0.42 : 0.1)}" r="${cover ? 250 : 120}" fill="#${A}" fill-opacity="${cover ? 0.85 : 0.13}"/>`); if (cover) [0, 1, 2].forEach((i) => line(`M${W * 0.55} ${H * 0.86 + i * 34}C${W * 0.68} ${H * 0.8 + i * 34} ${W * 0.8} ${H * 0.93 + i * 34} ${W} ${H * 0.84 + i * 34}`, st.ink, 2, 0.3)); break;
    case "hills": spot(W * 0.8, H * 0.35, 420, A, 0.5); [0.8, 0.87, 0.94].forEach((y, i) => out.push(`<path d="M0 ${H * (y + (cover ? 0 : 0.07))}C${W * 0.25} ${H * (y - 0.12 + i * 0.03)} ${W * 0.45} ${H * (y + 0.06)} ${W * 0.65} ${H * (y - 0.05)}S${W * 0.9} ${H * (y - 0.1)} ${W} ${H * y}V${H}H0Z" fill="#${st.dark ? st.ramp[2] ?? A : B}" fill-opacity="${((0.13 + i * 0.09) * k).toFixed(3)}"/>`)); break;
    case "stripes": st.ramp.slice(0, 4).forEach((c, i) => line(`M${W * 0.72 + i * 58} ${H + 40}V${H * 0.72}C${W * 0.72 + i * 58} ${H * 0.35 + i * 30} ${W * 0.84} ${H * 0.2 + i * 58} ${W + 60} ${H * 0.2 + i * 58}`, c, 56, cover ? 0.95 : 0.3)); break;
    case "band": out.push(`<rect width="${W}" height="${cover ? 34 : 12}" fill="#${A}"/>`, `<rect y="${cover ? 34 : 12}" width="${W}" height="${cover ? 8 : 3}" fill="#${B}"/>`); if (cover) out.push(`<rect y="${H - 42}" width="${W}" height="42" fill="#${A}"/>`); break;
    case "ember":
      if (cover) {
        defs.push(`<linearGradient id="fire" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A12"/><stop offset=".3" stop-color="#F4570C"/><stop offset=".55" stop-color="#A31606"/><stop offset=".8" stop-color="#2A0603"/><stop offset="1" stop-color="#0B0504"/></linearGradient>`, `<radialGradient id="pit" cx=".18" cy="1.02" r=".98"><stop offset="0" stop-color="#050202"/><stop offset=".62" stop-color="#050202" stop-opacity=".94"/><stop offset="1" stop-color="#050202" stop-opacity="0"/></radialGradient>`,
          `<radialGradient id="orb" cx=".62" cy=".36" r=".75"><stop offset="0" stop-color="#FFF3D9"/><stop offset=".28" stop-color="#FFC06A"/><stop offset=".6" stop-color="#C44A08"/><stop offset="1" stop-color="#2B0702"/></radialGradient>`);
        out.push(`<rect width="${W}" height="${H}" fill="url(#fire)"/><rect width="${W}" height="${H}" fill="url(#pit)"/>`);
        spot(W * 0.83, H * 0.5, 430, "FFB45A", 0.5);
        out.push(`<circle cx="${W * 0.83}" cy="${H * 0.5}" r="215" fill="url(#orb)" stroke="#FFDDA8" stroke-opacity=".8" stroke-width="3"/>`);
      } else spot(W * 0.5, H * 1.12, 1300, "D9260B", 1.05, 420), spot(W, -40, 700, "FF7A1A", 0.6, 380);
      break;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${ground}${defs.join("")}</defs><rect width="${W}" height="${H}" fill="url(#bg)"/>${out.join("")}</svg>`;
}

/** "Population: 315 000 inhabitants" → its two parts. */
export function parted(b: string): { head: string; body: string } | null {
  const s = bare(b);
  const m = /^(.{2,42}?)\s*(?::|：|\s[–—-]\s)\s*(.+)$/s.exec(s);
  return m && !/https?$/i.test(m[1]) && !/^\d{1,2}$/.test(m[1].trim()) ? { head: m[1].trim(), body: m[2].trim() } : null;
}
/** A line that is a figure: "82% of the services", "Total: 128 400", "128 400 files". */
export function figureOf(b: string): { value: string; text: string; pct: number | null } | null {
  const s = bare(b);
  const num = String.raw`[-+~≈]?[$€£]?\d{1,3}(?:[ \u00a0\u202f,.]\d{3})+(?:[.,]\d+)?|[-+~≈]?[$€£]?\d+(?:[.,]\d+)?`;
  const unit = String.raw`\s?(?:%|٪|MDH|DH|DHS|MAD|km²|km2|km|ha|M|K|x|×|م\.?د|درهم|هكتار|كلم²?|مليون|مليار|(?:millions?|billions?|trillions?|milliards?|bn)(?:\s(?:MAD|DHS?|USD|EUR|dirhams?|dollars?|euros?|m³|m3))?|[GMk]Wh?|TWh|m³|m3|tonnes?|dirhams?|USD|EUR)?`;
  let m = new RegExp(`^(${num})(${unit})(?=[\\s:]|$)\\s*[:–—-]?\\s*(.{3,})$`, "su").exec(s);
  let r = m && { value: `${m[1]}${m[2]}`.trim(), text: m[3] };
  if (!r) {
    m = new RegExp(`^(.{3,60}?)\\s*(?::|[–—-]\\s)\\s*(${num})(${unit})(?=\\s|$|\\.$)\\s*(.{0,40})$`, "su").exec(s);
    r = m && { value: `${m[2]}${m[3]}`.trim(), text: `${m[1]}${m[4] ? ` (${m[4].replace(/^\((.*)\)$/, "$1").replace(/\.$/, "").replace(/\s*\(([^()]*)\)?/g, ", $1").replace(/^, |[()]/g, "")})` : ""}`.replace(/ \(\)$/, "") };
  }
  if (!r) return null;
  // A year or a date is not a figure to show large.
  if (/^(19|20)\d\d$/.test(r.value)) return null;
  const p = /[%٪]/.test(r.value) ? Number(r.value.replace(/[^\d.,]/g, "").replace(",", ".")) : NaN;
  return { value: r.value, text: r.text.trim(), pct: Number.isFinite(p) && p >= 0 && p <= 100 ? p : null };
}

/** The end of a heading is written in grey: after a comma, a colon or a dash, or its last words. */
export function twoTones(title: string): [string, string] {
  const s = title.replace(/\*\*/g, "").trim();
  const cut = /^(.{4,}?[,،:;.!?؟—–])\s+(.{3,})$/s.exec(s);
  if (cut) return [cut[1], ` ${cut[2]}`];
  const w = s.split(/\s+/);
  if (w.length < 3) return [s, ""];
  const keep = Math.ceil(w.length * 0.55);
  return [w.slice(0, keep).join(" "), ` ${w.slice(keep).join(" ")}`];
}

export function drawSlides(pres: any, o: { title: string; subtitle: string; slides: Slide[]; look: Look; rtl: boolean; label?: string; back?: { cover?: string; page?: string };
  /** One slide only: the first one, or a page with its number. */ only?: "cover" | "page"; at?: number; total?: number; /** Width of the page for a height of 7.5. */ width?: number; /** The photo of the cover. */ front?: Picture | null }) {
  W = o.width ?? 13.333;
  X1 = W - 0.55;
  const { look: L, rtl } = o;
  const thin = "Segoe UI Light", body = "Segoe UI";
  const right = rtl ? "right" : "left";
  const blueInk = L.style ? readable(L.blue) : onColor(L.blue);
  /** Everything is placed as for a page read from the left; an Arabic page is its mirror. */
  const mx = (x: number, w: number) => (rtl ? W - x - w : x);
  let s: any;
  const rect = (x: number, y: number, w: number, h: number, fill: string, more: object = {}) => s.addShape(pres.ShapeType.rect, { x: mx(x, w), y, w, h, fill: { color: fill }, line: { color: fill, width: 0 }, ...more });
  const line = (x1: number, y1: number, x2: number, y2: number, color = L.line, width = 0.75) => {
    const [a, b] = rtl ? [W - x1, W - x2] : [x1, x2];
    const flip = (b - a) * (y2 - y1) < 0;
    s.addShape(pres.ShapeType.line, { x: Math.min(a, b), y: Math.min(y1, y2), w: Math.abs(b - a), h: Math.abs(y2 - y1), line: { color, width }, ...(flip ? { flipV: true } : {}) });
  };
  type T = { size: number; face?: string; color?: string; light?: boolean; bold?: boolean; valign?: string; align?: string; spacing?: number; shrink?: boolean };
  const text = (t: any, x: number, y: number, w: number, h: number, p: T) => {
    const plain = Array.isArray(t) ? t.map((r: any) => r.text).join("") : String(t);
    const ar = AR.test(plain) || (rtl && !/[A-Za-z]/.test(plain));
    const align = p.align ?? right;
    s.addText(t, { x: mx(x, w), y, w, h, margin: 0, fontFace: p.face && !ar ? p.face : p.light ? thin : body, fontSize: p.size, bold: p.bold, color: p.color ?? L.ink, align, valign: p.valign ?? "top", rtlMode: ar, charSpacing: ar ? 0 : p.spacing ?? 0, fit: p.shrink === false ? "none" : "shrink", lineSpacingMultiple: ar ? 1 : 0.95 });
  };
  /** The mountains are in black ink: they need a light ground. On an Arabic page the characters are on the right. */
  const inked = (name: string, x: number, y: number, w: number, h: number) => {
    if (L.dark) rect(x, y, w, h, "F5F5F5");
    s.addImage({ data: art(name), x: mx(x, w), y, w, h, flipH: rtl });
  };
  /** Width of a text in inches, near enough to choose its size. */
  const wide = (t: string, size: number) => ([...t].reduce((n, c) => n + (/[\u0600-\u06ff]/.test(c) ? 0.47 : /[A-ZÀ-Þ0-9%]/.test(c) ? 0.63 : /[ilj.,:;'|! ]/.test(c) ? 0.28 : /[mwMW]/.test(c) ? 0.86 : 0.55), 0) * size) / 72;
  const lines = (t: string, size: number, w: number) => t.split("\n").reduce((n, p) => {
    let [k, at] = [1, 0];
    for (const word of p.split(/\s+/)) {
      const q = wide(`${word} `, size);
      if (at && at + q > w) (k++, (at = q));
      else at += q;
    }
    return n + k;
  }, 0);
  /** The largest size, from `max` down, at which the text takes the room given. */
  const sized = (t: string, w: number, h: number, max: number, min = 10) => {
    max *= L.size ?? 1;
    if ((L.size ?? 1) < 1) min *= L.size!;
    for (let z = max; z > min; z -= z > 30 ? 2 : 1) if (lines(t, z, w * 0.97) * z * 1.34 / 72 <= h && t.split(/\s+/).every((x) => wide(x, z) <= w)) return z;
    return min;
  };
  const arrow = (x: number, y: number, d: number, color = L.ink) => {
    s.addShape(pres.ShapeType.ellipse, { x: mx(x, d), y, w: d, h: d, fill: { type: "none" }, line: { color, width: 0.75 } });
    s.addText(rtl ? "←" : "→", { x: mx(x, d), y, w: d, h: d, margin: 0, align: "center", valign: "middle", fontSize: d * 34, fontFace: body, color });
  };
  const pill = (t: string, x: number, y: number) => {
    const w = Math.min(4.2, Math.max(0.95, wide(t, 10.5) + 0.42));
    s.addText(t, { shape: pres.ShapeType.roundRect, rectRadius: 0.16, x: mx(x, w), y, w, h: 0.32, margin: 0, align: "center", valign: "middle", fontSize: 10.5, fontFace: body, color: L.page, fill: { color: L.ink }, rtlMode: AR.test(t) });
    arrow(x + w + 0.05, y, 0.32);
  };
  const tones = (t: string, a: string, b: string) => {
    const [one, two] = twoTones(t);
    return two ? [{ text: one, options: { color: a } }, { text: two, options: { color: b } }] : [{ text: one, options: { color: a } }];
  };
  const foot = (d: Slide) => {
    if (d.source) text(d.source, X0, H - 0.36, X1 - X0, 0.24, { size: 9, color: L.soft, valign: "middle" });
  };
  const picture = (img: Picture, x: number, y: number, w: number, h: number, valign = 0.5) => {
    if (img.photo) {
      const k = Math.max(w / img.w, h / img.h), [iw, ih] = [img.w * k, img.h * k];
      return void s.addImage({ data: img.data, x: mx(x, w), y, w: iw, h: ih, sizing: { type: "crop", x: (iw - w) / 2, y: (ih - h) / 2, w, h } });
    }
    const k = Math.min(w / img.w, h / img.h);
    s.addImage({ data: img.data, x: mx(x, w) + (w - img.w * k) / 2, y: y + (h - img.h * k) * valign, w: img.w * k, h: img.h * k });
  };
  /** 5 rows of 20 dots, one for each percent. */
  const dots = (pct: number, x: number, y: number, w: number, on: string, off: string) => {
    const step = w / 20, d = step * 0.8;
    for (let i = 0; i < 100; i++) s.addShape(pres.ShapeType.ellipse, { x: mx(x + Math.floor(i / 5) * step, d), y: y + (i % 5) * step, w: d, h: d, fill: { color: i < Math.round(pct) ? on : off }, line: { color: i < Math.round(pct) ? on : off, width: 0 } });
  };

  // ---- the first page
  const cover = () => {
    s = pres.addSlide();
    s.background = { color: L.page };
    const yLine = 3.0, xa = 3.95;
    const t = o.title.replace(/\*\*/g, "").trim();
    if (L.dark) rect(xa, yLine, W - xa, H - yLine, "F5F5F5");
    s.addImage({ data: art("atlas.png"), x: mx(xa, W - xa), y: H - 4.69, w: W - xa, h: 4.69, flipH: rtl });
    const k = (W - xa) / 2000;
    rect(xa + 1300 * k, H - 4.69 + 60 * k, 480 * k, 600 * k, L.blue);
    s.addImage({ data: art("block.png"), x: mx(xa + 1300 * k, 480 * k), y: H - 4.69 + 60 * k, w: 480 * k, h: 600 * k, flipH: rtl });
    line(0, yLine, W, yLine);
    line(xa, 0, xa, H);
    line(xa + 1300 * k, 0, xa + 1300 * k, yLine);
    line(xa + 1780 * k, 0, xa + 1780 * k, yLine);
    line(0, 4.3, xa, 4.3);
    if (o.label) text(o.label, X0, 0.38, 8, 0.3, { size: 12, bold: true });
    // A short title is the picture; a long one is a heading.
    const short = !/\s/.test(t) && t.length <= 9;
    const size = short ? Math.min(165, Math.floor((X1 - X0) / wide(t, 1))) : sized(t, X1 - X0, yLine - 0.95, 80, 26);
    text(short || L.title ? t : tones(t, L.ink, L.soft), X0, short ? 0.62 : 0.72, X1 - X0, short ? yLine - 0.5 : yLine - 0.82, { size, light: !short, valign: "bottom", spacing: short ? -2 : 0, color: L.title });
    text(tones(o.subtitle, L.ink, L.soft), X0 - 0.2, 4.45, xa - X0 - 0.05, 2.5, { size: sized(o.subtitle, xa - X0 - 0.2, 2.3, 27, 13), light: true });
  };

  // ---- the pages
  const page = (d: Slide, n: number) => {
    s = pres.addSlide();
    s.background = { color: L.page };
    pill(d.label || `${String(n).padStart(2, "0")}`, X0, 0.42);
    const y = 0.86;
    const size = sized(d.title, X1 - X0, 0.95, 36, 20);
    text(L.title ? d.title : tones(d.title, L.ink, L.soft), X0, y, X1 - X0, 1.0, { size, light: true, color: L.title });
    let at = y + Math.min(2, lines(d.title, size, X1 - X0)) * size * 1.34 / 72 + 0.06;
    if (d.subtitle) (text(d.subtitle, X0, at, X1 - X0, 0.36, { size: 14, color: L.soft }), (at += 0.4));
    return Math.max(1.95, at + 0.2);
  };
  /** Thin lines around the content: the edges of the page and the top of the content. */
  const frame = (top: number, bottom = H - 0.42) => {
    for (const x of [X0, X1]) line(x, top - 0.35, x, H);
    line(0, top, W, top);
    line(0, bottom, W, bottom);
  };
  const list = (items: string[], x: number, y: number, w: number, h: number, max = 18) => {
    const n = items.length;
    let z = max;
    const room = (q: number) => items.reduce((a, b) => a + lines(bare(b), q, w - 0.42) * q * 1.34 / 72 + 0.22, 0);
    while (z > 9 && room(z) > h) z -= 0.5;
    const spare = Math.min(0.3, Math.max(0, (h - room(z)) / n));
    let at = y;
    items.forEach((b, i) => {
      const t = bare(b), hh = lines(t, z, w - 0.42) * z * 1.34 / 72 + 0.22 + spare;
      if (/^\*\*[^*]+\*\*:?$/.test(b.trim())) text(t, x, at, w, hh, { size: z, bold: true, valign: "middle" });
      else {
        // The small square of dots before each line.
        for (let q = 0; q < 5; q++) s.addShape(pres.ShapeType.rect, { x: mx(x + [0, 0.1, 0.05, 0, 0.1][q], 0.035), y: at + hh / 2 + [-0.065, -0.065, -0.015, 0.035, 0.035][q], w: 0.035, h: 0.035, fill: { color: L.blue }, line: { color: L.blue, width: 0 } });
        const p = parted(b);
        text(p ? [{ text: `${p.head}: `, options: { bold: true } }, { text: p.body }] : t, x + 0.32, at, w - 0.32, hh, { size: z, valign: "middle" });
      }
      at += hh;
      if (i < n - 1) line(x, at, x + w, at, L.line, 0.5);
    });
  };
  const columns = (d: Slide, y: number) => {
    const n = d.bullets.length, w = (X1 - X0) / n, bottom = H - 0.42;
    line(0, y, W, y), line(0, y + 0.42, W, y + 0.42), line(0, bottom, W, bottom);
    const chosen = Math.min(n - 1, 2) === n - 1 && n < 4 ? n - 1 : 2;
    const parts = d.bullets.map((b) => parted(b) ?? { head: "", body: bare(b) });
    const zh = Math.min(...parts.map((p) => (p.head ? sized(p.head, w - 0.4, 0.95, 22, 12) : 22)));
    const zb = Math.min(...parts.map((p) => sized(p.body, w - 0.4, p.head ? 1.9 : 2.7, p.head ? 16 : 20, 9)));
    parts.forEach((p, i) => {
      const x = X0 + i * w, blue = i === chosen;
      if (blue) rect(x, y + 0.42, w, bottom - y - 0.42, L.blue);
      line(x, y - 0.3, x, bottom);
      text(`${String(i + 1).padStart(2, "0")}`, x + 0.15, y + 0.08, w - 0.35, 0.26, { size: 10.5, align: rtl ? "left" : "right" });
      // The mountains are in the first column when there is room for them.
      const body = lines(p.body, zb, w - 0.4) * zb * 1.34 / 72, head = p.head ? lines(p.head, zh, w - 0.4) * zh * 1.34 / 72 + 0.08 : 0;
      const top = bottom - 0.25 - body - head;
      if (i === 0 && !blue && top - y - 0.42 > (w - 0.4) / 2 + 0.4) {
        inked("atlas.png", x + 0.2, y + 0.62, w - 0.4, (w - 0.4) / 2);
      }
      const c = blue ? blueInk : L.ink;
      if (p.head) text(p.head, x + 0.2, top, w - 0.4, head, { size: zh, color: c });
      text(p.body, x + 0.2, top + head, w - 0.4, body + 0.05, { size: zb, color: blue ? blueInk : p.head ? (L.dark ? "C9CCD0" : "3C3C3C") : c });
    });
    line(X1, y - 0.3, X1, bottom);
  };
  const figures = (f: Array<NonNullable<ReturnType<typeof figureOf>>>, y: number) => {
    const n = f.length, bottom = H - 0.42, h = (bottom - y) / n;
    const z = Math.min(...f.map((q) => sized(q.value, 5.4, h * 0.66, 88, 24)));
    line(X0, y - 0.35, X0, H), line(0, y, W, y);
    f.forEach((q, i) => {
      const at = y + i * h, blue = i % 2 === 1 || n === 1, c = blue ? blueInk : L.blue;
      if (blue) rect(X0, at, W - X0, h, L.blue);
      const zt = sized(q.text, q.pct === null ? 5.9 : 5.6, h * (q.pct === null ? 0.7 : 0.27), q.pct === null ? 24 : 17, 9);
      if (q.pct === null) {
        text(q.value, X0 + 0.25, at, 5.6, h, { size: z, color: c, valign: "middle" });
        text(q.text, 6.7, at, X1 - 6.9, h, { size: zt, color: blue ? blueInk : L.ink, valign: "middle" });
      } else {
        text(q.value, X0 + 0.25, at + h * 0.04, 5.6, h * 0.66, { size: z, color: c, valign: "middle" });
        text(q.text, X0 + 0.27, at + h * 0.68, 5.9, h * 0.29, { size: zt, color: blue ? blueInk : L.ink });
        const w = Math.min(5.4, (h * 0.72) * 4);
        dots(q.pct, X1 - 0.25 - w, at + (h - w / 4) / 2, w, c, blue ? shade(L.blue, -0.16) : L.dark ? "2B2F34" : "DADDE0");
      }
      line(0, at + h, W, at + h);
    });
  };
  const shade = (hex: string, k: number) => [0, 2, 4].map((i) => Math.round(Math.min(255, Math.max(0, parseInt(hex.slice(i, i + 2), 16) * (1 + k)))).toString(16).padStart(2, "0")).join("").toUpperCase();
  /** Steps: a line that goes down and up, the steps on both sides of it. */
  const steps = (d: Slide, y: number) => {
    const n = d.bullets.length, bottom = H - 0.42;
    frame(y, bottom);
    const w = (X1 - X0 - 0.5) / n, mid = (y + bottom) / 2, amp = 0.42;
    const p = d.bullets.map((_, i) => [X0 + 0.25 + (i + 0.5) * w, mid + (i % 2 ? amp : -amp)] as const);
    for (let i = 1; i < n; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], L.ink, 1);
    // A step has two columns of room: its neighbours are on the other side.
    const parts = d.bullets.map((b) => parted(b) ?? { head: "", body: bare(b) });
    const bw = n > 2 ? Math.min(w * 1.8, 4.2) : w - 0.3, room = bottom - mid - amp - 0.75;
    const z = Math.min(...parts.map((q) => sized(`${q.head}\n${q.body}`, bw, room, 17, 9)));
    parts.forEach((q, i) => {
      const [x, py] = p[i], up = i % 2 === 0, last = i === n - 1;
      s.addShape(pres.ShapeType.ellipse, { x: mx(x - 0.19, 0.38), y: py - 0.19, w: 0.38, h: 0.38, fill: { color: last ? L.blue : L.ink }, line: { color: last ? L.blue : L.ink, width: 0 } });
      s.addText(String(i + 1), { x: mx(x - 0.19, 0.38), y: py - 0.19, w: 0.38, h: 0.38, margin: 0, align: "center", valign: "middle", fontSize: 12, fontFace: body, color: last ? blueInk : L.page });
      const bx = Math.min(X1 - bw - 0.1, Math.max(X0 + 0.15, x - bw / 2));
      const t = q.head ? [{ text: q.head, options: { fontSize: z + 3, breakLine: true } }, { text: q.body, options: { color: L.dark ? "C9CCD0" : "3C3C3C" } }] : q.body;
      text(t, bx, up ? py - 0.35 - room : py + 0.35, bw, room, { size: z, valign: up ? "bottom" : "top", align: "center" });
    });
  };
  const table = (t: NonNullable<Slide["table"]>, x: number, y: number, w: number, h: number) => {
    const cell = (v: unknown) => (v === null || v === undefined ? "" : String(v));
    const isNum = t.columns.map((_, c) => t.rows.length > 0 && t.rows.every((r) => /^[\s\d.,%+\-٪–]*$/.test(cell(r[c]))) && t.rows.some((r) => /\d/.test(cell(r[c]))));
    const need = t.columns.map((c, i) => Math.min(38, Math.max(4, c.length, ...t.rows.map((r) => cell(r[i]).length))));
    const sum = need.reduce((a, b) => a + b, 0);
    // A column is at least as wide as its longest word: no word is cut in two.
    const word = t.columns.map((c, i) => Math.max(...[[c, 1.08], ...t.rows.map((r) => [cell(r[i]), 1])].flatMap(([v, k]) => String(v).split(/[\s\-–/]+/).map((x) => x.length * Number(k)))));
    const least = (q: number) => word.map((n) => (n * q * 0.6) / 72 + 0.24);
    const share = (q: number) => {
      const min = least(q), all = need.map((n) => (n / sum) * w), short = all.map((v, i) => Math.max(0, min[i] - v)), spare = all.map((v, i) => Math.max(0, v - min[i]));
      const miss = short.reduce((a, b) => a + b, 0), free = spare.reduce((a, b) => a + b, 0);
      return !miss || miss > free ? all : all.map((v, i) => v + short[i] - (spare[i] / free) * miss);
    };
    let colW = need.map((q) => (q / sum) * w);
    const rows = t.rows.length + 1;
    let z = L.green && rows <= 7 ? 18 : 15;
    const tall = (q: number) => [t.columns, ...t.rows].reduce((a, r) => a + Math.max(...t.columns.map((_, i) => lines(cell((r as unknown[])[i]), q, colW[i] - 0.22))) * q * 1.3 / 72 + 0.14, 0);
    const fits = (q: number) => ((colW = share(q)), tall(q) <= h);
    while (z > 7 && (!fits(z) || (z > 10 && least(z).reduce((a, b) => a + b, 0) > w))) z -= 0.5;
    colW = share(z);
    const rh = Math.min(0.62, Math.max(0.2, h / rows));
    const none = { type: "none" }, rule = { type: "solid", pt: 0.75, color: L.line };
    const make = (r: unknown[], head: boolean, i: number) => {
      const total = /^(total|المجموع|مجموع|ensemble)/i.test(cell(r[0]).trim());
      return t.columns.map((_, c) => ({ text: cell(r[c]), options: {
        bold: total, color: head ? blueInk : total ? L.ink : L.ink, fill: head ? { color: L.blue } : { color: total ? (L.green ? mintOf(0.2) : L.dark ? "2B2F34" : "E6EBF0") : i % 2 ? L.page : L.card },
        align: isNum[c] ? (rtl ? "left" : "right") : right, valign: "middle", rtlMode: AR.test(cell(r[c])) || rtl, border: [none, none, rule, none], margin: [0.03, 0.1, 0.03, 0.1], fontFace: body,
      } }));
    };
    const order = <X,>(r: X[]) => (rtl ? [...r].reverse() : r);
    s.addTable([order(make(t.columns, true, 0)), ...t.rows.map((r, i) => order(make(r as unknown[], false, i)))], { x: mx(x, w), y, w, colW: order(colW), rowH: rh, fontSize: z, autoPage: false });
  };
  const chart = (c: NonNullable<Slide["chart"]>, x: number, y: number, w: number, h: number) => {
    const data = c.data.slice(0, 25);
    const line = /line|area|courbe/i.test(c.type), pie = /pie|donut|doughnut|ring/i.test(c.type) && data.length <= 6;
    // Long names are read on horizontal bars.
    const across = !line && !pie && (data.length > 7 || data.some((q) => q.label.length > 12));
    const shown = across ? [...data].reverse() : data;
    const top = Math.max(...data.map((q) => q.value));
    const type = line ? pres.charts.LINE : pie ? pres.charts.DOUGHNUT : pres.charts.BAR;
    const ramp = L.style ? [...L.style.ramp, ...["DD8A2E", "7D5FBD", "93992A", "4472BD"]] : L.green ? [L.blue, "DD8A2E", "7D5FBD", "93992A", "BF4F74", "4472BD"] : [L.blue, L.dark ? "F5F5F5" : "111111", "A9A9A9", shade(L.blue, -0.35), shade(L.blue, 0.3), "5E5E5E"];
    s.addChart(type, [{ name: " ", labels: shown.map((q) => q.label), values: shown.map((q) => q.value) }], {
      x: mx(x, w), y, w, h, showLegend: pie, legendPos: "b", legendFontSize: 13, legendColor: L.ink, legendFontFace: body,
      chartColors: pie ? ramp.slice(0, data.length) : line ? [L.blue] : shown.map((q) => (q.value === top ? L.blue : L.green ? mintOf(0.42) : L.dark ? "4A5057" : "C9CED3")),
      barDir: across ? "bar" : "col", barGapWidthPct: across ? 35 : 45, lineSize: 3, lineDataSymbolSize: 8,
      showValue: !line || data.length <= 12, dataLabelColor: pie ? "FFFFFF" : L.ink, dataLabelFontSize: across && data.length > 14 ? 10 : 13, dataLabelFontFace: body,
      dataLabelFormatCode: data.every((q) => Number.isInteger(q.value)) ? "#,##0" : "#,##0.0#", dataLabelPosition: line ? "t" : pie ? "ctr" : "outEnd",
      holeSize: 58, dataBorder: { pt: 2, color: L.green ? L.card : L.page }, showTitle: false,
      catAxisLabelColor: L.ink, catAxisLabelFontSize: across && data.length > 14 ? 10 : 12, catAxisLabelFontFace: body, catAxisLineShow: !across, catGridLine: { style: "none" },
      valAxisHidden: true, valAxisLineShow: false, valGridLine: { style: "none" }, valAxisMinVal: Math.min(0, ...data.map((q) => q.value)),
      ...(rtl && !across && !pie ? { catAxisOrientation: "maxMin" } : {}),
    });
  };

  // ---- the green design: cream pages with ribbons, cards without borders, green figures, the message in a mint band
  const st = L.style, face = st?.font;
  const mintOf = (k: number) => blend(st ? L.card : L.dark ? blend(L.page, "FFFFFF", 0.05) : "FFFFFF", L.blue, Math.min(1, L.dark ? k * 1.4 : k)).toUpperCase();
  // The deep tone of the colour is for words: it must be read on a card.
  const [mint, leaf] = [mintOf(0.2), L.dark ? blend(L.blue, "FFFFFF", 0.5).toUpperCase() : shade(L.blue, bright(L.blue) > 0.6 ? -0.45 : -0.14)];
  const caps = (t: string) => (AR.test(t) || L.plain ? t : t.toLocaleUpperCase());
  const box = (x: number, y: number, w: number, h: number, fill = L.card) => {
    const r = st ? st.round / 80 : 0.2, edge = st && (fill === L.card || fill === mint);
    s.addShape(r ? pres.ShapeType.roundRect : pres.ShapeType.rect, { x: mx(x, w), y, w, h, ...(r ? { rectRadius: Math.min(r, h / 4) } : {}), fill: { color: fill }, line: edge ? { color: st.edge, width: 0.75 } : { color: fill, width: 0 } });
  };
  /** Two rings, one in the other: the mark of the pages. */
  const mark = (x: number, y: number, d: number, color: string) => {
    if (L.plain) return;
    for (const [a, b] of [[0, 0.2], [0.4, 0.2], [0.2, 0], [0.2, 0.4]]) s.addShape(pres.ShapeType.ellipse, { x: mx(x + a * d, d * 0.6), y: y + b * d, w: d * 0.6, h: d * 0.6, fill: { type: "none" }, line: { color, width: d * 5 } });
  };
  const greenCover = () => {
    s = pres.addSlide();
    s.background = o.back?.cover ? { data: o.back.cover } : { color: L.blue };
    const c = st ? L.ink : onColor(L.blue), strong = st ? leaf : c;
    const img = o.front ?? (o.slides[0]?.img && o.only === "cover" ? o.slides[0].img : null), iw = W * 0.4;
    if (img) {
      // The picture fills the side of the page, cut to its shape.
      const k = Math.max(iw / img.w, H / img.h), [w, h] = [img.w * k, img.h * k];
      s.addImage({ data: img.data, x: mx(W - iw, iw), y: 0, w, h, sizing: { type: "crop", x: (w - iw) / 2, y: (h - H) / 2, w: iw, h: H } });
    }
    // Where the drawing of the style is on the side, the words stay beside it.
    const X1 = W - 0.55 - (img ? iw : st && /^(ember|sun|shapes|frame|rule|stripes)$/.test(st.art) ? W * 0.3 : 0), wide1 = Math.min(7.5, X1 - X0 - 0.95);
    mark(X0, 0.6, 0.62, c);
    text(o.subtitle, X0 + 0.95, 0.56, wide1, 0.72, { size: sized(o.subtitle, wide1 - 0.1, 0.72, 17, 11), color: c, valign: "middle" });
    const figs = o.slides.flatMap((d) => d.bullets.map(figureOf)).filter((q) => q && q.text.length <= 48 && q.value.length <= 11).filter((q, i, all) => all.findIndex((x) => x!.value === q!.value) === i).slice(0, 3) as Array<{ value: string; text: string }>;
    const t = o.title.replace(/\*\*/g, "").trim();
    const size = sized(t, X1 - X0, 2.3, 66, 26);
    if (o.label) text(caps(o.label), X0, 2.0, X1 - X0, 0.36, { size: 15, bold: true, color: strong });
    text(t, X0, 2.4, X1 - X0, 2.4, { size, bold: !st, face, color: L.title ?? c });
    const fw = Math.min(2.95, (X1 - X0 + 0.35) / Math.max(1, figs.length));
    figs.forEach((q, i) => {
      const x = X0 + i * fw;
      if (i) line(x - 0.2, 5.55, x - 0.2, 6.85, st ? st.line : mintOf(0.6), 0.75);
      text(q.value, x, 5.45, fw - 0.35, 0.7, { size: sized(q.value, fw - 0.35, 0.7, 32, 14), bold: true, color: strong, valign: "middle" });
      text(q.text, x, 6.2, fw - 0.35, 0.7, { size: 12, color: c });
    });
  };
  const greenPage = (d: Slide, n: number) => {
    s = pres.addSlide();
    s.background = o.back?.page ? { data: o.back.page } : { color: L.page };
    const k = d.label || o.label || "";
    if (k) s.addText(caps(k), { x: mx(X0, 9), y: 0.42, w: 9, h: 0.28, margin: 0, fontFace: AR.test(k) ? "Traditional Arabic" : "Georgia", fontSize: AR.test(k) ? 15 : 11.5, color: leaf, align: right, charSpacing: AR.test(k) ? 0 : 1, rtlMode: AR.test(k) });
    if (!L.plain) s.addText(`${n} / ${o.total ?? o.slides.length}`, { x: mx(X1 - 1.2, 1.2), y: 0.42, w: 1.2, h: 0.28, margin: 0, fontFace: body, fontSize: 11, color: L.soft, align: rtl ? "left" : "right", rtlMode: false });
    // A title that is a sentence is read faster in small letters.
    const t = st ? d.title : caps(d.title), y = k ? 0.72 : 0.5;
    const size = sized(t, X1 - X0, 1.15, 32, 18);
    text(t, X0, y, X1 - X0, 1.2, { size, bold: !st, face, color: L.title });
    let at = y + Math.min(2, lines(t, size * 1.06, X1 - X0)) * size * 1.3 / 72 + 0.06;
    if (d.subtitle) (text(d.subtitle, X0, at, X1 - X0, 0.4, { size: 15, color: L.soft }), (at += 0.42));
    return Math.max(1.7, at + 0.2);
  };
  const bottomG = H - 0.5;
  const greenFigures = (f: Array<NonNullable<ReturnType<typeof figureOf>>>, y: number) => {
    const n = f.length, gap = 0.25, w = (X1 - X0 - gap * (n - 1)) / n, h = Math.min(st ? 4.8 : 4.2, bottomG - y);
    const z = Math.min(...f.map((q) => sized(q.value, w - 0.5, 1.3, 66, 20)));
    const zt = Math.min(...f.map((q) => sized(q.text, w - 0.6, h * 0.26, 20, 10)));
    f.forEach((q, i) => {
      const x = X0 + i * (w + gap), last = n > 1 && i === n - 1, c = last ? blueInk : L.ink;
      box(x, y, w, h, last ? L.blue : L.card);
      // The light behind the figure.
      const r = Math.min(w * 0.62, h * 0.55);
      if (!last) for (const [k, a] of [[1, 90], [0.8, 88], [0.6, 86]]) s.addShape(pres.ShapeType.ellipse, { x: mx(x + (w - r * k) / 2, r * k), y: y + h * 0.36 - (r * k * 0.7) / 2, w: r * k, h: r * k * 0.7, fill: { color: L.blue, transparency: a }, line: { type: "none" } });
      text(q.value, x + 0.2, y + h * 0.36 - 0.7, w - 0.4, 1.4, { size: z, bold: true, color: last ? blueInk : leaf, align: "center", valign: "middle" });
      text(q.text, x + 0.3, y + h * 0.66, w - 0.6, h * 0.27, { size: zt, bold: true, color: c, align: "center", valign: "top" });
      if (q.pct !== null) {
        const bw = w - 0.8, by = y + h * 0.6;
        s.addShape(pres.ShapeType.roundRect, { x: mx(x + 0.4, bw), y: by, w: bw, h: 0.1, rectRadius: 0.05, fill: { color: last ? blend(L.blue, blueInk, 0.3).toUpperCase() : mint }, line: { type: "none" } });
        if (q.pct > 1) s.addShape(pres.ShapeType.roundRect, { x: mx(x + 0.4, (bw * q.pct) / 100), y: by, w: (bw * q.pct) / 100, h: 0.1, rectRadius: 0.05, fill: { color: last ? blueInk : L.blue }, line: { type: "none" } });
      }
    });
  };
  /** Cards of words; the last one is deep green. */
  const greenCards = (d: Slide, y: number) => {
    const n = d.bullets.length, gap = 0.25, two = n > 4 || n === 4;
    const cols = two ? 2 : n, rows = Math.ceil(n / cols);
    const w = (X1 - X0 - gap * (cols - 1)) / cols, h = Math.min(rows > 1 ? 2.6 : st ? 4.8 : 4, (bottomG - y - gap * (rows - 1)) / rows);
    const parts = d.bullets.map((b) => parted(b) ?? { head: "", body: bare(b) });
    const zh = Math.min(...parts.map((p) => (p.head ? sized(p.head, w - 0.6, 0.8, 22, 11) : 22)));
    const zb = Math.min(...parts.map((p) => sized(p.body, w - 0.65, h - (p.head ? lines(p.head, zh * 1.06, w - 0.6) * zh * 1.34 / 72 + 0.6 : 0.5), p.head ? (st ? 19 : 18) : st ? 24 : 20, 9)));
    parts.forEach((p, i) => {
      const [c, r] = [i % cols, Math.floor(i / cols)];
      const alone = i === n - 1 && c === 0 && cols > 1;
      const x = X0 + c * (w + gap), at = y + r * (h + gap), deep = i === n - 1;
      const cw = alone ? X1 - X0 : w;
      box(x, at, cw, h, deep ? L.blue : i % 2 ? mint : L.card);
      const ink = deep ? blueInk : L.ink;
      const hh = p.head ? lines(p.head, zh * 1.06, w - 0.6) * zh * 1.34 / 72 + 0.06 : 0;
      if (p.head) text(p.head, x + 0.3, at + 0.25, cw - 0.6, hh, { size: zh, bold: true, color: deep ? blueInk : leaf });
      text(p.body, x + 0.3, at + 0.25 + hh, cw - 0.6, h - 0.45 - hh, { size: zb, color: ink, valign: p.head ? "top" : "middle" });
      if (deep && rows === 1 && h > 3) mark(x + 0.3, at + h - 0.75, 0.45, blueInk);
    });
  };
  /** The road: circles with their number, a graduated line, the words under it. */
  const greenSteps = (d: Slide, y: number) => {
    const n = d.bullets.length, gap = 0.3, w = (X1 - X0 - gap * (n - 1)) / n, r = 0.92;
    const parts = d.bullets.map((b) => parted(b) ?? { head: "", body: bare(b) });
    const zh = Math.min(...parts.map((p) => (p.head ? sized(p.head, w - 0.05, 0.62, 18, 10) : 18)));
    const rail0 = y + 0.2 + r + 0.85;
    const zb = Math.min(...parts.map((p) => sized(p.body, w - 0.1, bottomG - rail0 - 0.35, 20, 9)));
    // Few words: the road is in the middle of the page, not at its top.
    const down = Math.max(0, (bottomG - rail0 - 0.3 - Math.max(...parts.map((p) => lines(p.body, zb, w - 0.1))) * zb * 1.34 / 72) * 0.42), rail = rail0 + down;
    line(X0, rail, X1, rail, leaf, 1.5);
    for (let x = X0; x < X1; x += 0.18) line(x, rail - 0.1, x, rail, leaf, 0.5);
    parts.forEach((p, i) => {
      const x = X0 + i * (w + gap), at = y + 0.2 + down;
      s.addShape(pres.ShapeType.ellipse, { x: mx(x, r), y: at, w: r, h: r, fill: { type: "none" }, line: { color: L.ink, width: 1 } });
      for (const a of [-1.3, 0.18]) s.addShape(pres.ShapeType.ellipse, { x: mx(x + r / 2 + (Math.cos(a) * r) / 2 - 0.065, 0.13), y: at + r / 2 + (Math.sin(a) * r) / 2 - 0.065, w: 0.13, h: 0.13, fill: { color: L.blue }, line: { type: "none" } });
      s.addText(String(i + 1), { x: mx(x, r), y: at, w: r, h: r, margin: 0, align: "center", valign: "middle", fontSize: 26, bold: true, fontFace: body, color: leaf });
      if (p.head) text(p.head, x, at + r + 0.08, w, 0.62, { size: zh, bold: true, color: leaf, valign: "bottom" });
      s.addShape(pres.ShapeType.ellipse, { x: mx(x, 0.2), y: rail - 0.1, w: 0.2, h: 0.2, fill: { color: L.page }, line: { color: leaf, width: 2, dashType: "dash" } });
      text(p.body, x, rail + 0.28, w, bottomG - rail - 0.3, { size: zb });
    });
  };
  /** Two or three things face to face; the last one is the strong one. Under them, what to conclude. */
  const versus = (d: Slide, y: number) => {
    const all = d.compare!.slice(0, 3), n = all.length, gap = 0.3, w = (X1 - X0 - gap * (n - 1)) / n, end = d.bullets.map(bare).filter(Boolean).map((b, i, all) => (i < all.length - 1 && !/[.!?؟:;…]$/.test(b) ? `${b}.` : b)).join(" "), h = bottomG - y - (end ? 0.95 : 0);
    const words = (c: { points: string[] }) => c.points.map(bare);
    const zt = Math.min(...all.map((c) => sized(c.title, w - 0.6, 0.6, 22, 12)));
    const tall = (c: { points: string[] }, z: number) => words(c).reduce((k, p) => k + lines(p, z, w - 0.95) * z * 1.34 / 72, 0);
    const zb = Math.min(...all.map((c) => { for (let z = 24; z > 9; z--) if (tall(c, z) + 0.13 * c.points.length <= h - 1.25) return z; return 9; }));
    const apart = Math.min(0.42, Math.max(0.13, Math.min(...all.map((c) => (h - 1.35 - tall(c, zb)) / Math.max(1, c.points.length)))));
    all.forEach((c, i) => {
      const x = X0 + i * (w + gap), deep = i === n - 1, ink = deep ? blueInk : L.ink;
      box(x, y, w, h, deep ? L.blue : L.card);
      text(c.title, x + 0.3, y + 0.22, w - 0.6, 0.6, { size: zt, bold: true, color: deep ? blueInk : leaf, valign: "middle" });
      line(x + 0.3, y + 0.92, x + w - 0.3, y + 0.92, deep ? blueInk : L.line, 1);
      let at = y + 1.08;
      for (const p of words(c)) {
        const ph = lines(p, zb, w - 0.95) * zb * 1.34 / 72;
        s.addShape(pres.ShapeType.ellipse, { x: mx(x + 0.32, 0.1), y: at + (zb * 1.2) / 144 - 0.03, w: 0.1, h: 0.1, fill: { color: deep ? blueInk : L.blue }, line: { type: "none" } });
        text(p, x + 0.6, at, w - 0.9, ph + 0.05, { size: zb, color: ink });
        at += ph + apart;
      }
    });
    if (end) {
      box(X0, y + h + 0.2, X1 - X0, 0.75, mint);
      text(end, X0 + 0.3, y + h + 0.2, X1 - X0 - 0.6, 0.75, { size: sized(end, X1 - X0 - 0.7, 0.7, 17, 10), bold: true, valign: "middle" });
    }
  };
  /** The words of someone, alone on the page. */
  const quoted = (d: Slide, y: number) => {
    const said = d.bullets.map(bare).filter((b) => !/^[—–-]/.test(b)).join("\n").replace(/^["«“]\s*|\s*["»”]$/g, ""), who = d.bullets.map(bare).find((b) => /^[—–-]/.test(b)) ?? "", h = bottomG - y;
    s.addText("“", { x: mx(X0 - 0.05, 2.2), y: y - 0.25, w: 2.2, h: 2, margin: 0, fontFace: "Georgia", fontSize: 150, color: L.blue, align: right, valign: "top" });
    text(said, X0 + 1.5, y + 0.55, X1 - X0 - 2.6, h - 1.5, { size: sized(said, X1 - X0 - 2.7, h - 1.6, 36, 15), face: "Georgia", valign: "middle" });
    if (who) (line(X0 + 1.5, bottomG - 0.72, X0 + 2.4, bottomG - 0.72, L.blue, 2), text(who, X0 + 1.5, bottomG - 0.6, X1 - X0 - 2.6, 0.45, { size: 16, color: L.soft }));
  };
  /** A page between two parts, in the ground of the cover. */
  const divider = (d: Slide, i: number) => {
    s = pres.addSlide();
    s.background = o.back?.cover ? { data: o.back.cover } : { color: L.blue };
    const c = st ? L.ink : onColor(L.blue), w = X1 - X0 - (st && /^(ember|sun|shapes|frame|rule|stripes)$/.test(st.art) ? W * 0.3 : 1), k = d.label || "";
    if (k) text(caps(k), X0, 2.0, w, 0.4, { size: 16, bold: true, color: st ? leaf : c });
    text(d.title, X0, 2.45, w, 1.9, { size: sized(d.title, w, 1.8, 54, 24), bold: !st, face, color: c });
    const more = [d.subtitle, ...d.bullets.map(bare)].filter(Boolean).join("\n");
    if (more) text(more, X0, 4.5, w, 1.9, { size: sized(more, w, 1.8, 20, 12), color: c });
    text(`${i + 1} / ${o.total ?? o.slides.length}`, X0, H - 0.75, 2, 0.3, { size: 11, color: c });
  };
  /** A photo on the whole page, the words on a band at its foot. */
  const photo = (d: Slide, i: number) => {
    s = pres.addSlide();
    s.background = { color: L.page };
    const g = d.img!, k = Math.max(W / g.w, H / g.h), [w, h] = [g.w * k, g.h * k], more = [d.subtitle, ...d.bullets.map(bare)].filter(Boolean).join(" · "), bh = more ? 2.0 : 1.4;
    s.addImage({ data: g.data, x: 0, y: 0, w, h, sizing: { type: "crop", x: (w - W) / 2, y: (h - H) / 2, w: W, h: H } });
    s.addShape(pres.ShapeType.rect, { x: 0, y: H - bh, w: W, h: bh, fill: { color: "0B0B0B", transparency: 28 }, line: { type: "none" } });
    text(d.title, X0, H - bh + 0.2, X1 - X0, 0.95, { size: sized(d.title, X1 - X0, 0.9, 34, 16), bold: !st, face, color: "FFFFFF", valign: "middle" });
    if (more) text(more, X0, H - 0.8, X1 - X0, 0.55, { size: sized(more, X1 - X0, 0.5, 16, 10), color: "E8E8E8" });
    text(`${i + 1} / ${o.total ?? o.slides.length}`, X1 - 1.2, 0.35, 1.2, 0.3, { size: 11, color: "FFFFFF", align: rtl ? "left" : "right" });
  };
  const greenSlide = (d: Slide, i: number) => {
    const asked = String(d.layout ?? "").toLowerCase();
    if (/^(section|divider|chapter)/.test(asked) && !d.table && !d.chart && !d.img) return divider(d, i);
    if (/^(photo|full)/.test(asked) && d.img && !L.plain) return photo(d, i);
    const n = d.bullets.length, y = greenPage(d, i + 1);
    if (d.compare && d.compare.length > 1) return versus(d, y);
    if (/^quote/.test(asked) && n && !d.table && !d.chart && !d.img) return quoted(d, y);
    // A drawing or a capture alone: all the room of the page.
    if (/^picture/.test(asked) && d.img && !n && !d.table && !d.chart) return picture(d.img, X0, y - 0.1, X1 - X0, H - 0.3 - (y - 0.1));
    const f = d.bullets.map(figureOf);
    const parts = [d.chart && ((x: number, w: number, at: number, h: number) => chart(d.chart!, x, at, w, h)), d.table && ((x: number, w: number, at: number, h: number) => table(d.table!, x, at, w, h)), d.img && ((x: number, w: number, at: number, h: number) => picture(d.img!, x, at, w, h))].filter(Boolean) as Array<(x: number, w: number, at: number, h: number) => void>;
    if (!parts.length) {
      if (!n) return;
      if (n <= 4 && f.every(Boolean) && !/list|bullets|statement/.test(asked)) return greenFigures(f as any, y);
      if (n === 1 || /statement|quote|section/.test(asked)) {
        const long = d.bullets.map(bare).join("\n"), h = Math.min(3.6, bottomG - y);
        box(X0, y, X1 - X0, h);
        mark(X0 + 0.45, y + 0.4, 0.5, leaf);
        return text(long, X0 + 0.45, y + 1.1, X1 - X0 - 0.9, h - 1.4, { size: sized(long, X1 - X0 - 1, h - 1.4, 30, 13), bold: true });
      }
      if (n >= 2 && n <= 5 && (/steps?|process|timeline|zigzag/.test(asked) || /\b(steps?|[ée]tapes?|process\w*|procedure|proc[ée]dure|timeline|phases?|roadmap)\b|مراحل|خطوات|مسطرة|مسار/i.test(d.title))) return greenSteps(d, y);
      if (n <= 6 && !/list|bullets/.test(asked)) return greenCards(d, y);
      box(X0, y, X1 - X0, bottomG - y);
      return list(d.bullets, X0 + 0.35, y + 0.15, X1 - X0 - 0.7, bottomG - y - 0.3);
    }
    // One line of words with a chart or a table: the message, in the band. More: a card beside.
    const band = n === 1, side = n > 1 ? 4.3 : 0;
    // A short table does not leave an empty card under it.
    const full = bottomG - y - (band ? 0.95 : 0), h = d.table && parts.length === 1 && !side ? Math.min(full, (d.table.rows.length + 1) * (st ? 0.85 : 0.62) + 0.4) : full, x0 = X0 + (side ? side + 0.25 : 0), w = (X1 - x0 - 0.25 * (parts.length - 1)) / parts.length;
    if (side) (box(X0, y, side, h, mint), list(d.bullets, X0 + 0.25, y + 0.15, side - 0.5, h - 0.3, 17));
    parts.forEach((draw, k) => {
      const x = x0 + k * (w + 0.25);
      // A photo alone fills its place to the edges.
      if (parts.length === 1 && d.img?.photo) return draw(x, w, y, h);
      box(x, y, w, h);
      draw(x + 0.2, w - 0.4, y + 0.2, h - 0.4);
    });
    if (band) {
      const t = bare(d.bullets[0]), at = y + h + 0.2;
      box(X0, at, X1 - X0, 0.75, mint);
      text(t, X0 + 0.3, at, X1 - X0 - 1.2, 0.75, { size: sized(t, X1 - X0 - 1.3, 0.7, 17, 10), bold: true, valign: "middle" });
      mark(X1 - 0.65, at + 0.2, 0.35, leaf);
    }
  };
  const first = (o.at ?? 1) - 1;
  if (o.only === "cover") return L.green ? greenCover() : cover();
  if (L.green) {
    if (!o.only) greenCover();
    o.slides.forEach((d, i) => {
      greenSlide(d, first + i);
      foot(d);
      if (d.notes) s.addNotes(d.notes);
    });
    return;
  }

  if (!o.only) cover();
  o.slides.forEach((d, i) => {
    i += first;
    const asked = String(d.layout ?? "").toLowerCase();
    const n = d.bullets.length;
    // One sentence and nothing else: a page to read from far.
    const alone = !d.table && !d.img && !d.chart;
    const f = d.bullets.map(figureOf);
    if (alone && (n <= 1 || /statement|quote|section/.test(asked))) {
      const long = d.bullets.map(bare).join("\n");
      const y = page({ ...d, subtitle: d.subtitle }, i + 1);
      const one = f[0];
      if (one && n === 1) figures([one], y);
      else {
        const h = 3.1;
        inked("peak.png", W - 5.2, H - 5.2, 5.2, 5.2);
        line(X0, y - 0.35, X0, H), line(0, y, W, y), line(W - 5.2, y - 0.35, W - 5.2, H);
        if (long) text(tones(long, L.ink, L.soft), X0 + 0.25, y + 0.3, W - 5.2 - X0 - 0.5, h + 1.2, { size: sized(long, W - 5.2 - X0 - 0.6, h + 1, 32, 14), light: true });
      }
    } else if (alone && !/list|bullets/.test(asked) && (/figures?|numbers?|stats?/.test(asked) || n <= 4) && n >= 1 && f.every(Boolean)) figures(f as any, page(d, i + 1));
    else if (alone && n >= 2 && n <= 7 && (/steps?|process|timeline|zigzag/.test(asked) || (/\b(steps?|[ée]tapes?|process\w*|procedure|proc[ée]dure|timeline|phases?|roadmap)\b|مراحل|خطوات|مسطرة|مسار/i.test(d.title) && !/list/.test(asked)))) steps(d, page(d, i + 1));
    else if (alone && n >= 2 && n <= 4 && !/list|bullets/.test(asked)) columns(d, page(d, i + 1));
    else {
      const y = page(d, i + 1);
      const bottom = H - 0.42, h = bottom - y;
      const side = [d.table, d.img, d.chart].filter(Boolean).length;
      frame(y, bottom);
      if (!side) {
        // A long list: it keeps the right side, a mountain is on the left.
        const lw = n > 9 ? 7.6 : 6.6;
        inked("peak.png", X0, bottom - 4.6, 4.6, 4.6);
        rect(X0 + 4.6 * 0.52, bottom - 2.2, 4.6 * 0.48, 2.2, L.blue);
        s.addImage({ data: art("snow.png"), x: mx(X0 + 4.6 * 0.52, 2.2), y: bottom - 2.2, w: 2.2, h: 2.2, flipH: rtl });
        line(X1 - lw - 0.3, y - 0.35, X1 - lw - 0.3, H);
        list(d.bullets, X1 - lw, y + 0.12, lw - 0.15, h - 0.24);
      } else {
        const tw = n ? 4.7 : 0;
        const box = { x: X0 + tw + (n ? 0.2 : 0.15), y: y + 0.18, w: X1 - X0 - tw - (n ? 0.35 : 0.3), h: h - 0.36 };
        if (n) {
          line(X0 + tw, y - 0.35, X0 + tw, H);
          list(d.bullets, X0 + 0.2, y + 0.12, tw - 0.4, h - 0.24, 17);
        }
        const parts = [d.chart && ((b: typeof box) => chart(d.chart!, b.x, b.y, b.w, b.h)), d.table && ((b: typeof box) => table(d.table!, b.x, b.y, b.w, b.h)), d.img && ((b: typeof box) => picture(d.img!, b.x, b.y, b.w, b.h))].filter(Boolean) as Array<(b: typeof box) => void>;
        // Beside each other when the words leave the width for it, else one above the other.
        const across = !n;
        parts.forEach((draw, k) => draw(across
          ? { ...box, x: box.x + (k * box.w) / parts.length + (k ? 0.12 : 0), w: box.w / parts.length - (parts.length > 1 ? 0.12 : 0) }
          : { ...box, y: box.y + (k * box.h) / parts.length + (k ? 0.1 : 0), h: box.h / parts.length - (parts.length > 1 ? 0.1 : 0) }));
      }
    }
    foot(d);
    if (d.notes) s.addNotes(d.notes);
  });
}
