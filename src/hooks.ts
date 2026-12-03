// Where bookkit's build calls into this book (book.config.ts lists these hooks):
// brief labels for the book and its parts, and the chapter films.

import { createHash } from "node:crypto";
import { existsSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { EditionRender, Hooks } from "bookkit/config.ts";
import type { Page } from "bookkit/pipeline/book.ts";
import type { ChapterEnv } from "bookkit/pipeline/markdown.ts";
import type { FilmMeta } from "./films/assemble.ts";
import type { FilmDef } from "./films/kit.ts";
import { checkFilm, filmBlock, filmName, filmRegistrySource, loadFilms, videoFile } from "./films/registry.ts";
import { freshness } from "./films/source.ts";
import { WORDS } from "./films/words.ts";

// The landing page's and a part page's brief speak for the book or the part, not a chapter.
export function briefLabels(): Hooks {
  return {
    briefBox(box, p, ed) {
      if (p.kind !== "index" && p.kind !== "part") return box;
      const { ui } = ed;
      const who = ed.lang === "zh"
        ? (p.kind === "index" ? ["本书导读", "全书问题"] : ["本部分导读", "本部分问题"])
        : (p.kind === "index" ? ["The book in brief", "The book's question"] : ["The part in brief", "The part's question"]);
      return box
        .replace(`>${ui.brief.head}<`, `>${who[0]}<`)
        .replace(`aria-label="${ui.brief.head}"`, `aria-label="${who[0]}"`)
        .replace(`>${ui.brief.rows.question}<`, `>${who[1]}<`);
    },
  };
}

// The book's name in full, title and subtitle, as an edition punctuates it.
const fullName = (ed: EditionRender) => ed.book.subtitle ? `${ed.book.title}${ed.lang === "zh" ? "：" : ": "}${ed.book.subtitle}` : ed.book.title;

// What a page says about itself in its head tags where the engine's defaults fall short
// for this book. The landing page is titled by the book's title alone, which here is one
// common word, so its title carries the name in full. A page without a synopsis (the
// landing page, a part's opening, the bibliography) is described by the subtitle, which
// here is a phrase that names the book's range, so it carries a sentence about the book.
// A browser tab, a search result and a link preview show both.
export function head(sentences: Record<string, string>): Hooks {
  const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return {
    html(html, p, ed) {
      if (p.kind === "index") {
        const name = attr(fullName(ed));
        html = html.replace(/<title>[^<]*<\/title>/, `<title>${name}</title>`)
          .replace(/(<meta property="og:title" content=")[^"]*(">)/, (_m, open, close) => open + name + close);
      }
      const s = sentences[ed.lang];
      if (!s || p.meta.synopsis) return html;
      return html.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*(">)/g, (_m, open, close) => open + attr(s) + close);
    },
  };
}

// The footer's author line takes the name from book.config.ts, which has one
// name for the book. An edition that writes the name differently is given here.
export function footerAuthor(names: Record<string, string>): Hooks {
  return {
    html(html, _p, ed) {
      const name = names[ed.lang];
      if (!name) return html;
      // The author line and the copyright line of the footer both carry the name.
      return html.replace(/<footer class="site-footer[\s\S]*?<\/footer>/, (footer) => footer.split("欧长坤").join(name));
    },
  };
}

// ---- Chapter films -------------------------------------------------------------
//
// A chapter with a film (src/films/chNN.ts) gets it right under its brief: a
// poster that becomes the player, the transcript, and, once the film has been
// rendered (tools/films.ts), a link to the video. The build looks for rendered
// videos in the directory the FILMS environment variable names (`make deploy`
// sets it to .cache/films); without it, or without a video, the page still
// has the film and plays it.

const plain = (html: string) => html
  .replace(/<annotation[\s\S]*?<\/annotation>/g, "")
  .replace(/<span class="katex-mathml">[\s\S]*?<\/span>(?=<span class="katex-html")/g, "")
  .replace(/<[^>]+>/g, "")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&")
  .replace(/\s+/g, " ").trim();
// A brief's bullet as plain text: no pointer at a section, no emphasis.
const plainMd = (s: string) => s.replace(/\s*[（(]?@sec-[\w-]+[）)]?/g, "").replace(/\*\*|__|`/g, "").trim();

// What a chapter's film is told about its chapter in one edition: its label,
// title and question, its numbered sections by id, and the next chapter.
function filmMeta(p: Page, env: ChapterEnv, ed: EditionRender): FilmMeta {
  const { titles, md, ui, book, lang } = ed;
  // Render a heading again without touching what the page's own rendering collects.
  const scratch = { ...env, errors: [], sectionCites: new Map(), sectionOrder: [] } as ChapterEnv;
  const sections: FilmMeta["sections"] = {};
  for (const t of env.toc) {
    if (t.level === 2 && t.num && t.inline) sections[t.id] = { num: t.num, title: plain(md.renderer.renderInline(t.inline.children, md.options, scratch)) };
  }
  const question = plainMd((p.meta.brief as { question?: string[] } | undefined)?.question?.[0] ?? "");
  const next = book.pages.slice(book.pages.indexOf(p) + 1).find((x) => x.kind === "chapter");
  const sep = WORDS[lang].sep;
  return {
    lang,
    label: ui.chapter(p.num),
    title: plain(titles.get(p.href) ?? ""),
    question,
    sections,
    next: next ? `${ui.chapter(next.num)}${sep}${plain(titles.get(next.href) ?? "")}` : undefined,
    // A film may be watched away from the site, so its card names the book in full.
    book: [fullName(ed), book.author].filter(Boolean).join(" · "),
    site: book.url?.replace(/^https?:\/\//, "").replace(/\/$/, ""),
  };
}

// The rendered video of a film, linked with a query that changes whenever the
// file does: the site sits behind a CDN that keeps media for long. A video
// older than its film or its chapter (src/films/source.ts) is not linked, and
// the page reports it, so a strict build stops before publishing it.
function videoLink(chapter: string, meta: FilmMeta, errors: string[]): string | undefined {
  const dir = process.env.FILMS;
  if (!dir) return undefined;
  const file = videoFile(chapter, meta.lang);
  const path = join(dir, file);
  if (!existsSync(path)) return undefined;
  const fresh = freshness(dir, chapter, meta);
  if (!fresh.ok) {
    errors.push(`src/films/${chapter}.ts: the video ${file} is older than its film: ${fresh.why}; render it again (node tools/films.ts ${chapter}${meta.lang === "zh" ? "" : ` --lang ${meta.lang}`})`);
    return undefined;
  }
  const st = statSync(path);
  const stamp = createHash("sha256").update(`${st.size}:${st.mtimeMs}`).digest("hex").slice(0, 8);
  return `@@ROOT@@films/${file}?v=${stamp}`;
}

// Line breaks that a stylesheet cannot decide (tools/lastline.ts measures the result).
// The stylesheet asks the browser to avoid a short last line; where a browser does not
// do that, or cannot (a narrow table column, a paragraph with mathematics), the page
// itself keeps a block's last characters together:
//   - a heading's anchor stays on the line of the heading's last word;
//   - a short table cell is one line, so a narrow column is never one character wide;
//   - a short cross-reference ("Section 2.4", "第 2.4 节") does not break inside;
//   - a block that ends in a Han character keeps its last two characters on one line,
//     and one that ends in a word of one or two characters keeps it with the word before.
//   - a locator keeps its number ("p. 3", "Theorem 2", "第 3 页", "定理 2");
//   - a closing mark after mathematics stays on the line of the mathematics.
// A Chinese title that wraps breaks after a punctuation mark before it breaks inside a
// phrase: in the contents lists, the page title and the links to the neighbouring pages,
// each phrase between marks is a piece that moves to the next line whole.
export function lines(): Hooks {
  const NBSP = " ";
  const HAN = /[⺀-鿿＀-￯]/;
  const units = (text: string) => { let n = 0; for (const ch of text) n += HAN.test(ch) ? 2 : 1; return n; };
  const plain = (body: string) => body
    .replace(/<span class="katex-mathml">[\s\S]*?<\/span>/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/g, "x")
    .trim();
  const BLOCK = "p|li|figcaption|td|th|dd|dt";
  // Where the unbreakable end of a block's last run of text starts: far enough back to
  // hold two letters, digits or symbols, and never inside a word in Latin letters. -1 when
  // the run is too short, or when its end is one such word, which does not break anyway.
  const COUNTED = /[\p{L}\p{N}\p{S}]/u;
  const LATIN = /[A-Za-z0-9\u00c0-\u024f]/;
  const tail = (text: string) => {
    if (text.includes("&")) return -1;
    let n = 0;
    let i = text.length;
    while (i > 0 && n < 2) { i--; if (COUNTED.test(text[i])) n++; }
    if (n < 2) return -1;
    while (i > 0 && LATIN.test(text[i - 1]) && LATIN.test(text[i])) i--;
    const end = text.slice(i);
    if (end.length > 24 || (!HAN.test(end) && !/\s/.test(end.trim()))) return -1;
    return i;
  };
  const NAMED = /\b(pp?\.|§§?|Ch\.|Sections?|Chapters?|Theorems?|Lemmas?|Definitions?|Tables?|Figures?|Parts?|Propositions?|Algorithms?|Steps?|steps?|Appendix|Examples?|Exercises?|Corollary|Equation) (\d|[IVX]+\b)/g;
  const NAMED_ZH = /(定理|引理|推论|命题|定义|算法|表|图|例|习题|步骤|公式|附录) (\d)/g;
  const ORDINAL_ZH = /第 (\d[\d.\-–—]*) (页|节|章|部分|步|卷|版|轮|行|条|期)/g;
  // The end of each rendered formula: a closing mark that follows it is joined to it.
  const WJ = "\u2060";
  const CLOSING = /[，。；：、！？）】」』”’,.;:!?)\]]/;
  const bindMath = (html: string) => {
    let out = "";
    let from = 0;
    for (;;) {
      const start = html.indexOf('<span class="katex">', from);
      if (start < 0) break;
      const tag = /<span\b|<\/span>/g;
      tag.lastIndex = start;
      let depth = 0;
      let end = -1;
      for (let m = tag.exec(html); m; m = tag.exec(html)) {
        depth += m[0] === "</span>" ? -1 : 1;
        if (depth === 0) { end = m.index + m[0].length; break; }
      }
      if (end < 0) break;
      // A short formula and its mark are one unbreakable piece; a long one, which may
      // break between its own parts, only has the mark joined to it.
      let stop = end;
      while (CLOSING.test(html[stop] ?? "")) stop++;
      if (stop === end) { out += html.slice(from, end); from = end; continue; }
      const formula = html.slice(start, end);
      if (plain(formula).length <= 14) out += `${html.slice(from, start)}<span class="nb">${formula}${html.slice(end, stop)}</span>`;
      else out += html.slice(from, end) + WJ + html.slice(end, stop);
      from = stop;
    }
    return out + html.slice(from);
  };
  const care = (html: string) => html
    .replace(NAMED, `$1${NBSP}$2`)
    .replace(NAMED_ZH, `$1${NBSP}$2`)
    .replace(ORDINAL_ZH, `第${NBSP}$1${NBSP}$2`)
    .replace(/ (<a class="anchor")/g, `${NBSP}$1`)
    .replace(/(<a class="xref"[^>]*>)([^<]*)(<\/a>)/g, (m, open, text, close) =>
      units(text) <= 14 && text.includes(" ") ? open + text.replace(/ /g, NBSP) + close : m)
    .replace(/<(td|th)((?:\s[^>]*)?)>((?:(?!<\/?(?:td|th|p|ul|ol|div|table|br)\b)[\s\S])*?)<\/\1>/g, (m, tag, attrs, body) => {
      const text = plain(body);
      if (!text || units(text) > 16) return m;
      const withClass = /\sclass="/.test(attrs) ? attrs.replace(/\sclass="/, ' class="cell-short ') : `${attrs} class="cell-short"`;
      return `<${tag}${withClass}>${body}</${tag}>`;
    })
    .replace(new RegExp(`([^<>]+)(</(?:${BLOCK})>)`, "g"), (m, text: string, close: string) => {
      const at = tail(text);
      return at < 0 ? m : `${text.slice(0, at)}<span class="nb">${text.slice(at)}</span>${close}`;
    });
  const phrases = (text: string) => {
    const parts = text.match(/[^：，、；]+[：，、；]?/g) ?? [];
    return parts.length < 2 ? text : parts.map((p) => `<span class="ph">${p}</span>`).join("");
  };
  const titles = (html: string) => html
    .replace(/(<span class="(?:nav-title|part-ch-title|pager-label|xref-title)">)([^<]+)(<\/span>)/g, (_m, open, text, close) => open + phrases(text) + close)
    .replace(/(<span class="bt-n">[^<]*<\/span><span>)([^<]+)(<\/span>)/g, (_m, open, text, close) => open + phrases(text) + close)
    .replace(/(<h1[^>]*>(?:<span class="chapter-num">[^<]*<\/span>)?)([^<]+)(<\/h1>)/g, (_m, open, text, close) => open + phrases(text) + close);
  // Scripts, styles, code and drawings are left as they are.
  const SKIP = /(<(script|style|pre|svg|code|textarea|math)\b[\s\S]*?<\/\2>)/g;
  return {
    html(html, _p, ed) {
      if (ed.lang === "zh") html = titles(html);
      return bindMath(html.split(SKIP).map((part, i) => (i % 3 === 0 ? care(part) : i % 3 === 1 ? part : "")).join(""));
    },
  };
}

export function films(): Hooks {
  let all = new Map<string, FilmDef>();
  const metas = new Map<string, FilmMeta>(); // "zh/ch03" → what the frame page needs
  return {
    async setup(ctx) {
      all = await loadFilms(ctx.errors);
    },
    // The chapter's film goes right after its brief.
    page(r, ed) {
      const { page: p, env } = r;
      const name = p.kind === "chapter" ? filmName(p.num) : undefined;
      const film = name ? all.get(name) : undefined;
      if (!film) return;
      const meta = filmMeta(p, env, ed);
      env.errors.push(...checkFilm(film, meta));
      metas.set(`${ed.lang}/${film.chapter}`, meta);
      const block = filmBlock(film, meta, videoLink(film.chapter, meta, env.errors));
      const at = r.body.indexOf('<section class="brief"');
      const end = at >= 0 ? r.body.indexOf("</section>", at) : -1;
      r.body = end >= 0
        ? r.body.slice(0, end + 10) + "\n" + block + r.body.slice(end + 10)
        : r.body.replace(/<\/h1>\n/, (h: string) => h + block);
    },
    // The page tools/films.ts photographs: one film in one edition at a time,
    // chosen by the hash (film-frame.html#zh/ch03), always in the light theme.
    write(ctx) {
      if (!metas.size) return;
      const json = JSON.stringify(Object.fromEntries(metas)).replace(/</g, "\\u003c");
      writeFileSync(`${ctx.out}/assets/film-frame.html`, `<!doctype html><html lang="zh" data-theme="light"><meta charset="utf-8"><title>film</title>
<link rel="stylesheet" href="book.css"><body class="film-frame-page"><div class="film-frame"></div>
<script type="application/json" id="film-meta">${json}</script><script type="module" src="main.js"></script>\n`);
    },
    // The page script imports each film lazily, so one is downloaded only when someone presses play.
    virtual: {
      "film-registry": () => ({ contents: filmRegistrySource(new Set(all.keys())), resolveDir: resolve("src/films") }),
    },
  };
}
