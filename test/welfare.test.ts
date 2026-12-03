// Statement selection by an isoelastic welfare function (chapter 28,
// zh/ai/28-mediators.md): the family's special cases, and the numbers the
// chapter quotes for the Moot example.

import { test } from "node:test";
import assert from "node:assert/strict";
import { EXAMPLE, THETAS, choose, leastSatisfied, welfare, whoIsLeast } from "../src/sim/welfare.ts";

const close = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const r3 = (v: number) => Math.round(v * 1000) / 1000;

test("θ = 0 is the mean, θ = 1 the geometric mean, θ → ∞ the minimum", () => {
  const u = [7, 6, 1, 3, 5];
  close(welfare(u, 0), 22 / 5);
  close(welfare(u, 1), Math.pow(7 * 6 * 1 * 3 * 5, 1 / 5));
  close(welfare(u, Infinity), 1);
  close(welfare(u, 1 + 1e-7), welfare(u, 1), 1e-5);
  assert.ok(Math.abs(welfare(u, 200) - 1) < 0.01);
  // Equal approvals: every θ gives the common value.
  for (const t of THETAS) close(welfare([4, 4, 4], t), 4);
});

test("welfare falls as θ grows, for unequal approvals", () => {
  const u = [7, 6, 1, 3, 5];
  let prev = Infinity;
  for (const t of [0, 0.25, 0.5, 1, 1.5, 2, 4, 8, 16, Infinity]) {
    const w = welfare(u, t);
    assert.ok(w < prev);
    prev = w;
  }
});

test("θ = 1 ranks statements as the product of approvals does", () => {
  const prod = EXAMPLE.map((row) => row.reduce((p, v) => p * v, 1));
  const byProduct = prod.indexOf(Math.max(...prod));
  assert.equal(choose(EXAMPLE, 1).winner, byProduct);
});

test("the chapter's numbers: three functions, three statements", () => {
  const picks = THETAS.map((t) => choose(EXAMPLE, t));
  assert.deepEqual(picks.map((c) => c.winner), [0, 0, 1, 1, 2, 2]);
  assert.ok(picks.every((c) => c.tied.length === 1));
  assert.deepEqual(choose(EXAMPLE, 0).scores.map(r3), [5.4, 5, 4.2, 3.4]);
  assert.deepEqual(choose(EXAMPLE, 1).scores.map((v) => Math.round(v * 100) / 100), [4.46, 4.86, 4.18, 3.02]);
  assert.deepEqual(choose(EXAMPLE, Infinity).scores, [1, 3, 4, 2]);
  // What the least satisfied member gets under each pick, and who that is.
  assert.deepEqual([0, 1, 2].map((s) => leastSatisfied(EXAMPLE[s])), [1, 3, 4]);
  assert.deepEqual(whoIsLeast(EXAMPLE[0]), [4]);
  assert.deepEqual(whoIsLeast(EXAMPLE[2]), [0, 1, 2, 3]);
});

test("where the pick switches as θ grows (to two decimals)", () => {
  const f = (t: number) => choose(EXAMPLE, t).winner;
  const cross = (a: number, b: number) => {
    const wa = f(a);
    for (let k = 0; k < 60; k++) { const mid = (a + b) / 2; if (f(mid) === wa) a = mid; else b = mid; }
    return Math.round(a * 100) / 100;
  };
  assert.equal(cross(0.5, 1), 0.59);
  assert.equal(cross(2, 10), 5.05);
});

test("approvals must be positive", () => {
  assert.throws(() => welfare([0, 3], 1));
  assert.throws(() => welfare([], 0));
});
