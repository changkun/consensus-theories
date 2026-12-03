// The Byzantine generals of chapter 5: OM(1) with three and four generals, every
// lie a single traitor can tell, the two runs a lieutenant cannot tell apart,
// SM(1) with three generals, OM(2) against two traitors, and the quorum counts.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  COMMANDER, allPatterns, allRules, breakThree, choice, goodQuorums, majority, minCorrectShared, minShared, om,
  runPattern, sm1, traitorSlots, viewOf, type Lie, type Protocol, type Sent, type V,
} from "../src/sim/bz-generals.ts";
import { rng } from "bookkit/figures/lib/random.ts";

const ORDERS: V[] = ["A", "R"];

// Every single traitor, every pattern of its messages, both orders.
function everyLie(protocol: Protocol, n: number) {
  const out: Array<{ traitor: number | null; order: V; pattern: string; ic1: boolean; ic2: boolean | null }> = [];
  for (const order of ORDERS) {
    const r = runPattern(protocol, n, null, order, "");
    out.push({ traitor: null, order, pattern: "", ic1: r.ic1, ic2: r.ic2 });
    for (let t = 0; t < n; t++) {
      for (const pattern of allPatterns(traitorSlots(n, t, protocol).length)) {
        const r = runPattern(protocol, n, t, order, pattern);
        out.push({ traitor: t, order, pattern, ic1: r.ic1, ic2: r.ic2 });
      }
    }
  }
  return out;
}

const holds = (x: { ic1: boolean; ic2: boolean | null }) => x.ic1 && x.ic2 !== false;

test("majority and choice follow the rules of Lamport, Shostak and Pease", () => {
  assert.equal(majority(["A", "A", "R"]), "A");
  assert.equal(majority(["A", "R"]), "R"); // no majority: RETREAT
  assert.equal(majority(["R", "R", "A"]), "R");
  assert.equal(choice(new Set<V>(["A"])), "A");
  assert.equal(choice(new Set<V>(["A", "R"])), "R");
  assert.equal(choice(new Set<V>()), "R");
});

test("OM(1) with four generals: no single traitor breaks IC1 or IC2", () => {
  const runs = everyLie("om", 4);
  // 2 orders x (1 loyal run + commander 27 patterns + 3 lieutenants x 9 patterns)
  assert.equal(runs.length, 2 * (1 + 27 + 3 * 9));
  assert.ok(runs.every(holds), JSON.stringify(runs.find((r) => !holds(r))));
});

test("OM(1) with three generals: the chapter's run breaks IC2", () => {
  // The loyal commander orders A; lieutenant 2 tells lieutenant 1 that the order was R.
  const r = runPattern("om", 3, 2, "A", "R");
  assert.deepEqual(r.held.map((h) => [h.general, h.values.map((v) => v.value).join(""), h.obeys]), [[1, "AR", "R"]]);
  assert.equal(r.ic2, false);
  const bad = everyLie("om", 3).filter((x) => !holds(x));
  assert.ok(bad.length > 0);
});

test("three generals: the two runs of the argument look the same to lieutenant 1", () => {
  // Run 1: loyal commander says A, traitor L2 reports R. Run 2: the commander is
  // the traitor, sends A to L1 and R to L2; L2 is loyal and reports R.
  const one = runPattern("om", 3, 2, "A", "R");
  const two = runPattern("om", 3, COMMANDER, "A", "AR");
  assert.equal(viewOf(one, 1), viewOf(two, 1));
  // In run 2, L2's view mirrors L1's: it got R from the commander and A from L1.
  assert.equal(viewOf(two, 2), "0:R 0>1:A");
});

test("three generals: every pair of decision rules on the OM(1) pattern fails", () => {
  const rules = allRules();
  assert.equal(rules.length, 16);
  let pairs = 0;
  for (const a of rules) for (const b of rules) {
    assert.notEqual(breakThree(a, b), null);
    pairs++;
  }
  assert.equal(pairs, 256);
});

test("no relay (OM(0)) with four generals: a traitorous commander splits the lieutenants", () => {
  const r = runPattern("norelay", 4, COMMANDER, "A", "AAR");
  assert.equal(r.ic1, false);
  // A traitorous lieutenant can do nothing without relaying.
  assert.equal(traitorSlots(4, 2, "norelay").length, 0);
});

test("SM(1) with three generals: no single traitor breaks IC1 or IC2", () => {
  const runs = everyLie("sm", 3);
  assert.equal(runs.length, 2 * (1 + 9 + 2 * 3));
  assert.ok(runs.every(holds), JSON.stringify(runs.find((r) => !holds(r))));
  // The traitorous lieutenant's forged report is discarded.
  const forged = sm1(3, [2], "A", (p, _t, h) => (p[p.length - 1] === 2 ? "R" : h));
  assert.equal(forged.msgs.filter((m) => m.rejected).length, 1);
  assert.equal(forged.held[0].obeys, "A");
  // A traitorous commander sending A and R: both lieutenants hold {A, R} and retreat.
  const split = runPattern("sm", 3, COMMANDER, "A", "AR");
  assert.deepEqual(split.held.map((h) => h.obeys), ["R", "R"]);
});

// A traitor that answers every message it sends at random: A, R, or nothing.
function randomLie(seed: number, traitors: Set<number>): Lie {
  const r = rng(seed);
  return (path, _to, honest) => {
    if (!traitors.has(path[path.length - 1])) return honest;
    const x = r();
    return (x < 0.4 ? "A" : x < 0.8 ? "R" : null) as Sent;
  };
}

test("OM(2) with seven generals holds against two random traitors", () => {
  const r0 = rng(5);
  let runs = 0;
  for (let k = 0; k < 400; k++) {
    const a = Math.floor(r0() * 7);
    let b = Math.floor(r0() * 6);
    if (b >= a) b++;
    const order: V = r0() < 0.5 ? "A" : "R";
    const r = om(7, 2, [a, b], order, randomLie(1000 + k, new Set([a, b])));
    assert.ok(r.ic1 && r.ic2 !== false, `traitors ${a},${b}`);
    // n = 7, m = 2: (n-1) + (n-1)(n-2) + (n-1)(n-2)(n-3) messages.
    assert.equal(r.msgs.length, 6 + 30 + 120);
    runs++;
  }
  assert.equal(runs, 400);
});

test("OM(1) with seven generals does not hold against two traitors", () => {
  // The commander and lieutenant 1 are traitors. The commander orders A to
  // lieutenants 2, 3 and 6 and R to 4 and 5; lieutenant 1 tells 2 "A" and 3 "R".
  const toL: Record<number, V> = { 1: "A", 2: "A", 3: "A", 4: "R", 5: "R", 6: "A" };
  const lie: Lie = (path, to, honest) => {
    if (path.length === 1) return toL[to];
    if (path[path.length - 1] === 1) return to === 3 ? "R" : "A";
    return honest;
  };
  const r = om(7, 1, [0, 1], "A", lie);
  const byG = Object.fromEntries(r.held.map((h) => [h.general, h.obeys]));
  assert.equal(byG[2], "A");
  assert.equal(byG[3], "R");
  assert.equal(r.ic1, false);
});

test("quorums: 2f + 1 of 3f + 1 share a correct replica, and nothing smaller works", () => {
  for (let f = 1; f <= 4; f++) {
    const n = 3 * f + 1;
    assert.equal(minShared(n, 2 * f + 1), f + 1);
    assert.equal(minCorrectShared(n, 2 * f + 1, f), 1);
    assert.deepEqual(goodQuorums(n, f), [2 * f + 1]);
    // With 3f replicas no quorum size is both reachable and safe.
    assert.deepEqual(goodQuorums(3 * f, f), []);
  }
  // Exercise: one spare replica (n = 3f + 2) leaves a single size, n - f;
  // with n = 6 and f = 1 there are two.
  assert.deepEqual(goodQuorums(5, 1), [4]);
  assert.deepEqual(goodQuorums(8, 2), [6]);
  assert.deepEqual(goodQuorums(6, 1), [4, 5]);
  for (let f = 1; f <= 5; f++) assert.deepEqual(goodQuorums(3 * f + 2, f), [2 * f + 2]);
});

test("quorums: brute force over every pair of subsets for n = 4 and n = 7", () => {
  for (const [n, f] of [[4, 1], [7, 2]]) {
    const q = 2 * f + 1;
    const sets: number[] = [];
    for (let s = 0; s < 1 << n; s++) if (popcount(s) === q) sets.push(s);
    let least = n;
    for (const a of sets) for (const b of sets) least = Math.min(least, popcount(a & b));
    assert.equal(least, f + 1);
  }
});

function popcount(x: number) {
  let c = 0;
  while (x) { c += x & 1; x >>>= 1; }
  return c;
}

test("ex-bz-four: the two rows of the table", () => {
  // Row 1: L3 is the traitor and tells L1 and L2 R; each loyal lieutenant holds (v1, v2, v3).
  const one = runPattern("om", 4, 3, "A", "RR");
  assert.deepEqual(one.held.map((h) => [h.general, h.values.map((v) => v.value).join(""), h.obeys]), [[1, "AAR", "A"], [2, "AAR", "A"]]);
  // Row 2: the commander is the traitor and sends A, R, R; every lieutenant holds (A, R, R).
  const two = runPattern("om", 4, COMMANDER, "A", "ARR");
  assert.deepEqual(two.held.map((h) => [h.general, h.values.map((v) => v.value).join(""), h.obeys]), [[1, "ARR", "R"], [2, "ARR", "R"], [3, "ARR", "R"]]);
});

test("ex-bz-three: the three executions of the table, cell by cell", () => {
  // 1: L2 the traitor, the commander orders A. 2: the commander the traitor, A to
  // L1 and R to L2. 3 (the book's mirror case): L1 the traitor, the commander orders R.
  const runs = [runPattern("om", 3, 2, "A", "R"), runPattern("om", 3, COMMANDER, "A", "AR"), runPattern("om", 3, 1, "R", "A")];
  // What the commander sent to L1 and L2.
  assert.deepEqual(runs.map((r) => r.msgs.filter((m) => m.path.length === 1).map((m) => m.value).join("")), ["AA", "AR", "RR"]);
  // What each lieutenant received: the commander's order, and the other's report of it.
  assert.deepEqual(runs.map((r) => [viewOf(r, 1), viewOf(r, 2)]), [
    ["0:A 0>2:R", "0:A 0>1:A"],
    ["0:A 0>2:R", "0:R 0>1:A"],
    ["0:R 0>2:R", "0:R 0>1:A"],
  ]);
  // L1 cannot tell 1 from 2, and L2 cannot tell 2 from 3; IC2 binds L1 in 1 and L2 in 3.
  assert.equal(viewOf(runs[0], 1), viewOf(runs[1], 1));
  assert.equal(viewOf(runs[1], 2), viewOf(runs[2], 2));
});

test("exercise: with two traitors, OM(1) among four generals splits the loyal lieutenants", () => {
  // The commander tells L1 A and L2 R; L3 tells L1 A and L2 R.
  const lie: Lie = (path, to) => (path.length === 1 ? (to === 1 ? "A" : "R") : to === 1 ? "A" : "R");
  const r = om(4, 1, [0, 3], "A", lie);
  assert.deepEqual(r.held.map((h) => [h.general, h.values.map((v) => v.value).join(""), h.obeys]), [[1, "ARA", "A"], [2, "ARR", "R"]]);
  assert.equal(r.ic1, false);
});
