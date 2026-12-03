// The bargaining chapter's numbers and claims (zh/preference/11-bargaining.md):
// the worked example of the review days, the four solutions that each keep three of
// Nash's four conditions, Rubinstein's shares and their limit, outside options, the
// vote-trading construction, and the exercises' answers.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MOOT, MOOT_CAPPED, MOOT_D, clip, contains, dictator, disagreement, symmetricProportional, finiteHorizon, hull, ideal, intersect,
  kalaiSmorodinsky, equalGainsE, limitShare, mapPoly, mapPt, mootDaysFromU1, mootU1, mootU2, nash,
  nashProduct, nashWithOutside, outcome, bills, periodShare, rubinstein, squeeze, swapPoly, swapPt,
  upper, weaklyPareto, weightedNash, type Affine, type Poly, type Pt, type Solution,
} from "../src/sim/bargaining.ts";

const close = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const closePt = (a: Pt, b: Pt, tol = 1e-6) => { close(a[0], b[0], tol); close(a[1], b[1], tol); };
const r2 = (x: number) => Math.round(x * 100) / 100;

// A seeded generator, so that every run checks the same sets.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}

// A random feasible set: the corner (0, 0) and a concave decreasing frontier.
function randomSet(r: () => number): Poly {
  const k = 1 + Math.floor(r() * 4);
  const slopes = Array.from({ length: k }, () => -Math.exp(3 * r() - 1.5)).sort((a, b) => b - a);
  let x = 0, y = 2 + 10 * r();
  const front: Pt[] = [[0, y]];
  for (const s of slopes) {
    const dx = Math.min(1 + 5 * r(), -y / s);
    x += dx; y = Math.max(0, y + s * dx);
    front.push([x, y]);
    if (y <= 0) break;
  }
  const poly: Poly = [[0, 0], [x, 0]];
  for (let i = front.length - 1; i >= 0; i--) if (!(front[i][1] === 0 && front[i][0] === x)) poly.push(front[i]);
  return poly;
}
// A random convex polygon that need not reach down to the axes: the hull of a few
// random points. On such sets "nothing better for both" is a real restriction.
function randomHull(r: () => number): Poly {
  for (;;) {
    const pts: Pt[] = Array.from({ length: 3 + Math.floor(r() * 5) }, () => [10 * r(), 10 * r()] as Pt);
    const H = hull(pts);
    if (H.length >= 3 && area(H) > 8) return H;
  }
}
// A disagreement point inside S with gains available to both.
function randomD(S: Poly, r: () => number): Pt {
  for (let k = 0; k < 500; k++) {
    const w = S.map(() => r() ** 3);
    const sw = w.reduce((a, b) => a + b, 0);
    const d: Pt = [0, 0];
    S.forEach((p, i) => { d[0] += (w[i] / sw) * p[0]; d[1] += (w[i] / sw) * p[1]; });
    if (contains(S, [d[0] + 0.2, d[1] + 0.2])) return d;
  }
  throw new Error("no disagreement point found");
}
const area = (S: Poly) => Math.abs(S.reduce((a, p, i) => { const q = S[(i + 1) % S.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const symmetric = (S: Poly) => intersect(S, swapPoly(S));

const ALL: Record<string, Solution> = {
  nash, kalaiSmorodinsky, disagreement, dictator1: dictator(0), equalGainsE, symmetricProportional,
};

// ---- The worked example ------------------------------------------------------------

test("the review-day example: the feasible set, the disagreement point, Nash's point", () => {
  assert.deepEqual([mootU1(0), mootU2(0)], [0, 12]);
  assert.deepEqual([mootU1(4), mootU2(4)], [8, 8]);
  assert.deepEqual([mootU1(12), mootU2(12)], [16, 0]);
  assert.deepEqual(MOOT_D, [6, 3]);
  const N = nash(MOOT, MOOT_D);
  closePt(N, [9.5, 6.5]);
  close(nashProduct(N, MOOT_D), 12.25);
  close(nashProduct([8, 8], MOOT_D), 10);
  // In days: 5.5 to replication, 6.5 to transactions.
  close(mootDaysFromU1(N[0]), 5.5);
  close(12 - mootDaysFromU1(N[0]), 6.5);
  // On the first edge (u2 = 12 - u1 / 2) the product peaks at u1 = 12, outside the edge.
  const g = (u1: number) => (u1 - 6) * (12 - u1 / 2 - 3);
  assert.ok(g(12) > g(11.9) && g(12) > g(12.1));
  // The midpoint rule: on the edge u1 + u2 = 16 the point is halfway between where the
  // edge meets u1 = 6 and u2 = 3, i.e. between (6, 10) and (13, 3).
  closePt(N, [(6 + 13) / 2, (10 + 3) / 2]);
});

test("a better disagreement point for transactions moves the agreement towards it", () => {
  const N = nash(MOOT, [6, 5]);
  closePt(N, [8.5, 7.5]);
  close(mootDaysFromU1(N[0]), 4.5);
  close(12 - mootDaysFromU1(N[0]), 7.5);
  // On the vertex: d = (6, 6) and d = (2, 4) both give (8, 8).
  closePt(nash(MOOT, [6, 6]), [8, 8]);
  closePt(nash(MOOT, [2, 4]), [8, 8]);
  // The vertex region: d1 <= d2 <= 4 + d1 / 2.
  for (const d of [[1, 3], [3, 5], [5, 6], [0, 2]] as Pt[]) closePt(nash(MOOT, d), [8, 8]);
  closePt(nash(MOOT, [5, 7]), [7.5, 8.25]);
});

test("Kalai-Smorodinsky on the example, and what the cap at seven days does", () => {
  assert.deepEqual(ideal(MOOT, MOOT_D), [13, 9]);
  closePt(kalaiSmorodinsky(MOOT, MOOT_D), [127 / 13, 81 / 13]);
  assert.deepEqual([r2(127 / 13), r2(81 / 13)], [9.77, 6.23]);
  // The cap: replication gets at most 7 days, u1 <= 11.
  assert.ok(MOOT_CAPPED.some((p) => p[0] === 11 && p[1] === 5));
  assert.deepEqual(ideal(MOOT_CAPPED, MOOT_D), [11, 9]);
  closePt(kalaiSmorodinsky(MOOT_CAPPED, MOOT_D), [101 / 11, 75 / 11]);
  assert.deepEqual([r2(101 / 11), r2(75 / 11)], [9.18, 6.82]);
  // The points removed were not chosen, and KS still moved: not IIA. Nash stays.
  assert.ok(contains(MOOT_CAPPED, kalaiSmorodinsky(MOOT, MOOT_D)));
  closePt(nash(MOOT_CAPPED, MOOT_D), [9.5, 6.5]);
  // KS days in the full set: u1 = 127/13 -> about 5.77 days for replication.
  close(r2(mootDaysFromU1(127 / 13)), 5.77);
});

test("the other solutions on the example", () => {
  closePt(dictator(0)(MOOT, MOOT_D), [13, 3]);
  closePt(dictator(1)(MOOT, MOOT_D), [6, 9]);
  closePt(disagreement(MOOT, MOOT_D), [6, 3]);
  closePt(equalGainsE(MOOT, MOOT_D), [9.5, 6.5]);
  closePt(symmetricProportional(MOOT, MOOT_D), [9.5, 6.5]);
  // Transactions measured in half-points (u2 doubled): Nash moves with the units,
  // Roth's equal-gains solution E does not and lands elsewhere in days.
  const m: Affine = { a: [1, 2], b: [0, 0] };
  const S2 = mapPoly(m, MOOT), d2 = mapPt(m, MOOT_D);
  closePt(nash(S2, d2), [9.5, 13]);
  const L = equalGainsE(S2, d2);
  closePt(L, [32 / 3, 32 / 3]);
  close(mootDaysFromU1(L[0]), 20 / 3);
  assert.deepEqual([r2(L[0]), r2(L[1] / 2)], [10.67, 5.33]);
});

test("the table of points: each solution on the example, in the original units and with u2 doubled", () => {
  const m: Affine = { a: [1, 2], b: [0, 0] };
  const S2 = mapPoly(m, MOOT), d2 = mapPt(m, MOOT_D);
  const days = (x: Pt) => r2(mootDaysFromU1(x[0]));
  const rows: Array<[Solution, number, number]> = [
    [nash, 5.5, 5.5],
    [disagreement, 3, 3],
    [dictator(0), 9, 9],
    [kalaiSmorodinsky, 5.77, 5.77],
    [equalGainsE, 5.5, 6.67],
  ];
  for (const [f, a, b] of rows) {
    assert.equal(days(f(MOOT, MOOT_D)), a);
    assert.equal(days(f(S2, d2)), b);
  }
});

test("an outside option matters only when it beats the agreement", () => {
  // The outside option is a pair: when the replication maintainer leaves, transactions
  // keeps its 3 days of the default queue, so e = (e1, 3), inside S and below the frontier.
  for (const e1 of [9, 10.5]) assert.ok(contains(MOOT, [e1, 3]) && e1 + 3 < 16);
  closePt(nashWithOutside(MOOT, MOOT_D, [9, 3]), [9.5, 6.5]);
  closePt(nashWithOutside(MOOT, MOOT_D, [9.5, 3]), [9.5, 6.5]);
  closePt(nashWithOutside(MOOT, MOOT_D, [10.5, 3]), [10.5, 5.5]);
  close(mootDaysFromU1(10.5), 6.5);
  closePt(nashWithOutside(MOOT, MOOT_D, [11, 3]), [11, 5]);
  // Moving the disagreement point instead by the same amount shifts the split by half.
  closePt(nash(MOOT, [7, 3]), [10, 6]);
});

// ---- Nash's four conditions, solution by solution ----------------------------------

type Checks = { invariant: boolean; symmetric: boolean; iia: boolean; pareto: boolean };

function check(f: Solution, seed: number, trials = 60): Checks {
  const r = rng(seed);
  const out: Checks = { invariant: true, symmetric: true, iia: true, pareto: true };
  for (let k = 0; k < trials; k++) {
    const S = k % 2 ? randomSet(r) : randomHull(r), d = randomD(S, r);
    const x = f(S, d);
    // Independence of the units: x_i -> a_i x_i + b_i.
    const m: Affine = { a: [0.3 + 3 * r(), 0.3 + 3 * r()], b: [10 * r() - 5, 10 * r() - 5] };
    const y = f(mapPoly(m, S), mapPt(m, d)), mx = mapPt(m, x);
    if (Math.abs(y[0] - mx[0]) > 1e-5 * (1 + Math.abs(mx[0])) || Math.abs(y[1] - mx[1]) > 1e-5 * (1 + Math.abs(mx[1]))) out.invariant = false;
    // Symmetry, on the symmetric part of S with d on the diagonal.
    const T = symmetric(S), c = Math.min(d[0], d[1]);
    if (contains(T, [c + 0.1, c + 0.1])) {
      const z = f(T, [c, c]);
      if (Math.abs(z[0] - z[1]) > 1e-6) out.symmetric = false;
    }
    // Independence of irrelevant alternatives: remove a part of S that does not hold
    // the solution (and keeps d).
    const ang = Math.PI / 2 * r();
    const a: Pt = [Math.cos(ang), Math.sin(ang)];
    const cut = Math.max(a[0] * x[0] + a[1] * x[1], a[0] * d[0] + a[1] * d[1]) + 0.5 * r();
    const U = clip(S, a, cut);
    const w = f(U, d);
    if (Math.abs(w[0] - x[0]) > 1e-6 || Math.abs(w[1] - x[1]) > 1e-6) out.iia = false;
    // Pareto optimality (weak): nothing in S is better for both.
    if (!weaklyPareto(S, x)) out.pareto = false;
  }
  return out;
}

test("Nash's solution meets all four conditions on random sets", () => {
  assert.deepEqual(check(nash, 1), { invariant: true, symmetric: true, iia: true, pareto: true });
});

test("dropping one condition: each other solution keeps exactly three (Roth's E for units)", () => {
  assert.deepEqual(check(disagreement, 2), { invariant: true, symmetric: true, iia: true, pareto: false });
  assert.deepEqual(check(dictator(0), 3), { invariant: true, symmetric: false, iia: true, pareto: true });
  assert.deepEqual(check(kalaiSmorodinsky, 4), { invariant: true, symmetric: true, iia: false, pareto: true });
  assert.deepEqual(check(equalGainsE, 5), { invariant: false, symmetric: true, iia: true, pareto: true });
});

test("Roth's symmetric proportional solution stops short of the frontier on his example; E does not", () => {
  // Roth 1979, Part II sec. C: S is the hull of (0, 0.25), (1.5, 0.5), (2, 0), (0, 0).
  const S = hull([[0, 0.25], [1.5, 0.5], [2, 0], [0, 0]]);
  closePt(symmetricProportional(S, [0, 0]), [0.3, 0.3]);
  assert.ok(!weaklyPareto(S, [0.3, 0.3]));
  // Roth's E goes on to (1.5, 0.5), where the smaller gain is 0.5.
  closePt(equalGainsE(S, [0, 0]), [1.5, 0.5]);
  // On sets that reach down to the axes the two coincide.
  const r = rng(13);
  for (let k = 0; k < 30; k++) {
    const T = randomSet(r), d = randomD(T, r);
    const a = symmetricProportional(T, d), b = equalGainsE(T, d);
    if (Math.abs(a[0] - d[0] - (a[1] - d[1])) < 1e-9 && weaklyPareto(T, a)) assert.ok(Math.min(b[0] - d[0], b[1] - d[1]) <= a[0] - d[0] + 1e-9);
  }
  const c = check(symmetricProportional, 6);
  assert.equal(c.invariant, false);
  assert.equal(c.pareto, false);
  assert.equal(c.symmetric, true);
  assert.equal(c.iia, true);
});

test("Roth's two examples: KS moves when the ideal point moves, Nash when the set grows", () => {
  // S inside the triangle x1 + x2 <= 2: Nash stays at (1, 1), KS goes to (4/3, 2/3).
  const A: Poly = [[0, 0], [2, 0], [0, 2]];
  const S = hull([[2, 0], [1, 1], [0, 1], [0, 0]]);
  closePt(nash(A, [0, 0]), [1, 1]);
  closePt(nash(S, [0, 0]), [1, 1]);
  assert.deepEqual(ideal(S, [0, 0]), [2, 1]);
  closePt(kalaiSmorodinsky(S, [0, 0]), [4 / 3, 2 / 3]);
  // T contains S2, both have ideal point (1, 1); player 2 gets less from Nash in T.
  const S2 = hull([[0, 0], [0, 1], [1, 0], [0.75, 0.75]]);
  const T = hull([[0, 0], [0, 1], [1, 0], [1, 0.7]]);
  for (const p of S2) assert.ok(contains(T, p));
  assert.deepEqual(ideal(S2, [0, 0]), ideal(T, [0, 0]));
  closePt(nash(S2, [0, 0]), [0.75, 0.75]);
  closePt(nash(T, [0, 0]), [1, 0.7]);
  closePt(kalaiSmorodinsky(S2, [0, 0]), [0.75, 0.75]);
  closePt(kalaiSmorodinsky(T, [0, 0]), [10 / 13, 10 / 13]);
});

test("the dictatorship on a symmetric set picks an unequal point", () => {
  const S: Poly = [[0, 0], [2, 0], [0, 2]];
  closePt(dictator(0)(S, [0, 0]), [2, 0]);
  closePt(nash(S, [0, 0]), [1, 1]);
  closePt(kalaiSmorodinsky(S, [0, 0]), [1, 1]);
  closePt(equalGainsE(S, [0, 0]), [1, 1]);
});

test("the proof's steps: normalization, the triangle, and the line x1 + x2 = 2", () => {
  const r = rng(7);
  for (let k = 0; k < 40; k++) {
    const S = randomSet(r), d = randomD(S, r);
    const z = nash(S, d);
    // The affine map sending d to (0, 0) and z to (1, 1).
    const m: Affine = { a: [1 / (z[0] - d[0]), 1 / (z[1] - d[1])], b: [-d[0] / (z[0] - d[0]), -d[1] / (z[1] - d[1])] };
    const S1 = mapPoly(m, S);
    closePt(mapPt(m, d), [0, 0]);
    closePt(mapPt(m, z), [1, 1]);
    // Every point of the normalized set has x1 + x2 <= 2.
    for (const p of upper(S1, [0, 0])) assert.ok(p[0] + p[1] <= 2 + 1e-6);
    for (const p of S1) assert.ok(p[0] + p[1] <= 2 + 1e-6);
    // The symmetric triangle {x1 + x2 <= 2, x >= -K} holds S1, and Nash gives (1, 1) on it.
    const K = 1 + Math.max(...S1.map((p) => Math.max(-p[0], -p[1])));
    const A: Poly = [[-K, -K], [2 + K, -K], [-K, 2 + K]];
    for (const p of S1) assert.ok(contains(A, p));
    closePt(nash(A, [0, 0]), [1, 1]);
  }
});

test("the weighted form: dropping symmetry gives the weighted Nash products", () => {
  const pie: Poly = [[0, 0], [1, 0], [0, 1]];
  closePt(weightedNash(pie, [0, 0], 1, 1), [0.5, 0.5], 1e-6);
  closePt(weightedNash(pie, [0, 0], 2, 1), [2 / 3, 1 / 3], 1e-6);
  // Invariant, IIA and Pareto still hold for a fixed weight.
  const f: Solution = (S, d) => weightedNash(S, d, 2, 1);
  const c = check(f, 9, 25);
  assert.deepEqual(c, { invariant: true, symmetric: false, iia: true, pareto: true });
});

// ---- Rubinstein's alternating offers -----------------------------------------------

test("Rubinstein's shares: the table of the text", () => {
  const rows: Array<[number, number, number, number]> = [
    // d1, d2, player 1's share as proposer, as responder (rounded)
    [0.5, 0.5, 0.667, 0.333],
    [0.9, 0.9, 0.526, 0.474],
    [0.99, 0.99, 0.503, 0.497],
    [0.9, 0.8, 0.714, 0.643],
    [0.8, 0.9, 0.357, 0.286],
  ];
  for (const [d1, d2, x, y] of rows) {
    const s = rubinstein(d1, d2);
    close(Math.round(s.x * 1000) / 1000, x, 1e-12);
    close(Math.round(s.y * 1000) / 1000, y, 1e-12);
  }
  // Rubinstein's own special cases.
  close(rubinstein(0.7, 0).x, 1);
  close(rubinstein(0, 0.7).x, 1 - 0.7);
  for (const dl of [0.1, 0.5, 0.9, 0.999]) {
    close(rubinstein(dl, dl).x, 1 / (1 + dl));
    assert.ok(rubinstein(dl, dl).x > 0.5);
  }
  assert.throws(() => rubinstein(1, 1));
  assert.throws(() => rubinstein(0, 0));
});

test("stationarity: each side is indifferent between accepting and waiting one round", () => {
  for (const [d1, d2] of [[0.9, 0.8], [0.5, 0.95], [0.99, 0.9]]) {
    const { x, y } = rubinstein(d1, d2);
    close(1 - x, d2 * (1 - y));
    close(y, d1 * x);
  }
});

test("the closed form agrees with the cut-off game and with the squeezed bounds", () => {
  for (const [d1, d2] of [[0.9, 0.8], [0.5, 0.5], [0.95, 0.99]]) {
    const x = rubinstein(d1, d2).x;
    close(finiteHorizon(d1, d2, 2001), x, 1e-9);
    close(finiteHorizon(d1, d2, 2000), x, 1e-9);
    const b = squeeze(d1, d2, 2000);
    close(b.lo, x, 1e-9);
    close(b.hi, x, 1e-9);
  }
  // Short horizons: two rounds give player 1 exactly 1 - d2, three rounds 1 - d2 (1 - d1).
  close(finiteHorizon(0.9, 0.8, 1), 1);
  close(finiteHorizon(0.9, 0.8, 2), 1 - 0.8);
  close(finiteHorizon(0.9, 0.8, 3), 1 - 0.8 * (1 - 0.9));
  // The text's example: 0.2 with two rounds, 0.92 with three; longer games swing to either
  // side of x* = 0.714 and come closer to it with every round.
  assert.deepEqual([2, 3, 4, 5].map((T) => Math.round(finiteHorizon(0.9, 0.8, T) * 1000) / 1000), [0.2, 0.92, 0.344, 0.862]);
  const xs = rubinstein(0.9, 0.8).x;
  for (let T = 2; T < 60; T++) {
    const e = (k: number) => finiteHorizon(0.9, 0.8, k) - xs;
    assert.ok(e(T) * e(T + 1) < 0 && Math.abs(e(T + 2)) < Math.abs(e(T)));
  }
});

test("patience and moving first decide together: the less patient first mover can get more", () => {
  // The share rises with one's own discount factor and falls with the other's.
  for (let a = 0.1; a < 0.95; a += 0.1) {
    assert.ok(rubinstein(a + 0.04, 0.6).x > rubinstein(a, 0.6).x);
    assert.ok(rubinstein(0.6, a + 0.04).x < rubinstein(0.6, a).x);
  }
  // delta1 = 0.5 < delta2 = 0.55, yet player 1, proposing first, gets 0.45 / 0.725.
  const { x } = rubinstein(0.5, 0.55);
  close(x, 0.45 / 0.725);
  assert.equal(Math.round(x * 1000) / 1000, 0.621);
  assert.ok(x > 0.5);
  // With delta1 >= delta2 the first mover always gets more than half.
  for (const [d1, d2] of [[0.9, 0.8], [0.6, 0.6], [0.99, 0.2]]) assert.ok(rubinstein(d1, d2).x > 0.5);
});

test("short periods: the share tends to rho2 / (rho1 + rho2), the weighted Nash point", () => {
  assert.equal(limitShare(1, 2), 2 / 3);
  assert.deepEqual([1, 0.1, 0.01].map((t) => Math.round(periodShare(1, 2, t) * 1000) / 1000), [0.91, 0.699, 0.67]);
  close(periodShare(1, 2, 1e-6), 2 / 3, 1e-5);
  close(periodShare(1, 1, 1e-6), 0.5, 1e-5);
  // The weighted Nash point on the pie with weights 1/rho1, 1/rho2 and impasse (0, 0).
  const pie: Poly = [[0, 0], [1, 0], [0, 1]];
  closePt(weightedNash(pie, [0, 0], 1 / 1, 1 / 2), [2 / 3, 1 / 3], 1e-6);
});

// ---- Vote trading --------------------------------------------------------------------

test("the vote-trading construction", () => {
  const B = bills();
  assert.equal(B.length, 6);
  for (const b of B) assert.equal(b.gains[0] + b.gains[1] + b.gains[2], -1);
  const none = outcome([]);
  assert.deepEqual(none.passed, [false, false, false, false, false, false]);
  assert.deepEqual(none.payoff, [0, 0, 0]);
  assert.deepEqual(outcome([[0, 1]]).payoff, [3, 3, -8]);
  assert.deepEqual(outcome([[0, 1], [1, 2]]).payoff, [-5, 6, -5]);
  assert.deepEqual(outcome([[0, 1], [1, 2], [0, 2]]).payoff, [-2, -2, -2]);
  // Whatever has been traded already, a new trade gives its two parties +3 each and
  // the third -8: every trade pays for those who make it.
  const pairs: Array<[number, number]> = [[0, 1], [1, 2], [0, 2]];
  for (let mask = 0; mask < 8; mask++) {
    const done = pairs.filter((_, i) => mask & (1 << i));
    for (const p of pairs) {
      if (done.includes(p)) continue;
      const before = outcome(done).payoff, after = outcome([...done, p]).payoff;
      const k = 3 - p[0] - p[1];
      assert.equal(after[p[0]] - before[p[0]], 3);
      assert.equal(after[p[1]] - before[p[1]], 3);
      assert.equal(after[k] - before[k], -8);
    }
  }
  // A vote on the whole package against nothing at all: all three vote no.
  const all = outcome(pairs).payoff;
  assert.equal(all.filter((v) => v > 0).length, 0);
});

// ---- Every solution is a point of S+ -------------------------------------------------

test("every solution returns a point of S+", () => {
  const r = rng(11);
  for (let k = 0; k < 40; k++) {
    const S = randomSet(r), d = randomD(S, r);
    for (const [name, f] of Object.entries(ALL)) {
      const x = f(S, d);
      assert.ok(contains(S, x, 1e-6), name);
      assert.ok(x[0] >= d[0] - 1e-9 && x[1] >= d[1] - 1e-9, name);
    }
    // Exchanging the parties exchanges Nash's point.
    closePt(nash(swapPoly(S), swapPt(d)), swapPt(nash(S, d)));
  }
});

// ---- The rest of the chapter's numbers -------------------------------------------------

test("an outside option mistaken for the disagreement point overstates the share", () => {
  // e1 = 9 is worth 5 days inside Moot; below the 9.5 of the agreement.
  close(mootDaysFromU1(9), 5);
  const wrong = nash(MOOT, [10.5, 3]);
  closePt(wrong, [11.75, 4.25]);
  close(mootDaysFromU1(wrong[0]), 7.75);
  close(mootDaysFromU1(wrong[0]) - mootDaysFromU1(nashWithOutside(MOOT, MOOT_D, [10.5, 0])[0]), 1.25);
});

test("the interests example: an ordering that gives transactions one more enlarges S", () => {
  const S: Poly = [[0, 0], [16, 0], [16, 1], [8, 9], [0, 13]];
  // Every split r gives (u1(r), u2(r) + 1).
  for (let r = 0; r <= 12; r += 0.5) assert.ok(contains(S, [mootU1(r), mootU2(r) + 1]));
  const N = nash(S, MOOT_D);
  closePt(N, [10, 7]);
  close(mootDaysFromU1(N[0]), 6);
  assert.ok(N[0] > 9.5 && N[1] > 6.5);
});

test("the table of bills is the construction of the sim, row by row", () => {
  // Rows of the chapter's table: (甲, 乙, 丙).
  const table = [[4, -1, -4], [-1, 4, -4], [-4, 4, -1], [-4, -1, 4], [4, -4, -1], [-1, -4, 4]];
  assert.deepEqual(bills().map((b) => b.gains), table);
  // The second trade (乙 with 丙) passes 乙's second bill and 丙's first.
  const one = outcome([[0, 1]]).passed, two = outcome([[0, 1], [1, 2]]).passed;
  assert.deepEqual(two.map((v, i) => v && !one[i]), [false, false, true, true, false, false]);
});

test("exercise: changing units moves the symmetric proportional solution but not Nash", () => {
  const S: Poly = [[0, 0], [10, 0], [0, 10]];
  const d: Pt = [2, 5];
  closePt(nash(S, d), [3.5, 6.5]);
  closePt(symmetricProportional(S, d), [3.5, 6.5]);
  const m: Affine = { a: [1, 2], b: [0, 0] };
  const S2 = mapPoly(m, S), d2 = mapPt(m, d);
  assert.deepEqual(d2, [2, 10]);
  closePt(nash(S2, d2), [3.5, 13]);
  closePt(symmetricProportional(S2, d2), [4, 12]);
  closePt(equalGainsE(S2, d2), [4, 12]);
});

test("exercise: who is in more of a hurry", () => {
  const a = rubinstein(0.95, 0.95);
  assert.equal(Math.round(a.x * 1000) / 1000, 0.513);
  assert.equal(Math.round((1 - a.x) * 1000) / 1000, 0.487);
  assert.equal(Math.round(a.y * 1000) / 1000, 0.487);
  const b = rubinstein(0.95, 0.9);
  assert.equal(Math.round(b.x * 1000) / 1000, 0.69);
  assert.equal(Math.round((1 - b.x) * 1000) / 1000, 0.31);
  assert.equal(Math.round(b.y * 1000) / 1000, 0.655);
  // 1 - x* = d2 (1 - d1) / (1 - d1 d2), increasing in d2 when d1 < 1.
  for (const [d1, d2] of [[0.95, 0.9], [0.5, 0.3]]) close(1 - rubinstein(d1, d2).x, (d2 * (1 - d1)) / (1 - d1 * d2));
  for (let d2 = 0.1; d2 < 0.99; d2 += 0.1) assert.ok(rubinstein(0.95, d2).x > rubinstein(0.95, d2 + 0.05).x);
});

test("exercise: the package vote", () => {
  const pairs: Array<[number, number]> = [[0, 1], [1, 2], [0, 2]];
  const yes = (p: number[]) => p.filter((v) => v > 0).length;
  assert.equal(yes(outcome(pairs).payoff), 0);
  assert.equal(yes(outcome([[0, 1]]).payoff), 2);
  // After the first two trades the package already fails, 1 vote to 2.
  assert.deepEqual(outcome([[0, 1], [1, 2]]).payoff, [-5, 6, -5]);
  assert.equal(yes(outcome([[0, 1], [1, 2]]).payoff), 1);
  // Whether a pair's bills pass depends on that pair alone.
  for (let mask = 0; mask < 8; mask++) {
    const done = pairs.filter((_, i) => mask & (1 << i));
    const passed = outcome(done).passed;
    pairs.forEach((p, i) => {
      const traded = done.includes(p);
      assert.equal(passed[2 * i], traded);
      assert.equal(passed[2 * i + 1], traded);
    });
  }
});
