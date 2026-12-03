// Aggregating estimates and answers, for the mechanisms chapter
// (zh/truth/18-mechanisms.md, sections sec-mc-averaging and sec-mc-sp).
//
// The error identity. For estimates x_1..x_n of a true value theta, with
// mean m, the squared error of the mean equals the average squared error of
// the estimates minus their variance (divided by n, not n - 1):
//   (m - theta)^2 = (1/n) sum (x_i - theta)^2 - (1/n) sum (x_i - m)^2.
// `parts` computes the three terms; `sampleEstimates` draws estimates with a
// shared bias and independent noise, so that a test can check the identity on
// sampled data and watch the shared bias stay in the mean.
//
// The surprisingly popular rule on a binary question (McCoy and Prelec's
// statement: pick the answer whose actual share of votes exceeds the average
// share that respondents predicted for it). The model population is the
// book's own illustration, not a model from the papers: two worlds, Yes and
// No, equally likely a priori; the truth is No. A share f of respondents is
// informed. In world Yes everyone receives signal y. In world No an informed
// respondent receives n with probability q and y otherwise; an uninformed one
// receives y. So P(y | Yes) = 1 and P(y | No) = 1 - fq. Every respondent knows
// these numbers and the prior, votes for the world her signal makes more
// probable, and predicts the share of Yes votes by Bayes' rule.

import { normals, rng } from "bookkit/figures/lib/random.ts";

export const mean = (xs: number[]): number => xs.reduce((s, v) => s + v, 0) / xs.length;

export interface Parts { mean: number; crowd: number; individual: number; diversity: number }

export function parts(xs: number[], truth: number): Parts {
  const m = mean(xs);
  return {
    mean: m,
    crowd: (m - truth) ** 2,
    individual: mean(xs.map((x) => (x - truth) ** 2)),
    diversity: mean(xs.map((x) => (x - m) ** 2)),
  };
}

// n estimates: truth + bias + sd * (independent standard normal).
export function sampleEstimates(n: number, truth: number, bias: number, sd: number, seed: number): number[] {
  return normals(rng(seed), n).map((z) => truth + bias + sd * z);
}

// The Moot example of the chapter: five maintainers' estimates of a migration
// in days (the starting numbers of chapter 16's example) and a constructed
// true duration.
export const MOOT_ESTIMATES = [14, 8, 10, 9, 11];
export const MOOT_TRUTH = 10;
// Where chapter 16's discussion with an opinion leader stops (fig-si-degroot).
export const MOOT_LEADER_END = 12.5;

// ------------------------------------------------------- surprisingly popular

export type World = "yes" | "no";
export type Choice = World | "tie";

// Two worlds A and B with prior P(A) = prior, two signals a and b with
// P(a | A) = aA and P(a | B) = aB, aA > aB. A respondent's prediction of the
// share of a-signals (= the share of votes for A when votes reveal signals) is
// P(A | her signal) aA + P(B | her signal) aB. McCoy and Prelec's footnote 5
// has aA = 0.8, aB = 0.7 and a uniform prior.
export function twoSignals(aA: number, aB: number, prior = 0.5) {
  const postA = (sig: "a" | "b") => {
    const la = sig === "a" ? aA : 1 - aA, lb = sig === "a" ? aB : 1 - aB;
    return (prior * la) / (prior * la + (1 - prior) * lb);
  };
  const pred = (sig: "a" | "b") => postA(sig) * aA + (1 - postA(sig)) * aB;
  // in world w: the actual share of a-signals and the average prediction of it
  const actual = (w: "A" | "B") => (w === "A" ? aA : aB);
  // A signal nobody holds (b when aA = aB = 1) adds nothing, and its posterior is undefined.
  const term = (share: number, sig: "a" | "b") => (share === 0 ? 0 : share * pred(sig));
  const predicted = (w: "A" | "B") => term(actual(w), "a") + term(1 - actual(w), "b");
  return { postA, pred, actual, predicted };
}

// The share of Yes votes in a world, and the prediction of that share made by
// a respondent holding each signal. Votes reveal signals: y votes Yes,
// n votes No (P(Yes | y) = 1 / (2 - fq) >= 1/2; P(Yes | n) = 0).
export function spModel(f: number, q: number) {
  const a = 1 - f * q; // P(y | No)
  const t = twoSignals(1, a);
  const postYes = t.postA("a"); // P(Yes | y), prior 1/2
  const predY = t.pred("a"); // = (1 + a^2) / (1 + a)
  const predN = a; // an n-holder knows the world is No
  const actual = (w: World) => t.actual(w === "yes" ? "A" : "B");
  const predicted = (w: World) => t.predicted(w === "yes" ? "A" : "B");
  return { a, postYes, predY, predN, actual, predicted };
}

const EPS = 1e-12;

export function spChoice(actualYes: number, predictedYes: number): Choice {
  if (Math.abs(actualYes - predictedYes) < EPS) return "tie";
  return actualYes > predictedYes ? "yes" : "no";
}

export function majorityChoice(actualYes: number): Choice {
  if (Math.abs(actualYes - 0.5) < EPS) return "tie";
  return actualYes > 0.5 ? "yes" : "no";
}

// The infinite population: exact shares in the true world.
export function spExact(f: number, q: number, world: World = "no") {
  const m = spModel(f, q);
  const actual = m.actual(world), predicted = m.predicted(world);
  return { ...m, world, actualYes: actual, predictedYes: predicted, sp: spChoice(actual, predicted), majority: majorityChoice(actual) };
}

// A sampled panel of `size` respondents in world No: who is informed and who
// receives n are drawn; every respondent then votes and predicts as the model
// says (the predictions use the population's f and q, not the panel's).
// A tie in a panel is not a correct answer.
export function spPanel(f: number, q: number, size: number, seed: number) {
  const r = rng(seed);
  const m = spModel(f, q);
  let yes = 0, predSum = 0;
  for (let i = 0; i < size; i++) {
    const sigN = r() < f && r() < q;
    if (!sigN) yes++;
    predSum += sigN ? m.predN : m.predY;
  }
  const actualYes = yes / size, predictedYes = predSum / size;
  return { actualYes, predictedYes, sp: spChoice(actualYes, predictedYes), majority: majorityChoice(actualYes) };
}

// Over `panels` seeds (seed0, seed0 + 1, ...): how many panels each rule gets
// right (truth No).
export function spCounts(f: number, q: number, size: number, panels: number, seed0 = 1) {
  let sp = 0, majority = 0;
  for (let s = 0; s < panels; s++) {
    const p = spPanel(f, q, size, seed0 + s);
    if (p.sp === "no") sp++;
    if (p.majority === "no") majority++;
  }
  return { sp, majority, panels };
}
