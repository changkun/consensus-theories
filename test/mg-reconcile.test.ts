// What the chapter on the meanings of consensus (zh/organization/21-meanings.md) says
// about the farm-subsidy profile and the book's "finding one's peak", checked on
// src/sim/mg-reconcile.ts and src/sim/voting.ts: the cycle before and its absence
// after, how many voters must move, the proximity values, Black's theorem on every
// small profile single-peaked on the axis, the lower bound of the proximity for
// three options, and the exercise's answer.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  condorcetWinner, cycle, isSinglePeaked, medianPeak, pairwise, parseProfile, permutations, valleyOf, type Profile,
} from "../src/sim/voting.ts";
import {
  FARM, FARM_AXIS, ORDERINGS, counts, deliberate, fewestMovesToNoCycle, findPeak, fromCounts, moveVoter, proximity,
} from "../src/sim/mg-reconcile.ts";

const A = 0, B = 1, C = 2;
const idx = (s: string) => ORDERINGS.findIndex((r) => r.map((o) => "ABC"[o]).join("") === s);

// Every way to spread n voters over the given orderings.
function* spreads(n: number, k: number): Generator<number[]> {
  if (k === 1) { yield [n]; return; }
  for (let i = 0; i <= n; i++) for (const rest of spreads(n - i, k - 1)) yield [i, ...rest];
}

test("the farm profile: each bloc wins two of the three pairwise votes, 6 to 3, in a cycle", () => {
  const p = parseProfile(FARM);
  const pr = pairwise(p);
  assert.equal(pr[B][A], 6); // family farms only beats all farms
  assert.equal(pr[A][C], 6); // all farms beats none
  assert.equal(pr[C][B], 6); // none beats family farms only
  assert.deepEqual(cycle(p), [A, C, B]); // A beats C, C beats B, B beats A
  assert.equal(condorcetWinner(p), null);
  // Only agribusiness has a valley on the axis of how much is subsidized, at B.
  assert.equal(valleyOf([A, C, B], FARM_AXIS), B);
  assert.equal(valleyOf([B, A, C], FARM_AXIS), null);
  assert.equal(valleyOf([C, B, A], FARM_AXIS), null);
});

test("after finding their peaks only agribusiness changes, and B wins every pairwise vote", () => {
  const after = deliberate(parseProfile(FARM), FARM_AXIS);
  assert.deepEqual(counts(after), [3, 0, 3, 0, 0, 3]); // ABC, BAC, CBA
  assert.equal(cycle(after), null);
  assert.equal(condorcetWinner(after), B);
  assert.equal(medianPeak(after, FARM_AXIS), B);
  const pr = pairwise(after);
  assert.deepEqual([pr[B][A], pr[B][C], pr[A][C]], [6, 6, 6]);
});

test("one agribusiness voter moving leaves the cycle; the second removes it", () => {
  const one = moveVoter(parseProfile(FARM), idx("ACB"), idx("ABC"));
  assert.deepEqual(cycle(one), [A, C, B]);
  assert.equal(pairwise(one)[C][B], 5);
  const two = moveVoter(one, idx("ACB"), idx("ABC"));
  assert.equal(cycle(two), null);
  assert.equal(condorcetWinner(two), B);
  assert.equal(pairwise(two)[B][C], 5);
  // No single move of any voter breaks the cycle: every margin is 6 to 3, and one
  // voter shifts each pairwise count by at most one.
  assert.equal(fewestMovesToNoCycle(parseProfile(FARM)), 2);
});

test("the proximity to single-peakedness: 6/9 before, 1 after", () => {
  const before = proximity(parseProfile(FARM));
  assert.equal(before.m, 6);
  assert.equal(before.n, 9);
  assert.equal(before.axes.length, 3); // every axis holds two of the three blocs
  const after = proximity(deliberate(parseProfile(FARM), FARM_AXIS));
  assert.equal(after.s, 1);
  assert.deepEqual(after.axes, [FARM_AXIS]);
});

test("with three options and strict orderings S is never below 2/3 (List et al.'s bound for k = 3)", () => {
  // Each strict ordering of three options has a valley on exactly one of the three axes.
  for (const r of ORDERINGS) {
    const axes = permutations(3).filter((a) => a[0] < a[2]);
    assert.equal(axes.filter((a) => valleyOf(r, a) !== null).length, 1);
  }
  let min = 1;
  for (let n = 1; n <= 9; n++) for (const c of spreads(n, 6)) min = Math.min(min, proximity(fromCounts(c)).s);
  assert.equal(min, 2 / 3);
});

test("findPeak keeps the first choice, is single-peaked on the axis, and leaves single-peaked orderings alone", () => {
  for (const m of [3, 4, 5]) {
    const axis = [...Array(m).keys()];
    for (const r of permutations(m)) {
      const q = findPeak(r, axis);
      assert.equal(q[0], r[0]);
      assert.equal(valleyOf(q, axis), null);
      if (valleyOf(r, axis) === null) assert.deepEqual(q, r);
    }
  }
  assert.deepEqual(findPeak([A, C, B], FARM_AXIS), [A, B, C]);
});

test("Black's theorem on every profile of up to 9 voters single-peaked on the axis: no cycle with an odd number", () => {
  const sp = ORDERINGS.map((r, i) => [r, i] as const).filter(([r]) => valleyOf(r, FARM_AXIS) === null).map(([, i]) => i);
  assert.equal(sp.length, 4);
  for (let n = 1; n <= 9; n++) for (const c of spreads(n, 4)) {
    const full = ORDERINGS.map(() => 0);
    sp.forEach((i, k) => { full[i] = c[k]; });
    const p: Profile = fromCounts(full);
    assert.ok(isSinglePeaked(p, FARM_AXIS));
    assert.equal(cycle(p), null);
    if (n % 2 === 1) assert.equal(condorcetWinner(p), medianPeak(p, FARM_AXIS));
  }
});

test("exercises: two voters must move (exr-mg-moves); each axis makes its middle option the winner (exr-mg-axis)", () => {
  const p = parseProfile(FARM);
  assert.equal(fewestMovesToNoCycle(p), 2);
  for (const [axis, w] of [[[A, B, C], B], [[A, C, B], C], [[B, A, C], A]] as const) {
    const after = deliberate(p, [...axis]);
    assert.ok(isSinglePeaked(after, [...axis]));
    assert.equal(medianPeak(after, [...axis]), w);
    assert.equal(condorcetWinner(after), w);
    for (const o of [A, B, C]) if (o !== w) assert.equal(pairwise(after)[w][o], 6);
  }
  // On A-C-B the family farmers' B > A > C becomes B > C > A; the other two blocs stay.
  assert.deepEqual(findPeak([B, A, C], [A, C, B]), [B, C, A]);
  assert.deepEqual(counts(deliberate(p, [A, C, B])), [0, 3, 0, 3, 0, 3]);
});
