// The bridging factorization of chapter 28 (zh/ai/28-mediators.md): the fit is
// a stationary point of the loss as printed, it does not depend on the starts,
// and every number the chapter quotes for its example.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CAMP_OF, EXAMPLE, EXAMPLE_ROWS, HELPFUL, NOT_HELPFUL, fit, fitBest, formatMatrix, gradient, helpfulShare, loss,
  netHelpful, parseMatrix, predict, r2, status, type Matrix,
} from "../src/sim/bridging.ts";

const maxAbsGrad = (m: Matrix, f: ReturnType<typeof fit>, l1?: number, l2?: number) => {
  const g = gradient(m, f, l1, l2);
  return Math.max(...[g.mu, ...g.rho, ...g.eta, ...g.x, ...g.y].map(Math.abs));
};
const key = (f: ReturnType<typeof fit>) => [f.mu, ...f.rho, ...f.eta, ...f.x, ...f.y].map(r2).join(",");

test("the example parses back to its rows", () => {
  assert.deepEqual(formatMatrix(EXAMPLE), EXAMPLE_ROWS);
  assert.equal(EXAMPLE.length, CAMP_OF.length);
});

test("each sweep lowers the loss as printed, and the fit is a stationary point", () => {
  let prev = Infinity;
  for (let k = 1; k <= 40; k++) {
    const f = fit(EXAMPLE, { seed: 3, maxSweeps: k, tol: 0 });
    assert.ok(f.loss <= prev + 1e-12, `sweep ${k}: ${f.loss} > ${prev}`);
    prev = f.loss;
  }
  const f = fitBest(EXAMPLE);
  assert.ok(maxAbsGrad(EXAMPLE, f) < 1e-6);
  // The loss adds the penalties once per observed rating.
  const p = { mu: 0.1, rho: EXAMPLE.map(() => 0.2), eta: EXAMPLE[0].map(() => -0.1), x: EXAMPLE.map(() => 0.3), y: EXAMPLE[0].map(() => 0.5) };
  const obs = EXAMPLE.flat().filter((r) => r !== null) as number[];
  const e = (r: number) => r - (0.1 + 0.2 - 0.1 + 0.15);
  const want = obs.reduce((s, r) => s + e(r) ** 2 + 0.15 * (0.04 + 0.01 + 0.01) + 0.03 * (0.09 + 0.25), 0);
  assert.ok(Math.abs(loss(EXAMPLE, p) - want) < 1e-12);
});

test("the rounded fit is the same from 100 different sets of starts", () => {
  const want = key(fitBest(EXAMPLE));
  for (let k = 0; k < 100; k++) {
    const starts = Array.from({ length: 8 }, (_, t) => 1000 + 8 * k + t);
    assert.equal(key(fitBest(EXAMPLE, starts)), want);
  }
});

test("a single start can stop in a worse local minimum, where note 2 passes; the best of eight fixed starts avoids it", () => {
  const best = fitBest(EXAMPLE);
  assert.equal(best.loss.toFixed(2), "3.95");
  const singles = Array.from({ length: 3000 }, (_, s) => fit(EXAMPLE, { seed: s + 1 }));
  const worse = singles.filter((f) => f.loss > best.loss + 1e-6);
  assert.equal(worse.length, 196);
  // Every worse end point is the same minimum: a stationary point with a higher loss.
  for (const f of worse) assert.equal(f.loss.toFixed(3), "4.678");
  const w = worse[0];
  assert.ok(maxAbsGrad(EXAMPLE, w) < 1e-6);
  assert.deepEqual(w.eta.map(r2), [0.44, 0.43, -0.05, 0.28, -0.18]);
  assert.deepEqual(w.eta.map(status), ["helpful", "helpful", "needs-more", "needs-more", "not-helpful"]);
  // There the factor splits the raters differently: rater 7 (camp B) is on the side of raters 1-3.
  assert.deepEqual(w.x.map((v) => v > 0), [true, true, true, false, false, false, true, false, false]);
  // 500 other sets of eight starts all return the best fit.
  for (let k = 0; k < 500; k++) {
    const starts = Array.from({ length: 8 }, (_, t) => 5000 + 8 * k + t);
    assert.ok(Math.abs(fitBest(EXAMPLE, starts).loss - best.loss) < 1e-9, `set ${k}`);
  }
});

test("the deployed code's averaged loss gives the same statuses in all three cases", () => {
  const del = parseMatrix(EXAMPLE_ROWS.map((row, i) => (i === 6 ? row[0] + "." + row.slice(2) : row)));
  for (const [m, dims] of [[EXAMPLE, 1], [EXAMPLE, 0], [del, 1]] as const) {
    const a = fitBest(m, undefined, { dims }), b = fitBest(m, undefined, { dims, penalty: "average" });
    assert.deepEqual(b.eta.map(status), a.eta.map(status));
    const g = gradient(m, b, undefined, undefined, "average");
    assert.ok(Math.max(...[g.mu, ...g.rho, ...g.eta, ...(dims ? [...g.x, ...g.y] : [])].map(Math.abs)) < 1e-6);
  }
  assert.deepEqual(fitBest(EXAMPLE, undefined, { penalty: "average" }).eta.map(r2), [0.5, 0.22, 0.05, 0.25, -0.17]);
  assert.equal(r2(fitBest(del, undefined, { penalty: "average" }).eta[1]), 0.56);
  // The averaged loss is the code's: mean squared error plus λ times the mean square of each
  // parameter over raters or notes, times the number of ratings.
  const p = fitBest(EXAMPLE);
  const obs = EXAMPLE.flat().filter((r) => r !== null).length;
  const mean = (v: number[]) => v.reduce((s, t) => s + t * t, 0) / v.length;
  let mse = 0;
  EXAMPLE.forEach((row, i) => row.forEach((r, j) => { if (r !== null) mse += (r - predict(p, i, j)) ** 2; }));
  mse /= obs;
  const code = mse + 0.03 * mean(p.x) + 0.15 * mean(p.rho) + 0.03 * mean(p.y) + 0.15 * mean(p.eta) + 0.15 * p.mu ** 2;
  assert.ok(Math.abs(loss(EXAMPLE, p, undefined, undefined, "average") - obs * code) < 1e-9);
});

test("Net Helpful Minimums, applied as documented, block every note of the example, note 1 included", () => {
  const f = fitBest(EXAMPLE);
  const nh = [0, 1, 2, 3, 4].map((j) => netHelpful(EXAMPLE, f.x, j));
  assert.deepEqual(nh.map((n) => [n.pos, n.neg]), [[4, 3], [6, -1], [-5, 3], [1, 1], [-3, -2]]);
  assert.ok(nh.every((n) => !n.ok));
  // Only the three B raters have a negative factor, so no note can net 4 on that side.
  assert.equal(f.x.filter((v) => v < 0).length, 3);
  const del = parseMatrix(EXAMPLE_ROWS.map((row, i) => (i === 6 ? row[0] + "." + row.slice(2) : row)));
  const g = fitBest(del);
  const nd = [0, 1, 2, 3, 4].map((j) => netHelpful(del, g.x, j));
  assert.deepEqual([nd[0].pos, nd[0].neg, nd[1].pos, nd[1].neg], [4, 3, 4, 2]);
  // Five raters have a negative factor there (4, 5, 7, 8, 9), and still no note passes.
  assert.deepEqual(g.x.map((v) => v < 0), [false, false, false, true, true, false, true, true, true]);
  // The blocking does not depend on the fit: passing needs a net of at least 4 on
  // each side, 8 in all, and no note nets more than 7 (note 1: 8 helpful, 1 not).
  // So under every split of the nine raters by factor sign, no note passes, in
  // the example and in the deletion case alike.
  for (const mm of [EXAMPLE, del]) {
    for (let mask = 0; mask < 1 << 9; mask++) {
      const xs = Array.from({ length: 9 }, (_, i) => ((mask >> i) & 1 ? -1 : 1));
      for (let j = 0; j < 5; j++) assert.equal(netHelpful(mm, xs, j).ok, false);
    }
  }
  const total = (mm: Matrix, j: number) => mm.reduce((s, row) => s + (row[j] === null ? 0 : row[j] ? 1 : -1), 0);
  assert.deepEqual([0, 1, 2, 3, 4].map((j) => total(EXAMPLE, j)), [7, 5, -2, 2, -5]);
  assert.ok(nd.every((n) => !n.ok));
  // The rule itself: 10 on both sides, or 4 on both sides with a ratio of at least 0.05.
  const rows = (k: number, s: string) => Array.from({ length: k }, () => s);
  const m = parseMatrix([...rows(4, "1"), ...rows(4, "1")]);
  assert.equal(netHelpful(m, [1, 1, 1, 1, -1, -1, -1, -1], 0).ok, true);
  assert.equal(netHelpful(m, [1, 1, 1, 1, 1, -1, -1, -1], 0).ok, false);
});

test("the chapter's numbers for the example", () => {
  const f = fitBest(EXAMPLE);
  assert.equal(r2(f.mu), 0.17);
  assert.deepEqual(f.eta.map(r2), [0.48, 0.22, 0.03, 0.24, -0.18]);
  assert.deepEqual(f.y.map(r2), [-0.06, 0.92, -0.77, 0.06, 0.14]);
  assert.deepEqual(f.x.map(r2), [0.41, 0.41, 0.47, 0.52, 0.48, 0.42, -0.64, -0.4, -0.84]);
  assert.deepEqual(f.rho.map(r2), [0.21, 0.21, 0.38, 0.02, -0.14, 0.14, 0.27, 0.41, 0.05]);
  assert.deepEqual(f.eta.map(status), ["helpful", "needs-more", "needs-more", "needs-more", "not-helpful"]);
  // The camps take opposite signs on the factor.
  CAMP_OF.forEach((c, i) => assert.equal(f.x[i] > 0, c === "A"));
  // Raw shares, and the paper's earlier supermajority rule (84 % helpful).
  const shares = [0, 1, 2, 3, 4].map((j) => helpfulShare(EXAMPLE, j));
  assert.deepEqual(shares.map((s) => `${s.helpful}/${s.rated}`), ["8/9", "6/7", "3/8", "5/8", "1/7"]);
  const supermajority = shares.map((s) => s.helpful / s.rated >= 0.84);
  assert.deepEqual(supermajority, [true, true, false, false, false]);
});

test("a note helpful to both camps gets a high intercept; a one-camp note's support goes to the factor", () => {
  const f = fitBest(EXAMPLE);
  assert.ok(f.eta[0] >= HELPFUL);
  assert.ok(Math.abs(f.y[0]) < 0.1);
  // Note 2: six of seven ratings helpful, all from camp A; the one B rating says no.
  assert.ok(f.eta[1] < HELPFUL);
  assert.ok(f.y[1] > 0.8);
  const factorPart = EXAMPLE.map((row, i) => (row[1] === null ? null : r2(f.x[i] * f.y[1])));
  assert.deepEqual(factorPart, [0.38, 0.38, 0.43, 0.48, 0.44, 0.38, -0.59, null, null]);
  assert.equal(r2(predict(f, 6, 1)), 0.07);
  // Note 4 has the share of note 2 lost to a split across camps: its factor is near zero.
  assert.ok(Math.abs(f.y[3]) < 0.1);
  assert.ok(f.eta[4] <= NOT_HELPFUL);
});

test("without the factor term, the one-camp note passes", () => {
  const f = fitBest(EXAMPLE, undefined, { dims: 0 });
  assert.ok(f.x.every((v) => v === 0) && f.y.every((v) => v === 0));
  // Only the intercepts are fitted, so only their part of the gradient vanishes.
  const g = gradient(EXAMPLE, f);
  assert.ok(Math.max(...[g.mu, ...g.rho, ...g.eta].map(Math.abs)) < 1e-6);
  assert.deepEqual(f.eta.map(r2), [0.44, 0.45, -0.02, 0.2, -0.18]);
  assert.deepEqual(f.eta.map(status), ["helpful", "helpful", "needs-more", "needs-more", "not-helpful"]);
});

test("with no rating from the other camp, the factor cannot tell that a note is one-sided", () => {
  const m = parseMatrix(EXAMPLE_ROWS.map((row, i) => (i === 6 ? row[0] + "." + row.slice(2) : row)));
  assert.equal(helpfulShare(m, 1).rated, 6);
  const f = fitBest(m);
  assert.equal(r2(f.eta[1]), 0.58);
  assert.equal(status(f.eta[1]), "helpful");
  assert.equal(r2(f.y[1]), 0);
});

test("relabeling the raters changes nothing but the order", () => {
  const f = fitBest(EXAMPLE);
  const order = [8, 3, 0, 6, 1, 5, 2, 7, 4];
  const g = fitBest(order.map((i) => EXAMPLE[i]));
  assert.deepEqual(g.eta.map(r2), f.eta.map(r2));
  assert.deepEqual(g.y.map((v) => r2(Math.abs(v))), f.y.map((v) => r2(Math.abs(v))));
});

test("a matrix with no ratings, or one rating, fits without error", () => {
  const empty = parseMatrix(["...", "..."]);
  const f = fitBest(empty);
  assert.equal(f.loss, 0);
  assert.deepEqual(f.eta, [0, 0, 0]);
  const one = parseMatrix(["1..", "..."]);
  const g = fitBest(one);
  assert.ok(g.eta[0] > 0 && g.eta[0] < HELPFUL);
});
