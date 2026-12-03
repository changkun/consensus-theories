// May's theorem for two options, checked by brute force: among all rules for three
// voters, majority rule is the only one meeting anonymity, neutrality and positive
// responsiveness; each named rule of the text fails exactly the condition the text
// says; and the exercises' answers.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  alwaysTie, census, conditions, defaultUnless, dictator, inverseMajority, majority, profiles, supermajority, tabulate,
  type Decision, type Vote,
} from "../src/sim/mj-may.ts";

const only = (n: number, f: (v: Vote[]) => Decision) => {
  const c = conditions(n, tabulate(n, f));
  return { A: c.anonymous, N: c.neutral, P: c.positive, M: c.monotone };
};

test("three voters: 6,561 rules, and majority rule is the only one with all three conditions", () => {
  const c = census(3);
  assert.equal(c.total, 3 ** 8);
  assert.equal(c.total, 6561);
  assert.equal(c.counts.ANP, 1);
  assert.deepEqual(c.rules.ANP, [tabulate(3, majority)]);
  // Dropping any one condition lets others in.
  assert.equal(c.counts["AN-"], 8);
  assert.equal(c.counts["A-P"], 8);
  assert.equal(c.counts["-NP"], 6);
  // The rest meet at most one condition.
  assert.deepEqual([c.counts["A--"], c.counts["-N-"], c.counts["--P"], c.counts["---"]], [64, 66, 54, 6354]);
  assert.equal(c.counts["A--"] + c.counts["-N-"] + c.counts["--P"] + c.counts["---"], 6538);
});

test("without universal domain: a rule on two profiles only meets the other three conditions and contradicts majority rule", () => {
  // Three voters; the rule is defined only on (+1,-1,-1), where it picks A, and (-1,+1,+1), where it picks B.
  const dom: Array<[Vote[], Decision]> = [[[1, -1, -1], 1], [[-1, 1, 1], -1]];
  const F = (v: Vote[]) => dom.find(([u]) => u.every((x, i) => x === v[i]))?.[1];
  const key = (v: Vote[]) => v.join(",");
  for (const [v, d] of dom) {
    // Neutrality: reversing every vote reverses the decision.
    assert.equal(F(v.map((x) => -x as Vote)), -d);
    // Anonymity: no other profile in the domain is a reordering of this one.
    for (const [u] of dom) if (key(u) !== key(v)) assert.notEqual([...u].sort().join(), [...v].sort().join());
    // Positive responsiveness: no profile in the domain is reached from this one by switches toward one side only.
    for (const [u] of dom) {
      if (key(u) === key(v)) continue;
      const towardA = u.every((x, i) => x === v[i] || (v[i] === -1 && x === 1));
      const towardB = u.every((x, i) => x === v[i] || (v[i] === 1 && x === -1));
      assert.ok(!towardA && !towardB);
    }
  }
  // Majority rule picks B on the first profile.
  assert.equal(majority([1, -1, -1]), -1);
  assert.equal(F([1, -1, -1]), 1);
});

test("majority rule meets every condition, for odd and even numbers of voters", () => {
  for (const n of [1, 2, 3, 4, 5, 6, 7]) assert.deepEqual(only(n, majority), { A: true, N: true, P: true, M: true });
});

test("each rule of the text fails the condition it is named for", () => {
  for (const n of [3, 5, 7]) {
    assert.deepEqual(only(n, dictator(0)), { A: false, N: true, P: true, M: true }, `dictator, n = ${n}`);
    assert.deepEqual(only(n, inverseMajority), { A: true, N: true, P: false, M: false }, `inverse, n = ${n}`);
    // Always a tie: monotone (nothing ever moves the wrong way) yet not positively responsive.
    assert.deepEqual(only(n, alwaysTie), { A: true, N: true, P: false, M: true }, `tie, n = ${n}`);
  }
  // Weighted voting: voter 0 has two votes among three voters.
  const weighted = (v: Vote[]): Decision => { const s = 2 * v[0] + v[1] + v[2]; return s > 0 ? 1 : s < 0 ? -1 : 0; };
  assert.deepEqual(only(3, weighted), { A: false, N: true, P: true, M: true });
});

test("Moot's rule for breaking changes: four of five, otherwise the status quo, fails only neutrality", () => {
  assert.deepEqual(only(5, defaultUnless(4)), { A: true, N: false, P: true, M: true });
  // The profile that shows it: three for the change, two against keeps the status quo,
  // while three against, two for also keeps it. Reversing the votes does not reverse the decision.
  const f = defaultUnless(4);
  assert.equal(f([1, 1, 1, -1, -1]), -1);
  assert.equal(f([-1, -1, -1, 1, 1]), -1);
});

test("exercise: four voters, a tie broken by the senior voter, fails only anonymity", () => {
  const senior = (v: Vote[]): Decision => { const s = v.reduce((a, b) => a + b, 0); return s > 0 ? 1 : s < 0 ? -1 : v[0]; };
  assert.deepEqual(only(4, senior), { A: false, N: true, P: true, M: true });
  // Two for A, two for B: the side of voter 0 wins, so moving the same votes between people changes the outcome.
  assert.equal(senior([1, 1, -1, -1]), 1);
  assert.equal(senior([-1, -1, 1, 1]), -1);
  // It never reports a tie.
  assert.ok(tabulate(4, senior).every((d) => d !== 0));
});

test("exercise: the symmetric four-of-five rule fails only positive responsiveness", () => {
  assert.deepEqual(only(5, supermajority(4)), { A: true, N: true, P: false, M: true });
  // Two for, three against is undecided; one voter switching to "for" leaves it undecided.
  const f = supermajority(4);
  assert.equal(f([1, 1, -1, -1, -1]), 0);
  assert.equal(f([1, 1, 1, -1, -1]), 0);
});

test("the proof's first step: with anonymity, only the number of votes for the first option matters", () => {
  const n = 5, t = tabulate(n, majority);
  const byCount = new Map<number, Set<Decision>>();
  profiles(n).forEach((v, i) => {
    const k = v.filter((x) => x === 1).length;
    if (!byCount.has(k)) byCount.set(k, new Set());
    byCount.get(k)!.add(t[i]);
  });
  for (const s of byCount.values()) assert.equal(s.size, 1);
  assert.equal(byCount.size, n + 1);
});
