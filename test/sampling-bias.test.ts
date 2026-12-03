// The sampling advantage of shared information and the constructed hidden
// profile (src/sim/sampling-bias.ts): the formula against enumeration, the
// worked example of Reimer, Reimer and Czienskowski (2010), every tally the
// chapter prints, and the answers to its exercises.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  advantage, counts, expectedTally, groupTally, halfwayR, memberTally, mentionedWinner, mentionProb, OPTIONS, PROFILE, table, TABLE_K, TABLE_R, tieWith,
  tally, winner, type Item, type Option,
} from "../src/sim/sampling-bias.ts";

const close = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} vs ${b}`);

test("1 - (1 - r)^k is the chance that at least one of k holders mentions the item", () => {
  for (const k of [0, 1, 2, 3, 5, 8]) for (const r of [0, 0.1, 0.3, 0.55, 1]) {
    // Enumerate who of the k holders mentions it.
    let p = 0;
    for (let mask = 0; mask < 1 << k; mask++) {
      let pr = 1;
      for (let i = 0; i < k; i++) pr *= mask & (1 << i) ? r : 1 - r;
      if (mask !== 0) p += pr;
    }
    close(mentionProb(k, r), p);
  }
  assert.throws(() => mentionProb(2, 1.2));
  assert.throws(() => mentionProb(1.5, 0.2));
});

test("Reimer et al.'s example: three members, r = .30 gives .30 against .66", () => {
  const a = advantage(3, 0.3);
  close(a.unshared, 0.3);
  assert.equal(a.shared.toFixed(2), "0.66");
  assert.equal(a.diff.toFixed(2), "0.36");
});

test("the table printed in the chapter", () => {
  const t = table();
  assert.deepEqual(TABLE_R, [0.1, 0.2, 0.3, 0.5, 0.7]);
  assert.deepEqual(TABLE_K, [1, 2, 3]);
  const printed = [
    ["0.100", "0.190", "0.271"],
    ["0.200", "0.360", "0.488"],
    ["0.300", "0.510", "0.657"],
    ["0.500", "0.750", "0.875"],
    ["0.700", "0.910", "0.973"],
  ];
  assert.deepEqual(t.map((row) => row.map((v) => v.toFixed(3))), printed);
});

test("the constructed profile: its items and who holds them", () => {
  assert.deepEqual(counts(), { total: 19, shared: 7, unshared: 12, perMember: [11, 11, 11] });
  const byKind = (o: Option, sign: 1 | -1, shared: boolean) =>
    PROFILE.filter((it) => it.option === o && it.sign === sign && (it.holders.length === 3) === shared).length;
  assert.deepEqual([byKind("A", 1, true), byKind("A", -1, false)], [3, 3]);
  assert.deepEqual([byKind("B", -1, true), byKind("B", 1, false)], [1, 6]);
  assert.deepEqual([byKind("C", 1, true), byKind("C", -1, true), byKind("C", 1, false)], [1, 2, 3]);
  // Every unshared item has one holder, and each member holds four of them.
  for (const m of [0, 1, 2]) assert.equal(PROFILE.filter((it) => it.holders.length === 1 && it.holders[0] === m).length, 4);
  assert.equal(new Set(PROFILE.map((it) => it.id)).size, PROFILE.length);
});

test("each member's items favour A; all the items favour B; every winner is strict", () => {
  for (const m of [0, 1, 2]) {
    assert.deepEqual(memberTally(m), { A: 2, B: 1, C: 0 });
    assert.equal(winner(memberTally(m)), "A");
  }
  assert.deepEqual(tally(PROFILE), { A: 0, B: 5, C: 2 });
  assert.equal(winner(tally(PROFILE)), "B");
  // The group's view as members voice their unshared items one after another,
  // in every order: a strict winner at every step.
  const rows: [number[], Record<Option, number>, Option][] = [
    [[], { A: 3, B: -1, C: -1 }, "A"],
    [[0], { A: 2, B: 1, C: 0 }, "A"],
    [[0, 1], { A: 1, B: 3, C: 1 }, "B"],
    [[0, 1, 2], { A: 0, B: 5, C: 2 }, "B"],
  ];
  for (const [voiced, t, w] of rows) {
    assert.deepEqual(groupTally(voiced), t);
    assert.equal(winner(groupTally(voiced)), w);
  }
  for (const voiced of [[1], [2], [0, 2], [1, 2]]) assert.ok(winner(groupTally(voiced)) !== null);
  // A vote of the members' own judgments: three for A.
  assert.deepEqual([0, 1, 2].map((m) => winner(memberTally(m))), ["A", "A", "A"]);
});

// Enumerate every pattern of mentioned items for the whole profile.
function bruteWinner(r: number, items: Item[]) {
  const q = items.map((it) => mentionProb(it.holders.length, r));
  const out: Record<Option | "tie", number> = { A: 0, B: 0, C: 0, tie: 0 };
  for (let mask = 0; mask < 1 << items.length; mask++) {
    let pr = 1;
    const t: Record<Option, number> = { A: 0, B: 0, C: 0 };
    for (let i = 0; i < items.length; i++) {
      if (mask & (1 << i)) { pr *= q[i]; t[items[i].option] += items[i].sign; } else pr *= 1 - q[i];
    }
    out[winner(t) ?? "tie"] += pr;
  }
  return out;
}

test("which option the mentioned items favour, against enumeration of all 2^19 patterns", () => {
  for (const r of [0.3, 0.9]) {
    const fast = mentionedWinner(r), slow = bruteWinner(r, PROFILE);
    for (const k of [...OPTIONS, "tie"] as const) close(fast[k], slow[k], 1e-9);
  }
});

test("the numbers the chapter quotes for the profile", () => {
  const at3 = mentionedWinner(0.3), at9 = mentionedWinner(0.9);
  assert.equal(at3.A.toFixed(2), "0.30");
  assert.equal(at3.B.toFixed(2), "0.31");
  assert.equal(at3.C.toFixed(2), "0.09");
  assert.equal(at3.tie.toFixed(2), "0.30");
  assert.equal(at9.B.toFixed(2), "0.99");
  const half = halfwayR();
  assert.equal(half.toFixed(2), "0.48");
  assert.ok(mentionedWinner(half - 0.01).B < 0.5 && mentionedWinner(half + 0.01).B > 0.5);
  // With every item mentioned, the group sees the pooled tally.
  close(mentionedWinner(1).B, 1);
  // Why A and B are close at r = 0.3: A's three shared points count 0.657 each, B's six unshared 0.3 each.
  const e = expectedTally(0.3);
  assert.deepEqual([e.A, e.B, e.C].map((x) => x.toFixed(2)), ["1.07", "1.14", "0.24"]);
  assert.equal((e.B - e.A).toFixed(2), "0.07");
  close(e.C, mentionProb(3, 0.3) - 2 * mentionProb(3, 0.3) + 3 * 0.3);
  close(e.A, 3 * mentionProb(3, 0.3) - 3 * 0.3);
  close(e.B, 6 * 0.3 - mentionProb(3, 0.3));
  // At r = 1 the expected tally is the pooled one.
  assert.deepEqual(expectedTally(1), { A: 0, B: 5, C: 2 });
  // The case box: of the ties at r = 0.3, those that include A; and the chance of B if every such tie goes to A.
  const tA = tieWith("A", 0.3);
  assert.equal(tA.toFixed(2), "0.25");
  assert.equal((at3.B + at3.tie - tA).toFixed(2), "0.36");
});

test("ties that include an option, against enumeration", () => {
  const q = PROFILE.map((it) => mentionProb(it.holders.length, 0.3));
  const withA = { A: 0, B: 0, C: 0 } as Record<Option, number>;
  for (let mask = 0; mask < 1 << PROFILE.length; mask++) {
    let pr = 1;
    const t: Record<Option, number> = { A: 0, B: 0, C: 0 };
    PROFILE.forEach((it, i) => { if (mask & (1 << i)) { pr *= q[i]; t[it.option] += it.sign; } else pr *= 1 - q[i]; });
    const best = Math.max(t.A, t.B, t.C);
    const top = OPTIONS.filter((o) => t[o] === best);
    if (top.length > 1) for (const o of top) withA[o] += pr;
  }
  for (const o of OPTIONS) close(tieWith(o, 0.3), withA[o], 1e-9);
});

test("exercise answers", () => {
  // n = 5, r = 0.3: one holder .30, two holders .51, all five .832.
  close(mentionProb(1, 0.3), 0.3);
  close(mentionProb(2, 0.3), 0.51);
  assert.equal(mentionProb(5, 0.3).toFixed(3), "0.832");
  // All five minus one holder is 0.532, larger than the three-member group's 0.357.
  assert.equal(advantage(5, 0.3).diff.toFixed(3), "0.532");
  assert.equal(advantage(3, 0.3).diff.toFixed(3), "0.357");
  // The ratio shared / unshared tends to n as r -> 0 and to 1 as r -> 1.
  for (const n of [3, 5]) {
    assert.ok(Math.abs(advantage(n, 1e-6).ratio - n) < 1e-4);
    close(advantage(n, 1).ratio, 1);
  }
  // The difference is largest at r = 1 - n^(-1/(n-1)); for n = 3 that is 1 - 1/sqrt(3).
  const n = 3, rStar = 1 - n ** (-1 / (n - 1));
  close(rStar, 1 - 1 / Math.sqrt(3));
  for (const r of [rStar - 0.01, rStar + 0.01]) assert.ok(advantage(n, r).diff < advantage(n, rStar).diff);
  assert.equal(rStar.toFixed(3), "0.423");
  assert.equal(advantage(n, rStar).diff.toFixed(3), "0.385");
  // Member 3 absent: the two present see shared items and their own; B still wins.
  assert.deepEqual(groupTally([0, 1]), { A: 1, B: 3, C: 1 });
});
