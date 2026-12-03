// Repeated averaging (src/sim/opinion.ts): the chapter's four-person example
// by hand, Golub and Jackson's examples and families, the switch-off cases,
// Hegselmann and Krause's deterministic runs, the sweep the figure draws, and
// the exercise answers.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  aperiodic, clusters, completeEdges, degrees, dot, equalWeights, EXAMPLE_EDGES, EXAMPLE_T, EXAMPLE_X0,
  exampleWithSelfWeight, GJ_EXAMPLE1, GJ_EXAMPLE2, GJ_EXAMPLE2_PERIODIC, gjExample3, gjExample3Centre, HK_BLOCKS,
  HK_SWEEP, hkRun, hkStep, hkSweep, influence, isStochastic, iterate, limitSd, mean, overlap, period, regularProfile,
  ringEdges, SIX, splitPeriods, spread, starCentre, starEdges, starRingCentre, starRingEdges, stronglyConnected,
  SWEEP_EPS, sweepHistogram, uniformProfile, type Mat,
} from "../src/sim/opinion.ts";

const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} vs ${b}`);
const nearVec = (a: number[], b: number[], tol = 1e-9) => a.forEach((v, i) => near(v, b[i], tol));
const r3 = (x: number) => Math.round(x * 1000) / 1000;

test("the four-person example: weights, two rounds by hand, the limit", () => {
  const T = EXAMPLE_T;
  assert.ok(isStochastic(T));
  nearVec(T[0], [1 / 4, 1 / 4, 1 / 4, 1 / 4]);
  nearVec(T[1], [1 / 3, 1 / 3, 1 / 3, 0]);
  nearVec(T[2], [1 / 3, 1 / 3, 1 / 3, 0]);
  nearVec(T[3], [1 / 2, 0, 0, 1 / 2]);
  const x = iterate(T, EXAMPLE_X0, 80);
  nearVec(x[1], [11.25, 9, 9, 12]);
  nearVec(x[2], [10.3125, 9.75, 9.75, 11.625]);
  const s = influence(T);
  nearVec(s, [1 / 3, 1 / 4, 1 / 4, 1 / 6]);
  // influence is proportional to degree (self included): 4, 3, 3, 2 out of 12
  nearVec(degrees(4, EXAMPLE_EDGES), [4, 3, 3, 2]);
  near(dot(s, EXAMPLE_X0), 10.25);
  near(mean(EXAMPLE_X0), 11.25);
  nearVec(x[80], [10.25, 10.25, 10.25, 10.25], 1e-9);
  // s . x(t) stays 10.25 every round
  for (const xt of x) near(dot(s, xt), 10.25);
  // variance of the limit: sum s^2 = 38/144, against 36/144 for the plain average
  near(limitSd(s) ** 2, 38 / 144);
  near(limitSd([1 / 4, 1 / 4, 1 / 4, 1 / 4]) ** 2, 36 / 144);
  // the spread shrinks at least by the factor 1 - gamma each round
  near(overlap(T), 1 / 3);
  for (let t = 0; t < 20; t++) assert.ok(spread(x[t + 1]) <= (1 - overlap(T)) * spread(x[t]) + 1e-12);
  assert.equal(spread(x[0]), 12);
  near(spread(x[1]), 3);
});

test("person 1's self-weight moves the consensus (the figure's slider)", () => {
  nearVec(exampleWithSelfWeight(1 / 4)[0], EXAMPLE_T[0]);
  const s = influence(exampleWithSelfWeight(0.7));
  assert.ok(s[0] > 1 / 3);
  // the limit of the iteration is the eigenvector's weighted average
  const T = exampleWithSelfWeight(0.7);
  const x = iterate(T, EXAMPLE_X0, 400);
  near(x[400][0], dot(s, EXAMPLE_X0), 1e-9);
});

test("Golub and Jackson's Examples 1 and 2 and the periodic variant", () => {
  assert.ok(stronglyConnected(GJ_EXAMPLE1));
  assert.equal(period(GJ_EXAMPLE1), 2);
  const flip = iterate(GJ_EXAMPLE1, [0, 1], 5);
  assert.deepEqual(flip, [[0, 1], [1, 0], [0, 1], [1, 0], [0, 1], [1, 0]]);
  assert.equal(period(GJ_EXAMPLE2), 1);
  assert.ok(aperiodic(GJ_EXAMPLE2));
  nearVec(influence(GJ_EXAMPLE2), [2 / 5, 2 / 5, 1 / 5]);
  const x = iterate(GJ_EXAMPLE2, [1, 0, 0], 300);
  nearVec(x[300], [2 / 5, 2 / 5, 2 / 5], 1e-9);
  assert.equal(period(GJ_EXAMPLE2_PERIODIC), 2);
  const y = iterate(GJ_EXAMPLE2_PERIODIC, [1, 0, 0], 301);
  assert.ok(Math.abs(y[300][0] - y[301][0]) > 0.1); // keeps oscillating
  // the exercise's start: (1, 0, 0) -> (0, 1, 1) -> (1, 0, 0)
  assert.deepEqual(y.slice(0, 3), [[1, 0, 0], [0, 1, 1], [1, 0, 0]]);
});

test("Hegselmann and Krause's two blocks: not strongly connected, two limits", () => {
  assert.equal(stronglyConnected(HK_BLOCKS), false);
  const x = iterate(HK_BLOCKS, [0, 1, 0, 1], 200)[200];
  near(x[0], x[1]); near(x[2], x[3]);
  near(x[0], 0.6); // s = (2/5, 3/5) in the first block
  near(x[2], 0.6); // s = (2/5, 3/5) in the second block as well
  const z = iterate(HK_BLOCKS, [0, 0, 1, 1], 200)[200];
  assert.ok(Math.abs(z[0] - z[3]) > 0.9);
});

test("every network the figure offers: strongly connected and aperiodic, or a named switch-off case", () => {
  const nets: Record<string, Mat> = {
    example: EXAMPLE_T, star: equalWeights(5, starEdges(5)), ring: equalWeights(5, ringEdges(5)),
    complete: equalWeights(5, completeEdges(5)), leader: gjExample3(5, 0.2, 0.6),
  };
  for (const [k, T] of Object.entries(nets)) {
    assert.ok(isStochastic(T), k);
    assert.ok(aperiodic(T), k);
  }
  // without self-loops a star is bipartite: period 2
  assert.equal(period(equalWeights(5, starEdges(5), false)), 2);
  assert.equal(period(equalWeights(4, ringEdges(4), false)), 2);
  assert.equal(period(equalWeights(5, ringEdges(5), false)), 1); // an odd ring is not bipartite
});

test("a wise family and two that are not, by influence and by the spread of the limit", () => {
  const rows = [5, 10, 100, 1000].map((n) => {
    const ring = influence(equalWeights(n, ringEdges(n)));
    const star = influence(equalWeights(n, starEdges(n)));
    const lead = influence(gjExample3(n, 0.2, 0.6));
    return { n, ring: [Math.max(...ring), limitSd(ring)], star: [Math.max(...star), limitSd(star)], lead: [Math.max(...lead), limitSd(lead)] };
  });
  for (const r of rows) {
    near(r.ring[0], 1 / r.n, 1e-9);
    near(r.ring[1], Math.sqrt(1 / r.n), 1e-9);
    near(r.star[0], starCentre(r.n), 1e-9);
    near(r.lead[0], 2 / 3, 1e-9);
  }
  assert.deepEqual(rows.map((r) => r3(r.star[0])), [0.385, 0.357, 0.336, 0.334]);
  assert.deepEqual(rows.map((r) => r3(r.star[1])), [0.493, 0.416, 0.342, 0.334]);
  assert.deepEqual(rows.map((r) => r3(r.ring[1])), [0.447, 0.316, 0.1, 0.032]);
  assert.deepEqual(rows.map((r) => r3(r.lead[1])), [0.687, 0.676, 0.668, 0.667]);
  near(gjExample3Centre(0.2, 0.6), 2 / 3);
  // Golub and Jackson's formula for every n, delta, eta
  for (const [n, d, e] of [[3, 0.1, 0.5], [7, 0.5, 0.2], [12, 0.9, 0.9]]) {
    near(influence(gjExample3(n, d, e))[0], gjExample3Centre(d, e), 1e-9);
  }
});

test("the Moot case: five maintainers, one heavily weighted (delta = 0.2, 1 - eta = 0.4)", () => {
  const s = influence(gjExample3(5, 0.2, 0.6));
  nearVec(s, [2 / 3, 1 / 12, 1 / 12, 1 / 12, 1 / 12]);
  near(limitSd(s) ** 2, 68 / 144);
  assert.equal(r3(limitSd(s)), 0.687);
  assert.equal(r3(limitSd([0.2, 0.2, 0.2, 0.2, 0.2])), 0.447);
  // as accurate as the plain average of 144/68 = 2.1 independent estimates
  assert.equal(Math.round((144 / 68) * 10) / 10, 2.1);
});

test("exercise: Example 2 by the eigenvector equations; the star with a ring among the leaves", () => {
  // s = sT: s1 = s2, s2 = s1/2 + s3, s3 = s1/2, sum 1  ->  (2/5, 2/5, 1/5)
  const s = influence(GJ_EXAMPLE2);
  near(s[0], s[1]); near(s[1], s[0] / 2 + s[2]); near(s[2], s[0] / 2);
  for (const n of [5, 10, 100]) {
    near(influence(equalWeights(n, starEdges(n)))[0], n / (3 * n - 2), 1e-9);
    near(influence(equalWeights(n, starRingEdges(n)))[0], n / (5 * n - 4), 1e-9);
    near(starRingCentre(n), n / (5 * n - 4));
  }
  near(starRingCentre(1e9), 1 / 5, 1e-6);
  near(starCentre(1e9), 1 / 3, 1e-6);
});

test("bounded confidence: the six-opinion hand example", () => {
  const eps = 0.32;
  const run = hkRun(SIX, eps);
  nearVec(run.path[1], [0.1, 0.2, 0.4, 0.6, 0.8, 0.9]);
  nearVec(run.path[2], [7 / 30, 7 / 30, 13 / 40, 27 / 40, 23 / 30, 23 / 30]);
  assert.deepEqual(run.path[2].map(r3), [0.233, 0.233, 0.325, 0.675, 0.767, 0.767]); // the table's row 2
  nearVec(run.path[3], [19 / 72, 19 / 72, 19 / 72, 53 / 72, 53 / 72, 53 / 72]);
  assert.equal(run.stable, 3);
  assert.deepEqual(splitPeriods(run.path, eps), [2]);
  assert.equal(r3(19 / 72), 0.264);
  const wide = hkRun(SIX, 0.45);
  assert.deepEqual(clusters(wide.path[wide.path.length - 1]).map((c) => [r3(c.value), c.size]), [[0.5, 6]]);
  // no distance comes within 0.01 of eps in either run
  for (const [r, e] of [[run, eps], [wide, 0.45]] as const) {
    for (const x of r.path) for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
      assert.ok(Math.abs(Math.abs(x[i] - x[j]) - e) > 0.01);
    }
  }
});

test("bounded confidence keeps order, and every round is a DeGroot step with that round's weights", () => {
  const x = regularProfile(20).map((v, i) => v + 0.003 * Math.sin(i));
  const y = hkStep(x, 0.17);
  for (let i = 0; i < 19; i++) assert.ok(y[i] <= y[i + 1] + 1e-15);
  const T = x.map((xi) => { const w = x.map((xj): number => (Math.abs(xi - xj) <= 0.17 ? 1 : 0)); const d = w.reduce((a, b) => a + b, 0); return w.map((v) => v / d); });
  nearVec(y, T.map((row) => dot(row, x)));
});

test("Hegselmann and Krause's regular profiles: Figures 4-5, 7 and 8 reproduced", () => {
  // 50 opinions, eps = 0.2: the profile splits in period 6, nothing changes from period 7 to 8
  const a = hkRun(regularProfile(50), 0.2);
  assert.deepEqual(splitPeriods(a.path, 0.2), [6]);
  assert.equal(a.stable, 7);
  assert.deepEqual(clusters(a.path[a.stable]).map((c) => c.size), [25, 25]);
  // 100 opinions, eps = 0.05: 8 splits
  const b = hkRun(regularProfile(100), 0.05);
  assert.equal(splitPeriods(b.path, 0.05).length, 8);
  assert.equal(clusters(b.path[b.stable]).length, 9);
  // 100 opinions, eps = 0.25: no split, total consensus
  const c = hkRun(regularProfile(100), 0.25);
  assert.deepEqual(splitPeriods(c.path, 0.25), []);
  assert.equal(clusters(c.path[c.stable]).length, 1);
});

test("the sweep the figure draws: 50 uniform starts of 625 opinions for each eps", () => {
  const fresh = hkSweep(SWEEP_EPS, 625, 50);
  assert.equal(HK_SWEEP.length, 40);
  fresh.forEach((row, k) => {
    const h = sweepHistogram(HK_SWEEP[k]);
    assert.equal(HK_SWEEP[k][0], row.eps);
    assert.equal(h.reduce((a, b) => a + b.runs, 0), 50);
    for (const { groups, runs } of h) assert.equal(row.groups.filter((g) => g === groups).length, runs);
  });
  const at = (e: number) => fresh.find((r) => Math.abs(r.eps - e) < 1e-9)!;
  assert.equal(at(0.18).consensus, 0);
  assert.equal(at(0.2).consensus, 3);
  assert.equal(at(0.22).consensus, 26);
  assert.equal(at(0.25).consensus, 50);
  assert.ok(fresh.filter((r) => r.eps >= 0.25).every((r) => r.consensus === 50));
  const g15 = at(0.15).groups;
  assert.deepEqual([g15.filter((g) => g === 2).length, g15.filter((g) => g === 3).length, g15.filter((g) => g === 4).length], [22, 27, 1]);
  const g01 = at(0.01).groups.slice().sort((x, y) => x - y);
  assert.deepEqual([g01[0], g01[49]], [33, 41]);
});

test("the sweep at eps = 0.15: three-group runs are not two camps and a few stragglers", () => {
  const smallest: number[] = [];
  for (let seed = 1; seed <= 50; seed++) {
    const r = hkRun(uniformProfile(625, seed), 0.15);
    const c = clusters(r.path[r.path.length - 1]);
    if (c.length === 3) smallest.push(Math.min(...c.map((x) => x.size)));
  }
  assert.equal(smallest.length, 27);
  assert.equal(smallest.filter((m) => m > 100).length, 25); // the text: 25 of the 27 above 100 people
});
