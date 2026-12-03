// Choosing a statement by a welfare function over predicted approvals
// (chapter 28, zh/ai/28-mediators.md). Nothing here draws.
//
// Bakker et al. (2022, p. 5) rank candidate statements by an isoelastic
// welfare function of the approvals the reward model predicts for each member
// of the group. The paper writes the parameter as α; the book reserves α, so
// it is θ here:
//
//     W_θ(u) = ( (1/n) Σ_i u_i^(1−θ) )^(1/(1−θ))      θ ≥ 0, θ ≠ 1
//     W_1(u) = (Π_i u_i)^(1/n)                          the geometric mean
//     W_∞(u) = min_i u_i                                the limit θ → ∞
//
// θ = 0 is the mean (utilitarian), θ = 1 ranks like the product (Bernoulli-
// Nash), θ → ∞ is the minimum (Rawlsian, max-min). The paper assumes
// approvals are cardinal and comparable between people and positive, which a
// 1-7 scale provides; the scale's zero matters for every θ > 0.

export type Table = number[][]; // rows: statements, columns: people

export function welfare(u: number[], theta: number): number {
  const n = u.length;
  if (n === 0) throw new Error("no people");
  if (u.some((v) => !(v > 0))) throw new Error("approvals must be positive");
  if (theta === Infinity) return Math.min(...u);
  if (Math.abs(theta - 1) < 1e-12) return Math.exp(u.reduce((s, v) => s + Math.log(v), 0) / n);
  const p = 1 - theta;
  return Math.pow(u.reduce((s, v) => s + Math.pow(v, p), 0) / n, 1 / p);
}

export interface Choice { winner: number; scores: number[]; tied: number[] }

// The statement with the highest welfare; ties go to the earlier statement and
// are reported, so a caller can say when the pick depended on the order.
export function choose(table: Table, theta: number): Choice {
  const scores = table.map((row) => welfare(row, theta));
  const best = Math.max(...scores);
  const tied = scores.flatMap((s, k) => (Math.abs(s - best) <= 1e-9 * Math.max(1, Math.abs(best)) ? [k] : []));
  return { winner: tied[0], scores, tied };
}

export const leastSatisfied = (row: number[]) => Math.min(...row);
export const whoIsLeast = (row: number[]) => row.flatMap((v, i) => (v === Math.min(...row) ? [i] : []));

// ---- the chapter's example ----------------------------------------------------
//
// Moot's five-member release circle (chapter 21, @sec-mg-consent) and four
// statements a model might draft on removing the first-version client
// interface. The numbers are predicted approvals on a 1-7 scale, constructed
// for the book; member 5 maintains the Java client.

export const MEMBERS = 5;
export const THETAS = [0, 0.5, 1, 2, 10, Infinity];
export const EXAMPLE: Table = [
  [7, 7, 6, 6, 1], // S1: remove it in the next major version
  [6, 6, 5, 5, 3], // S2: remove it; the next version keeps a compatibility switch
  [4, 4, 4, 4, 5], // S3: put it behind a switch that is off by default, decide again one version later
  [2, 2, 3, 3, 7], // S4: keep it
];
export const SCALE = { min: 1, max: 7 };
