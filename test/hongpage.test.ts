// Hong and Page's problem-solver model (src/sim/hongpage.ts): the search rule
// on the paper's own example, the counts and the diversity measure it states,
// Thompson's counterexample, the smooth landscape's construction, and spot
// checks that the pinned runs (src/sim/hongpage-data.ts) are what `run` gives.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  diversity, expected, groupPerformance, groupStop, heuristics, HP_SETTING, meanDiversity, performance, randomLandscape,
  allFaces, commonLocalOptima, commonStops, localOptima, reachable, relayCommonOptimum, relayNoImprovement, run, smoothLandscape, stop, THOMPSON, trace,
} from "../src/sim/hongpage.ts";
import { SEEDS, SWEEP, TABLE1 } from "../src/sim/hongpage-data.ts";

const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} vs ${b}`);

test("the paper's example: (1, 4, 11) from 194 on a circle of 200 checks 195, 198, 9, 10", () => {
  // Points are 0..199 here (the paper numbers them 1..200; 9 is 198 + 11 - 200).
  const V = new Float64Array(200);
  V[194] = 1; V[195] = 0; V[198] = 2; V[9] = 3; V[10] = 4;
  const steps = trace(V, [1, 4, 11], 194);
  assert.deepEqual(steps.slice(0, 4).map((s) => s.check), [195, 198, 9, 10]);
  assert.deepEqual(steps.slice(0, 4).map((s) => s.moved), [false, true, true, true]);
  // she stops when her three checks in a row find nothing higher
  assert.equal(stop(V, [1, 4, 11], 194), 10);
  assert.deepEqual(steps.slice(-3).map((s) => s.moved), [false, false, false]);
});

test("the counts the paper states: 1,320 heuristics for l = 12 and 6,840 for l = 20", () => {
  assert.equal(heuristics(12, 3).length, 12 * 11 * 10);
  assert.equal(heuristics(20, 3).length, 6840);
  assert.ok(heuristics(12, 3).every((h) => new Set(h).size === 3));
});

test("diversity: (5, 6, 9) and (9, 5, 6) differ in every position", () => {
  assert.equal(diversity([5, 6, 9], [9, 5, 6]), 1);
  assert.equal(diversity([5, 6, 9], [5, 7, 9]), 1 / 3);
  // two heuristics drawn at random from l = 12 differ in a given position with probability 11/12
  const all = heuristics(12, 3);
  let s = 0;
  for (const a of all) for (const b of all) s += diversity(a, b);
  near(s / all.length ** 2, 11 / 12);
  assert.equal(meanDiversity([[1, 2, 3], [1, 2, 3]]), 0);
});

test("a group stops only where every member stops, and never below its first member", () => {
  const V = randomLandscape(500, 3);
  const g = [[1, 2, 3], [4, 7, 11], [12, 5, 9]];
  for (let x = 0; x < 500; x += 7) {
    const y = groupStop(V, g, x);
    for (const h of g) assert.equal(stop(V, h, y), y);
    assert.ok(V[y] >= V[stop(V, g[0], x)]);
  }
  assert.ok(groupPerformance(V, g) >= Math.max(...g.map((h) => performance(V, h))) - 1e-9);
});

test("Thompson's counterexample: the printed assumptions hold; what the group does depends on the definition of a local optimum", () => {
  const { V, phi } = THOMPSON;
  // her averages: 5/2, 9/4, 9/4
  near(expected(V, (x) => phi[0][x]), 5 / 2);
  near(expected(V, (x) => phi[1][x]), 9 / 4);
  near(expected(V, (x) => phi[2][x]), 9 / 4);
  // the theorem wants V : X -> [0, 1] with V(x*) = 1; V / 3 is such a function and orders the points the same way
  const W = V.map((v) => v / 3);
  assert.equal(Math.max(...W), 1);
  assert.equal(W.filter((w) => w === 1).length, 1);
  // Assumptions 0 to 3 of Hong and Page hold: each map is weakly improving and idempotent,
  for (const f of phi) for (let x = 0; x < 4; x++) { assert.ok(V[f[x]] >= V[x]); assert.equal(f[f[x]], f[x]); }
  // no map always reaches d (index 3), every point but d is moved by some map, phi1 is the unique best
  for (const f of phi) assert.ok(f.some((y) => y !== 3));
  for (let x = 0; x < 3; x++) assert.ok(phi.some((f) => f[x] !== x));
  // Theorem-section local optima (the image of each map): phi1 {b, c, d}, phi2 {c, d}, phi3 {b, d};
  // the only point all three share is d
  assert.deepEqual(phi.map(localOptima), [[1, 2, 3], [2, 3], [1, 3]]);
  assert.deepEqual(commonLocalOptima(phi), [3]);
  // from b or c no sequence of the maps, in any order, leads to d
  assert.deepEqual(reachable(phi, 1), [1, 2]);
  assert.deepEqual(reachable(phi, 2), [1, 2]);
  // Under the theorem section's rule (stop only at a common local optimum), over every
  // group of distinct maps in every order: a group holding both phi2 and phi3 cycles
  // between b and c and never stops; every other group stops and averages at most 5/2,
  // exactly 5/2 when phi1 searches first
  const groups: number[][] = [];
  const perms = (rest: number[], cur: number[]) => {
    if (cur.length) groups.push(cur);
    rest.forEach((m, j) => perms(rest.filter((_, k) => k !== j), [...cur, m]));
  };
  perms([0, 1, 2], []);
  assert.equal(groups.length, 15);
  for (const g of groups) {
    const maps = g.map((i) => phi[i]);
    const stops = [0, 1, 2, 3].map((x) => relayCommonOptimum(maps, x));
    if (g.includes(1) && g.includes(2)) {
      assert.deepEqual([stops[1], stops[2]], [null, null], `group ${g}`);
    } else {
      assert.ok(stops.every((y) => y !== null), `group ${g}`);
      const avg = expected(V, (x) => stops[x]!);
      near(avg, g[0] === 0 ? 5 / 2 : 9 / 4);
      assert.ok(avg <= 5 / 2 + 1e-12);
    }
  }
  // Model-section reading: the relay stops after a round in which nobody finds a higher value.
  // From b or c it stops at value 2; with phi1 first the group averages 5/2, as phi1 alone,
  // with phi2 or phi3 first 9/4 (from a the search then also ends between b and c)
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const scores = orders.map((o) => expected(V, (x) => relayNoImprovement(o.map((i) => phi[i]), V, x)));
  scores.forEach((s, j) => near(s, orders[j][0] === 0 ? 5 / 2 : 9 / 4));
  // with values that are one to one (c raised to 2.5) the same maps no longer satisfy Assumption 0: phi3 moves c down to b
  assert.ok([1, 2, 2.5, 3][phi[2][2]] < 2.5);
});

test("smooth landscapes (the chapter's h): s = 1 is the random landscape; anchors every s points, straight lines between", () => {
  assert.deepEqual(Array.from(smoothLandscape(100, 1, 5)), Array.from(randomLandscape(100, 5)));
  const V = smoothLandscape(2000, 8, 5);
  for (let j = 0; j < 249; j++) for (let i = 1; i < 8; i++) {
    const x = j * 8 + i;
    near(V[x], V[j * 8] + ((V[j * 8 + 8] - V[j * 8]) * i) / 8, 1e-9);
  }
  // a length not divisible by s closes the circle on a shorter segment
  const W = smoothLandscape(10, 4, 2);
  near(W[9], W[8] + (W[0] - W[8]) / 2);
});

test("the pinned runs are what run() gives (spot checks)", () => {
  const all = heuristics(12, 3);
  assert.equal(SEEDS, 50);
  for (const [s, seed] of [[1, 1], [1, 50], [4, 7], [8, 3]] as const) {
    const row = SWEEP.find((r) => r.s === s)!;
    const r = run({ ...HP_SETTING, s }, seed, all);
    near(r.bestGroup, row.best[seed - 1], 0.006);
    near(r.randomGroup, row.random[seed - 1], 0.006);
    near(r.bestAgent, row.bestAgent[seed - 1], 0.006);
  }
  // the means the chapter quotes, recomputed from the pinned runs
  const at = (s: number) => SWEEP.find((r) => r.s === s)!;
  const wins = (s: number) => at(s).random.filter((v, i) => v > at(s).best[i]).length;
  assert.deepEqual([1, 2, 3, 4, 6, 8, 12, 16, 24].map(wins), [49, 42, 36, 18, 6, 6, 7, 17, 14]);
  assert.equal(TABLE1[0].randomWins, wins(1));
  near(TABLE1[0].bestGroup, at(1).best.reduce((a, b) => a + b, 0) / 50, 0.01);
  near(TABLE1[0].randomGroup, at(1).random.reduce((a, b) => a + b, 0) / 50, 0.01);
  assert.deepEqual(TABLE1.map((t) => [t.bestGroup, t.randomGroup]), [[92.68, 94.54], [93.76, 94.75], [93.77, 95.99]]);
  // on smoother landscapes the best group stops where its first member stops:
  // the seeds in which the two agree to two decimals, and the mean gap between
  // the two groups
  const S = [1, 2, 3, 4, 6, 8, 12, 16, 24];
  const same = (s: number) => at(s).best.filter((v, i) => Math.abs(v - at(s).bestAgent[i]) < 0.005).length;
  assert.deepEqual(S.map(same), [0, 0, 0, 0, 0, 9, 49, 50, 50]);
  const avg = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  // tbl-mc-smooth (the chapter's h is the simulation's s): mean joint performance
  // of the best group, the best single agent and the random group
  const means = (s: number) => [at(s).best, at(s).bestAgent, at(s).random].map((xs) => avg(xs).toFixed(2));
  assert.deepEqual(S.map(means), [
    ["92.68", "86.14", "94.54"], ["87.90", "83.59", "89.50"], ["84.55", "82.41", "85.01"],
    ["82.07", "80.95", "81.56"], ["77.62", "77.45", "76.70"], ["74.18", "74.15", "73.39"],
    ["70.08", "70.08", "69.65"], ["68.23", "68.23", "68.10"], ["66.76", "66.76", "66.63"],
  ]);
  for (const s of [12, 16, 24]) assert.ok(avg(at(s).best) - avg(at(s).random) < 0.5);
  for (const s of [16, 24]) assert.ok(avg(at(s).best) - avg(at(s).random) < 0.2);
});

test("Thompson's appendix: on the book's random landscapes every agent stops at many points besides the maximum", () => {
  const V = randomLandscape(2000, 1), all = heuristics(12, 3);
  const common = commonStops(V, 12);
  assert.equal(common.length, 146);
  // brute force: the points that every one of the 1,320 heuristics leaves unmoved
  const fixed: number[] = [];
  for (let x = 0; x < 2000; x++) if (all.every((h) => stop(V, h, x) === x)) fixed.push(x);
  assert.equal(fixed.length, common.length + 1); // and the maximum
  for (const x of common) assert.ok(fixed.includes(x));
  // even all 1,320 heuristics in relay reach the maximum from few starts
  let star = 0;
  for (let x = 1; x < 2000; x++) if (V[x] > V[star]) star = x;
  let reach = 0, sum = 0;
  for (let x = 0; x < 2000; x++) { const y = groupStop(V, all, x); if (y === star) reach++; sum += V[y]; }
  assert.equal(reach, 40);
  near(sum / 2000, 95.25, 0.005);
  // over the 50 landscapes of the pinned runs
  const counts = Array.from({ length: 50 }, (_, i) => commonStops(randomLandscape(2000, i + 1), 12).length);
  assert.deepEqual([Math.min(...counts), Math.max(...counts)], [137, 169]);
});

test("exercise: Thompson's die, 50 throws show all six faces with probability 0.99934, 10 throws with 0.2718", () => {
  // the same probability by a direct recursion over the number of faces seen
  const direct = (faces: number, throws: number) => {
    let dist = Array(faces + 1).fill(0);
    dist[0] = 1;
    for (let t = 0; t < throws; t++) {
      const next = Array(faces + 1).fill(0);
      for (let seen = 0; seen <= faces; seen++) {
        next[seen] += dist[seen] * (seen / faces);
        if (seen < faces) next[seen + 1] += dist[seen] * ((faces - seen) / faces);
      }
      dist = next;
    }
    return dist[faces];
  };
  for (const t of [6, 10, 20, 50]) near(allFaces(6, t), direct(6, t), 1e-12);
  near(allFaces(6, 50), 0.99934, 5e-6);
  near(allFaces(6, 10), 0.2718, 5e-5);
  // the union bound the solution uses: 6 (5/6)^50
  near(1 - allFaces(6, 50), 6 * (5 / 6) ** 50, 1e-7);
});
