// The bridging factorization of Birdwatch / Community Notes, as Wojcik et al.
// (2022, p. 4-5) print it, on a small rating matrix (chapter 28,
// zh/ai/28-mediators.md). Nothing here draws.
//
// A rating is 1 (helpful), 0 (not helpful) or null (not rated). The model
// predicts each observed rating as
//
//     r̂_ij = μ + ρ_i + η_j + x_i · y_j
//
// (rater i, note j). The paper writes i_u, i_n for the two intercepts and
// f_u, f_n for the factors; the chapter renames them because f and n are
// reserved letters of the book, and i and u already mean a person and an
// approval in the chapter. Factors are one-dimensional, as in the paper.
//
// The paper prints the fit as
//
//     min_{i,f,μ} Σ_{r_un} (r_un − r̂_un)² + λ_i (i_u² + i_n² + μ²) + λ_f (‖f_u‖² + ‖f_n‖²)
//
// which in the chapter's letters, with one-dimensional factors (‖x_i‖² = x_i²), is
//
//     Σ_{r_ij} (r_ij − r̂_ij)² + λ1 (ρ_i² + η_j² + μ²) + λ2 (x_i² + y_j²)
//
// with λ1 = 0.15 (intercepts, the paper's λ_i) and λ2 = 0.03 (factors, the
// paper's λ_f). The notation leaves open how often each penalty enters. Two
// readings are implemented:
//
//   "per-rating" (the default, the chapter's): the summation index binds i and
//   j in the penalty, so the penalty is added once per observed rating; a rater
//   with k ratings pays k·λ1·ρ_i².
//   "average": the deployed scoring code (github.com/twitter/communitynotes,
//   scoring/src/scoring/matrix_factorization/matrix_factorization.py at commit
//   9094f10, _get_loss and _get_reg_loss) takes the mean squared error over the
//   ratings and adds λ times the mean of each parameter's squares over the
//   raters or the notes. Multiplied by the number of ratings T, every rater pays
//   (T/R)·λ1·ρ_i², every note (T/N)·λ1·η_j², and μ pays T·λ1·μ² as in the other
//   reading. The minimizer is the same as for the mean.
//
// The tests check that the chapter's statuses are the same under both readings.
//
// The paper fits by gradient descent. This module minimizes the same loss by
// exact block updates (alternating least squares): μ alone, then each rater's
// (ρ_i, x_i), then each note's (η_j, y_j). Every update solves a strictly
// convex problem, so the loss never rises; the fit stops at a stationary point,
// which the tests check by the gradient. The factor's sign is arbitrary
// (x, y → −x, −y leaves every prediction unchanged); the fit is reported with
// the first rater's factor non-negative.
//
// The thresholds on the note intercept are the paper's: at least 0.40 is
// "currently rated helpful", at most −0.08 "currently rated not helpful",
// anything between "needs more ratings". The paper set them on Birdwatch data
// and also filters sparse rows (notes with fewer than 5 ratings, raters with
// fewer than 10) and refits after a rater-helpfulness filter; the small
// matrices here skip both (the rater filter would remove every rater of the
// example), so this is an illustration of the mechanism, not a reproduction of
// the deployed scores. netHelpful applies one deployed safeguard as the
// documentation of November 2026 states it.

import { rng } from "bookkit/figures/lib/random.ts";

export type Rating = 0 | 1 | null;
export type Matrix = Rating[][]; // rows: raters, columns: notes

export const LAMBDA_INTERCEPT = 0.15;
export const LAMBDA_FACTOR = 0.03;
export const HELPFUL = 0.4;
export const NOT_HELPFUL = -0.08;

export interface Params { mu: number; rho: number[]; eta: number[]; x: number[]; y: number[] }
export interface Fit extends Params { loss: number; sweeps: number }
export type Status = "helpful" | "not-helpful" | "needs-more";

// dims: 1 is the paper's one-dimensional factor; 0 drops the factor term
// (x = y = 0), leaving a regularized average of each note's ratings after the
// raters' leniency. The chapter uses dims 0 to switch the factor off.
export type Penalty = "per-rating" | "average";
export interface FitOptions { lambda1?: number; lambda2?: number; seed?: number; maxSweeps?: number; tol?: number; dims?: 0 | 1; penalty?: Penalty }

const sq = (v: number) => v * v;

export const raters = (m: Matrix) => m.length;
export const notes = (m: Matrix) => (m.length ? m[0].length : 0);

export function observed(m: Matrix): [number, number, number][] {
  const out: [number, number, number][] = [];
  m.forEach((row, i) => row.forEach((r, j) => { if (r !== null) out.push([i, j, r]); }));
  return out;
}

export function predict(p: Params, i: number, j: number): number {
  return p.mu + p.rho[i] + p.eta[j] + p.x[i] * p.y[j];
}

// How many times each rater's and each note's penalty is counted, and μ's.
export function penaltyWeights(m: Matrix, penalty: Penalty = "per-rating") {
  const R = raters(m), N = notes(m), obs = observed(m), T = obs.length;
  const rater = new Array(R).fill(0), note = new Array(N).fill(0);
  if (penalty === "per-rating") for (const [i, j] of obs) { rater[i]++; note[j]++; }
  else { rater.fill(R ? T / R : 0); note.fill(N ? T / N : 0); }
  return { rater, note, mu: T };
}

export function loss(m: Matrix, p: Params, lambda1 = LAMBDA_INTERCEPT, lambda2 = LAMBDA_FACTOR, penalty: Penalty = "per-rating"): number {
  let s = 0;
  for (const [i, j, r] of observed(m)) s += sq(r - predict(p, i, j));
  const w = penaltyWeights(m, penalty);
  s += lambda1 * w.mu * sq(p.mu);
  p.rho.forEach((v, i) => { s += w.rater[i] * (lambda1 * sq(v) + lambda2 * sq(p.x[i])); });
  p.eta.forEach((v, j) => { s += w.note[j] * (lambda1 * sq(v) + lambda2 * sq(p.y[j])); });
  return s;
}

// The gradient of the loss, in the order (μ, ρ, η, x, y). A stationary point
// has every component zero.
export function gradient(m: Matrix, p: Params, lambda1 = LAMBDA_INTERCEPT, lambda2 = LAMBDA_FACTOR, penalty: Penalty = "per-rating") {
  const w = penaltyWeights(m, penalty);
  const g = {
    mu: 2 * lambda1 * w.mu * p.mu,
    rho: p.rho.map((v, i) => 2 * lambda1 * w.rater[i] * v),
    eta: p.eta.map((v, j) => 2 * lambda1 * w.note[j] * v),
    x: p.x.map((v, i) => 2 * lambda2 * w.rater[i] * v),
    y: p.y.map((v, j) => 2 * lambda2 * w.note[j] * v),
  };
  for (const [i, j, r] of observed(m)) {
    const e = r - predict(p, i, j);
    g.mu += -2 * e;
    g.rho[i] += -2 * e;
    g.eta[j] += -2 * e;
    g.x[i] += -2 * e * p.y[j];
    g.y[j] += -2 * e * p.x[i];
  }
  return g;
}

// Minimize Σ_t (e_t − a − b·z_t)² + w·la·a² + w·lb·b² over (a, b): a 2×2 system.
// w is how often the penalty is counted (the number of ratings k under the
// per-rating reading). Without a factor (dims 0) only a is fitted:
// a = Σe / (k + w·la).
function block(e: number[], z: number[], la: number, lb: number, dims: 0 | 1, w: number): [number, number] {
  const k = e.length;
  if (k === 0) return [0, 0];
  if (dims === 0) return [e.reduce((s, v) => s + v, 0) / (k + w * la), 0];
  let sz = 0, szz = 0, se = 0, sez = 0;
  for (let t = 0; t < k; t++) { sz += z[t]; szz += z[t] * z[t]; se += e[t]; sez += e[t] * z[t]; }
  const a11 = k + w * la, a12 = sz, a22 = szz + w * lb;
  const det = a11 * a22 - a12 * a12; // > 0: w·lb > 0 keeps the matrix positive definite
  return [(se * a22 - a12 * sez) / det, (a11 * sez - a12 * se) / det];
}

export function fit(m: Matrix, opts: FitOptions = {}): Fit {
  const lambda1 = opts.lambda1 ?? LAMBDA_INTERCEPT, lambda2 = opts.lambda2 ?? LAMBDA_FACTOR;
  const maxSweeps = opts.maxSweeps ?? 20000, tol = opts.tol ?? 1e-10;
  const R = raters(m), N = notes(m), obs = observed(m);
  const dims = opts.dims ?? 1;
  const penalty = opts.penalty ?? "per-rating";
  const w = penaltyWeights(m, penalty);
  const draw = rng(opts.seed ?? 1);
  // A non-zero start: with all factors zero the factor gradient vanishes and
  // the fit would never leave the factor-free solution.
  const p: Params = {
    mu: 0,
    rho: new Array(R).fill(0),
    eta: new Array(N).fill(0),
    x: Array.from({ length: R }, () => (dims ? draw() - 0.5 : 0)),
    y: Array.from({ length: N }, () => (dims ? draw() - 0.5 : 0)),
  };
  const byRater: [number, number][][] = Array.from({ length: R }, () => []);
  const byNote: [number, number][][] = Array.from({ length: N }, () => []);
  for (const [i, j, r] of obs) { byRater[i].push([j, r]); byNote[j].push([i, r]); }

  // Stop when no parameter moves by more than tol in a sweep. (A test on the
  // loss alone stops too early: near a flat valley the loss barely falls while
  // the parameters still drift.)
  let sweeps = 0;
  for (; sweeps < maxSweeps; ) {
    const before = [p.mu, ...p.rho, ...p.eta, ...p.x, ...p.y];
    if (obs.length) {
      let s = 0;
      for (const [i, j, r] of obs) s += r - p.rho[i] - p.eta[j] - p.x[i] * p.y[j];
      p.mu = s / (obs.length * (1 + lambda1));
    }
    for (let i = 0; i < R; i++) {
      const e = byRater[i].map(([j, r]) => r - p.mu - p.eta[j]);
      const z = byRater[i].map(([j]) => p.y[j]);
      [p.rho[i], p.x[i]] = block(e, z, lambda1, lambda2, dims, w.rater[i]);
    }
    for (let j = 0; j < N; j++) {
      const e = byNote[j].map(([i, r]) => r - p.mu - p.rho[i]);
      const z = byNote[j].map(([i]) => p.x[i]);
      [p.eta[j], p.y[j]] = block(e, z, lambda1, lambda2, dims, w.note[j]);
    }
    sweeps++;
    const after = [p.mu, ...p.rho, ...p.eta, ...p.x, ...p.y];
    let moved = 0;
    for (let t = 0; t < after.length; t++) moved = Math.max(moved, Math.abs(after[t] - before[t]));
    if (moved <= tol) break;
  }
  const lead = p.x.find((v) => Math.abs(v) > 1e-9) ?? 0;
  if (lead < 0) { p.x = p.x.map((v) => -v); p.y = p.y.map((v) => -v); }
  return { ...p, loss: loss(m, p, lambda1, lambda2, penalty), sweeps };
}

// The loss has more than one local minimum on some matrices (the factor can
// line up with a different split of the raters). The chapter's numbers come
// from the best of several fixed starts; the tests check that other sets of
// starts give the same rounded numbers.
export const STARTS = [1, 2, 3, 4, 5, 6, 7, 8];
export function fitBest(m: Matrix, starts: number[] = STARTS, opts: FitOptions = {}): Fit {
  let best: Fit | undefined;
  for (const seed of starts) {
    const f = fit(m, { ...opts, seed });
    if (!best || f.loss < best.loss - 1e-12) best = f;
  }
  return best as Fit;
}

export function status(eta: number): Status {
  if (eta >= HELPFUL) return "helpful";
  if (eta <= NOT_HELPFUL) return "not-helpful";
  return "needs-more";
}

// The share of a note's ratings that say helpful, and how many there are:
// what a supermajority rule (the paper's earlier baseline, 84 %) would look at.
export function helpfulShare(m: Matrix, j: number): { helpful: number; rated: number } {
  let helpful = 0, rated = 0;
  for (const row of m) if (row[j] !== null) { rated++; helpful += row[j] as number; }
  return { helpful, rated };
}

// "Net Helpful Minimums", as the Community Notes documentation of November 2026
// ("Agreement Safeguards") states it: count each note's ratings separately for
// raters with a positive and a negative factor; the net helpful ratings of a
// side are its helpful ratings minus its not-helpful ones, and its net helpful
// ratio is that number divided by all the note's ratings from both sides. A
// note may be rated Helpful only if both sides have a net of at least 10, or
// both have a net of at least 4 and a ratio of at least 0.05. The
// documentation does not say which side a factor of exactly zero is on; here
// it counts as positive. The rule needs the factors, so it does not apply to
// the intercept-only model.
export interface NetHelpful { pos: number; neg: number; rated: number; ok: boolean }
export function netHelpful(m: Matrix, x: number[], j: number): NetHelpful {
  let pos = 0, neg = 0, rated = 0;
  m.forEach((row, i) => {
    const r = row[j];
    if (r === null) return;
    rated++;
    if (x[i] >= 0) pos += r ? 1 : -1; else neg += r ? 1 : -1;
  });
  const ok = (pos >= 10 && neg >= 10) || (pos >= 4 && neg >= 4 && pos / rated >= 0.05 && neg / rated >= 0.05);
  return { pos, neg, rated, ok };
}

// ---- the chapter's example ---------------------------------------------------
//
// Nine raters in two camps that usually disagree (A: raters 1-6, B: raters
// 7-9) and five notes. Constructed for the book. Rows are raters; "1" helpful,
// "0" not helpful, "." not rated. The camps are labels for the reader; the fit
// never sees them.
//
//   note 1: helpful to both camps (8 of 9; one A rater says no)
//   note 2: helpful to all six A raters; the one B rater who rated it says no (6 of 7)
//   note 3: helpful to all of B, not helpful to the A raters who rated it (3 of 8)
//   note 4: 5 of 8, split within both camps
//   note 5: not helpful to most raters (1 of 7)

export const CAMP_OF = ["A", "A", "A", "A", "A", "A", "B", "B", "B"] as const;

export function parseMatrix(rows: string[]): Matrix {
  return rows.map((row) => [...row].map((c) => (c === "1" ? 1 : c === "0" ? 0 : null)));
}
export const formatMatrix = (m: Matrix) => m.map((row) => row.map((r) => (r === null ? "." : String(r))).join(""));

export const EXAMPLE_ROWS = [
  "11010",
  "11010",
  "11011",
  "11.0.",
  "01000",
  "110.0",
  "10110",
  "1.11.",
  "1.100",
];
export const EXAMPLE: Matrix = parseMatrix(EXAMPLE_ROWS);

// Round to two decimals for the text and the figure; −0.00 prints as 0.00.
export const r2 = (v: number) => { const t = Math.round(v * 100) / 100; return Object.is(t, -0) ? 0 : t; };
