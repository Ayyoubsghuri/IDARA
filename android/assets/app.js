/* The page of the phone. Everything from the computer is written as text, never as HTML. */
"use strict";
// Phones whose WebView was never brought up to date.
if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function (...kids) { this.textContent = ""; this.append(...kids); };
const $ = (id) => document.getElementById(id);
const el = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false)); return e; };

// ---- the bridge
const calls = new Map();
let n = 0;
const phone = (what, o = {}) => new Promise((ok, no) => { const id = String(++n); calls.set(id, [ok, no]); Phone.call(id, what, JSON.stringify(o)); });
window.got = (id, v, error) => { const c = calls.get(id); calls.delete(id); if (c) error !== null && error !== undefined ? c[1](new Error(error)) : c[0](v); };
const ask = (method, path, body) => phone("ask", { method, path, ...(body ? { body } : {}) });
let toastTimer = 0;
const toast = (t, ms = 3500) => { if (!t) return; $("toast").textContent = t; $("toast").hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => ($("toast").hidden = true), ms); };
const tried = (f) => async (...a) => { try { return await f(...a); } catch (e) { toast(e.message, 6000); } };

// ---- text of the model -> elements
function inline(to, text) {
  const re = /\*\*([^*\n]+)\*\*|`([^`\n]+)`|\[([^\]\n]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?])/g;
  let at = 0;
  for (let m; (m = re.exec(text)); at = re.lastIndex) {
    to.append(text.slice(at, m.index));
    if (m[1]) { const b = el("b"); inline(b, m[1]); to.append(b); }
    else if (m[2]) to.append(el("code", { textContent: m[2] }));
    else {
      const url = m[4] || m[5];
      if (/^https?:\/\//i.test(url)) to.append(el("a", { href: "#", textContent: m[3] || url, onclick: (e) => { e.preventDefault(); void tried(phone)("link", { url }); } }));
      else to.append(m[3]);
    }
  }
  to.append(text.slice(at));
}
function written(text) {
  const box = el("div", { className: "it" }), lines = text.replace(/\r/g, "").split("\n");
  const block = (tag, t) => { const e = el(tag, { dir: "auto" }); inline(e, t); return e; };
  for (let i = 0; i < lines.length; ) {
    const l = lines[i];
    if (/^\s*```/.test(l)) {
      const code = [];
      for (i++; i < lines.length && !/^\s*```/.test(lines[i]); i++) code.push(lines[i]);
      i++;
      box.append(el("pre", {}, el("code", { textContent: code.join("\n") })));
    } else if (/^\s*\|.*\|\s*$/.test(l)) {
      const t = el("table", { dir: "auto" });
      let head = true;
      for (; i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i]); i++) {
        if (/^[\s|:-]+$/.test(lines[i])) { head = false; continue; }
        const tr = el("tr");
        for (const c of lines[i].trim().slice(1, -1).split("|")) tr.append(block(head ? "th" : "td", c.trim()));
        t.append(tr);
        head = false;
      }
      box.append(el("div", { className: "wide" }, t));
    } else if (/^\s*([-*•]|\d+[.)])\s+/.test(l)) {
      const ol = /^\s*\d/.test(l), list = el(ol ? "ol" : "ul", { dir: "auto" });
      if (ol) list.start = parseInt(l, 10) || 1;
      for (; i < lines.length && /^\s*([-*•]|\d+[.)])\s+/.test(lines[i]) && /^\s*\d/.test(lines[i]) === ol; i++) list.append(block("li", lines[i].replace(/^\s*([-*•]|\d+[.)])\s+/, "")));
      box.append(list);
    } else if (/^#{1,6}\s/.test(l)) { box.append(block("h3", l.replace(/^#+\s+/, ""))); i++; }
    else if (!l.trim() || /^\s*(---+|\*\*\*+)\s*$/.test(l)) i++;
    else {
      const p = [];
      for (; i < lines.length && lines[i].trim() && !/^\s*(```|\||[-*•]\s|\d+[.)]\s|#{1,6}\s)/.test(lines[i]); i++) p.push(lines[i]);
      if (!p.length) p.push(lines[i++]);
      const e = el("p", { dir: "auto" });
      p.forEach((x, k) => { if (k) e.append(el("br")); inline(e, x); });
      box.append(e);
    }
  }
  return box;
}

// ---- small drawings
const LINES = {
  bell: "M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0", list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01", clip: "m20.5 11.5-8.6 8.6a5.4 5.4 0 0 1-7.6-7.6l8.6-8.6a3.6 3.6 0 0 1 5.1 5.1l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l8-8",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3", send: "M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.5 21 3", down: "m7 10 5 5 5-5", x: "M6 6l12 12M18 6 6 18", pause: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M10 9.5v5M14 9.5v5", play: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M10.5 9v6l4.5-3-4.5-3",
  stop: "M8 8h8v8H8z", bin: "M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13", gear: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8v4.4M9 14.8v4.4", spark: "M11 3c.6 5 2.4 6.900 7.500 7.500C13.400 11.100 11.600 13 11 18c-.6-5-2.400-6.900-7.500-7.500C8.600 9.900 10.400 8 11 3M18.500 15c.3 2.100 1 2.800 3 3-2 .3-2.700 1-3 3-.3-2-1-2.700-3-3 2-.2 2.700-.9 3-3",
  back: "m14.5 5-7 7 7 7", file: "M7 3h7l4 4v14H7zM14 3v4h4",
};
const NS = "http://www.w3.org/2000/svg";
const icon = (name) => { const v = document.createElementNS(NS, "svg"), d = document.createElementNS(NS, "path"); v.setAttribute("viewBox", "0 0 24 24"); v.setAttribute("aria-hidden", "true"); v.setAttribute("class", name === "spark" ? "full" : "thin"); d.setAttribute("d", LINES[name]); v.append(d); return v; };
const round = (name, label, onclick, className = "round") => { const b = el("button", { className, onclick }, icon(name)); b.setAttribute("aria-label", label); return b; };

// ---- the ball of light, the same as on the computer. Drawn only while it is on the screen.
const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `precision highp float;
uniform vec2 r;uniform float t,e,l;uniform vec3 c0,c1,c2,c3,c4;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float s2(vec2 p){return n(p)*.68+n(p*2.03+7.1)*.32;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y)*2.;
  float a=atan(p.y,p.x),R=.66+.012*sin(t*1.1)+l*(.05+.035*sin(a*3.+t*5.)+.02*sin(a*5.-t*7.)),d=length(p);
  float px=2./min(r.x,r.y);
  // The light it throws around it.
  float halo=exp(-max(d-R,0.)*7.)*(.26+.34*e+.3*l)*smoothstep(1.,.8,d);
  vec3 col=mix(c2,c3,.25)*halo;float al=halo;
  float in_=smoothstep(px*1.5,-px*1.5,d-R);
  if(d<R+px*2.){
    vec2 q=p/R;float qq=min(dot(q,q),1.),z=sqrt(1.-qq);
    // Seen through glass: the middle is larger than the edge.
    vec2 u=q*(.62+.5*(1.-z));
    float w=t*.21;u=mat2(cos(w),-sin(w),sin(w),cos(w))*u;
    vec2 b=vec2(s2(u*1.15+vec2(t*.17,3.)),s2(u*1.15+vec2(9.,-t*.15)));
    float f=s2(u*1.05+b*2.1+t*.06);
    // One dark side, one lit side, and what flows between them.
    float k=smoothstep(.3,.9,f+.42*dot(u,vec2(.75,-.5))+.05*e+.08*l);
    vec3 m=mix(c0,c1,smoothstep(0.,.3,k));m=mix(m,c2,smoothstep(.16,.46,k));m=mix(m,c3,smoothstep(.38,.7,k));m=mix(m,c4,smoothstep(.62,1.,k));
    // Towards the edge the light turns to flame, it does not turn grey.
    m=mix(m,m*c3,(1.-z)*.75);
    float rim=smoothstep(.72,1.,sqrt(qq));
    m+=c2*rim*(.32+.25*e)+c3*pow(rim,6.)*.55;
    m=mix(m,c4,smoothstep(1.-px*5./R,1.-px*2./R,sqrt(qq))*.55);
    col=mix(col,m,in_);al=mix(al,1.,in_);
  }
  // A grain as fine as that of a film.
  col+=(h(gl_FragCoord.xy+fract(t))-.5)*.014*al;
  gl_FragColor=vec4(col,al);
}`;
/** A phone that cannot draw the ball quickly shows the logo. */
let loud = 0, weak = false;
function ball(size) {
  const c = el("canvas", { className: "ball" }), g = c.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!g || weak) return el("img", { src: "logo.svg", alt: "", className: "ball" });
  c.width = c.height = Math.round(size * Math.min(1.75, devicePixelRatio || 1));
  const shader = (t, src) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); return s; }, prog = g.createProgram();
  g.attachShader(prog, shader(g.VERTEX_SHADER, VERTEX));
  g.attachShader(prog, shader(g.FRAGMENT_SHADER, FRAGMENT));
  g.linkProgram(prog);
  g.useProgram(prog);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const at = g.getAttribLocation(prog, "p"), u = (n) => g.getUniformLocation(prog, n), [uT, uE, uL] = ["t", "e", "l"].map(u);
  g.enableVertexAttribArray(at);
  g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
  g.uniform2f(u("r"), c.width, c.height);
  g.viewport(0, 0, c.width, c.height);
  [[0.1, 0.016, 0.004], [0.54, 0.12, 0.012], [0.886, 0.337, 0.04], [1, 0.647, 0.247], [1, 0.94, 0.81]].forEach((v, i) => g.uniform3f(u(`c${i}`), ...v));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let t = 14, l = 0, last = performance.now(), seen = false, frames = 0, first = 0;
  const frame = (now) => {
    if (c.isConnected) seen = true;
    else if (seen) return void g.getExtension("WEBGL_lose_context")?.loseContext();
    requestAnimationFrame(frame);
    if (now - last < 31 || !front) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (++frames === 2) first = now;
    if (frames === 8 && now - first > 900) { weak = true; return c.replaceWith(ball(size)); }
    l += (Math.min(1, Math.sqrt(loud) * 1.5) * 0.22 - l) * (1 - Math.exp(-dt * 9));
    if (!still) t += dt * 1.1;
    g.uniform1f(uT, t); g.uniform1f(uE, 0.45); g.uniform1f(uL, l);
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  requestAnimationFrame(frame);
  return c;
}

// ---- where we are
let me = {}, page = "home", chat = null, turn = 0, front = true, files = null, sending = false, model = "", models = null, drawn = 0;
const size = (b) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
const when = (t) => { const d = new Date(t), s = d.toDateString() === new Date().toDateString(); return s ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : d.toLocaleDateString([], { day: "numeric", month: "short" }); };
const nameOf = (p) => p.split("/").pop();
const show = (...kids) => $("main").replaceChildren(...kids);
/** One of: join, home, listen, chat, page. It moves the dark pool in the fire. */
function screen(what, top = []) {
  if (document.body.className !== what) { document.body.className = what; $("main").classList.remove("in"); void $("main").offsetWidth; $("main").classList.add("in"); }
  $("top").replaceChildren(...top);
  $("bar").hidden = what !== "home" && what !== "chat";
  $("text").placeholder = what === "home" ? "Ask IDARA or describe your idea" : "Ask IDARA a question";
  $("pick").hidden = what !== "home";
  grow();
}
const closeChat = (label = "Close chat") => el("button", { className: "pill", onclick: () => window.back() }, icon("x"), label);

async function home() {
  turn++;
  loud = 0;
  me = await phone("state");
  if (!me.joined) return welcome();
  if (chat !== null) return openChat(chat);
  void phone("seen", { chat: null });
  if (page !== "home") return library(page);
  $("bar").style.removeProperty("display");
  const bell = round("bell", "Notifications and settings", () => { page = "settings"; void home(); });
  if (!me.notes) bell.append(el("i"));
  screen("home", [el("img", { src: "logo.svg", alt: "" }), el("p", { className: "who" }, el("span", { textContent: me.pc, id: "line", dir: "auto" }), el("span", { textContent: "Welcome back" })), bell, round("list", "Conversations and files", () => { page = "chats"; void home(); })]);
  const idea = (label, text, act) => el("button", { className: "idea", onclick: act || (() => { $("text").value = text; $("text").focus(); grow(); buttons(); }) }, icon("spark"), el("span", { textContent: label }));
  show(el("div", { className: "hero" }, el("h1", { textContent: "What are we making today?" }),
    el("div", { className: "ideas" }, idea("Write a report in Word", "Write a Word report about "), idea("Scan a paper with the camera", "", () => void tried(phone)("photo")), idea("Make a presentation", "Make a PowerPoint about "), idea("News of today", "Make the newspaper PDF of today"), idea("Search the web", "Search the web and put in Excel "))));
  $("name").textContent = "…";
  if (!models) models = await ask("GET", "/models").catch(() => null);
  if (page === "home" && chat === null) $("name").textContent = models?.list.find((m) => m.name === (model || models.now))?.label || model || models?.now || "Model";
}
window.back = () => {
  if (!$("sheet").hidden) return ($("sheet").hidden = true), true;
  if (document.body.className === "listen") return void phone("quiet"), void home(), true;
  if (chat !== null) return (chat = null), void home(), true;
  if (page !== "home" && me.joined) return (page = "home"), void home(), true;
  return false;
};
$("pick").onclick = tried(async () => {
  models = await ask("GET", "/models");
  sheet((close) => [el("p", { textContent: "The model that answers" }), ...models.list.map((m) => { const b = el("button", { className: "item", onclick: () => { model = m.name; $("name").textContent = m.label; close(); } }, el("b", { textContent: m.label, dir: "auto" }), el("small", { textContent: m.online ? "Online" : "On your computer" })); if (m.name === (model || models.now)) b.classList.add("on"); return b; })]);
});

// ---- the voice: written down by your computer, never sent anywhere else
const listen = tried(async () => {
  if (sending || (chat !== null && working)) return;
  await phone("listen");
  turn++;
  loud = 0;
  let held = false, tick = 0;
  screen("listen", [closeChat()]);
  const time = el("p", { className: "time", textContent: "0:00" }), say = el("p", { className: "hint", textContent: "IDARA is listening…" });
  const hold = round("pause", "Pause", () => void phone("hold", { on: !held }), "side");
  heldNow = (on) => { held = on; loud = 0; hold.replaceChildren(icon(on ? "play" : "pause")); hold.setAttribute("aria-label", on ? "Go on" : "Pause"); say.textContent = on ? "Paused" : "IDARA is listening…"; };
  const done = tried(async () => {
    if (sending) return;
    sending = true;
    clearInterval(clock);
    loud = 0;
    say.textContent = "Sending…";
    try {
      const saved = await phone("voice");
      const r = await ask("POST", "/chat", { text: "", sent: [saved], ...(model ? { model } : {}), ...(chat !== null ? { id: chat } : {}) });
      void openChat(r.id);
    } catch (e) { void home(); throw e; } finally { sending = false; buttons(); }
  });
  const mic = round("mic", "Done, send it", done, "mic big"), clock = setInterval(() => { if (document.body.className !== "listen") return clearInterval(clock); if (!held) time.textContent = `${Math.floor(++tick / 60)}:${String(tick % 60).padStart(2, "0")}`; }, 1000);
  show(el("div", { className: "talk" }, ball(300), say, time, el("p", { className: "hint", textContent: "Speak in Darija, Arabic or French" }), el("div", { className: "keys" }, hold, el("span", { className: "ring" }, mic), round("send", "Send", done, "side"))));
});
let heldNow = () => {};

// ---- joining
function welcome(error) {
  chat = null;
  page = "home";
  screen("join");
  const go = async (code) => {
    show(el("div", { className: "center" }, ball(220), el("p", { textContent: "Looking for your computer…" })));
    try {
      await phone("join", { code });
      me = await phone("state");
      toast(`Connected with ${me.pc}`);
      if (!me.notes) await phone("notes");
      void home();
    } catch (e) { welcome(e.message); }
  };
  show(el("div", { className: "center" }, ball(220), el("h1", { textContent: "Connect to your computer" }),
    el("p", { className: "soft", textContent: "On the computer: open IDARA, Settings, Phone, then “Connect a phone”. Both must be on the same Wi-Fi." }),
    error && el("p", { className: "bad", textContent: error, dir: "auto" }),
    el("button", { className: "main", textContent: "Scan the code", onclick: async () => { try { const c = await phone("scan"); if (c) void go(c); } catch (e) { if (e.message) toast(e.message, 6000); } } }),
    el("button", { textContent: "Paste the code", onclick: () => sheet((close) => { const i = el("input", { className: "line", placeholder: "idara://join?…", autocomplete: "off", ariaLabel: "Code" }); return [el("p", { textContent: "On the computer, “Copy as text”, then send it to yourself. It works once, for two minutes." }), i, el("button", { className: "main", textContent: "Connect", onclick: () => { close(); void go(i.value); } })]; }) })));
}
const number = (x) => show(el("div", { className: "center" }, ball(220), el("p", { textContent: "Do you see the same number on your computer? Then say yes there." }), el("p", { className: "number", textContent: x })));

function sheet(make) {
  const close = () => ($("sheet").hidden = true);
  $("sheet").replaceChildren(el("div", {}, ...make(close), el("button", { textContent: "Close", onclick: close })));
  $("sheet").hidden = false;
}
$("sheet").onclick = (e) => { if (e.target === $("sheet")) $("sheet").hidden = true; };

// ---- the lists
async function list(path, draw) {
  const mine = turn;
  show(el("p", { className: "soft", textContent: "…" }));
  try {
    const r = await ask("GET", path);
    if (mine === turn) show(...draw(r));
  } catch (e) {
    if (mine === turn) show(el("div", { className: "card" }, el("p", { textContent: e.message }), el("button", { textContent: "Try again", onclick: () => void home() })));
  }
}
/** Conversations, files, settings: behind the button with the lines. */
function library(what) {
  const tab = (id, label) => { const b = el("button", { textContent: label, onclick: () => { page = id; void home(); } }); if (id === what) b.setAttribute("aria-current", "page"); return b; };
  screen("page", [round("back", "Back", () => window.back()), el("nav", {}, tab("chats", "Chats"), tab("files", "Files"), tab("settings", "Settings"))]);
  return what === "files" ? filesPage() : what === "settings" ? settingsPage() : chatsPage();
}
function chatsPage() {
  return list("/chats", (r) => r.chats.length ? r.chats.map((c) => el("button", { className: "item", onclick: () => void openChat(c.id) }, el("b", { textContent: c.title, dir: "auto" }), el("small", { textContent: c.working ? "Working…" : when(c.at) }))) : [el("p", { className: "soft", textContent: "No conversation yet." })]);
}
function fileCard(path, note) {
  const card = el("div", { className: "card file" }, el("b", { textContent: nameOf(path), dir: "auto" }), note && el("small", { className: "soft", textContent: note }));
  const get = (how, label) => el("button", { textContent: label, onclick: tried(async (e) => {
    const all = [...card.querySelectorAll("button")];
    all.forEach((b) => (b.disabled = true));
    try { await phone("get", { path, how }); toast("Saved in Downloads/IDARA"); } finally { all.forEach((b) => (b.disabled = false)); progress(-2); }
  }) });
  card.append(el("div", { className: "row" }, get("open", "Open"), get("save", "Save"), get("share", "Share")));
  return card;
}
function filesPage() {
  return list("/files", (r) => r.files.length ? [el("p", { className: "soft", textContent: "Made by IDARA on your computer" }), ...r.files.map((f) => fileCard(f.path, `${size(f.size)} · ${when(f.at)}`))] : [el("p", { className: "soft", textContent: "No finished files yet." })]);
}
function settingsPage() {
  const row = (title, about, button) => el("div", { className: "card" }, el("p", { textContent: title }), el("p", { className: "soft", textContent: about }), button);
  const lock = el("input", { type: "checkbox", checked: me.locked, id: "lock", onchange: async () => { const on = lock.checked; if (await phone("unlock", { why: "Change the lock of IDARA" })) await phone("locked", { on }); else lock.checked = !on; } });
  show(
    row(`Connected with ${me.pc}`, "Straight to your computer, on your Wi-Fi. Nothing passes through the internet.", el("button", { className: "bad", textContent: "Disconnect this phone", onclick: () => sheet((close) => [el("p", { textContent: "This phone will need a new code to connect again. The conversations stay on the computer." }), el("button", { className: "bad", textContent: "Disconnect", onclick: async () => { close(); await phone("leave"); void home(); } })]) })),
    row("Notifications", me.notes ? "On: you are told when a work is done." : "Off: you are not told when a work is done.", el("button", { textContent: me.notes ? "Change" : "Switch on", onclick: () => void phone("notes", { settings: me.notes }) })),
    !me.awake ? row("Told at once, even when the phone sleeps", "Android stops the connection of sleeping apps to save the battery. Let IDARA go on.", el("button", { textContent: "Allow", onclick: () => void phone("awake") })) : "",
    me.secure ? el("label", { className: "card switch" }, el("span", {}, el("span", { textContent: "Lock IDARA" }), el("br"), el("span", { className: "soft", textContent: "Asks for your fingerprint or code to open it" })), lock) : "",
  );
}

// ---- a conversation
let stick = true;
$("main").addEventListener("scroll", () => { const m = $("main"); stick = m.scrollHeight - m.scrollTop - m.clientHeight < 80; }, { passive: true });
async function openChat(id) {
  const mine = ++turn;
  chat = id;
  stick = true;
  void phone("seen", { chat: id });
  drawn = 0;
  const bin = round("bin", "Delete this conversation", () => sheet((close) => [el("p", { textContent: "Delete this conversation? The files it made stay on the computer." }), el("button", { className: "bad", textContent: "Delete", onclick: tried(async () => { close(); await ask("POST", "/delete", { id: chat }); chat = null; void home(); }) })]));
  screen("chat", [el("span", { className: "round none" }), closeChat(), bin]);
  show();
  let rev = -1, slow = 1500;
  while (mine === turn && front) {
    try {
      const c = await ask("GET", `/chat?id=${encodeURIComponent(id)}&rev=${rev}`);
      if (mine !== turn) return;
      slow = 1500;
      if (c.rev !== rev) draw(c);
      rev = c.rev;
    } catch (e) {
      if (mine !== turn) return;
      if (/gone/.test(e.message)) { chat = null; toast(e.message); return home(); }
      if (rev < 0) show(el("p", { className: "bad", textContent: e.message }));
      await new Promise((r) => setTimeout(r, (slow = Math.min(slow * 2, 15000))));
    }
  }
}
let working = false, said = "";
function draw(c) {
  working = c.working;
  buttons();
  const kids = [];
  for (const m of c.messages) {
    if (m.role === "user") kids.push(el("div", { className: "me", dir: "auto" }, m.text || (c.working ? "🎙 …" : ""), ...(m.sent || []).map((f) => el("small", { textContent: `📎 ${f}` }))));
    else {
      const it = written(m.text || "");
      for (const f of m.files) it.append(fileCard(f));
      if (m.state === "working") it.append(el("p", { className: "doing", dir: "auto", textContent: m.doing === "wait" ? "Waits: your computer finishes another work" : m.doing || (m.text ? "IDARA is writing…" : "IDARA is working…") }));
      if (m.state === "stopped") it.append(el("p", { className: "soft", textContent: "Stopped" }));
      if (m.state === "error") it.classList.add("bad");
      kids.push(el("div", { className: "answer" }, el("img", { src: "logo.svg", alt: "" }), it));
    }
  }
  if (c.ask) kids.push(question(c));
  // A question that is being answered keeps what is written in it.
  const open = document.activeElement?.closest?.(".question");
  if (open && c.ask && said === c.ask.id) return;
  said = c.ask?.id ?? "";
  // Only what is new comes in softly.
  kids.slice(drawn).forEach((k) => k.classList.add("new"));
  drawn = kids.length;
  const m = $("main"), top = m.scrollTop;
  show(...kids);
  m.scrollTop = stick ? m.scrollHeight : top;
}
function question(c) {
  const a = c.ask, box = el("div", { className: "card question" }, el("p", { textContent: a.title, dir: "auto" }), a.detail && el("pre", { textContent: a.detail, dir: "auto" }));
  const say = (ok, text) => tried(async () => {
    // Something is removed or changed on the computer: the owner of the phone says it, not who holds it.
    if (ok && a.danger && !(await phone("unlock", { why: a.title.slice(0, 120) }))) return;
    box.querySelectorAll("button").forEach((b) => (b.disabled = true));
    await ask("POST", "/answer", { chat: c.id, id: a.id, ok, ...(text === undefined ? {} : { text }) });
  });
  if (a.choices.length) box.append(...a.choices.map((x) => el("button", { className: "item", textContent: x, dir: "auto", onclick: say(true, x) })));
  if (a.words) {
    const t = el("input", { className: "line", dir: "auto", ariaLabel: "Your answer" });
    box.append(t, el("div", { className: "row" }, el("button", { className: "main", textContent: "Answer", onclick: () => t.value.trim() && say(true, t.value.trim())() }), el("button", { textContent: "Skip", onclick: say(false) })));
  } else if (!a.choices.length) box.append(el("div", { className: "row" }, el("button", { className: "main", textContent: a.danger ? "Yes, do it" : "Yes", onclick: say(true) }), el("button", { textContent: "No", onclick: say(false) })));
  return box;
}

// ---- writing and sending
function buttons() {
  const stop = chat !== null && working, write = $("text").value.trim() || files, what = stop ? "stop" : write ? "send" : "mic";
  if ($("go").dataset.is !== what) { $("go").dataset.is = what; $("go").replaceChildren(icon(what)); $("go").setAttribute("aria-label", { stop: "Stop", send: "Send", mic: "Speak" }[what]); }
  $("go").disabled = sending;
  $("tray").hidden = !files;
}
function setFiles(f) {
  files = f;
  $("tray").replaceChildren(...(f ? [...f.names.map((x) => el("span", { textContent: `📎 ${x}`, dir: "auto" })), el("button", { textContent: "✕", ariaLabel: "Take the files away", onclick: () => setFiles(null) })] : []));
  buttons();
}
const grow = () => { const t = $("text"); t.style.height = "auto"; t.style.height = `${Math.min(t.scrollHeight, 140)}px`; };
$("text").oninput = () => { grow(); buttons(); };
$("go").onclick = tried(async () => {
  if (chat !== null && working) return void (await ask("POST", "/stop", { id: chat }));
  const text = $("text").value.trim();
  if (sending) return;
  if (!text && !files) return void listen();
  sending = true;
  buttons();
  try {
    const sent = files ? await phone("send", { which: files.names.map((_, i) => i), chat: true }) : [];
    const r = await ask("POST", "/chat", { text, sent, ...(model ? { model } : {}), ...(chat !== null ? { id: chat } : {}) });
    $("text").value = "";
    grow();
    setFiles(null);
    if (chat !== r.id) void openChat(r.id);
    stick = true;
  } finally { sending = false; progress(-2); buttons(); }
});
$("add").onclick = () => sheet((close) => [el("button", { textContent: "Take a photo", onclick: () => { close(); void tried(phone)("photo"); } }), el("button", { textContent: "Choose files", onclick: () => { close(); void tried(phone)("pick"); } })]);
/** How much of a file has passed. */
const progress = (v) => { $("passed").hidden = v === -2; $("passed").style.setProperty("--at", v < 0 ? "100%" : `${v}%`); };

/** Shared from another app: the user says what to do with it. */
function shared(f) {
  if (!me.joined) return toast("Connect to your computer first.");
  if (!f.names.length) { chat = null; page = "home"; void home(); $("text").value = f.text; grow(); return buttons(); }
  sheet((close) => [
    el("p", { textContent: f.names.join(", "), dir: "auto" }),
    el("button", { className: "main", textContent: "Send to my computer", onclick: tried(async () => { close(); toast("Sending…", 60000); try { await phone("send", { which: f.names.map((_, i) => i), chat: false }); } finally { progress(-2); } toast("Sent. It is in IDARA on your computer."); }) }),
    el("button", { textContent: "Ask IDARA about it", onclick: () => { close(); chat = null; page = "home"; void home(); setFiles(f); $("text").value = f.text; $("text").focus(); } }),
  ]);
}
window.news = (what, v) => {
  if (what === "number") number(v);
  else if (what === "say") toast(v, 6000);
  else if (what === "progress") progress(v);
  else if (what === "level") loud = v;
  else if (what === "held") heldNow(v);
  else if (what === "files") v.shared ? (me.joined === undefined ? setTimeout(() => shared(v), 600) : shared(v)) : setFiles(v);
  else if (what === "chat") { $("sheet").hidden = true; page = "home"; void openChat(v); }
  else if (what === "gone") { toast("This phone was removed on the computer.", 6000); chat = null; void home(); }
  else if (what === "front") {
    const was = front;
    front = v;
    // Back from another app: what is on the screen is asked again.
    if (v && !was && me.joined && !sending && $("sheet").hidden && document.body.className !== "listen") void home();
  }
};
$("add").append(icon("clip"));
$("pick").append(icon("down"));
buttons();
void home();
