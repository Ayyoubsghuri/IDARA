/** Ends the splash screen written in index.html: a stepped sheet covers it, then uncovers the app. */
const LEAD = [0.3, 0.1, 0.42, 0.56, 0.24, 0.62, 0.8, 0.4, 0.08, 0.28, 0.6, 0.5, 0.7];
const MIN_MS = 1500;

export function endSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  const go = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return splash.remove();
    const sheet = document.createElement("div");
    sheet.className = "splash-sheet";
    for (const d of LEAD) {
      const row = document.createElement("i");
      row.style.animationDelay = `${d * 0.34}s, ${0.62 + d * 0.34}s`;
      sheet.appendChild(row);
    }
    splash.appendChild(sheet);
    window.setTimeout(() => splash.classList.add("splash-gone"), 620);
    window.setTimeout(() => splash.remove(), 1500);
  };
  window.setTimeout(go, Math.max(0, MIN_MS - performance.now()));
}
