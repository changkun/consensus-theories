// The plurality vote and the easy/hard shapes of src/sim/jury.ts, written for
// chapter 29 (zh/ai/29-participants.md). Checked by enumerating every pattern
// of votes for small groups, by closed forms, against the two-answer functions
// of chapter 14, and at the numbers the chapter quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  answerMoments, commonCause, dirichletCeiling, dirichletFit, dirichletMoments, easyHard, easyHardShape, easyHardTypes,
  firstStepThreshold, gammaP, knowOrGuessForAgreement, knowOrGuessTie, knowOrGuessTypes, lureFit, lureShare, lureTypes, majority, majorityBeta,
  majorityCommonCause, majorityMixture, pluralityDirichlet, stepGain, pluralityLimit, pluralityMixture, pluralityOne, unrelatedTypes,
  threeTypeFit, betaCeiling, commonCauseCeiling, type AnswerType, type Ties,
} from "../src/sim/jury.ts";
import { erf, logGamma } from "bookkit/figures/lib/stats.ts";

const close = (a: number, b: number, tol = 1e-12, what = "") =>
  assert.ok(Math.abs(a - b) <= tol, `${what} ${a} != ${b} (tol ${tol})`);

// Every pattern of n votes over m options, with the counts per option.
function* patterns(n: number, m: number): Generator<number[]> {
  const counts = Array<number>(m).fill(0);
  function* rec(left: number, j: number): Generator<number[]> {
    if (j === m - 1) { counts[j] = left; yield counts.slice(); return; }
    for (let c = 0; c <= left; c++) { counts[j] = c; yield* rec(left - c, j + 1); }
  }
  yield* rec(n, 0);
}
const logMultinomial = (c: number[]) => logGamma(c.reduce((a, b) => a + b, 0) + 1) - c.reduce((s, x) => s + logGamma(x + 1), 0);
// The credit the plurality earns on a pattern of counts (index 0 correct).
function credit(c: number[], ties: Ties): number {
  const top = Math.max(...c);
  if (c[0] < top) return 0;
  const tied = c.filter((x) => x === top).length;
  return tied === 1 ? 1 : ties === "coin" ? 1 / tied : 0;
}
function brutePlurality(n: number, pi: number[], ties: Ties): number {
  let s = 0;
  for (const c of patterns(n, pi.length)) {
    const lp = logMultinomial(c) + c.reduce((a, x, j) => a + (x === 0 ? 0 : pi[j] === 0 ? -Infinity : x * Math.log(pi[j])), 0);
    s += Math.exp(lp) * credit(c, ties);
  }
  return s;
}

const PIS: number[][] = [
  [0.5, 0.3, 0.2], [0.3, 0.5, 0.2], [0.34, 0.33, 0.33], [0.6, 0.1, 0.1, 0.2], [0.25, 0.25, 0.25, 0.25], [0.2, 0.45, 0.35, 0],
  [1, 0, 0], [0, 0.7, 0.3], [0.4, 0.6],
];

test("plurality of n votes agrees with enumerating every pattern of votes", () => {
  for (const pi of PIS) for (let n = 1; n <= 7; n++) for (const ties of ["coin", "wrong"] as const)
    close(pluralityOne(n, pi, ties), brutePlurality(n, pi, ties), 1e-12, `pi=${pi} n=${n} ${ties}`);
});

test("with two options plurality is chapter 14's majority, under both tie rules", () => {
  for (const p of [0.05, 0.3, 0.5, 0.7, 0.95]) for (let n = 1; n <= 30; n++) for (const ties of ["coin", "wrong"] as const)
    close(pluralityOne(n, [p, 1 - p], ties), majority(n, p, ties), 1e-10, `p=${p} n=${n}`);
});

test("the lure model with two options is chapter 14's common-cause model", () => {
  for (const [m, rho] of [[0.7, 0.1], [0.8, 0.2], [0.9, 0.3]]) {
    const { e, a, types } = commonCause(m, rho);
    const lure = lureTypes(e, a, 2);
    assert.deepEqual(lure.map((t) => [t.weight, t.pi[0]]), types.map((t) => [t.weight, t.p]));
    for (const n of [1, 3, 5, 11, 31]) close(pluralityMixture(n, lure), majorityCommonCause(n, m, rho), 1e-10);
    close(answerMoments(lure).rho, rho, 1e-10);
    close(answerMoments(lure).s, 1, 1e-12, "with two answers two wrong votes always agree");
  }
});

test("the limit of plurality accuracy is the weight where the correct answer has the largest share", () => {
  const types: AnswerType[] = [
    { weight: 0.5, pi: [0.4, 0.3, 0.3] }, { weight: 0.3, pi: [0.3, 0.5, 0.2] }, { weight: 0.2, pi: [0.35, 0.35, 0.3] },
  ];
  close(pluralityLimit(types), 0.5 + 0.2 / 2);
  // Far apart, 201 votes are already at the limit.
  const far: AnswerType[] = [{ weight: 0.7, pi: [0.6, 0.2, 0.2] }, { weight: 0.3, pi: [0.2, 0.6, 0.2] }];
  close(pluralityMixture(201, far), pluralityLimit(far), 1e-6);
  close(pluralityLimit(far), 0.7);
  // A tie of the top shares: the plurality picks each of the tied answers about half the time.
  close(pluralityOne(301, [0.4, 0.4, 0.2]), 0.5, 0.02);
  // Large n does not underflow.
  close(pluralityOne(601, [0.5, 0.3, 0.2]), 1, 1e-7);
});

test("agreement when both are wrong: s by enumerating two votes", () => {
  const types: AnswerType[] = [{ weight: 0.6, pi: [0.7, 0.2, 0.1] }, { weight: 0.4, pi: [0.2, 0.5, 0.3] }];
  let bothWrong = 0, same = 0, agree = 0, both = 0;
  for (const t of types) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const pr = t.weight * t.pi[i] * t.pi[j];
    if (i === j) agree += pr;
    if (i === 0 && j === 0) both += pr;
    if (i > 0 && j > 0) { bothWrong += pr; if (i === j) same += pr; }
  }
  const mo = answerMoments(types);
  close(mo.s, same / bothWrong);
  close(mo.agree, agree);
  close(mo.bothRight, both);
  close(mo.mean, 0.6 * 0.7 + 0.4 * 0.2);
});

test("the lure share solves l^2 + (1-l)^2/(m-2) = s", () => {
  for (const m of [3, 4, 5, 10]) for (const s of [1 / (m - 1), 0.4, 0.6, 0.9, 1]) {
    if (s < 1 / (m - 1)) continue;
    const l = lureShare(s, m);
    close(l * l + (1 - l) ** 2 / (m - 2), s, 1e-12);
    assert.ok(l >= 1 / (m - 1) - 1e-12);
  }
});

// The mean of the 71 accuracies in Kim et al.'s Table 11 is 51.18 / 71 = 0.72085;
// the chapter rounds it to 0.721.
const PBAR = 0.721, S = 0.6, M = 4;

test("all four models have the mean accuracy and the s they are fitted to", () => {
  for (const [pbar, s] of [[PBAR, S], [0.6, 0.45], [0.85, 0.8], [0.72, 0.34]]) {
    const lure = lureFit(pbar, s, M);
    close(answerMoments(lure.types).mean, pbar, 1e-10);
    close(answerMoments(lure.types).s, s, 1e-9);
    const un = answerMoments(unrelatedTypes(pbar, s, M));
    close(un.mean, pbar, 1e-12); close(un.s, s, 1e-12); close(un.rho, 0, 1e-12);
    const kg = answerMoments(knowOrGuessTypes(pbar, s, 0.3, M));
    close(kg.mean, pbar, 1e-12); close(kg.s, s, 1e-12);
    const { k0, k1 } = dirichletFit(pbar, s, M), dm = dirichletMoments(k0, k1, M);
    close(dm.mean, pbar, 1e-12); close(dm.s, s, 1e-12);
  }
});

test("along a in [pbar, 1] the lure model's s rises from 1/(m-1) to 1", () => {
  let prev = 0;
  for (let i = 0; i <= 200; i++) {
    const a = PBAR + ((1 - 1e-9 - PBAR) * i) / 200, w = (1 - a) / (M - 1), e = (PBAR - w) / (a - w);
    const s = answerMoments(lureTypes(e, a, M)).s;
    assert.ok(s >= prev - 1e-12, `s falls at a=${a}`);
    prev = s;
  }
  close(answerMoments(lureTypes(1, PBAR, M)).s, 1 / 3, 1e-12);
  assert.ok(prev > 0.999);
});

test("the regularized incomplete gamma function", () => {
  for (const x of [0.01, 0.5, 1, 2.5, 7, 30]) {
    close(gammaP(1, x), 1 - Math.exp(-x), 1e-13);
    close(gammaP(3, x), 1 - Math.exp(-x) * (1 + x + (x * x) / 2), 1e-13);
    close(gammaP(0.5, x), erf(Math.sqrt(x)), 2e-7);
  }
  close(gammaP(2, 0), 0);
});

test("the Dirichlet ceiling: closed form at k1 = 1, and the chapter's fit", () => {
  // With k1 = 1 the wrong gammas are exponential: E[(1 - e^-X)^3] for X ~ Gamma(k0).
  for (const k0 of [0.3, 1, 2.5, 6]) close(dirichletCeiling(k0, 1, 4), 1 - 3 * 2 ** -k0 + 3 * 3 ** -k0 - 4 ** -k0, 1e-6, `k0=${k0}`);
  // Two options: the Dirichlet is a Beta, and the ceiling is chapter 14's Beta ceiling.
  const pbar = 0.7, rho = 0.3, a = (pbar * (1 - rho)) / rho, b = ((1 - pbar) * (1 - rho)) / rho;
  close(dirichletCeiling(a, b, 2), betaCeiling(pbar, rho), 1e-6);
});

// E[prod pi_j^c_j] under Dirichlet(k): Gamma(A)/Gamma(A + n) prod Gamma(k_j + c_j)/Gamma(k_j).
function bruteDirichlet(n: number, k: number[], ties: Ties): number {
  const A = k.reduce((a, b) => a + b, 0);
  let s = 0;
  for (const c of patterns(n, k.length)) {
    const lm = logGamma(A) - logGamma(A + n) + c.reduce((a, x, j) => a + logGamma(k[j] + x) - logGamma(k[j]), 0);
    s += Math.exp(logMultinomial(c) + lm) * credit(c, ties);
  }
  return s;
}

test("plurality under the Dirichlet model agrees with enumeration, and two votes give the mean under the coin", () => {
  for (const [k0, k1] of [[3.87, 0.5], [0.4, 0.2], [2, 2]]) for (const m of [2, 3, 4]) {
    for (let n = 1; n <= 6; n++) for (const ties of ["coin", "wrong"] as const)
      close(pluralityDirichlet(n, k0, k1, m, ties), bruteDirichlet(n, [k0, ...Array<number>(m - 1).fill(k1)], ties), 1e-11, `n=${n} m=${m}`);
    close(pluralityDirichlet(2, k0, k1, m), k0 / (k0 + (m - 1) * k1), 1e-12);
  }
  // Two options: chapter 14's beta-binomial majority.
  const pbar = 0.7, rho = 0.3, a = (pbar * (1 - rho)) / rho, b = ((1 - pbar) * (1 - rho)) / rho;
  for (const n of [1, 3, 11, 51]) close(pluralityDirichlet(n, a, b, 2), majorityBeta(n, pbar, rho), 1e-10);
});

test("any homogeneous model: the ceiling is at least 2 pbar - 1", () => {
  // Where the correct answer does not lead, its share is at most one half.
  const lo = 2 * PBAR - 1;
  const ceilings = [
    pluralityLimit(lureFit(PBAR, S, M).types), pluralityLimit(unrelatedTypes(PBAR, S, M)),
    ...[0, 0.2, 0.4, 0.43, 0.45, 0.6].map((p2) => pluralityLimit(knowOrGuessTypes(PBAR, S, p2, M))),
    dirichletCeiling(dirichletFit(PBAR, S, M).k0, dirichletFit(PBAR, S, M).k1, M),
  ];
  for (const c of ceilings) assert.ok(c >= lo - 1e-12 && c <= 1 + 1e-12);
});

test("chapter 29: four models fitted to Kim et al.'s Helm numbers", () => {
  close(51.18 / 71, 0.72085, 1e-5);
  close(2 * PBAR - 1, 0.442, 1e-12);
  const lure = lureFit(PBAR, S, M), lm = answerMoments(lure.types);
  close(lure.e, 0.905, 6e-4); close(lure.a, 0.789, 6e-4); close(lm.rho, 0.220, 6e-4); close(lm.agree, 0.637, 6e-4);
  close(pluralityLimit(lure.types), 0.905, 6e-4);
  const { k0, k1 } = dirichletFit(PBAR, S, M), dm = dirichletMoments(k0, k1, M);
  close(k1, 0.5, 1e-12); close(k0, 3.876, 6e-4); close(dm.rho, 0.157, 6e-4); close(dm.agree, 0.617, 6e-4);
  close(dirichletCeiling(k0, k1, M), 0.933, 6e-4);
  const un = unrelatedTypes(PBAR, S, M), um = answerMoments(un);
  close(lureShare(S, M), 0.755, 6e-4); close(um.agree, 0.567, 6e-4); close(pluralityLimit(un), 1);
  const kg = knowOrGuessTypes(PBAR, S, 0.4, M), km = answerMoments(kg);
  close(kg[0].weight, 0.535, 6e-4); close(km.rho, 0.445, 6e-4); close(km.agree, 0.710, 6e-4);
  close(pluralityLimit(kg), 0.535, 6e-4);
  close(knowOrGuessTie(S, M), 0.430, 6e-4);
  // Accuracy of the plurality at 5, 11 and 101 models, as the text quotes them.
  const at = (n: number) => [pluralityMixture(n, lure.types), pluralityDirichlet(n, k0, k1, M), pluralityMixture(n, un), pluralityMixture(n, kg)];
  const want: Record<number, number[]> = { 3: [0.826, 0.799, 0.832, 0.725], 5: [0.876, 0.840, 0.899, 0.734], 11: [0.904, 0.887, 0.972, 0.731], 101: [0.905, 0.928, 1.000, 0.666] };
  for (const n of [3, 5, 11, 101]) at(n).forEach((v, i) => close(v, want[n][i], 6e-4, `n=${n} model ${i}`));
  // With p2 = 0 (every question known or every voter wrong) more voters add nothing.
  for (const n of [1, 5, 51]) close(pluralityMixture(n, knowOrGuessTypes(PBAR, S, 0, M)), PBAR, 1e-12);
});

test("exercise: the know-or-guess model that also matches Kim et al.'s overall agreement", () => {
  // Overall agreement falls as p2 rises (checked on a grid), so one p2 gives 0.6895.
  const agree = (p2: number) => answerMoments(knowOrGuessTypes(PBAR, S, p2, M)).agree;
  for (let p2 = 0; p2 < PBAR - 0.002; p2 += 0.001) assert.ok(agree(p2 + 0.001) < agree(p2));
  const p2 = knowOrGuessForAgreement(PBAR, S, 0.6895, M);
  close(p2, 0.446, 6e-4);
  close(agree(p2), 0.6895, 1e-9);
  assert.ok(p2 > knowOrGuessTie(S, M));
  close(pluralityLimit(knowOrGuessTypes(PBAR, S, p2, M)), 1);
  // Just below the tie the ceiling drops to the known share: p2 = 0.43.
  close(agree(0.43), 0.696, 6e-4);
  close(pluralityLimit(knowOrGuessTypes(PBAR, S, 0.43, M)), 0.511, 6e-4);
});

test("exercise: three types of question match all three numbers exactly, with different ceilings", () => {
  // Known, guessed (correct p2, lure share l of the wrong votes) and spread
  // (correct p3, wrong votes even). One root for each (p2, l) the chapter uses.
  const cases = [
    { p2: 0.43, l: 0.8, p3: 0.506, w: [0.495, 0.389, 0.116], ceiling: 0.611 },
    { p2: 0.40, l: 0.9, p3: 0.493, w: [0.493, 0.238, 0.269], ceiling: 0.762 },
    { p2: 0.46, l: 0.8, p3: 0.371, w: [0.495, 0.433, 0.072], ceiling: 1 },
  ];
  for (const c of cases) {
    const fits = threeTypeFit(PBAR, S, 0.6895, c.p2, c.l, M);
    assert.equal(fits.length, 1, `p2=${c.p2} l=${c.l}`);
    const f = fits[0], mo = answerMoments(f.types);
    close(mo.mean, PBAR, 1e-9); close(mo.s, S, 1e-9); close(mo.agree, 0.6895, 1e-9);
    close(f.p3, c.p3, 6e-4); f.weights.forEach((x, i) => close(x, c.w[i], 6e-4, `weight ${i}`));
    close(pluralityLimit(f.types), c.ceiling, 6e-4);
    // The parameters as printed (three decimals) give the three numbers to the printed precision.
    const printed: AnswerType[] = [
      { weight: c.w[0], pi: [1, 0, 0, 0] },
      { weight: c.w[1], pi: [c.p2, c.l * (1 - c.p2), ((1 - c.l) * (1 - c.p2)) / 2, ((1 - c.l) * (1 - c.p2)) / 2] },
      { weight: c.w[2], pi: [c.p3, (1 - c.p3) / 3, (1 - c.p3) / 3, (1 - c.p3) / 3] },
    ];
    const pm = answerMoments(printed);
    close(pm.mean, 0.721, 5e-4); close(pm.s, 0.6, 5e-4); close(pm.agree, 0.6895, 5e-4);
    close(pluralityLimit(printed), c.ceiling, 6e-4);
  }
});

// ---- Easy and hard problems with two free competences ----

const accs = (e: number, p1: number, p2: number, nmax: number) => {
  const out: number[] = [];
  for (let n = 1; n <= nmax; n += 2) out.push(majorityMixture(n, easyHardTypes(e, p1, p2)));
  return out;
};
// The sign of each step from n to n + 2, from chapter 14's closed-form step
// (stepGain, itself checked against `majority` in jury.test.ts) on each type,
// so that steps far below rounding error still have a sign.
function bruteShape(e: number, p1: number, p2: number, hmax: number): { shape: string; best: number } {
  const signs: number[] = [];
  for (let h = 0; h <= hmax; h++) {
    const n = 2 * h + 1, d = e * stepGain(n, p1) + (1 - e) * stepGain(n, p2);
    const scale = e * Math.abs(stepGain(n, p1)) + (1 - e) * Math.abs(stepGain(n, p2));
    signs.push(Math.abs(d) <= 1e-9 * scale ? 0 : Math.sign(d));
  }
  const nz = signs.filter((x) => x !== 0);
  if (nz.length === 0) return { shape: "flat", best: 1 };
  const changes = nz.slice(1).filter((x, i) => x !== nz[i]).length;
  assert.ok(changes <= 1, "the sign of the step changes at most once");
  if (changes === 0) return { shape: nz[0] > 0 ? "rise" : "fall", best: nz[0] > 0 ? Infinity : 1 };
  // Rise then fall: the best n is where the last positive step ends.
  const lastUp = signs.lastIndexOf(1);
  return { shape: nz[0] > 0 ? "rise-fall" : "fall-rise", best: nz[0] > 0 ? 2 * (lastUp + 1) + 1 : 1 };
}

test("the shape of accuracy against odd n, by the step formula and step by step", () => {
  for (const e of [0.2, 0.35, 0.4, 0.5, 0.6, 0.8]) for (const p1 of [0.55, 0.65, 0.75, 0.85, 0.95]) for (const p2 of [0.05, 0.1, 0.3, 0.4, 0.45]) {
    const sh = easyHardShape(e, p1, p2);
    if (Number.isFinite(sh.kStar) && Math.abs(sh.kStar) > 700) continue;
    const b = bruteShape(e, p1, p2, 400);
    assert.equal(sh.shape, b.shape, `e=${e} p1=${p1} p2=${p2}`);
    if (sh.shape === "rise-fall") assert.equal(sh.best, b.best, `best n at e=${e} p1=${p1} p2=${p2}`);
    // The first step is up exactly above the threshold (away from it, so that rounding does not decide).
    if (Math.abs(e - sh.threshold) > 1e-9)
      assert.equal(sh.firstUp, majorityMixture(3, easyHardTypes(e, p1, p2)) > majorityMixture(1, easyHardTypes(e, p1, p2)), `e=${e} p1=${p1} p2=${p2}`);
  }
  // Where the steps are large enough to see, the accuracies themselves agree.
  const v = accs(0.5, 0.75, 0.4, 61);
  assert.equal(v.indexOf(Math.max(...v)) * 2 + 1, 7);
});

test("p1 + p2 = 1 is Dietrich and Spiekermann's theorem: the sign of 2e - 1 throughout", () => {
  for (const a of [0.6, 0.75, 0.9]) {
    assert.equal(easyHardShape(0.6, a, 1 - a).shape, "rise");
    assert.equal(easyHardShape(0.4, a, 1 - a).shape, "fall");
    close(firstStepThreshold(a, 1 - a), 0.5, 1e-12);
    close(majorityMixture(7, easyHardTypes(0.6, a, 1 - a)), majorityMixture(7, easyHard(0.6, a)));
  }
});

test("chapter 29: Chen et al.'s Table 2 row e = 0.5, p1 = 0.75, p2 = 0.4, and chapter 14's fragile example", () => {
  const sh = easyHardShape(0.5, 0.75, 0.4);
  assert.equal(sh.shape, "rise-fall");
  assert.equal(sh.best, 7);
  close(sh.kStar, 7.42, 1e-2);
  close(sh.threshold, 0.339, 1e-3);
  const v = accs(0.5, 0.75, 0.4, 41);
  close(v[0], 0.575, 1e-12); close(v[3], 0.6096, 1e-4); close(v[20], 0.5481, 1e-4);
  const f = easyHardShape(0.6, 0.95, 0.45);
  assert.equal(f.best, 3);
  close(f.kStar, 3.15, 1e-2);
  // Rows of their Table 2 that the printed case list gets the wrong way round.
  const r1 = easyHardShape(0.4, 0.85, 0.4);
  assert.ok(r1.firstUp && r1.shape === "rise-fall" && r1.best === 3); // e above 1 - 1/t = 0.350, p1 + p2 > 1
  close(r1.threshold, 0.3497, 1e-4);
  const r2 = easyHardShape(0.6, 0.85, 0.3);
  assert.ok(r2.shape === "rise-fall" && r2.threshold < 0.6);
  // p1 + p2 < 1: (0.85, 0.1) rises throughout at e = 0.6 and falls then rises at e = 0.4.
  close(firstStepThreshold(0.85, 0.1), 0.4465, 1e-4);
  assert.equal(easyHardShape(0.6, 0.85, 0.1).shape, "rise");
  assert.equal(easyHardShape(0.4, 0.85, 0.1).shape, "fall-rise");
});

test("chapter 29's Moot case: five instances under chapter 14's two models, rho = 0.2", () => {
  // Bad proposals: one reviewer passes 0.2 of them; good ones: passes 0.9.
  close(1 - majority(5, 0.8), 0.058, 1e-3);
  close(1 - majorityCommonCause(5, 0.8, 0.2), 0.094, 1e-3);
  close(1 - majorityBeta(5, 0.8, 0.2), 0.128, 1e-3);
  close(1 - commonCauseCeiling(0.8, 0.2), 0.071, 1e-3);
  close(1 - betaCeiling(0.8, 0.2), 0.080, 1e-3);
  close(majority(5, 0.9), 0.991, 1e-3);
  close(majorityCommonCause(5, 0.9, 0.2), 0.970, 1e-3);
  close(majorityBeta(5, 0.9, 0.2), 0.952, 1e-3);
  close(commonCauseCeiling(0.9, 0.2), 0.974, 1e-3);
  close(betaCeiling(0.9, 0.2), 0.977, 1e-3);
  // Per week, with chapter 26's 90 arrivals of which 27 are good: bad ones passed, good ones passed.
  const bad = [0.2, 1 - majority(5, 0.8), 1 - majorityCommonCause(5, 0.8, 0.2), 1 - majorityBeta(5, 0.8, 0.2)];
  const good = [0.9, majority(5, 0.9), majorityCommonCause(5, 0.9, 0.2), majorityBeta(5, 0.9, 0.2)];
  [12.6, 3.6, 5.9, 8.1].forEach((v, i) => close(63 * bad[i], v, 0.05));
  [24.3, 26.8, 26.2, 25.7].forEach((v, i) => close(27 * good[i], v, 0.05));
});

test("chapter 29: plurality on Chen et al.'s hard AVERITEC query, and a truth that leads without a majority", () => {
  // Their Figure 4(d): the truth has 0.34, the wrong answers 0.56 and 0.10.
  const hard = [0.34, 0.56, 0.10];
  close(pluralityOne(11, hard), 0.215, 6e-4);
  close(pluralityOne(41, hard), 0.066, 6e-4);
  // A constructed query: the truth leads with 0.45 against 0.30 and 0.25 but never has half.
  const lead = [0.45, 0.30, 0.25];
  close(pluralityOne(101, lead), 0.956, 6e-4);
  close(majority(101, 0.45), 0.156, 6e-4);
  assert.equal(pluralityLimit([{ weight: 1, pi: lead }]), 1);
  assert.equal(pluralityLimit([{ weight: 1, pi: hard }]), 0);
});

test("exercise: Chen et al.'s rows e = 0.6 and e = 0.4 at p1 = 0.75, p2 = 0.4", () => {
  const hi = easyHardShape(0.6, 0.75, 0.4), lo = easyHardShape(0.4, 0.75, 0.4);
  close(hi.threshold, 0.339, 1e-3); close(lo.threshold, hi.threshold, 1e-15);
  assert.ok(hi.shape === "rise-fall" && lo.shape === "rise-fall");
  close(hi.kStar, 10.71, 1e-2); assert.equal(hi.best, 11);
  close(lo.kStar, 4.14, 1e-2); assert.equal(lo.best, 5);
  // With a coin for ties, four calls are exactly as good as three, so worse than five.
  const t = easyHardTypes(0.4, 0.75, 0.4);
  close(majorityMixture(4, t, "coin"), majorityMixture(3, t, "coin"), 1e-12);
  assert.ok(majorityMixture(5, t) > majorityMixture(3, t));
});

test("chapter 29: every row of Chen et al.'s Table 2 is K* rounded, or 1 where accuracy only falls", () => {
  // (e, p1, p2, printed optimum), App. Table 2 at its nominal parameters.
  const rows: [number, number, number, number][] = [
    [0.4, 0.85, 0.4, 3], [0.4, 0.85, 0.3, 1], [0.4, 0.75, 0.4, 4], [0.4, 0.75, 0.3, 1], [0.4, 0.65, 0.4, 1],
    [0.5, 0.85, 0.4, 4], [0.5, 0.85, 0.3, 2], [0.5, 0.75, 0.4, 7], [0.5, 0.75, 0.3, 4], [0.5, 0.65, 0.4, 15],
    [0.6, 0.85, 0.4, 5], [0.6, 0.85, 0.3, 4], [0.6, 0.75, 0.4, 11], [0.6, 0.75, 0.3, 11], [0.6, 0.65, 0.4, 30],
  ];
  let riseFall = 0;
  for (const [e, p1, p2, printed] of rows) {
    const sh = easyHardShape(e, p1, p2);
    if (sh.shape === "rise-fall") { riseFall++; assert.equal(Math.round(sh.kStar), printed, `${e} ${p1} ${p2}`); }
    else { assert.equal(sh.shape, "fall"); assert.equal(printed, 1); }
  }
  assert.equal(riseFall, 12);
});
