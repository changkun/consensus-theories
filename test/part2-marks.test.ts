// Part II draws its marks one way (src/figures/lib/marks.ts): a chosen outcome
// (a winner, an elected member, an agreed split, a delivered block) is framed in
// seal red on the decided tint; a majority cycle is told by magenta arrows, never
// by a frame; a failed check is a magenta cross; no figure of the part has a
// fault, so the fault color and the fault dash do not appear. These tests render
// every Part II figure in its default state, its snapshots and along its
// timeline, at both widths, and check the marks.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { FAULT_DASH } from "../src/figures/lib/marks.ts";
import { R } from "../src/figures/lib/roles.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const defaults = (f: Any) => Object.fromEntries(Object.entries(f.params ?? {}).map(([k, v]) => [k, (v as Any).default]));
const st = (p: Any, w = 660, t = 0) => ({ p, t, w, uid: "t", lang: "zh" as const });

const PART2 = /^(mj|ar|mn|bg|al|of)-.*\.ts$/;
const names = readdirSync(new URL("../src/figures/", import.meta.url)).filter((f) => PART2.test(f));
const load = async (name: string): Promise<Any> => (await import(`../src/figures/${name}.ts`)).default;

// Every state a test can reach without a pointer: defaults, snapshots, and up
// to 40 positions along the timeline, at 660 and 330 pixels.
async function renders(): Promise<Array<{ name: string; svg: string }>> {
  const out: Array<{ name: string; svg: string }> = [];
  for (const file of names) {
    const f: Any = (await import(`../src/figures/${file}`)).default;
    const ps = [defaults(f), ...Object.values(f.snapshots ?? {}).map((s: Any) => s(defaults(f)))];
    for (const p of ps) {
      const ts = f.timeline ? (() => { const d = f.timeline.duration(p); const n = Math.min(40, Math.ceil(d)); return Array.from({ length: n + 1 }, (_, i) => (d * i) / Math.max(1, n)); })() : [0];
      for (const t of ts) for (const w of [660, 330]) out.push({ name: `${file} t=${t} w=${w}`, svg: f.render(st(p, w, t), "zh") });
    }
  }
  return out;
}

const tags = (svg: string) => [...svg.matchAll(/<(\w+)([^>]*)>/g)].map((m) => ({ tag: m[1], attrs: m[2] }));
// The engine's plot legend draws its "dash" swatch, an 18 px line, with its own pattern.
const legendSwatch = (attrs: string) => {
  const x1 = /x1="([^"]*)"/.exec(attrs), x2 = /x2="([^"]*)"/.exec(attrs);
  return !!x1 && !!x2 && Math.abs(Number(x2[1]) - Number(x1[1]) - 18) < 1e-6;
};

test("part 2: no figure draws in the fault color or with the fault dash", async () => {
  assert.ok(names.length >= 14, `found ${names.length} Part II figures`);
  for (const { name, svg } of await renders()) {
    assert.doesNotMatch(svg, /var\(--fig-bad\)/, `${name}: the fault color`);
    for (const { tag, attrs } of tags(svg)) {
      const dash = /stroke-dasharray="([^"]*)"/.exec(attrs);
      if (dash && !(tag === "line" && legendSwatch(attrs))) assert.notEqual(dash[1], FAULT_DASH, `${name}: ${tag}${attrs}`);
    }
  }
});

test("part 2: seal red is only the frame of a chosen outcome, on the decided tint, with its content after it", async () => {
  for (const { name, svg } of await renders()) {
    const ts = tags(svg);
    ts.forEach(({ tag, attrs }, i) => {
      if (!/var\(--fig-c8\)/.test(attrs)) return;
      assert.equal(tag, "rect", `${name}: seal red on a ${tag}`);
      assert.match(attrs, /fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/, `${name}: a seal-red frame without the decided tint`);
      // What it frames follows within a few tags (a chip is a group, a rect and its text).
      const next = ts.slice(i + 1, i + 5).find((t) => t.tag === "text" || t.tag === "circle");
      assert.ok(next && !/fill:var\(--fig-c8\)/.test(next.attrs), `${name}: a seal-red frame with nothing after it`);
    });
  }
});

test("part 2: each figure that names a chosen outcome frames it in seal red", async () => {
  const framed = (svg: string) => (svg.match(/fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/g) ?? []).length;
  const cases: Array<[string, Any, number]> = [
    ["mj-lab", {}, 0],
    ["mj-peaks", {}, 0],
    ["mn-finder", {}, 0],
    ["bg-nash", {}, 0],
    ["bg-alternating", {}, 0],
    ["al-committee", {}, 0],
    ["of-cycle", {}, 0],
    ["of-blocks", {}, 0],
  ];
  for (const [name, over, t] of cases) {
    const f = await load(name);
    for (const w of [660, 330]) assert.ok(framed(f.render(st({ ...defaults(f), ...over }, w, t), "zh")) > 0, `${name} at ${w}`);
  }
  // McKelvey: the target is framed once the agenda adopts it, not before.
  const mck = await load("mn-mckelvey");
  const d = defaults(mck), k = mck.timeline.duration(d);
  assert.ok(framed(mck.render(st(d, 660, k), "zh")) > 0);
  assert.equal(framed(mck.render(st(d, 660, k - 1), "zh")), 0);
});

// A magenta line or path that ends in an arrowhead: one arrow of a cycle.
const cycleArrows = (svg: string) => tags(svg).filter(({ tag, attrs }) => (tag === "line" || tag === "path") && attrs.includes(`stroke:${R.mark}`) && /marker-end=/.test(attrs)).length;
// A dashed magenta frame, the way cycles used to be boxed.
const markFrames = (svg: string) => tags(svg).filter(({ tag, attrs }) => tag === "rect" && attrs.includes(`stroke:${R.mark}`) && /stroke-dasharray/.test(attrs) && !/fill:/.test(attrs.replace(/fill:none;/, ""))).length;

test("part 2: a majority cycle is three magenta arrows in every chapter that draws one", async () => {
  // Chapter 8: Moot's three items in the majority graph.
  const lab = await load("mj-lab");
  const moot = lab.render(st({ ...defaults(lab), profile: "2:ABC 2:BCA 1:CAB", view: "graph" }), "zh");
  assert.equal(cycleArrows(moot), 3);
  // Chapter 9: majority at profile III of the proof, and the majority row's witness.
  const proof = await load("ar-proof");
  const pm = proof.snapshots.majority(defaults(proof));
  const iii = proof.timeline.poster(pm);
  const svgIII = proof.render(st(pm, 660, iii), "zh");
  assert.equal(cycleArrows(svgIII), 3);
  assert.equal(markFrames(svgIII), 0);
  const esc = await load("ar-escape");
  const em = esc.render(st(esc.snapshots.majority(defaults(esc))), "zh");
  assert.ok(cycleArrows(em) >= 3);
  // Chapter 13: the cyclic receive orders, and the block of three in the five-transaction example.
  const cyc = await load("of-cycle");
  assert.equal(cycleArrows(cyc.render(st(defaults(cyc)), "zh")), 3);
  const blk = await load("of-blocks");
  const bs = blk.render(st(defaults(blk)), "zh");
  assert.equal(cycleArrows(bs), 3);
  assert.equal(markFrames(bs), 0);
});

test("part 2: a failed check is a magenta cross", async () => {
  const proof = await load("ar-proof");
  const borda = proof.render(st(proof.snapshots.borda(defaults(proof)), 660, 5), "zh");
  assert.match(borda, new RegExp(`<path d="M[^"]*"[^>]*stroke:${R.mark.replace(/[()]/g, "\\$&")}`));
  const esc = await load("ar-escape");
  assert.match(esc.render(st(defaults(esc)), "zh"), new RegExp(`<path d="M[^"]*"[^>]*stroke:${R.mark.replace(/[()]/g, "\\$&")}`));
});

test("al-apportion: the three methods are not options and take no option color", async () => {
  const f = await load("al-apportion");
  const ps = [defaults(f), ...Object.values(f.snapshots ?? {}).map((s: Any) => s(defaults(f)))];
  for (const p of ps) for (const w of [660, 330]) {
    const svg = f.render(st(p, w), "zh");
    for (const c of [R.a, R.b, R.c, R.d, R.e]) assert.ok(!svg.includes(c), `${c} at ${w}`);
  }
});
