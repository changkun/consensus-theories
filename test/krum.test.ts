// Krum and the mean under Byzantine workers (src/sim/krum.ts), for chapter 29:
// the score by brute force, the tie rule, Lemma 1's construction, the
// condition on n and f, and the numbers the chapter quotes from the figure's
// scenario.

import { test } from "node:test";
import assert from "node:assert/strict";
import { eta, krum, krumCondition, krumScores, mean, neighbours, scenario, sqDist, steerMean, type Vec } from "../src/sim/krum.ts";
import { rng } from "bookkit/figures/lib/random.ts";

const close = (a: number, b: number, tol = 1e-12, what = "") =>
  assert.ok(Math.abs(a - b) <= tol, `${what} ${a} != ${b} (tol ${tol})`);

// The score from its definition: every subset of n - f - 2 other vectors, the
// smallest sum of squared distances over them.
function bruteScore(vs: Vec[], f: number, i: number): number {
  const others = vs.map((_, j) => j).filter((j) => j !== i), k = vs.length - f - 2;
  let best = Infinity;
  const rec = (start: number, chosen: number[]) => {
    if (chosen.length === k) { best = Math.min(best, chosen.reduce((s, j) => s + sqDist(vs[i], vs[j]), 0)); return; }
    for (let a = start; a < others.length; a++) rec(a + 1, [...chosen, others[a]]);
  };
  rec(0, []);
  return best;
}

test("Krum's score is the smallest sum over n - f - 2 other vectors", () => {
  const r = rng(3);
  for (let trial = 0; trial < 20; trial++) {
    const n = 5 + (trial % 4), f = trial % (n - 3), d = 1 + (trial % 3);
    const vs = Array.from({ length: n }, () => Array.from({ length: d }, () => r() * 4 - 2));
    const sc = krumScores(vs, f);
    vs.forEach((_, i) => close(sc[i], bruteScore(vs, f, i), 1e-12, `n=${n} f=${f} i=${i}`));
    const { index } = krum(vs, f);
    assert.equal(sc[index], Math.min(...sc));
  }
});

test("equal scores go to the smallest index; n - f - 2 must be at least 1", () => {
  const vs = [[0, 0], [1, 0], [0, 1], [1, 1]];
  assert.equal(krum(vs, 1).index, 0);
  assert.equal(krum([[5, 5], ...vs], 0).index, 1);
  assert.equal(neighbours(9, 2), 5);
  assert.throws(() => neighbours(4, 2));
});

test("Lemma 1: one Byzantine vector puts the mean anywhere", () => {
  const r = rng(11);
  const others = Array.from({ length: 6 }, () => [r(), r(), r()]);
  for (const target of [[0, 0, 0], [-10, 3, 7], [100, -1, 0.5]]) {
    const b = steerMean(others, target);
    mean([...others, b]).forEach((x, j) => close(x, target[j], 1e-9));
  }
});

test("the condition 2f + 2 < n and eta(n, f) as printed", () => {
  assert.ok(krumCondition(9, 3));
  assert.ok(!krumCondition(9, 4));
  assert.ok(!krumCondition(8, 3));
  assert.equal(eta(9, 4), Infinity);
  // f = 0: eta = sqrt(2n).
  close(eta(9, 0), Math.sqrt(18));
  close(eta(9, 2), Math.sqrt(2 * (7 + (2 * 5 + 4 * 6) / 3)));
});

test("a colluding cluster: Krum keeps a correct vector while 2f + 2 < n, and takes the cluster once it is not", () => {
  const base = { n: 9, g: [1.6, 0.8], sigma: 0.18, seed: 7, attack: "cluster" as const, target: [-1.5, 1.5] };
  for (let f = 1; f <= 3; f++) assert.ok(!scenario({ ...base, f }).byz[scenario({ ...base, f }).chosen], `f=${f}`);
  const s = scenario({ ...base, f: 4 });
  assert.ok(s.byz[s.chosen]);
  // Identical vectors score 0 once n - f - 2 <= f - 1.
  close(s.scores[s.chosen], 0);
});

test("chapter 29: the figure's default and its snapshots", () => {
  const base = { n: 9, f: 2, g: [1.6, 0.8], sigma: 0.18, seed: 7, attack: "cluster" as const, target: [-1.5, 1.5] };
  const d = scenario(base);
  assert.equal(d.chosen, 1);
  assert.ok(!d.byz[d.chosen]);
  close(d.meanErr, 0.686, 1e-3);
  close(d.krumErr, 0.039, 1e-3);
  // Proposition 1's condition on the spread: eta sqrt(d) sigma < |g| holds here.
  close(eta(9, 2) * Math.SQRT2 * 0.18, 1.541, 1e-3);
  close(Math.hypot(1.6, 0.8), 1.789, 1e-3);
  // Four Byzantine workers: the condition fails and Krum outputs their point.
  const many = scenario({ ...base, f: 4 });
  assert.ok(many.byz[many.chosen]);
  close(many.krumErr, 3.178, 1e-3);
  // Inside the cloud: Krum's output is a Byzantine vector, close to g.
  const inside = scenario({ ...base, target: [1.7, 0.9] });
  assert.ok(inside.byz[inside.chosen]);
  close(inside.krumErr, 0.141, 1e-3);
  // One worker steering the mean to the origin (Lemma 1).
  const steer = scenario({ ...base, f: 1, attack: "steer", target: [0, 0] });
  close(steer.mean[0], 0, 1e-12); close(steer.mean[1], 0, 1e-12);
  assert.ok(!steer.byz[steer.chosen]);
  close(steer.meanErr, 1.789, 1e-3);
});

test("exercise: how many Byzantine workers nine can take, and how much spread Proposition 1 allows", () => {
  assert.ok(krumCondition(9, 3) && !krumCondition(9, 4));
  // Chapter 7's n >= 3f + 1 allows f = 2 at n = 9.
  assert.equal(Math.floor((9 - 1) / 3), 2);
  const g = Math.hypot(1.6, 0.8);
  close(g / (eta(9, 2) * Math.SQRT2), 0.209, 1e-3);
  close(g / (eta(9, 3) * Math.SQRT2), 0.113, 1e-3);
});

test("chapter 29: Krum by hand in one dimension, n = 5 and f = 1", () => {
  // Correct values 9, 10, 11, 12 and a Byzantine 40; each looks at its 2 nearest.
  const vs: Vec[] = [[9], [10], [11], [12], [40]];
  assert.equal(neighbours(5, 1), 2);
  const { index, scores } = krum(vs, 1);
  assert.deepEqual(scores, [5, 2, 2, 5, 28 ** 2 + 29 ** 2]);
  assert.equal(scores[4], 1625);
  // 10 and 11 tie; the smaller index wins.
  assert.equal(index, 1);
  assert.equal(mean(vs)[0], 16.4);
  // Against chapter 7's n >= 3f + 1: Krum needs more at f = 1, the same at f = 2, fewer from f = 3.
  const krumMin = (f: number) => 2 * f + 3, approxMin = (f: number) => 3 * f + 1;
  assert.deepEqual([1, 2, 3, 4].map((f) => [krumMin(f), approxMin(f)]), [[5, 4], [7, 7], [9, 10], [11, 13]]);
  for (let f = 1; f <= 4; f++) { assert.ok(krumCondition(krumMin(f), f)); assert.ok(!krumCondition(krumMin(f) - 1, f)); }
});
