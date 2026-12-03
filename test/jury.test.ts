// The jury theorem's probability calculus (src/sim/jury.ts), checked by
// enumerating every pattern of right and wrong votes for small groups, by the
// closed forms the chapter derives, and at the numbers the chapter quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  betaBinomialPmf, betaCeiling, betaParams, binomialPmf, bestRuleAccuracy, bothRightFromRho, cantelliBound,
  commonCause, commonCauseCeiling, easyHard, ladhaBound, logOdds, majority, majorityBeta, majorityCommonCause,
  majorityFromPmf, majorityMixture, majorityOf, majorityRightGivenSplit, mixtureLimit, mixtureMoments, poissonBinomialPmf, rhoFromBothRight,
  ruleAccuracy, stepGain, weightedMajority,
} from "../src/sim/jury.ts";
import { rng } from "bookkit/figures/lib/random.ts";

const close = (a: number, b: number, tol = 1e-12, what = "") =>
  assert.ok(Math.abs(a - b) <= tol, `${what} ${a} != ${b} (tol ${tol})`);

// Every one of the 2^n patterns of right (1) and wrong (0) votes, with its
// probability under independent voters of competences ps, and a tally of the
// patterns in which the right answer has more votes (a tie counts `tie`).
function bruteMajority(ps: number[], tie: number): number {
  const n = ps.length;
  let s = 0;
  for (let mask = 0; mask < 1 << n; mask++) {
    let pr = 1, k = 0;
    for (let i = 0; i < n; i++) {
      const right = (mask >> i) & 1;
      pr *= right ? ps[i] : 1 - ps[i];
      k += right;
    }
    s += pr * (2 * k > n ? 1 : 2 * k === n ? tie : 0);
  }
  return s;
}

const GRID = [0.05, 0.3, 0.45, 0.5, 0.51, 0.6, 0.7, 0.9, 0.99];

test("the number of correct votes: the binomial agrees with enumeration", () => {
  for (const p of GRID) for (let n = 0; n <= 10; n++) {
    const pmf = binomialPmf(n, p);
    close(pmf.reduce((a, b) => a + b, 0), 1, 1e-12, `sum n=${n} p=${p}`);
    close(majority(n || 1, p), bruteMajority(Array(n || 1).fill(p), 0.5), 1e-12, `n=${n} p=${p}`);
  }
  // In log space nothing underflows at large n.
  close(binomialPmf(5001, 0.6).reduce((a, b) => a + b, 0), 1, 1e-9);
});

test("ties: a fair coin, or no correct majority", () => {
  for (const p of GRID) for (let n = 2; n <= 10; n += 2) {
    close(majority(n, p, "coin"), bruteMajority(Array(n).fill(p), 0.5), 1e-12);
    close(majority(n, p, "wrong"), bruteMajority(Array(n).fill(p), 0), 1e-12);
  }
  // Odd groups have no ties, so the two conventions agree.
  for (const p of GRID) for (let n = 1; n <= 11; n += 2) close(majority(n, p, "coin"), majority(n, p, "wrong"), 1e-15);
  // Without a coin, two voters are right together only: p^2, less than one voter's p.
  close(majority(2, 0.7, "wrong"), 0.49, 1e-12);
});

test("exercise: with a coin for ties, 2k voters are exactly as accurate as 2k - 1", () => {
  for (const p of GRID) for (let k = 1; k <= 30; k++) close(majority(2 * k, p, "coin"), majority(2 * k - 1, p), 1e-11, `k=${k} p=${p}`);
});

test("the chapter's worked numbers for p = 0.7", () => {
  close(majority(1, 0.7), 0.7, 1e-15);
  close(majority(3, 0.7), 0.784, 1e-12); // 0.343 + 3 * 0.49 * 0.3
  close(majority(5, 0.7), 0.83692, 1e-12);
  assert.equal(majority(11, 0.7).toFixed(3), "0.922");
  assert.equal(majority(101, 0.7).toFixed(6), "0.999987");
  // Barely competent voters need many companions.
  assert.equal(majority(101, 0.55).toFixed(3), "0.844");
  assert.equal(majority(1001, 0.55).toFixed(4), "0.9992");
  assert.equal(majority(1001, 0.51).toFixed(3), "0.737");
});

test("the step from n to n + 2 voters has the closed form the proof derives", () => {
  for (const p of GRID) for (let n = 1; n <= 61; n += 2) {
    const d = majority(n + 2, p) - majority(n, p);
    const g = stepGain(n, p);
    close(d, g, 1e-12, `n=${n} p=${p}`);
    // The sign of the step is the sign of 2p - 1: more voters help above one half, hurt below.
    if (p > 0.5) assert.ok(g > 0);
    else if (p < 0.5) assert.ok(g < 0);
    else assert.equal(g, 0);
  }
  assert.throws(() => stepGain(4, 0.6), /odd/);
});

test("limits: towards 1 above one half, towards 0 below, one half at one half", () => {
  assert.ok(majority(4001, 0.52) > 0.99);
  assert.ok(majority(4001, 0.48) < 0.01);
  close(majority(4001, 0.5), 0.5, 1e-9);
  // Below one half the group is worse than one voter, and gets worse.
  assert.equal(majority(3, 0.4).toFixed(3), "0.352");
  assert.ok(majority(3, 0.4) < 0.4 && majority(11, 0.4) < majority(3, 0.4));
});

test("voters of different competence: the Poisson binomial agrees with enumeration", () => {
  const r = rng(14);
  for (let trial = 0; trial < 200; trial++) {
    const n = 1 + Math.floor(r() * 9);
    const ps = Array.from({ length: n }, () => r());
    const pmf = poissonBinomialPmf(ps);
    close(pmf.reduce((a, b) => a + b, 0), 1, 1e-12);
    close(majorityOf(ps), bruteMajority(ps, 0.5), 1e-12);
    close(majorityOf(ps, "wrong"), bruteMajority(ps, 0), 1e-12);
  }
  // With one competence for all, it is the binomial.
  close(majorityOf(Array(15).fill(0.62)), majority(15, 0.62), 1e-12);
});

test("an expert and two average voters: the majority is worse than the expert", () => {
  close(majorityOf([0.9, 0.6, 0.6]), 0.792, 1e-12);
  // Weighting by log-odds lets the expert decide: log 9 > 2 log 1.5.
  assert.ok(logOdds(0.9) > 2 * logOdds(0.6));
  assert.equal(logOdds(0.9).toFixed(2), "2.20"); // ln 9
  assert.equal((2 * logOdds(0.6)).toFixed(2), "0.81"); // 2 ln 1.5
  close(weightedMajority([0.9, 0.6, 0.6]), 0.9, 1e-12);
});

test("log-odds weights are the best rule: checked against every rule on three voters", () => {
  // A rule on three voters is any map from the 8 vote patterns to an answer; with
  // two possible answers there are 2^8 of them. None beats the weighted majority.
  const ps = [0.8, 0.7, 0.6];
  const w = weightedMajority(ps);
  let best = 0;
  for (let rule = 0; rule < 256; rule++) {
    // rule bit v says the rule picks A when the votes for A are the pattern v.
    // Averaging over which answer is correct (equally likely): when A is
    // correct the right voters vote A; when B is, the right voters vote B.
    const pickA = (pattern: number) => ((rule >> pattern) & 1) === 1;
    const ifA = ruleAccuracy(ps, (right) => (pickA(right.reduce((m, x, i) => m | ((x ? 1 : 0) << i), 0)) ? 1 : 0));
    const ifB = ruleAccuracy(ps, (right) => (pickA(right.reduce((m, x, i) => m | ((x ? 0 : 1) << i), 0)) ? 0 : 1));
    best = Math.max(best, (ifA + ifB) / 2);
  }
  close(best, w, 1e-12);
  close(bestRuleAccuracy(ps), w, 1e-12);
  // And on random groups of up to seven voters.
  const r = rng(29);
  for (let trial = 0; trial < 100; trial++) {
    const n = 1 + Math.floor(r() * 7);
    const qs = Array.from({ length: n }, () => 0.5 + 0.49 * r());
    close(bestRuleAccuracy(qs), weightedMajority(qs), 1e-12);
    assert.ok(weightedMajority(qs) >= majorityOf(qs) - 1e-12);
  }
});

test("a mixture of problem types: one type is the independent case", () => {
  for (const p of GRID) close(majorityMixture(9, [{ weight: 1, p }]), majority(9, p), 1e-15);
  close(majorityMixture(3, [{ weight: 1, p: [0.9, 0.6, 0.6] }]), 0.792, 1e-12);
  assert.throws(() => majorityMixture(3, [{ weight: 0.5, p: 0.7 }]), /sum/);
  // A competence list must name every voter: neither fewer nor more than n.
  assert.throws(() => majorityMixture(5, [{ weight: 1, p: [0.9, 0.6, 0.6] }]), /length 3 for 5/);
  assert.throws(() => majorityMixture(3, [{ weight: 1, p: [0.9, 0.6, 0.6, 0.6, 0.6] }]), /length 5 for 3/);
  // Given the type, voters are independent; across types their correctness is correlated.
  const m = mixtureMoments(easyHard(0.8, 0.9));
  close(m.mean, 0.8 * 0.9 + 0.2 * 0.1, 1e-15);
  close(m.bothRight, 0.8 * 0.81 + 0.2 * 0.01, 1e-15);
  assert.ok(m.rho > 0);
});

test("the common-cause model hits its mean and correlation, and its ceiling is e", () => {
  for (const mean of [0.55, 0.6, 0.7, 0.8, 0.95]) for (const rho of [0, 0.01, 0.05, 0.1, 0.3, 0.6, 1]) {
    const cc = commonCause(mean, rho);
    const mm = mixtureMoments(cc.types);
    close(mm.mean, mean, 1e-12, `mean ${mean} ${rho}`);
    close(mm.rho, rho, 1e-12, `rho ${mean} ${rho}`);
    close(majority(1, mean), majorityCommonCause(1, mean, rho), 1e-12);
    close(commonCauseCeiling(mean, rho), mixtureLimit(cc.types), 1e-15);
    if (rho < 1) close(majorityCommonCause(20001, mean, rho), cc.e, 1e-6, `limit ${mean} ${rho}`);
  }
  // The two ends: no correlation is independence, full correlation is one voter.
  const zero = commonCause(0.7, 0);
  close(zero.e, 1, 1e-15);
  close(zero.a, 0.7, 1e-15);
  const one = commonCause(0.7, 1);
  close(one.a, 1, 1e-12);
  close(one.e, 0.7, 1e-12);
  for (const n of [1, 3, 11, 101]) close(majorityCommonCause(n, 0.7, 1), 0.7, 1e-12);
  assert.throws(() => commonCause(0.4, 0.1), /between 1\/2 and 1/);
});

test("the figure's numbers: a little correlation caps a large group", () => {
  // Mean competence 0.7, correlation 0.1 between any two voters: the shared
  // evidence points the right way with probability 0.905, and then each voter
  // is right with probability 0.747.
  const cc = commonCause(0.7, 0.1);
  close(mixtureMoments(cc.types).bothRight, 0.511, 1e-12); // 0.49 + 0.1 * 0.21
  assert.equal(cc.e.toFixed(3), "0.905");
  assert.equal(cc.a.toFixed(3), "0.747");
  assert.equal(majorityCommonCause(11, 0.7, 0.1).toFixed(3), "0.875");
  assert.equal(majority(11, 0.7).toFixed(3), "0.922");
  assert.equal(majorityCommonCause(101, 0.7, 0.1).toFixed(3), "0.905");
  assert.equal(majorityCommonCause(1001, 0.7, 0.1).toFixed(3), "0.905");
  // Correlation 0.3 lowers the ceiling further.
  assert.equal(commonCauseCeiling(0.7, 0.3).toFixed(3), "0.812");
  assert.equal(majorityCommonCause(11, 0.7, 0.3).toFixed(3), "0.807");
});

test("the ceiling belongs to the model: a Beta mixture with the same mean and correlation has another", () => {
  for (const [mean, rho] of [[0.7, 0.1], [0.6, 0.05], [0.8, 0.3]]) {
    const { a, b } = betaParams(mean, rho);
    const pmf = betaBinomialPmf(2, a, b);
    close(pmf[2], bothRightFromRho(mean, rho), 1e-10, "both right");
    close(rhoFromBothRight(mean, pmf[2]), rho, 1e-9);
    close(betaBinomialPmf(41, a, b).reduce((x, y) => x + y, 0), 1, 1e-9);
    close(majorityBeta(1, mean, rho), mean, 1e-10);
    // Both families tend to their ceilings ...
    close(majorityBeta(20001, mean, rho), betaCeiling(mean, rho), 2e-3, `beta limit ${mean} ${rho}`);
  }
  // The ceilings differ, and neither family's is a bound on the other's.
  assert.equal(commonCauseCeiling(0.7, 0.3).toFixed(3), "0.812");
  assert.equal(betaCeiling(0.7, 0.3).toFixed(3), "0.773");
  assert.equal(commonCauseCeiling(0.7, 0.02).toFixed(3), "0.976");
  assert.equal(betaCeiling(0.7, 0.02).toFixed(3), "0.998");
});

test("Dietrich and Spiekermann's easy/hard theorem, and what breaks without the symmetry", () => {
  // Easy with probability 0.6 (competence 0.8), hard otherwise (competence 0.2):
  // the limit is the probability of an easy problem, and since easy problems are
  // the more likely, accuracy rises towards it.
  const sym = easyHard(0.6, 0.8);
  const acc = [1, 3, 5, 11, 21, 51].map((n) => majorityMixture(n, sym));
  close(acc[0], 0.56, 1e-12);
  for (let i = 1; i < acc.length; i++) assert.ok(acc[i] > acc[i - 1]);
  close(majorityMixture(2001, sym), 0.6, 1e-9);
  // Easy problems less likely than hard: accuracy falls; equally likely: constant.
  const fewEasy = easyHard(0.4, 0.8);
  assert.ok(majorityMixture(11, fewEasy) < majorityMixture(3, fewEasy));
  for (const n of [1, 3, 11, 101]) close(majorityMixture(n, easyHard(0.5, 0.8)), 0.5, 1e-12);
  // Hard problems on which voters are wrong with 0.55, not with the easy-problem
  // 0.95: on average each voter is right three times in four, the majority of a
  // large group only six times in ten.
  const asym = [{ weight: 0.6, p: 0.95 }, { weight: 0.4, p: 0.45 }];
  close(majorityMixture(1, asym), 0.75, 1e-12);
  close(mixtureLimit(asym), 0.6, 1e-15);
  close(majorityMixture(20001, asym), 0.6, 1e-6);
  // It first rises, then falls below one voter.
  assert.equal(majorityMixture(3, asym).toFixed(3), "0.766");
  assert.equal(majorityMixture(11, asym).toFixed(3), "0.747");
  assert.equal(majorityMixture(101, asym).toFixed(3), "0.662");
});

test("Ladha's bound is Cantelli's inequality solved for r", () => {
  for (const n of [3, 5, 11, 21, 101]) for (const p of [0.55, 0.6, 0.75, 0.9]) {
    // At r = r̂, Cantelli's bound on the chance of a wrong majority is exactly 1 - p.
    close(cantelliBound(n, p, ladhaBound(n, p)), 1 - p, 1e-12, `n=${n} p=${p}`);
    // The bound is only sufficient. Independent voters (r = p^2) meet it only
    // when (n - 1)(p - 1/2)^2 > p - 1/4, though their majority always beats one voter.
    const algebra = (1 - p) / p * ((p - 0.5) ** 2 - (p - 0.25) / (n - 1));
    close(ladhaBound(n, p) - p * p, algebra, 1e-12);
    assert.equal(p * p < ladhaBound(n, p), (n - 1) * (p - 0.5) ** 2 > p - 0.25);
    assert.ok(majority(n, p) > p);
  }
  // At p = 0.75 independence meets the bound from n = 11 on; at n = 9 it sits on it.
  assert.ok(ladhaBound(7, 0.75) < 0.5625 && ladhaBound(11, 0.75) > 0.5625);
  close(ladhaBound(9, 0.75), 0.5625, 1e-15);
  // The exercise: at n = 3 the bound is 0.5, below p^2, yet three independent voters give 0.84375.
  close(ladhaBound(3, 0.75), 0.5, 1e-15);
  close(majority(3, 0.75), 0.84375, 1e-15);
  for (let n = 3; n <= 31; n += 2) assert.equal(0.5625 < ladhaBound(n, 0.75), n >= 11, `n=${n}`);
  // On every two-type mixture of a grid, r < r̂ means the majority beats one voter.
  let inside = 0;
  for (const n of [3, 5, 11, 21]) for (let w = 0.05; w < 1; w += 0.05) for (let c1 = 0.3; c1 <= 1; c1 += 0.05)
    for (let c2 = 0; c2 <= 1; c2 += 0.05) {
      const types = [{ weight: w, p: c1 }, { weight: 1 - w, p: c2 }];
      const m = mixtureMoments(types);
      if (m.mean <= 0.5 || m.mean >= 1) continue;
      if (m.bothRight < ladhaBound(n, m.mean)) {
        inside++;
        assert.ok(majorityMixture(n, types) > m.mean, `n=${n} w=${w} c1=${c1} c2=${c2}`);
      }
    }
  assert.ok(inside > 1000);
});

test("majorityFromPmf caps rounding at 1", () => {
  assert.equal(majorityFromPmf([0, 0, 1.0000000000000002]), 1);
});

// Every vote pattern of five voters under a mixture, with the correct answer
// A or B equally likely: the probability that A is correct given the votes.
function bruteSplit(types: { weight: number; p: number }[], n: number, k: number): number {
  let right = 0, total = 0;
  for (const t of types) for (let mask = 0; mask < 1 << n; mask++) {
    const forA = [...Array(n).keys()].filter((i) => (mask >> i) & 1).length;
    if (forA !== k) continue;
    // If A is correct, the voters for A are right; if B is, the others are.
    const ifA = t.p ** forA * (1 - t.p) ** (n - forA), ifB = t.p ** (n - forA) * (1 - t.p) ** forA;
    right += 0.5 * t.weight * ifA;
    total += 0.5 * t.weight * (ifA + ifB);
  }
  return right / total;
}

test("the case box: what a 3:2 and a 5:0 vote of five maintainers say", () => {
  const indep = [{ weight: 1, p: 0.7 }];
  const cc = commonCause(0.7, 0.1).types as { weight: number; p: number }[];
  for (const types of [indep, cc]) for (const k of [3, 4, 5]) close(majorityRightGivenSplit(types, 5, k), bruteSplit(types, 5, k), 1e-12);
  // A 3:2 split: the majority is right with probability 0.7, one voter's competence, in both models.
  close(majorityRightGivenSplit(indep, 5, 3), 0.7, 1e-12);
  close(majorityRightGivenSplit(cc, 5, 3), 0.7, 1e-12);
  // 4:1 and 5:0.
  assert.equal(majorityRightGivenSplit(indep, 5, 4).toFixed(3), "0.927");
  assert.equal(majorityRightGivenSplit(indep, 5, 5).toFixed(3), "0.986");
  assert.equal(majorityRightGivenSplit(cc, 5, 4).toFixed(3), "0.875");
  assert.equal(majorityRightGivenSplit(cc, 5, 5).toFixed(3), "0.901");
  // Before the votes are seen: five independent voters 0.837, correlated 0.818.
  assert.equal(majority(5, 0.7).toFixed(3), "0.837");
  assert.equal(majorityCommonCause(5, 0.7, 0.1).toFixed(3), "0.818");
  assert.throws(() => majorityRightGivenSplit(indep, 5, 2), /majority/);
});

test("Ladha's bound holds for any joint distribution of right and wrong votes, not only mixtures", () => {
  // Random distributions over the 2^n patterns of right (1) and wrong (0):
  // the variance of the count depends only on the average competence and the
  // average probability that two voters are both right, and r < r̂ means the
  // majority beats the average voter.
  const r = rng(1785);
  let inside = 0;
  for (let trial = 0; trial < 6000; trial++) {
    const n = [3, 5, 7][trial % 3];
    // Independent voters of random competence, with every pattern's probability
    // then perturbed at random: no longer independent, and not a mixture.
    const ps = Array.from({ length: n }, () => 0.75 + 0.22 * r());
    const w = Array.from({ length: 1 << n }, (_, m) =>
      ps.reduce((x, q, i) => x * ((m >> i) & 1 ? q : 1 - q), 1) * (0.6 + 0.8 * r()));
    const total = w.reduce((a, b) => a + b, 0);
    let pbar = 0, rbar = 0, maj = 0, mean = 0, sq = 0;
    for (let m = 0; m < 1 << n; m++) {
      const pr = w[m] / total, right = [...Array(n).keys()].filter((i) => (m >> i) & 1);
      pbar += (pr * right.length) / n;
      rbar += (pr * right.length * (right.length - 1)) / (n * (n - 1));
      if (2 * right.length > n) maj += pr;
      mean += pr * right.length;
      sq += pr * right.length ** 2;
    }
    close(sq - mean ** 2, n * pbar * (1 - pbar) + n * (n - 1) * (rbar - pbar ** 2), 1e-12);
    if (pbar > 0.5 && rbar < ladhaBound(n, pbar)) {
      inside++;
      assert.ok(maj > pbar, `n=${n} pbar=${pbar} rbar=${rbar} maj=${maj}`);
    }
  }
  assert.ok(inside > 100, `only ${inside} distributions inside the bound`);
});

test("Ladha's condition gives only a majority above the average voter: a common-cause counterexample", () => {
  // Average competence 0.7 and correlation 0.05: r = 0.49 + 0.05 * 0.21.
  const r = bothRightFromRho(0.7, 0.05);
  close(r, 0.5005, 1e-15);
  // The condition holds from n = 31 on (r̂ falls towards 0.5071 as n grows) ...
  for (let n = 3; n <= 3001; n += 2) assert.equal(r < ladhaBound(n, 0.7), n >= 31, `n=${n}`);
  // ... and the majority beats one voter there, as the condition promises ...
  for (const n of [31, 101, 1001]) assert.ok(majorityCommonCause(n, 0.7, 0.05) > 0.7);
  // ... but it does not tend to 1: it stays below the share of problems whose evidence points to the truth.
  const e = commonCauseCeiling(0.7, 0.05);
  assert.equal(e.toFixed(3), "0.945");
  for (const n of [31, 101, 1001, 3001]) assert.ok(majorityCommonCause(n, 0.7, 0.05) <= e + 1e-12);
  close(majorityCommonCause(3001, 0.7, 0.05), e, 1e-9);
});

test("five voters: log-odds weighting beats both the simple majority and the best voter", () => {
  const ps = [0.9, 0.7, 0.7, 0.6, 0.6];
  assert.equal(majorityOf(ps).toFixed(3), "0.844");
  assert.equal(weightedMajority(ps).toFixed(3), "0.905");
  close(weightedMajority(ps), bestRuleAccuracy(ps), 1e-12);
  assert.ok(weightedMajority(ps) > Math.max(...ps));
  // With three voters a weighted majority is either the simple majority or one voter alone.
  const w = [0.9, 0.6, 0.6].map(logOdds);
  assert.ok(w[0] > w[1] + w[2]);
});

test("the common-cause parameters as the chapter prints them, without the reserved letter v", () => {
  for (const m of [0.55, 0.7, 0.9]) for (const rho of [0, 0.02, 0.1, 0.3]) {
    const { e, a } = commonCause(m, rho);
    // 2e - 1 = (1 + 4 rho m (1 - m) / (2m - 1)^2)^(-1/2) and 2a - 1 = (2m - 1) / (2e - 1).
    close(2 * e - 1, (1 + (4 * rho * m * (1 - m)) / (2 * m - 1) ** 2) ** -0.5, 1e-12);
    close(2 * a - 1, Math.min(1, (2 * m - 1) / (2 * e - 1)), 1e-12);
  }
});
