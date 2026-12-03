// The film registry. Every src/films/chNN.ts is the film of chapter NN; there
// is no list to keep. The build imports each one in Node to check it against
// the chapter (sections, reading time, length) and to write its poster and
// transcript into the page; the client gets a map of lazy imports, so a film
// is downloaded only when someone presses play.

import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { COLUMN, ORIGINAL, RULES, closeSeconds, pick, readUnits, wrap, type FilmDef, type Lang } from "./kit.ts";
import type { FilmMeta } from "./assemble.ts";
import { WORDS } from "./words.ts";

const HERE = dirname(fileURLToPath(import.meta.url));

// The film of chapter "3" is ch03; appendices ("A") have none.
export const filmName = (chapterNum: string) => (/^\d+$/.test(chapterNum) ? `ch${chapterNum.padStart(2, "0")}` : undefined);

// The rendered video of a film in an edition: ch03.mp4 for the original,
// ch03.en.mp4 for another edition. tools/films.ts writes it under .cache/films/;
// `make deploy` publishes it under films/ beside the pages.
export const videoFile = (chapter: string, lang: Lang) => (lang === ORIGINAL ? `${chapter}.mp4` : `${chapter}.${lang}.mp4`);
export const VIDEO_FILE = /^ch\d\d(\.[a-z]{2})?\.mp4$/;

export function filmFiles(dir = HERE): Array<{ name: string; path: string }> {
  return readdirSync(dir).filter((f) => /^ch\d\d\.ts$/.test(f)).sort().map((f) => ({ name: f.replace(/\.ts$/, ""), path: join(dir, f) }));
}

export async function loadFilms(errors: string[] = []): Promise<Map<string, FilmDef>> {
  const out = new Map<string, FilmDef>();
  for (const { name, path } of filmFiles()) {
    try {
      const def = (await import(pathToFileURL(path).href)).default as FilmDef | undefined;
      if (!def || !Array.isArray(def.scenes)) throw new Error("no default film() export");
      if (def.chapter !== name) throw new Error(`declares chapter "${def.chapter}"; it must equal the file name`);
      out.set(name, def);
    } catch (e) {
      errors.push(`src/films/${name}.ts: ${(e as Error).message.split("\n")[0]}`);
    }
  }
  return out;
}

export const filmDuration = (def: FilmDef, lang: Lang) =>
  RULES.open + def.scenes.reduce((a, s) => a + s.seconds, 0) + closeSeconds(def.takeaways.map((t) => pick(t, lang)));

// Words a film does not use (CONVENTIONS.md, 影片): the reader is not addressed,
// nothing is exclaimed, and there is no em dash.
const BANNED: Record<Lang, Array<[RegExp, string]>> = {
  zh: [[/你/, "addresses the reader (你)"], [/[！!]/, "an exclamation mark"], [/—/, "an em dash"]],
  en: [[/!/, "an exclamation mark"], [/—/, "an em dash"]],
};

// Everything the build can check without drawing, in the edition of `meta`.
// The drawing itself is checked by tools/films.ts --check.
export function checkFilm(def: FilmDef, meta: FilmMeta): string[] {
  const lang = meta.lang;
  const where = `src/films/${def.chapter}.ts${lang === ORIGINAL ? "" : ` (${lang})`}`;
  const errs: string[] = [];
  const total = filmDuration(def, lang);
  if (total > RULES.maxTotal) errs.push(`${where}: ${total.toFixed(1)} s long; a film is at most ${RULES.maxTotal} s, title and closing cards included`);
  const [lo, hi] = RULES.takeaways;
  if (def.takeaways.length < lo || def.takeaways.length > hi) errs.push(`${where}: ${def.takeaways.length} takeaways; give ${lo} to ${hi}`);
  for (const t of def.takeaways) {
    const s = pick(t, lang);
    const lines = wrap(s, RULES.takeawaySize, RULES.takeawayWidth).length;
    if (lines > RULES.takeawayLines) errs.push(`${where}: takeaway "${s.slice(0, 12)}…" takes ${lines} lines on the closing card; at most ${RULES.takeawayLines}`);
    for (const [re, what] of BANNED[lang]) if (re.test(s)) errs.push(`${where}: takeaway "${s.slice(0, 12)}…" has ${what}`);
  }
  def.scenes.forEach((s, i) => {
    const head = pick(s.head, lang), text = pick(s.text, lang);
    const at = `${where}: scene ${i + 1} ("${head}")`;
    if (s.sec && !meta.sections[s.sec]) errs.push(`${at}: ${s.sec} is not a numbered section of ${meta.label}`);
    const headLines = wrap(head, RULES.headSize, COLUMN.w).length;
    if (wrap(head, RULES.headSize, RULES.headWidth).length > 1) errs.push(`${at}: the heading is longer than ${RULES.headWidth} px at ${RULES.headSize} px (sixteen Han characters)`);
    if (headLines > RULES.headLines) errs.push(`${at}: heading takes ${headLines} lines; at most ${RULES.headLines}`);
    const lines = wrap(text, RULES.textSize, COLUMN.w).length;
    const room = RULES.textLines - (headLines - 1);
    if (lines > room) errs.push(`${at}: text takes ${lines} lines in the column; at most ${room}`);
    const units = readUnits(head) + readUnits(text);
    const need = RULES.minSeconds(units);
    if (s.seconds < need - 1e-9) errs.push(`${at}: ${s.seconds} s is too short to read; at least ${need.toFixed(1)} s for ${units} units`);
    if (s.seconds > RULES.maxSeconds) errs.push(`${at}: ${s.seconds} s; split a scene longer than ${RULES.maxSeconds} s`);
    for (const [re, what] of BANNED[lang]) if (re.test(head + text)) errs.push(`${at}: ${what}`);
  });
  return errs;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

// The film's place on the chapter page: a poster that becomes the player, the
// link to the video file when one has been rendered, and the transcript,
// which is the film's text in order and reads without script.
export function filmBlock(def: FilmDef, meta: FilmMeta, video?: string): string {
  const lang = meta.lang, w = WORDS[lang];
  const dur = filmDuration(def, lang);
  const spoken = w.spoken(dur);
  let t = RULES.open;
  const rows = def.scenes.map((s) => {
    const sec = s.sec ? meta.sections[s.sec] : undefined;
    const row = `<li><span class="film-script-t">${clock(t)}</span><span class="film-script-body"><strong>${esc(pick(s.head, lang))}</strong>${sec ? `<span class="film-script-sec">${esc(sec.num)}</span>` : ""}<br>${esc(pick(s.text, lang))}</span></li>`;
    t += s.seconds;
    return row;
  }).join("");
  const take = def.takeaways.map((s) => `<li>${esc(pick(s, lang))}</li>`).join("");
  return `<figure class="film" id="film" data-film="${def.chapter}" data-duration="${dur.toFixed(2)}" data-meta="${esc(JSON.stringify(meta))}">
<div class="film-screen"><button class="film-poster" type="button" aria-label="${esc(w.playFilm(spoken))}"><span class="film-poster-k">${esc(w.kicker(spoken))}</span><span class="film-poster-q">${esc(meta.question)}</span><span class="film-poster-play" aria-hidden="true"><svg viewBox="0 0 20 20" width="18" height="18"><path d="M5 3.5v13l11-6.5z" fill="currentColor"/></svg>${esc(w.play)}</span></button></div>
<figcaption class="film-cap">${esc(w.caption(spoken))}${video ? `<a href="${esc(video)}" download>${esc(w.download)}</a>` : ""}</figcaption>
<details class="film-script"><summary>${esc(w.script)}</summary><ol>${rows}</ol><p class="film-script-take">${esc(w.takeawaysHead)}</p><ol class="film-script-takeaways">${take}</ol></details>
</figure>\n`;
}

export function filmRegistrySource(only?: Set<string>): string {
  const lines = filmFiles().filter(({ name }) => !only || only.has(name)).map(({ name, path }) => `  ${JSON.stringify(name)}: () => import(${JSON.stringify(path)}),`);
  return `export const FILMS = {\n${lines.join("\n")}\n};\n`;
}
