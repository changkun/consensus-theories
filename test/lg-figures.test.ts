// The two figures of chapter 20 operated through their parameters: the default
// state of each is what the text describes, the snapshots show the variations
// the text names, and each control moves what it should in the drawing (the
// geometry is read from the SVG, not the description drawn beside it).

import { test } from "node:test";
import assert from "node:assert/strict";
import compliance from "../src/figures/lg-compliance.ts";
import gap from "../src/figures/lg-gap.ts";

type Fig = { params: Record<string, { default: unknown }>; snapshots?: Record<string, (p: any) => any>; render: (s: any, l: "zh" | "en") => string; describe: (s: any, l: "zh" | "en") => string; pointer?: (p: any, e: any) => any; update?: (p: any) => any };
const defaults = (f: Fig) => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, v.default]));
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" });

// One attribute of the element with the given class in a rendered SVG.
function attr(svg: string, cls: string, name: string): string {
  const m = svg.match(new RegExp(`<[a-z]+[^>]*class="${cls}"[^>]*>`));
  assert.ok(m, `no element of class ${cls}`);
  const a = m![0].match(new RegExp(`\\s${name}="([^"]*)"`));
  assert.ok(a, `no ${name} on ${cls}`);
  return a![1];
}

test("lg-compliance: the default is the worked example, the snapshots its variations", () => {
  const f = compliance as unknown as Fig;
  const p = defaults(f);
  assert.equal(f.describe(state(p), "zh"), "w = 0.40，r = 0.30，G = 10，L = 4，c = 2，δ = 0.90。接受的期望价值 A = 61.6，推翻的期望价值 D = 28。在这个 w 上，门槛 r* = 0.636；r 不超过 r*，输家接受。");
  assert.match(f.describe(state(f.snapshots!["nothing-left"](p)), "zh"), /A = 9，推翻的期望价值 D = 28。.*r\* = 0\.110；r 超过 r\*，输家推翻。$/);
  assert.match(f.describe(state(f.snapshots!["nothing-left-fair-chance"](p)), "zh"), /A = 36，.*输家接受。$/);
  assert.match(f.describe(state(f.snapshots!["strong-odds"](p)), "zh"), /D = 68。.*输家推翻。$/);
  assert.match(f.describe(state(f.snapshots!.impatient(p)), "zh"), /r\* = 0\.600/);
  assert.match(f.describe(state({ ...p, L: 10 }), "zh"), /大于 1：无论 r 多大，输家都接受。$/);
  assert.match(f.describe(state(p), "en"), /the loser accepts\.$/);
});

test("lg-compliance: each control moves what it should", () => {
  const f = compliance as unknown as Fig;
  const p = defaults(f);
  const base = f.render(state(p), "zh");
  const geo = (svg: string) => ({
    line: attr(svg, "lg-threshold", "d"),
    cx: attr(svg, "lg-point", "cx"), cy: attr(svg, "lg-point", "cy"),
    a: attr(svg, "lg-bar-a", "width"), d: attr(svg, "lg-bar-d", "width"),
  });
  const g0 = geo(base);
  // r moves only the point (and the bar of D), never the threshold.
  const gr = geo(f.render(state({ ...p, r: 0.8 }), "zh"));
  assert.equal(gr.line, g0.line); assert.equal(gr.cx, g0.cx); assert.notEqual(gr.cy, g0.cy); assert.notEqual(gr.d, g0.d);
  // w moves the point across, not the threshold.
  const gw = geo(f.render(state({ ...p, w: 0.7 }), "zh"));
  assert.equal(gw.line, g0.line); assert.notEqual(gw.cx, g0.cx); assert.equal(gw.cy, g0.cy);
  // G, L, c and delta move the threshold and leave the point where it is.
  for (const [k, v] of Object.entries({ G: 15, L: 1, c: 8, delta: 0.5 })) {
    const g = geo(f.render(state({ ...p, [k]: v }), "zh"));
    assert.notEqual(g.line, g0.line, k); assert.equal(g.cx, g0.cx, k); assert.equal(g.cy, g0.cy, k);
  }
  // L cannot exceed G.
  assert.equal(f.update!({ ...p, G: 5, L: 9 }).L, 5);
  // A click on the plane sets w and r.
  const q = f.pointer!(p, { phase: "click", target: "plot", data: { x: 0.234, y: 0.876 } });
  assert.equal(q.w, 0.23);
  assert.equal(q.r, 0.88);
  for (const w of [660, 330]) for (const s of [p, ...Object.values(f.snapshots!).map((g) => g(p)), { ...p, L: 10 }, { ...p, w: 1, L: 0, c: 0 }])
    assert.ok(f.render(state(s, w), "zh").startsWith("<svg"));
});

test("lg-gap: the default is the sample mean, the snapshots one SD either side", () => {
  const f = gap as unknown as Fig;
  const p = defaults(f);
  assert.equal(f.describe(state(p), "zh"), "选举民主指数为 0.82 时，赢家比不投票的人高 0.262 分，输家比不投票的人高 0.052 分，差距 0.210 分（0 到 3 分）。指数约 0.68 时输家与不投票的人持平。");
  assert.match(f.describe(state(f.snapshots!["mean-minus-sd"](p)), "zh"), /为 0\.68 时，赢家比不投票的人高 0\.324 分，输家比不投票的人低 0\.001 分，差距 0\.325 分/);
  assert.match(f.describe(state(f.snapshots!["mean-plus-sd"](p)), "zh"), /为 0\.96 时，赢家比不投票的人高 0\.200 分，输家比不投票的人高 0\.104 分，差距 0\.096 分/);
  assert.match(f.describe(state(p), "en"), /a gap of 0\.210 points/);
  // The index stays inside the drawn range; a click sets it.
  assert.equal(f.update!({ x: 0.2 }).x, 0.54);
  assert.equal(f.pointer!(p, { phase: "click", target: "plot", data: { x: 0.7349, y: 0.1 } }).x, 0.73);
  for (const w of [660, 330]) for (const s of [p, ...Object.values(f.snapshots!).map((g) => g(p)), { x: 1 }, { x: 0.54 }])
    assert.ok(f.render(state(s, w), "zh").startsWith("<svg"));
});
