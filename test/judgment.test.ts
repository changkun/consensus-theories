// Judgment aggregation (src/sim/judgment.ts), checked against the chapter: the court
// table and the two procedures, the profile with three premises, List and Pettit's
// impossibility checked over every anonymous systematic rule, one escape rule for each
// condition the proof uses, the table of ways out with a witness for each condition a rule
// fails, Dietrich and List's agenda conditions and conditional entailment, the worked step
// of their proof on the Condorcet profile, one rule for each condition their proof uses,
// their theorem checked over every independent unanimous rule on the preference agenda for
// two individuals, the distance-based rule, Pettit's party, and the exercises' answers.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  APPEAL, COURT, COURT_R, PARITY, PREFERENCE3, PREMISES_ONLY, WORKERS,
  aligned, allProfiles, alwaysConsistent, alwaysRational, and, anonymous, asRule, atom, complete, conclusionBased, consistent,
  countRule, counts, deductivelyClosed, dictatorial, dictatorship, distanceBased, distanceTable, entailedBy, entailsGiven,
  fromCounts, independent, inverseDictatorship, judgmentSets, listPettitProfile, majority, minimalInconsistent,
  minimallyConnected, not, or, outcomeComplete, outcomeConsistent, outcomeOf, parity, pathConnected, premiseBased, quota,
  rational, systematic, unanimity, unanimityPrinciple, unanimousOrNegation, weaklyConsistent,
  type Agenda, type Member, type Profile, type Rule,
} from "../src/sim/judgment.ts";

const T = true, F = false;
// The court of the chapter's table: judge 1 finds a valid contract and a breach, judge 2
// a contract but no breach, judge 3 a breach but no contract.
const COURT_PROFILE: Profile = [[T, T, T], [T, F, F], [F, T, F]];
const bits = (j: (boolean | null)[]) => j.map((v) => (v === null ? "-" : v ? "1" : "0")).join("");

test("the court: each judge is consistent, the majority set is not", () => {
  for (const j of COURT_PROFILE) assert.ok(consistent(COURT, j));
  assert.deepEqual(counts(COURT_PROFILE), [2, 2, 1]);
  assert.equal(bits(majority(COURT_PROFILE)), "110");
  assert.ok(!consistent(COURT, majority(COURT_PROFILE)));
  // Premise-based: P and Q carry, so P∧Q follows: liable.
  assert.equal(bits(premiseBased(COURT, COURT_PROFILE, [0, 1])), "111");
  // Conclusion-based: two of three reject P∧Q: not liable, and the premises are left open.
  assert.equal(bits(conclusionBased(COURT_PROFILE, [2])), "--0");
  // The majority set is complete and inconsistent; the conclusion-based one consistent and incomplete.
  assert.ok(complete(majority(COURT_PROFILE)) && !consistent(COURT, majority(COURT_PROFILE)));
  assert.ok(!complete(conclusionBased(COURT_PROFILE, [2])) && consistent(COURT, conclusionBased(COURT_PROFILE, [2])));
});

test("the same court with a third atom for the conclusion and the doctrine as a constraint", () => {
  assert.equal(judgmentSets(COURT_R).length, 4);
  assert.equal(bits(majority(COURT_PROFILE)), "110");
  assert.ok(!consistent(COURT_R, majority(COURT_PROFILE)));
  assert.equal(bits(premiseBased(COURT_R, COURT_PROFILE, [0, 1])), "111");
});

test("the court agenda has four judgment sets, and with three judges the procedures part ways exactly when the majority set is inconsistent", () => {
  assert.deepEqual(judgmentSets(COURT).map(bits), ["111", "100", "010", "000"]);
  const prs = allProfiles(COURT, 3);
  assert.equal(prs.length, 64);
  let diverge = 0, inconsistent = 0;
  for (const pr of prs) {
    const d = premiseBased(COURT, pr, [0, 1])[2] !== conclusionBased(pr, [2])[2];
    const i = !consistent(COURT, majority(pr));
    assert.equal(d, i);
    if (d) {
      diverge++;
      // Each is the court's three judgment sets, one per judge.
      assert.deepEqual(pr.map(bits).sort(), COURT_PROFILE.map(bits).sort());
    }
    if (i) inconsistent++;
  }
  // The six orderings of the court's three judges, and nothing else.
  assert.equal(diverge, 6);
  assert.equal(inconsistent, 6);
});

test("List and Pettit's workers: a majority for each premise, nobody for the conclusion", () => {
  const pr: Profile = [[T, F, T, F], [F, T, T, F], [T, T, F, F]];
  for (const j of pr) assert.ok(consistent(WORKERS, j));
  assert.equal(bits(majority(pr)), "1110");
  assert.ok(!consistent(WORKERS, majority(pr)));
  assert.equal(bits(premiseBased(WORKERS, pr, [0, 1, 2])), "1111");
  assert.equal(bits(conclusionBased(pr, [3])), "---0");
  // Distance-based: the three workers' own sets tie at 4; accepting everything costs 6.
  assert.deepEqual(distanceBased(WORKERS, pr).map(bits), ["1100", "1010", "0110"]);
  const tot = Object.fromEntries(distanceTable(WORKERS, pr).map((c) => [bits(c.set), c.total]));
  assert.equal(tot["1111"], 6);
  assert.equal(tot["1110"], 3);
});

test("with three individuals, majority can be inconsistent exactly when a minimal inconsistent set has three or more members", () => {
  const maj = asRule(majority);
  for (const ag of [COURT, APPEAL, WORKERS, PREFERENCE3, PREMISES_ONLY, PARITY]) {
    const big = minimalInconsistent(ag).some((y) => y.length >= 3);
    assert.equal(!alwaysConsistent(ag, maj, 3), big);
  }
});

test("for complete sets, consistency by truth table equals List and Pettit's weak consistency plus deductive closure", () => {
  for (const ag of [COURT, APPEAL, WORKERS, PREFERENCE3]) {
    const k = ag.items.length;
    for (let s = 0; s < 1 << k; s++) {
      const j = Array.from({ length: k }, (_, i) => ((s >> i) & 1) === 1);
      const o = outcomeOf(j);
      assert.equal(consistent(ag, j), weaklyConsistent(o) && deductivelyClosed(ag, o) && rational(ag, o));
      assert.equal(consistent(ag, j), deductivelyClosed(ag, o));
    }
  }
});

test("List and Pettit's profile: P, Q and ¬(P∧Q) have equal support for odd n; P∧Q and ¬(P∧Q) for even n", () => {
  for (let n = 2; n <= 9; n++) {
    const pr = listPettitProfile(n);
    for (const j of pr) assert.ok(consistent(COURT, j));
    const [p, q, pq] = counts(pr), npq = n - pq;
    if (n % 2) {
      assert.equal(p, (n + 1) / 2);
      assert.equal(q, p);
      assert.equal(npq, p);
    } else {
      assert.equal(pq, n / 2);
      assert.equal(npq, pq);
    }
  }
  assert.deepEqual(listPettitProfile(3), COURT_PROFILE);
});

test("the impossibility: every anonymous systematic rule fails collective rationality on List and Pettit's profile", () => {
  for (let n = 2; n <= 7; n++) {
    const pr = listPettitProfile(n);
    for (let s = 0; s < 1 << (n + 1); s++) {
      const g = Array.from({ length: n + 1 }, (_, c) => ((s >> c) & 1) === 1);
      const o = countRule(g)(pr);
      assert.ok(!rational(COURT, o), `n=${n}, g=${s}`);
      // Odd n: one verdict for P, Q and ¬(P∧Q); even n: one verdict for P∧Q and ¬(P∧Q).
      if (n % 2) assert.ok(o[0].pos === o[1].pos && o[1].pos === o[2].neg);
      else assert.equal(o[2].pos, o[2].neg);
    }
  }
});

test("each condition the proof uses has a rule that keeps the others and drops it", () => {
  for (const n of [3, 5]) {
    // Majority keeps anonymity, systematicity and completeness (odd n), loses consistency.
    const maj = asRule(majority);
    assert.ok(anonymous(COURT, maj, n) && systematic(COURT, maj, n));
    assert.ok(allProfiles(COURT, n).every((pr) => outcomeComplete(maj(pr))));
    assert.ok(!alwaysConsistent(COURT, maj, n));
    // A dictatorship is rational and systematic, not anonymous.
    const dic = asRule(dictatorship(0));
    assert.ok(alwaysRational(COURT, dic, n) && systematic(COURT, dic, n) && !anonymous(COURT, dic, n));
    // Premise-based: anonymous and rational, neither systematic nor independent.
    const prem = asRule((pr) => premiseBased(COURT, pr, [0, 1]));
    assert.ok(alwaysRational(COURT, prem, n) && anonymous(COURT, prem, n));
    assert.ok(!systematic(COURT, prem, n) && !independent(COURT, prem, n));
    // Unanimity rule: anonymous, systematic, consistent, not complete.
    const una = asRule(unanimity);
    assert.ok(anonymous(COURT, una, n) && systematic(COURT, una, n) && alwaysConsistent(COURT, una, n) && !alwaysRational(COURT, una, n));
    // Conclusion-based: consistent and independent, never complete, and not systematic.
    const con = asRule((pr) => conclusionBased(pr, [2]));
    assert.ok(alwaysConsistent(COURT, con, n) && anonymous(COURT, con, n) && independent(COURT, con, n));
    assert.ok(allProfiles(COURT, n).every((pr) => !complete(conclusionBased(pr, [2]))));
    assert.ok(!systematic(COURT, con, n));
    // Accept an un-negated item only unanimously: anonymous, independent, rational, not systematic.
    const uon = asRule(unanimousOrNegation);
    assert.ok(alwaysRational(COURT, uon, n) && anonymous(COURT, uon, n) && independent(COURT, uon, n) && !systematic(COURT, uon, n));
    // Without P∧Q in the agenda, majority is rational on every profile.
    assert.ok(alwaysRational(PREMISES_ONLY, maj, n));
    // On unidimensionally aligned profiles, majority is rational.
    const al = allProfiles(COURT, n).filter(aligned);
    assert.ok(al.length > 0 && al.length < allProfiles(COURT, n).length);
    assert.ok(al.every((pr) => rational(COURT, maj(pr))));
  }
  // The court's profile is not aligned.
  assert.ok(!aligned(COURT_PROFILE));
});

// The table of ways out: for each rule, on the court agenda with an odd number of judges,
// the conditions of the theorem it keeps (checked on every profile of 3 and 5 judges) and
// the one profile, or pair of profiles, behind each condition it fails.
test("the ways out on the court agenda: what each rule keeps, with a witness for each failure", () => {
  const same = (pr: Profile, i: number, qr: Profile) => pr.every((j, t) => j[i] === qr[t][i]);
  const maj = asRule(majority), dic = asRule(dictatorship(0)), una = asRule(unanimity);
  const sup = asRule((pr) => quota(pr, 2 / 3));
  const prem = asRule((pr) => premiseBased(COURT, pr, [0, 1]));
  const con = asRule((pr) => conclusionBased(pr, [2]));
  // The distance-based rule, ties broken by the fixed order of the judgment sets.
  const dist = asRule((pr) => distanceBased(COURT, pr)[0]);
  const keeps = (r: Rule, n: number) => ({
    anon: anonymous(COURT, r, n), ind: independent(COURT, r, n), sys: systematic(COURT, r, n),
    comp: allProfiles(COURT, n).every((pr) => outcomeComplete(r(pr))), cons: alwaysConsistent(COURT, r, n),
  });
  const row = (anon: boolean, ind: boolean, sys: boolean, comp: boolean, cons: boolean) => ({ anon, ind, sys, comp, cons });
  for (const n of [3, 5]) {
    assert.deepEqual(keeps(maj, n), row(T, T, T, T, F));
    assert.deepEqual(keeps(dic, n), row(F, T, T, T, T));
    assert.deepEqual(keeps(una, n), row(T, T, T, F, T));
    assert.deepEqual(keeps(sup, n), row(T, T, T, F, T));
    assert.deepEqual(keeps(prem, n), row(T, F, F, T, T));
    assert.deepEqual(keeps(con, n), row(T, T, F, F, T));
    // With 3 and 5 judges every inconsistent majority set is a tie for the distance-based
    // rule, so its failure of independence is witnessed with seven judges below.
    const d = keeps(dist, n);
    assert.deepEqual([d.anon, d.comp, d.cons], [T, T, T]);
    const inconsistent = allProfiles(COURT, n).filter((pr) => !outcomeConsistent(COURT, maj(pr)));
    assert.ok(inconsistent.length > 0);
    assert.ok(inconsistent.every((pr) => distanceBased(COURT, pr).length > 1));
  }
  // Majority, consistency: the court's own table.
  assert.ok(!outcomeConsistent(COURT, maj(COURT_PROFILE)));
  // Dictatorship of judge 1, anonymity: swapping judges 1 and 2 changes the outcome.
  const swapped: Profile = [COURT_PROFILE[1], COURT_PROFILE[0], COURT_PROFILE[2]];
  assert.equal(bits(dictatorship(0)(COURT_PROFILE)), "111");
  assert.equal(bits(dictatorship(0)(swapped)), "100");
  // Unanimity rule, completeness: P has two of three, so neither P nor ¬P is accepted.
  assert.equal(bits(unanimity(COURT_PROFILE)), "---");
  // With three judges, more than two thirds is everyone: the quota rule is the unanimity rule.
  assert.ok(allProfiles(COURT, 3).every((pr) => bits(quota(pr, 2 / 3)) === bits(unanimity(pr))));
  // More than two thirds, completeness: Moot's five maintainers leave Q and P∧Q open.
  const moot = fromCounts([[2, [T, T, T]], [2, [T, F, F]], [1, [F, T, F]]]);
  assert.equal(bits(quota(moot, 2 / 3)), "1--");
  // Premise-based, independence: in both profiles only judge 1 accepts P∧Q; the verdicts differ.
  const lone: Profile = [[T, T, T], [F, F, F], [F, F, F]];
  assert.ok(same(COURT_PROFILE, 2, lone));
  assert.equal(premiseBased(COURT, COURT_PROFILE, [0, 1])[2], true);
  assert.equal(premiseBased(COURT, lone, [0, 1])[2], false);
  // Conclusion-based, systematicity: when everyone accepts everything, P∧Q is accepted and P,
  // with the same pattern, is left open.
  const all3: Profile = [[T, T, T], [T, T, T], [T, T, T]];
  assert.equal(bits(conclusionBased(all3, [2])), "--1");
  // Distance-based, independence: seven judges, three accepting all, two only P, two only
  // Q; the conclusion has the smallest margin (3:4) and is reversed, so P∧Q is accepted.
  // Switch the two who accept only P to accepting nothing: the same three accept P∧Q, the
  // majority set is consistent, and P∧Q is rejected.
  const seven = fromCounts([[3, [T, T, T]], [2, [T, F, F]], [2, [F, T, F]]]);
  const seven2 = fromCounts([[3, [T, T, T]], [2, [F, F, F]], [2, [F, T, F]]]);
  assert.ok(same(seven, 2, seven2));
  assert.deepEqual(counts(seven), [5, 5, 3]);
  assert.deepEqual(distanceBased(COURT, seven).map(bits), ["111"]);
  assert.deepEqual(distanceBased(COURT, seven2).map(bits), ["010"]);
  assert.ok(!independent(COURT, dist, 7) && !systematic(COURT, dist, 7));
});

test("a quota between one half and two thirds can be inconsistent: twenty people, more than 60%", () => {
  // Seven accept all three, six only P, six only Q, one nothing: 13 accept each of P, Q, ¬(P∧Q).
  const pr = fromCounts([[7, [T, T, T]], [6, [T, F, F]], [6, [F, T, F]], [1, [F, F, F]]]);
  assert.deepEqual(counts(pr), [13, 13, 7]);
  assert.equal(bits(quota(pr, 0.6)), "110");
  assert.ok(!consistent(COURT, quota(pr, 0.6)));
  // More than two thirds of twenty is 14: the same profile gives no inconsistency.
  assert.ok(consistent(COURT, quota(pr, 2 / 3)));
});

test("conditional entailment: x before y with y before z gives x before z; on the court agenda ¬P never reaches P", () => {
  // Preference agenda: atom 0 is x≻y, atom 1 y≻z, atom 2 x≻z.
  const xy: Member = [0, T], yz: Member = [1, T], xz: Member = [2, T];
  assert.ok(entailsGiven(PREFERENCE3, xy, xz, [yz]));
  // Court agenda: from ¬P only ¬(P∧Q); from ¬(P∧Q) only ¬P and ¬Q; from ¬Q only ¬(P∧Q).
  const show = (ms: Member[]) => ms.map(([i, s]) => `${s ? "" : "¬"}${["P", "Q", "PQ"][i]}`).sort().join(" ");
  assert.equal(show(entailedBy(COURT, [0, F])), "¬PQ");
  assert.equal(show(entailedBy(COURT, [2, F])), "¬P ¬Q");
  assert.equal(show(entailedBy(COURT, [1, F])), "¬PQ");
  // And with the help of {Q}, ¬(P∧Q) entails ¬P.
  assert.ok(entailsGiven(COURT, [2, F], [0, F], [[1, T]]));
});

test("step (c) of the proof on the Condorcet profile: voter 1 alone accepts x before z", () => {
  // x≻y≻z, y≻z≻x, z≻x≻y on (x≻y, y≻z, x≻z).
  const pr: Profile = [[T, T, T], [F, T, F], [T, F, F]];
  const who = (i: number, s: boolean) => pr.flatMap((j, t) => (j[i] === s ? [t + 1] : []));
  assert.deepEqual(who(1, T), [1, 2]); // y≻z: exactly {1, 2}
  assert.deepEqual(who(0, T), [1, 3]); // x≻y: exactly {1, 3}
  assert.deepEqual(who(2, T), [1]); // x≻z: exactly {1}
  assert.deepEqual(who(2, F), [2, 3]); // z≻x: exactly {2, 3}
  // Accepting x≻y and y≻z leaves only x≻z consistent.
  assert.ok(consistent(PREFERENCE3, [T, T, T]) && !consistent(PREFERENCE3, [T, T, F]));
});

test("single-peaked rankings on the axis x, y, z: pairwise majority of an odd number is rational and no dictatorship", () => {
  // The four rankings with a single peak on x–y–z: y is never last, that is, never both
  // x≻y (atom 0) and z≻y (atom 1 false).
  const peaked = judgmentSets(PREFERENCE3).filter((j) => !(j[0] === T && j[1] === F));
  assert.equal(peaked.length, 4);
  for (const n of [3, 5]) {
    let prs: Profile[] = [[]];
    for (let i = 0; i < n; i++) prs = prs.flatMap((p) => peaked.map((s) => [...p, s]));
    assert.ok(prs.every((p) => rational(PREFERENCE3, outcomeOf(majority(p)))));
    // For each individual, a profile on which the majority differs from that individual.
    for (let d = 0; d < n; d++) assert.ok(prs.some((p) => bits(majority(p)) !== bits(p[d])));
  }
});

test("the distance-based rule on the preference agenda respects unanimity for 2 to 5 individuals", () => {
  const dist = asRule((pr) => distanceBased(PREFERENCE3, pr)[0]);
  for (const n of [2, 3, 4, 5]) assert.ok(unanimityPrinciple(PREFERENCE3, dist, n) && alwaysRational(PREFERENCE3, dist, n));
});

test("Pettit's party: no tax rise in March, more defence spending in June, more other spending in September", () => {
  // Taxes, defence, other spending; each member keeps to: raise taxes, or not both spendings up.
  const PARTY: Agenda = { atoms: 3, items: [atom(0), atom(1), atom(2)], constraint: or(atom(0), not(and(atom(1), atom(2)))) };
  const pr: Profile = [[F, T, F], [F, F, T], [T, T, T]];
  for (const j of pr) assert.ok(consistent(PARTY, j));
  assert.equal(bits(majority(pr)), "011");
  assert.ok(!consistent(PARTY, majority(pr)));
  // Taking March and June as premises gives no rise in other spending.
  assert.equal(bits(premiseBased(PARTY, pr, [0, 1])), "010");
});

test("Dietrich and List's agenda conditions: the court agenda is minimally connected, not path-connected; the preference agenda is both", () => {
  assert.ok(minimallyConnected(COURT) && !pathConnected(COURT));
  assert.ok(minimallyConnected(APPEAL) && !pathConnected(APPEAL));
  assert.ok(minimallyConnected(PREFERENCE3) && pathConnected(PREFERENCE3));
  assert.ok(!minimallyConnected(PREMISES_ONLY));
});

test("Dietrich and List's theorem: each condition its proof uses has a rule that keeps the others and is no dictatorship", () => {
  const n = 3;
  // Path-connectedness: the court agenda lacks it; accept-only-unanimously keeps the rest.
  const uon = asRule(unanimousOrNegation);
  assert.ok(alwaysRational(COURT, uon, n) && independent(COURT, uon, n) && unanimityPrinciple(COURT, uon, n));
  assert.ok(!dictatorial(COURT, uon, n));
  // Without P∧Q there is no three-member minimal inconsistent set and no path; majority
  // keeps the rest.
  const maj = asRule(majority);
  assert.ok(!minimallyConnected(PREMISES_ONLY) && !pathConnected(PREMISES_ONLY));
  assert.ok(alwaysRational(PREMISES_ONLY, maj, n) && independent(PREMISES_ONLY, maj, n) && unanimityPrinciple(PREMISES_ONLY, maj, n));
  assert.ok(!dictatorial(PREMISES_ONLY, maj, n));
  // Part (ii) alone: P, Q, P↔Q is path-connected and has three-member minimal inconsistent
  // sets (four of them, besides the pairs of an item and its negation), yet it is not
  // minimally connected, and the odd-support rule keeps the rest.
  assert.equal(minimalInconsistent(PARITY).filter((y) => y.length === 3).length, 4);
  assert.ok(minimalInconsistent(PARITY).every((y) => y.length <= 3));
  assert.ok(pathConnected(PARITY) && !minimallyConnected(PARITY));
  const odd = asRule(parity([0, 1, 2]));
  assert.ok(alwaysRational(PARITY, odd, n) && systematic(PARITY, odd, n) && unanimityPrinciple(PARITY, odd, n));
  assert.ok(!dictatorial(PARITY, odd, n));
  // The unanimity principle: on the preference agenda, reversing one individual's ranking
  // is rational and independent, and not unanimous.
  const inv = asRule(inverseDictatorship(0));
  assert.ok(alwaysRational(PREFERENCE3, inv, n) && independent(PREFERENCE3, inv, n) && !unanimityPrinciple(PREFERENCE3, inv, n));
  // Collective rationality: majority on the preference agenda keeps the rest and cycles.
  assert.ok(independent(PREFERENCE3, maj, n) && unanimityPrinciple(PREFERENCE3, maj, n) && !alwaysConsistent(PREFERENCE3, maj, n));
  // Independence: the distance-based rule on the preference agenda, ties broken by the
  // order of the judgment sets, keeps the rest.
  const dist = asRule((pr) => distanceBased(PREFERENCE3, pr)[0]);
  assert.ok(alwaysRational(PREFERENCE3, dist, n) && unanimityPrinciple(PREFERENCE3, dist, n));
  assert.ok(!independent(PREFERENCE3, dist, n) && !dictatorial(PREFERENCE3, dist, n));
});

test("on the preference agenda with two individuals, of the 64 independent unanimous rules that accept one of each pair, only the two dictatorships are rational", () => {
  // Each pair's verdict is a function of who accepts it; unanimity fixes 11 and 00, leaving
  // the answers to 10 and 01 free for each of the three pairs.
  const pr2 = allProfiles(PREFERENCE3, 2);
  let rational2 = 0;
  for (let s = 0; s < 64; s++) {
    const f = (i: number, a: boolean, b: boolean) => (a && b) || (a !== b && ((s >> (2 * i + (a ? 0 : 1))) & 1) === 1);
    const rule = asRule((pr) => [0, 1, 2].map((i) => f(i, pr[0][i], pr[1][i])));
    assert.ok(independent(PREFERENCE3, rule, 2) && unanimityPrinciple(PREFERENCE3, rule, 2));
    if (pr2.every((pr) => rational(PREFERENCE3, rule(pr)))) {
      rational2++;
      assert.ok(dictatorial(PREFERENCE3, rule, 2), `rule ${s}`);
    }
  }
  assert.equal(rational2, 2);
});

test("the preference agenda: six rankings, and the Condorcet cycle as an inconsistent majority set", () => {
  assert.equal(judgmentSets(PREFERENCE3).length, 6);
  // x>y>z, y>z>x, z>x>y on (x before y, y before z, x before z).
  const pr: Profile = [[T, T, T], [F, T, F], [T, F, F]];
  for (const j of pr) assert.ok(consistent(PREFERENCE3, j));
  assert.equal(bits(majority(pr)), "110");
  assert.ok(!consistent(PREFERENCE3, majority(pr)));
});

test("distance-based on the court: a three-way tie at 4, the majority set at 3 excluded", () => {
  const tab = distanceTable(COURT, COURT_PROFILE);
  const row = (s: string) => tab.find((c) => bits(c.set) === s)!;
  assert.deepEqual(tab.map((c) => c.total), [4, 3, 5, 4, 5, 4, 6, 5]);
  assert.deepEqual(row("100").perVoter, [2, 0, 2]);
  assert.deepEqual(row("010").perVoter, [2, 2, 0]);
  assert.ok(!row("110").consistent);
  assert.equal(row("000").total, 5);
  assert.deepEqual(distanceBased(COURT, COURT_PROFILE).map(bits), ["111", "100", "010"]);
  // The SEP entry writes the conclusion as a third atom; the totals are the same.
  assert.deepEqual(distanceTable(COURT_R, COURT_PROFILE).map((c) => c.total), [4, 3, 5, 4, 5, 4, 6, 5]);
});

test("distance-based on the court agenda reverses the majority with the smallest margin", () => {
  // When the majority set is consistent the rule returns it; when it is not (it can only be
  // P, Q, ¬(P∧Q)), each repair costs the margin of the proposition reversed, so the rule
  // reverses the one with the smallest margin, and ties when margins tie.
  for (const n of [3, 5, 7, 9]) {
    for (let a = 0; a <= n; a++)
      for (let b = 0; a + b <= n; b++)
        for (let c = 0; a + b + c <= n; c++) {
          const pr = fromCounts([[a, [T, T, T]], [b, [T, F, F]], [c, [F, T, F]], [n - a - b - c, [F, F, F]]]);
          const maj = majority(pr) as boolean[];
          const got = distanceBased(COURT, pr).map(bits).sort();
          if (consistent(COURT, maj)) {
            assert.deepEqual(got, [bits(maj)]);
            continue;
          }
          assert.equal(bits(maj), "110");
          const margin = counts(pr).map((x) => Math.abs(2 * x - n));
          const least = Math.min(...margin);
          const want = margin.flatMap((m, i) => (m === least ? [bits(maj.map((v, t) => (t === i ? !v : v)))] : [])).sort();
          assert.deepEqual(got, want);
        }
  }
});

test("exercise: Kornhauser and Sager's criminal appeal", () => {
  // Coerced confession, improper jury, reverse (= either). Judge 甲: coerced only; 乙: jury only; 丙: neither.
  const pr: Profile = [[T, F, T], [F, T, T], [F, F, F]];
  for (const j of pr) assert.ok(consistent(APPEAL, j));
  assert.equal(bits(majority(pr)), "001");
  assert.ok(!consistent(APPEAL, majority(pr)));
  assert.equal(bits(premiseBased(APPEAL, pr, [0, 1])), "000"); // issue by issue: affirm
  assert.equal(bits(conclusionBased(pr, [2])), "--1"); // outcome: reverse
});

test("exercise: seven judges", () => {
  const pr = fromCounts([[2, [T, T, T]], [3, [T, F, F]], [2, [F, T, F]]]);
  assert.deepEqual(counts(pr), [5, 4, 2]);
  assert.equal(bits(majority(pr)), "110");
  assert.equal(bits(premiseBased(COURT, pr, [0, 1])), "111");
  assert.equal(bits(conclusionBased(pr, [2])), "--0");
  const tot = Object.fromEntries(distanceTable(COURT, pr).map((c) => [bits(c.set), c.total]));
  assert.deepEqual([tot["110"], tot["111"], tot["100"], tot["010"], tot["000"]], [7, 10, 8, 10, 11]);
  assert.deepEqual(distanceBased(COURT, pr).map(bits), ["100"]);
  // More than two thirds (5 of 7): P accepted, ¬(P∧Q) accepted, Q left open; consistent.
  const sup = quota(pr, 2 / 3);
  assert.equal(bits(sup), "1-0");
  assert.ok(consistent(COURT, sup) && !complete(sup));
});

test("unanimity and the two-thirds quota are consistent on every court profile; one half is not", () => {
  for (const n of [3, 4, 5, 6]) {
    assert.ok(alwaysConsistent(COURT, asRule((pr) => quota(pr, 2 / 3)), n));
    assert.ok(alwaysConsistent(COURT, asRule(unanimity), n));
  }
  for (const n of [3, 5, 6]) assert.ok(!alwaysConsistent(COURT, asRule((pr) => quota(pr, 1 / 2)), n));
});

test("premise-based voting rewards a false answer: judge 2 reports no valid contract and the verdict turns", () => {
  assert.equal(premiseBased(COURT, COURT_PROFILE, [0, 1])[2], true);
  // Judge 2 believes P and not Q, so judges the defendant not liable; reporting not-P makes it so.
  const lie: Profile = [COURT_PROFILE[0], [F, F, F], COURT_PROFILE[2]];
  assert.equal(premiseBased(COURT, lie, [0, 1])[2], false);
  // Under conclusion-based voting the same lie changes nothing.
  assert.equal(conclusionBased(lie, [2])[2], conclusionBased(COURT_PROFILE, [2])[2]);
});

test("Moot's constructed vote: premise-based merges, conclusion-based rejects, distance-based ties", () => {
  const pr = fromCounts([[2, [T, T, T]], [2, [T, F, F]], [1, [F, T, F]]]);
  assert.deepEqual(counts(pr), [4, 3, 2]);
  assert.equal(bits(premiseBased(COURT, pr, [0, 1])), "111");
  assert.equal(bits(conclusionBased(pr, [2])), "--0");
  assert.deepEqual(distanceBased(COURT, pr).map(bits), ["111", "100"]);
  const tot = Object.fromEntries(distanceTable(COURT, pr).map((c) => [bits(c.set), c.total]));
  assert.deepEqual([tot["110"], tot["111"], tot["100"], tot["010"]], [5, 6, 6, 8]);
});
