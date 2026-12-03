// Apportionment methods on Balinski and Young's Example 1.1 and on Janson and
// Linusson's smallest illustration of the Alabama paradox. The seat counts and
// the paradox quoted in zh/preference/12-allocation.md come from here.

import { test } from "node:test";
import assert from "node:assert/strict";
import { BY_H, BY_POP, DIVISOR, JL_POP, alabama, apportion, divisor, hamilton, quota, quotaViolations } from "../src/sim/apportionment.ts";

test("Example 1.1: populations sum to 100 000; the quotas at h = 36", () => {
  assert.equal(BY_POP.reduce((s, x) => s + x, 0), 100000);
  assert.deepEqual(quota(BY_POP, BY_H).map((q) => q.value.toFixed(3)), ["9.988", "9.064", "7.182", "5.260", "3.321", "1.185"]);
});

test("Example 1.1 at h = 36: Hamilton, Jefferson and Webster differ", () => {
  assert.deepEqual(hamilton(BY_POP, 36).seats, [10, 9, 7, 5, 4, 1]);
  assert.deepEqual(divisor("jefferson", BY_POP, 36).seats, [11, 9, 7, 5, 3, 1]);
  assert.deepEqual(divisor("webster", BY_POP, 36).seats, [10, 9, 8, 5, 3, 1]);
  for (const m of ["hamilton", ...DIVISOR] as const) assert.equal(apportion(m, BY_POP, 36).tie, false, m);
  // Jefferson gives the first state 11 seats on a quota of 9.988: above its quota rounded up.
  assert.deepEqual(quotaViolations(BY_POP, 36, divisor("jefferson", BY_POP, 36).seats), [{ state: 0, side: "upper" }]);
  assert.deepEqual(quotaViolations(BY_POP, 36, divisor("webster", BY_POP, 36).seats), []);
  assert.deepEqual(quotaViolations(BY_POP, 36, hamilton(BY_POP, 36).seats), []);
});

test("Balinski and Young, Proposition 3.1: the five traditional divisor methods give five different apportionments", () => {
  const out = DIVISOR.map((m) => divisor(m, BY_POP, 36).seats.join(","));
  assert.equal(new Set(out).size, 5);
  assert.deepEqual(divisor("adams", BY_POP, 36).seats, [10, 9, 7, 5, 3, 2]);
});

test("the Alabama paradox on Example 1.1: Hamilton takes a seat from state 5 when the house grows from 37 to 38", () => {
  assert.deepEqual(hamilton(BY_POP, 37).seats, [10, 9, 7, 6, 4, 1]);
  assert.deepEqual(hamilton(BY_POP, 38).seats, [10, 10, 8, 6, 3, 1]);
  const hits = alabama("hamilton", BY_POP, 6, 200);
  assert.deepEqual(hits.filter((x) => x.h >= 30 && x.h < 50), [
    { h: 37, state: 4, before: 4, after: 3 },
    { h: 44, state: 5, before: 2, after: 1 },
  ]);
  assert.equal(hits[0].h, 12);
  // The divisor methods hand out seats one at a time, so none of them can do this.
  for (const m of DIVISOR) assert.deepEqual(alabama(m, BY_POP, 6, 200), [], m);
  // Jefferson and Webster at the two house sizes, for the figure.
  assert.deepEqual(divisor("jefferson", BY_POP, 37).seats, [11, 10, 7, 5, 3, 1]);
  assert.deepEqual(divisor("webster", BY_POP, 37).seats, [10, 9, 8, 6, 3, 1]);
  assert.deepEqual(divisor("jefferson", BY_POP, 38).seats, [11, 10, 8, 5, 3, 1]);
  assert.deepEqual(divisor("webster", BY_POP, 38).seats, [10, 10, 8, 6, 3, 1]);
});

test("why state 5 loses: its remainder falls below the others' as h grows", () => {
  const r37 = quota(BY_POP, 37).map((q) => q.value - q.floor);
  const r38 = quota(BY_POP, 38).map((q) => q.value - q.floor);
  // At 37 seats, 35 go by rounding down and 2 by remainders; state 5 has the largest.
  assert.equal(quota(BY_POP, 37).reduce((s, q) => s + q.floor, 0), 35);
  assert.deepEqual(r37.map((x) => x.toFixed(3)), ["0.265", "0.316", "0.382", "0.406", "0.413", "0.218"]);
  // At 38 seats, still 35 go by rounding down, so 3 go by remainders; every
  // remainder grew by P_i/P, state 5's least among the five, and three now beat it.
  assert.equal(quota(BY_POP, 38).reduce((s, q) => s + q.floor, 0), 35);
  assert.deepEqual(r38.map((x) => x.toFixed(3)), ["0.543", "0.568", "0.581", "0.552", "0.506", "0.251"]);
  // The text: four states overtake state 5 (index 4), states 1 to 4.
  const overtake = [0, 1, 2, 3, 5].filter((i) => r37[i] < r37[4] && r38[i] > r38[4]);
  assert.deepEqual(overtake, [0, 1, 2, 3]);
});

test("Janson and Linusson's Figure 1: populations 53, 33, 14", () => {
  assert.deepEqual(hamilton(JL_POP, 10).seats, [5, 3, 2]);
  assert.deepEqual(hamilton(JL_POP, 11).seats, [6, 4, 1]);
});

test("Hamilton always stays within the quota; Jefferson never falls below it", () => {
  for (let h = 6; h < 200; h++) {
    assert.deepEqual(quotaViolations(BY_POP, h, hamilton(BY_POP, h).seats), [], `h=${h}`);
    assert.ok(quotaViolations(BY_POP, h, divisor("jefferson", BY_POP, h).seats).every((v) => v.side === "upper"), `h=${h}`);
  }
});

test("exercise: on 53, 33, 14 the divisor methods give 6, 3, 1 and then 6, 4, 1", () => {
  for (const m of ["jefferson", "webster"] as const) {
    assert.deepEqual(divisor(m, JL_POP, 10).seats, [6, 3, 1], m);
    assert.deepEqual(divisor(m, JL_POP, 11).seats, [6, 4, 1], m);
    assert.equal(divisor(m, JL_POP, 10).tie || divisor(m, JL_POP, 11).tie, false, m);
  }
  assert.deepEqual(quota(JL_POP, 10).map((q) => q.value.toFixed(2)), ["5.30", "3.30", "1.40"]);
  assert.deepEqual(quota(JL_POP, 11).map((q) => q.value.toFixed(2)), ["5.83", "3.63", "1.54"]);
  assert.deepEqual(quotaViolations(JL_POP, 10, [6, 3, 1]), []);
});
