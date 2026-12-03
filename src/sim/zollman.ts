// Zollman's model of learning in a network of scientists (Kevin J. S.
// Zollman, "The Communication Structure of Epistemic Communities",
// Philosophy of Science 74(5), 2007, section 3.1), re-implemented. Nothing
// here draws.
//
// Two methods. The old one, A, succeeds with probability 0.5 whatever the
// world is like, so trying it teaches nothing. The new one, B, succeeds with
// probability 0.501 in one state of the world and 0.499 in the other; the
// world is in the first state, so B is the better method. Each scientist
// holds a belief, the probability that B is the better method, drawn
// uniformly from (0, 1) at the start. Each round:
//
//   1. every scientist whose belief exceeds 1/2 tries B 1000 times; the
//      others try A, which tells nobody anything;
//   2. every scientist updates by Bayes's rule on the results of B among her
//      own and her neighbours' trials (neighbours: the network's edges).
//
// The run ends when every scientist tries A (no new evidence can arrive: a
// failure) or when every scientist believes B is better with probability
// above 0.9999 (a success). Its length is the number of rounds played.
//
// The article states the stopping rule, the uniform beliefs and the
// networks; it does not state the success probabilities or the number of
// trials per round. These (0.5; 0.501 or 0.499; 1000 trials) are as Rosenstock,
// Bruner and O'Connor (2017, sections 3.1 and 3.2) state Zollman's choices.
// Results of B are drawn exactly from the binomial distribution (an alias
// table over 0..1000).
//
// Bayes's rule on s successes in t trials of B multiplies the odds that B is
// better by (0.501/0.499)^(2s - t), so beliefs are kept as log-odds.
//
// Networks (the article's Figure 1): the cycle (each scientist sees her two
// neighbours on a circle); the wheel (a cycle of n - 1 with one more
// scientist connected to all of them; n >= 5, since n = 4 would be the
// complete graph); the complete graph.

import { rng, type Rng } from "bookkit/figures/lib/random.ts";

export type Net = "cycle" | "wheel" | "complete";
export const NETS: Net[] = ["cycle", "wheel", "complete"];
export const MIN_SIZE: Record<Net, number> = { cycle: 4, wheel: 5, complete: 3 };

// pGood and pBad: B's success probability in the true state and in the other
// one (the old method's 0.5 never enters, since its results teach nothing).
export type Setting = { pGood: number; pBad: number; trials: number };
export const ARTICLE: Setting = { pGood: 0.501, pBad: 0.499, trials: 1000 };
// The gaps the robustness study varies: B at 0.5 + gap, believed to be either
// 0.5 + gap or 0.5 - gap (Rosenstock, Bruner and O'Connor, section 3.1).
export const GAPS = [0.001, 0.005, 0.01, 0.025];
export const withGap = (gap: number): Setting => ({ pGood: 0.5 + gap, pBad: 0.5 - gap, trials: 1000 });
export const THRESHOLD = 0.9999;
export const CAP = 100_000; // rounds; no run in the tests comes near it

export function neighbours(net: Net, n: number): number[][] {
  if (n < MIN_SIZE[net]) throw new Error(`${net} needs at least ${MIN_SIZE[net]} scientists`);
  const adj: number[][] = Array.from({ length: n }, () => []);
  const link = (a: number, b: number) => { adj[a].push(b); adj[b].push(a); };
  if (net === "complete") {
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) link(a, b);
  } else if (net === "cycle") {
    for (let a = 0; a < n; a++) link(a, (a + 1) % n);
  } else {
    // Scientist 0 is the hub; 1..n-1 form the rim.
    const rim = n - 1;
    for (let a = 0; a < rim; a++) link(1 + a, 1 + ((a + 1) % rim));
    for (let a = 1; a < n; a++) link(0, a);
  }
  for (const xs of adj) xs.sort((a, b) => a - b);
  return adj;
}

// An exact sampler for Binomial(t, p) by Walker's alias method.
export function binomialSampler(t: number, p: number): (r: Rng) => number {
  const logp = Math.log(p), logq = Math.log(1 - p);
  const lf = [0];
  for (let k = 1; k <= t; k++) lf[k] = lf[k - 1] + Math.log(k);
  const pmf = Array.from({ length: t + 1 }, (_, k) => Math.exp(lf[t] - lf[k] - lf[t - k] + k * logp + (t - k) * logq));
  const total = pmf.reduce((a, x) => a + x, 0);
  const size = t + 1;
  const prob = new Float64Array(size), alias = new Int32Array(size);
  const scaled = pmf.map((x) => (x / total) * size);
  const small: number[] = [], large: number[] = [];
  scaled.forEach((x, k) => (x < 1 ? small : large).push(k));
  while (small.length && large.length) {
    const s = small.pop()!, l = large.pop()!;
    prob[s] = scaled[s]; alias[s] = l;
    scaled[l] = scaled[l] + scaled[s] - 1;
    (scaled[l] < 1 ? small : large).push(l);
  }
  for (const k of [...small, ...large]) { prob[k] = 1; alias[k] = k; }
  return (r: Rng) => {
    const u = r() * size;
    const k = Math.floor(u);
    return u - k < prob[k] ? k : alias[k];
  };
}

const samplers = new Map<string, (r: Rng) => number>();
const samplerFor = (t: number, p: number) => {
  const key = `${t}:${p}`;
  let s = samplers.get(key);
  if (!s) { s = binomialSampler(t, p); samplers.set(key, s); }
  return s;
};

export type Run = {
  success: boolean;  // every scientist ended above the threshold
  rounds: number;    // rounds played until the run ended
};

export type Trace = Run & {
  beliefs: number[][]; // beliefs[t][i]: scientist i's belief after t rounds (t = 0 is the start)
};

const logistic = (x: number) => 1 / (1 + Math.exp(-x));

function simulate(net: Net, n: number, seed: number, set: Setting, trace: boolean): Trace {
  const r = rng(seed);
  const adj = neighbours(net, n);
  const draw = samplerFor(set.trials, set.pGood);
  const step = Math.log(set.pGood / set.pBad);
  const top = Math.log(THRESHOLD / (1 - THRESHOLD));
  const lo = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let u = r();
    while (u === 0) u = r();
    lo[i] = Math.log(u / (1 - u));
  }
  const beliefs: number[][] = [];
  if (trace) beliefs.push(Array.from(lo, logistic));
  const ev = new Float64Array(n);
  for (let t = 1; t <= CAP; t++) {
    for (let i = 0; i < n; i++) ev[i] = lo[i] > 0 ? (2 * draw(r) - set.trials) * step : 0;
    for (let i = 0; i < n; i++) {
      let e = ev[i];
      for (const j of adj[i]) e += ev[j];
      lo[i] += e;
    }
    if (trace) beliefs.push(Array.from(lo, logistic));
    let allOld = true, allSure = true;
    for (let i = 0; i < n; i++) {
      if (lo[i] > 0) allOld = false;
      if (!(lo[i] > top)) allSure = false;
    }
    if (allOld) return { success: false, rounds: t, beliefs };
    if (allSure) return { success: true, rounds: t, beliefs };
  }
  throw new Error(`no end after ${CAP} rounds (${net}, ${n}, seed ${seed})`);
}

export const run = (net: Net, n: number, seed: number, set: Setting = ARTICLE): Run => {
  const { success, rounds } = simulate(net, n, seed, set, false);
  return { success, rounds };
};

export const trace = (net: Net, n: number, seed: number, set: Setting = ARTICLE): Trace =>
  simulate(net, n, seed, set, true);

export type Summary = {
  net: Net; n: number; runs: number;
  successes: number;     // runs that ended with everyone above the threshold
  meanRounds: number;    // average length of the successful runs (the measure the article's text gives for its Figure 3)
  failMeanRounds: number; // average length of the failed runs
};

export function summarize(net: Net, n: number, count: number, first = 1, set: Setting = ARTICLE): Summary {
  let successes = 0, sumS = 0, sumF = 0;
  for (let s = first; s < first + count; s++) {
    const x = run(net, n, s, set);
    if (x.success) { successes++; sumS += x.rounds; } else sumF += x.rounds;
  }
  return {
    net, n, runs: count, successes,
    meanRounds: successes ? sumS / successes : NaN,
    failMeanRounds: count > successes ? sumF / (count - successes) : NaN,
  };
}

// The average length of all runs, failures included. The article's text
// says its Figure 3 averages the successful runs only (meanRounds); measured
// that way the book's runs are slower than the plotted points, while this
// all-run mean lies within 12 rounds of every one of them. Why is not
// established: the chapter reports both and marks the reading as the book's.
export const allMeanRounds = (s: Pick<Summary, "successes" | "meanRounds" | "failMeanRounds">, runs: number) =>
  ((s.successes ? s.successes * s.meanRounds : 0) + (runs > s.successes ? (runs - s.successes) * s.failMeanRounds : 0)) / runs;

// The article's Figure 2 (share of 10,000 runs reaching the correct beliefs)
// and Figure 3 (by its text, average rounds to success among those runs),
// sizes 3..11. The article prints no numbers: these were read off the plotted
// points from page images of the manuscript, to about +-0.005 and +-10 rounds.
// null where the article plots no point.
export const ARTICLE_SHARE: Record<Net, (number | null)[]> = {
  cycle:    [null, 0.755, 0.828, 0.881, 0.913, 0.940, 0.956, 0.968, 0.980],
  wheel:    [null, null, 0.802, 0.852, 0.892, 0.927, 0.947, 0.957, 0.969],
  complete: [0.647, 0.732, 0.776, 0.816, 0.847, 0.867, 0.887, 0.898, 0.907],
};
export const ARTICLE_SPEED: Record<Net, (number | null)[]> = {
  cycle:    [null, 480, 610, 730, 830, 910, 990, 1040, 1110],
  wheel:    [null, null, 380, 430, 490, 520, 560, 580, 600],
  complete: [330, 300, 270, 240, 220, 200, 180, 170, 160],
};
