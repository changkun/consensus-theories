// Tests of the threshold model of attention (src/sim/friction.ts), this book's
// illustration of institutional friction: its bookkeeping, the results that
// Jones and Baumgartner (2005) state for their own simulation which this
// version shares, and the one it does not share (their kurtosis falls as
// lambda grows).

import { test } from "node:test";
import assert from "node:assert/strict";
import { histogram, kurtosis, respond, signals, simulate, shareWithin, standardDeviation } from "../src/sim/friction.ts";

const SEEDS = [1, 2, 3, 4, 5];
const PERIODS = 100_000;
const meanKurtosis = (threshold: number, leakage: number) =>
  SEEDS.reduce((a, s) => a + kurtosis(simulate({ threshold, leakage }, s, PERIODS).response), 0) / SEEDS.length;

test("kurtosis of known distributions", () => {
  assert.ok(Math.abs(kurtosis(signals(9, 200_000)) - 3) < 0.05);
  // Two values with equal weight: kurtosis 1.
  assert.ok(Math.abs(kurtosis([1, -1, 1, -1]) - 1) < 1e-12);
  // Mostly zero with rare large values: far above 3.
  const xs = new Array(1000).fill(0);
  xs[0] = 5; xs[1] = -5;
  assert.ok(kurtosis(xs) > 100);
  // Half from a normal with standard deviation 1, half from one with 3: a
  // mixture of normals is leptokurtic, 3 * (1 + 81) / 2 / ((1 + 9) / 2)^2 = 4.92.
  const mix = signals(9, 400_000).map((x, i) => (i % 2 ? 3 * x : x));
  assert.ok(Math.abs(kurtosis(mix) - 4.92) < 0.08);
});

test("a hand-computed trace", () => {
  const close = (xs: number[], ys: number[]) => xs.forEach((x, i) => assert.ok(Math.abs(x - ys[i]) < 1e-12, `${xs} vs ${ys}`));
  // C = 1, lambda = 0.5, signals 0.4, 0.4, 0.8, -0.2. Periods 1 and 2: pressure
  // 0.4 and 0.6, below the threshold; respond to half of each signal, carry the
  // other half. Period 3: pressure 0.4 + 0.8 = 1.2 crosses; release it all.
  // Period 4: pressure -0.2; respond -0.1, carry -0.1.
  const t = respond([0.4, 0.4, 0.8, -0.2], { threshold: 1, leakage: 0.5 });
  close(t.pressure, [0.4, 0.6, 1.2, -0.2]);
  close(t.response, [0.2, 0.2, 1.2, -0.1]);
  assert.deepEqual(t.crossed, [false, false, true, false]);
  assert.ok(Math.abs(t.carried + 0.1) < 1e-12);
  // lambda = 0: nothing happens until the pressure is released.
  const g = respond([0.4, 0.4, 0.8, -0.2], { threshold: 1, leakage: 0 });
  close(g.pressure, [0.4, 0.8, 1.6, -0.2]);
  close(g.response, [0, 0, 1.6, 0]);
  // Blow over: a signal of the other sign drops the carried pressure.
  const h = respond([0.4, 0.4, -0.2], { threshold: 1, leakage: 0.5, blowOver: true });
  close(h.pressure, [0.4, 0.6, -0.2]);
  close(h.response, [0.2, 0.2, -0.1]);
});

test("without blow over, nothing is lost: responses plus what is carried equal the signals", () => {
  for (const [C, lambda] of [[1, 0], [2, 0.3], [3, 0.7]]) {
    const t = simulate({ threshold: C, leakage: lambda }, 4, 10_000);
    const sumR = t.response.reduce((a, b) => a + b, 0), sumS = t.signal.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(sumR + t.carried - sumS) < 1e-8);
  }
});

test("the amplification parameter scales the response", () => {
  const s = signals(3, 1000);
  const a = respond(s, { threshold: 2, leakage: 0.3 }), b = respond(s, { threshold: 2, leakage: 0.3, gain: 2 });
  a.response.forEach((r, i) => assert.ok(Math.abs(2 * r - b.response[i]) < 1e-12));
});

test("lambda = 1: the response is the signal, whatever the threshold (no friction, kurtosis 3)", () => {
  const s = signals(7, 10_000);
  for (const C of [0, 1, 2, 3]) {
    const t = respond(s, { threshold: C, leakage: 1 });
    t.response.forEach((r, i) => assert.ok(Math.abs(r - s[i]) < 1e-12));
  }
  for (const C of [1, 2, 3]) assert.ok(Math.abs(meanKurtosis(C, 1) - 3) < 0.05);
});

test("kurtosis rises with the threshold, and C >= 1 with lambda < 1 is leptokurtic", () => {
  for (const lambda of [0, 0.2, 0.4, 0.6, 0.8]) {
    const k = [1, 2, 3].map((C) => meanKurtosis(C, lambda));
    assert.ok(k[0] > 3.1 && k[0] < k[1] && k[1] < k[2], `lambda ${lambda}: ${k.map((x) => x.toFixed(2))}`);
  }
});

test("the figure's default: C = 3, lambda = 0.4, the setting of the article's Figure 7", () => {
  // Means over seeds 1 to 5, 100,000 periods each: the numbers the chapter quotes.
  const runs = SEEDS.map((s) => simulate({ threshold: 3, leakage: 0.4 }, s, PERIODS));
  const ks = runs.map((t) => kurtosis(t.response));
  const m = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  assert.equal(Math.round(m(ks) * 10) / 10, 15.6);
  assert.ok(Math.min(...ks) > 15.3 && Math.max(...ks) < 15.8);
  // The peak: responses within a tenth of a standard deviation of zero, against
  // 8.0 % under a normal distribution. The tails: beyond three standard
  // deviations, against 0.27 %.
  const near = m(runs.map((t) => shareWithin(t.response, 0.1 * standardDeviation(t.response))));
  const far = m(runs.map((t) => { const sd = standardDeviation(t.response); return t.response.filter((r) => Math.abs(r) > 3 * sd).length / t.response.length; }));
  assert.equal(Math.round(near * 1000) / 10, 16.4);
  assert.equal(Math.round(far * 10000) / 100, 4.47);
  // Blow over on: still leptokurtic, more so.
  const kb = m(SEEDS.map((s) => kurtosis(simulate({ threshold: 3, leakage: 0.4, blowOver: true }, s, PERIODS).response)));
  assert.ok(kb > 15.6);
});

test("unlike the article's Figure 8, kurtosis does not fall with lambda from 0", () => {
  // At C = 3: about 14.3 at lambda = 0, 16.6 at 0.3, 15.6 at 0.4 (means over five seeds).
  const k = [0, 0.3, 0.4].map((l) => Math.round(meanKurtosis(3, l) * 10) / 10);
  assert.deepEqual(k, [14.3, 16.6, 15.6]);
  assert.ok(meanKurtosis(2, 0) < meanKurtosis(2, 0.2));
});

test("the figure's numbers come from seed 1", () => {
  const t = simulate({ threshold: 3, leakage: 0.4 }, 1, PERIODS);
  const sd = standardDeviation(t.response);
  assert.equal(Math.round(kurtosis(t.response) * 10) / 10, 15.7);
  assert.equal(Math.round(shareWithin(t.response, 0.1 * sd) * 1000) / 10, 16.5);
  assert.equal(Math.round((t.response.filter((r) => Math.abs(r) > 3 * sd).length / PERIODS) * 10000) / 100, 4.43);
});

test("the states the text visits: C = 1 and C = 0", () => {
  assert.equal(Math.round(meanKurtosis(1, 0.4) * 10) / 10, 4);
  const s = signals(11, 5000);
  const t = respond(s, { threshold: 0, leakage: 0.4 });
  t.response.forEach((r, i) => assert.ok(Math.abs(r - s[i]) < 1e-12));
});

test("exercise: gridlock against partial response", () => {
  const s = [0.5, 0.9, 0.8, -0.3, -1.2, -0.9];
  const near = (xs: number[], ys: number[]) => xs.forEach((x, i) => assert.ok(Math.abs(x - ys[i]) < 1e-12, `${xs} vs ${ys}`));
  const a = respond(s, { threshold: 2, leakage: 0 });
  near(a.pressure, [0.5, 1.4, 2.2, -0.3, -1.5, -2.4]);
  near(a.response, [0, 0, 2.2, 0, 0, -2.4]);
  assert.ok(Math.abs(a.carried) < 1e-12);
  const b = respond(s, { threshold: 2, leakage: 0.5 });
  near(b.pressure, [0.5, 1.15, 1.5, 0.8, -0.25, -0.55]);
  near(b.response, [0.25, 0.45, 0.4, -0.15, -0.6, -0.45]);
  assert.ok(b.crossed.every((c) => !c));
  assert.ok(Math.abs(b.carried + 0.1) < 1e-12);
  const sum = (xs: number[]) => xs.reduce((x, y) => x + y, 0);
  assert.ok(Math.abs(sum(a.response) + a.carried - sum(s)) < 1e-12);
  assert.ok(Math.abs(sum(b.response) + b.carried - sum(s)) < 1e-12);
  assert.ok(Math.abs(sum(s) + 0.2) < 1e-12);
});

test("histogram counts", () => {
  assert.deepEqual(histogram([-1, -0.5, 0, 0.2, 0.99, 1, 2], -1, 1, 4), [1, 1, 2, 1]);
});
