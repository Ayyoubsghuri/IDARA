/* The small window of the quick key. */
(() => {
  const $ = (id) => document.getElementById(id), q = window.quick;
  let text = "", work = null, result = "";
  const TINT = { ember: ["#e2560a", "#b93c06"], horizon: ["#1273ee", "#0a4bb8"], cobalt: ["#2563eb", "#1a45b8"], emerald: ["#047857", "#065f46"], amber: ["#a85a06", "#7c3f04"], slate: ["#5b5d66", "#3a3b41"] };
  const look = () => {
    let s = {};
    try { s = JSON.parse(localStorage.getItem("ordo_settings_v1") || "{}"); } catch { /* the usual one */ }
    const root = document.documentElement, [a, b] = TINT[s.accent] || TINT.ember;
    root.classList.toggle("dark", s.theme === "dark" || (s.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches));
    root.style.setProperty("--a", a);
    root.style.setProperty("--b", b);
  };
  look();
  $("to").value = localStorage.getItem("quick-to") || "Arabic";
  const stop = () => { work?.abort(); work = null; };
  const state = () => {
    $("stop").hidden = !work;
    $("copy").disabled = !result || !!work;
    $("put").hidden = !(q?.canPut && text);
    $("put").disabled = !result || !!work;
  };
  function start(t) {
    stop();
    look();
    text = t;
    result = "";
    $("given").textContent = t.length > 700 ? t.slice(0, 700) + "…" : t;
    $("given").hidden = $("does").hidden = !t;
    $("out").textContent = "";
    $("out").className = "";
    $("out").dataset.empty = t ? "Choose what to do with the text." : "Select a text in any program before the shortcut to translate or correct it.";
    $("ask").value = "";
    $("ask").placeholder = t ? "Or ask something about it, then Enter" : "Ask something, then Enter";
    state();
    $("ask").focus();
  }
  async function run(what, ask) {
    stop();
    const mine = (work = new AbortController());
    result = "";
    $("out").className = "";
    $("out").textContent = "";
    $("out").dataset.empty = "…";
    state();
    try {
      const res = await fetch("/api/quick", { method: "POST", signal: mine.signal, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ what, ask, text, to: $("to").value }) });
      const read = res.body.getReader(), dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await read.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const blocks = buf.split("\n\n");
        buf = blocks.pop();
        for (const b of blocks) {
          const e = JSON.parse(b.slice(6));
          if (e.text) { result += e.text; $("out").textContent = result.trimStart(); }
          if (e.error) throw new Error(e.error);
        }
      }
      result = result.trim();
    } catch (e) {
      if (work !== mine) return;
      if (!mine.signal.aborted) { result = ""; $("out").className = "bad"; $("out").textContent = e.message || "IDARA does not answer."; }
    }
    if (work === mine) work = null;
    state();
  }
  for (const b of document.querySelectorAll("[data-do]")) b.onclick = () => run(b.dataset.do, "");
  $("to").onchange = () => { localStorage.setItem("quick-to", $("to").value); if (text) run("translate", ""); };
  $("ask").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if ($("ask").value.trim()) run("", $("ask").value); } };
  $("stop").onclick = () => { stop(); state(); };
  $("copy").onclick = () => { q.copy(result); $("copy").textContent = "Copied"; setTimeout(() => ($("copy").textContent = "Copy"), 1200); };
  $("put").onclick = async () => { if (!(await q.put(result))) { $("copy").textContent = "Copied: paste it with Ctrl+V"; setTimeout(() => ($("copy").textContent = "Copy"), 4000); } };
  $("open").onclick = () => q.open([$("ask").value.trim(), text].filter(Boolean).join("\n\n"));
  const hide = () => { stop(); state(); q.hide(); };
  $("close").onclick = hide;
  addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
  q?.onText(start);
  start("");
})();
