// The chapter on manipulation and agenda control (zh/preference/10-manipulation.md):
// its worked profile under Borda count and two-round runoff, the rules that escape the
// Gibbard-Satterthwaite theorem when one condition is dropped (each checked by
// exhaustion), the range version of the theorem, approval ballots without a dominant
// ballot, the greedy manipulation of Borda count, randomized rules, and the amendment
// agenda. Every number the chapter quotes about them is pinned here.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AMENDMENT_LABELS, MOOT_AMENDMENT, MOOT_DESIGNS, amendment, approvalOutcome, ballotsOf, bordaFairTies, bordaScores,
  dictator, dictatorsOverRange, dominantApproval, firstRound, fmt, greedyBorda, letters, lotteryWitness, manipulationWitness,
  medianRule, pairMajority, pairWinner, randomDictatorship, randomPair, rangeOf, resolute, singlePeaked, swapViolation,
  tieDecides, type Ballots,
} from "../src/sim/mn-strategy.ts";
import { borda, condorcetWinner, manipulations, parseProfile, permutations, runoff, type RuleName } from "../src/sim/voting.ts";
import { rng } from "bookkit/figures/lib/random.ts";

// Every profitable lie as "truth>lie", and whether the new winner rests on the tie rule.
const families = (rule: RuleName, s: string, tied: boolean) => {
  const b = ballotsOf(s);
  return manipulations(rule, parseProfile(s))
    .filter((x) => tieDecides(rule, b.map((r, i) => (i === x.voter ? x.lie : r))) === tied)
    .map((x) => `${fmt(x.truth)}>${fmt(x.lie)}`);
};

test("Moot's four designs: Borda elects B 11 to 10, and an ABCD voter who moves B to the bottom elects A", () => {
  const b = ballotsOf(MOOT_DESIGNS);
  assert.equal(b.length, 5);
  assert.deepEqual(bordaScores(b, 4), [10, 11, 8, 1]);
  assert.equal(resolute("borda")(b), 1);
  assert.equal(condorcetWinner(parseProfile(MOOT_DESIGNS)), 1);
  assert.equal(tieDecides("borda", b), false);
  // The only profitable lies come from an ABCD voter; three more rest on the tie rule.
  assert.deepEqual(families("borda", MOOT_DESIGNS, false), ["ABCD>ACDB", "ABCD>ADCB"]);
  assert.deepEqual(families("borda", MOOT_DESIGNS, true), ["ABCD>ACBD", "ABCD>ADBC", "ABCD>DACB"]);
  const lied = b.slice();
  lied[0] = letters("ACDB");
  assert.deepEqual(bordaScores(lied, 4), [10, 9, 9, 2]);
  assert.equal(resolute("borda")(lied), 0);
  assert.equal(tieDecides("borda", lied), false);
});

test("Moot's four designs: runoff sends A and C to the final; a CBAD voter who puts B first elects B", () => {
  const p = parseProfile(MOOT_DESIGNS);
  const r = runoff(p);
  assert.deepEqual(r.first, [2, 1, 2, 0]);
  assert.deepEqual(r.finalists, [0, 2]);
  assert.deepEqual(r.second, [3, 0, 2, 0]);
  assert.deepEqual(r.winners, [0]);
  assert.equal(tieDecides("runoff", ballotsOf(MOOT_DESIGNS)), false);
  // Every profitable lie that no tie decides comes from a CBAD voter and puts B first;
  // three more (D first) rest on the tie rule.
  const fs = families("runoff", MOOT_DESIGNS, false);
  assert.equal(fs.length, 6);
  assert.ok(fs.every((f) => f.startsWith("CBAD>B")));
  assert.deepEqual(families("runoff", MOOT_DESIGNS, true), ["CBAD>DBAC", "CBAD>DBCA", "CBAD>DCBA"]);
  const lied = ballotsOf(MOOT_DESIGNS);
  lied[3] = letters("BCAD");
  const r2 = runoff(lied.map((ranking) => ({ ranking, count: 1 })));
  assert.deepEqual(r2.first, [2, 2, 1, 0]);
  assert.deepEqual(r2.finalists, [0, 1]);
  assert.deepEqual(r2.second, [2, 3, 0, 0]);
  assert.deepEqual(r2.winners, [1]);
  assert.equal(tieDecides("runoff", lied), false);
});

test("Moot's four designs: instant runoff has 8 profitable lies (2 rest on the tie rule), plurality none", () => {
  // The chapter quotes these counts next to Borda's 5 and runoff's 9.
  assert.equal(families("irv", MOOT_DESIGNS, false).length + families("irv", MOOT_DESIGNS, true).length, 8);
  assert.equal(families("irv", MOOT_DESIGNS, true).length, 2);
  assert.equal(manipulations("plurality", parseProfile(MOOT_DESIGNS)).length, 0);
});

test("five voters and three options: no profile has both manipulations with no tie deciding a winner", () => {
  const perms = permutations(3);
  let found = 0, profiles = 0;
  const go = (start: number, cur: number[]) => {
    if (cur.length === 5) {
      profiles++;
      const b: Ballots = cur.map((i) => perms[i]);
      const p = b.map((ranking) => ({ ranking, count: 1 }));
      if (tieDecides("borda", b) || tieDecides("runoff", b)) return;
      const clean = (rule: RuleName) => manipulations(rule, p).some((x) => {
        const q = b.map((r, i) => (i === x.voter ? x.lie : r));
        return !tieDecides(rule, q);
      });
      if (clean("borda") && clean("runoff")) found++;
      return;
    }
    for (let i = start; i < perms.length; i++) go(i, [...cur, i]);
  };
  go(0, []);
  assert.equal(profiles, 252);
  assert.equal(found, 0);
});

test("the named rules are manipulable with three voters and three options, and none is dictatorial", () => {
  const all = permutations(3);
  for (const rule of ["plurality", "runoff", "irv", "borda"] as RuleName[]) {
    const f = resolute(rule);
    assert.ok(manipulationWitness(f, 3, all), rule);
    assert.deepEqual(rangeOf(f, 3, all), [0, 1, 2], rule);
    assert.deepEqual(dictatorsOverRange(f, 3, all), [], rule);
    assert.ok(swapViolation(f, 3, all), rule);
  }
});

test("dropping each condition: two options, a range of two, a dictator, single-peaked preferences", () => {
  // Two options, majority rule: strategy-proof and not dictatorial.
  const two = permutations(2);
  for (const n of [3, 5]) {
    const f = pairMajority(0, 1);
    assert.equal(manipulationWitness(f, n, two), null);
    assert.deepEqual(dictatorsOverRange(f, n, two), []);
  }
  // Three options, but only A and B can win.
  const three = permutations(3);
  const pair = pairMajority(0, 1);
  assert.equal(manipulationWitness(pair, 3, three), null);
  assert.deepEqual(rangeOf(pair, 3, three), [0, 1]);
  assert.deepEqual(dictatorsOverRange(pair, 3, three), []);
  // A dictator.
  assert.equal(manipulationWitness(dictator(0), 3, three), null);
  assert.deepEqual(dictatorsOverRange(dictator(0), 3, three), [0]);
  assert.equal(swapViolation(dictator(0), 3, three), null);
  // The median of the peaks on single-peaked rankings (axis A, B, C, D): strategy-proof,
  // every option can win, no dictator.
  const axis = [0, 1, 2, 3];
  const sp = singlePeaked(axis);
  assert.equal(sp.length, 8);
  const med = medianRule(axis);
  assert.equal(manipulationWitness(med, 3, sp), null);
  assert.deepEqual(rangeOf(med, 3, sp), [0, 1, 2, 3]);
  assert.deepEqual(dictatorsOverRange(med, 3, sp), []);
  // The same rule on all rankings is manipulable: a voter with ACB and peaks A, B, C.
  const w = manipulationWitness(medianRule([0, 1, 2]), 3, three);
  assert.ok(w);
  const b = [letters("ACB"), letters("BAC"), letters("CBA")];
  assert.equal(medianRule([0, 1, 2])(b), 1);
  assert.equal(medianRule([0, 1, 2])([letters("CAB"), b[1], b[2]]), 2);
});

test("the range version: a dictator over A, B, C among four options is strategy-proof and not onto", () => {
  const four = permutations(4);
  const f = dictator(0, [0, 1, 2]);
  assert.equal(manipulationWitness(f, 2, four), null);
  assert.deepEqual(rangeOf(f, 2, four), [0, 1, 2]);
  assert.deepEqual(dictatorsOverRange(f, 2, four), [0]);
  // Not a dictator in the onto sense: voter 1's first choice D never wins.
  assert.notEqual(f([letters("DABC"), letters("ABCD")]), 3);
});

test("phantom voters: with two voters and three phantoms, every placement is strategy-proof", () => {
  const axis = [0, 1, 2, 3];
  const sp = singlePeaked(axis);
  let placements = 0;
  for (let a = 0; a < 4; a++) for (let b = a; b < 4; b++) for (let c = b; c < 4; c++) {
    placements++;
    assert.equal(manipulationWitness(medianRule(axis, [a, b, c]), 2, sp), null, `${a}${b}${c}`);
  }
  assert.equal(placements, 20);
  // The smallest reported peak: three phantoms, two at the left end and one at the right
  // end; or, as Barberà writes it, n - 1 = 1 phantom at the left end.
  for (const ph of [[0, 0, 3], [0]]) {
    const min = medianRule(axis, ph);
    for (const r1 of sp) for (const r2 of sp) assert.equal(axis.indexOf(min([r1, r2])), Math.min(axis.indexOf(r1[0]), axis.indexOf(r2[0])));
  }
  // The release-cycle example of chapter 8: peaks 2, 2, 4, 6, 8 weeks; the voter at 8
  // weeks cannot move the median up, only down.
  const peaks = [0, 0, 2, 3, 4];
  const ranks = (pk: number) => [pk, ...[0, 1, 2, 3, 4].filter((o) => o !== pk)];
  const cadence = medianRule([0, 1, 2, 3, 4]);
  assert.equal(cadence(peaks.map(ranks)), 2);
  for (const lie of [0, 1, 2, 3, 4]) {
    const out = cadence([...peaks.slice(0, 4), lie].map(ranks));
    assert.ok(out <= 2, `report ${lie}`);
  }
});

test("approval ballots: no ballot is dominant for a voter with A over B over C", () => {
  const abc = letters("ABC");
  for (const k of [2, 3, 4]) assert.equal(dominantApproval(abc, k), null, `${k} others`);
  // The two situations of the text (ties to the earlier letter).
  assert.equal(approvalOutcome([0, 1, 2], [0]), 2);
  assert.equal(approvalOutcome([0, 1, 2], [0, 1]), 1);
  assert.equal(approvalOutcome([1, 2, 0], [0]), 0);
  assert.equal(approvalOutcome([1, 2, 0], [0, 1]), 1);
  // Counts 0, 1, 2 and 1, 2, 0 come from two other voters (B and C; A and B, B).
  // A voter who only cares whether A wins (two levels, A then B and C) has one.
  // With dichotomous preferences, approving exactly the top level is dominant (chapter 9).
});

test("greedy manipulation of Borda: the four other ballots and target A give ACDB", () => {
  const others = ballotsOf(MOOT_DESIGNS).slice(1);
  const g = greedyBorda(others, 0, 4);
  assert.deepEqual(g.base, [7, 9, 7, 1]);
  assert.equal(fmt(g.ballot!), "ACDB");
  assert.deepEqual(g.tries.map((t) => `${t.place}:${"ABCD"[t.option]}=${t.score}${t.accepted ? "+" : "-"}`),
    ["1:B=11-", "1:C=9+", "2:B=10-", "2:D=2+", "3:B=9+"]);
  // The same voter could even make C win (CADB: C 10, A 9, B 9, D 2).
  assert.equal(fmt(greedyBorda(others, 2, 4).ballot!), "CADB");
  assert.deepEqual(bordaScores([...others, letters("CADB")], 4), [9, 9, 10, 2]);
  // D cannot be made to win.
  assert.equal(greedyBorda(others, 3, 4).ballot, null);
});

test("greedy manipulation of Borda finds a ballot exactly when one exists (random profiles)", () => {
  const r = rng(10);
  const perms = permutations(4);
  let checked = 0, possible = 0;
  for (let trial = 0; trial < 300; trial++) {
    const others: Ballots = Array.from({ length: 4 }, () => perms[Math.floor(r() * perms.length)]);
    for (let target = 0; target < 4; target++) {
      const exists = perms.some((mine) => {
        const s = bordaScores([...others, mine], 4);
        return s.every((x, o) => o === target || x < s[target]);
      });
      const g = greedyBorda(others, target, 4).ballot;
      assert.equal(g !== null, exists);
      if (g) {
        const s = bordaScores([...others, g], 4);
        assert.ok(s.every((x, o) => o === target || x < s[target]));
        possible++;
      }
      checked++;
    }
  }
  assert.equal(checked, 1200);
  // The chapter quotes this count.
  assert.equal(possible, 596);
});

test("randomized rules: random dictatorship and a random pair are strategy-proof, Borda with fair ties is not", () => {
  assert.equal(lotteryWitness(randomDictatorship, 3, 3), null);
  assert.equal(lotteryWitness(randomPair, 3, 3), null);
  assert.ok(lotteryWitness(bordaFairTies, 3, 3));
});

test("the amendment vote: the order and the way of voting decide the outcome", () => {
  const b = ballotsOf(MOOT_AMENDMENT);
  assert.equal(AMENDMENT_LABELS.zh.length, 3);
  assert.deepEqual([pairWinner(b, 0, 1), pairWinner(b, 1, 2), pairWinner(b, 2, 0)], [0, 1, 2]);
  const sincere = (o: string) => "ABC"[amendment(b, letters(o) as [number, number, number], false)];
  const sophist = (o: string) => "ABC"[amendment(b, letters(o) as [number, number, number], true)];
  // The usual order: the amendment against the proposal, the winner against the status quo.
  assert.equal(sincere("ABC"), "C");
  assert.equal(sophist("ABC"), "B");
  // Three orders, three outcomes, under either way of voting.
  assert.deepEqual(["ABC", "BCA", "ACB"].map(sincere), ["C", "A", "B"]);
  assert.deepEqual(["ABC", "BCA", "ACB"].map(sophist), ["B", "C", "A"]);
  // Vote counts quoted: A beats B 3 to 2, B beats C 4 to 1, C beats A 3 to 2.
  const forFirst = (x: number, y: number) => b.filter((r) => r.indexOf(x) < r.indexOf(y)).length;
  assert.deepEqual([forFirst(0, 1), forFirst(1, 2), forFirst(2, 0)], [3, 4, 3]);
  // The usual order under sophisticated voting: the two ABC voters switch to B, which
  // wins the first vote 4 to 1 and then beats C 4 to 1.
  const fr = (o: string, soph: boolean) => firstRound(b, letters(o) as [number, number, number], soph).map((x) => "ABC"[x]).join("");
  assert.equal(fr("ABC", false), "AABBA");
  assert.equal(fr("ABC", true), "BBBBA");
  assert.equal(b.filter((r) => r.indexOf(1) < r.indexOf(2)).length, 4);
  // Exercise: order A against C, then the winner against B. Sophisticated voting elects A;
  // at the first vote the CAB voter supports A, though he votes C when sincere.
  assert.equal(fr("ACB", false), "AACCC");
  assert.equal(fr("ACB", true), "AACCA");
  assert.equal(pairWinner(b, 0, 1), 0);
  assert.equal(sophist("ACB"), "A");
});

test("exercise: the voter at 2 weeks can only reach 4 or 6 weeks and prefers 4", () => {
  const weeks = [2, 3, 4, 6, 8];
  const ranks = (pk: number) => [pk, ...[0, 1, 2, 3, 4].filter((o) => o !== pk)];
  const cadence = medianRule([0, 1, 2, 3, 4]);
  const others = [0, 2, 3, 4]; // peaks 2, 4, 6, 8 weeks
  const out = [0, 1, 2, 3, 4].map((lie) => weeks[cadence([lie, ...others].map(ranks))]);
  assert.deepEqual(out, [4, 4, 4, 6, 6]);
  // The voter's true ranking (first row of the release table): 2, 3, 4, 6, 8 weeks.
  const truth = [0, 1, 2, 3, 4];
  assert.ok(truth.indexOf(2) < truth.indexOf(3));
  // The voter at 8 weeks: others 2, 2, 4, 6; every report gives 2 to 4 weeks, sincere 4.
  const out8 = [0, 1, 2, 3, 4].map((lie) => weeks[cadence([0, 0, 2, 3, lie].map(ranks))]);
  assert.deepEqual(out8, [2, 3, 4, 4, 4]);
});

test("Borda's tally as voting.ts computes it agrees with the chapter's helper", () => {
  const b = ballotsOf(MOOT_DESIGNS);
  assert.deepEqual(borda(parseProfile(MOOT_DESIGNS)).scores, bordaScores(b, 4));
});
