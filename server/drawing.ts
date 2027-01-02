/**
 * "Draw a house" in Paint: the AI says which parts the drawing has, how large and in which colour, and what each one stands on or is
 * in. Where that is on the sheet is counted here: models know what a house is made of, but not how to count places.
 */
const KINDS = ["rect", "round", "ellipse", "triangle", "sail_left", "sail_right", "trapezoid", "bowl", "half", "star", "heart", "moon", "cloud", "line", "polygon", "curve", "text"] as const;
const SIDES = ["in", "bottom", "top", "above", "below", "left", "right"] as const;
/** The sheet as the model counts on it. */
export const W = 160, H = 100;
/** One part as a line, the way the model writes it: short, so that it is fast. */
export const lineOf = (p: Part) => `${p.name} | ${p.kind} | ${{ in: "inside", bottom: "inside at the bottom of", top: "inside at the top of", above: "on top of", below: "under", left: "left of", right: "right of" }[p.side]} ${p.of} | ${p.x}${p.y !== undefined ? `, ${p.y}` : ""} | ${p.w} x ${p.h} | ${p.color}${p.line ? ` | edge ${p.line}` : ""}${p.turn ? ` | turn ${p.turn}` : ""}${p.text ? ` | text ${p.text}` : ""}${p.points ? ` | points ${p.points.map((d) => d.join(",")).join(" ")}` : ""}`;
const planText = (p: Plan) => `title: ${p.title}\nbackground: ${p.background}\n${p.parts.map(lineOf).join("\n")}`;
export const drawPrompt = (ask: string, before: string, last: Plan | null) => `You draw a picture for the user. The sheet is ${W} wide and ${H} high. You write its parts, one on each line, in the order in which they are painted: what is far away first, what is in front last.

name | kind | where | x, y | width x height | colour

- name: different for each part.
- kind: rect, round (round corners), ellipse, triangle (its point up: a roof, a fir, a mountain, an ear), trapezoid (wide below, narrow above: a wide roof, a skirt, the top of a car), bowl (wide above, narrow below: a boat, a pot, a basket), half (half a circle, round above: a hill, a hat, an umbrella), sail_right and sail_left (a triangle with its upright edge on the left, or on the right), star, heart, moon, cloud, line, curve, text.
- where, with the exact name of a part of this drawing, or sheet: "inside wall", "inside at the bottom of wall" (it stands on its lower edge), "inside at the top of wall", "on top of wall" (stands on it, outside), "under wall", "left of wall", "right of wall" (outside, beside it).
- x, y: where its middle is in that part, 0 to 100 from its left and from its top; 50 = the middle. For "on top of", "under" and "at the bottom of" only x counts.
- width x height: its size on the sheet (${W} x ${H}), not percent. Inside a part = smaller than that part.
- colour: like #C0392B, or none.
- only when needed, at the end of the line: | edge #222222, | turn 20 (degrees), | text Hello, | points 0,50 50,0 100,50 (only for curve: a mouth, a wave, smoke, a tail; places in its own box, 0,0 = its top left, 100,100 = its bottom right).
- First the ground (grass, sea, road, floor, table): a wide rect at the bottom of the sheet, 20 to 35 high. Things stand "on top of" it, and all that stands on each other together is at most 70 high. What stands on the floor of something (a door) is "inside at the bottom of" it.

Three examples, only to show how it is written. This is a boat:
title: A sailing boat
background: #BFE6F7
sun | ellipse | inside sheet | 85, 16 | 18 x 18 | #FFD23F
cloud | cloud | inside sheet | 25, 15 | 34 x 14 | #FFFFFF
sea | rect | inside at the bottom of sheet | 50 | 160 x 34 | #2D7FB8
hull | bowl | on top of sea | 50 | 70 x 16 | #A0522D
mast | rect | on top of hull | 50 | 2 x 50 | #5C3A1E
sail right | sail_right | right of mast | 0, 45 | 26 x 40 | #FFFFFF
sail left | sail_left | left of mast | 0, 52 | 20 x 32 | #F25F4C
flag | triangle | on top of mast | 50 | 7 x 5 | #D62828
window 1 | ellipse | inside hull | 35, 45 | 6 x 6 | #CDEFFF
window 2 | ellipse | inside hull | 50, 45 | 6 x 6 | #CDEFFF
window 3 | ellipse | inside hull | 65, 45 | 6 x 6 | #CDEFFF
wave 1 | curve | inside sea | 22, 45 | 26 x 4 | none | edge #BFE6F7 | points 0,50 25,0 50,50 75,0 100,50
wave 2 | curve | inside sea | 72, 70 | 30 x 4 | none | edge #BFE6F7 | points 0,50 25,0 50,50 75,0 100,50

This is a bear (a body with limbs: first what is behind, then the body, the head, the face):
title: A brown bear
background: #EAF6E4
grass | rect | inside at the bottom of sheet | 50 | 160 x 22 | #7CC36A
body | ellipse | on top of grass | 50 | 44 x 42 | #8B5A2B
belly | ellipse | inside body | 50, 55 | 26 x 28 | #D9A66C
arm left | ellipse | inside body | 2, 40 | 12 x 26 | #8B5A2B | turn 25
arm right | ellipse | inside body | 98, 40 | 12 x 26 | #8B5A2B | turn -25
foot left | ellipse | inside body | 22, 98 | 17 x 10 | #6E4520
foot right | ellipse | inside body | 78, 98 | 17 x 10 | #6E4520
head | ellipse | on top of body | 50 | 36 x 32 | #8B5A2B
ear left | ellipse | inside head | 14, 8 | 11 x 11 | #8B5A2B
ear right | ellipse | inside head | 86, 8 | 11 x 11 | #8B5A2B
muzzle | ellipse | inside head | 50, 70 | 17 x 13 | #D9A66C
nose | ellipse | inside muzzle | 50, 25 | 6 x 4 | #222222
mouth | curve | inside muzzle | 50, 68 | 8 x 3 | none | edge #222222 | points 0,0 50,100 100,0
eye left | ellipse | inside head | 30, 40 | 4 x 5 | #222222
eye right | ellipse | inside head | 70, 40 | 4 x 5 | #222222

This is a truck (wheels have their middle on the lower edge, y = 100):
title: A red truck
background: #DCEFFB
road | rect | inside at the bottom of sheet | 50 | 160 x 26 | #6B6F75
load | rect | inside sheet | 40, 46 | 70 x 42 | #D62828
cabin | round | right of load | 0, 62 | 26 x 32 | #F4A024
window | round | inside cabin | 60, 30 | 13 x 11 | #CDEFFF
lamp | ellipse | inside cabin | 94, 78 | 4 x 5 | #FFF3A0
wheel 1 | ellipse | inside load | 22, 100 | 17 x 17 | #222222
wheel 2 | ellipse | inside cabin | 50, 100 | 17 x 17 | #222222
hub 1 | ellipse | inside wheel 1 | 50, 50 | 7 x 7 | #C9CDD2
hub 2 | ellipse | inside wheel 2 | 50, 50 | 7 x 7 | #C9CDD2

${before ? `Said before:\n${before.slice(-1200)}\n\n` : ""}${last ? `The drawing that is on the sheet now:\n${planText(last)}\n\nIf the user asks for a change or for something more, write this whole drawing again with the change in it. If they ask for another drawing, begin anew.

` : ""}The user asks: ${ask.slice(0, 2000)}

Draw what THEY ask for. Everybody knows at once what it is: it is large and in the middle, with all the parts that make it what it is and something around it, 12 to 30 parts, lively colours that differ from what is behind them. Windows, doors, eyes do not cover each other. The title is in the language of the user. Write only the title, the background and the lines:`;

export interface Part { name: string; kind: (typeof KINDS)[number]; of: string; side: (typeof SIDES)[number]; x: number; y?: number; w: number; h: number; color: string; line?: string; turn?: number; text?: string; points?: number[][] }
export interface Plan { title: string; background: string; parts: Part[] }
interface Box { l: number; t: number; w: number; h: number }
const NAMES: Record<string, string> = { red: "#D93025", green: "#3C9A45", blue: "#2F6FDE", yellow: "#FFD54A", orange: "#F28C28", black: "#222222", white: "#FFFFFF", gray: "#8A8A8A", grey: "#8A8A8A", brown: "#7A4A22", pink: "#F59AB5", purple: "#7B4FB5", "light blue": "#A8D8F0", lightblue: "#A8D8F0", "sky blue": "#87CEEB", skyblue: "#87CEEB" };
const color = (v: unknown, or: string) => { const t = String(v ?? "").trim().toLowerCase(); return /^#([0-9a-f]{3}|[0-9a-f]{6})$/.test(t) ? t : t === "none" || t === "transparent" ? "none" : NAMES[t] ?? or; };
const num = (v: unknown, or: number, low: number, high: number) => { const n = v === undefined || v === null || v === "" ? NaN : Number(v); return Number.isFinite(n) ? Math.min(high, Math.max(low, n)) : or; };
const key = (s: unknown) => String(s ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const WHERE: Array<[RegExp, Part["side"]]> = [[/^(?:inside )?(?:at )?(?:the )?bottom(?: of)? /i, "bottom"], [/^inside (?:at )?(?:the )?top(?: of)? /i, "top"], [/^(?:at )?(?:the )?left(?: side)? of |^left /i, "left"], [/^(?:at )?(?:the )?right(?: side)? of |^right /i, "right"], [/^on (?:the )?top of |^above |^on /i, "above"], [/^under |^below |^beneath /i, "below"], [/^inside(?: of)? |^in |^behind |^in front of /i, "in"]];
/** The shape that is meant: "circle", "large_rect", "rounded rectangle". */
const ALIKE: Array<[RegExp, (typeof KINDS)[number]]> = [[/sail.?l/, "sail_left"], [/sail/, "sail_right"], [/round|capsule|pill/, "round"], [/rect|square|box|bar|carr[ée]/, "rect"], [/half|semi|dome|arc\b/, "half"], [/circle|ellipse|oval|disc|disk|ball|dot|cercle/, "ellipse"], [/triangle|cone/, "triangle"], [/trapez/, "trapezoid"], [/bowl|boat/, "bowl"], [/star/, "star"], [/heart/, "heart"], [/moon|crescent/, "moon"], [/cloud/, "cloud"], [/polygon|shape/, "polygon"], [/curve|path|wave|arc/, "curve"], [/line/, "line"], [/text|label/, "text"]];
const kindOf = (v: unknown) => { const t = String(v ?? "").toLowerCase().trim(); return KINDS.find((k) => k === t) ?? ALIKE.find(([re]) => re.test(t))?.[1]; };
/** The lines of the model as parts. */
export function readLines(t: string): { title: string; background: string; parts: any[] } {
  const parts: any[] = [], one = (k: string) => new RegExp(`^\\W*${k}\\W*:\\s*(.+)$`, "im").exec(t)?.[1].replace(/[*`]/g, "").trim() ?? "";
  for (const line of t.split("\n")) {
    const c = line.replace(/^\s*(?:[-*•]|\d+[.)])?\s*\|?\s*|\|?\s*$/g, "").replace(/[`*]/g, "").split("|").map((x) => x.trim());
    if (c.length < 6 || !kindOf(c[1])) continue;
    const side = WHERE.find(([re]) => re.test(`${c[2]} `)), [x, y] = c[3].match(/-?\d+(?:\.\d+)?/g) ?? [], [w, h] = c[4].match(/\d+(?:\.\d+)?/g) ?? [], more = c.slice(6), of = (re: RegExp) => more.map((m) => re.exec(m)?.[1]).find(Boolean);
    const points = of(/^points?:?\s*(.+)$/i)?.match(/-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?/g)?.map((d) => d.split(",").map(Number));
    parts.push({ name: c[0], kind: kindOf(c[1]), side: side?.[1] ?? "in", of: (side ? `${c[2]} `.replace(side[0], "") : c[2]).replace(/^the /i, "").trim(), x, y, w, h: h ?? w, color: c[5], line: of(/^edge:?\s*(\S+)/i), turn: of(/^turn:?\s*(-?\d+)/i), text: of(/^text:?\s*(.+)$/i), points });
  }
  return { title: one("title"), background: one("background"), parts };
}
const GROUND = /^(ground|grass|lawn|floor|land|earth|field|meadow|road|sand|table|sea|water)$|\b(ground|grass|lawn|floor)\b/;
/** What the model gave, with only what can be drawn; null when there is nothing to draw. */
export function planOf(r: any): Plan | null {
  if (typeof r === "string") r = readLines(r);
  const parts: Part[] = [], known = new Set<string>(), said = new Set<string>(), all = (Array.isArray(r?.parts) ? r.parts : []).slice(0, 60), names = all.map((p: any) => key(p?.name));
  /** "ground" when it is called "grass": the same thing. */
  const meant = (of: unknown): string => {
    const k = key(of), at = names.indexOf(k);
    if (at >= 0) return String(all[at].name);
    if (!k || k === "sheet" || /^(sky|background|page|paper)$/.test(k)) return "sheet";
    const near = all.find((p: any) => p && k.length > 2 && (key(p.name).split(" ").includes(k) || k.split(" ").includes(key(p.name)))) ?? (GROUND.test(k) ? all.find((p: any) => p && GROUND.test(key(p.name))) : null);
    return near ? String(near.name) : "";
  };
  for (const p of all) {
    if (!p || !KINDS.includes(p.kind)) continue;
    // Said twice, word for word: once is enough.
    const same = JSON.stringify({ ...p, kind: 0 });
    if (said.has(same)) continue;
    said.add(same);
    let name = String(p.name ?? p.kind).slice(0, 60) || p.kind;
    for (let i = 2; known.has(key(name)); i++) name = `${String(p.name ?? p.kind).slice(0, 56)} ${i}`;
    const to = meant(p.of), of = key(to) === key(name) ? "sheet" : to || "sheet", points = (Array.isArray(p.points) ? p.points : []).filter((d: any) => Array.isArray(d) && d.length >= 2 && d.every((n: any) => Number.isFinite(Number(n)))).slice(0, 60).map((d: any) => [num(d[0], 0, -50, 150), num(d[1], 0, -50, 150)]);
    if ((p.kind === "polygon" && points.length < 3) || (p.kind === "curve" && points.length < 2) || (p.kind === "text" && !String(p.text ?? "").trim())) continue;
    for (const k of [0, 1]) {
      const all = points.map((d: number[]) => d[k]), low = Math.min(...all), high = Math.max(...all);
      if (high - low > 1) for (const d of points) d[k] = Math.round(((d[k] - low) * 100) / (high - low));
    }
    known.add(key(name));
    parts.push({ name, kind: p.kind, of, side: SIDES.includes(p.side) ? p.side : "in", x: num(p.x, 50, -50, 150), ...(p.y !== undefined && p.y !== null ? { y: num(p.y, 50, -50, 150) } : {}), w: num(p.w, 10, 0.3, W * 1.5), h: num(p.h, 10, 0.3, H * 1.5), color: color(p.color, "#888888"), ...(p.line ? { line: color(p.line, "none") } : {}), ...(p.turn ? { turn: num(p.turn, 0, -360, 360) } : {}), ...(p.text ? { text: String(p.text).slice(0, 80) } : {}), ...(points.length ? { points } : {}) });
  }
  // The sky over the whole sheet comes first, wherever it was said.
  const behind = (p: Part) => p.w >= W * 0.9 && p.h >= H * 0.9 && key(p.of) === "sheet";
  parts.sort((a, b) => Number(behind(b)) - Number(behind(a)));
  return parts.length ? { title: String(r.title ?? "").replace(/\s+/g, " ").trim().slice(0, 80), background: color(r.background, "#FFFFFF").replace("none", "#FFFFFF"), parts } : null;
}
const over = (a: Box, b: Box) => Math.max(0, Math.min(a.l + a.w, b.l + b.w) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.t + a.h, b.t + b.h) - Math.max(a.t, b.t));
const round = (p: Part) => p.kind === "ellipse";
const solid = (p: Part) => p.color !== "none" && !/^(line|curve|text|cloud)$/.test(p.kind);
/** Where each part is. What touches another goes a little into it: no gap is seen between them. */
export function placed(plan: Plan): Box[] {
  const sheet: Box = { l: 0, t: 0, w: W, h: H }, index = new Map(plan.parts.map((p, i) => [key(p.name), i])), back = (p: Part) => p.w > W * 0.85 && key(p.of) === "sheet";
  const all = (k: number) => {
    const at: Array<Box | undefined> = [], going = new Set<number>();
    const place = (i: number): Box => {
      if (at[i]) return at[i]!;
      const p = plan.parts[i], j = index.get(key(p.of)), on = j === undefined || going.has(j) || j === i ? null : (going.add(i), place(j)), b = on ?? sheet, w = back(p) ? p.w : p.w * k, h = back(p) ? p.h : p.h * k;
      // A door stands on the floor of its house; what is low beside something stands on the same ground.
      const house = on && plan.parts[j!].side === "above" ? plan.parts[j!] : null, door = p.side === "in" && house && /^(rect|round)$/.test(house.kind) && /\b(door|porte)\b|باب/i.test(p.name) && h < b.h * 0.9;
      const side = door ? "bottom" : !on && p.side === "above" ? "top" : !on && p.side === "below" ? "bottom" : !on && /left|right/.test(p.side) ? "in" : p.side;
      let l = b.l + (b.w * p.x) / 100 - w / 2, t = b.t + (b.h * (p.y ?? 50)) / 100 - h / 2;
      if (side === "bottom") t = b.t + b.h - h;
      else if (side === "top") t = b.t;
      // Round things touch in one point only: they go into each other a little more, like a head on a body.
      else if (side === "above") t = b.t - h + (round(p) || (on && round(plan.parts[j!])) ? Math.min(h, b.h) * 0.12 : 0.3);
      else if (side === "below") t = b.t + b.h - (round(p) || (on && round(plan.parts[j!])) ? Math.min(h, b.h) * 0.12 : 0.3);
      else if (side === "left") l = b.l - w + 0.3;
      else if (side === "right") l = b.l + b.w - 0.3;
      if (/left|right/.test(side) && house && (p.y ?? 50) > 50) t = b.t + b.h - h;
      // Inside means inside: a window near the edge of a wall does not hang over it. A wheel with its middle on the edge does.
      const edge = side === "in" && [p.x, p.y ?? 50].some((n) => n <= 2 || n >= 98);
      if (/^(in|bottom|top)$/.test(side) && !edge && w <= b.w && h <= b.h && (on || p.side !== "in") && !p.turn) { l = Math.min(Math.max(l, b.l), b.l + b.w - w); t = Math.min(Math.max(t, b.t), b.t + b.h - h); }
      // Two windows on the same place: the second goes to the nearest free one.
      if (on && /^(in|bottom|top)$/.test(side) && solid(p)) {
        const others = plan.parts.flatMap((q, n) => (at[n] && n !== i && key(q.of) === key(p.of) && /^(in|bottom|top)$/.test(q.side) && solid(q) && at[n]!.w * at[n]!.h < b.w * b.h * 0.3 ? [at[n]!] : [])), free = (x: number) => others.every((o) => over({ l: x - 0.8, t, w: w + 1.6, h }, o) <= 0), part = others.reduce((n, o) => Math.max(n, over({ l, t, w, h }, o) / Math.min(w * h, o.w * o.h)), 0);
        // All of it on the other (a pupil in an eye, a pane on a window) is meant so.
        if (part > 0.08 && part < 0.9) for (let d = 1; d < b.w; d++) { const x = [l + d, l - d].find((x) => x >= b.l + 0.5 && x + w <= b.l + b.w - 0.5 && free(x)); if (x !== undefined) { l = x; break; } }
      }
      return (at[i] = { l, t, w, h });
    };
    return plan.parts.map((_, i) => (going.clear(), place(i)));
  };
  // Too high for the sheet (a roof on a wall on the grass): all of it is made smaller, in the same way.
  let at = all(1);
  for (let k = 0.94; k > 0.15 && at.some((b, i) => plan.parts[i].side === "above" && index.has(key(plan.parts[i].of)) && b.t < 2); k *= 0.94) at = all(k);
  return at;
}
const esc = (s: string) => s.replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]!);
const darker = (c: string) => { const f = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join("") : c.slice(1), n = [0, 2, 4].map((i) => Math.round(parseInt(f.slice(i, i + 2), 16) * 0.6)); return `#${n.map((x) => x.toString(16).padStart(2, "0")).join("")}`; };
const r1 = (n: number) => Math.round(n * 100) / 100;
function shape(p: Part, b: Box): string {
  const big = b.w > W * 0.9, fill = p.color, edge = p.line ?? (fill === "none" ? "#333333" : big || p.kind === "cloud" ? "none" : darker(fill)), look = `fill="${fill}" stroke="${edge}" stroke-width="${edge === "none" ? 0 : 0.4}" stroke-linejoin="round" stroke-linecap="round"`;
  const X = (n: number) => r1(b.l + (b.w * n) / 100), Y = (n: number) => r1(b.t + (b.h * n) / 100), poly = (d: number[][]) => `<polygon points="${d.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}" ${look}/>`;
  switch (p.kind) {
    case "rect": case "round": return `<rect x="${r1(b.l)}" y="${r1(b.t)}" width="${r1(b.w)}" height="${r1(b.h)}" ${p.kind === "round" ? `rx="${r1(Math.min(b.w, b.h) / 4)}" ` : ""}${look}/>`;
    case "ellipse": return `<ellipse cx="${X(50)}" cy="${Y(50)}" rx="${r1(b.w / 2)}" ry="${r1(b.h / 2)}" ${look}/>`;
    case "triangle": return poly([[0, 100], [50, 0], [100, 100]]);
    case "trapezoid": return poly([[0, 100], [20, 0], [80, 0], [100, 100]]);
    case "bowl": return poly([[0, 0], [100, 0], [80, 100], [20, 100]]);
    case "sail_right": return poly([[0, 0], [100, 100], [0, 100]]);
    case "sail_left": return poly([[100, 0], [100, 100], [0, 100]]);
    case "half": return `<path d="M${X(0)} ${Y(100)} A${r1(b.w / 2)} ${r1(b.h)} 0 0 1 ${X(100)} ${Y(100)}Z" ${look}/>`;
    case "star": return poly(Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2, r = i % 2 ? 20 : 50; return [50 + r * Math.cos(a), 50 + r * Math.sin(a)]; }));
    case "heart": return `<path d="M${X(50)} ${Y(100)} C${X(-25)} ${Y(50)} ${X(10)} ${Y(-20)} ${X(50)} ${Y(25)} C${X(90)} ${Y(-20)} ${X(125)} ${Y(50)} ${X(50)} ${Y(100)}Z" ${look}/>`;
    case "moon": return `<path d="M${X(70)} ${Y(3)} A${r1(b.w / 2)} ${r1(b.h / 2)} 0 1 0 ${X(70)} ${Y(97)} A${r1(b.w * 0.62)} ${r1(b.h * 0.62)} 0 0 1 ${X(70)} ${Y(3)}Z" ${look}/>`;
    case "cloud": return `<g ${look}>${[[22, 66, 22, 30], [45, 42, 26, 40], [72, 58, 26, 36], [50, 72, 40, 26]].map(([x, y, w, h]) => `<ellipse cx="${X(x)}" cy="${Y(y)}" rx="${r1((b.w * w) / 100)}" ry="${r1((b.h * h) / 100)}"/>`).join("")}</g>`;
    case "line": { const c = fill === "none" ? p.line ?? "#333333" : fill, flat = b.h <= b.w; return `<line ${flat ? `x1="${X(0)}" y1="${Y(50)}" x2="${X(100)}" y2="${Y(50)}"` : `x1="${X(50)}" y1="${Y(0)}" x2="${X(50)}" y2="${Y(100)}"`} stroke="${c}" stroke-width="${r1(Math.min(2.5, Math.max(0.5, flat ? b.h : b.w)))}" stroke-linecap="round"/>`; }
    case "polygon": return poly(p.points!);
    case "curve": {
      const d = p.points!.map(([x, y]) => [X(x), Y(y)]), closed = fill !== "none" && d.length > 2, n = d.length, at = (i: number) => (closed ? d[(i + n) % n] : d[Math.min(n - 1, Math.max(0, i))]);
      let s = `M${d[0][0]} ${d[0][1]}`;
      for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b1, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; s += ` C${r1(b1[0] + (c[0] - a[0]) / 6)} ${r1(b1[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b1[0]) / 6)} ${r1(c[1] - (e[1] - b1[1]) / 6)} ${c[0]} ${c[1]}`; }
      return `<path d="${s}${closed ? "Z" : ""}" fill="${closed ? fill : "none"}" stroke="${closed ? edge : p.line && p.line !== "none" ? p.line : fill === "none" ? "#333333" : fill}" stroke-width="${closed ? 0.4 : 0.9}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    case "text": return `<text x="${X(50)}" y="${Y(78)}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="${r1(Math.min(b.h * 0.8, (b.w / Math.max(1, p.text!.length)) * 1.8))}" fill="${fill === "none" ? "#222222" : fill}">${esc(p.text!)}</text>`;
  }
}
/** The picture, as large as the sheet: w, h in its own points. */
export function drawn(plan: Plan, w = W, h = H): string {
  const at = placed(plan);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${plan.background}"/><svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${plan.parts.map((p, i) => { const s = shape(p, at[i]), b = at[i]; return p.turn ? `<g transform="rotate(${p.turn} ${r1(b.l + b.w / 2)} ${r1(b.t + b.h / 2)})">${s}</g>` : s; }).join("")}</svg></svg>`;
}
