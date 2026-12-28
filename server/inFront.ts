/**
 * The small window works on the computer, in front of the user: pages, songs and files open in the programs of the user,
 * never in the browser or the side panel of IDARA, which the user does not see from there.
 */
import path from "path";
import { WITH_WINDOW } from "./screen.ts";
import { onPc, pcReady } from "./windows.ts";
import { workPath } from "./config.ts";
import { electron } from "./render.ts";

/** What stays in the small window when no file is spoken of: the hands on the computer, and what answers a question. */
export const ON_PC = new Set([...WITH_WINDOW, "youtube", "browser_open", "open_file", "schedule_task", "send_to_phone"]);
/** These work in IDARA's own browser or side panel: never from the small window. */
export const IN_PANEL = ["browser_do", "browser_look", "browser_save", "web_scrape", "web_download", "automate_browser", "open_in_studio", "board"];

export type Media = { what: "pause" | "play" | "next" | "previous" } | { what: "volume"; value: string };
const NEXT = /^(?:(?:play |go to )?(?:the )?next(?: (?:one|song|video|track))?|skip(?: (?:it|this|this one|the song|song))?|(?:la |le |chanson |vid[ée]o )?suivante?|(?:الأغنية )?(?:التالية|التالي|لي بعدها|اللي بعدها))$/i;
const PREVIOUS = /^(?:(?:play |go to )?(?:the )?previous(?: (?:one|song|video|track))?|(?:la |le |chanson |vid[ée]o )?pr[ée]c[ée]dente?|(?:الأغنية )?(?:السابقة|السابق|لي قبلها|اللي قبلها))$/i;
/** "Pause", "next song", "louder": for what plays on the computer, in any program. direct: what directWeb says of a page with a video. */
export function mediaAsk(ask: string, direct: { name: string; args: Record<string, any> } | null): Media | null {
  const t = ask.trim().replace(/[.!?؟]+$/, "").trim();
  // "Continue" goes on with the work.
  if (/^(?:continue|كمل)$/i.test(t)) return null;
  if (NEXT.test(t)) return { what: "next" };
  if (PREVIOUS.test(t)) return { what: "previous" };
  const s = direct?.name === "browser_do" ? direct.args.steps?.[0] : null;
  if (s?.do === "pause" || s?.do === "play") return { what: s.do };
  return s?.do === "volume" ? { what: "volume", value: String(s.value) } : null;
}
const SAID: Record<string, Record<Media["what"], string>> = {
  en: { pause: "Paused.", play: "Playing again.", next: "Next one.", previous: "Previous one.", volume: "Volume changed." },
  fr: { pause: "En pause.", play: "La lecture reprend.", next: "Suivant.", previous: "Précédent.", volume: "Volume changé." },
  ar: { pause: "تم الإيقاف المؤقت.", play: "استأنفت التشغيل.", next: "التالي.", previous: "السابق.", volume: "تم تغيير الصوت." },
};
/** What was done, or null when nothing plays that Windows knows of: then the model looks at the window. */
export async function doMedia(m: Media, lang: string, signal?: AbortSignal): Promise<string | null> {
  if (!pcReady()) return null;
  const [r] = await onPc({ steps: [{ do: "media", ...m }] }, signal);
  return r?.ok && Number(r.count) > 0 ? (SAID[lang] ?? SAID.en)[m.what] : null;
}
/** Before a song starts, what plays stops: never two at once. */
export async function quiet(signal?: AbortSignal): Promise<void> {
  const { pauseOwn } = await import("./browser.ts");
  await Promise.all([pauseOwn(), pcReady() ? onPc({ steps: [{ do: "media", what: "pause" }] }, signal ? AbortSignal.any([signal, AbortSignal.timeout(8000)]) : AbortSignal.timeout(8000)) : null].map((p) => Promise.resolve(p).catch(() => null)));
}

const SHOWN = /\.(docx?|xlsx?|csv|pptx?|pdf|png|jpe?g|webp|gif|mp4|mp3|wav|txt|md)$/i;
let opener = async (file: string): Promise<string> => { const e = await electron(); return e ? await e.shell.openPath(file) : "no desktop"; };
/** For the tests. */
export const setFileOpener = (f: typeof opener) => (opener = f);
/** A document of the user, in its own program, in front. */
export async function showFile(file: string): Promise<boolean> {
  if (!SHOWN.test(file)) return false;
  return !(await opener(path.resolve(workPath(file))).catch((e) => String(e)));
}
