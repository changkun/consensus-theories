// The chapter's figures render at both widths and in both languages, for the
// default state and every snapshot, and say in words what the prose quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import curve from "../src/figures/jt-curve.ts";
import correlation from "../src/figures/jt-correlation.ts";
import causal from "../src/figures/jt-causal.ts";
import unanimity from "../src/figures/jt-unanimity.ts";
import type { AnyFigure } from "bookkit/figures/types.ts";

function defaults(fig: AnyFigure): Record<string, string | number | boolean> {
  return Object.fromEntries(Object.entries(fig.params).map(([k, s]) => [k, (s as { default: string | number | boolean }).default]));
}

function states(fig: AnyFigure) {
  const d = defaults(fig);
  return [["default", d], ...Object.entries(fig.snapshots ?? {}).map(([name, f]) => [name, f(d)])] as [string, Record<string, string | number | boolean>][];
}

const say = (fig: AnyFigure, p: Record<string, string | number | boolean>, lang: "zh" | "en" = "zh") => fig.describe({ p, t: 0, w: 660, uid: "t", lang }, lang);

test("every figure renders at 660 and 330 px in both languages", () => {
  for (const fig of [curve, correlation, causal, unanimity] as AnyFigure[]) {
    for (const [name, p] of states(fig)) for (const w of [660, 330]) for (const lang of ["zh", "en"] as const) {
      const out = fig.render({ p, t: 0, w, uid: "t", lang }, lang);
      assert.match(out, /^<svg class="fig-svg" viewBox="0 0 \d+(\.\d+)? \d+(\.\d+)?"/, `${fig.name} ${name} ${w} ${lang}`);
      assert.ok(!/NaN|undefined|Infinity/.test(out), `${fig.name} ${name} ${w} ${lang}: bad number in the SVG`);
      assert.ok(say(fig, p, lang).length > 20);
    }
  }
});

test("jt-curve says the chapter's numbers", () => {
  const d = defaults(curve as AnyFigure);
  assert.match(say(curve as AnyFigure, d), /0\.837/);
  assert.match(say(curve as AnyFigure, { ...d, n: 3 }), /0\.784/);
  assert.match(say(curve as AnyFigure, { ...d, p: 0.4, n: 11 }), /0\.247.*下降/);
  // An even group: a coin keeps the odd group's accuracy, counting a tie as wrong lowers it.
  assert.match(say(curve as AnyFigure, { ...d, n: 2 }), /0\.700/);
  assert.match(say(curve as AnyFigure, { ...d, n: 2, ties: "wrong" }), /0\.490/);
});

test("jt-correlation says the chapter's numbers", () => {
  const d = defaults(correlation as AnyFigure);
  const s = say(correlation as AnyFigure, d);
  for (const x of ["0.905", "0.747", "0.875", "0.922"]) assert.ok(s.includes(x), `${x} in ${s}`);
  assert.match(say(correlation as AnyFigure, { ...d, rho: 0.3, beta: true }), /0\.812.*0\.773/);
  assert.match(say(correlation as AnyFigure, { ...d, rho: 0 }), /e = 1\.000|e = 1/);
});

test("jt-causal: the default network is shared evidence, and Fig. 6a shows independent opinions with correlated correctness", () => {
  const d = defaults(causal as AnyFigure);
  assert.equal(d.net, "fig3");
  const s = say(causal as AnyFigure, { net: "fig6a" });
  assert.match(s, /UI 无条件（以 无 为条件）保证，示例中判断的偏差 0，对错的偏差 0\.063/);
});

test("jt-unanimity says the chapter's numbers", () => {
  const d = defaults(unanimity as AnyFigure);
  const s = say(unanimity as AnyFigure, d);
  for (const x of ["0.576", "0.0069", "0.655"]) assert.ok(s.includes(x), `${x} in ${s}`);
  assert.match(say(unanimity as AnyFigure, { ...d, k: 7 }), /每人按自己的信号投票.*0\.0039.*0\.019/);
  assert.match(say(unanimity as AnyFigure, { ...d, voting: "naive" }), /4\.1×10⁻⁹.*0\.931/);
  // k is clamped to the jury size.
  assert.equal((unanimity as AnyFigure).update!({ ...d, n: 5, k: 12 }, "n").k, 5);
  // The case box: five maintainers, every approval needed, or four of five.
  const five = say(unanimity as AnyFigure, { ...d, n: 5, k: 5 });
  for (const x of ["0.0046", "0.593"]) assert.ok(five.includes(x), `${x} in ${five}`);
  assert.match(say(unanimity as AnyFigure, { ...d, n: 5, k: 4 }), /每人按自己的信号投票.*0\.0067.*0\.263/);
});
