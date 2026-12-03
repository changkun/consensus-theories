// The cost curves of the calculus of consent, for the chapter on veto, exit and forks
// (zh/organization/23-exit.md). Nothing here draws.
//
// Buchanan and Tullock (The Calculus of Consent, 1962, ch. 6) take one individual and
// one activity and draw two curves over the number of members whose agreement a
// collective decision requires: the expected external costs, which fall as more must
// agree and vanish at unanimity (their Figure 1), and the expected costs of
// decision-making, which rise and may rise at an increasing rate, sharply near
// unanimity (Figure 2). The individual chooses the rule at the lowest point of the
// vertical sum (Figure 3); footnote 59 gives the same choice as equal first
// derivatives, signs disregarded. They give no formulas. The forms below are the
// book's illustration, chosen to have the shapes of their figures:
//
//   s in [0, 1]       the share of the group that must agree
//   C(s) = A (1 - s)^gamma     external costs: C(1) = 0; convex for gamma > 1 (Figure 1);
//                              for gamma < 1 it stays high until near unanimity and
//                              then bends down sharply, the shape of Figure 4
//   D(s) = B s / (1 - s + h)   decision costs: D(0) = 0, increasing and convex; the
//                              smaller h, the steeper near unanimity, and as h -> 0
//                              D(1) grows without bound
//   T(s) = C(s) + D(s)
//
// The tests (test/vx-consent.test.ts) check the shapes, the chapter's worked example,
// the marginal condition at an interior minimum, the comparative statements the
// chapter makes, and the five-maintainer case.

export interface Curves {
  A: number; // external costs when one member can act for the group (s = 0)
  gamma: number; // curvature of the external costs
  B: number; // scale of the decision costs
  h: number; // how far from unanimity the decision costs turn steep (> 0)
}

export const DEFAULT: Curves = { A: 10, gamma: 2, B: 1, h: 0.25 };
// The same decision costs with external costs that stay high until near unanimity.
export const PROTECTIVE: Curves = { ...DEFAULT, gamma: 0.5 };

// A simple majority in a large group: just over half (their (N/2 + 1)/N).
export const MAJORITY = 0.5;

export const external = (c: Curves, s: number) => c.A * Math.pow(1 - s, c.gamma);
export const decision = (c: Curves, s: number) => (c.B * s) / (1 - s + c.h);
export const total = (c: Curves, s: number) => external(c, s) + decision(c, s);

// First derivatives, for the marginal condition of footnote 59.
export const dExternal = (c: Curves, s: number) => -c.A * c.gamma * Math.pow(1 - s, c.gamma - 1);
export const dDecision = (c: Curves, s: number) => (c.B * (1 + c.h)) / (1 - s + c.h) ** 2;

export interface Best { s: number; T: number }

// The share with the lowest total cost on [0, 1]: a grid, then golden-section search in
// the cells beside the best grid point (T need not be unimodal on the whole interval).
export function best(c: Curves, n = 2000): Best {
  let k = 0, bestT = Infinity;
  for (let i = 0; i <= n; i++) {
    const t = total(c, i / n);
    if (t < bestT) { bestT = t; k = i; }
  }
  let lo = Math.max(0, (k - 1) / n), hi = Math.min(1, (k + 1) / n);
  const g = (Math.sqrt(5) - 1) / 2;
  for (let it = 0; it < 80; it++) {
    const a = hi - g * (hi - lo), b = lo + g * (hi - lo);
    if (total(c, a) <= total(c, b)) hi = b; else lo = a;
  }
  const s = (lo + hi) / 2;
  const cand: Best[] = [{ s, T: total(c, s) }, { s: k / n, T: bestT }, { s: 1, T: total(c, 1) }, { s: 0, T: total(c, 0) }];
  return cand.reduce((m, x) => (x.T < m.T - 1e-12 ? x : m));
}

// A group of N members can only require K of them, K = 1, ..., N: the share K/N with
// the lowest total cost (ties go to the smaller K).
export function bestOf(c: Curves, N: number): { K: number; s: number; T: number } {
  let out = { K: 1, s: 1 / N, T: total(c, 1 / N) };
  for (let K = 2; K <= N; K++) {
    const T = total(c, K / N);
    if (T < out.T - 1e-12) out = { K, s: K / N, T };
  }
  return out;
}

// The curves sampled for drawing: n + 1 shares from 0 to 1.
export function sample(c: Curves, n = 200): Array<{ s: number; C: number; D: number; T: number }> {
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = i / n;
    return { s, C: external(c, s), D: decision(c, s), T: total(c, s) };
  });
}
