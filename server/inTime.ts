/**
 * An answer in time, and the right one: long searches that bring nothing new are noticed, a request with a time limit gets its
 * answer before the limit, and a figure or an answer worked out from a file is looked at once more before the user sees it.
 */
export interface Done { name: string; args: Record<string, any>; ok: boolean; text: string; files: string[] }

// ------------------------------------------------------------------ searching in circles
const LOOKS = /^(web_search|web_read|search_site|browser_open|browser_look|browser_do)$/;
/** The lines of a result that say something. */
const linesOf = (t: string) => t.split("\n").map((l) => l.replace(/^\s*\d+\.\s*/, "").replace(/\s+/g, " ").trim().toLowerCase()).filter((l) => l.length > 40);

/** Follows the searches of one request. `see` gives what the model is to be told after this one, "" when all is well. */
export class Search {
  private known = new Set<string>();
  private looks = 0;
  private idle = 0;
  /** Nothing new for so long that it has to answer. */
  stuck = false;
  see(name: string, ok: boolean, text: string): string {
    if (!LOOKS.test(name)) return "";
    this.looks++;
    const lines = [...new Set(linesOf(text))], fresh = lines.filter((l) => !this.known.has(l));
    for (const l of fresh) this.known.add(l);
    // Working in a page (a form, a click) is no search: it brings nothing new and is no circle.
    if (name !== "browser_do") this.idle = ok && fresh.length > lines.length * 0.25 ? 0 : this.idle + 1;
    if (this.idle >= 8) this.stuck = true;
    if (this.idle >= 3) return `\nNOTE: the last ${this.idle} looks at the web brought nothing new. Do not search the same again: take another way (other words, another language, the source itself, a list or an archive that holds it), or answer with what you have and say what you did not find.`;
    if (this.looks % 8 === 0) return `\nNOTE: ${this.looks} looks at the web so far. Read the request again: what do you know already, and what one thing is missing? If nothing is, answer now. Else look for that one thing only.`;
    return "";
  }
}

// ------------------------------------------------------------------ a time limit
/** Part of the time that is for the work; the rest is for the answer. */
export const WORK_TIME = 0.8;
export const minutesOf = (v: unknown) => { const n = Number(v); return n > 0 && n <= 24 * 60 ? n : 0; };
/** What is waited for, or `late` when the time for work is over first. */
export function orLate<T>(work: Promise<T>, late: AbortSignal | null, instead: () => T): Promise<T> {
  if (!late) return work;
  if (late.aborted) return Promise.resolve(instead());
  return new Promise<T>((ok, no) => {
    const end = () => ok(instead());
    late.addEventListener("abort", end, { once: true });
    work.then(ok, no).finally(() => late.removeEventListener("abort", end));
  });
}
export const LAST_CALL = (thoughts = "") =>
  `(No more tool calls${thoughts ? ": the time is nearly over" : ""}. Answer the request now, from what you found, in exactly the form it asks for. When you are not certain, give the most likely answer and say in a few words that it is not certain, or what you did not find.)${thoughts ? `\n(What you were thinking when the time was over: …${thoughts})` : ""}`;

// ------------------------------------------------------------------ looked at once more
const CODE = /^(run_code|run_python|evaluate_expression)$/, READ = /^(read_(document|excel|file)|search_files|look_at_image|extract_tables|file_outline)$/;
/** A question with one answer, not a text to write, to sum up or to translate. */
const SEEKS = /\b(how (many|much|long|old|far|often)|which|who(se|m)?|what (is|are|was|were|number|percentage|share|day|year|date)|when|where|total|sum|average|count|is there|are there|can (he|she|it|they|you|i|we)|combien|quel(le)?s?|qui|quand|où|somme|moyenne|est-ce)\b|كم|أي|من هو|من هي|ما هو|ما هي|متى|أين|مجموع|معدل|شحال|شكون|فين|واش|هل/i;
const WRITES = /\b(summar\w*|sum up|translate|explain|describe|rewrite|résum\w*|tradui\w*|expliqu\w*)\b|لخص|ترجم|اشرح/i;
/** Is this answer worth a second look? Only a result worked out by code, or a question about a file; never the work on a file. */
export function worthALook(ask: string, log: Done[]): boolean {
  const ok = log.filter((l) => l.ok);
  if (!ok.length || ok.some((l) => l.files.length)) return false;
  if (ok.some((l) => CODE.test(l.name))) return true;
  return ok.some((l) => READ.test(l.name)) && SEEKS.test(ask) && !WRITES.test(ask);
}
export const lookAgain = (ask: string, log: Done[]) => `(Automatic check, not a message of the user, who has not seen your answer yet. Before it goes out, read the request again, word by word:
"""
${ask.slice(0, 3000)}
"""
- Leave your answer aside and work it out from zero in your thoughts, one condition and one fact after the other. Do you come to the same?
- Is every condition of it used, and is it this that is asked for, not something near it?
${log.some((l) => l.ok && CODE.test(l.name)) ? "- Does your code do exactly what the request describes? Follow a small case by hand, or count it a second way. A result at the very edge (the first, the last, 0, all) is often a mistake in the code.\n" : "- Go through what the file says once more: does each fact fit your answer, and is none left out?\n"}- Is it in the form asked for? When the thing itself is asked for, give the thing, not its number in a list.
If something is wrong, put it right (tools too, if you need them). Then write the whole answer for the user as if for the first time, without a word about this check.)`;
