// Part IV draws its marks the way Parts II and III do (src/figures/lib/marks.ts).
// Option colours belong to options and to the two values of a choice; what is
// not an option (a cost curve, a rule, a network, winners and losers as groups,
// the problems and decision makers of the garbage can, the friction model) is
// drawn in the ink tones, told apart by line pattern and marker. Seal red is
// only the frame of a decision made or an outcome chosen, on the decided tint.
// No figure of the part has a fault: a broken invariant, clashing records and a
// concern refused as an objection fail a check (a dashed ink frame, a magenta
// cross), and every dash is one of the shared patterns. These tests render
// every Part IV figure in its default state, its snapshots and along its
// timeline, at both widths, and check the marks.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { DOT_DASH, FAULT_DASH, MARK_DASH } from "../src/figures/lib/marks.ts";
import { R } from "../src/figures/lib/roles.ts";
import { C } from "bookkit/figures/lib/theme.ts";
import { articleConfig, run, workedExample, type Movement } from "../src/sim/garbage-can.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const defaults = (f: Any) => Object.fromEntries(Object.entries(f.params ?? {}).map(([k, v]) => [k, (v as Any).default]));
const st = (p: Any, w = 660, t = 0) => ({ p, t, w, uid: "t", lang: "zh" as const });

const PART4 = /^(ag|lg|mg|pw|vx|na|rv)-.*\.ts$/;
const names = readdirSync(new URL("../src/figures/", import.meta.url)).filter((f) => PART4.test(f));
const load = async (name: string): Promise<Any> => (await import(`../src/figures/${name}.ts`)).default;

// Every state a test can reach without a pointer: defaults, snapshots, and up
// to 40 positions along the timeline, at 660 and 330 pixels.
let cached: Array<{ name: string; svg: string }> | undefined;
async function renders(): Promise<Array<{ name: string; svg: string }>> {
  if (cached) return cached;
  const out: Array<{ name: string; svg: string }> = [];
  for (const file of names) {
    const f: Any = (await import(`../src/figures/${file}`)).default;
    const ps = [defaults(f), ...Object.values(f.snapshots ?? {}).map((s: Any) => s(defaults(f)))];
    for (const p of ps) {
      const ts = f.timeline ? (() => { const d = f.timeline.duration(p); const n = Math.min(40, Math.ceil(d)); return Array.from({ length: n + 1 }, (_, i) => (d * i) / Math.max(1, n)); })() : [0];
      for (const t of ts) for (const w of [660, 330]) out.push({ name: `${file} t=${t} w=${w}`, svg: f.render(st(p, w, t), "zh") });
    }
  }
  cached = out;
  return out;
}

const tags = (svg: string) => [...svg.matchAll(/<(\w+)([^>]*)>/g)].map((m) => ({ tag: m[1], attrs: m[2] }));
const esc = (s: string) => s.replace(/[()]/g, "\\$&");
// The engine's plot legend draws its "dash" swatch, an 18 px line, with its own pattern.
const legendSwatch = (attrs: string) => {
  const x1 = /x1="([^"]*)"/.exec(attrs), x2 = /x2="([^"]*)"/.exec(attrs);
  return !!x1 && !!x2 && Math.abs(Number(x2[1]) - Number(x1[1]) - 18) < 1e-6;
};
const framed = (svg: string) => (svg.match(/fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/g) ?? []).length;
const magentaCross = (svg: string) => new RegExp(`<path d="M[^"]*"[^>]*stroke:${esc(R.mark)}`).test(svg);
const failFrames = (svg: string) => tags(svg).filter(({ tag, attrs }) => tag === "rect" && attrs.includes(`stroke:${C.ink2}`) && attrs.includes(`stroke-dasharray="${MARK_DASH}"`)).length;
const OPTION_COLORS = [R.a, R.b, R.c, R.d, R.e];
const NEUTRAL = new Set<string>([C.ink, C.ink2, C.ink3, C.paper, C.panel, C.rule, C.grid, R.mark, R.decided, R.decidedFill]);

test("part 4: no figure draws in the fault color or with the fault dash", async () => {
  assert.ok(names.length >= 14, `found ${names.length} Part IV figures`);
  for (const { name, svg } of await renders()) {
    assert.doesNotMatch(svg, /var\(--fig-bad\)/, `${name}: the fault color`);
    for (const { tag, attrs } of tags(svg)) {
      const dash = /stroke-dasharray="([^"]*)"/.exec(attrs);
      if (dash && !(tag === "line" && legendSwatch(attrs))) assert.notEqual(dash[1], FAULT_DASH, `${name}: ${tag}${attrs}`);
    }
  }
});

test("part 4: every dash is one of the shared patterns", async () => {
  for (const { name, svg } of await renders()) {
    for (const { tag, attrs } of tags(svg)) {
      const dash = /stroke-dasharray="([^"]*)"/.exec(attrs);
      if (!dash || dash[1] === "none" || (tag === "line" && legendSwatch(attrs) && dash[1] === "4 3")) continue;
      assert.ok([MARK_DASH, DOT_DASH].includes(dash[1]), `${name}: a hand-written dash ${dash[1]} on ${tag}${attrs}`);
    }
  }
});

test("part 4: seal red is only the frame of a decision or a chosen outcome, on the decided tint, with its content after it", async () => {
  for (const { name, svg } of await renders()) {
    const ts = tags(svg);
    ts.forEach(({ tag, attrs }, i) => {
      if (!/var\(--fig-c8\)/.test(attrs)) return;
      assert.equal(tag, "rect", `${name}: seal red on a ${tag}`);
      assert.match(attrs, /fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/, `${name}: a seal-red frame without the decided tint`);
      const next = ts.slice(i + 1, i + 6).find((t) => t.tag === "text" || t.tag === "circle");
      assert.ok(next && !/fill:var\(--fig-c8\)/.test(next.attrs), `${name}: a seal-red frame with nothing after it`);
    });
  }
});

test("part 4: what is not an option takes no option colour", async () => {
  // Decision styles, problems and decision makers, the friction model, winners
  // and losers, cost curves, two rules, the code and its members.
  const plain = ["ag-trace", "ag-garbage", "ag-friction", "lg-gap", "vx-calculus", "vx-veto", "rv-march", "na-invariant"];
  for (const { name, svg } of await renders()) {
    const file = name.split(" ")[0].replace(/\.ts$/, "");
    if (plain.includes(file)) {
      for (const c of OPTION_COLORS) assert.ok(!svg.includes(c), `${name}: ${c}`);
      // Nor any other tinted token of the theme (the engine's system blue, bands, proxies):
      // only the ink tones, the surfaces, the magenta mark and the decided pair.
      for (const m of svg.matchAll(/var\(--fig-[a-z0-9-]+\)/g)) assert.ok(NEUTRAL.has(m[0]), `${name}: ${m[0]}`);
    }
    // Zollman's networks are not options; his two methods are the two values of a choice.
    if (file === "rv-zollman") for (const c of [R.c, R.d, R.e]) assert.ok(!svg.includes(c), `${name}: ${c}`);
  }
});

test("ag-trace: every decision made is framed in seal red with its style written in it", async () => {
  const f = await load("ag-trace");
  for (const movement of ["both", "makers", "problems", "neither"] as Movement[]) {
    const r = run(workedExample(movement));
    for (const w of [660, 330]) {
      const svg = f.render(st({ movement }, w, 6), "zh");
      const cells = [...svg.matchAll(/<g class="ag-made">([\s\S]*?)<\/g>/g)].map((m) => m[1]);
      assert.equal(cells.length, r.decisions.length, `${movement} at ${w}`);
      const letters = cells.map((c) => /<text[^>]*>([^<]*)<\/text>/.exec(c)![1]);
      // The history is laid out by choice, not by time: compare the letters as a multiset.
      assert.deepEqual([...letters].sort(), r.decisions.map((d) => ({ resolution: "解", oversight: "忽", flight: "逃" })[d.style]).sort(), `${movement} at ${w}`);
      for (const c of cells) assert.equal(framed(c), 1);
    }
  }
  // Before the first period nothing is decided.
  assert.equal([...f.render(st({ movement: "both" }, 660, 0), "zh").matchAll(/class="ag-made"/g)].length, 0);
});

test("ag-garbage: the run's decisions are framed, and its statistics stand beside the mean of the four runs", async () => {
  const f = await load("ag-garbage");
  const p = defaults(f);
  const r = run(articleConfig({ load: p.load, access: p.access, decision: p.decision, energy: p.energy }, "a", "a"));
  for (const w of [660, 330]) {
    const svg = f.render(st(p, w), "zh");
    assert.equal([...svg.matchAll(/<g class="ag-made">/g)].length, r.decisions.length, `at ${w}`);
    // The column of the run shown: its own unsolved problems, not the mean.
    const cell = /<text[^>]*class="ag-run-kw"[^>]*>([^<]*)<\/text>/.exec(svg);
    assert.ok(cell, `at ${w}: the run's own value`);
    assert.equal(Number(cell![1]), r.stats.KW);
  }
});

test("na-invariant: clashing records and a broken invariant fail a check", async () => {
  const f = await load("na-invariant");
  const ids = f.render(st(f.snapshots.ids(defaults(f))), "zh");
  const clash = [...ids.matchAll(/<g class="na-clash na-clash-M">([\s\S]*?)<\/g>/g)].map((m) => m[1]);
  assert.equal(clash.length, 2);
  for (const c of clash) { assert.equal(failFrames(c), 1); assert.ok(magentaCross(c)); }
  const check = /<g class="na-check na-check-M">([\s\S]*?)<\/g>/.exec(ids)![1];
  assert.equal(failFrames(check), 1);
  assert.ok(magentaCross(check));
  const own = f.render(st(f.snapshots["ids-own"](defaults(f))), "zh");
  assert.doesNotMatch(own, /na-clash/);
  assert.ok(!magentaCross(/<g class="na-check na-check-M">([\s\S]*?)<\/g>/.exec(own)![1]));
});

test("pw-governance: a concern that is not an Objection fails a check; an adopted proposal is framed", async () => {
  const f = await load("pw-governance");
  const p = defaults(f);
  const d = f.timeline.duration(p);
  const end = f.render(st(p, 660, d), "zh");
  assert.ok(/class="pw-status-discarded"/.test(end));
  assert.ok(magentaCross(end));
  assert.ok(framed(end) >= 1);
});

test("mg-reconcile: the Condorcet winner is framed in seal red on the decided tint, as in Part II", async () => {
  const f = await load("mg-reconcile");
  for (const { name, svg } of (await renders()).filter((x) => x.name.startsWith("mg-reconcile"))) {
    assert.ok(framed(svg) <= 1, name);
  }
  const svg = f.render(st(defaults(f)), "zh");
  assert.equal(framed(svg), svg.includes("--fig-c8") ? 1 : 0);
});
