// Approximate agreement, median validity and interval validity: the functions
// of Dolev et al., validity and the per-round contraction checked over every
// Byzantine choice on a grid, the worked example exactly, and the 1-based
// positions of the two validity conditions against the papers' own indexing.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  HALTED, WORKED, factor, intervalValid, lowerMedian, mean, medianValid, reduce, roundFn, roundsFor, runS, runS0, runSWith, select, sortNum, width,
  type Strategy,
} from "../src/sim/approx.ts";

test("reduce, select and the factor c of Dolev et al.", () => {
  assert.deepEqual(reduce([18, 1000, 10, 12], 1), [12, 18]);
  assert.deepEqual(select([1, 2, 3, 4, 5], 2), [1, 3, 5]);
  assert.deepEqual(select([4, 1, 3], 1), [1, 3, 4]);
  // c(m, k) = floor((m - 1)/k) + 1 is the number of elements select_k keeps.
  for (const [n, f] of [[4, 1], [5, 1], [7, 2], [10, 3], [11, 3], [13, 3]]) {
    const m = n - 2 * f;
    assert.equal(select(Array.from({ length: m }, (_, i) => i), f).length, factor(n, f));
  }
  assert.equal(factor(4, 1), 2);
  assert.equal(factor(7, 2), 2);
  assert.equal(factor(5, 1), 3);
  // n = 3f + 1 gives c = 2 for every f; f = 1 gives c = n - 2.
  for (let f = 1; f <= 6; f++) assert.equal(factor(3 * f + 1, f), 2);
  for (let n = 4; n <= 12; n++) assert.equal(factor(n, 1), n - 2);
  // For f = 1 the round function is the mean after dropping the smallest and the largest.
  assert.equal(roundFn([10, 12, 18, 1000], 1), 15);
  assert.equal(roundFn([-1000, 10, 12, 18], 1), 11);
});

// Every value a correct process can compute in one round, over all choices of
// the Byzantine values it receives from a grid that includes values far
// outside, at, and between the correct values.
function outcomes(correct: number[], n: number, f: number, grid: number[]): number[] {
  const k = n - correct.length;
  const out: number[] = [];
  const rec = (bs: number[]) => {
    if (bs.length === k) { out.push(roundFn([...correct, ...bs], f)); return; }
    for (const b of grid) rec([...bs, b]);
  };
  rec([]);
  return out;
}

test("one round stays in the range of the correct values and shrinks it by c (Lemma 6), over a grid", () => {
  const cases: Array<[number, number, number[]]> = [
    [4, 1, [10, 12, 18]], [4, 1, [0, 0, 9]], [4, 1, [3, 7, 7]], [4, 1, [10, 12, 18, 30]],
    [5, 1, [1, 4, 9, 16]], [7, 2, [10, 20, 30, 40, 90]], [7, 2, [0, 0, 1, 50, 50]], [7, 2, [5, 6, 7, 8, 9, 30]],
    [10, 3, [1, 2, 4, 8, 16, 32, 64]],
  ];
  for (const [n, f, correct] of cases) {
    const lo = Math.min(...correct), hi = Math.max(...correct);
    const mids = sortNum(correct).flatMap((x, i, u) => (i ? [(u[i - 1] + x) / 2] : []));
    const grid = [-1000, lo - 1, ...correct, ...mids, hi + 1, 1000];
    const outs = outcomes(correct, n, f, f >= 3 ? [-1000, lo, (lo + hi) / 2, hi, 1000] : grid);
    for (const x of outs) assert.ok(x >= lo - 1e-9 && x <= hi + 1e-9, `n=${n} f=${f}: ${x} outside [${lo}, ${hi}]`);
    assert.ok(width(outs) <= width(correct) / factor(n, f) + 1e-9, `n=${n} f=${f}: spread ${width(outs)}`);
  }
});

test("the bound of Lemma 6 is reached: n = 4, f = 1 halves the range exactly in the worked example", () => {
  const r = runS0(WORKED, 4);
  assert.deepEqual(r.map((x) => x.values), [[10, 12, 18], [11, 15, 15], [13, 15, 15], [14, 15, 15], [14.5, 15, 15]]);
  assert.deepEqual(r.map((x) => width(x.values)), [8, 4, 2, 1, 0.5]);
  assert.deepEqual(r[1].received, [[10, 12, 18, -1000], [10, 12, 18, 1000], [10, 12, 18, 1000]]);
  assert.deepEqual(r[1].received.map((v) => reduce(v, 1)), [[10, 12], [12, 18], [12, 18]]);
});

test("without trimming, the Byzantine values carry every correct process outside the inputs' range", () => {
  const r = runS0({ ...WORKED, rule: "mean" }, 2);
  assert.deepEqual(r[1].values, [-240, 260, 260]);
  assert.equal(mean([10, 12, 18, 1000]), 260);
  // The gap stays (hi - lo)/n = 500 in every round: the values never come together.
  assert.deepEqual(r.slice(1).map((x) => width(x.values)), [500, 500]);
});

test("a Byzantine process that sends one value to all makes the correct values equal after one round", () => {
  for (const b of [-1000, 0, 11, 15, 1000]) {
    const r = runS0({ ...WORKED, lo: b, hi: b }, 1);
    assert.equal(width(r[1].values), 0);
  }
});

test("algorithm S: far values in round 1 lengthen the run, they cannot widen it", () => {
  const s = runS(WORKED, 1);
  // delta(V) is 1018 for process 1 and 990 for processes 2 and 3; log2 of either is just under 10.
  assert.deepEqual(s.halt, [10, 10, 10]);
  assert.equal(roundsFor([-1000, 10, 12, 18], 1, 2), 10);
  assert.equal(roundsFor([10, 12, 18, 1000], 1, 2), 10);
  assert.equal(roundsFor([10, 12, 18, 15], 1, 2), 3);
  assert.deepEqual(runS({ ...WORKED, lo: 15, hi: 15 }, 1).halt, [3, 3, 3]);
  const end = s.rounds.at(-1)!.values;
  assert.ok(width(end) <= 1);
  for (const x of end) assert.ok(x >= 10 && x <= 18);
  // Three rounds already bring the range to 1 = eps in the worked example.
  assert.equal(width(s.rounds[3].values), 1);
  // A process that halts early keeps its value, and the others use it.
  const early = runS({ n: 4, f: 1, inputs: [10, 12, 18], lo: 15, hi: 1000 }, 1);
  const h = Math.min(...early.halt);
  const p = early.halt.indexOf(h);
  for (let r = h + 1; r < early.rounds.length; r++) assert.equal(early.rounds[r].values[p], early.rounds[h].values[p]);
});

test("algorithm S after a process halts: the range does not grow (Lemma 7) but need not shrink", () => {
  const r = runSWith(HALTED.n, HALTED.f, HALTED.inputs, HALTED.eps, HALTED.byz);
  // Process 1 receives 0, 0, 2, 0 (width 2): one round; processes 2 and 3 receive 0, 0, 2, 5 (width 5): three rounds.
  assert.deepEqual(r.rounds[1].received.map(width), [2, 5, 5]);
  assert.deepEqual(r.halt, [1, 3, 3]);
  assert.deepEqual(r.rounds.map((x) => x.values), [[0, 0, 2], [0, 1, 1], [0, 0.5, 1], [0, 0.25, 0.75]]);
  // Round 2 keeps the width at 1, where S0 would have halved it.
  assert.equal(width(r.rounds[1].values), 1);
  assert.equal(width(r.rounds[2].values), 1);
  assert.equal(factor(4, 1), 2);
  // Agreement holds all the same: the width was at most eps when process 1 halted.
  assert.ok(width(r.rounds.at(-1)!.values) <= HALTED.eps);
});

test("algorithm S over every Byzantine choice on a grid: each round stays in the previous range, and the outputs agree", () => {
  const sends = [-50, 0, 1, 2, 3, 50];
  for (const inputs of [[0, 0, 2], [0, 1, 3], [0, 3, 3], [1, 2, 4]]) {
    // A strategy: in round r, process p receives sends[pick[(r - 1) * 3 + p]]; rounds past the table repeat the last.
    const picks: number[][] = [];
    const rec = (pre: number[]) => { if (pre.length === 6) { picks.push(pre); return; } for (let i = 0; i < sends.length; i++) rec([...pre, i]); };
    rec([]);
    for (const pick of picks) {
      const byz: Strategy = (r) => [0, 1, 2].map((p) => [sends[pick[Math.min(r - 1, 1) * 3 + p]]]);
      const s = runSWith(4, 1, inputs, 1, byz);
      for (let k = 1; k < s.rounds.length; k++) {
        const prev = s.rounds[k - 1].values, now = s.rounds[k].values;
        for (const x of now) assert.ok(x >= Math.min(...prev) - 1e-12 && x <= Math.max(...prev) + 1e-12);
        // Before any correct process halts, a round of S is a round of S0 and halves the width.
        if (k <= Math.min(...s.halt)) assert.ok(width(now) <= width(prev) / 2 + 1e-12);
      }
      assert.ok(width(s.rounds.at(-1)!.values) <= 1 + 1e-12);
    }
  }
});

test("why select_f: with n = 7 and f = 2 the plain mean of the reduced values shrinks the range only to 2/3", () => {
  const U = [0, 0, 0, 1, 1];
  const low = [...U, -1, -1], high = [...U, 7, 7];
  assert.deepEqual(reduce(low, 2), [0, 0, 0]);
  assert.deepEqual(reduce(high, 2), [0, 1, 1]);
  assert.equal(mean(reduce(high, 2)) - mean(reduce(low, 2)), 2 / 3);
  assert.equal(roundFn(high, 2) - roundFn(low, 2), 1 / 2);
  assert.equal(factor(7, 2), 2);
  // Over every set of five correct values on a grid and every two Byzantine values, the worst cases are 2/3 and 1/2.
  const grid = [0, 1, 2, 3], byz = [-1, 0, 1, 2, 3, 4];
  let worstMean = 0, worstSel = 0;
  const Us: number[][] = [];
  const rec = (pre: number[], from: number) => { if (pre.length === 5) { Us.push(pre); return; } for (let i = from; i < grid.length; i++) rec([...pre, grid[i]], i); };
  rec([], 0);
  for (const u of Us) {
    const d = width(u);
    if (d === 0) continue;
    const m: number[] = [], sel: number[] = [];
    for (const a of byz) for (const b of byz) { m.push(mean(reduce([...u, a, b], 2))); sel.push(roundFn([...u, a, b], 2)); }
    worstMean = Math.max(worstMean, (Math.max(...m) - Math.min(...m)) / d);
    worstSel = Math.max(worstSel, (Math.max(...sel) - Math.min(...sel)) / d);
  }
  assert.ok(Math.abs(worstMean - 2 / 3) < 1e-12);
  assert.ok(Math.abs(worstSel - 1 / 2) < 1e-12);
});

test("the worst Byzantine choice for f = 1: a value at or below the minimum to some, at or above the maximum to the rest", () => {
  // In the worked example any lo <= 10 and hi >= 18 give the same rounds as -1000 and 1000.
  const far = runS0(WORKED, 6).map((x) => x.values);
  for (const [lo, hi] of [[10, 18], [5, 25], [-1, 1000]]) assert.deepEqual(runS0({ ...WORKED, lo, hi }, 6).map((x) => x.values), far);
  // And the width shrinks by exactly 1/(n - 2) = 1/2 in each of them.
  for (let r = 1; r <= 6; r++) assert.equal(width(far[r]), width(far[r - 1]) / 2);
});

// The papers' own indexing, transcribed: Stolz and Wattenhofer index G from 0
// and write f for the actual number of Byzantine nodes and t for the bound;
// Melnyk and Wattenhofer index S from 1.
// Definition 1: G[ceil((n - f)/2) - 1 - t] <= x <= G[ceil((n - f)/2) - 1 + t], where G.length = n - f.
const stolzDef1 = (G: number[], t: number): [number, number] => {
  const m = Math.ceil(G.length / 2);
  return [G[m - 1 - t], G[m - 1 + t]];
};

test("median validity and interval validity in 1-based positions match the papers' indexing", () => {
  for (const [n, t, k] of [[7, 2, 2], [7, 2, 1], [7, 2, 0], [10, 3, 3], [10, 3, 2], [13, 4, 4], [4, 1, 1]]) {
    const G = Array.from({ length: n - k }, (_, i) => 10 * (i + 1));
    assert.deepEqual(medianValid(G, t), stolzDef1(G, t), `n=${n} t=${t} k=${k}`);
  }
  // n = 3t + 1 with t Byzantine: every value between the smallest and the largest correct input is valid.
  for (let t = 1; t <= 5; t++) {
    const G = Array.from({ length: 2 * t + 1 }, (_, i) => i + 1);
    assert.deepEqual(medianValid(G, t), [1, 2 * t + 1]);
  }
  const S = [10, 20, 30, 40, 50];
  // Melnyk and Wattenhofer: S[k - ceil(t/2)] <= v <= S[k + floor(t/2)], S from 1.
  assert.deepEqual(intervalValid(S, 2, 3), [20, 40]);
  assert.deepEqual(intervalValid([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3, 5), [3, 6]);
});

test("the median of all n values after interactive consistency moves at most ceil(f/2) positions", () => {
  // n = 7, f = 2, two Byzantine values anywhere: below, between, or above the correct ones.
  for (const correct of [[10, 20, 30, 40, 50], [10, 20, 30, 40, 90], [0, 0, 5, 5, 5]]) {
    const g = sortNum(correct);
    const spots = [-1000, ...g.flatMap((x, i) => (i ? [(g[i - 1] + x) / 2, x] : [x])), 1000];
    const seen = new Set<number>();
    for (const a of spots) for (const b of spots) {
      const m = lowerMedian([...correct, a, b]);
      seen.add(m);
      const [lo, hi] = intervalValid(correct, 2, 3);
      assert.ok(m >= lo && m <= hi, `${m} outside [${lo}, ${hi}]`);
      // Stolz and Wattenhofer's Theorem 14: G[ceil((n-f)/2) - 2 - floor(t/2)] <= x <= G[ceil((n-f)/2) + ceil(t/2)], G from 0.
      const h0 = Math.ceil(g.length / 2);
      assert.ok(m >= g[h0 - 2 - 1] && m <= g[h0 + 1]);
    }
    // Both ends of the interval are reached: two values below, two above.
    assert.ok(seen.has(g[1]) && seen.has(g[3]));
  }
});

test("the proof of Theorem 14: the median of the agreement array is within ceil(f/2) positions of g_h", () => {
  // g_1..g_{n-k} are 1..n-k; k' <= k Byzantine values reach the agreement array, each below or above all correct ones.
  for (let f = 1; f <= 4; f++) for (let n = 3 * f + 1; n <= 3 * f + 4; n++) for (let k = 0; k <= f; k++) {
    const g = Array.from({ length: n - k }, (_, i) => i + 1);
    const h = Math.ceil((n - k) / 2);
    const lo = g[h - Math.ceil(f / 2) - 1], hi = g[h + Math.ceil(f / 2) - 1];
    for (let kk = 0; kk <= k; kk++) for (let mask = 0; mask < 1 << kk; mask++) {
      const extra = Array.from({ length: kk }, (_, i) => ((mask >> i) & 1 ? n + 10 : -10));
      const m = lowerMedian([...g, ...extra]);
      assert.ok(m >= lo && m <= hi, `n=${n} f=${f} k=${k} k'=${kk}: ${m} outside [${lo}, ${hi}]`);
    }
  }
  // n = 7, f = 2: the range is g_2 to g_4, inside Theorem 14's stated g_1 to g_5.
  assert.deepEqual([Math.ceil(5 / 2) - 1, Math.ceil(5 / 2) + 1], [2, 4]);
});

test("Stolz and Wattenhofer's two runs: no value is strictly inside both intervals, the closed ones share 4", () => {
  // t = 2, n = 7: correct {1..5} with Byzantine {6, 7}, or correct {3..7} with Byzantine {1, 2}.
  const G1 = [1, 2, 3, 4, 5], G2 = [3, 4, 5, 6, 7];
  assert.deepEqual(sortNum([...G1, 6, 7]), sortNum([...G2, 1, 2]));
  // The open intervals of Theorem 13: G[ceil(5/2) - 1 - 1] < x < G[ceil(5/2) - 1 + 1], G from 0.
  const open = (G: number[]) => [G[1], G[3]];
  assert.deepEqual(open(G1), [2, 4]);
  assert.deepEqual(open(G2), [4, 6]);
  assert.deepEqual(intervalValid(G1, 2, 3), [2, 4]);
  assert.deepEqual(intervalValid(G2, 2, 3), [4, 6]);
  assert.equal(lowerMedian([...G1, 6, 7]), 4);
});
