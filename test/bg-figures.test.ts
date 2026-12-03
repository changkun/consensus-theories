// The bargaining chapter draws two figures: Nash's solution on the review-day example
// (bg-nash) and Rubinstein's alternating offers (bg-alternating). These tests render each
// at both widths and in both languages, check that the defaults are the text's examples,
// that dragging and the sliders keep the disagreement point inside the feasible set,
// that seal red marks only the agreement, and pin the states the prose quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import nashFig, { clampD, facts as nashFacts, type NashParams } from "../src/figures/bg-nash.ts";
import altFig, { facts as altFacts, type AltParams } from "../src/figures/bg-alternating.ts";
import { R } from "../src/figures/lib/roles.ts";
import { MOOT, MOOT_CAPPED, contains } from "../src/sim/bargaining.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const defaults = (f: AnyFigure): any => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" }) as State<any>;
const close = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

const N0 = defaults(nashFig) as NashParams;
const NASH_STATES: NashParams[] = [
  N0,
  ...Object.values(nashFig.snapshots!).map((s) => s(N0) as NashParams),
  { d1: 0, d2: 0, set: "full", compare: "dict", units: "1" },
  { d1: 2, d2: 4, set: "full", compare: "E", units: "1" },
  { d1: 2, d2: 4, set: "full", compare: "E", units: "2" },
  { d1: 10.5, d2: 0, set: "capped", compare: "E", units: "2" },
  { d1: 0, d2: 10.5, set: "full", compare: "ks", units: "2" },
  { d1: 10.5, d2: 0, set: "capped", compare: "ks", units: "1" },
  { d1: 12, d2: 3.5, set: "full", compare: "ks", units: "1" },
  { d1: 0, d2: 11, set: "full", compare: "ks", units: "1" },
];
const A0 = defaults(altFig) as AltParams;
const ALT_STATES: AltParams[] = [A0, ...Object.values(altFig.snapshots!).map((s) => s(A0) as AltParams), { d1: 0.05, d2: 0.05 }, { d1: 0.99, d2: 0.05 }];

test("both figures render at both widths in both languages, with no NaN or undefined", () => {
  const cases: Array<[AnyFigure, unknown[]]> = [[nashFig, NASH_STATES], [altFig, ALT_STATES]];
  for (const [fig, states] of cases) for (const p of states) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
    const out = fig.render(state(p, w), lang);
    assert.match(out, /^<svg[^>]*viewBox/, `${fig.name} ${w} ${lang}`);
    assert.doesNotMatch(out, /NaN|undefined|Infinity/, `${fig.name} ${w} ${lang} ${JSON.stringify(p)}`);
    for (const m of out.matchAll(/font-size="([\d.]+)"/g)) assert.ok(Number(m[1]) >= 11, `${fig.name} font ${m[1]}`);
    const d = fig.describe(state(p, w), lang);
    assert.ok(d.length > 10 && !/NaN|undefined|Infinity/.test(d), `${fig.name} describe ${lang}`);
  }
});

test("bg-nash: the default is the worked example", () => {
  assert.deepEqual([N0.d1, N0.d2, N0.set, N0.compare], [6, 3, "full", "none"]);
  const f = nashFacts(N0);
  close(f.N[0], 9.5); close(f.N[1], 6.5);
  close(f.product, 12.25);
  assert.deepEqual(f.days, [5.5, 6.5]);
  assert.ok(f.edge);
  assert.deepEqual(f.edge!.a, [6, 10]);
  assert.deepEqual(f.edge!.b, [13, 3]);
  assert.match(nashFig.describe(state(N0), "zh"), /\(9\.5, 6\.5\)：复制线 5\.5 天，事务线 6\.5 天；收益之积 12\.25/);
  assert.match(nashFig.describe(state(N0), "zh"), /\(6, 10\) 和 \(13, 3\)/);
});

test("bg-nash: the states the prose quotes", () => {
  const s = nashFig.snapshots!;
  const better = nashFacts(s.better(N0) as NashParams);
  close(better.N[0], 8.5); close(better.N[1], 7.5);
  assert.deepEqual(better.days, [4.5, 7.5]);
  const vertex = nashFacts(s.vertex(N0) as NashParams);
  close(vertex.N[0], 8); close(vertex.N[1], 8);
  assert.equal(vertex.edge, null);
  assert.match(nashFig.describe(state(s.vertex(N0)), "zh"), /折点 \(8, 8\)/);
  const ks = nashFacts(s.ks(N0) as NashParams);
  close(ks.other!.x[0], 127 / 13); close(ks.other!.x[1], 81 / 13);
  assert.deepEqual(ks.other!.ideal, [13, 9]);
  assert.deepEqual(ks.other!.days, [5.77, 6.23]);
  const ksc = nashFacts(s.ksCapped(N0) as NashParams);
  close(ksc.N[0], 9.5); close(ksc.N[1], 6.5);
  close(ksc.other!.x[0], 101 / 11); close(ksc.other!.x[1], 75 / 11);
  assert.deepEqual(ksc.other!.days, [5.18, 6.82]);
  // Roth's equal-gains solution E coincides with N in the original units; with
  // transactions' utility doubled N keeps its days and E moves to 6.67.
  const E1 = nashFacts(s.E(N0) as NashParams);
  close(E1.other!.x[0], 9.5); close(E1.other!.x[1], 6.5);
  const E2 = nashFacts(s.unitsE(N0) as NashParams);
  close(E2.N[0], 9.5); close(E2.N[1], 13);
  assert.deepEqual(E2.days, [5.5, 6.5]);
  close(E2.other!.x[0], 32 / 3); close(E2.other!.x[1], 32 / 3);
  assert.deepEqual(E2.other!.days, [6.67, 5.33]);
  assert.deepEqual(E2.d, [6, 6]);
  assert.match(nashFig.describe(state(s.unitsE(N0)), "zh"), /事务线的效用按原来的 2 倍计/);
  assert.match(nashFig.describe(state(s.unitsE(N0)), "zh"), /Roth 的等收益解 E：\(10\.67, 10\.67\)，复制线 6\.67 天/);
  // In doubled units the pointer reads the vertical axis back in the original units.
  assert.deepEqual(nashFig.pointer!({ ...N0, units: "2" }, { phase: "click", x: 0, y: 0, w: 660, target: "plot", data: { x: 6, y: 10 } }), { ...N0, units: "2", d1: 6, d2: 5 });
  const dict = nashFacts({ ...N0, compare: "dict" });
  assert.deepEqual(dict.other!.x, [13, 3]);
  assert.deepEqual(dict.other!.days, [9, 3]);
});

test("bg-nash: the disagreement point stays strictly inside the feasible set", () => {
  for (const set of ["full", "capped"]) for (let a = -1; a <= 18; a += 0.37) for (let b = -1; b <= 14; b += 0.41) {
    const q = nashFig.pointer!({ ...N0, set }, { phase: "move", x: 0, y: 0, w: 660, target: "plot", data: { x: a, y: b } }) as NashParams;
    const S = set === "capped" ? MOOT_CAPPED : MOOT;
    assert.ok(contains(S, [q.d1 + 0.1, q.d2 + 0.1]), `${set} ${a} ${b} -> ${q.d1} ${q.d2}`);
    assert.ok(q.d1 >= 0 && q.d2 >= 0);
    assert.equal(q.d1 * 2, Math.round(q.d1 * 2));
    assert.equal(q.d2 * 2, Math.round(q.d2 * 2));
    const f = nashFacts(q);
    assert.ok(f.product > 0);
  }
  // The sliders: raising d2 pushes d1 back under the frontier, and the other way round.
  assert.deepEqual([clampD({ ...N0, d1: 12, d2: 11 }, "d2").d1, clampD({ ...N0, d1: 12, d2: 11 }, "d2").d2], [1.5, 11]);
  assert.deepEqual([clampD({ ...N0, d1: 12, d2: 11 }, "d1").d1, clampD({ ...N0, d1: 12, d2: 11 }, "d1").d2], [12, 3.5]);
  // Switching to the capped set pulls d1 to at most 10.5.
  assert.equal(nashFig.update!({ ...N0, d1: 12, d2: 0, set: "capped" }, "set").d1, 10.5);
  // A click or a drag sets d; releasing does nothing.
  assert.equal(nashFig.pointer!(N0, { phase: "up", x: 0, y: 0, w: 660, target: "plot", data: { x: 1, y: 1 } }), null);
  assert.deepEqual(nashFig.pointer!(N0, { phase: "click", x: 0, y: 0, w: 660, target: "plot", data: { x: 6.1, y: 5.2 } }), { ...N0, d1: 6, d2: 5 });
});

test("bg-nash: seal red marks only the Nash point", () => {
  for (const p of NASH_STATES) {
    const out = nashFig.render(state(p), "zh");
    // Seal red is two frames, N's in the plot and its legend swatch, and nothing is filled with it.
    const reds = [...out.matchAll(/<(\w+)[^>]*stroke:var\(--fig-c8\)[^>]*>/g)];
    assert.deepEqual(reds.map((m) => m[1]), ["rect", "rect"]);
    assert.doesNotMatch(out, /fill:var\(--fig-c8\)/);
  }
});

test("bg-alternating: the default and the states the prose quotes", () => {
  assert.deepEqual([A0.d1, A0.d2], [0.9, 0.8]);
  const f = altFacts(A0);
  assert.equal(Math.round(f.x * 1000) / 1000, 0.714);
  assert.equal(Math.round(f.y * 1000) / 1000, 0.643);
  assert.match(altFig.describe(state(A0), "zh"), /提议自己得 0\.714、对方得 0\.286/);
  assert.match(altFig.describe(state(A0), "zh"), /提议参与者 1 得 0\.643/);
  const sw = altFacts(altFig.snapshots!.swapped(A0) as AltParams);
  assert.equal(Math.round(sw.x * 1000) / 1000, 0.357);
  const pa = altFacts(altFig.snapshots!.patient(A0) as AltParams);
  assert.equal(Math.round(pa.x * 1000) / 1000, 0.503);
  // Clicking the plot sets d1; d2 stays.
  const q = altFig.pointer!(A0, { phase: "click", x: 0, y: 0, w: 660, target: "plot", data: { x: 0.504, y: 0.3 } }) as AltParams;
  assert.deepEqual(q, { d1: 0.5, d2: 0.8 });
  assert.equal(altFig.pointer!(A0, { phase: "move", x: 0, y: 0, w: 660, target: "plot", data: { x: 0.5, y: 0.3 } }), null);
});
