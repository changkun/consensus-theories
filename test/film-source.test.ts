// What decides whether a rendered video still matches its film: the files a
// film reads, and the record a render leaves beside the video.

import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { FilmMeta } from "../src/films/assemble.ts";
import { currentRecord, filmSources, freshness, SHARED, writeRecord } from "../src/films/source.ts";

const meta: FilmMeta = { lang: "zh", label: "第 3 章", title: "Paxos", question: "问题", sections: { "sec-a": { num: "3.1", title: "节" } }, book: "书" };

// A small checkout: a film that imports a simulation, which imports another file,
// and the shared film code, which the film also imports. It lives under the
// repository's .cache/ and is removed after each test.
const SCRATCH = join(import.meta.dirname, "..", ".cache");
function checkout() {
  mkdirSync(SCRATCH, { recursive: true });
  const root = mkdtempSync(join(SCRATCH, "film-source-"));
  for (const f of SHARED) { mkdirSync(join(root, f, ".."), { recursive: true }); writeFileSync(join(root, f), `// ${f}\n`); }
  mkdirSync(join(root, "src/sim"), { recursive: true });
  writeFileSync(join(root, "src/films/ch03.ts"), `import { film } from "./kit.ts";\nimport { run } from "../sim/run.ts";\nexport default film({});\n`);
  writeFileSync(join(root, "src/sim/run.ts"), `export { step } from "./step.ts";\nexport const run = 1;\n`);
  writeFileSync(join(root, "src/sim/step.ts"), `export const step = 1;\n`);
  writeFileSync(join(root, "src/sim/other.ts"), `export const other = 1;\n`);
  return root;
}

test("filmSources: the film and what it imports, transitively, without the shared code", (t) => {
  const root = checkout();
  t.after(() => rmSync(root, { recursive: true }));
  assert.deepEqual(filmSources("ch03", root), ["src/films/ch03.ts", "src/sim/run.ts", "src/sim/step.ts"]);
});

test("freshness: a video is current until its film or its chapter changes", (t) => {
  const root = checkout();
  t.after(() => rmSync(root, { recursive: true }));
  const out = join(root, ".cache/films");
  mkdirSync(out, { recursive: true });
  assert.equal(freshness(out, "ch03", meta, root).ok, false, "no record yet");

  writeRecord(out, "ch03", "zh", currentRecord("ch03", meta, root));
  assert.deepEqual(freshness(out, "ch03", meta, root), { ok: true, look: false });

  // A file the film does not read changes nothing.
  writeFileSync(join(root, "src/sim/other.ts"), `export const other = 2;\n`);
  assert.deepEqual(freshness(out, "ch03", meta, root), { ok: true, look: false });

  // The shared code changes only the look.
  writeFileSync(join(root, "src/films/kit.ts"), `// kit, changed\n`);
  assert.deepEqual(freshness(out, "ch03", meta, root), { ok: true, look: true });

  // The chapter's sections change what the film says.
  const renamed = { ...meta, sections: { "sec-a": { num: "3.1", title: "新的节" } } };
  const m = freshness(out, "ch03", renamed, root);
  assert.equal(m.ok, false);

  // So does a file the film imports through another.
  writeFileSync(join(root, "src/sim/step.ts"), `export const step = 2;\n`);
  const f = freshness(out, "ch03", meta, root);
  assert.equal(f.ok, false);
  assert.match(f.ok ? "" : f.why, /src\/sim\/step\.ts/);

  // Another edition has its own record.
  assert.equal(freshness(out, "ch03", { ...meta, lang: "en" }, root).ok, false);
});
