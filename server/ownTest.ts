/** While "idara gaia" runs, pages about that test are left out of the web: they hold its questions with the answers, and the score would say nothing. */
let question: string[] = [];
const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const RUN = 12;
export const testAsks = (text: string) => { question = words(text); };
const ABOUT = /gaia[-_ ]?benchmark|gaia[-_ /](validation|level[-_ ]?[123]|test set|dataset|leaderboard|2023)|benchmark for general ai assistants/i;
/** Is this page about the test, or does it have the question in it, word for word? */
export function tells(...parts: Array<string | undefined>): boolean {
  if (!process.env.IDARA_GAIA) return false;
  const all = parts.filter(Boolean).join("\n");
  if (ABOUT.test(all)) return true;
  if (question.length < RUN) return false;
  const text = ` ${words(all).join(" ")} `;
  for (let i = 0; i + RUN <= question.length; i++) if (text.includes(` ${question.slice(i, i + RUN).join(" ")} `)) return true;
  return false;
}
export const LEFT_OUT = "this page is about the test that is running now: it is left out. Find the answer yourself, in another source";
