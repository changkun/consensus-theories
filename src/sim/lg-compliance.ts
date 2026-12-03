// The loser's choice between accepting a defeat and subverting the outcome, for
// the chapter on legitimacy (zh/organization/20-legitimacy.md). Nothing here draws.
//
// This is the book's own minimal formalization of an argument Przeworski makes in
// words: political forces keep to the institutions when they expect to achieve
// something within them, at present or in a not too distant future, and see
// little to gain outside them (Crises of Democracy, 2019, pp. 7-9, in the
// publisher's excerpt). No text read for the chapter writes it as an inequality,
// so the symbols, the timing and the payoffs below are chosen here.
//
// A party has just lost an election (period 0) and chooses once:
//   accept    it is out of office this period (value L) and contests every later
//             election, winning each with probability w, independently; a period
//             in office is worth G, a period out of office L.
//   subvert   it pays c at once; with probability r it takes office for good
//             (G in every period from now on), otherwise it is excluded for good
//             (0 in every period).
// Values are discounted by delta per period, 0 <= delta < 1, and the party is risk
// neutral, so it compares expected discounted sums:
//   A = L + delta / (1 - delta) * (w G + (1 - w) L)
//   D = -c + r G / (1 - delta)
// It accepts when A >= D, that is when
//   r G <= L + delta w (G - L) + (1 - delta) c,
// so for G > 0 the largest r at which it still accepts is
//   rStar = (L + delta w (G - L) + (1 - delta) c) / G.
// Ties count as accepting.
//
// The tests (test/lg-compliance.test.ts) check the closed forms against
// finite-horizon sums, the chapter's worked example, every comparative statement
// the chapter makes, and the exercise's answer.
//
// The chapter also reads the winner-loser gap off Nadeau, Daoust and Dassonneville
// (Political Studies 71(2), 2023, Table 1, Model 2): satisfaction with democracy
// on a 0-3 scale, winners and losers each against abstainers, both interacted
// with the V-Dem electoral democracy index. The gap at index value x is the
// book's own calculation from the printed coefficients; the article gives no
// covariance, so no interval is computed here.

export interface Stakes {
  w: number; // probability of winning each later election
  G: number; // value of a period in office
  L: number; // value of a period out of office, within the institutions
  c: number; // one-time cost of subverting
  r: number; // probability that subversion succeeds
  delta: number; // discount factor, 0 <= delta < 1
}

export const EXAMPLE: Stakes = { w: 0.4, G: 10, L: 4, c: 2, r: 0.3, delta: 0.9 };

// The expected discounted value of accepting the defeat.
export function accept(s: Stakes): number {
  return s.L + (s.delta / (1 - s.delta)) * (s.w * s.G + (1 - s.w) * s.L);
}

// The expected discounted value of trying to overturn it.
export function subvert(s: Stakes): number {
  return -s.c + (s.r * s.G) / (1 - s.delta);
}

// The largest probability of successful subversion at which the party still
// accepts. Above 1 it accepts whatever r is.
export function rStar(s: Omit<Stakes, "r">): number {
  return (s.L + s.delta * s.w * (s.G - s.L) + (1 - s.delta) * s.c) / s.G;
}

export function accepts(s: Stakes): boolean {
  return accept(s) >= subvert(s) - 1e-9;
}

// The smallest w at which the party accepts, given the other stakes: 0 when it
// accepts even with no chance of winning, Infinity when no w in [0, 1] suffices.
export function wStar(s: Omit<Stakes, "w">): number {
  const need = s.r * s.G - s.L - (1 - s.delta) * s.c; // what delta w (G - L) must cover
  if (need <= 0) return 0;
  const per = s.delta * (s.G - s.L);
  if (per <= 0 || need > per + 1e-12) return Infinity;
  return need / per;
}

// The same two values summed period by period up to a horizon, from the
// distribution of what the party holds in each period. Used to check the closed
// forms; with a long horizon the remainder is below delta^T times the largest value.
export function acceptSum(s: Stakes, T: number): number {
  let sum = s.L, d = 1;
  for (let t = 1; t < T; t++) { d *= s.delta; sum += d * (s.w * s.G + (1 - s.w) * s.L); }
  return sum;
}

export function subvertSum(s: Stakes, T: number): number {
  let sum = -s.c, d = 1;
  for (let t = 0; t < T; t++) { sum += d * (s.r * s.G + (1 - s.r) * 0); d *= s.delta; }
  return sum;
}
