// Voters who think about when their vote counts: the two strategic models the
// jury chapter (zh/truth/14-jury.md, section sec-jt-strategic) reports.
//
// Both models share the jury theorem's setting: two states of the world, a
// common goal (choose the alternative that matches the state), and a private
// signal per voter, independent given the state. What they add is that a voter
// asks what her vote changes. A vote changes the outcome only when the other
// votes are split so that hers decides: she is pivotal. If the others vote on
// their signals, being pivotal tells her something about their signals, and a
// voter who conditions on it may want to vote against her own signal.
//
// Austen-Smith and Banks (1996), model I. States A and B, prior pi on A.
// Signals s in {0, 1}: Pr[s = 0 | A] = qa, Pr[s = 1 | B] = qb, both in
// (1/2, 1). A rule is anonymous and monotonic, given by k_f: B wins if and only
// if it receives more than k_f votes; majority rule on n (odd) voters is
// k_f = (n - 1)/2. Sincere voting: vote for the alternative more likely right
// given one's own signal. Informative voting: A on signal 0, B on signal 1.
// Rational voting: a Nash equilibrium of the Bayesian game.
//
// Feddersen and Pesendorfer (1999 PNAS restatement of their 1998 model).
// Guilty or innocent, equally likely. Each juror sees a signal g or i, correct
// with probability 0.8 by default. A juror wants to convict if and only if the
// probability of guilt exceeds z, the threshold of reasonable doubt. k of the n
// jurors' votes are needed to convict (k = n is unanimity). Equilibria are
// symmetric: all jurors with the same signal use the same, possibly mixed,
// strategy.

import { binomialPmf } from "./jury.ts";

const LN = Math.log;

// ---- Austen-Smith and Banks, model I ------------------------------------------------

export interface AsbModel { n: number; qa: number; qb: number; pi: number }

// Log of the likelihood ratio of B to A for a profile with k ones among n
// signals: [qb/(1-qa)]^k [(1-qb)/qa]^(n-k), the right-hand side of their
// relationships 5 to 7.
export const asbLogRatio = (m: AsbModel, k: number, n = m.n) =>
  k * LN(m.qb / (1 - m.qa)) + (n - k) * LN((1 - m.qb) / m.qa);

// Probability of state A given k ones among n signals.
export function asbPosteriorA(m: AsbModel, k: number, n = m.n): number {
  const lo = LN(m.pi / (1 - m.pi)) - asbLogRatio(m, k, n);
  return 1 / (1 + Math.exp(-lo));
}

// k*: the largest number of ones at which the group, knowing every signal,
// prefers A (their relationship 7). Null if A is preferred at every k or at
// none, the trivial cases the paper sets aside.
export function asbKStar(m: AsbModel): number | null {
  const prefersA = (k: number) => LN(m.pi / (1 - m.pi)) > asbLogRatio(m, k);
  if (!prefersA(0) || prefersA(m.n)) return null;
  let k = 0;
  while (prefersA(k + 1)) k++;
  return k;
}

// Sincere voting is informative when a voter who saw 0 prefers A and one who
// saw 1 prefers B (relationships 3 and 4).
export function asbSincereIsInformative(m: AsbModel): boolean {
  return m.pi * m.qa > (1 - m.pi) * (1 - m.qb) && (1 - m.pi) * m.qb > m.pi * (1 - m.qa);
}

// Under informative voting by everyone else, the best vote of a voter with
// signal s who conditions on being pivotal under rule k_f: exactly k_f of the
// others voted B, so the group's signals hold k_f + s ones. Informative voting
// is rational exactly when this is A for s = 0 and B for s = 1 (Lemma 2: when
// k_f = k*). Returns the voter's probability of A at the pivotal event too.
export function asbPivotalVote(m: AsbModel, kf: number, s: 0 | 1): { vote: "A" | "B"; posteriorA: number } {
  const posteriorA = asbPosteriorA(m, kf + s);
  return { vote: posteriorA > 0.5 ? "A" : "B", posteriorA };
}

export function asbInformativeIsRational(m: AsbModel, kf: number): boolean {
  return asbPivotalVote(m, kf, 0).vote === "A" && asbPivotalVote(m, kf, 1).vote === "B";
}

// The jury theorem's inputs under informative voting (relationships 8 and 9):
// p, the probability that a voter is right, and r, the probability that two
// voters are both right.
export const asbCompetence = (m: AsbModel) => m.pi * m.qa + (1 - m.pi) * m.qb;
export const asbBothRight = (m: AsbModel) => m.pi * m.qa ** 2 + (1 - m.pi) * m.qb ** 2;

// Model II: each voter sees two independent draws with qa = qb = q, prior
// pi != 1/2, majority rule. S is the number of ones (0, 1, 2); a sincere voter
// with S = 1 follows the prior. For pi > 1/2 sincere voting is A unless S = 2.
// p and r are those of Example 2 (whose printed formula for r has a typo; see
// the tests).
export interface AsbModel2 { n: number; q: number; pi: number }
export function asb2Sincere(m: AsbModel2): { p: number; r: number; informative: boolean } {
  const { q, pi } = m;
  // Relationships 13 and 14.
  const informative = pi / (1 - pi) > ((1 - q) / q) ** 2 && pi / (1 - pi) < (q / (1 - q)) ** 2;
  // Probability that a voter votes A when A is true, and B when B is true.
  const aIfA = pi > 0.5 ? q * q + 2 * q * (1 - q) : q * q;
  const bIfB = pi > 0.5 ? q * q : q * q + 2 * q * (1 - q);
  return { p: pi * aIfA + (1 - pi) * bIfB, r: pi * aIfA ** 2 + (1 - pi) * bIfB ** 2, informative };
}

// In model II with everyone else sincere, the probability of A that a voter
// with S = 1 holds when she is pivotal: (n-1)/2 others voted for each side.
export function asb2PivotalPosteriorA(m: AsbModel2): number {
  const { n, q, pi } = m;
  const d = (n - 1) / 2;
  const [aIfA, aIfB] = pi > 0.5 ? [1 - (1 - q) ** 2, 1 - q * q] : [q * q, (1 - q) ** 2];
  // Her own S = 1 has the same likelihood in both states and drops out.
  const lo = LN(pi / (1 - pi)) + d * (LN(aIfA) + LN(1 - aIfA)) - d * (LN(aIfB) + LN(1 - aIfB));
  return 1 / (1 + Math.exp(-lo));
}

// ---- Feddersen and Pesendorfer: the jury ----------------------------------------------

export interface Jury { n: number; k: number; z: number; accuracy?: number }

// Probability of guilt given k guilty signals among n (their formula 3).
export function guiltPosterior(k: number, n: number, accuracy = 0.8): number {
  const a = accuracy;
  const g = a ** k * (1 - a) ** (n - k), i = (1 - a) ** k * a ** (n - k);
  return g / (g + i);
}

// A symmetric strategy: the probability that a juror with signal g, and one
// with signal i, votes to convict.
export interface Strategy { g: number; i: number }

// The probability that one juror votes to convict, when the defendant is
// guilty and when innocent.
export function convictRates(s: Strategy, accuracy = 0.8): { guilty: number; innocent: number } {
  return {
    guilty: accuracy * s.g + (1 - accuracy) * s.i,
    innocent: (1 - accuracy) * s.g + accuracy * s.i,
  };
}

// Log odds of guilt for a juror with signal `signal` who conditions on being
// pivotal: exactly k - 1 of the other n - 1 jurors vote to convict. Null when
// that event cannot happen.
export function pivotalLogOdds(j: Jury, s: Strategy, signal: "g" | "i"): number | null {
  const a = j.accuracy ?? 0.8;
  const { guilty: cg, innocent: ci } = convictRates(s, a);
  const lp = (c: number, x: number) => (x === 0 ? 0 : c <= 0 ? -Infinity : x * LN(c));
  const lg = lp(cg, j.k - 1) + lp(1 - cg, j.n - j.k);
  const li = lp(ci, j.k - 1) + lp(1 - ci, j.n - j.k);
  if (lg === -Infinity && li === -Infinity) return null;
  const own = signal === "g" ? LN(a / (1 - a)) : LN((1 - a) / a);
  return own + lg - li;
}

// The probabilities of the two errors under a strategy: an innocent defendant
// convicted (k or more convict votes) and a guilty one acquitted.
export function errorRates(j: Jury, s: Strategy): { convictInnocent: number; acquitGuilty: number } {
  const { guilty, innocent } = convictRates(s, j.accuracy ?? 0.8);
  const atLeast = (c: number) => binomialPmf(j.n, c).slice(j.k).reduce((x, y) => x + y, 0);
  return { convictInnocent: atLeast(innocent), acquitGuilty: 1 - atLeast(guilty) };
}

// Whether a strategy is a symmetric equilibrium: each signal's mixing weight is
// a best response given the pivotal event (strictly preferred action played
// for sure, a mixture only when indifferent). Never pivotal: anything goes.
export function isEquilibrium(j: Jury, s: Strategy, tol = 1e-9): boolean {
  const t = LN(j.z / (1 - j.z));
  for (const signal of ["g", "i"] as const) {
    const lo = pivotalLogOdds(j, s, signal);
    if (lo === null) continue;
    const x = s[signal];
    if (lo > t + tol && x < 1 - tol) return false;
    if (lo < t - tol && x > tol) return false;
    if (x > tol && x < 1 - tol && Math.abs(lo - t) > tol) return false;
  }
  return true;
}

export type EquilibriumKind = "informative" | "g-mixes" | "i-mixes" | "nobody-convicts";
export interface JuryEquilibrium { kind: EquilibriumKind; strategy: Strategy; convictInnocent: number; acquitGuilty: number }

// Solve for the symmetric equilibrium in which votes respond to signals, the
// kind the 1999 figure reports: jurors vote their signal (informative); or g
// jurors convict and i jurors mix (rules that ask for many votes); or i jurors
// acquit and g jurors mix (rules that ask for few). If there is none, a
// juror's signal is too weak for her vote to respond to it, and the
// equilibrium is that nobody convicts: a g juror who would acquit even when
// the others' convict votes are vanishingly rare acquits (with one vote to
// convict this is the paper's own case). For thresholds z of at least one
// half the solver finds one of these four on every jury the tests try.
export function juryEquilibrium(j: Jury): JuryEquilibrium {
  const t = LN(j.z / (1 - j.z));
  const done = (kind: EquilibriumKind, strategy: Strategy): JuryEquilibrium => ({ kind, strategy, ...errorRates(j, strategy) });
  const informative = { g: 1, i: 0 };
  if (isEquilibrium(j, informative)) return done("informative", informative);
  // Bisect on the mixing weight; the pivotal odds are monotonic in it.
  const solve = (f: (x: number) => number): number | null => {
    let lo = 1e-12, hi = 1 - 1e-12;
    const flo = f(lo), fhi = f(hi);
    if (Math.sign(flo) === Math.sign(fhi)) return null;
    for (let it = 0; it < 200; it++) {
      const mid = (lo + hi) / 2;
      if (Math.sign(f(mid)) === Math.sign(flo)) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  };
  const iMix = solve((x) => (pivotalLogOdds(j, { g: 1, i: x }, "i") ?? -Infinity) - t);
  if (iMix !== null && isEquilibrium(j, { g: 1, i: iMix }, 1e-7)) return done("i-mixes", { g: 1, i: iMix });
  const gMix = solve((x) => (pivotalLogOdds(j, { g: x, i: 0 }, "g") ?? -Infinity) - t);
  if (gMix !== null && isEquilibrium(j, { g: gMix, i: 0 }, 1e-7)) return done("g-mixes", { g: gMix, i: 0 });
  const eps = 1e-9;
  if ((pivotalLogOdds(j, { g: eps, i: 0 }, "g") ?? Infinity) < t) return done("nobody-convicts", { g: 0, i: 0 });
  throw new Error(`no symmetric equilibrium found for n=${j.n} k=${j.k} z=${j.z}`);
}

// The same errors when every juror votes her signal, whatever the rule: the
// Condorcet-style assumption the strategic model drops.
export const naiveErrors = (j: Jury) => errorRates(j, { g: 1, i: 0 });

// Unanimity in closed form. A juror is pivotal only when the other n - 1 all
// convict. With g jurors convicting and i jurors convicting with weight x, a
// pivotal i juror is indifferent when
//   (1 - a)/a * (cg/ci)^(n-1) = z/(1 - z),
// so cg/ci = L^(1/(n-1)) with L = a/(1 - a) * z/(1 - z), and x solves the
// linear equation a + (1 - a)x = R((1 - a) + a x). Null when the solution is
// not in (0, 1): then voting the signal is itself an equilibrium (x <= 0).
export function unanimityMixing(n: number, z: number, accuracy = 0.8): number | null {
  const a = accuracy, L = (a / (1 - a)) * (z / (1 - z)), R = L ** (1 / (n - 1));
  const x = (a - (1 - a) * R) / (a * R - (1 - a));
  return x > 0 && x < 1 ? x : null;
}

// As the jury grows under unanimity, the two errors tend to limits that are
// not zero: an innocent defendant is convicted with probability L^(-l/(l-1))
// and a guilty one with probability L^(-1/(l-1)), where l = a/(1 - a). (Each
// juror's chance of an acquit vote is (1 - a)(1 - x) if guilty and a(1 - x) if
// innocent; the indifference condition makes their difference times n tend to
// ln L.)
export function unanimityLimit(z: number, accuracy = 0.8): { convictInnocent: number; acquitGuilty: number } {
  const a = accuracy, l = a / (1 - a), L = l * (z / (1 - z));
  return { convictInnocent: L ** (-l / (l - 1)), acquitGuilty: 1 - L ** (-1 / (l - 1)) };
}

// A brute-force check of a juror's incentive, by enumerating the other jurors'
// signals and votes: the expected payoff difference between voting to convict
// and to acquit, for a juror with the given signal, when the others play s.
// Payoffs: convicting the guilty and acquitting the innocent are worth 0;
// convicting an innocent costs z, acquitting a guilty costs 1 - z, so that a
// juror prefers to convict exactly when the probability of guilt exceeds z.
export function convictAdvantage(j: Jury, s: Strategy, signal: "g" | "i"): number {
  const a = j.accuracy ?? 0.8;
  const own = (guilty: boolean) => (signal === "g") === guilty ? a : 1 - a;
  let adv = 0;
  for (const guilty of [true, false]) {
    const c = guilty ? convictRates(s, a).guilty : convictRates(s, a).innocent;
    const others = binomialPmf(j.n - 1, c);
    // Her vote matters only when exactly k - 1 others convict.
    const pivotal = others[j.k - 1] ?? 0;
    const weight = 0.5 * own(guilty) * pivotal;
    adv += weight * (guilty ? 1 - j.z : -j.z);
  }
  return adv;
}
