// The figures of chapter 23 operated through their parameters: the default state of
// each is the text's example, the snapshots are the variations the text names, and
// each control moves what its label says (geometry is read from the SVG).

import { test } from "node:test";
import assert from "node:assert/strict";
import calc from "../src/figures/vx-calculus.ts";
import veto from "../src/figures/vx-veto.ts";
import fork from "../src/figures/vx-fork.ts";
import { labelWidth } from "bookkit/figures/lib/svg.ts";

type Fig = { params: Record<string, { default: unknown }>; snapshots?: Record<string, (p: any) => any>; render: (s: any, l: "zh" | "en") => string; describe: (s: any, l: "zh" | "en") => string; pointer?: (p: any, e: any) => any; update?: (p: any) => any };
const defaults = (f: Fig) => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, v.default]));
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" });

function attr(svg: string, cls: string, name: string): string {
  const m = svg.match(new RegExp(`<[a-z]+[^>]*class="${cls}"[^>]*>`));
  assert.ok(m, `no element of class ${cls}`);
  const a = m![0].match(new RegExp(`\\s${name}="([^"]*)"`));
  assert.ok(a, `no ${name} on ${cls}`);
  return a![1];
}
const has = (svg: string, cls: string) => new RegExp(`class="${cls}"`).test(svg);

test("vx-calculus: the default is the worked example, the snapshots its variations", () => {
  const f = calc as unknown as Fig;
  const p = defaults(f);
  assert.equal(f.describe(state(p), "zh"), "A = 10.0，γ = 2.0，B = 1.0，h = 0.25。两者之和在 s = 0.75 处最小，T = 2.13；过半数时 T = 3.17，一致同意时 T = 4.00。s = 0.50 时：C = 2.50，D = 0.67，T = 3.17。");
  assert.match(f.describe(state(f.snapshots!.protective(p)), "zh"), /s = 1\.00 处最小，T = 4\.00；.*最小值在一致同意处。/);
  assert.match(f.describe(state(f.snapshots!["costly-decisions"](p)), "zh"), /s = 0\.61 处最小/);
  assert.match(f.describe(state(f.snapshots!["steep-near-unanimity"](p)), "zh"), /s = 0\.66 处最小.*一致同意时 T = 20\.00/);
  assert.match(f.describe(state(f.snapshots!["costly-externalities"](p)), "zh"), /s = 0\.77 处最小/);
  assert.match(f.describe(state(p), "en"), /lowest at s = 0\.75/);
});

test("vx-calculus: each control moves what it should", () => {
  const f = calc as unknown as Fig;
  const p = defaults(f);
  const geo = (svg: string) => ({ c: attr(svg, "vx-c", "d"), d: attr(svg, "vx-d", "d"), t: attr(svg, "vx-t", "d"), best: attr(svg, "vx-best", "cx"), probe: attr(svg, "vx-probe", "cx") });
  const g0 = geo(f.render(state(p), "zh"));
  // A and gamma move the external costs only; B and h the decision costs only.
  for (const [k, v] of Object.entries({ A: 6, gamma: 1.2 })) {
    const g = geo(f.render(state({ ...p, [k]: v }), "zh"));
    assert.notEqual(g.c, g0.c, k); assert.equal(g.d, g0.d, k); assert.notEqual(g.t, g0.t, k);
  }
  for (const [k, v] of Object.entries({ B: 2, h: 0.5 })) {
    const g = geo(f.render(state({ ...p, [k]: v }), "zh"));
    assert.equal(g.c, g0.c, k); assert.notEqual(g.d, g0.d, k); assert.notEqual(g.best, g0.best, k);
  }
  // The probe moves only the probe.
  const gp = geo(f.render(state({ ...p, probe: 0.9 }), "zh"));
  assert.equal(gp.t, g0.t); assert.equal(gp.best, g0.best); assert.notEqual(gp.probe, g0.probe);
  // A click or a drag on the plot sets the probe.
  assert.equal(f.pointer!(p, { phase: "click", target: "plot", data: { x: 0.334, y: 3 } }).probe, 0.33);
  assert.equal(f.pointer!(p, { phase: "move", target: "plot", data: { x: 1.2, y: 3 } }).probe, 1);
  assert.equal(f.pointer!(p, { phase: "up", target: "plot", data: { x: 0.2, y: 3 } }), null);
  for (const w of [660, 330]) assert.match(f.render(state(p, w), "zh"), /^<svg/);
});

test("vx-veto: the default is the example, the snapshots its variations", () => {
  const f = veto as unknown as Fig;
  const p = defaults(f);
  assert.equal(f.describe(state(p), "zh"), "三位成员 1、2、3，现状在 (3.5, 9)。一致同意下的胜集面积约 11.7。多数规则（3 人中至少 2 人）下的胜集面积约 81.6。");
  assert.equal(f.describe(state(f.snapshots!.absorbed(p)), "zh"), "四位成员 1、2、3、4，现状在 (3.5, 9)。一致同意下的胜集面积约 11.7。多数规则（4 人中至少 3 人）下的胜集面积约 59.4。");
  assert.equal(f.describe(state(f.snapshots!["outside-player"](p)), "zh"), "五位成员 1 至 5，现状在 (3.5, 9)。一致同意下的胜集面积约 3.9。多数规则（5 人中至少 3 人）下的胜集面积约 63.1。");
  assert.equal(f.describe(state(f.snapshots!["inside-hull"](p)), "zh"), "三位成员 1、2、3，现状在 (5, 4)。现状在凸包内，一致同意下的胜集是空的。多数规则（3 人中至少 2 人）下的胜集面积约 5.9。");
  assert.match(f.describe(state(p), "en"), /about 11\.7/);
  // A winset that is not empty but rounds to 0.0 says so.
  assert.match(f.describe(state({ ...p, x: 2, y: 5.5 }), "zh"), /一致同意下的胜集面积不到 0\.1。/);
});

test("vx-veto: each control moves what it should", () => {
  const f = veto as unknown as Fig;
  const p = defaults(f);
  const base = f.render(state(p), "zh");
  // Absorption: player 4 leaves the unanimity winset and the hull as they are; 5 changes both.
  const d4 = f.render(state({ ...p, players: "4" }), "zh"), d5 = f.render(state({ ...p, players: "5" }), "zh");
  assert.equal(attr(d4, "vx-unan", "d"), attr(base, "vx-unan", "d"));
  assert.equal(attr(d4, "vx-hull", "d"), attr(base, "vx-hull", "d"));
  assert.notEqual(attr(d5, "vx-unan", "d"), attr(base, "vx-unan", "d"));
  assert.notEqual(attr(d5, "vx-hull", "d"), attr(base, "vx-hull", "d"));
  // The menu of winsets.
  const um = f.render(state({ ...p, show: "unanimity" }), "zh"), mm = f.render(state({ ...p, show: "majority" }), "zh");
  assert.ok(has(base, "vx-unan") && has(base, "vx-maj") && has(base, "vx-near"));
  assert.ok(has(um, "vx-unan") && !has(um, "vx-maj"));
  assert.ok(!has(mm, "vx-unan") && has(mm, "vx-maj") && !has(mm, "vx-near"));
  // Inside the triangle there is no unanimity winset and no nearest point to mark.
  const inside = f.render(state({ ...p, x: 5, y: 4 }), "zh");
  assert.ok(!has(inside, "vx-unan") && !has(inside, "vx-near") && has(inside, "vx-maj"));
  // The sliders and the pointer move the status quo, snapped to 0.1 and kept in the plane.
  assert.notEqual(attr(f.render(state({ ...p, x: 6 }), "zh"), "vx-sq", "x"), attr(base, "vx-sq", "x"));
  assert.deepEqual(f.pointer!(p, { phase: "move", target: "plot", data: { x: 2.04, y: 11 } }), { ...p, x: 2, y: 10 });
  assert.equal(f.pointer!(p, { phase: "up", target: "plot", data: { x: 2, y: 2 } }), null);
  for (const w of [660, 330]) assert.match(f.render(state(p, w), "zh"), /^<svg/);
});

// Text boxes from the SVG, with the shared width estimate.
type Box = { s: string; x0: number; x1: number; y0: number; y1: number };
function textBoxes(svg: string): Box[] {
  return [...svg.matchAll(/<text ([^>]*)>(.*?)<\/text>/g)].map((m) => {
    const get = (n: string) => m[1].match(new RegExp(`(?:^|\\s)${n}="([^"]*)"`))?.[1];
    const x = Number(get("x")), y = Number(get("y")), fs = Number(get("font-size") ?? 12), s = m[2].replace(/<[^>]+>/g, "");
    const w = (labelWidth(s) * fs) / 12, an = get("text-anchor") ?? "start", x0 = an === "end" ? x - w : an === "middle" ? x - w / 2 : x;
    return { s, x0, x1: x0 + w, y0: y - fs * 0.85, y1: y + fs * 0.2 };
  });
}
const clash = (B: Box[]) => B.flatMap((a, i) => B.slice(i + 1).filter((b) => a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1).map((b) => `${a.s} × ${b.s}`));

test("labels do not sit on each other at the settings where they once did", () => {
  const f = calc as unknown as Fig, v = veto as unknown as Fig;
  const p = defaults(f), q = defaults(v);
  // The cost curves: extreme external costs with costly decisions, and the snapshots.
  const calcStates = [
    { ...p, A: 12, gamma: 0.3 }, { ...p, A: 12, gamma: 0.5 }, { ...p, A: 12, gamma: 0.3, B: 2.5, h: 0.05 }, { ...p, A: 12, gamma: 0.3, B: 4 },
    ...Object.values(f.snapshots!).map((s) => s(p)),
  ];
  for (const w of [330, 390, 660]) for (const st of calcStates) assert.deepEqual(clash(textBoxes(f.render(state(st, w), "zh"))), [], `${w} ${JSON.stringify(st)}`);
  // The status quo just below a player, with three, four and five players.
  const vetoStates = [[2, 5.5], [5, 1], [8.5, 5.5], [7.5, 8], [5, 4]].flatMap(([x, y]) => ["3", "4", "5"].map((n) => ({ ...q, players: n, x, y })));
  for (const w of [330, 660]) for (const st of vetoStates) assert.deepEqual(clash(textBoxes(v.render(state(st, w), "zh"))), [], `${w} ${JSON.stringify(st)}`);
});

test("vx-calculus: a label that would lie along another curve is left to the legend", () => {
  const f = calc as unknown as Fig, p = defaults(f);
  const count = (svg: string, s: string) => textBoxes(svg).filter((b) => b.s === s).length;
  // At the default every curve is labelled in the plot and in the legend.
  for (const w of [330, 390, 660]) for (const s of ["外部成本 C", "决策成本 D", "两者之和 T"]) assert.equal(count(f.render(state(p, w), "zh"), s), 2, `${w} ${s}`);
  // With A = 12, γ = 0.3 and B = 4, T runs just above C near the top edge: the only places
  // for T's label lie along C, so only the legend names T.
  for (const w of [330, 390, 660]) assert.equal(count(f.render(state({ ...p, A: 12, gamma: 0.3, B: 4 }, w), "zh"), "两者之和 T"), 1, `${w}`);
});

test("vx-calculus: the A slider reaches the case's A = 0.5 and the exercise's 2.2", () => {
  const f = calc as unknown as Fig;
  const p = defaults(f);
  assert.match(f.describe(state({ ...p, A: 0.5 }), "zh"), /^A = 0\.5，/);
  assert.match(f.describe(state({ ...p, A: 20 / 9 }), "zh"), /^A = 2\.2，.*s = 0\.50 处最小/);
});

test("vx-fork: each outcome draws its shape and the menu and bars agree", () => {
  const f = fork as unknown as Fig;
  const p = defaults(f);
  assert.equal(f.describe(state(p), "zh"), "结局“两支都维持下去”：在 220 个分叉中约占 43.6%。");
  assert.equal(f.describe(state(f.snapshots!["fork-ends"](p)), "zh"), "结局“分叉停止”：在 220 个分叉中约占 29.8%。");
  assert.equal(f.describe(state(f.snapshots!.merge(p)), "zh"), "结局“分叉并回原项目”：在 220 个分叉中约占 3.2%。");
  const svgOf = (o: string) => f.render(state({ ...p, outcome: o }), "zh");
  const upEnd = (s: string) => Number(attr(s, "vx-up", "x2"));
  // The original stops only when the outcome says so; the fork merges only in "merge".
  assert.equal(upEnd(svgOf("branching")), upEnd(svgOf("fork-ends")));
  assert.ok(upEnd(svgOf("upstream-ends")) < upEnd(svgOf("branching")));
  assert.ok(upEnd(svgOf("both-fail")) < upEnd(svgOf("branching")));
  assert.ok(has(svgOf("merge"), "vx-merge") && !has(svgOf("branching"), "vx-merge"));
  assert.notEqual(attr(svgOf("fork-ends"), "vx-fk", "d"), attr(svgOf("branching"), "vx-fk", "d"));
  // One highlighted bar; a click on a bar chooses its outcome.
  assert.equal((svgOf("both-fail").match(/class="vx-bar-on"/g) ?? []).length, 1);
  assert.equal(f.pointer!(p, { phase: "click", target: "o:upstream-ends" }).outcome, "upstream-ends");
  assert.equal(f.pointer!(p, { phase: "click", target: "plot" }), null);
  for (const w of [660, 330]) assert.match(f.render(state(p, w), "en"), /^<svg/);
});
