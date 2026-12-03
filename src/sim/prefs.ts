// Preference learning from pairwise comparisons, for chapter 27
// (zh/ai/27-alignment-choice.md): the Bradley–Terry fit of a win–loss table by
// fixed-point iteration, the comparison probabilities a population of hidden
// contexts produces, the loss (6) of Siththaranjan, Laidlaw and Hadfield-Menell
// (ICLR 2024) and its minimizer, the Borda count over those probabilities, the
// expected utility, and the pairwise-majority winner. Nothing here draws.
//
// Notation follows the chapter, not the paper, where the two differ: an
// alternative is a number 0..m-1 (shown as A, B, C, ...), the probability that
// x is chosen over y is rho[x][y] (the paper's p_{u,D_z}), a win–loss table is
// N[x][y] (comparisons x won against y), and W(x) is the row sum of N.

import { pairwise, voters, type Profile } from "./voting.ts";

export type Matrix = number[][];

export const sigma = (t: number) => 1 / (1 + Math.exp(-t));

const zeros = (m: number): Matrix => Array.from({ length: m }, () => Array<number>(m).fill(0));
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const mean = (xs: number[]) => sum(xs) / xs.length;

// ---- A win–loss table and its Bradley–Terry fit -------------------------------

// W(x): the comparisons x won.
export const wins = (N: Matrix) => N.map((row, x) => sum(row.filter((_, y) => y !== x)));

// N(x, y) + N(y, x): how often x and y were compared.
export const pairTotal = (N: Matrix, x: number, y: number) => N[x][y] + N[y][x];

// Every pair compared equally often (the theorem's "pairs drawn uniformly", in a
// finite table). Only then does the fit order the alternatives by their wins.
export function balanced(N: Matrix): boolean {
  const m = N.length, t = pairTotal(N, 0, 1);
  for (let x = 0; x < m; x++) for (let y = x + 1; y < m; y++) if (pairTotal(N, x, y) !== t) return false;
  return t > 0;
}

// The graph with an edge x -> y whenever x beat y at least once, strongly
// connected: for every split of the alternatives into two non-empty groups,
// each group beat the other at least once (the precondition of the chapter's
// algorithm box). If it is not, some set of alternatives never loses to the
// rest, and raising all their strengths together raises the likelihood without
// end (the chapter derives this direction). If it is, the likelihood has one
// stationary point after normalization, its maximum (Newman's account of
// Zermelo and Ford, JMLR 2023, section 3).
export function stronglyConnected(N: Matrix, among?: number[]): boolean {
  const xs = among ?? N.map((_, x) => x);
  const reach = (edge: (x: number, y: number) => boolean) => {
    const seen = new Set([xs[0]]), stack = [xs[0]];
    while (stack.length) {
      const x = stack.pop()!;
      for (const y of xs) if (y !== x && !seen.has(y) && edge(x, y)) { seen.add(y); stack.push(y); }
    }
    return seen.size === xs.length;
  };
  return reach((x, y) => N[x][y] > 0) && reach((x, y) => N[y][x] > 0);
}

// Whether the table has a maximum-likelihood estimate. "unique": the precondition
// holds, and the estimate is unique once the strengths are normalized. "none":
// some group of alternatives never lost to the rest of the alternatives it was
// compared with, so no finite estimate exists. "not-unique": every group that was
// compared with the rest both won and lost, but some alternatives were never
// linked by any comparison to the others; each unlinked part can be rescaled on
// its own, so the estimate is not unique.
export type Estimate = "unique" | "not-unique" | "none";
export function estimateOf(N: Matrix): Estimate {
  if (stronglyConnected(N)) return "unique";
  const m = N.length, part = Array<number>(m).fill(-1);
  let parts = 0;
  for (let s = 0; s < m; s++) {
    if (part[s] >= 0) continue;
    const stack = [s];
    part[s] = parts;
    while (stack.length) {
      const x = stack.pop()!;
      for (let y = 0; y < m; y++) if (y !== x && part[y] < 0 && pairTotal(N, x, y) > 0) { part[y] = parts; stack.push(y); }
    }
    parts++;
  }
  for (let c = 0; c < parts; c++) {
    const members = part.flatMap((q, x) => (q === c ? [x] : []));
    if (members.length > 1 && !stronglyConnected(N, members)) return "none";
  }
  return "not-unique";
}

// The log-likelihood of strengths pi (pi(x) = e^{u(x)}) on the table.
export function logLik(N: Matrix, pi: number[]): number {
  let s = 0;
  for (let x = 0; x < N.length; x++) for (let y = 0; y < N.length; y++) {
    if (x !== y && N[x][y] > 0) s += N[x][y] * Math.log(pi[x] / (pi[x] + pi[y]));
  }
  return s;
}

// One step of the fixed-point iteration the chapter derives from the first-order
// condition W(x)/pi(x) = sum_y [N(x,y) + N(y,x)] / (pi(x) + pi(y)): every pi(x) is
// replaced at once (from the old values), then all are rescaled to mean 1.
export function fitStep(N: Matrix, pi: number[]): number[] {
  const m = N.length, W = wins(N);
  const next = pi.map((px, x) => {
    let d = 0;
    for (let y = 0; y < m; y++) if (y !== x) d += pairTotal(N, x, y) / (px + pi[y]);
    return d > 0 ? W[x] / d : px;
  });
  const k = mean(next);
  return next.map((v) => v / k);
}

// Strengths to utilities: u(x) = ln pi(x), shifted to mean 0 (the minimizer of
// the regularized loss with lambda > 0 has mean 0 too: sum the first-order
// conditions over x). Not defined when some strength is 0.
export function utilitiesOf(pi: number[]): number[] {
  const u = pi.map((v) => Math.log(v));
  const c = mean(u);
  return u.map((v) => v - c);
}

// stopped: the stop rule fired (no strength moved by tol or more in a step).
// converged: it fired on a table whose estimate exists and is unique. On a table
// with no estimate the rule can still fire, for instance once the strengths of
// the alternatives that never win have reached 0; the numbers it stops at
// estimate nothing, and the fit reports estimate "none", not convergence.
export interface Fit { trace: number[][]; pi: number[]; u: number[]; steps: number; stopped: boolean; estimate: Estimate; converged: boolean }

// Iterate from equal strengths until no strength moves by more than tol (or
// maxSteps). trace[0] is the start, trace[k] the strengths after k steps.
export function btFit(N: Matrix, opts: { tol?: number; maxSteps?: number } = {}): Fit {
  const tol = opts.tol ?? 1e-12, maxSteps = opts.maxSteps ?? 10_000;
  const estimate = estimateOf(N);
  let pi = Array<number>(N.length).fill(1);
  const trace = [pi];
  const done = (steps: number, stopped: boolean): Fit =>
    ({ trace, pi, u: utilitiesOf(pi), steps, stopped, estimate, converged: stopped && estimate === "unique" });
  for (let k = 1; k <= maxSteps; k++) {
    const next = fitStep(N, pi);
    trace.push(next);
    const moved = Math.max(...next.map((v, i) => Math.abs(v - pi[i])));
    pi = next;
    if (moved < tol) return done(k, true);
  }
  return done(maxSteps, false);
}

// Scores grouped from the highest down; scores within a relative tol of the
// group's first count as tied. [[1], [0, 2]]: 1 first, then 0 and 2 tied.
export function rankGroups(scores: number[], tol = 1e-7): number[][] {
  const idx = scores.map((_, x) => x).sort((a, b) => scores[b] - scores[a] || a - b), out: number[][] = [];
  for (const x of idx) {
    const last = out[out.length - 1];
    if (last && Math.abs(scores[last[0]] - scores[x]) <= tol * Math.max(1, Math.abs(scores[last[0]]))) last.push(x);
    else out.push([x]);
  }
  return out;
}

// The first-order condition's residual at strengths pi: expected wins minus wins.
export function residual(N: Matrix, pi: number[]): number[] {
  const W = wins(N);
  return pi.map((px, x) => {
    let e = 0;
    for (let y = 0; y < N.length; y++) if (y !== x) e += pairTotal(N, x, y) * (px / (px + pi[y]));
    return e - W[x];
  });
}

// The win–loss table of a profile when every voter compares every pair once.
export const tableOfProfile = (p: Profile): Matrix => pairwise(p);

// ---- Hidden context -----------------------------------------------------------

// One value of the hidden context: its probability and the utility it gives
// each alternative.
export interface Context { weight: number; utility: number[] }

// rho[x][y]: the probability, over the hidden context, that x is chosen over y;
// a tie counts one half (the paper's equation (2)). The diagonal is 1/2.
export function rhoOf(cs: Context[]): Matrix {
  const m = cs[0].utility.length, total = sum(cs.map((c) => c.weight));
  const r = zeros(m);
  for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) {
    r[x][y] = sum(cs.map((c) => c.weight * (c.utility[x] > c.utility[y] ? 1 : c.utility[x] === c.utility[y] ? 0.5 : 0))) / total;
  }
  return r;
}

// The same for a profile, each voter a context with equal probability.
export function rhoOfProfile(p: Profile): Matrix {
  const n = voters(p), N = pairwise(p);
  return N.map((row, x) => row.map((v, y) => (x === y ? 0.5 : v / n)));
}

// Expected utility over the hidden context.
export function expectedUtility(cs: Context[]): number[] {
  const total = sum(cs.map((c) => c.weight));
  return cs[0].utility.map((_, x) => sum(cs.map((c) => c.weight * c.utility[x])) / total);
}

// The Borda count as the paper defines it: BC(x) = (1/m) sum over all y, x
// included, of rho(x, y). For a profile with each voter equally likely, n·m·BC(x)
// - n/2 is the usual Borda score (m-1 points for a first place, ..., 0 for last).
export function bordaCount(rho: Matrix): number[] {
  const m = rho.length;
  return rho.map((row) => sum(row) / m);
}

// The loss (6): the paper's loss (1) plus (lambda/2) sum u(x)^2, optionally
// with pair weights k[x][y] = k[y][x] (how often the pair is shown; the paper
// takes all equal, k = 1). Loss (1) averages over the m(m-1) ordered pairs.
export function loss(rho: Matrix, u: number[], lambda: number, k?: Matrix): number {
  const m = rho.length;
  let s = 0;
  for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) {
    if (x === y) continue;
    const w = k ? k[x][y] : 1, d = u[x] - u[y];
    s += w * (-rho[x][y] * Math.log(sigma(d)) - (1 - rho[x][y]) * Math.log(sigma(-d)));
  }
  return s / (m * (m - 1)) + (lambda / 2) * sum(u.map((v) => v * v));
}

function gradHess(rho: Matrix, u: number[], lambda: number, k?: Matrix): { g: number[]; H: Matrix } {
  const m = rho.length, c = 2 / (m * (m - 1));
  const g = u.map((v) => lambda * v), H = zeros(m);
  for (let x = 0; x < m; x++) {
    H[x][x] += lambda;
    for (let y = 0; y < m; y++) {
      if (x === y) continue;
      const w = (k ? k[x][y] : 1) * c, s = sigma(u[x] - u[y]);
      g[x] += w * (s - rho[x][y]);
      H[x][x] += w * s * (1 - s);
      H[x][y] -= w * s * (1 - s);
    }
  }
  return { g, H };
}

function solve(A: Matrix, b: number[]): number[] {
  const m = b.length, M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < m; c++) {
    let p = c;
    for (let r = c + 1; r < m; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < m; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let j = c; j <= m; j++) M[r][j] -= f * M[c][j];
    }
  }
  return M.map((row, i) => row[m] / row[i]);
}

export interface Minimum { u: number[]; loss: number; gradient: number; converged: boolean }

// Minimize the loss (6) over all functions u: {0..m-1} -> R by Newton's method
// with backtracking. With lambda > 0 the loss is strongly convex and the
// minimizer unique. With lambda = 0 the loss does not change when every u(x)
// moves by the same amount, so the step is taken with mean 0; and a minimizer
// does not exist when some set of alternatives is never chosen against the
// rest (the graph of rho(x, y) > 0, among shown pairs, is not strongly
// connected), as when every comparison is decided the same way. Then nothing
// is iterated and the result says so.
export function minimize(rho: Matrix, lambda: number, opts: { k?: Matrix; maxSteps?: number } = {}): Minimum {
  const m = rho.length, maxSteps = opts.maxSteps ?? 200;
  if (lambda === 0 && !stronglyConnected(rho.map((row, x) => row.map((r, y) => (opts.k ? opts.k[x][y] : 1) * r)))) {
    return { u: Array<number>(m).fill(0), loss: NaN, gradient: NaN, converged: false };
  }
  let u = Array<number>(m).fill(0);
  let f = loss(rho, u, lambda, opts.k);
  for (let it = 0; it < maxSteps; it++) {
    const { g, H } = gradHess(rho, u, lambda, opts.k);
    const gn = Math.max(...g.map(Math.abs));
    if (gn < 1e-10) return { u, loss: f, gradient: gn, converged: true };
    if (lambda === 0) for (let x = 0; x < m; x++) for (let y = 0; y < m; y++) H[x][y] += 1 / m;
    const step = solve(H, g);
    let t = 1, next = u, fn = f;
    for (let tries = 0; tries < 60; tries++) {
      next = u.map((v, x) => v - t * step[x]);
      fn = loss(rho, next, lambda, opts.k);
      if (fn <= f - 1e-4 * t * sum(g.map((v, x) => v * step[x]))) break;
      t /= 2;
    }
    if (Math.max(...next.map((v) => Math.abs(v))) > 50) return { u: next, loss: fn, gradient: gn, converged: false };
    u = next;
    f = fn;
  }
  const { g } = gradHess(rho, u, lambda, opts.k);
  return { u, loss: f, gradient: Math.max(...g.map(Math.abs)), converged: false };
}

// ---- Orders and winners ---------------------------------------------------------

// The alternatives that score highest (within tol), in index order.
export function top(scores: number[], tol = 1e-9): number[] {
  const best = Math.max(...scores);
  return scores.flatMap((s, x) => (s >= best - tol ? [x] : []));
}

// The pairwise order of scores: sign(s(x) - s(y)) for each pair x < y, ties
// (within tol) as 0. Two score lists rank alike when these agree.
export function order(scores: number[], tol = 1e-9): number[] {
  const out: number[] = [];
  for (let x = 0; x < scores.length; x++) for (let y = x + 1; y < scores.length; y++) {
    const d = scores[x] - scores[y];
    out.push(Math.abs(d) <= tol ? 0 : Math.sign(d));
  }
  return out;
}
export const sameOrder = (a: number[], b: number[], tol = 1e-9) => order(a, tol).join() === order(b, tol).join();

// The alternative a strict majority of comparisons favours over every other
// (rho(x, y) > 1/2 for all y), or null when none does.
export function majorityWinner(rho: Matrix, tol = 1e-12): number | null {
  for (let x = 0; x < rho.length; x++) {
    if (rho[x].every((r, y) => y === x || r > 0.5 + tol)) return x;
  }
  return null;
}

// ---- The chapter's examples -----------------------------------------------------

// Two groups of annotators: three rank A over B over C, two rank B over C over A.
export const TWO_GROUPS = "3:ABC 2:BCA";

// The utilities the chapter gives the two groups, for the expected utility
// (constructed for teaching; the comparisons depend only on the order within
// each group). Group 1's utility for B is a parameter of the figure.
export const GROUP1 = (u1B = 0.2) => [1, u1B, 0];
export const GROUP2 = [0, 1, 0.5];
export const groups = (share: number, u1B = 0.2): Context[] => [
  { weight: share, utility: GROUP1(u1B) },
  { weight: 1 - share, utility: GROUP2 },
];

// The paper's Proposition 3.3 (proof in its Appendix A.5): z uniform on [0, 1];
// u(a) = 10 if z <= 0.6 else 0; u(b) = 3 if z <= 0.9 else 1; u(c) = 2. The three
// intervals of z are three contexts.
export const PROP33: Context[] = [
  { weight: 0.6, utility: [10, 3, 2] },
  { weight: 0.3, utility: [0, 3, 2] },
  { weight: 0.1, utility: [0, 1, 2] },
];

// The regularization the chapter's figure uses: small, so the fit is close to
// the unregularized one, but positive, so a minimizer exists for every share.
export const FIGURE_LAMBDA = 0.01;
