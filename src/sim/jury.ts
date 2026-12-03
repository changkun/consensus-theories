// How often a majority is right: the probability calculus of the jury theorem,
// for the chapter on it (zh/truth/14-jury.md) and for every later chapter that
// counts votes on a question with a correct answer (chapter 29 votes among
// language models whose errors are correlated). Nothing here draws.
//
// The setting throughout: a question with two answers, exactly one correct. A
// voter's competence is the probability that her vote is the correct answer,
// the same whichever answer is correct. Each voter casts one vote; the answer
// with more votes wins.
//
// Ties. With an even number of voters the votes can split evenly. `ties` says
// what a tie counts as: "wrong" (a tie is no correct majority, the convention
// of Dietrich and Spiekermann's encyclopedia entry, under which accuracy falls
// from one voter to two), or "coin" (a fair coin decides, so a tie counts one
// half). With an odd number of voters there are no ties and the two agree.
//
// One primitive serves every model: a mixture of problem types. On a problem
// of a given type each voter is correct with her own competence, independently
// of the others; which type the problem is, is random. The type is the common
// cause: everything the voters share (the evidence they read, how misleading
// it is, the training they had) and the state of the world. Then
//
//   independent voters          one type, every voter the same competence
//   heterogeneous voters        one type, a competence per voter
//   easy and hard problems      two types, competence c and 1 - c
//   correlated voters           the same two types, chosen to give a stated
//                               average competence and correlation (below)
//
// Correlation. Under a mixture the correctness events of two voters with the
// same competences are positively correlated: knowing one voter was right
// makes an easy problem more likely. With mean competence m and the variance v
// of the competence across types, the probability that two given voters are
// both right is m^2 + v, and their correlation coefficient is
// rho = v / (m (1 - m)).
//
// The ceiling belongs to a model, not to (m, rho). As the number of voters
// grows, majority accuracy under a mixture tends to P(c > 1/2) + P(c = 1/2)/2,
// where c is the competence on the random problem type. Two families of
// mixtures with the same m and rho give different ceilings (see `majorityBeta`).
// The book's common-cause model, `commonCause(m, rho)`, is the two-type family:
// it is the only one whose types are exactly "the shared evidence points to the
// truth" and "the shared evidence misleads", as in Dietrich and Spiekermann's
// easy/hard theorem.
//
// Scope. Everything down to the section "Several answers" is about two
// answers. There `rho` is the correlation of correctness events, and with two
// answers every wrong vote goes to the one wrong answer. The last sections,
// written for chapter 29, take questions with m options and the plurality
// vote: a question type is then a probability vector over the options, and
// two voters can agree on the same wrong answer. With m = 2 they reduce to
// the functions above (the tests check this). The models fitted there to a
// measured statistic are homogeneous: every voter has the same answer
// distribution on a given question type.

import { betaCdf, logGamma } from "bookkit/figures/lib/stats.ts";

export type Ties = "wrong" | "coin";

const LN = Math.log;
const logChoose = (n: number, k: number) => logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
// log(p^k), with 0^0 = 1.
const logPow = (p: number, k: number) => (k === 0 ? 0 : p <= 0 ? -Infinity : k * LN(p));

// ---- Counting correct votes ------------------------------------------------------

// The distribution of the number of correct votes among n voters of competence
// p: entry k is C(n, k) p^k (1-p)^(n-k), computed in log space so that n in the
// thousands does not underflow.
export function binomialPmf(n: number, p: number): number[] {
  return Array.from({ length: n + 1 }, (_, k) => Math.exp(logChoose(n, k) + logPow(p, k) + logPow(1 - p, n - k)));
}

// The same for voters with competences ps[0], ps[1], ...: the Poisson binomial
// distribution, by adding one voter at a time.
export function poissonBinomialPmf(ps: readonly number[]): number[] {
  let pmf = [1];
  for (const p of ps) {
    const next = Array<number>(pmf.length + 1).fill(0);
    pmf.forEach((x, k) => { next[k] += x * (1 - p); next[k + 1] += x * p; });
    pmf = next;
  }
  return pmf;
}

// The probability that the majority is correct, from the distribution of the
// number of correct votes.
export function majorityFromPmf(pmf: readonly number[], ties: Ties = "coin"): number {
  const n = pmf.length - 1;
  let s = 0;
  pmf.forEach((x, k) => {
    if (2 * k > n) s += x;
    else if (2 * k === n && ties === "coin") s += x / 2;
  });
  return Math.min(1, s);
}

// Formula (jt-majority): n independent voters of competence p.
export const majority = (n: number, p: number, ties: Ties = "coin") => majorityFromPmf(binomialPmf(n, p), ties);

// Independent voters with competences ps.
export const majorityOf = (ps: readonly number[], ties: Ties = "coin") => majorityFromPmf(poissonBinomialPmf(ps), ties);

// The change in majority accuracy from n to n + 2 voters (n odd), in closed
// form: C(n, (n-1)/2) (p(1-p))^((n+1)/2) (2p - 1). The proof of the theorem in
// the chapter derives it; the tests check it against `majority`.
export function stepGain(n: number, p: number): number {
  if (n % 2 !== 1) throw new Error("stepGain needs an odd n");
  const m = (n - 1) / 2;
  return Math.exp(logChoose(n, m) + (m + 1) * LN(p * (1 - p))) * (2 * p - 1);
}

// ---- Problem types: the common-cause primitive -------------------------------------

// A problem type: how likely it is, and the competence of each voter on it.
// `p` is one number when every voter has the same competence.
export interface ProblemType { weight: number; p: number | readonly number[] }

function check(types: readonly ProblemType[]) {
  const w = types.reduce((s, t) => s + t.weight, 0);
  if (Math.abs(w - 1) > 1e-9) throw new Error(`problem type weights sum to ${w}, not 1`);
}

// Majority accuracy when the problem type is random and the voters are
// independent given the type. With a single type this is `majority` or
// `majorityOf`.
export function majorityMixture(n: number, types: readonly ProblemType[], ties: Ties = "coin"): number {
  check(types);
  for (const t of types)
    if (typeof t.p !== "number" && t.p.length !== n) throw new Error(`a competence list of length ${t.p.length} for ${n} voters`);
  return types.reduce((s, t) => {
    const acc = typeof t.p === "number" ? majority(n, t.p, ties) : majorityOf(t.p, ties);
    return s + t.weight * acc;
  }, 0);
}

// The limit of majority accuracy as the number of voters grows, for types
// with a single competence each: the weight of the types on which voters are
// more often right than wrong, plus half the weight of those on which they
// are exactly at one half.
export function mixtureLimit(types: readonly ProblemType[]): number {
  check(types);
  return types.reduce((s, t) => {
    if (typeof t.p !== "number") throw new Error("mixtureLimit needs one competence per type");
    return s + t.weight * (t.p > 0.5 ? 1 : t.p === 0.5 ? 0.5 : 0);
  }, 0);
}

// Average competence, the probability that two voters are both right, and the
// correlation between their correctness events, for types with one competence each.
export function mixtureMoments(types: readonly ProblemType[]): { mean: number; bothRight: number; rho: number } {
  check(types);
  let mean = 0, both = 0;
  for (const t of types) {
    if (typeof t.p !== "number") throw new Error("mixtureMoments needs one competence per type");
    mean += t.weight * t.p;
    both += t.weight * t.p * t.p;
  }
  const v = mean * (1 - mean);
  return { mean, bothRight: both, rho: v > 0 ? (both - mean * mean) / v : 0 };
}

// ---- The book's common-cause model -------------------------------------------------

// Easy and hard problems (Dietrich and Spiekermann's dichotomy): with
// probability e the shared evidence points to the truth and each voter is
// right with probability a; otherwise it misleads and each voter is right with
// probability 1 - a.
export function easyHard(e: number, a: number): ProblemType[] {
  return [{ weight: e, p: a }, { weight: 1 - e, p: 1 - a }];
}

// The easy/hard model with a given average competence m (> 1/2) and
// correlation rho (0 <= rho <= 1) between any two voters' correctness. The
// pair (e, a) is unique: with u = 2a - 1 and v = 2e - 1, the mean is
// 1/2 + uv/2 and the variance across types is (1 - v^2) u^2 / 4, so
// v^2 = 1 / (1 + 4 rho m (1-m) / (2m - 1)^2) and u = (2m - 1) / v.
// rho = 0 gives e = 1 and a = m (independent voters); rho = 1 gives a = 1 and
// e = m (every voter copies the evidence).
export interface CommonCause { e: number; a: number; types: ProblemType[] }
export function commonCause(m: number, rho: number): CommonCause {
  if (!(m > 0.5 && m < 1)) throw new Error("commonCause needs an average competence between 1/2 and 1");
  if (!(rho >= 0 && rho <= 1)) throw new Error("commonCause needs a correlation between 0 and 1");
  const k = (4 * rho * m * (1 - m)) / (2 * m - 1) ** 2;
  const v = 1 / Math.sqrt(1 + k);
  const u = Math.min(1, (2 * m - 1) / v);
  const e = (1 + v) / 2, a = (1 + u) / 2;
  return { e, a, types: easyHard(e, a) };
}

export const majorityCommonCause = (n: number, m: number, rho: number, ties: Ties = "coin") => majorityMixture(n, commonCause(m, rho).types, ties);

// The ceiling of the common-cause model: the probability that the shared
// evidence points to the truth.
export const commonCauseCeiling = (m: number, rho: number) => commonCause(m, rho).e;

// ---- After the votes are in ---------------------------------------------------------

// The probability that the majority is right once the votes are seen to split
// k for one answer and n - k for the other (k > n/2), when the two answers are
// equally likely beforehand and competence is the same whichever is correct.
// For independent voters this is p^k (1-p)^(n-k) over the same plus
// p^(n-k) (1-p)^k; a 3:2 split among voters of competence p gives exactly p.
export function majorityRightGivenSplit(types: readonly ProblemType[], n: number, k: number): number {
  check(types);
  if (!(2 * k > n && k <= n)) throw new Error("k must be a majority of n");
  let right = 0, total = 0;
  for (const t of types) {
    if (typeof t.p !== "number") throw new Error("majorityRightGivenSplit needs one competence per type");
    const a = t.p ** k * (1 - t.p) ** (n - k), b = t.p ** (n - k) * (1 - t.p) ** k;
    right += t.weight * a;
    total += t.weight * (a + b);
  }
  return right / total;
}

// ---- A second family with the same mean and correlation, for comparison --------------

// Competence on the problem drawn from a Beta distribution with mean m, with
// parameters chosen so that two voters' correctness events have correlation
// rho: Beta(m (1-rho)/rho, (1-m)(1-rho)/rho). The number of correct votes is
// then beta-binomial. It has the same m and rho as `commonCause(m, rho)` and a
// different ceiling, which is why the chapter calls the ceiling a property of
// the model.
export function betaParams(m: number, rho: number): { a: number; b: number } {
  if (!(rho > 0 && rho < 1)) throw new Error("betaParams needs 0 < rho < 1");
  return { a: (m * (1 - rho)) / rho, b: ((1 - m) * (1 - rho)) / rho };
}

const logBeta = (a: number, b: number) => logGamma(a) + logGamma(b) - logGamma(a + b);

export function betaBinomialPmf(n: number, a: number, b: number): number[] {
  return Array.from({ length: n + 1 }, (_, k) => Math.exp(logChoose(n, k) + logBeta(k + a, n - k + b) - logBeta(a, b)));
}

export const majorityBeta = (n: number, m: number, rho: number, ties: Ties = "coin") => {
  const { a, b } = betaParams(m, rho);
  return majorityFromPmf(betaBinomialPmf(n, a, b), ties);
};

// The Beta family's ceiling: the probability that competence on the problem
// exceeds one half.
export const betaCeiling = (m: number, rho: number) => {
  const { a, b } = betaParams(m, rho);
  return 1 - betaCdf(0.5, a, b);
};

// The correlation coefficient between two voters' correctness events from r,
// the probability that both are right, and their competence p; and back.
export const rhoFromBothRight = (p: number, r: number) => (r - p * p) / (p * (1 - p));
export const bothRightFromRho = (p: number, rho: number) => p * p + rho * p * (1 - p);

// ---- Ladha's bound ----------------------------------------------------------------

// Austen-Smith and Banks (1996, relationship 12) state Ladha's (1992) bound
// on r, the average probability that two voters are both right: if
// r < r̂ = p - n/(n-1) (1-p)/p (p - 1/4), the majority of n voters with average
// competence p is right more often than one voter. The chapter derives the
// same bound from Cantelli's one-sided Chebyshev inequality; `cantelliBound`
// computes the inequality directly, and the tests check the two agree.
export function ladhaBound(n: number, p: number): number {
  return p - (n / (n - 1)) * ((1 - p) / p) * (p - 0.25);
}

// Cantelli: P(S <= n/2) <= Var / (Var + (np - n/2)^2) for the number S of
// correct votes, with Var = n p (1-p) + n (n-1) (r - p^2). Returns the upper
// bound on the probability that the majority is not correct (p > 1/2).
export function cantelliBound(n: number, p: number, r: number): number {
  const v = n * p * (1 - p) + n * (n - 1) * (r - p * p);
  const d = n * (p - 0.5);
  return v / (v + d * d);
}

// ---- Weighting by competence ---------------------------------------------------------

// The weight of a voter of competence p in the most accurate rule when voters
// are independent given the correct answer, the two answers are equally likely
// beforehand, and p is the same whichever answer is correct: log(p / (1-p)).
export const logOdds = (p: number) => LN(p / (1 - p));

// The accuracy of a rule on n independent voters with competences ps, by
// enumerating all 2^n patterns of right and wrong votes. `decide(right)` says
// whether the rule picks the correct answer when exactly the voters with
// right[i] are right; it may return 0.5 for a coin. For small n.
export function ruleAccuracy(ps: readonly number[], decide: (right: boolean[]) => number): number {
  const n = ps.length;
  let s = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    const right = ps.map((_, i) => ((mask >> i) & 1) === 1);
    const pr = right.reduce((x, r, i) => x * (r ? ps[i] : 1 - ps[i]), 1);
    s += pr * decide(right);
  }
  return s;
}

// The weighted majority with weights log(p/(1-p)): the answer whose voters'
// weights sum higher wins, an exact tie goes to a coin.
export function weightedMajority(ps: readonly number[]): number {
  const w = ps.map(logOdds);
  return ruleAccuracy(ps, (right) => {
    const d = right.reduce((s, r, i) => s + (r ? w[i] : -w[i]), 0);
    return Math.abs(d) < 1e-12 ? 0.5 : d > 0 ? 1 : 0;
  });
}

// The most accurate of all rules that see only the votes, by trying every
// rule: for each pattern of votes the best rule picks the answer that is more
// likely correct given that pattern. With two equally likely answers and a
// rule that treats them alike, this is the sum over vote patterns of the larger
// of P(pattern | A correct) and P(pattern | B correct), halved.
export function bestRuleAccuracy(ps: readonly number[]): number {
  const n = ps.length;
  let s = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    // Votes for A where the bit is set. If A is correct, those voters are right.
    let ifA = 1, ifB = 1;
    for (let i = 0; i < n; i++) {
      const forA = ((mask >> i) & 1) === 1;
      ifA *= forA ? ps[i] : 1 - ps[i];
      ifB *= forA ? 1 - ps[i] : ps[i];
    }
    s += Math.max(ifA, ifB) / 2;
  }
  return s;
}

// ---- Easy and hard problems with any two competences (Chen et al.) ---------------

// Dietrich and Spiekermann's theorem fixes the competence on hard problems at
// 1 - a. Chen et al. let it be any p2 < 1/2, with p1 > 1/2 on easy problems and
// a share e of easy problems; that is `majorityMixture` on the two types below.
// The step from n to n + 2 voters (n = 2h + 1) is
//   C(n, h) [ e (2 p1 - 1) u1^(h+1) - (1 - e) (1 - 2 p2) u2^(h+1) ],  u = p (1 - p),
// by `stepGain` on each type. Its sign changes at most once, at
//   h + 1 = L = log Q / log R,  Q = (1 - e)(1 - 2 p2) / (e (2 p1 - 1)),  R = u1 / u2,
// and Chen et al.'s K* is 2 L. With p1 + p2 > 1 (R < 1) the steps are positive
// while h + 1 < L and negative after: the accuracy rises to its best at
// n* = 2 ceil(L) - 1 and then falls, or falls from the start if L <= 1. With
// p1 + p2 < 1 (R > 1) the order is reversed: it falls and then rises, or rises
// throughout. With p1 + p2 = 1 every step has the sign of 2e - 1. The first
// step is up exactly when e / (1 - e) > (1 - 2 p2) u2 / ((2 p1 - 1) u1), the
// threshold 1 - 1/t in their notation. This is the book's derivation; the
// tests check it against the accuracies themselves.
export const easyHardTypes = (e: number, p1: number, p2: number): ProblemType[] => [{ weight: e, p: p1 }, { weight: 1 - e, p: p2 }];

export type Shape = "rise-fall" | "fall" | "rise" | "fall-rise" | "flat";
export interface EasyHardShape { shape: Shape; firstUp: boolean; threshold: number; kStar: number; best: number }

// The share of easy problems above which the first step (one voter to three) is up.
export function firstStepThreshold(p1: number, p2: number): number {
  const x = ((1 - 2 * p2) * p2 * (1 - p2)) / ((2 * p1 - 1) * p1 * (1 - p1));
  return x / (1 + x);
}

export function easyHardShape(e: number, p1: number, p2: number): EasyHardShape {
  if (!(p1 > 0.5 && p1 < 1 && p2 >= 0 && p2 < 0.5 && e > 0 && e < 1)) throw new Error("easyHardShape needs 1/2 < p1 < 1, 0 <= p2 < 1/2, 0 < e < 1");
  const u1 = p1 * (1 - p1), u2 = p2 * (1 - p2);
  const threshold = firstStepThreshold(p1, p2);
  const firstUp = e > threshold;
  // p2 = 0: hard problems are always wrong, and every step has the sign of the easy term.
  if (u2 === 0) return { shape: "rise", firstUp: true, threshold, kStar: Infinity, best: Infinity };
  const logQ = LN(((1 - e) * (1 - 2 * p2)) / (e * (2 * p1 - 1))), logR = LN(u1 / u2);
  if (Math.abs(logR) < 1e-12) {
    const shape: Shape = Math.abs(logQ) < 1e-12 ? "flat" : logQ < 0 ? "rise" : "fall";
    return { shape, firstUp, threshold, kStar: NaN, best: shape === "rise" ? Infinity : 1 };
  }
  const L = logQ / logR, kStar = 2 * L;
  if (logR < 0) {
    // p1 + p2 > 1: rise while h + 1 < L.
    if (L <= 1) return { shape: "fall", firstUp, threshold, kStar, best: 1 };
    return { shape: "rise-fall", firstUp, threshold, kStar, best: 2 * Math.ceil(L) - 1 };
  }
  // p1 + p2 < 1: the step is up once h + 1 > L.
  if (L < 1) return { shape: "rise", firstUp, threshold, kStar, best: Infinity };
  return { shape: "fall-rise", firstUp, threshold, kStar, best: 1 };
}

// ---- Several answers: the plurality vote ----------------------------------------

// A question type for m options: its weight, and the probability vector of one
// vote, pi[0] for the correct answer and pi[1..m-1] for the wrong ones. Given
// the type, votes are independent draws from pi (the voters are exchangeable).
export interface AnswerType { weight: number; pi: readonly number[] }

function checkAnswers(types: readonly AnswerType[]) {
  check(types.map((t) => ({ weight: t.weight, p: 0 })));
  for (const t of types) {
    const s = t.pi.reduce((a, b) => a + b, 0);
    if (Math.abs(s - 1) > 1e-9 || t.pi.some((x) => x < 0)) throw new Error("an answer distribution must be non-negative and sum to 1");
  }
}

// The probability that the plurality of n votes drawn from pi is the correct
// answer. Ties at the top: "coin" picks one of the tied answers at random (the
// correct one counts 1/(t + 1) when it ties with t wrong answers), "wrong"
// counts any tie as wrong. With m = 2 this is `majority(n, pi[0], ties)`.
// For each count k of correct votes, the N = n - k wrong votes are multinomial
// over the wrong options: independent Poisson counts with means N q_j,
// conditioned on summing to N. The generating polynomial in the number of
// wrong votes and in the number of wrong options tied at k is multiplied out
// option by option with Poisson weights (which do not underflow for large N),
// keeping only counts up to k, and divided by the Poisson probability of N.
// About m^2 n^3 / 6 steps.
export function pluralityOne(n: number, pi: readonly number[], ties: Ties = "coin"): number {
  if (!(n >= 1 && Number.isInteger(n))) throw new Error("pluralityOne needs n >= 1");
  const m = pi.length, p0 = pi[0], rest = 1 - p0;
  let acc = 0;
  for (let k = 1; k <= n; k++) {
    const N = n - k;
    if (N === 0) { acc += Math.exp(logPow(p0, n)); continue; }
    if (rest <= 0) continue;
    // log of C(n, k) p0^k rest^N, over the Poisson probability of N at mean N.
    const pre = logChoose(n, k) + logPow(p0, k) + logPow(rest, N) - (N * LN(N) - N - logGamma(N + 1));
    if (pre === -Infinity) continue;
    // poly[t][c]: sum over the options so far of the product of Poisson
    // probabilities, with total c and t of them at k.
    let poly: number[][] = [[1]];
    for (let j = 1; j < m; j++) {
      const mu = (pi[j] / rest) * N, cmax = Math.min(k, N);
      const w = Array.from({ length: cmax + 1 }, (_, c) => Math.exp(logPow(mu, c) - mu - logGamma(c + 1)));
      const next: number[][] = [];
      poly.forEach((row, t) => row.forEach((x, c0) => {
        if (x === 0) return;
        for (let c = 0; c <= cmax && c0 + c <= N; c++) {
          if (w[c] === 0) continue;
          const tt = t + (c === k ? 1 : 0);
          (next[tt] ??= [])[c0 + c] = ((next[tt] ?? [])[c0 + c] ?? 0) + x * w[c];
        }
      }));
      poly = next;
    }
    poly.forEach((row, t) => {
      const x = row?.[N] ?? 0;
      if (x <= 0) return;
      const credit = t === 0 ? 1 : ties === "coin" ? 1 / (t + 1) : 0;
      acc += credit * Math.exp(pre + LN(x));
    });
  }
  return Math.min(1, acc);
}

export const pluralityMixture = (n: number, types: readonly AnswerType[], ties: Ties = "coin") => {
  checkAnswers(types);
  return types.reduce((s, t) => s + t.weight * pluralityOne(n, t.pi, ties), 0);
};

// The limit as n grows: on each type the plurality tends to the answer with
// the largest share. The correct answer wins where it is strictly largest; a
// tie for the largest share between it and t wrong answers counts 1/(t + 1).
export function pluralityLimit(types: readonly AnswerType[]): number {
  checkAnswers(types);
  return types.reduce((s, t) => {
    const top = Math.max(...t.pi.slice(1));
    if (t.pi[0] > top + 1e-12) return s + t.weight;
    if (Math.abs(t.pi[0] - top) <= 1e-12) return s + t.weight / (1 + t.pi.slice(1).filter((x) => Math.abs(x - top) <= 1e-12).length);
    return s;
  }, 0);
}

// What two voters' answers show, averaged over types: mean accuracy, both
// right (r), the correlation of their correctness events (rho), both wrong,
// the probability that both are wrong with the same answer, Kim et al.'s
// agreement rate when both are wrong (s, a ratio of these two), and the
// probability that they give the same answer (overall agreement).
export interface AnswerMoments { mean: number; bothRight: number; rho: number; bothWrong: number; sameWrong: number; s: number; agree: number }
export function answerMoments(types: readonly AnswerType[]): AnswerMoments {
  checkAnswers(types);
  let mean = 0, both = 0, bothWrong = 0, sameWrong = 0;
  for (const t of types) {
    mean += t.weight * t.pi[0];
    both += t.weight * t.pi[0] ** 2;
    bothWrong += t.weight * (1 - t.pi[0]) ** 2;
    sameWrong += t.weight * t.pi.slice(1).reduce((a, x) => a + x * x, 0);
  }
  const v = mean * (1 - mean);
  return { mean, bothRight: both, rho: v > 0 ? (both - mean * mean) / v : 0, bothWrong, sameWrong, s: bothWrong > 0 ? sameWrong / bothWrong : NaN, agree: both + sameWrong };
}

// ---- Four models with the same mean accuracy and the same s -------------------------

// Chapter 29 fits these to Kim et al.'s measurement (mean accuracy pbar and
// agreement when both are wrong s, on questions with m options). All four are
// homogeneous; they differ in how correctness varies across questions, which
// s does not record. Each returns its answer types (or Dirichlet parameters).

// The shape of the wrong answers when one wrong option (the lure) takes a
// share l of the wrong votes and the other m - 2 split the rest evenly; l is
// the root >= 1/(m-1) of l^2 + (1-l)^2/(m-2) = s. Needs m >= 3, 1/(m-1) <= s <= 1.
export function lureShare(s: number, m: number): number {
  if (m < 3) throw new Error("lureShare needs at least three options");
  if (!(s >= 1 / (m - 1) - 1e-12 && s <= 1 + 1e-12)) throw new Error("s must lie between 1/(m-1) and 1");
  const d = 1 - (m - 1) * (1 - (m - 2) * s);
  return (1 + Math.sqrt(Math.max(0, d))) / (m - 1);
}
const wrongShape = (s: number, m: number) => {
  const l = lureShare(s, m);
  return [l, ...Array<number>(m - 2).fill((1 - l) / (m - 2))];
};

// 1. The lure model: chapter 14's common-cause model with m options. With
// probability e a question is easy: the correct answer gets a and each wrong
// one (1-a)/(m-1). Otherwise it is hard: one wrong answer, the lure, gets a and
// the correct one and the other wrong ones (1-a)/(m-1) each. With m = 2 it is
// `easyHard(e, a)`. Given (pbar, s), e and a are found by bisection on a in
// [pbar, 1], along which s rises from 1/(m-1) (no hard questions) to 1.
export function lureTypes(e: number, a: number, m: number): AnswerType[] {
  const w = (1 - a) / (m - 1);
  const easy = [a, ...Array<number>(m - 1).fill(w)];
  const hard = [w, a, ...Array<number>(m - 2).fill(w)];
  return [{ weight: e, pi: easy }, { weight: 1 - e, pi: hard }];
}
export function lureFit(pbar: number, s: number, m: number): { e: number; a: number; types: AnswerType[] } {
  if (!(pbar > 1 / m && pbar < 1)) throw new Error("lureFit needs 1/m < pbar < 1");
  const at = (a: number) => {
    const w = (1 - a) / (m - 1), e = (pbar - w) / (a - w);
    return { e, s: answerMoments(lureTypes(e, a, m)).s };
  };
  if (s <= 1 / (m - 1) + 1e-12) return { e: 1, a: pbar, types: lureTypes(1, pbar, m) };
  let lo = pbar, hi = 1 - 1e-12;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid).s < s) lo = mid; else hi = mid;
  }
  const a = (lo + hi) / 2, e = at(a).e;
  return { e, a, types: lureTypes(e, a, m) };
}

// 2. Correctness unrelated to the question: every question gives the correct
// answer pbar and the wrong ones the shape that yields s. Two voters'
// correctness events are independent (rho = 0), but their wrong answers agree.
export const unrelatedTypes = (pbar: number, s: number, m: number): AnswerType[] =>
  [{ weight: 1, pi: [pbar, ...wrongShape(s, m).map((x) => x * (1 - pbar))] }];

// 3. Know or guess: a share e of questions every voter knows (correct with
// probability 1); on the rest each is correct with probability p2 and spreads
// the wrong answers in the shape that yields s. e = (pbar - p2)/(1 - p2). If
// p2 is below the lure's share (1 - p2) l, the lure wins those questions and
// the ceiling is e; above it, the correct answer still leads and the ceiling is 1.
export function knowOrGuessTypes(pbar: number, s: number, p2: number, m: number): AnswerType[] {
  if (!(p2 >= 0 && p2 < pbar)) throw new Error("knowOrGuess needs 0 <= p2 < pbar");
  const e = (pbar - p2) / (1 - p2);
  return [
    { weight: e, pi: [1, ...Array<number>(m - 1).fill(0)] },
    { weight: 1 - e, pi: [p2, ...wrongShape(s, m).map((x) => x * (1 - p2))] },
  ];
}
// The p2 at which the correct answer and the lure tie on the guessed questions.
export const knowOrGuessTie = (s: number, m: number) => { const l = lureShare(s, m); return l / (1 + l); };

// The know-or-guess model's p2 at which two voters give the same answer with
// probability `agree`, by bisection on [lo, hi] (the agreement falls as p2 rises).
export function knowOrGuessForAgreement(pbar: number, s: number, agree: number, m: number, lo = 0, hi = pbar - 1e-9): number {
  const at = (p2: number) => answerMoments(knowOrGuessTypes(pbar, s, p2, m)).agree - agree;
  if (at(lo) * at(hi) > 0) throw new Error("no p2 in the interval gives that agreement");
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (at(lo) * at(mid) <= 0) hi = mid; else lo = mid; }
  return (lo + hi) / 2;
}

// 5. Three types, for a third measured number (chapter 29, exercise
// exr-pt-third): known questions (correct with probability 1), guessed ones
// (correct with p2, the wrong votes in the lure shape with lure share l, which
// need not be the share that yields s), and spread ones (correct with p3, the
// wrong votes split evenly). Given pbar, s and the overall agreement, with p2
// and l chosen, s ties the spread weight to the guessed one for each p3, pbar
// then fixes both, and p3 is where the agreement matches: every root in (0, 1)
// with non-negative weights is returned, found by a scan and bisection.
export interface ThreeTypeFit { weights: [number, number, number]; p3: number; types: AnswerType[] }
export function threeTypeFit(pbar: number, s: number, agree: number, p2: number, l: number, m: number): ThreeTypeFit[] {
  const q = l * l + (1 - l) ** 2 / (m - 2), sU = 1 / (m - 1);
  const build = (p3: number): ThreeTypeFit | null => {
    const k = ((1 - p2) ** 2 * (q - s)) / ((1 - p3) ** 2 * (s - sU));
    const w2 = (1 - pbar) / (1 - p2 + k * (1 - p3)), w3 = k * w2, w1 = 1 - w2 - w3;
    if (!(w1 >= -1e-12 && w2 >= -1e-12 && w3 >= -1e-12)) return null;
    const guess = [p2, l * (1 - p2), ...Array<number>(m - 2).fill(((1 - l) * (1 - p2)) / (m - 2))];
    const spread = [p3, ...Array<number>(m - 1).fill((1 - p3) / (m - 1))];
    const types = [{ weight: w1, pi: [1, ...Array<number>(m - 1).fill(0)] }, { weight: w2, pi: guess }, { weight: w3, pi: spread }];
    return { weights: [w1, w2, w3], p3, types };
  };
  const gap = (p3: number) => { const f = build(p3); return f ? answerMoments(f.types).agree - agree : NaN; };
  const out: ThreeTypeFit[] = [];
  const N = 4000;
  for (let i = 1; i < N - 1; i++) {
    let lo = i / N, hi = (i + 1) / N;
    const a = gap(lo), b = gap(hi);
    if (!(Number.isFinite(a) && Number.isFinite(b)) || a * b > 0) continue;
    for (let j = 0; j < 100; j++) { const mid = (lo + hi) / 2; if (gap(lo) * gap(mid) <= 0) hi = mid; else lo = mid; }
    const f = build((lo + hi) / 2);
    if (f) out.push(f);
  }
  return out;
}

// 4. Dirichlet: on each question the answer distribution is drawn from
// Dirichlet(k0, k1, ..., k1), chapter 14's Beta model with m options. Then
// s = (k1 + 1)/((m-1) k1 + 1) and pbar = k0 / (k0 + (m-1) k1), so
// k1 = (1 - s)/((m-1) s - 1) and k0 = (m-1) k1 pbar/(1 - pbar). Needs s > 1/(m-1).
export function dirichletFit(pbar: number, s: number, m: number): { k0: number; k1: number } {
  if (!(s > 1 / (m - 1) && s < 1)) throw new Error("dirichletFit needs 1/(m-1) < s < 1");
  const k1 = (1 - s) / ((m - 1) * s - 1);
  return { k0: ((m - 1) * k1 * pbar) / (1 - pbar), k1 };
}
export function dirichletMoments(k0: number, k1: number, m: number): AnswerMoments {
  const W = (m - 1) * k1, A = k0 + W, d = A * (A + 1);
  const mean = k0 / A, both = (k0 * (k0 + 1)) / d, bothWrong = (W * (W + 1)) / d, sameWrong = ((m - 1) * k1 * (k1 + 1)) / d;
  return { mean, bothRight: both, rho: 1 / (A + 1), bothWrong, sameWrong, s: sameWrong / bothWrong, agree: both + sameWrong };
}

// The regularized lower incomplete gamma function P(a, x), by its series for
// x < a + 1 and its continued fraction otherwise (Numerical Recipes 6.2).
export function gammaP(a: number, x: number): number {
  if (x <= 0) return 0;
  const lead = -x + a * LN(x) - logGamma(a);
  if (x < a + 1) {
    let sum = 1 / a, term = sum, ap = a;
    for (let i = 0; i < 10_000; i++) {
      ap += 1; term *= x / ap; sum += term;
      if (Math.abs(term) < Math.abs(sum) * 1e-16) break;
    }
    return Math.min(1, sum * Math.exp(lead));
  }
  const tiny = 1e-300;
  let b = x + 1 - a, c = 1 / tiny, d = 1 / b, h = d;
  for (let i = 1; i < 10_000; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b; if (Math.abs(d) < tiny) d = tiny;
    c = b + an / c; if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-16) break;
  }
  return Math.max(0, 1 - Math.exp(lead) * h);
}

// The Dirichlet model's ceiling: the probability that the correct answer has
// the largest share, P(G0 > max G_j) for independent G0 ~ Gamma(k0) and
// G_j ~ Gamma(k1), = integral of f_k0(x) P(k1, x)^(m-1) dx. Integrated in
// t = log x (the trapezoid rule on a fine grid), where the integrand is smooth.
export function dirichletCeiling(k0: number, k1: number, m: number): number {
  const lo = LN(1e-30) / Math.min(1, k0 + (m - 1) * k1), hi = LN(k0 + 60 * Math.sqrt(k0 + 1) + 60);
  const N = 6000, h = (hi - lo) / N;
  let s = 0;
  for (let i = 0; i <= N; i++) {
    const t = lo + i * h, x = Math.exp(t);
    const g = Math.exp(k0 * t - x - logGamma(k0)) * gammaP(k1, x) ** (m - 1);
    s += (i === 0 || i === N ? 0.5 : 1) * g;
  }
  return Math.min(1, s * h);
}

// Plurality accuracy of n voters under the Dirichlet model. The number of
// correct votes k is beta-binomial (k0, (m-1) k1); given k, the n - k wrong
// votes are symmetric Dirichlet-multinomial over the m - 1 wrong options,
// independent of k, with weights Gamma(c + k1)/(Gamma(k1) c!) per option.
export function pluralityDirichlet(n: number, k0: number, k1: number, m: number, ties: Ties = "coin"): number {
  const W = (m - 1) * k1, bb = betaBinomialPmf(n, k0, W);
  let acc = 0;
  for (let k = 1; k <= n; k++) {
    const N = n - k;
    if (bb[k] === 0) continue;
    if (N === 0) { acc += bb[k]; continue; }
    const cmax = Math.min(k, N);
    const w = Array.from({ length: cmax + 1 }, (_, c) => Math.exp(logGamma(c + k1) - logGamma(k1) - logGamma(c + 1)));
    let poly: number[][] = [[1]];
    for (let j = 1; j < m; j++) {
      const next: number[][] = [];
      poly.forEach((row, t) => row.forEach((x, c0) => {
        if (!x) return;
        for (let c = 0; c <= cmax && c0 + c <= N; c++) {
          const tt = t + (c === k ? 1 : 0);
          (next[tt] ??= [])[c0 + c] = ((next[tt] ?? [])[c0 + c] ?? 0) + x * w[c];
        }
      }));
      poly = next;
    }
    const norm = logGamma(N + 1) + logGamma(W) - logGamma(N + W);
    poly.forEach((row, t) => {
      const x = row?.[N] ?? 0;
      if (x <= 0) return;
      const credit = t === 0 ? 1 : ties === "coin" ? 1 / (t + 1) : 0;
      acc += bb[k] * credit * Math.exp(norm + LN(x));
    });
  }
  return Math.min(1, acc);
}
