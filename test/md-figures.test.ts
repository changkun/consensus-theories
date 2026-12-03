// The figures of chapter 28: the welfare choice among drafted statements
// (md-welfare) and the bridging factorization (md-bridging). The tests render
// both at both widths and in both languages, check that clicks and buttons do
// what their labels say, pin the default states and the snapshots the text
// quotes, and check the marks: no option colour, no fault colour or dash, seal
// red only as the frame of a chosen outcome with its content after it.

import { test } from "node:test";
import assert from "node:assert/strict";
import welfareFig, { bump, facts as wFacts, thetaOf, THETA_VALUES, type WelfareParams } from "../src/figures/md-welfare.ts";
import bridgingFig, { cycle, etaText, facts as bFacts, type BridgingParams } from "../src/figures/md-bridging.ts";
import { DOT_DASH, FAULT_DASH, MARK_DASH } from "../src/figures/lib/marks.ts";
import { R } from "../src/figures/lib/roles.ts";
import { C } from "bookkit/figures/lib/theme.ts";
import { EXAMPLE_ROWS, r2 } from "../src/sim/bridging.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const defaults = (f: AnyFigure): any => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" }) as State<any>;

const W0 = defaults(welfareFig) as WelfareParams;
const B0 = defaults(bridgingFig) as BridgingParams;

const WELFARE_STATES: WelfareParams[] = [
  W0, ...THETA_VALUES.map((theta) => ({ ...W0, theta })),
  { ...W0, table: "1,1,1,1,1;1,1,1,1,1;1,1,1,1,1;1,1,1,1,1" },
  { ...W0, table: "7,7,7,7,7;1,7,1,7,1;7,1,7,1,7;4,4,4,4,4", theta: "inf" },
];
const BRIDGING_STATES: BridgingParams[] = [
  B0, bridgingFig.snapshots!["intercept-only"](B0) as BridgingParams, bridgingFig.snapshots!.deleted(B0) as BridgingParams,
  { ...B0, ratings: ". . . . . . . . .".split(" ").map(() => ".....").join(" ") },
  { ...B0, ratings: Array(9).fill("11111").join(" ") },
  { ...B0, ratings: Array(9).fill("00000").join(" "), model: "intercept", rater: 1, note: 5 },
];

test("both figures render at both widths in both languages, with no NaN or undefined, and text of at least 11 px", () => {
  const cases: Array<[AnyFigure, unknown[]]> = [[welfareFig, WELFARE_STATES], [bridgingFig, BRIDGING_STATES]];
  for (const [fig, states] of cases) for (const p of states) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
    const out = fig.render(state(p, w), lang);
    assert.match(out, /^<svg[^>]*viewBox/, `${fig.name} ${w} ${lang}`);
    assert.doesNotMatch(out, /NaN|undefined|Infinity/, `${fig.name} ${w} ${lang} ${JSON.stringify(p)}`);
    for (const m of out.matchAll(/font-size="([\d.]+)"/g)) assert.ok(Number(m[1]) >= 11, `${fig.name} font ${m[1]}`);
    const d = fig.describe(state(p, w), lang);
    assert.ok(d.length > 10 && !/NaN|undefined|Infinity/.test(d), `${fig.name} describe ${lang}`);
  }
});

test("md-welfare: the default is the chapter's example under the mean, and the snapshots are the text's numbers", () => {
  assert.equal(welfareFig.describe(state(W0), "zh"),
    "θ = 0（平均）。各陈述的福利依次为 5.40、5.00、4.20、3.40，选 S1；最不满意的是成员 5，认可 1。各 θ 的选择：0 → S1、0.5 → S1、1 → S2、2 → S2、10 → S3、∞ → S3。");
  assert.match(welfareFig.describe(state(welfareFig.snapshots!.product(W0)), "zh"), /^θ = 1（几何平均）。各陈述的福利依次为 4\.46、4\.86、4\.18、3\.02，选 S2；最不满意的是成员 5，认可 3。/);
  assert.match(welfareFig.describe(state(welfareFig.snapshots!.minimum(W0)), "zh"), /^θ = ∞（最小值）。.*选 S3；最不满意的是成员 1、成员 2、成员 3、成员 4，认可 4。/);
  assert.equal(thetaOf("inf"), Infinity);
  // The text: with member 5 at 5 on S1, every θ picks S1.
  let p = W0;
  for (let k = 0; k < 4; k++) p = bump(p, 1, 5, 1);
  assert.equal(p.table.split(";")[0], "7,7,6,6,5");
  assert.deepEqual(wFacts(p).strip, [[0], [0], [0], [0], [0], [0]]);
});

test("md-welfare: on the way there, at 4, S1 and S3 tie under the minimum: two tie frames, no seal red, and the text says so", () => {
  let p = W0;
  for (let k = 0; k < 3; k++) p = bump(p, 1, 5, 1);
  assert.equal(p.table.split(";")[0], "7,7,6,6,4");
  const tie = { ...p, theta: "inf" };
  assert.deepEqual(wFacts(tie).tied, [0, 2]);
  assert.deepEqual(wFacts(tie).strip, [[0], [0], [0], [0], [0], [0, 2]]);
  const frames = (svg: string) => (svg.match(/fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/g) ?? []).length;
  const ties = (svg: string) => tags(svg).filter(({ tag, attrs }) => tag === "rect" && attrs.includes('class="md-tie"') && attrs.includes(`fill:none;stroke:${R.mark}`)).length;
  for (const w of [660, 330]) {
    const svg = welfareFig.render(state(tie, w), "zh");
    assert.equal(frames(svg), 0, `seal red at ${w}`);
    assert.equal(ties(svg), 2, `tie frames at ${w}`);
    assert.ok(svg.includes("S1 与 S3 并列"), `sentence at ${w}`);
    assert.ok(svg.includes("∞ → S1/S3"), `strip at ${w}`);
    // Every other θ still picks S1: one seal-red frame, no tie frame.
    const one = welfareFig.render(state({ ...p, theta: "10" }, w), "zh");
    assert.equal(frames(one), 1);
    assert.equal(ties(one), 0);
  }
  assert.equal(welfareFig.describe(state(tie), "zh"),
    "θ = ∞（最小值）。各陈述的福利依次为 4.00、3.00、4.00、2.00；S1 与 S3 并列，规则选不出唯一的一份。各 θ 的选择：0 → S1、0.5 → S1、1 → S1、2 → S1、10 → S1、∞ → S1/S3。");
  // The least satisfied member is ringed in ink: no magenta outside a tie.
  assert.ok(!welfareFig.render(state(W0), "zh").includes(R.mark));
});

test("md-welfare: a click raises an approval and wraps at 7; the buttons move the selected cell within 1 to 7", () => {
  const click = (q: WelfareParams, s: number, m: number) => welfareFig.pointer!(q, { phase: "click", x: 0, y: 0, w: 660, target: `cell:${s}:${m}` }) as WelfareParams;
  assert.equal(click(W0, 1, 1).table.split(";")[0], "1,7,6,6,1");
  assert.equal(click(W0, 4, 1).table.split(";")[3], "3,2,3,3,7");
  assert.equal(welfareFig.pointer!(W0, { phase: "click", x: 0, y: 0, w: 660 }), null);
  const [plus, minus] = welfareFig.actions!;
  const at = (q: WelfareParams) => ({ ...q, stmt: 1, member: 1 });
  assert.equal(plus.enabled!(at(W0)), false);
  assert.equal(minus.run(at(W0)).table.split(";")[0], "6,7,6,6,1");
  assert.equal(minus.enabled!({ ...W0, stmt: 1, member: 5 }), false);
  assert.equal(plus.run(W0).table.split(";")[0], "7,7,6,6,2");
});

test("md-bridging: the default is the chapter's example, and the snapshots are the numbers the text quotes", () => {
  assert.equal(B0.ratings, EXAMPLE_ROWS.join(" "));
  assert.equal(bridgingFig.describe(state(B0), "zh"),
    "截距加因子（论文的模型）。μ = 0.17；附注截距 η 依次为 0.48、0.22、0.03、0.24、−0.18；达到 0.40 的附注：1。评分者 7（B 阵营）对附注 2：预测 μ + ρ + η + x·y = 0.17 + 0.27 + 0.22 + (−0.64)×(0.92) = 0.07；实际评分 0。");
  const io = bFacts(bridgingFig.snapshots!["intercept-only"](B0) as BridgingParams);
  assert.deepEqual(io.fit.eta.map(r2), [0.44, 0.45, -0.02, 0.2, -0.18]);
  assert.deepEqual(io.pass, [0, 1]);
  const del = bFacts(bridgingFig.snapshots!.deleted(B0) as BridgingParams);
  assert.equal(r2(del.fit.eta[1]), 0.58);
  assert.equal(r2(del.fit.y[1]), 0);
  assert.deepEqual(del.pass, [0, 1]);
  // The line under the table gives the loss of the fit shown.
  assert.ok(bridgingFig.render(state(B0), "zh").includes("损失 3.95"));
});

test("md-bridging: an intercept that rounds to a threshold it does not reach prints three decimals", () => {
  assert.equal(etaText(0.3996), "0.400");
  assert.equal(etaText(0.4), "0.40");
  assert.equal(etaText(0.48), "0.48");
  assert.equal(etaText(-0.0796), "−0.080");
  assert.equal(etaText(-0.0804), "−0.08");
  assert.equal(etaText(-0.18), "−0.18");
});

test("md-bridging: one press of the button on the default selection removes rater 7's rating of note 2; a click cycles 1 → 0 → · → 1", () => {
  const [act] = bridgingFig.actions!;
  const once = act.run(B0) as BridgingParams;
  assert.equal(once.ratings, (bridgingFig.snapshots!.deleted(B0) as BridgingParams).ratings);
  assert.equal(once.ratings.split(" ")[6], "1.110");
  const click = (q: BridgingParams) => bridgingFig.pointer!(q, { phase: "click", x: 0, y: 0, w: 660, target: "cell:1:1" }) as BridgingParams;
  const a = click(B0), b = click(a), c = click(b);
  assert.deepEqual([a, b, c].map((q) => q.ratings.split(" ")[0][0]), ["0", ".", "1"]);
  assert.equal(c.ratings, B0.ratings);
  assert.equal(cycle(B0, 0, 1), B0);
  assert.equal(bridgingFig.pointer!(B0, { phase: "click", x: 0, y: 0, w: 660, target: "other" }), null);
});

// ---- marks ---------------------------------------------------------------------

const tags = (svg: string) => [...svg.matchAll(/<(\w+)([^>]*)>/g)].map((m) => ({ tag: m[1], attrs: m[2] }));
const NEUTRAL = new Set<string>([C.ink, C.ink2, C.ink3, C.paper, C.panel, C.rule, C.grid, R.mark, R.decided, R.decidedFill]);

function allRenders(): Array<{ name: string; svg: string }> {
  const out: Array<{ name: string; svg: string }> = [];
  for (const [fig, states] of [[welfareFig, WELFARE_STATES], [bridgingFig, BRIDGING_STATES]] as Array<[AnyFigure, unknown[]]>)
    for (const p of states) for (const w of [660, 330]) out.push({ name: `${fig.name} ${w} ${JSON.stringify(p)}`, svg: fig.render(state(p, w), "zh") });
  return out;
}

test("marks: no fault colour or dash, only the shared dashes, and only neutral tokens (no option colour)", () => {
  for (const { name, svg } of allRenders()) {
    assert.doesNotMatch(svg, /var\(--fig-bad\)/, name);
    for (const m of svg.matchAll(/var\(--fig-[a-z0-9-]+\)/g)) assert.ok(NEUTRAL.has(m[0]), `${name}: ${m[0]}`);
    for (const { tag, attrs } of tags(svg)) {
      const dash = /stroke-dasharray="([^"]*)"/.exec(attrs);
      if (!dash) continue;
      assert.notEqual(dash[1], FAULT_DASH, `${name}: ${tag}`);
      assert.ok([MARK_DASH, DOT_DASH].includes(dash[1]), `${name}: dash ${dash[1]}`);
    }
  }
});

test("marks: seal red is only the frame of a chosen outcome, on the decided tint, with its content after it", () => {
  for (const { name, svg } of allRenders()) {
    const ts = tags(svg);
    ts.forEach(({ tag, attrs }, i) => {
      if (!/var\(--fig-c8\)/.test(attrs)) return;
      assert.equal(tag, "rect", `${name}: seal red on a ${tag}`);
      assert.match(attrs, /fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/, name);
      const next = ts.slice(i + 1, i + 6).find((t) => t.tag === "text" || t.tag === "circle");
      assert.ok(next && !/fill:var\(--fig-c8\)/.test(next.attrs), `${name}: a frame with nothing after it`);
    });
  }
  // One frame for the pick in md-welfare; one per passing note in md-bridging.
  const frames = (svg: string) => (svg.match(/fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/g) ?? []).length;
  assert.equal(frames(welfareFig.render(state(W0), "zh")), 1);
  assert.equal(frames(bridgingFig.render(state(B0), "zh")), 1);
  assert.equal(frames(bridgingFig.render(state(bridgingFig.snapshots!.deleted(B0)), "zh")), 2);
});
