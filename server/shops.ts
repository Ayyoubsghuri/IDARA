/** Products and their prices, taken from the pages of several shops: found with a search, each shop opened, its next pages too. */
import { type Driver, NEXT, engineList, evaluate, goTo, inQuiet, typeInSearchBox, urlProblem } from "./browser.ts";
import { realLink } from "./webRead.ts";
import { upTo } from "./room.ts";

/**
 * The products of a page: blocks that repeat and hold a price. Runs in the page.
 * A price is a small text with a number and a currency; its product is the largest block around it that holds no other product.
 */
const PRODUCTS = `(() => {
  const clean = (s) => String(s || '').replace(/\\s+/g, ' ').trim();
  const CUR = '(?:dhs?|mad|d\\u0631\\u0647\\u0645|\\u062f\\\\.?\\\\s?\\u0645\\\\.?|\\u062f\\u0631\\u0647\\u0645|\\u20ac|eur|\\\\$|usd|\\u00a3|gbp)';
  const NUM = '\\\\d{1,3}(?:[ .,\\u00a0\\u202f]\\\\d{3})*(?:[.,]\\\\d{1,2})?|\\\\d+(?:[.,]\\\\d{1,2})?';
  const PRICE = new RegExp('(?:(' + CUR + ')\\\\s*(' + NUM + ')|(' + NUM + ')\\\\s*(' + CUR + '))(?![\\\\p{L}\\\\d])', 'iu');
  const shown = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; };
  const old = (el) => { for (let e = el, i = 0; e && i < 3; e = e.parentElement, i++) if (/^(DEL|S|STRIKE)$/.test(e.tagName) || /(^|[-_ ])(old|was|before|regular|barre|crossed|strike|ancien)/i.test(typeof e.className === 'string' ? e.className : '')) return !e.querySelector('ins'); return getComputedStyle(el).textDecorationLine.includes('line-through'); };
  const value = (t) => { const m = PRICE.exec(t); if (!m) return null; let n = (m[2] || m[3]).replace(/[\\s\\u00a0\\u202f]/g, ''); const cut = /[.,](\\d{1,2})$/.exec(n);
    n = (cut ? n.slice(0, cut.index) : n).replace(/[.,]/g, '') + (cut ? '.' + cut[1] : ''); let c = (m[1] || m[4]).toUpperCase(); c = /^(DHS?|MAD)$|[\\u0600-\\u06ff]/.test(c) ? 'MAD' : c === '\\u20ac' ? 'EUR' : c === '$' ? 'USD' : c === '\\u00a3' ? 'GBP' : c; return { n: Number(n), c }; };
  const leaves = [...document.querySelectorAll('body *')].filter((e) => !/^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(e.tagName) && e.textContent.length < 60 && PRICE.test(clean(e.textContent)) && ![...e.children].some((c) => PRICE.test(clean(c.textContent))) && shown(e) && !e.closest('header,footer,nav,[class*=cart],[class*=panier],[class*=filter]'));
  const sign = (el) => el.tagName + '.' + [...el.classList].filter((c) => !/\\d|first|last|odd|even|active/i.test(c)).slice(0, 2).join('.');
  const groups = new Map(), taken = new Set();
  for (const leaf of leaves) {
    let card = null;
    for (let e = leaf; e.parentElement && e !== document.body; e = e.parentElement) {
      const same = [...e.parentElement.children].filter((x) => x.tagName === e.tagName && leaves.some((l) => x.contains(l)));
      if (same.length > 2 && clean(e.innerText).length > 12 && (e.querySelector('a[href]') || e.tagName === 'A')) { card = e; break; }
    }
    if (!card || taken.has(card)) continue;
    taken.add(card);
    const k = sign(card.parentElement) + '>' + card.tagName;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(card);
  }
  const best = [...groups.values()].sort((a, b) => b.length - a.length)[0] || [];
  const rows = [];
  for (const card of best) {
    const prices = leaves.filter((l) => card.contains(l)), now = prices.filter((l) => !old(l)), was = prices.filter(old);
    const p = value(clean((now[0] || prices[0]).textContent)), o = now.length && was.length ? value(clean(was[0].textContent)) : null;
    if (!p || !(p.n > 0)) continue;
    const links = card.tagName === 'A' ? [card] : [...card.querySelectorAll('a[href]')].filter((a) => /^https?:/.test(a.href) && !/#$/.test(a.href));
    const ok = (t) => t.length > 5 && /\\p{L}{2}/u.test(t) && !(PRICE.test(t) && t.length < 30);
    const names = [...[...card.querySelectorAll('h1,h2,h3,h4,h5,[itemprop=name],[class*=name],[class*=title],[class*=titre]')].map((e) => clean(e.innerText)), ...links.map((a) => clean(a.title)), ...links.filter((a) => a !== card).map((a) => clean(a.innerText)).sort((a, b) => b.length - a.length), ...[...card.querySelectorAll('img[alt]')].map((i) => clean(i.alt))].filter(ok);
    const name = names[0] || clean(card.innerText).slice(0, 150);
    const link = (links.find((a) => clean(a.innerText).includes(name.slice(0, 30)) || a.querySelector('h2,h3,h4')) || links[0] || {}).href || location.href;
    rows.push([name.slice(0, 250), p.n, p.c, o && o.n > p.n ? o.n : '', link]);
  }
  return { title: document.title, url: location.href, text: document.body.innerText.length, rows };
})()`;
/** The link of the page that speaks most of what is looked for. Runs in the page. */
const BEST = (words: string[]) => `(() => { const W = ${JSON.stringify(words)}, flat = (s) => s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
  let best = '', top = 0; for (const a of document.querySelectorAll('a[href]')) { if (!/^https?:/.test(a.href) || new URL(a.href).host !== location.host || a.href.split('#')[0] === location.href.split('#')[0]) continue;
    const t = flat(a.textContent.slice(0, 200) + ' ' + decodeURI(a.pathname).replace(/[-_/]+/g, ' ')), n = W.filter((w) => t.includes(w)).length / W.length - a.textContent.trim().length / 2000; if (n > top) (top = n), (best = a.href); }
  return top >= 0.5 ? best : ''; })()`;

type Row = [string, number, string, number | "", string];
interface Page { title: string; url: string; text: number; rows: Row[] }
/** Words that say what to do with the products, not which ones. */
const AROUND = /^(search|find|for|the|and|of|in|on|to|prices?|prix|scrape|excel|top|best|websites?|sites?|des|les|du|de|la|le|en|au|pour|maroc|morocco|المغرب|أسعار|اسعار|ثمن|سعر)$/i;
const CLOSED = /just a moment|attention required|access denied|are you (a )?(human|robot)|captcha|v[ée]rification de s[ée]curit[ée]/i;

export interface Shops { rows: Array<Array<string | number>>; columns: string[]; report: string[]; left: string[]; urls: string[] }
/** The products of the shops found for these words, or of these addresses. */
export async function shopPrices(d: Driver, query: string, urls: string[], pages: number, say?: (s: string) => void, signal?: AbortSignal): Promise<Shops> {
  const out: Shops = { rows: [], columns: ["product", "price", "currency", "old_price", "site", "link"], report: [], left: [], urls: [] };
  const words = [...new Set(query.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1 && !AROUND.test(w)))];
  let targets = urls;
  if (!targets.length) {
    say?.(`searching the web: ${query}`);
    const list = (await engineList(d, query)).found.map((f) => realLink(f.url)).filter((u) => !urlProblem(u) && !/(youtube|facebook|instagram|tiktok|wikipedia|pinterest|reddit)\./.test(u));
    // One address for each shop: the first results are often several pages of the same one.
    const hosts = new Set<string>();
    targets = list.filter((u) => { const h = new URL(u).host.replace(/^www\./, ""); return !hosts.has(h) && hosts.add(h); }).slice(0, upTo(8, 12));
  }
  out.urls = targets;
  const until = Date.now() + upTo(240, 400) * 1000, seen = new Set<string>();
  const look = () => evaluate<Page>(d, PRODUCTS).catch(() => ({ title: "", url: "", text: 0, rows: [] }) as Page);
  for (const [i, u] of targets.entries()) {
    if (signal?.aborted) throw new Error("stopped by the user");
    const site = new URL(/^https?:/i.test(u) ? u : `https://${u}`).host.replace(/^www\./, "");
    if (Date.now() > until) { out.left.push(`${site}: no time left`); continue; }
    const told = (n: number) => say?.(`${site} (${i + 1}/${targets.length}), page ${n}: ${out.rows.length} products so far`);
    try {
      told(1);
      await goTo(d, u);
      let p = await look();
      // Shown only when the page is scrolled.
      if (p.rows.length < 3) { await evaluate(d, "scrollTo(0, document.documentElement.scrollHeight / 2)"); await inQuiet(d); p = await look(); }
      if (p.rows.length < 3 && CLOSED.test(p.title)) { out.left.push(`${site}: it refuses to be read by a program`); continue; }
      // An article or the first page of the shop: the link that speaks of it, then its search box.
      if (p.rows.length < 3 && words.length) {
        const link = await evaluate<string>(d, BEST(words)).catch(() => "");
        if (link) { await goTo(d, link); p = await look(); }
        if (p.rows.length < 3 && (await typeInSearchBox(d, words.slice(0, 4).join(" ")))) { await inQuiet(d); p = await look(); }
      }
      let n = 0, read = 1, opened = 1;
      for (;;) {
        let fresh = 0;
        for (const r of p.rows) {
          const k = `${r[0]}|${r[1]}|${r[4]}`;
          if (seen.has(k)) continue;
          seen.add(k), fresh++, n++;
          out.rows.push([r[0], r[1], r[2], r[3], site, r[4]]);
        }
        if (!fresh || read >= pages || signal?.aborted || Date.now() > until) break;
        const how = await evaluate<string>(d, NEXT);
        if (!how) break;
        if (how === "next") opened++;
        told(++read);
        await new Promise((ok) => setTimeout(ok, 700)); // not faster than a person
        await inQuiet(d);
        p = await look();
      }
      if (n) out.report.push(`${site}: ${n} products, ${opened} page(s) opened`);
      else out.left.push(`${site}: no list of products with prices`);
    } catch (err: any) {
      if (signal?.aborted) throw err;
      out.left.push(`${site}: ${String(err?.message ?? err).replace(/^ERROR: /, "").slice(0, 120)}`);
    }
  }
  return out;
}
