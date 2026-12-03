// The strategic jury models (src/sim/jury-strategic.ts): Austen-Smith and
// Banks's examples and lemmas, and Feddersen and Pesendorfer's jury, checked
// by enumerating the other voters' signals and votes in small groups and
// against the numbers the papers print.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  asb2PivotalPosteriorA, asb2Sincere, asbBothRight, asbCompetence, asbInformativeIsRational, asbKStar,
  asbPivotalVote, asbPosteriorA, asbSincereIsInformative, convictAdvantage, errorRates, guiltPosterior,
  isEquilibrium, juryEquilibrium, naiveErrors, pivotalLogOdds, unanimityLimit, unanimityMixing, type AsbModel, type Jury,
} from "../src/sim/jury-strategic.ts";
import { ladhaBound } from "../src/sim/jury.ts";

const close = (a: number, b: number, tol = 1e-12, what = "") =>
  assert.ok(Math.abs(a - b) <= tol, `${what} ${a} != ${b} (tol ${tol})`);

// ---- Austen-Smith and Banks --------------------------------------------------------

test("model I: the posterior given every signal, by enumeration", () => {
  const m: AsbModel = { n: 5, qa: 0.7, qb: 0.8, pi: 0.4 };
  for (let k = 0; k <= 5; k++) {
    const a = m.pi * m.qa ** (5 - k) * (1 - m.qa) ** k;
    const b = (1 - m.pi) * (1 - m.qb) ** (5 - k) * m.qb ** k;
    close(asbPosteriorA(m, k), a / (a + b), 1e-12);
  }
});

test("Example 1: every assumption of the jury theorem holds, yet sincere voting is not rational", () => {
  const m: AsbModel = { n: 21, qa: 0.7, qb: 0.8, pi: 0.5 };
  assert.ok(asbSincereIsInformative(m)); // i
  close(asbCompetence(m), 0.75, 1e-15); // ii
  close(asbBothRight(m), 0.565, 1e-15);
  close(ladhaBound(21, 0.75), 0.575, 1e-12); // iii
  assert.ok(asbBothRight(m) < ladhaBound(21, 0.75));
  assert.equal(asbKStar(m), 11); // iv: (n + 1)/2
  // Majority rule on 21 voters is k_f = 10, so by Lemma 2 informative voting is not an equilibrium:
  assert.equal(asbInformativeIsRational(m, 10), false);
  // A voter who saw 1 and is pivotal knows the group saw eleven 1s and ten 0s; A is then more likely.
  const piv = asbPivotalVote(m, 10, 1);
  assert.equal(piv.vote, "A");
  assert.equal(piv.posteriorA.toFixed(3), "0.850");
  // Requiring twelve votes for B makes informative voting rational.
  assert.ok(asbInformativeIsRational(m, 11));
  // The numbers the chapter quotes: a lone signal's posterior, each signal's
  // likelihood ratio, and the slight positive correlation r > p^2.
  assert.equal(asbPosteriorA(m, 0, 1).toFixed(3), "0.778");
  assert.equal((1 - asbPosteriorA(m, 1, 1)).toFixed(3), "0.727");
  close(m.qa / (1 - m.qb), 3.5, 1e-12);
  assert.equal((m.qb / (1 - m.qa)).toFixed(2), "2.67");
  assert.ok(asbBothRight(m) > 0.75 ** 2);
  // The critical number t is 11: eleven 1s against ten 0s still favour A, twelve against nine favour B.
  assert.ok(asbPosteriorA(m, 11) > 0.5 && asbPosteriorA(m, 12) < 0.5);
});

// The paper sets aside parameters at which someone is exactly indifferent (its footnote 4).
const indifferent = (m: AsbModel) => [...Array(m.n + 1).keys()].some((k) => Math.abs(asbPosteriorA(m, k) - 0.5) < 1e-9);

test("Lemma 1 and Lemma 2 on a grid", () => {
  let checked = 0;
  for (const n of [5, 7, 9, 11, 21]) for (const q of [0.55, 0.6, 0.7, 0.8, 0.9]) for (const pi of [0.2, 0.35, 0.45, 0.5, 0.55, 0.7, 0.9]) {
    const sym: AsbModel = { n, qa: q, qb: q, pi };
    const ks = asbKStar(sym);
    if (ks !== null && !indifferent(sym)) assert.equal(asbSincereIsInformative(sym), ks === (n - 1) / 2, `Lemma 1 n=${n} q=${q} pi=${pi}`);
    for (const qb of [0.55, 0.65, 0.8, 0.95]) {
      const m: AsbModel = { n, qa: q, qb, pi };
      const k = asbKStar(m);
      if (k === null || indifferent(m)) continue;
      checked++;
      for (let kf = 0; kf < n; kf++) assert.equal(asbInformativeIsRational(m, kf), kf === k, `Lemma 2 n=${n} kf=${kf}`);
    }
  }
  assert.ok(checked > 300);
});

test("the pivotal voter's posterior, by enumerating the others' signals", () => {
  // Everyone else votes informatively under rule kf; condition on exactly kf of them voting B.
  const m: AsbModel = { n: 7, qa: 0.65, qb: 0.85, pi: 0.45 };
  for (let kf = 0; kf < 7; kf++) for (const s of [0, 1] as const) {
    let a = 0, b = 0;
    for (let mask = 0; mask < 1 << 6; mask++) {
      const ones = [...Array(6).keys()].filter((i) => (mask >> i) & 1).length;
      if (ones !== kf) continue;
      const own = (stateA: boolean) => (stateA ? (s === 0 ? m.qa : 1 - m.qa) : s === 1 ? m.qb : 1 - m.qb);
      a += m.pi * own(true) * m.qa ** (6 - ones) * (1 - m.qa) ** ones;
      b += (1 - m.pi) * own(false) * (1 - m.qb) ** (6 - ones) * m.qb ** ones;
    }
    close(asbPivotalVote(m, kf, s).posteriorA, a / (a + b), 1e-12, `kf=${kf} s=${s}`);
  }
});

test("Example 2 (model II): p and r as printed, and a pivotal voter with one 1 votes against her sincere vote", () => {
  const ex = asb2Sincere({ n: 21, q: 0.9, pi: 0.6 });
  assert.ok(ex.informative);
  close(ex.p, 0.918, 1e-12);
  close(ex.r, 0.8505, 1e-12);
  // The printed formula for r reads 4(1-q)^3 q where the value .8505 needs 4 q^3 (1-q).
  const q = 0.9, pi = 0.6;
  const asPrinted = pi * (q ** 4 + 4 * (1 - q) ** 3 * q + 4 * q * q * (1 - q) ** 2) + (1 - pi) * q ** 4;
  const corrected = pi * (q ** 4 + 4 * q ** 3 * (1 - q) + 4 * q * q * (1 - q) ** 2) + (1 - pi) * q ** 4;
  assert.equal(asPrinted.toFixed(4), "0.6777");
  close(corrected, 0.8505, 1e-12);
  // r̂ = .85535 from relationship 12 (printed .8554); r < r̂ either way.
  assert.equal(ladhaBound(21, 0.918).toFixed(5), "0.85535");
  assert.ok(ex.r < ladhaBound(21, ex.p));
  // A voter with S = 1 votes A sincerely (pi > 1/2); pivotal, she should vote B.
  assert.ok(asb2PivotalPosteriorA({ n: 21, q: 0.9, pi: 0.6 }) < 1e-11);
});

// ---- Feddersen and Pesendorfer ------------------------------------------------------

test("the guilt posterior and the three-juror example", () => {
  close(guiltPosterior(1, 1), 0.8, 1e-12);
  close(guiltPosterior(0, 1), 0.2, 1e-12);
  close(guiltPosterior(2, 3), 0.8, 1e-12); // beta(k = 2, n = 3) = 0.8
  // Unanimity, z = 0.7, the other two vote their signals: a juror who saw i is
  // pivotal only if both others convict, and then prefers to convict.
  const unan: Jury = { n: 3, k: 3, z: 0.7 };
  const naive = { g: 1, i: 0 };
  assert.ok((pivotalLogOdds(unan, naive, "i") ?? -Infinity) > Math.log(0.7 / 0.3));
  assert.ok(convictAdvantage(unan, naive, "i") > 0);
  assert.equal(isEquilibrium(unan, naive), false);
  // Majority rule: pivotal means the other two disagree, and her own signal decides.
  const maj: Jury = { n: 3, k: 2, z: 0.7 };
  assert.ok(isEquilibrium(maj, naive));
});

// Every juror's signal and (possibly mixed) vote enumerated: the expected
// payoff advantage of convicting for one juror, from first principles.
function enumeratedAdvantage(j: Jury, s: { g: number; i: number }, signal: "g" | "i"): number {
  const a = j.accuracy ?? 0.8, others = j.n - 1;
  let adv = 0;
  for (const guilty of [true, false]) {
    const own = (signal === "g") === guilty ? a : 1 - a;
    for (let sig = 0; sig < 1 << others; sig++) for (let vote = 0; vote < 1 << others; vote++) {
      let pr = 0.5 * own, convicts = 0;
      for (let x = 0; x < others; x++) {
        const sawG = ((sig >> x) & 1) === 1, votes = ((vote >> x) & 1) === 1;
        pr *= sawG === guilty ? a : 1 - a;
        const pc = sawG ? s.g : s.i;
        pr *= votes ? pc : 1 - pc;
        convicts += votes ? 1 : 0;
      }
      if (convicts === j.k - 1) adv += pr * (guilty ? 1 - j.z : -j.z);
    }
  }
  return adv;
}

test("the pivotal calculus agrees with enumerating every juror's signal and vote", () => {
  for (const n of [3, 5]) for (let k = 1; k <= n; k++) for (const z of [0.6, 0.9]) {
    for (const s of [{ g: 1, i: 0 }, { g: 0.7, i: 0.2 }, { g: 1, i: 0.4 }, { g: 0.3, i: 0 }]) {
      for (const signal of ["g", "i"] as const) {
        const j = { n, k, z };
        const brute = enumeratedAdvantage(j, s, signal);
        close(convictAdvantage(j, s, signal), brute, 1e-12, `n=${n} k=${k} ${signal}`);
        const lo = pivotalLogOdds(j, s, signal);
        if (lo !== null && Math.abs(brute) > 1e-12) assert.equal(lo > Math.log(z / (1 - z)), brute > 0);
      }
    }
  }
});

// Fig. 1 of the 1999 paper: 12 jurors, z = 0.9, accuracy 0.8; for k = 1..12
// votes needed to convict, the probability that a guilty defendant is
// acquitted and that an innocent one is convicted, as printed.
const FIG1: [number, string, string][] = [
  [1, "1", "0"], [2, "0.78", "0.0159"], [3, "0.41", "0.034"], [4, "0.21", "0.027"], [5, "0.095", "0.019"],
  [6, "0.036", "0.01"], [7, "0.019", "0.004"], [8, "0.066", "0.0011"], [9, "0.135", "0.0025"],
  [10, "0.245", "0.0045"], [11, "0.42", "0.0066"], [12, "0.654", "0.0069"],
];

// A computed value matches a printed one if it rounds or truncates to it.
function matchesPrinted(x: number, printed: string): boolean {
  const d = printed.includes(".") ? printed.split(".")[1].length : 0;
  const f = 10 ** d;
  return Math.round(x * f) / f === Number(printed) || Math.trunc(x * f + 1e-9) / f === Number(printed);
}

test("Feddersen and Pesendorfer's Fig. 1: the equilibria for k = 1 to 12", () => {
  const mismatches: string[] = [];
  for (const [k, guilty, innocent] of FIG1) {
    const e = juryEquilibrium({ n: 12, k, z: 0.9 });
    assert.ok(isEquilibrium({ n: 12, k, z: 0.9 }, e.strategy, 1e-7));
    if (!matchesPrinted(e.acquitGuilty, guilty)) mismatches.push(`${k} guilty ${e.acquitGuilty.toFixed(5)} vs ${guilty}`);
    if (!matchesPrinted(e.convictInnocent, innocent)) mismatches.push(`${k} innocent ${e.convictInnocent.toFixed(5)} vs ${innocent}`);
  }
  // Twenty of the 24 printed values are reproduced; these four, the table in
  // the chapter, are not.
  assert.deepEqual(mismatches, [
    "2 innocent 0.01956 vs 0.0159",
    "3 innocent 0.03334 vs 0.034",
    "5 innocent 0.01848 vs 0.019",
    "11 guilty 0.41130 vs 0.42",
  ]);
  // The chapter's example of a match by truncation only: 0.6548 against 0.654.
  const g12 = juryEquilibrium({ n: 12, k: 12, z: 0.9 }).acquitGuilty;
  assert.equal(g12.toFixed(4), "0.6548");
  assert.equal(g12.toFixed(3), "0.655");
  assert.ok(matchesPrinted(g12, "0.654"));
});

test("what the 1999 paper says of Fig. 1 holds in the computed equilibria", () => {
  const eq = Array.from({ length: 12 }, (_, i) => juryEquilibrium({ n: 12, k: i + 1, z: 0.9 }));
  const at = (k: number) => eq[k - 1];
  // One vote to convict: nobody convicts.
  assert.equal(at(1).kind, "nobody-convicts");
  assert.equal(at(1).convictInnocent, 0);
  assert.equal(at(1).acquitGuilty, 1);
  // Majority (seven of twelve): jurors vote their signals.
  assert.equal(at(7).kind, "informative");
  assert.equal(at(7).convictInnocent.toFixed(4), "0.0039");
  assert.equal(at(7).acquitGuilty.toFixed(4), "0.0194");
  // Unanimity: both errors higher than under majority.
  assert.ok(at(12).convictInnocent > at(7).convictInnocent && at(12).acquitGuilty > at(7).acquitGuilty);
  assert.equal(at(12).kind, "i-mixes");
  assert.equal(at(12).strategy.i.toFixed(3), "0.576");
  assert.equal(at(12).convictInnocent.toFixed(4), "0.0069");
  assert.equal(at(12).acquitGuilty.toFixed(3), "0.655");
  // Eight votes: the fewest innocent convictions among rules that ever convict.
  const responsive = eq.slice(1).map((e) => e.convictInnocent);
  assert.equal(Math.min(...responsive), at(8).convictInnocent);
  assert.equal(at(8).convictInnocent.toFixed(4), "0.0011");
  assert.equal(at(8).acquitGuilty.toFixed(3), "0.067");
  assert.equal(at(7).acquitGuilty.toFixed(3), "0.019");
  assert.equal(at(3).convictInnocent.toFixed(3), "0.033");
  // Three votes: the most innocent convictions.
  assert.equal(Math.max(...eq.map((e) => e.convictInnocent)), at(3).convictInnocent);
  // Rules that ask for few votes: g jurors mix; for many: i jurors mix.
  for (let k = 2; k <= 6; k++) assert.equal(at(k).kind, "g-mixes");
  for (let k = 8; k <= 12; k++) assert.equal(at(k).kind, "i-mixes");
});

test("if jurors voted their signals, unanimity would almost never convict the innocent", () => {
  const naive = naiveErrors({ n: 12, k: 12, z: 0.9 });
  assert.equal(naive.convictInnocent.toExponential(1), "4.1e-9"); // 0.2^12
  assert.equal(naive.acquitGuilty.toFixed(3), "0.931"); // 1 - 0.8^12
  close(errorRates({ n: 12, k: 12, z: 0.9 }, { g: 1, i: 0 }).convictInnocent, 0.2 ** 12, 1e-20);
});

test("under unanimity, a larger jury convicts the innocent more often", () => {
  const rates = [6, 12, 24, 48, 96].map((n) => juryEquilibrium({ n, k: n, z: 0.9 }).convictInnocent);
  for (let i = 1; i < rates.length; i++) assert.ok(rates[i] > rates[i - 1]);
  // Not from three jurors on: three jurors vote their signals, and six convict the innocent less often.
  assert.equal(juryEquilibrium({ n: 3, k: 3, z: 0.9 }).kind, "informative");
  close(juryEquilibrium({ n: 3, k: 3, z: 0.9 }).convictInnocent, 0.008, 1e-12);
  assert.equal(rates[0].toFixed(4), "0.0053");
  assert.equal(rates[1].toFixed(4), "0.0069");
  assert.equal(rates[4].toFixed(4), "0.0082");
  // Four jurors convict the innocent less often than three; from four on the rate rises with every juror added.
  const all = Array.from({ length: 97 }, (_, i) => juryEquilibrium({ n: i + 4, k: i + 4, z: 0.9 }).convictInnocent);
  assert.equal(all[0].toFixed(4), "0.0036");
  for (let i = 1; i < all.length; i++) assert.ok(all[i] > all[i - 1], `n=${i + 4}`);
  // With every juror voting her signal, a pivotal i juror's odds are 4^(n-2); above 9 from n = 4 on.
  for (let n = 3; n <= 12; n++) close(Math.exp(pivotalLogOdds({ n, k: n, z: 0.9 }, { g: 1, i: 0 }, "i")!), 4 ** (n - 2), 1e-6 * 4 ** n);
});

test("the solver finds an equilibrium on every jury the figure can show", () => {
  let n0 = 0;
  for (let n = 3; n <= 24; n++) for (let k = 1; k <= n; k++) for (let zi = 55; zi <= 95; zi += 5) for (const accuracy of [0.6, 0.8, 0.95]) {
    const j = { n, k, z: zi / 100, accuracy };
    const e = juryEquilibrium(j);
    if (e.kind !== "nobody-convicts") assert.ok(isEquilibrium(j, e.strategy, 1e-7), `n=${n} k=${k} z=${j.z} a=${accuracy}`);
    n0++;
  }
  assert.ok(n0 > 8000);
});

test("three of the four unreproduced Fig. 1 pairs fit no mixing weight at all", () => {
  // At k < 7 the equilibrium has g jurors mixing (i jurors acquit); at k > 7, i
  // jurors mixing (g jurors convict). Both errors at one k come from the same
  // weight. Scan every weight on a fine grid for one that gives both printed
  // values to their printed precision.
  const fits = (k: number, guilty: number, gTol: number, innocent: number, iTol: number) => {
    let n = 0;
    for (let t = 0; t <= 20000; t++) {
      const x = t / 20000, s = k < 7 ? { g: x, i: 0 } : { g: 1, i: x };
      const e = errorRates({ n: 12, k, z: 0.9 }, s);
      if (Math.abs(e.acquitGuilty - guilty) <= gTol && Math.abs(e.convictInnocent - innocent) <= iTol) n++;
    }
    return n;
  };
  assert.equal(fits(2, 0.78, 0.005, 0.0159, 0.00005), 0);
  assert.equal(fits(3, 0.41, 0.005, 0.034, 0.0005), 0);
  assert.equal(fits(11, 0.42, 0.005, 0.0066, 0.00005), 0);
  // At k = 5 some weight does, though not the equilibrium one.
  assert.ok(fits(5, 0.095, 0.0005, 0.019, 0.0005) > 0);
});

test("exercise: three jurors, unanimity, z = 0.7", () => {
  const e = juryEquilibrium({ n: 3, k: 3, z: 0.7 });
  assert.equal(e.kind, "i-mixes");
  assert.equal(e.strategy.i.toFixed(3), "0.084");
  assert.equal(e.convictInnocent.toFixed(4), "0.0191");
  assert.equal(e.acquitGuilty.toFixed(3), "0.455");
  const naive = naiveErrors({ n: 3, k: 3, z: 0.7 });
  close(naive.convictInnocent, 0.008, 1e-12); // 0.2^3
  close(naive.acquitGuilty, 0.488, 1e-12); // 1 - 0.8^3
  // The solution's intermediate numbers.
  assert.equal(Math.sqrt(28 / 3).toFixed(3), "3.055");
  assert.equal((0.2 + 0.8 * e.strategy.i).toFixed(3), "0.267");
  assert.equal((0.8 + 0.2 * e.strategy.i).toFixed(3), "0.817");
  // A pivotal g juror's odds of guilt are 4 * 28/3, above 0.7/0.3.
  close(Math.exp(pivotalLogOdds({ n: 3, k: 3, z: 0.7 }, e.strategy, "g")!), 4 * 28 / 3, 1e-6);
  assert.ok(e.convictInnocent / naive.convictInnocent > 2);
  // The pivotal juror with signal i, others voting their signals: odds of guilt 4, probability 0.8.
  close(Math.exp(pivotalLogOdds({ n: 3, k: 3, z: 0.7 }, { g: 1, i: 0 }, "i") ?? 0), 4, 1e-12);
});

test("unanimity in closed form agrees with the solver", () => {
  for (let n = 3; n <= 40; n++) for (let zi = 55; zi <= 95; zi += 5) for (const accuracy of [0.6, 0.8, 0.95]) {
    const z = zi / 100, e = juryEquilibrium({ n, k: n, z, accuracy }), x = unanimityMixing(n, z, accuracy);
    if (x === null) assert.ok(e.kind === "informative" || e.kind === "nobody-convicts", `n=${n} z=${z} a=${accuracy} ${e.kind}`);
    else { assert.equal(e.kind, "i-mixes"); close(e.strategy.i, x, 1e-9, `n=${n} z=${z} a=${accuracy}`); }
  }
  // Twelve jurors, z = 0.9: the ratio of the two convict rates is 36^(1/11).
  close(unanimityMixing(12, 0.9)!, juryEquilibrium({ n: 12, k: 12, z: 0.9 }).strategy.i, 1e-9);
  const R = 36 ** (1 / 11);
  assert.equal(R.toFixed(3), "1.385");
  close((0.8 + 0.2 * unanimityMixing(12, 0.9)!) / (0.2 + 0.8 * unanimityMixing(12, 0.9)!), R, 1e-12);
  // At that weight a pivotal g juror's odds of guilt are 4 * 36 = 144, and with sigma = 1 a pivotal i juror's are 1/4.
  close(Math.exp(pivotalLogOdds({ n: 12, k: 12, z: 0.9 }, { g: 1, i: unanimityMixing(12, 0.9)! }, "g")!), 144, 1e-6);
  close(Math.exp(pivotalLogOdds({ n: 12, k: 12, z: 0.9 }, { g: 1, i: 1 }, "i")!), 0.25, 1e-12);
  // With every juror voting her signal, the pivotal i juror has eleven g signals against her one: odds 4^10.
  close(Math.exp(pivotalLogOdds({ n: 12, k: 12, z: 0.9 }, { g: 1, i: 0 }, "i")!), 4 ** 10, 1e-3);
  // Three jurors, z = 0.7 (the exercise): the ratio is the square root of 28/3.
  close(unanimityMixing(3, 0.7)!, juryEquilibrium({ n: 3, k: 3, z: 0.7 }).strategy.i, 1e-9);
  close((0.8 + 0.2 * unanimityMixing(3, 0.7)!) / (0.2 + 0.8 * unanimityMixing(3, 0.7)!), Math.sqrt(28 / 3), 1e-12);
});

test("under unanimity a large jury's errors tend to limits that are not zero", () => {
  const lim = unanimityLimit(0.9);
  assert.equal(lim.convictInnocent.toFixed(4), "0.0084"); // 36^(-4/3)
  assert.equal(lim.acquitGuilty.toFixed(3), "0.697"); // 1 - 36^(-1/3)
  const e = juryEquilibrium({ n: 5000, k: 5000, z: 0.9 });
  close(e.convictInnocent, lim.convictInnocent, 1e-5);
  close(e.acquitGuilty, lim.acquitGuilty, 1e-3);
  // The approach is from below for the innocent: every jury size on the way convicts less often.
  for (const n of [6, 12, 24, 48, 96, 1000]) assert.ok(juryEquilibrium({ n, k: n, z: 0.9 }).convictInnocent < lim.convictInnocent);
  for (const accuracy of [0.6, 0.7, 0.9]) for (const z of [0.7, 0.9]) {
    const big = juryEquilibrium({ n: 4000, k: 4000, z, accuracy }), l = unanimityLimit(z, accuracy);
    close(big.convictInnocent, l.convictInnocent, 2e-3 * Math.max(1, l.convictInnocent * 10), `a=${accuracy} z=${z}`);
  }
});

test("case: five maintainers, a merge needs every approval", () => {
  // Constructed numbers: each review right with 0.8, a patch equally likely safe or not
  // beforehand, and a maintainer approves only if the patch is safe with probability above 0.9.
  const j = { n: 5, k: 5, z: 0.9 };
  const naive = naiveErrors(j), e = juryEquilibrium(j);
  assert.equal(naive.convictInnocent.toFixed(4), "0.0003"); // 0.2^5: an unsafe patch merged
  assert.equal(naive.acquitGuilty.toFixed(3), "0.672"); // 1 - 0.8^5: a safe patch held back
  // With the others voting their reviews, a doubting maintainer who is pivotal faces four
  // approvals against her one doubt: odds of safety 4^3 = 64, above 9.
  close(Math.exp(pivotalLogOdds(j, { g: 1, i: 0 }, "i")!), 64, 1e-9);
  assert.equal((64 / 65).toFixed(3), "0.985");
  assert.ok(e.convictInnocent / naive.convictInnocent > 10 && e.convictInnocent / naive.convictInnocent < 20); // "十几倍"
  assert.equal(e.kind, "i-mixes");
  assert.equal(e.strategy.i.toFixed(2), "0.18");
  assert.equal(e.convictInnocent.toFixed(4), "0.0046");
  assert.equal(e.acquitGuilty.toFixed(3), "0.593");
  // Four approvals of five: voting one's review is itself an equilibrium.
  const four = juryEquilibrium({ n: 5, k: 4, z: 0.9 });
  assert.equal(four.kind, "informative");
  assert.equal(four.convictInnocent.toFixed(4), "0.0067");
  assert.equal(four.acquitGuilty.toFixed(3), "0.263");
});

test("a symmetric equilibrium in which votes respond to signals is unique when it exists", () => {
  // The book's argument: a pivotal juror's odds of guilt never rise as the
  // mixing weight rises (with i jurors mixing, the convict rates' ratio falls
  // towards 1 while the acquit rates' ratio stays (1-a)/a; with g jurors
  // mixing, the other way round). They fall strictly unless the pivotal event
  // involves only the constant ratio (k = 1 with i mixing, k = n with g
  // mixing), where no weight on this grid is an indifference point. So each
  // kind has at most one; and the kinds exclude each other, because a pivotal
  // g juror's odds always exceed an i juror's by the factor (a/(1-a))^2.
  // The thresholds avoid knife edges such as a = 0.6, z = 0.6, where a pure
  // strategy leaves a pivotal juror exactly indifferent and the same
  // equilibrium is found twice, once as informative and once as a weight of 0.
  let found = 0;
  for (let n = 3; n <= 15; n++) for (let k = 1; k <= n; k++) for (let zi = 57; zi <= 97; zi += 5) for (const accuracy of [0.6, 0.8, 0.95]) {
    const j = { n, k, z: zi / 100, accuracy }, t = Math.log(j.z / (1 - j.z));
    // Weights from just above 0 to just below 1, so that a root near either end is seen.
    const xs = [1e-9, ...Array.from({ length: 399 }, (_, s) => (s + 1) / 400), 1 - 1e-9];
    const roots = (signal: "g" | "i") => {
      const f = xs.map((x) => pivotalLogOdds(j, signal === "i" ? { g: 1, i: x } : { g: x, i: 0 }, signal));
      if (f.some((v) => v === null)) return 0;
      let count = 0;
      for (let s = 1; s < xs.length; s++) {
        assert.ok(f[s]! <= f[s - 1]! + 1e-5, `odds rising: n=${n} k=${k} z=${j.z} a=${accuracy} ${signal}`);
        if ((f[s - 1]! - t) * (f[s]! - t) < 0) count++;
      }
      return count;
    };
    const informative = isEquilibrium(j, { g: 1, i: 0 }) ? 1 : 0;
    const total = informative + roots("i") + roots("g");
    assert.ok(total <= 1, `n=${n} k=${k} z=${j.z} a=${accuracy}: ${total}`);
    const e = juryEquilibrium(j);
    assert.equal(total === 1, e.kind !== "nobody-convicts", `n=${n} k=${k} z=${j.z} a=${accuracy}`);
    found += total;
  }
  assert.ok(found > 2000);
});

test("the chapter's printed unanimity condition holds at the solver's mixing weight", () => {
  for (let n = 4; n <= 30; n++) for (let zi = 55; zi <= 95; zi += 5) {
    const z = zi / 100, e = juryEquilibrium({ n, k: n, z });
    // Voting the signal fails exactly when 4^(n-2) > z/(1-z).
    assert.equal(e.kind === "i-mixes", 4 ** (n - 2) > z / (1 - z), `n=${n} z=${z}`);
    if (e.kind !== "i-mixes") continue;
    const s = e.strategy.i, gG = 0.8 + 0.2 * s, gI = 0.2 + 0.8 * s;
    close((gG / gI) ** (n - 1), 4 * z / (1 - z), 1e-6 * 4 * z / (1 - z), `n=${n} z=${z}`);
  }
});

test("case: with five maintainers unanimity trades safe patches for fewer unsafe merges", () => {
  // Three of five: g voters mix; four of five: voting the review is an equilibrium; five of five: i voters mix.
  const e3 = juryEquilibrium({ n: 5, k: 3, z: 0.9 }), e4 = juryEquilibrium({ n: 5, k: 4, z: 0.9 }), e5 = juryEquilibrium({ n: 5, k: 5, z: 0.9 });
  assert.equal(e3.kind, "g-mixes");
  assert.equal(e3.convictInnocent.toFixed(4), "0.0389");
  assert.equal(e3.acquitGuilty.toFixed(3), "0.177");
  // Unanimity merges the fewest unsafe patches of the three rules and holds back the most safe ones.
  assert.ok(e5.convictInnocent < e4.convictInnocent && e4.convictInnocent < e3.convictInnocent);
  assert.ok(e5.acquitGuilty > 2 * e4.acquitGuilty && e4.acquitGuilty > e3.acquitGuilty);
});
