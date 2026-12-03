// The exercises of the chapter on veto, exit and forks (zh/organization/23-exit.md):
// every number and claim in their solutions.

import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT, best, bestOf, dDecision, dExternal, total, type Curves } from "../src/sim/consent.ts";
import { area, inHull, inUnanimity, nearestInHull, quotaArea, unanimitySet, type Pt } from "../src/sim/veto.ts";
import { dist2 } from "../src/sim/spatial.ts";

const close = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);

test("exr-vx-majority: A = 20/9 puts the lowest point at one half, and five members choose two", () => {
  const c: Curves = { ...DEFAULT, A: 20 / 9 };
  assert.equal(c.gamma, 2); assert.equal(c.B, 1); assert.equal(c.h, 0.25);
  // -C'(1/2) = A and D'(1/2) = 1.25 / 0.5625 = 20/9.
  close(-dExternal(c, 0.5), c.A);
  close(dDecision(c, 0.5), 20 / 9);
  close(1.25 / 0.5625, 20 / 9);
  assert.equal((20 / 9).toFixed(2), "2.22");
  // T is convex on [0, 1], so the stationary point is the minimum.
  for (let i = 1; i < 999; i++) {
    const s = i / 1000, d = 1e-3;
    assert.ok(total(c, s - d) + total(c, s + d) - 2 * total(c, s) > 0, `s=${s}`);
  }
  close(best(c).s, 0.5, 1e-6);
  close(total(c, 0.5), 11 / 9);
  close(5 / 9 + 2 / 3, 11 / 9);
  assert.equal((11 / 9).toFixed(2), "1.22");
  // Five members: 1.61, 1.27, 1.28, 1.87, 4.00; the least is k = 2, not the majority 3 of 5.
  const T = [1, 2, 3, 4, 5].map((k) => total(c, k / 5));
  assert.deepEqual(T.map((t) => t.toFixed(2)), ["1.61", "1.27", "1.28", "1.87", "4.00"]);
  assert.ok(T[1] < T[2]);
  assert.equal(bestOf(c, 5).K, 2);
});

test("exr-vx-hull: where a fourth veto player stands", () => {
  const P: Pt[] = [[0, 0], [4, 0], [0, 4]];
  const x: Pt = [4, 4];
  // (1) The nearest point of the triangle, and the squared distances before and after.
  assert.ok(!inHull(P, x));
  const p = nearestInHull(P, x);
  close(p[0], 2); close(p[1], 2);
  assert.deepEqual(P.map((a) => dist2(a, x)), [32, 16, 16]);
  assert.deepEqual(P.map((a) => dist2(a, [2, 2])), [8, 8, 8]);
  assert.ok(inUnanimity(P, x, [2, 2]));
  const W3 = area(unanimitySet(P, x));
  assert.ok(W3 > 0);
  // (2a) Inside the triangle: the hull and the winset stay as they are.
  const in1: Pt[] = [...P, [1, 1]];
  assert.ok(inHull(P, [1, 1]));
  close(area(unanimitySet(in1, x)), W3, 1e-9);
  // (2b) Outside: the new hull contains the triangle, so by (2) the winset cannot grow;
  // (2, 2) leaves it, and (3, 3) is the new nearest point.
  const out3: Pt[] = [...P, [3, 3]];
  assert.ok(!inHull(P, [3, 3]));
  for (const a of P) assert.ok(inHull(out3, a));
  close(dist2([2, 2], [3, 3]), 2); close(dist2(x, [3, 3]), 2);
  assert.ok(!inUnanimity(out3, x, [2, 2]));
  assert.ok(area(unanimitySet(out3, x)) < W3);
  const q = nearestInHull(out3, x);
  close(q[0], 3); close(q[1], 3);
  assert.deepEqual(out3.map((a) => dist2(a, [3, 3])), [18, 10, 10, 0]);
  assert.deepEqual(out3.map((a) => dist2(a, x)), [32, 16, 16, 2]);
  assert.ok(inUnanimity(out3, x, [3, 3]));
  // (2c) x lies on the segment from (0, 0) to (5, 5): inside the hull, the winset is empty.
  const out5: Pt[] = [...P, [5, 5]];
  assert.ok(inHull(out5, x));
  close(quotaArea(out5, x, 4), 0, 1e-9);
});
