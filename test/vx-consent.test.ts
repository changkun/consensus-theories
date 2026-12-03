// The calculus of consent in the chapter on veto, exit and forks
// (zh/organization/23-exit.md): the shapes of the illustrative curves, the worked
// example's numbers, the marginal condition, each comparative statement the text
// makes, and the five-maintainer case.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT, MAJORITY, PROTECTIVE, best, bestOf, dDecision, dExternal, decision, external, sample, total, type Curves,
} from "../src/sim/consent.ts";

const close = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

test("the curves have the shapes of Buchanan and Tullock's Figures 1 and 2", () => {
  for (const c of [DEFAULT, PROTECTIVE, { ...DEFAULT, B: 3, h: 0.05 }]) {
    const pts = sample(c, 400);
    close(pts[400].C, 0); // no external costs under unanimity
    close(pts[0].D, 0); // none to decide when one member can act alone
    for (let i = 1; i < pts.length; i++) {
      assert.ok(pts[i].C < pts[i - 1].C, "external costs fall as more must agree");
      assert.ok(pts[i].D > pts[i - 1].D, "decision costs rise as more must agree");
    }
    for (let i = 1; i < pts.length - 1; i++) {
      assert.ok(pts[i + 1].D - pts[i].D > pts[i].D - pts[i - 1].D, "at an increasing rate");
    }
  }
  // As h shrinks, the decision costs at unanimity grow without bound.
  assert.ok(decision({ ...DEFAULT, h: 0.001 }, 1) > 999);
});

test("worked example: the default curves", () => {
  close(total(DEFAULT, MAJORITY), 2.5 + 2 / 3);
  close(external(DEFAULT, 0.75), 0.625);
  close(decision(DEFAULT, 0.75), 1.5);
  close(total(DEFAULT, 1), 4);
  const b = best(DEFAULT);
  close(b.s, 0.75, 1e-6);
  close(b.T, 2.125, 1e-9);
  // Footnote 59: at an interior minimum the two slopes are equal, signs disregarded.
  close(-dExternal(DEFAULT, 0.75), 5);
  close(dDecision(DEFAULT, 0.75), 5);
});

test("the derivatives match finite differences", () => {
  const e = 1e-6;
  for (const c of [DEFAULT, PROTECTIVE]) for (const s of [0.1, 0.4, 0.75, 0.9]) {
    close(dExternal(c, s), (external(c, s + e) - external(c, s - e)) / (2 * e), 1e-4);
    close(dDecision(c, s), (decision(c, s + e) - decision(c, s - e)) / (2 * e), 1e-4);
  }
});

test("the minimum is the brute-force minimum over a fine grid", () => {
  for (const c of [DEFAULT, PROTECTIVE, { ...DEFAULT, B: 2.5 }, { ...DEFAULT, gamma: 1.2, h: 0.6 }]) {
    let m = Infinity;
    for (let i = 0; i <= 100000; i++) m = Math.min(m, total(c, i / 100000));
    assert.ok(best(c).T <= m + 1e-9);
  }
});

test("external costs that stay high until near unanimity put the minimum at unanimity", () => {
  const b = best(PROTECTIVE);
  assert.equal(b.s, 1);
  close(b.T, 4);
});

test("costlier decisions move the chosen share down", () => {
  // Raising B (decision costs everywhere) or lowering h (steeper near unanimity).
  let prev = 1;
  for (const B of [0.25, 0.5, 1, 2, 4]) {
    const s = best({ ...DEFAULT, B }).s;
    assert.ok(s < prev, `B=${B}: ${s} after ${prev}`);
    prev = s;
  }
  prev = 1;
  for (const h of [1, 0.5, 0.25, 0.1, 0.05]) {
    const s = best({ ...DEFAULT, h }).s;
    assert.ok(s < prev, `h=${h}: ${s} after ${prev}`);
    prev = s;
  }
});

test("costlier external effects move the chosen share up", () => {
  let prev = 0;
  for (const A of [4, 6, 10, 15, 25]) {
    const s = best({ ...DEFAULT, A }).s;
    assert.ok(s > prev, `A=${A}`);
    prev = s;
  }
});

test("the majority share is not the minimum unless the curves put it there", () => {
  assert.ok(Math.abs(best(DEFAULT).s - MAJORITY) > 0.2);
  // One setting that does: A chosen so that -C'(1/2) = D'(1/2) for the default gamma, B, h.
  const c: Curves = { ...DEFAULT, A: (1 + DEFAULT.h) / (0.5 + DEFAULT.h) ** 2 / (DEFAULT.gamma * 0.5) };
  close(best(c).s, MAJORITY, 1e-6);
});

test("Moot: five maintainers, the default curves", () => {
  const T = [1, 2, 3, 4, 5].map((K) => total(DEFAULT, K / 5));
  close(T[2], 1.6 + 0.6 / 0.65);
  close(T[3], 0.4 + 0.8 / 0.45);
  close(T[4], 4);
  const b = bestOf(DEFAULT, 5);
  assert.equal(b.K, 4);
  // Rounded as the chapter writes them.
  assert.deepEqual(T.map((t) => t.toFixed(2)), ["6.59", "4.07", "2.52", "2.18", "4.00"]);
  // With the external costs of the protective category, all five.
  assert.equal(bestOf(PROTECTIVE, 5).K, 5);
  assert.deepEqual([1, 2, 3, 4, 5].map((K) => total(PROTECTIVE, K / 5).toFixed(2)), ["9.13", "8.22", "7.25", "6.25", "4.00"]);
  // With small expected external costs, one maintainer suffices.
  assert.equal(bestOf({ ...DEFAULT, A: 0.5 }, 5).K, 1);
});
