// The numbers of chapter 27 (zh/ai/27-alignment-choice.md): the win–loss table
// of @ex-ac-fit and its fixed-point iteration, the two groups of @ex-ac-groups
// and their Borda count, majority winner and expected utility, the paper's
// Proposition 3.3, the counterexample with unequal pair frequencies, and the
// misreports of @sec-ac-strategic.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FIGURE_LAMBDA, PROP33, TWO_GROUPS, balanced, bordaCount, btFit, estimateOf, expectedUtility, fitStep, groups, majorityWinner,
  minimize, rankGroups, residual, rhoOf, rhoOfProfile, sameOrder, stronglyConnected, tableOfProfile, top, wins, sigma,
} from "../src/sim/prefs.ts";
import { borda, parseProfile } from "../src/sim/voting.ts";
import { MOOT_DESIGNS } from "../src/sim/mn-strategy.ts";

const close = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const fixed = (xs: number[], d = 4) => xs.map((v) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d));
const A = 0, B = 1, C = 2;

test("the win–loss table: five annotators compare each pair once", () => {
  const N = tableOfProfile(parseProfile(TWO_GROUPS));
  assert.deepEqual(N, [[0, 3, 3], [2, 0, 5], [2, 0, 0]]);
  assert.deepEqual(wins(N), [6, 7, 2]);
  assert.ok(balanced(N), "every pair compared five times");
  assert.ok(stronglyConnected(N), "C beat A, A beat B, B beat C");
});

test("the first two steps of the iteration, by hand", () => {
  const N = tableOfProfile(parseProfile(TWO_GROUPS));
  // From equal strengths each denominator is 5/2 + 5/2 = 5: the first step gives W(x)/5.
  const s1 = fitStep(N, [1, 1, 1]);
  assert.deepEqual(fixed(s1), ["1.2000", "1.4000", "0.4000"]);
  // Second step before rescaling: 6/(5/2.6 + 5/1.6), 7/(5/2.6 + 5/1.8), 2/(5/1.6 + 5/1.8).
  const raw = [6 / (5 / 2.6 + 5 / 1.6), 7 / (5 / 2.6 + 5 / 1.8), 2 / (5 / 1.6 + 5 / 1.8)];
  assert.deepEqual(fixed(raw), ["1.1886", "1.4891", "0.3388"]);
  const k = (raw[0] + raw[1] + raw[2]) / 3;
  assert.equal(k.toFixed(4), "1.0055");
  const s2 = fitStep(N, s1);
  assert.deepEqual(fixed(s2), ["1.1821", "1.4810", "0.3370"]);
  s2.forEach((v, i) => close(v, raw[i] / k));
});

test("the fit converges; expected wins equal wins; the fitted pair probabilities", () => {
  const N = tableOfProfile(parseProfile(TWO_GROUPS));
  const fit = btFit(N);
  assert.ok(fit.converged);
  assert.ok(fit.steps < 60, `${fit.steps} steps`);
  assert.deepEqual(fixed(fit.pi), ["1.1338", "1.5383", "0.3279"]);
  assert.deepEqual(fixed(fit.u), ["0.3119", "0.6170", "-0.9288"]);
  residual(N, fit.pi).forEach((r) => close(r, 0, 1e-9));
  const pr = (x: number, y: number) => fit.pi[x] / (fit.pi[x] + fit.pi[y]);
  assert.equal(pr(A, B).toFixed(2), "0.42"); // the table: A beat B 3 times in 5
  assert.equal(pr(A, C).toFixed(2), "0.78"); // 3 in 5
  assert.equal(pr(B, C).toFixed(2), "0.82"); // 5 in 5
  // The order: B, A, C.
  assert.deepEqual(top(fit.u), [B]);
  assert.ok(fit.u[A] > fit.u[C]);
});

// The tables of the figure: "AB:3 AC:3 BA:2 BC:5 CA:2 CB:0" gives N[A][B] = 3, N[A][C] = 3, ...
const table = (s: string) => {
  const N = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const t of s.split(" ")) N["ABC".indexOf(t[0])]["ABC".indexOf(t[1])] = Number(t.slice(3));
  return N;
};

test("the precondition: each group of a split beat the other at least once", () => {
  assert.equal(estimateOf(table("AB:3 AC:3 BA:2 BC:5 CA:2 CB:0")), "unique");
  // C never wins; A never loses: no finite estimate.
  assert.equal(estimateOf(table("AB:3 AC:3 BA:2 BC:5 CA:0 CB:0")), "none");
  assert.equal(estimateOf(table("AB:3 AC:3 BA:0 BC:3 CA:0 CB:2")), "none");
  // C never compared: A and B have an estimate, C's strength is free.
  assert.equal(estimateOf(table("AB:3 AC:0 BA:2 BC:0 CA:0 CB:0")), "not-unique");
  // C never compared and A never lost to B: none.
  assert.equal(estimateOf(table("AB:3 AC:0 BA:0 BC:0 CA:0 CB:0")), "none");
});

test("on a table with no estimate the stop rule fires, and the fit says there is no estimate", () => {
  // C never wins: W(C) = 0 puts pi(C) at 0 from the first step, and the rule
  // stops at step 19 at 1.8, 1.2, 0.
  const never = btFit(table("AB:3 AC:3 BA:2 BC:5 CA:0 CB:0"), { tol: 5e-5, maxSteps: 60 });
  assert.equal(never.stopped, true);
  assert.equal(never.steps, 19);
  assert.equal(never.estimate, "none");
  assert.equal(never.converged, false);
  assert.deepEqual(fixed(never.pi, 3), ["1.800", "1.200", "0.000"]);
  // A never loses: B and C are pushed towards 0 and the rule stops at step 233
  // while they still drift.
  const N = table("AB:3 AC:3 BA:0 BC:3 CA:0 CB:2");
  const unbeaten = btFit(N, { tol: 5e-5 });
  assert.equal(unbeaten.stopped, true);
  assert.equal(unbeaten.steps, 233);
  assert.equal(unbeaten.estimate, "none");
  assert.equal(unbeaten.converged, false);
  assert.ok(unbeaten.pi[A] > 2.98 && unbeaten.pi[B] < 0.01 && unbeaten.pi[C] < 0.01);
  const longer = btFit(N, { tol: 1e-9, maxSteps: 100_000 });
  assert.ok(longer.steps > 50_000 && longer.pi[B] < unbeaten.pi[B], "still moving after the stop");
  // The figure's stop rule on the chapter's table is convergence.
  const ok = btFit(table("AB:3 AC:3 BA:2 BC:5 CA:2 CB:0"), { tol: 5e-5, maxSteps: 60 });
  assert.ok(ok.converged && ok.steps === 13);
});

test("a tie: equal wins in a balanced table give equal strengths, grouped as a tie", () => {
  const fit = btFit(table("AB:4 AC:4 BA:2 BC:6 CA:2 CB:0"));
  assert.deepEqual(wins(table("AB:4 AC:4 BA:2 BC:6 CA:2 CB:0")), [8, 8, 2]);
  assert.ok(fit.converged);
  assert.deepEqual(fixed(fit.pi), ["1.3636", "1.3636", "0.2727"]);
  assert.deepEqual(rankGroups(fit.pi), [[A, B], [C]]);
  assert.deepEqual(rankGroups([1.134, 1.538, 0.328]), [[B], [A], [C]]);
});

test("the two groups: comparison probabilities, Borda count, the fit's order", () => {
  const p = parseProfile(TWO_GROUPS);
  const rho = rhoOfProfile(p);
  assert.deepEqual(rho, [[0.5, 0.6, 0.6], [0.4, 0.5, 1], [0.4, 0, 0.5]]);
  const bc = bordaCount(rho);
  assert.deepEqual(fixed(bc), ["0.5667", "0.6333", "0.3000"]);
  // n·m·BC - n/2 is the usual Borda score: 6, 7, 2.
  assert.deepEqual(borda(p).scores, [6, 7, 2]);
  bc.forEach((v, x) => close(5 * 3 * v - 2.5, borda(p).scores[x]));
  // Win rates summed over the other alternatives: 1.2, 1.4, 0.4 (= m·BC - 1/2).
  assert.deepEqual(fixed(bc.map((v) => 3 * v - 0.5), 1), ["1.2", "1.4", "0.4"]);
  // The minimizer of loss (6) with lambda = 0 is the table's fit; with the figure's
  // lambda the values shrink and the order stays.
  const m0 = minimize(rho, 0), m1 = minimize(rho, FIGURE_LAMBDA);
  assert.ok(m0.converged && m1.converged);
  m0.u.forEach((v, x) => close(v, btFit(tableOfProfile(p)).u[x], 1e-8));
  assert.ok(sameOrder(m0.u, bc) && sameOrder(m1.u, bc));
  assert.deepEqual(fixed(m1.u), ["0.2932", "0.5815", "-0.8748"]);
});

test("the two groups: the majority winner and the expected utility pick A", () => {
  const cs = groups(0.6);
  const rho = rhoOf(cs);
  assert.deepEqual(rho, rhoOfProfile(parseProfile(TWO_GROUPS)));
  assert.equal(majorityWinner(rho), A); // A beats B and C 3 to 2
  assert.deepEqual(fixed(expectedUtility(cs), 2), ["0.60", "0.52", "0.20"]);
  assert.deepEqual(top(expectedUtility(cs)), [A]);
  assert.deepEqual(top(bordaCount(rho)), [B]);
  // A stronger second choice for group 1 moves the expected utility, not the comparisons.
  const strong = groups(0.6, 0.5);
  assert.deepEqual(rhoOf(strong), rho);
  assert.deepEqual(fixed(expectedUtility(strong), 2), ["0.60", "0.70", "0.20"]);
  assert.deepEqual(top(expectedUtility(strong)), [B]);
});

test("the share of group 1: where each rule changes its winner", () => {
  // BC(A) = (0.5 + 2s)/3 and BC(B) = (2.5 - s)/3 meet at s = 2/3.
  const bcAt = (s: number) => bordaCount(rhoOf(groups(s)));
  close(bcAt(2 / 3)[A], bcAt(2 / 3)[B]);
  for (const s of [0.6, 0.65]) assert.deepEqual(top(minimize(rhoOf(groups(s)), FIGURE_LAMBDA).u), [B], `s=${s}`);
  for (const s of [0.7, 0.9]) assert.deepEqual(top(minimize(rhoOf(groups(s)), FIGURE_LAMBDA).u), [A], `s=${s}`);
  // The majority winner is A above 1/2, B below, none at 1/2 (A ties B and C).
  assert.equal(majorityWinner(rhoOf(groups(0.55))), A);
  assert.equal(majorityWinner(rhoOf(groups(0.45))), B);
  assert.equal(majorityWinner(rhoOf(groups(0.5))), null);
  // The expected utility s versus 1 - 0.8s: A above 5/9.
  assert.deepEqual(top(expectedUtility(groups(0.55))), [B]);
  assert.deepEqual(top(expectedUtility(groups(0.6))), [A]);
  // On the figure's whole grid the fit with lambda > 0 orders as the Borda count.
  for (let i = 0; i <= 20; i++) {
    for (const u1B of [0.05, 0.2, 0.5, 0.95]) {
      const rho = rhoOf(groups(i / 20, u1B)), fit = minimize(rho, FIGURE_LAMBDA);
      assert.ok(fit.converged, `s=${i / 20}`);
      assert.ok(sameOrder(fit.u, bordaCount(rho), 1e-7), `s=${i / 20}`);
    }
  }
});

test("at a share of 0 or 1 every comparison is decided one way: no unregularized minimizer", () => {
  for (const s of [0, 1]) {
    const rho = rhoOf(groups(s));
    assert.equal(minimize(rho, 0).converged, false, `s=${s}`);
    assert.ok(minimize(rho, FIGURE_LAMBDA).converged, `s=${s}`);
  }
});

test("Proposition 3.3 of Siththaranjan et al.: majority agrees with expected utility, the fit does not", () => {
  const rho = rhoOf(PROP33);
  assert.deepEqual(rho.map((r) => fixed(r, 1)), [["0.5", "0.6", "0.6"], ["0.4", "0.5", "0.9"], ["0.4", "0.1", "0.5"]]);
  assert.deepEqual(fixed(expectedUtility(PROP33), 1), ["6.0", "2.8", "2.0"]);
  assert.deepEqual(fixed(bordaCount(rho), 2), ["0.57", "0.60", "0.33"]);
  // On every pair the majority of comparisons favours the higher expected utility.
  const eu = expectedUtility(PROP33);
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) if (eu[x] > eu[y]) assert.ok(rho[x][y] > 0.5);
  const fit = minimize(rho, 0);
  assert.ok(fit.converged);
  assert.ok(fit.u[B] > fit.u[A] && fit.u[A] > fit.u[C]);
});

test("unequal pair frequencies: the fit no longer orders as the Borda count", () => {
  // The two groups, but the pair B–C is shown a fifth as often as the others.
  const rho = rhoOfProfile(parseProfile(TWO_GROUPS));
  const k = [[0, 1, 1], [1, 0, 0.2], [1, 0.2, 0]];
  const fit = minimize(rho, 0, { k });
  assert.ok(fit.converged);
  assert.deepEqual(top(fit.u), [A]);
  assert.deepEqual(top(bordaCount(rho)), [B]);
  // The same as a finite table: B and C compared once instead of five times.
  const N = [[0, 3, 3], [2, 0, 1], [2, 0, 0]];
  assert.ok(!balanced(N));
  const t = btFit(N);
  assert.deepEqual(fixed(t.u), fixed(fit.u));
  assert.deepEqual(fixed(t.u), ["0.2763", "0.1602", "-0.4365"]);
});

test("misreports: chapter 10's ballots as comparisons, and the two groups", () => {
  // @tbl-mn-designs: Borda 10, 11, 8, 1; the fit puts B first.
  const truth = parseProfile(MOOT_DESIGNS);
  assert.deepEqual(borda(truth).scores, [10, 11, 8, 1]);
  const ft = btFit(tableOfProfile(truth));
  assert.ok(ft.converged && stronglyConnected(tableOfProfile(truth)));
  assert.deepEqual(top(ft.u), [B]);
  // Voter 1 reports ACDB: Borda 10, 9, 9, 2; the fit puts A first, B and C level.
  const lie = parseProfile("ACDB ABCD BADC 2:CBAD");
  assert.deepEqual(borda(lie).scores, [10, 9, 9, 2]);
  const fl = btFit(tableOfProfile(lie));
  assert.ok(fl.converged);
  assert.deepEqual(top(fl.u), [A]);
  close(fl.u[B], fl.u[C], 1e-9);
  // The two groups: one member of group 1 reporting ACB ties A and B; two put A first.
  const one = btFit(tableOfProfile(parseProfile("2:ABC ACB 2:BCA")));
  assert.deepEqual(borda(parseProfile("2:ABC ACB 2:BCA")).scores, [6, 6, 3]);
  close(one.u[A], one.u[B], 1e-9);
  assert.deepEqual(borda(parseProfile("ABC 2:ACB 2:BCA")).scores, [6, 5, 4]);
  assert.deepEqual(top(btFit(tableOfProfile(parseProfile("ABC 2:ACB 2:BCA"))).u), [A]);
});

test("the learner's first place with a fixed tie-break: every response in the range, no dictator (two or three annotators, three responses)", () => {
  const orders = ["ABC", "ACB", "BAC", "BCA", "CAB", "CBA"];
  for (const n of [2, 3]) {
    const range = new Set<number>();
    const dictator = Array<boolean>(n).fill(true);
    for (let c = 0; c < 6 ** n; c++) {
      const ballots = Array.from({ length: n }, (_, i) => orders[Math.floor(c / 6 ** i) % 6]);
      const p = parseProfile(ballots.map((b) => `1:${b}`).join(" "));
      // The fit orders as the Borda count; ties go to the earlier letter.
      const first = top(borda(p).scores, 0)[0];
      range.add(first);
      ballots.forEach((b, i) => { if ("ABC".indexOf(b[0]) !== first) dictator[i] = false; });
    }
    assert.equal(range.size, 3, `n = ${n}`);
    assert.ok(dictator.every((d) => !d), `n = ${n}`);
  }
});

test("sigma is the logistic function", () => {
  close(sigma(0), 0.5);
  close(sigma(2) + sigma(-2), 1);
});

test("the Moot case: annotators added to group 1 tie A and B at a share of 2/3 and put A first beyond it", () => {
  const six = btFit(tableOfProfile(parseProfile("4:ABC 2:BCA")));
  assert.ok(six.converged);
  close(six.u[A], six.u[B], 1e-9);
  assert.deepEqual(top(btFit(tableOfProfile(parseProfile("5:ABC 2:BCA"))).u), [A]);
  // Pairwise majority already picks A at 3 to 2.
  assert.equal(majorityWinner(rhoOfProfile(parseProfile(TWO_GROUPS))), A);
});

test("a near-copy of A, ranked right after A by everyone, moves the first place from B to A", () => {
  // D is the copy: 3 rank A, D, B, C and 2 rank B, C, A, D.
  const p = parseProfile("3:ADBC 2:BCAD");
  assert.deepEqual(borda(p).scores, [11, 9, 4, 6]);
  const f = btFit(tableOfProfile(p));
  assert.ok(f.converged);
  assert.deepEqual(top(f.u), [A]);
  assert.ok(sameOrder(f.u, bordaCount(rhoOfProfile(p))));
});

test("the near-copy placed before or after A as each annotator likes: 12 of 32 orderings give an A-type draft first place alone, 20 only a tie with B", () => {
  const g1 = ["ADBC", "DABC"], g2 = ["BCAD", "BCDA"];
  let alone = 0, tie = 0;
  for (let c = 0; c < 32; c++) {
    const ballots = [0, 1, 2].map((i) => g1[(c >> i) & 1]).concat([3, 4].map((i) => g2[(c >> i) & 1]));
    const p = parseProfile(ballots.map((b) => `1:${b}`).join(" "));
    const first = top(borda(p).scores, 0);
    const D = 3;
    if (first.length === 1 && (first[0] === A || first[0] === D)) alone++;
    else { assert.ok(first.includes(B) && (first.includes(A) || first.includes(D)), ballots.join(" ")); tie++; }
    // The fit orders as the Borda count here too (every pair compared five times).
    assert.ok(sameOrder(btFit(tableOfProfile(p)).u, borda(p).scores, 1e-6), ballots.join(" "));
  }
  assert.deepEqual([alone, tie], [12, 20]);
});

test("exercise: the expected utility picks A exactly when s > 1/(2 - beta)", () => {
  for (const beta of [0.05, 0.2, 0.5, 0.75, 0.95]) {
    const t = 1 / (2 - beta);
    for (let i = 0; i <= 20; i++) {
      const s = i / 20, eu = expectedUtility(groups(s, beta)), w = top(eu);
      if (Math.abs(s - t) < 1e-9) assert.deepEqual(w, [A, B], `beta=${beta} s=${s}`);
      else assert.deepEqual(w, s > t ? [A] : [B], `beta=${beta} s=${s}`);
      assert.ok(eu[C] <= eu[B] + 1e-12);
    }
  }
  close(1 / (2 - 0.2), 5 / 9);
  close(1 / (2 - 0.75), 0.8);
});

test("theorem 3.4's example: the same comparisons, opposite expected utilities", () => {
  const u = [{ weight: 0.5, utility: [0, 3] }, { weight: 0.5, utility: [0, -1] }];
  const v = [{ weight: 0.5, utility: [0, 1] }, { weight: 0.5, utility: [0, -3] }];
  assert.deepEqual(rhoOf(u), rhoOf(v));
  close(rhoOf(u)[0][1], 0.5);
  close(expectedUtility(u)[1], 1);
  close(expectedUtility(v)[1], -1);
});
