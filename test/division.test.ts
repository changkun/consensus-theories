// Tests of Kitcher's division of cognitive labour (src/sim/division.ts): the
// stability definitions, Kitcher's formula for the stable distribution, and
// every number of the chapter's constructed example.

import { test } from "node:test";
import assert from "node:assert/strict";
import { EXAMPLE as s, community, individual, optimal, settle, shareI, shareII, stable } from "../src/sim/division.ts";

const r3 = (x: number) => Math.round(x * 1000) / 1000;

test("the example: everyone on method I if each chooses alone", () => {
  assert.equal(individual(s), 9);
  assert.equal(r3(community(s, 9)), 0.6);
});

test("the example: prize-seekers move one at a time from <9,0> to <6,3> and stop", () => {
  // At each step, what a scientist on I has and what she would have on II.
  const rows = [9, 8, 7, 6].map((n) => [n, r3(community(s, n)), r3(shareI(s, n)), r3(shareII(s, n)), r3(shareII(s, n - 1))]);
  assert.deepEqual(rows, [
    [9, 0.6, 0.067, NaN, 0.259],
    [8, 0.859, 0.075, 0.259, 0.147],
    [7, 0.895, 0.086, 0.147, 0.1],
    [6, 0.899, 0.1, 0.1, 0.075],
  ]);
  // At <6,3> nobody on II gains by moving to I either.
  assert.equal(r3(shareI(s, 7)), 0.086);
  assert.ok(shareI(s, 7) < shareII(s, 6));
  assert.equal(settle(s, 9), 6);
  // The only bilaterally stable distribution, reached from anywhere.
  for (let n = 0; n <= 9; n++) {
    assert.equal(stable(s, n), n === 6);
    assert.equal(settle(s, n), 6);
  }
});

test("the example: the community optimum is <5,4>, and <6,3> is within 0.001 of it", () => {
  assert.equal(optimal(s), 5);
  assert.equal(r3(community(s, 5)), 0.9);
  assert.ok(community(s, 5) - community(s, 6) < 0.001);
});

test("Kitcher's stable distribution n* = p1 N / (p1 + p2) for this return function", () => {
  for (const N of [9, 30, 99]) {
    const t = { ...s, N };
    assert.ok(Math.abs(settle(t, N) - (t.p1 * N) / (t.p1 + t.p2)) <= 1, String(N));
  }
});
