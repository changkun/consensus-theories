// Tests of Zollman's network model (src/sim/zollman.ts): the networks, the
// exact binomial sampler, Bayes's rule in log-odds, the ending rule, the
// precomputed table against recomputation, and the comparisons with the
// article and with the robustness study that the chapter quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import { rng } from "bookkit/figures/lib/random.ts";
import {
  ARTICLE, ARTICLE_SHARE, ARTICLE_SPEED, GAPS, MIN_SIZE, NETS, THRESHOLD, allMeanRounds, binomialSampler, neighbours, run,
  summarize, trace, withGap, type Net,
} from "../src/sim/zollman.ts";
import { RUNS, TABLE } from "../src/sim/zollman-data.ts";

const row = (gap: number, net: Net, n: number) => {
  const r = TABLE.find((x) => x.gap === gap && x.net === net && x.n === n);
  if (!r) throw new Error(`${gap} ${net} ${n}`);
  return r;
};
const share = (gap: number, net: Net, n: number) => row(gap, net, n).successes / RUNS;

test("the three networks are the article's", () => {
  const deg = (net: Net, n: number) => neighbours(net, n).map((xs) => xs.length);
  assert.deepEqual(deg("cycle", 10), Array(10).fill(2));
  assert.deepEqual(deg("complete", 10), Array(10).fill(9));
  // A cycle of nine with one more scientist joined to all of them.
  assert.deepEqual(deg("wheel", 10), [9, ...Array(9).fill(3)]);
  assert.throws(() => neighbours("wheel", 4));
  for (const net of NETS) for (let n = MIN_SIZE[net]; n <= 11; n++) {
    const adj = neighbours(net, n);
    adj.forEach((xs, a) => xs.forEach((b) => assert.ok(adj[b].includes(a) && a !== b)));
  }
});

test("the sampler draws Binomial(1000, 0.501)", () => {
  const draw = binomialSampler(1000, 0.501), r = rng(3);
  let sum = 0, sq = 0;
  const N = 200_000;
  for (let i = 0; i < N; i++) { const x = draw(r); sum += x; sq += x * x; }
  const m = sum / N, v = sq / N - m * m;
  assert.ok(Math.abs(m - 501) < 0.15, String(m));
  assert.ok(Math.abs(v - 1000 * 0.501 * 0.499) < 3, String(v));
});

test("a run ends by the article's rule, and Bayes's rule moves beliefs as stated", () => {
  for (const net of NETS) for (const seed of [1, 2, 3, 4, 5]) {
    const t = trace(net, 6, seed);
    const last = t.beliefs[t.beliefs.length - 1];
    assert.equal(t.beliefs.length, t.rounds + 1);
    if (t.success) assert.ok(last.every((b) => b > THRESHOLD));
    else assert.ok(last.every((b) => b <= 0.5));
    // Before the end neither condition held.
    const prev = t.beliefs[t.beliefs.length - 2];
    assert.ok(!prev.every((b) => b > THRESHOLD) && !prev.every((b) => b <= 0.5));
    // Each round moves every log-odds by a multiple of log(0.501/0.499).
    const lo = (b: number) => Math.log(b / (1 - b)), step = Math.log(0.501 / 0.499);
    for (let k = 1; k < Math.min(t.beliefs.length, 30); k++) for (let i = 0; i < 6; i++) {
      const units = (lo(t.beliefs[k][i]) - lo(t.beliefs[k - 1][i])) / step;
      assert.ok(Math.abs(units - Math.round(units)) < 1e-6);
    }
  }
  assert.deepEqual(run("cycle", 7, 11), { success: run("cycle", 7, 11).success, rounds: run("cycle", 7, 11).rounds });
});

test("the table is what the model computes (two points recomputed in full)", () => {
  for (const [net, n] of [["complete", 3], ["wheel", 5]] as const) {
    const s = summarize(net, n, RUNS);
    assert.equal(s.successes, row(0.001, net, n).successes);
    assert.equal(Math.round(s.meanRounds * 10) / 10, row(0.001, net, n).meanRounds);
  }
  // Every gap, network and size is there, and every run of the table ended
  // (summarize throws on a run that reaches the cap): "no population failed
  // to converge" (the article's note 6) holds here too.
  assert.equal(TABLE.length, GAPS.length * NETS.reduce((a, net) => a + 12 - MIN_SIZE[net], 0));
});

test("the article's Figure 2 is reproduced: shares within 0.006 at every size", () => {
  for (const net of NETS) for (let n = MIN_SIZE[net]; n <= 11; n++) {
    const a = ARTICLE_SHARE[net][n - 3]!;
    assert.ok(Math.abs(share(0.001, net, n) - a) < 0.006, `${net} ${n}: ${share(0.001, net, n)} vs ${a}`);
  }
  // The ordering: cycle above wheel above complete at every size both have.
  for (let n = 5; n <= 11; n++) {
    assert.ok(share(0.001, "cycle", n) > share(0.001, "wheel", n));
    assert.ok(share(0.001, "wheel", n) > share(0.001, "complete", n));
  }
  assert.equal(row(0.001, "cycle", 10).successes, 9720);
  assert.equal(row(0.001, "complete", 10).successes, 8971);
});

test("the article's Figure 3 by its text's measure, in order only: the book's successful runs are slower, most at small sizes", () => {
  for (let n = 5; n <= 11; n++) {
    assert.ok(row(0.001, "complete", n).meanRounds < row(0.001, "wheel", n).meanRounds);
    assert.ok(row(0.001, "wheel", n).meanRounds < row(0.001, "cycle", n).meanRounds);
  }
  for (const net of NETS) for (let n = MIN_SIZE[net]; n <= 11; n++) {
    assert.ok(row(0.001, net, n).meanRounds > ARTICLE_SPEED[net][n - 3]!, `${net} ${n}`);
  }
  assert.equal(row(0.001, "complete", 3).meanRounds, 476.2);
  assert.equal(row(0.001, "complete", 11).meanRounds, 167.9);
  assert.equal(row(0.001, "cycle", 11).meanRounds, 1127.9);
});

test("the robustness study's finding: at a gap of 0.01 the cycle's lead is under two points, at 0.025 it is gone", () => {
  const lead = (gap: number) => share(gap, "cycle", 10) - share(gap, "complete", 10);
  assert.ok(lead(0.001) > 0.07);
  assert.ok(lead(0.01) > 0 && lead(0.01) < 0.02);
  assert.ok(Math.abs(lead(0.025)) < 0.002);
  // Larger gaps end sooner everywhere.
  for (const net of NETS) assert.ok(row(0.01, net, 10).meanRounds < row(0.001, net, 10).meanRounds);
  assert.deepEqual(withGap(0.001), ARTICLE);
});

test("the article's four researchers (section 2): Bayes's rule on two misleading results", () => {
  // Each result is 0.4 likely if the new method is better, 0.6 if worse.
  const post = (prior: number, results: number) => {
    const odds = (prior / (1 - prior)) * (0.4 / 0.6) ** results;
    return Math.round((odds / (1 + odds)) * 10000) / 10000;
  };
  assert.deepEqual([0.33, 0.49, 0.51, 0.66].map((p) => post(p, 2)), [0.1796, 0.2992, 0.3163, 0.4632]);
  assert.equal(Math.round(0.4 * 0.4 * 100) / 100, 0.16);
  // D seeing only her own result: 0.5641; the article's note 3 prints 0.5621.
  assert.equal(post(0.66, 1), 0.5641);
});

test("failed runs end early: the mean length of failures against successes at size 10", () => {
  assert.deepEqual(
    NETS.map((net) => [row(0.001, net, 10).failMeanRounds, row(0.001, net, 10).meanRounds]),
    [[126.6, 1075.6], [114.9, 600.6], [77.3, 181.8]],
  );
});

test("the article's Figure 3 against the mean over all runs: every plotted point within 12 rounds", () => {
  const all = (net: (typeof NETS)[number], n: number) => allMeanRounds(row(0.001, net, n), RUNS);
  let worst = 0;
  for (const net of NETS) for (let n = MIN_SIZE[net]; n <= 11; n++) {
    const a = ARTICLE_SPEED[net][n - 3];
    if (a !== null) worst = Math.max(worst, Math.abs(all(net, n) - a));
  }
  assert.equal(Math.round(worst * 10) / 10, 11.8);
  // The numbers the chapter quotes: size 10, and the complete graph at 3.
  assert.deepEqual(NETS.map((net) => Math.round(all(net, 10))), [1049, 581, 171]);
  assert.equal(Math.round(all("complete", 3)), 324);
  // By the successful runs only, the largest gap from a plotted point.
  let worstS = 0;
  for (const net of NETS) for (let n = MIN_SIZE[net]; n <= 11; n++) {
    const a = ARTICLE_SPEED[net][n - 3];
    if (a !== null) worstS = Math.max(worstS, row(0.001, net, n).meanRounds - a);
  }
  assert.equal(Math.round(worstS * 10) / 10, 146.2);
});
