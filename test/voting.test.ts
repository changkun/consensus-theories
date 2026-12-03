// The voting rules behind the chapters on preference aggregation, checked on
// profiles small enough to tally by hand.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  beats, borda, condorcet, condorcetWinner, copeland, cycle, formatProfile, irv, kemeny, manipulations, name,
  noCondorcetWinnerExact, pairwise, parseProfile, plurality, runoff, topCycle, voters, winners,
} from "../src/sim/voting.ts";

const names = (os: number[]) => os.map(name).join("");

test("a profile is read and written back", () => {
  const p = parseProfile("3:ABC 2:BCA CAB");
  assert.equal(voters(p), 6);
  assert.equal(formatProfile(p), "3:ABC 2:BCA 1:CAB");
  assert.throws(() => parseProfile("ABC AB"), /same 3 options/);
  assert.throws(() => parseProfile("AAB"), /exactly once/);
});

test("Condorcet's three voters: majorities cycle and nothing separates the options", () => {
  const p = parseProfile("ABC BCA CAB");
  assert.deepEqual(pairwise(p), [[0, 2, 1], [1, 0, 2], [2, 1, 0]]);
  assert.equal(condorcetWinner(p), null);
  assert.deepEqual(cycle(p), [0, 1, 2]); // A beats B, B beats C, C beats A
  assert.deepEqual(topCycle(p), [0, 1, 2]);
  assert.equal(names(plurality(p).winners), "ABC");
  assert.deepEqual(borda(p).scores, [3, 3, 3]);
  assert.deepEqual(copeland(p).scores, [1, 1, 1]);
  assert.deepEqual(condorcet(p), { winners: [0, 1, 2], cycle: true });
});

// 21 voters, five options, found by a computer search for the book: each of five rules
// picks a different winner, and the Borda winner has no first place.
const FIVE = "8:AEDBC 5:BDCEA 4:CDEBA 3:EDCBA 1:ACBED";

test("one profile, five rules, five winners", () => {
  const p = parseProfile(FIVE);
  assert.equal(voters(p), 21);
  assert.deepEqual(plurality(p).scores, [9, 5, 4, 0, 3]);
  assert.equal(names(plurality(p).winners), "A");
  const r = runoff(p);
  assert.equal(names(r.finalists), "AB");
  assert.deepEqual(r.second, [9, 12, 0, 0, 0]);
  assert.equal(names(r.winners), "B");
  const i = irv(p);
  assert.deepEqual(i.rounds.map((x) => x.dropped), [3, 4, 1, null]); // D, then E, then B
  assert.deepEqual(i.rounds.map((x) => x.scores), [[9, 5, 4, 0, 3], [9, 5, 4, 0, 3], [9, 5, 7, 0, 0], [9, 0, 12, 0, 0]]);
  assert.equal(names(i.winners), "C");
  assert.deepEqual(borda(p).scores, [36, 37, 35, 52, 50]);
  assert.equal(names(borda(p).winners), "D");
  assert.equal(condorcetWinner(p), 4);
  assert.equal(pairwise(p)[4][2], 11); // E over C by 11 to 10
  assert.equal(pairwise(p)[2][4], 10);
  assert.equal(names(condorcet(p).winners), "E");
  assert.equal(names(copeland(p).winners), "E");
  assert.deepEqual(["plurality", "runoff", "irv", "borda", "condorcet"].map((rule) => names(winners(rule as "borda", p))), ["A", "B", "C", "D", "E"]);
});

test("with two options every rule is majority rule", () => {
  const p = parseProfile("5:AB 4:BA");
  for (const rule of ["plurality", "runoff", "irv", "borda", "copeland", "condorcet"] as const) assert.equal(names(winners(rule, p)), "A", rule);
});

test("the top cycle is the Condorcet winner when there is one, and the cycle otherwise", () => {
  assert.deepEqual(topCycle(parseProfile(FIVE)), [4]);
  // D loses to all of A, B, C, which cycle among themselves.
  const p = parseProfile("ABCD BCAD CABD");
  assert.equal(beats(p)[0][3] && beats(p)[1][3] && beats(p)[2][3], true);
  assert.deepEqual(topCycle(p), [0, 1, 2]);
});

test("Kemeny: the ranking that contradicts the fewest pairwise preferences", () => {
  // A over B by 5 to 2, B over C by 5 to 2, C over A by 4 to 3: a cycle, broken at its weakest link.
  const p = parseProfile("3:ABC 2:BCA 2:CAB");
  const k = kemeny(p);
  assert.deepEqual(k.rankings.map(names), ["ABC"]);
  assert.equal(k.disagreements, 8);
  assert.deepEqual(kemeny(parseProfile("5:AB 4:BA")).rankings.map(names), ["AB"]);
});

test("a voter gains by lying under Borda and under plurality", () => {
  // Borda: A and B tie at 6, the tie goes to A. A voter who truly ranks B, A, C buries A.
  const b = manipulations("borda", parseProfile("2:ABC 2:BAC"));
  assert.ok(b.some((x) => names(x.truth) === "BAC" && names(x.lie) === "BCA" && name(x.before) === "A" && name(x.after) === "B"));
  // Plurality: the lone C voter cannot elect C and switches to B, whom it prefers to A.
  const pl = manipulations("plurality", parseProfile("3:ABC 3:BCA CBA"));
  assert.ok(pl.some((x) => names(x.truth) === "CBA" && name(x.before) === "A" && name(x.after) === "B"));
  // With two options there is nothing to gain under majority rule.
  assert.deepEqual(manipulations("plurality", parseProfile("3:AB 2:BA")), []);
});

test("how often three options have no Condorcet winner, under uniformly random rankings", () => {
  // Three voters: 12 of the 216 profiles cycle.
  assert.ok(Math.abs(noCondorcetWinnerExact(3, 3) - 12 / 216) < 1e-12);
  // The classical values for 5, 7, and 9 voters.
  assert.ok(Math.abs(noCondorcetWinnerExact(5, 3) - 0.0694) < 5e-5);
  assert.ok(Math.abs(noCondorcetWinnerExact(7, 3) - 0.075) < 5e-5);
  assert.ok(Math.abs(noCondorcetWinnerExact(9, 3) - 0.078) < 5e-5);
});
