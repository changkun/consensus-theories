// The mechanisms chapter's figures: the error identity (mc-error), the
// surprisingly popular rule (mc-sp) and the landscape experiment
// (mc-landscape). Each renders at both widths in both languages; the defaults
// are the text's examples; the pointer and the buttons do what their labels
// say; and the states the prose quotes are pinned.

import { test } from "node:test";
import assert from "node:assert/strict";
import errorFig, { facts as errorFacts, type ErrorParams } from "../src/figures/mc-error.ts";
import spFig, { facts as spFacts, type SpParams } from "../src/figures/mc-sp.ts";
import landFig, { facts as landFacts, S_VALUES } from "../src/figures/mc-landscape.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const defaults = (f: AnyFigure): any => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660, t = 0) => ({ p, t, w, uid: "t" }) as State<any>;
const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} vs ${b}`);

function statesOf(f: AnyFigure): unknown[] {
  const d = defaults(f);
  return [d, ...Object.values(f.snapshots ?? {}).map((s) => s(d)), ...(f.actions ?? []).map((a) => a.run(d))];
}

test("every figure renders at both widths in both languages, with no NaN, undefined or small text", () => {
  for (const fig of [errorFig, spFig, landFig] as AnyFigure[]) {
    for (const p of statesOf(fig)) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
      const out = fig.render(state(p, w), lang);
      assert.match(out, /^<svg class="fig-svg" viewBox=/, `${fig.name} ${w} ${lang}`);
      assert.doesNotMatch(out, /NaN|undefined|Infinity/, `${fig.name} ${w} ${lang} ${JSON.stringify(p)}`);
      for (const m of out.matchAll(/font-size="([\d.]+)"/g)) assert.ok(Number(m[1]) >= 11, `${fig.name} font ${m[1]}`);
      const d = fig.describe(state(p, w), lang);
      assert.ok(d.length > 20 && !/NaN|undefined/.test(d), `${fig.name} describe ${lang}`);
    }
  }
});

test("mc-error: the default is the Moot table, 0.16 = 4.40 - 4.24", () => {
  const p = defaults(errorFig) as ErrorParams;
  const f = errorFacts(p);
  assert.deepEqual(f.xs, [14, 8, 10, 9, 11]);
  near(f.crowd, 0.16); near(f.individual, 4.4); near(f.diversity, 4.24);
  assert.equal(f.farther, 4);
  assert.match(errorFig.describe(state(p), "zh"), /平均的平方误差 0\.16，个人平方误差的平均 4\.40，估计的方差 4\.24/);
});

test("mc-error: a shared shift of two days leaves the variance and adds to the mean's error", () => {
  const p = defaults(errorFig) as ErrorParams;
  const shifted = errorFig.snapshots!.shared(p) as ErrorParams;
  const f = errorFacts(shifted);
  near(f.diversity, 4.24);
  near(f.crowd, 2.4 ** 2);
  near(f.individual, 4.24 + 5.76);
  // all five at 12: no variance, and the mean is exactly as wrong as each of them
  const t = errorFacts(errorFig.snapshots!.together(p) as ErrorParams);
  near(t.diversity, 0); near(t.crowd, 4); near(t.individual, 4);
});

test("mc-error: a press on the line moves the nearest estimate, and a drag keeps moving it", () => {
  const p = defaults(errorFig) as ErrorParams;
  const down = errorFig.pointer!(p, { phase: "down", x: 0, y: 0, w: 660, target: "line", data: { x: 7.3, y: 0.5 } }) as ErrorParams;
  assert.equal(down.sel, 2); // 8 is nearest to 7.3
  assert.equal(down.x2, 7.5);
  const move = errorFig.pointer!(down, { phase: "move", x: 0, y: 0, w: 660, target: "line", data: { x: 3.1, y: 0.5 } }) as ErrorParams;
  assert.equal(move.sel, 2);
  assert.equal(move.x2, 3);
  assert.equal(errorFig.pointer!(move, { phase: "up", x: 0, y: 0, w: 660, target: "line", data: { x: 3, y: 0 } }), null);
  // the buttons
  const later = errorFig.actions![0].run(p) as ErrorParams;
  assert.deepEqual([later.x1, later.x2, later.x3, later.x4, later.x5], [15, 9, 11, 10, 12]);
  // a button that would push an estimate off the axis is disabled and changes nothing
  const edge = { ...p, x1: 24 };
  assert.equal(errorFig.actions![0].enabled!(edge), false);
  assert.deepEqual(errorFig.actions![0].run(edge), edge);
  assert.equal(errorFig.actions![1].enabled!(edge), true);
  const back = errorFig.actions![2].run({ ...later, truth: 3 }) as ErrorParams;
  assert.deepEqual(errorFacts(back).xs, [14, 8, 10, 9, 11]);
  assert.equal(back.truth, 10);
});

test("mc-sp: the default and the counts the chapter quotes", () => {
  const p = defaults(spFig) as SpParams;
  assert.deepEqual([p.share, p.r], [0.2, 0.8]);
  const f = spFacts(p);
  assert.equal(f.majority, "yes");
  assert.equal(f.sp, "no");
  near(f.noActual, 0.16);
  near(Math.round(f.noPredicted * 1000) / 1000, 0.087);
  assert.deepEqual([f.counts.majority, f.counts.sp], [0, 855]);
  const many = spFacts(spFig.snapshots!.many(p) as SpParams);
  assert.deepEqual([many.majority, many.sp], ["yes", "no"]); // fq = 0.48 < 1/2: the majority still errs
  assert.deepEqual([many.counts.majority, many.counts.sp], [346, 994]);
  const none = spFacts(spFig.snapshots!.none(p) as SpParams);
  assert.equal(none.sp, "tie");
  assert.match(spFig.describe(state(spFig.snapshots!.none(p)), "zh"), /surprisingly popular 方法不作选择/);
  assert.match(spFig.describe(state(p), "zh"), /真实答案是“否”。.*多数选“是”；surprisingly popular 方法选“否”。/);
});

test("mc-landscape: the counts per smoothness, and the default is the random landscape", () => {
  assert.equal(defaults(landFig).h, 1);
  assert.deepEqual(S_VALUES, [1, 2, 3, 4, 6, 8, 12, 16, 24]);
  assert.deepEqual(S_VALUES.map((s) => landFacts(s).wins), [49, 42, 36, 18, 6, 6, 7, 17, 14]);
  near(landFacts(1).best, 92.68, 0.01);
  near(landFacts(1).random, 94.54, 0.01);
  assert.match(landFig.describe(state({ h: 4 }), "zh"), /50 个种子中，10 个随机抽取的求解者组成的组有 18 次胜过/);
});
