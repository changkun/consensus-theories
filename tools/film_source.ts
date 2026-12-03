// Which rendered videos still match their films (src/films/source.ts).
//
//   node tools/film_source.ts <root> --site <built site>          report every video in .cache/films (or $FILMS)
//   node tools/film_source.ts <root> --site <built site> --list   print the videos that may be published
//
// <root> is the checkout the site was built from (`make deploy` passes its
// snapshot of the last commit); the built site's frame page holds what each
// chapter tells its film. A video whose film or chapter changed since it was
// rendered is stale: the report names it and exits 1; --list leaves it out,
// names it on stderr, and exits 0. A video whose only change is the shared film
// code (its look) is current, with a note.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { FilmMeta } from "../src/films/assemble.ts";
import { ORIGINAL, type Lang } from "../src/films/kit.ts";
import { VIDEO_FILE } from "../src/films/registry.ts";
import { freshness } from "../src/films/source.ts";

const OUT = process.env.FILMS || ".cache/films";

function metas(site: string): Record<string, FilmMeta> {
  const f = join(site, "assets/film-frame.html");
  if (!existsSync(f)) return {};
  const m = /<script type="application\/json" id="film-meta">([\s\S]*?)<\/script>/.exec(readFileSync(f, "utf8"));
  return m ? JSON.parse(m[1]!) : {};
}

function main(): number {
  const args = process.argv.slice(2);
  const root = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--site");
  const site = args.includes("--site") ? args[args.indexOf("--site") + 1] : undefined;
  const list = args.includes("--list");
  if (!root || !site) { console.error("usage: node tools/film_source.ts <root> --site <built site> [--list]"); return 2; }
  const known = metas(site);
  const videos = existsSync(OUT) ? readdirSync(OUT).filter((f) => VIDEO_FILE.test(f)).sort() : [];
  const fresh: string[] = [], stale: string[] = [], look: string[] = [];
  for (const file of videos) {
    const [name, second] = file.split(".");
    const lang = (second === "mp4" ? ORIGINAL : second) as Lang;
    const meta = known[`${lang}/${name}`];
    if (!meta) { stale.push(`${file}: the site has no film ${lang}/${name}`); continue; }
    const f = freshness(OUT, name!, meta, root);
    if (!f.ok) stale.push(`${file}: ${f.why}`);
    else { fresh.push(file); if (f.look) look.push(file); }
  }
  const say = list ? console.error : console.log;
  if (look.length) say(`note: the shared film code changed since ${look.join(", ")} were rendered; their text is current, their look may not be`);
  if (stale.length) {
    say(`${stale.length} video(s) older than their film, not to be published:`);
    for (const s of stale) say(`  ${s}`);
    say(`render them again: node tools/films.ts ${[...new Set(stale.map((s) => s.slice(0, 4)))].join(" ")}`);
  }
  if (list) { for (const f of fresh) console.log(f); return 0; }
  console.log(`${fresh.length} of ${videos.length} video(s) match their film`);
  return stale.length ? 1 : 0;
}

process.exit(main());
