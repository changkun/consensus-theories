// Aggregating gradient vectors when some workers are Byzantine: the mean and
// Blanchard et al.'s Krum rule, for chapter 29 (zh/ai/29-participants.md) and
// its figure pt-krum. Nothing here draws.
//
// The model (Blanchard et al. 2017, section 2): a parameter server, assumed
// reliable, receives one vector from each of n workers. The correct workers'
// vectors are independent estimates of the true gradient g; f of the n are
// Byzantine and may send any vector, knowing everything and acting together.
// The server combines the n vectors with a deterministic rule.
//
// Krum: for each vector V_i, add up the squared distances to its n - f - 2
// closest other vectors; choose the vector with the smallest sum, and among
// equal sums the one with the smallest index (their footnote 8). Their
// guarantee needs 2f + 2 < n and a gradient estimate whose spread is small
// against the norm of g; it is a statement about expectations (Proposition 1),
// and Krum's output can be one of the Byzantine vectors.
//
// Lemma 1 of the paper: no rule of the form sum_i lambda_i V_i with nonzero
// lambda tolerates a single Byzantine worker. `steerMean` is the construction
// for the mean: the one vector that moves the mean to any chosen point.

import { normal, rng } from "bookkit/figures/lib/random.ts";

export type Vec = readonly number[];

export const sqDist = (a: Vec, b: Vec) => a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0);

export function mean(vs: readonly Vec[]): number[] {
  const d = vs[0].length;
  return Array.from({ length: d }, (_, j) => vs.reduce((s, v) => s + v[j], 0) / vs.length);
}

// The number of neighbours Krum sums over, n - f - 2. It must be at least 1.
export function neighbours(n: number, f: number): number {
  const k = n - f - 2;
  if (!(k >= 1)) throw new Error(`Krum needs n - f - 2 >= 1, got n = ${n}, f = ${f}`);
  return k;
}

// The condition of Blanchard et al.'s Proposition 1 on the numbers.
export const krumCondition = (n: number, f: number) => 2 * f + 2 < n;

// Each vector's score: the sum of squared distances to its n - f - 2 closest
// other vectors.
export function krumScores(vs: readonly Vec[], f: number): number[] {
  const k = neighbours(vs.length, f);
  return vs.map((v, i) => {
    const ds = vs.flatMap((w, j) => (j === i ? [] : [sqDist(v, w)])).sort((a, b) => a - b);
    return ds.slice(0, k).reduce((s, x) => s + x, 0);
  });
}

// The index Krum chooses: the smallest score, ties to the smallest index.
export function krum(vs: readonly Vec[], f: number): { index: number; scores: number[] } {
  const scores = krumScores(vs, f);
  let index = 0;
  for (let i = 1; i < scores.length; i++) if (scores[i] < scores[index]) index = i;
  return { index, scores };
}

// The vector one Byzantine worker sends so that the mean of all n vectors is
// `target`, given the other n - 1 vectors (Lemma 1's construction).
export function steerMean(others: readonly Vec[], target: Vec): number[] {
  const n = others.length + 1;
  return target.map((t, j) => n * t - others.reduce((s, v) => s + v[j], 0));
}

// Blanchard et al.'s eta(n, f), in their condition eta(n, f) sqrt(d) sigma < |g|:
// sqrt(2 (n - f + (f (n - f - 2) + f^2 (n - f - 1)) / (n - 2f - 2))).
export function eta(n: number, f: number): number {
  if (!krumCondition(n, f)) return Infinity;
  return Math.sqrt(2 * (n - f + (f * (n - f - 2) + f * f * (n - f - 1)) / (n - 2 * f - 2)));
}

// ---- The scenario of the chapter's figure ------------------------------------------

// n workers on a 2-dimensional gradient g. The correct ones send g plus
// independent normal noise of standard deviation sigma in each coordinate
// (so E|G - g|^2 = d sigma^2 with d = 2, as in Proposition 1); their draws
// come from `seed`, and the same seed gives the same correct vectors whatever
// f is (worker i always draws the i-th pair). The f Byzantine workers are the
// last f and send the same vector: under "cluster" the point `target`, under
// "steer" the vector that makes the mean of all n equal to `target` (Lemma 1
// with the f acting together).
export type Attack = "cluster" | "steer";
export interface ScenarioParams { n: number; f: number; g: Vec; sigma: number; seed: number; attack: Attack; target: Vec }
export interface Scenario { vs: number[][]; byz: boolean[]; mean: number[]; chosen: number; scores: number[]; meanErr: number; krumErr: number }

export function scenario(p: ScenarioParams): Scenario {
  const z = normal(rng(p.seed));
  const draws = Array.from({ length: p.n }, () => [z(), z()]);
  const correct = draws.slice(0, p.n - p.f).map(([a, b]) => [p.g[0] + p.sigma * a, p.g[1] + p.sigma * b]);
  let byzVec: number[] = [...p.target];
  if (p.f > 0 && p.attack === "steer")
    byzVec = p.target.map((t, j) => (p.n * t - correct.reduce((s, v) => s + v[j], 0)) / p.f);
  const vs = [...correct, ...Array.from({ length: p.f }, () => [...byzVec])];
  const byz = vs.map((_, i) => i >= p.n - p.f);
  const m = mean(vs), k = krum(vs, p.f);
  return { vs, byz, mean: m, chosen: k.index, scores: k.scores, meanErr: Math.sqrt(sqDist(m, p.g)), krumErr: Math.sqrt(sqDist(vs[k.index], p.g)) };
}
