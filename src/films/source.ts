// What a rendered video was made from, so that a video older than its film is
// never linked or published by accident. Node only.
//
// tools/films.ts writes a record beside each video it renders
// (.cache/films/ch03.src.json beside ch03.mp4; ch03.en.src.json for another
// edition) with three hashes, taken when the render starts:
//
//   film    the film module and every file of the book it imports, followed
//           through relative imports (for ch03: ch03.ts, src/sim/paxos.ts and
//           paxos-scenarios.ts, src/figures/lib/paxos-view.ts and roles.ts),
//           without the shared film code
//   meta    what the chapter tells the film: its title, question, section
//           numbers and titles, the next chapter (FilmMeta). The chapter's
//           body is not in it: a film that should follow a changed paragraph
//           is found by reading, not by the record.
//   shared  the shared film code and the film styles: how every film looks
//
// A video whose film or meta hash differs from the current sources shows text
// that is no longer the book's: the build does not link it, a strict build
// fails on it, and `make preview` and `make deploy` do not upload it. A
// difference in the shared hash only means the video's look may be older.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import type { FilmMeta } from "./assemble.ts";
import type { Lang } from "./kit.ts";
import { videoFile } from "./registry.ts";

export const SHARED = ["src/films/kit.ts", "src/films/assemble.ts", "src/films/player.ts", "src/films/registry.ts", "src/films/words.ts", "src/films/source.ts", "src/styles/films.css"];

export interface FilmRecord { film: string; meta: string; shared: string }

const sha = (s: string | Buffer) => createHash("sha256").update(s).digest("hex");
const IMPORT = /(?:import|export)\s[^;]*?from\s*["'](\.{1,2}\/[^"']+)["']|import\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g;

// The book's files a film module reads: itself and its relative imports, transitively.
export function filmSources(name: string, root = "."): string[] {
  const shared = new Set(SHARED.map((f) => resolve(root, f)));
  const seen = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file) || shared.has(file) || !existsSync(file)) return;
    seen.add(file);
    for (const m of readFileSync(file, "utf8").matchAll(IMPORT)) visit(resolve(dirname(file), m[1] ?? m[2]));
  };
  visit(resolve(root, "src/films", `${name}.ts`));
  return [...seen].map((f) => relative(resolve(root), f)).sort();
}

const hashFiles = (files: string[], root: string) => sha(files.map((f) => `${f}\n${existsSync(join(root, f)) ? sha(readFileSync(join(root, f))) : "missing"}`).join("\n"));

export const metaHash = (meta: FilmMeta) => sha(JSON.stringify(meta));

// The record a render made now would carry.
export function currentRecord(name: string, meta: FilmMeta, root = "."): FilmRecord {
  return { film: hashFiles(filmSources(name, root), root), meta: metaHash(meta), shared: hashFiles(SHARED, root) };
}

const recordFile = (dir: string, name: string, lang: Lang) => join(dir, videoFile(name, lang).replace(/\.mp4$/, ".src.json"));

export function writeRecord(dir: string, name: string, lang: Lang, rec: FilmRecord) {
  writeFileSync(recordFile(dir, name, lang), JSON.stringify(rec) + "\n");
}

export function readRecord(dir: string, name: string, lang: Lang): FilmRecord | undefined {
  const f = recordFile(dir, name, lang);
  return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as FilmRecord) : undefined;
}

// Whether the rendered video of a film can be shown with the chapter as it is
// now: "current", "look" (only the shared code changed), or why it cannot.
export type Freshness = { ok: true; look: boolean } | { ok: false; why: string };

export function freshness(dir: string, name: string, meta: FilmMeta, root = "."): Freshness {
  const rec = readRecord(dir, name, meta.lang);
  if (!rec) return { ok: false, why: "no record of what it was rendered from" };
  const now = currentRecord(name, meta, root);
  if (rec.film !== now.film) return { ok: false, why: `the film changed since it was rendered (${filmSources(name, root).join(", ")})` };
  if (rec.meta !== now.meta) return { ok: false, why: "the chapter's title, question, sections, or next chapter changed since it was rendered" };
  return { ok: true, look: rec.shared !== now.shared };
}
