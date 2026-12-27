/** Ends the splash screen written in index.html: the assistant goes away in a blur, and the app is behind it. */
const MIN_MS = 1500;

export function endSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  const go = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return splash.remove();
    splash.classList.add("splash-gone");
    window.setTimeout(() => splash.remove(), 950);
  };
  window.setTimeout(go, Math.max(0, MIN_MS - performance.now()));
}
