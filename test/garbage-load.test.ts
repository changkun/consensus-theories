// Tests of chapter 26's runs of the garbage can model (src/sim/garbage-load.ts):
// every count the chapter quotes, with its tie counts, so that a change to
// src/sim/garbage-can.ts that moves them fails here.

import { test } from "node:test";
import assert from "node:assert/strict";
import { crowding, doubled, loadPairs, reverseChoices, scaledExample, solutionSweep, tieFreePairs, totals } from "../src/sim/garbage-load.ts";
import { run, workedExample, articleConfig, organizations, ENTRY_CONDITIONS, PERIODS } from "../src/sim/garbage-can.ts";

const pick = (t: ReturnType<typeof totals>) => [t.resolution, t.oversight, t.flight, t.unsolved, t.runsWithTies, t.ties];

test("one copy of the scaled example is chapter 19's worked example", () => {
  const a = run(scaledExample(1)), b = run(workedExample());
  assert.deepEqual(a.decisions, b.decisions);
  assert.deepEqual(a.ties, b.ties);
});

test("more choices and problems on the same two decision makers (six periods, coefficient 0.5)", () => {
  // [resolution, oversight, flight, unsolved, runs with ties, ties]
  assert.deepEqual(pick(totals([scaledExample(1)])), [1, 1, 1, 0, 1, 1]);
  assert.deepEqual(pick(totals([scaledExample(2)])), [0, 3, 2, 8, 1, 30]);
  assert.deepEqual(pick(totals([scaledExample(3)])), [0, 6, 2, 12, 1, 42]);
  // Problems that reach only the choices of their own copy.
  assert.deepEqual(pick(totals([scaledExample(2, { blocked: true })])), [1, 1, 3, 4, 1, 7]);
  assert.deepEqual(pick(totals([scaledExample(3, { blocked: true })])), [1, 1, 5, 8, 1, 7]);
  // In the open runs every problem sits on the same choice in every period.
  for (const k of [2, 3]) for (const per of run(scaledExample(k)).periods) {
    const on = per.problem.filter((x) => x >= 0);
    assert.ok(new Set(on).size <= 1);
  }
});

test("solutions as the coefficient: 0.6 against 0.9 over the 108 runs of each load", () => {
  assert.deepEqual(pick(solutionSweep(0, 0.6)), [538, 262, 221, 968, 22, 115]);
  assert.deepEqual(pick(solutionSweep(0, 0.9)), [588, 268, 181, 877, 15, 39]);
  assert.deepEqual(pick(solutionSweep(1, 0.6)), [311, 209, 442, 1386, 53, 2132]);
  assert.deepEqual(pick(solutionSweep(1, 0.9)), [517, 210, 287, 971, 7, 13]);
  assert.deepEqual(pick(solutionSweep(2, 0.6)), [352, 163, 403, 1537, 59, 1839]);
  assert.deepEqual(pick(solutionSweep(2, 0.9)), [423, 175, 375, 1151, 38, 1552]);
});

test("two copies on the same decision makers against the two copies run alone", () => {
  const L = doubled(0), M = doubled(1), H = doubled(2);
  assert.deepEqual(pick(L.doubled), [833, 482, 673, 2067, 98, 6133]);
  assert.deepEqual(pick(L.halves), [1076, 524, 442, 1936, 44, 230]);
  assert.deepEqual(pick(M.doubled), [361, 359, 1045, 3591, 86, 6311]);
  assert.deepEqual(pick(M.halves), [622, 418, 884, 2772, 106, 4264]);
  assert.deepEqual(pick(H.doubled), [401, 322, 992, 3570, 86, 7043]);
  assert.deepEqual(pick(H.halves), [704, 326, 806, 3074, 118, 3678]);
  // Without ties in any of the three runs, the copies barely interact.
  assert.deepEqual([L.tieFree, L.tieFreeAdditive, M.tieFree, M.tieFreeAdditive, H.tieFree, H.tieFreeAdditive], [6, 0, 22, 22, 22, 22]);
  // At light load the six tie-free pairs differ by one choice each: one more made by flight.
  assert.deepEqual(L.tieFreeDelta, { resolution: 0, oversight: -4, flight: 6, unsolved: 0 });
});

test("solutions as the coefficient: the same direction without ties and with the choices numbered in reverse", () => {
  // Pairs of runs (same organization and entry orders) in which neither run has a tie.
  const pairs = (l: 0 | 1 | 2, a: number, b: number) => { const t = tieFreePairs(l, a, b); return [t.pairs, ...pick(t.from).slice(0, 4), ...pick(t.to).slice(0, 4)]; };
  assert.deepEqual(pairs(0, 0.6, 0.9), [79, 409, 181, 152, 722, 449, 186, 123, 648]);
  assert.deepEqual(pairs(1, 0.6, 0.9), [52, 112, 91, 233, 777, 144, 94, 225, 712]);
  assert.deepEqual(pairs(2, 0.6, 0.9), [46, 21, 41, 316, 893, 57, 48, 296, 724]);
  // Ties settled for the highest-numbered choice instead.
  assert.deepEqual(pick(solutionSweep(0, 0.6, true)), [537, 258, 225, 970, 22, 90]);
  assert.deepEqual(pick(solutionSweep(0, 0.9, true)), [589, 269, 180, 869, 15, 39]);
  assert.deepEqual(pick(solutionSweep(1, 0.6, true)), [276, 209, 473, 1494, 53, 875]);
  assert.deepEqual(pick(solutionSweep(1, 0.9, true)), [517, 210, 287, 971, 7, 11]);
  assert.deepEqual(pick(solutionSweep(2, 0.6, true)), [350, 163, 405, 1541, 59, 1837]);
  assert.deepEqual(pick(solutionSweep(2, 0.9, true)), [423, 175, 375, 1151, 38, 1555]);
});

test("solutions as the coefficient: the effect is not monotone", () => {
  // Totals over the 108 runs of each load at five coefficients.
  const sweep = (l: 0 | 1 | 2) => [0.3, 0.45, 0.6, 0.75, 0.9].map((c) => pick(solutionSweep(l, c)));
  const M = sweep(1);
  // Moderate load, 0.45 to 0.6: fewer resolutions, more flight.
  assert.deepEqual(M[1], [361, 184, 385, 1499, 35, 1548]);
  assert.deepEqual(M[2], [311, 209, 442, 1386, 53, 2132]);
  // Unsolved problems fall at every step, at every load.
  assert.deepEqual(M.map((r) => r[3]), [1742, 1499, 1386, 1044, 971]);
  assert.deepEqual(sweep(0).map((r) => r[3]), [1303, 1002, 968, 908, 877]);
  assert.deepEqual(sweep(2).map((r) => r[3]), [2034, 1737, 1537, 1423, 1151]);
  // Without ties the moderate step goes the other way, and the light step from 0.75 to 0.9 leaves one more problem unsolved per 100.
  const t = tieFreePairs(1, 0.45, 0.6);
  assert.deepEqual([t.pairs, t.from.resolution, t.to.resolution, t.from.flight, t.to.flight], [51, 77, 106, 242, 233]);
  const u = tieFreePairs(0, 0.75, 0.9);
  assert.deepEqual([u.pairs, u.from.unsolved, u.to.unsolved], [86, 696, 703]);
});

test("two copies on the same decision makers: the direction with the choices numbered in reverse, and where the decision makers sit", () => {
  const L = doubled(0, true), M = doubled(1, true), H = doubled(2, true);
  assert.deepEqual([L.halves.resolution, L.doubled.resolution, M.halves.resolution, M.doubled.resolution, H.halves.resolution, H.doubled.resolution], [1074, 790, 552, 344, 700, 400]);
  assert.deepEqual([L.tieFree, L.tieFreeAdditive, M.tieFree, M.tieFreeAdditive, H.tieFree, H.tieFreeAdditive], [6, 0, 22, 22, 22, 22]);
  // Periods in which both copies have an active choice, and those in which every decision maker at work is in one copy.
  const c = [0, 1, 2].map((l) => crowding(l as 0 | 1 | 2));
  assert.deepEqual(c.map((x) => [x.withTies.periods, x.withTies.oneCopy, x.tieFree.periods, x.tieFree.oneCopy]), [[1021, 376, 200, 0], [1477, 897, 440, 90], [1492, 936, 440, 54]]);
});

test("numbering the choices in reverse relabels them: a run without ties gives the same counts", () => {
  // The energy sums XR and XS may differ in the last bit, since they are added up in another order.
  const key = (r: ReturnType<typeof run>) => JSON.stringify([r.styles, Object.entries(r.stats).map(([k, v]) => [k, Math.round(v * 1e6) / 1e6])]);
  let checked = 0;
  for (const o of organizations()) for (const [c, p] of ENTRY_CONDITIONS) for (const coef of [0.6, 0.9]) {
    const cfg = { ...articleConfig(o, c, p), solution: new Array(PERIODS).fill(coef) };
    const a = run(cfg);
    if (a.ties.search + a.ties.decision > 0) continue;
    const b = run(reverseChoices(cfg));
    assert.equal(b.ties.search + b.ties.decision, 0);
    assert.equal(key(b), key(a));
    checked++;
  }
  assert.ok(checked > 300);
});

test("a heavier net load, organization by organization without ties", () => {
  const f = (a: 0 | 1 | 2, b: 0 | 1 | 2) => { const t = loadPairs(a, b); return [t.pairs, t.from.resolution, t.to.resolution, t.from.flight, t.to.flight, t.from.unsolved, t.to.unsolved]; };
  assert.deepEqual(f(0, 1), [46, 139, 89, 140, 205, 640, 717]);
  assert.deepEqual(f(1, 2), [35, 31, 10, 226, 235, 614, 688]);
  // Totals over all 108 runs of each load at the article's coefficient, numbered as given and in reverse.
  assert.deepEqual([0, 1, 2].map((l) => solutionSweep(l as 0 | 1 | 2, 0.6, true).unsolved), [970, 1494, 1541]);
});

test("the scaled example with the choices numbered in reverse: still no problem solved", () => {
  for (const d of [2, 3]) {
    const r = run(reverseChoices(scaledExample(d)));
    assert.equal(r.styles.resolution, 0);
    assert.equal(r.stats.KW, 4 * d);
  }
});
