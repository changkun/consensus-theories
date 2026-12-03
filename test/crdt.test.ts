// The replicated data types of the bridge chapter (zh/organization/24-no-agreement.md):
// merge is commutative, associative and idempotent; replicas converge under every
// delivery order of the same updates; the counterexamples are reproduced.

import { test } from "node:test";
import assert from "node:assert/strict";
import { rng, type Rng } from "bookkit/figures/lib/random.ts";
import {
  BALANCE_SETUP, CALM, NAMES, NONNEG, WORKED, clashes, deadlocked, elemOf, gInc, gInit, gLeq, gMerge, gValue, garbage, idMerge, idsUnique, init, merge,
  opApply, orAdd, orInit, orLeq, orLive, orMerge, orRemove, orValue, parse, pnDec, pnInc, pnInit, pnLeq, pnMerge, pnValue, replay, replayBalance,
  replayIds, same, sumCounts, update, value, violations, type Kind, type OrOp, type ORSet, type Payload, type PNCounter,
} from "../src/sim/crdt.ts";

const CRDTS: Kind[] = ["g", "pn", "or"];
const UPDATES: Record<Kind, string[]> = { g: ["+"], pn: ["+", "-"], or: ["+x", "+y", "-x", "-y"], max: ["+"], sum: ["+"] };

// A random history at n replicas: updates and merges in random order, from a seed.
function history(kind: Kind, n: number, len: number, r: Rng): string {
  const toks: string[] = [];
  for (let k = 0; k < len; k++) {
    const i = Math.floor(r() * n);
    if (r() < 0.35 && n > 1) {
      let j = Math.floor(r() * (n - 1));
      if (j >= i) j += 1;
      toks.push(`${NAMES[i]}<${NAMES[j]}`);
    } else {
      const us = UPDATES[kind];
      toks.push(`${NAMES[i]}${us[Math.floor(r() * us.length)]}`);
    }
  }
  return toks.join(" ");
}
// Random reachable states of a type: the replicas' states after random histories.
function states(kind: Kind, n: number, seed: number): Payload[] {
  const r = rng(seed);
  return replay(kind, n, history(kind, n, 4 + Math.floor(r() * 10), r)).states;
}
const leq = (kind: Kind, x: Payload, y: Payload) =>
  kind === "g" ? gLeq(x as number[], y as number[]) : kind === "pn" ? pnLeq(x as PNCounter, y as PNCounter) : orLeq(x as ORSet, y as ORSet);

function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, k) => permutations([...xs.slice(0, k), ...xs.slice(k + 1)]).map((p) => [x, ...p]));
}

test("merge is commutative, associative and idempotent for the three CRDTs", () => {
  for (const kind of CRDTS) for (let seed = 1; seed <= 150; seed++) {
    const [x, y, z] = states(kind, 3, seed);
    assert.ok(same(merge(kind, x, y), merge(kind, y, x)), `${kind} commutative, seed ${seed}`);
    assert.ok(same(merge(kind, merge(kind, x, y), z), merge(kind, x, merge(kind, y, z))), `${kind} associative, seed ${seed}`);
    assert.ok(same(merge(kind, x, x), x), `${kind} idempotent, seed ${seed}`);
  }
});

test("merge is the least upper bound and every update is an inflation", () => {
  for (const kind of CRDTS) for (let seed = 1; seed <= 100; seed++) {
    const [x, y, z] = states(kind, 3, seed);
    const m = merge(kind, x, y);
    assert.ok(leq(kind, x, m) && leq(kind, y, m), `${kind} upper bound, seed ${seed}`);
    // Any upper bound of x and y is above their merge.
    const u = merge(kind, m, z);
    assert.ok(leq(kind, x, u) && leq(kind, y, u) && leq(kind, m, u));
    for (let i = 0; i < 3; i++) for (const up of UPDATES[kind]) {
      const after = update(kind, x, i, up);
      if (after) assert.ok(leq(kind, x, after), `${kind} ${up} at ${i} inflates, seed ${seed}`);
    }
  }
});

test("state-based replicas converge under every order of merging, with repeats", () => {
  for (const kind of CRDTS) for (let seed = 1; seed <= 40; seed++) {
    const xs = states(kind, 3, seed).concat(states(kind, 3, seed + 1000).slice(0, 1));
    const results = permutations(xs).map((p) => p.reduce((a, b) => merge(kind, a, b)));
    for (const s of results) assert.ok(same(s, results[0]), `${kind}, seed ${seed}`);
    // A state delivered twice, or merged in a different grouping, changes nothing.
    const twice = [...xs, xs[1], xs[0]].reduce((a, b) => merge(kind, a, b));
    assert.ok(same(twice, results[0]));
    const grouped = merge(kind, merge(kind, xs[2], xs[0]), merge(kind, xs[3], xs[1]));
    assert.ok(same(grouped, results[0]));
  }
});

test("strong convergence: replicas that delivered the same updates have the same value", () => {
  for (const kind of CRDTS) for (let seed = 1; seed <= 300; seed++) {
    const r = rng(seed * 7 + 3);
    const f = replay(kind, 3, history(kind, 3, 6 + Math.floor(r() * 14), r));
    assert.deepEqual(violations(kind, f), [], `${kind}, seed ${seed}`);
  }
});

test("the naive counters: maximum loses an increment, addition is not idempotent", () => {
  const mx = replay("max", 2, WORKED.max);
  assert.deepEqual(mx.states, [1, 1]);
  assert.deepEqual(mx.known, [[1, 2], [1, 2]]); // both increments delivered, value 1
  const sm = replay("sum", 2, WORKED.sum);
  assert.deepEqual(sm.states, [3, 1]); // merging B's state twice counted it twice
  assert.equal(replay("sum", 2, "A+ B+ A<B").states[0], 2);
  // Addition gives a strong convergence violation: A and B end with the same
  // delivered updates but different values.
  const both = replay("sum", 2, "A+ B+ A<B B<A");
  assert.deepEqual(both.states, [2, 3]);
  assert.deepEqual(violations("sum", both), [[0, 1]]);
});

test("addition counts an increment once per path: the bookkeeping matches the value on every history", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const r = rng(seed * 11 + 5);
    const n = 2 + (seed % 2);
    const log = history("sum", n, 3 + Math.floor(r() * 12), r);
    const f = replay("sum", n, log);
    const c = sumCounts(n, log);
    for (let i = 0; i < n; i++) {
      assert.equal([...c.per[i].values()].reduce((a, b) => a + b, 0), f.states[i], `seed ${seed}, replica ${i}`);
      // Every update a replica counts is one it has delivered, and the other way round.
      assert.deepEqual([...c.per[i].keys()].sort((a, b) => a - b), f.known[i], `seed ${seed}, replica ${i}`);
    }
  }
  // A+ B+ A<B B<A: B's own update 2 comes back inside A's state and is counted twice;
  // merging B's state twice into A counts update 2 twice at A.
  const back = sumCounts(2, "A+ B+ A<B B<A");
  assert.equal(back.per[1].get(2), 2);
  assert.equal(back.origin.get(2), 1);
  assert.equal(sumCounts(2, WORKED.sum).per[0].get(2), 2);
});

test("worked example: G-Counter", () => {
  const f = replay("g", 2, WORKED.g);
  assert.deepEqual(f.states, [[2, 1], [2, 1]]);
  assert.equal(gValue(f.states[0] as number[]), 3);
  const before = replay("g", 2, "A+ A+ B+");
  assert.deepEqual(before.states, [[2, 0], [0, 1]]);
  // The other order of the two merges ends in the same states.
  assert.deepEqual(replay("g", 2, "A+ A+ B+ B<A A<B").states, f.states);
  assert.deepEqual(gMerge([2, 0], [0, 1]), [2, 1]);
  assert.deepEqual(gInc(gInit(2), 1), [0, 1]);
});

test("worked example: PN-Counter", () => {
  const f = replay("pn", 2, WORKED.pn);
  assert.deepEqual(f.states[0], { P: [2, 0], N: [0, 1] });
  assert.ok(same(f.states[0], f.states[1]));
  assert.equal(pnValue(f.states[0] as PNCounter), 1);
  assert.deepEqual(replay("pn", 2, "A+ A+ B- B<A A<B").states, f.states);
});

test("worked example: OR-Set, add wins over a concurrent remove, in either merge order", () => {
  const mid = replay("or", 2, WORKED.orUpdates);
  assert.deepEqual(mid.states[0], { E: ["x:a1"], R: ["x:a1"] });
  assert.deepEqual(mid.states[1], { E: ["x:a1", "x:b1"], R: [] });
  assert.deepEqual(orValue(mid.states[0] as ORSet), []);
  assert.deepEqual(orValue(mid.states[1] as ORSet), ["x"]);
  const one = replay("or", 2, WORKED.or), other = replay("or", 2, WORKED.orOther);
  for (const f of [one, other]) {
    for (const s of f.states) assert.deepEqual(s, { E: ["x:a1", "x:b1"], R: ["x:a1"] });
    assert.deepEqual(f.known, [[1, 2, 3], [1, 2, 3]]);
  }
  assert.deepEqual(orValue(one.states[0] as ORSet), ["x"]);
  // Removing an element that is not there is refused, as Specification 15's precondition requires.
  assert.equal(orRemove(orInit(), "x"), null);
  assert.deepEqual(replay("or", 2, "B-x").steps[0].ok, false);
});

// All orders of a list of ops that respect a precedence relation (before[k] lists
// the ops that must come before op k).
function linearExtensions(ops: number[], before: Map<number, number[]>): number[][] {
  if (ops.length === 0) return [[]];
  const out: number[][] = [];
  for (const o of ops) {
    if ((before.get(o) ?? []).some((b) => ops.includes(b))) continue;
    for (const rest of linearExtensions(ops.filter((x) => x !== o), before)) out.push([o, ...rest]);
  }
  return out;
}

test("op-based OR-Set converges under every causal delivery order and agrees with the state-based form", () => {
  let checked = 0, concurrent = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const r = rng(seed * 31 + 5);
    const n = 3;
    // Run a history at the op level: each replica keeps the ops it delivered and its
    // state-based twin; a merge j -> i delivers to i the ops j has, in creation order.
    const ops: OrOp[] = [];
    const before = new Map<number, number[]>();
    const delivered: number[][] = [[], [], []];
    const S: string[][] = [[], [], []];
    let st: ORSet[] = [orInit(), orInit(), orInit()];
    for (const tok of parse(history("or", n, 8, r))) {
      const i = NAMES.indexOf(tok[0] as "A");
      if (tok[1] === "<") {
        const j = NAMES.indexOf(tok[2] as "A");
        for (const id of delivered[j]) if (!delivered[i].includes(id)) { delivered[i].push(id); S[i] = opApply(S[i], ops[id]); }
        delivered[i].sort((a, b) => a - b);
        st[i] = orMerge(st[i], st[j]);
        continue;
      }
      const e = tok[2];
      let op: OrOp;
      if (tok[1] === "+") {
        const next = orAdd(st[i], i, e);
        const pair = next.E.find((p) => !st[i].E.includes(p))!;
        op = { id: ops.length, kind: "add", pair };
        st[i] = next;
      } else {
        if (!S[i].some((p) => elemOf(p) === e)) continue; // precondition lookup(e) at the source
        op = { id: ops.length, kind: "rmv", pairs: S[i].filter((p) => elemOf(p) === e) };
        st[i] = orRemove(st[i], e)!;
      }
      ops.push(op);
      before.set(op.id, [...delivered[i]]); // the op's causal past: what its source had delivered
      delivered[i].push(op.id);
      S[i] = opApply(S[i], op);
      // The state-based twin agrees with the op-based replica at every step.
      assert.deepEqual(orLive(st[i]), S[i], `seed ${seed}`);
    }
    if (ops.length > 7) continue; // keep the enumeration small
    const all = ops.map((o) => o.id);
    const orders = linearExtensions(all, before);
    checked += 1;
    if (orders.length > 1) concurrent += 1;
    const final = st.reduce(orMerge);
    for (const order of orders) {
      const end = order.reduce((s, id) => opApply(s, ops[id]), [] as string[]);
      assert.deepEqual(end, orLive(final), `seed ${seed}, order ${order}`);
    }
  }
  // The enumeration is not vacuous: most histories have concurrent ops.
  assert.ok(checked >= 40 && concurrent >= 30, `${checked} histories, ${concurrent} with concurrent ops`);
});

test("op-based OR-Set needs causal delivery: a remove delivered before its add diverges", () => {
  const add: OrOp = { id: 0, kind: "add", pair: "x:a1" };
  const rmv: OrOp = { id: 1, kind: "rmv", pairs: ["x:a1"] };
  assert.deepEqual([add, rmv].reduce(opApply, [] as string[]), []);
  assert.deepEqual([rmv, add].reduce(opApply, [] as string[]), ["x:a1"]);
});

test("the non-negative counter: each local guard passes, the replicas converge, the value is -1", () => {
  const setup = replayBalance(2, "local", NONNEG.setup);
  assert.deepEqual(setup.states.map(pnValue), [1, 1]);
  const conc = replayBalance(2, "local", `${NONNEG.setup} ${NONNEG.concurrent}`);
  assert.deepEqual(conc.steps.slice(2).map((s) => [s.ok, s.seen]), [[true, 1], [true, 1]]);
  assert.deepEqual(conc.states.map(pnValue), [0, 0]); // each replica is valid on its own
  for (const merges of [NONNEG.merges, "B<A A<B"]) {
    const f = replayBalance(2, "local", `${NONNEG.setup} ${NONNEG.concurrent} ${merges}`);
    assert.ok(same(f.states[0], f.states[1]));
    assert.deepEqual(f.states[0], { P: [1, 0], N: [1, 1] });
    assert.equal(pnValue(f.states[0]), -1);
  }
  // The same history in the plain PN-Counter of the merge figure.
  assert.equal(value("pn", replay("pn", 2, "A+ B<A A- B- A<B B<A").states[0]), -1);
});

test("the stricter local rule and coordination keep the balance non-negative", () => {
  // Under the per-replica rule B may not withdraw at all, although it sees 1.
  const own = replayBalance(2, "own", `${BALANCE_SETUP} A- B- A<B B<A`);
  assert.deepEqual(own.steps.slice(2, 4).map((s) => [s.ok, s.seen]), [[true, 1], [false, 1]]);
  assert.equal(pnValue(own.states[0]), 0);
  const sync = replayBalance(2, "sync", `${BALANCE_SETUP} A- B-`);
  assert.deepEqual(sync.steps.slice(2).map((s) => [s.ok, s.seen]), [[true, 1], [false, 0]]);
  assert.equal(sync.syncs, 2);
  // Over random histories, the merged value never goes negative under "own" or "sync",
  // and does under "local" for some.
  let broken = 0;
  for (let seed = 1; seed <= 300; seed++) {
    const r = rng(seed);
    const toks: string[] = [];
    for (let k = 0; k < 12; k++) {
      const i = Math.floor(r() * 3), x = r();
      toks.push(x < 0.3 ? `${NAMES[i]}+` : x < 0.7 ? `${NAMES[i]}-` : `${NAMES[i]}<${NAMES[(i + 1 + Math.floor(r() * 2)) % 3]}`);
    }
    const log = toks.join(" ");
    for (const rule of ["own", "sync"] as const) assert.ok(pnValue(replayBalance(3, rule, log).states.reduce(pnMerge)) >= 0, `${rule}, seed ${seed}`);
    if (pnValue(replayBalance(3, "local", log).states.reduce(pnMerge)) < 0) broken += 1;
  }
  assert.ok(broken > 0);
});

test("unique IDs: {Stan:1} and {Mary:1} are each valid, their merge is not; per-replica IDs are", () => {
  const f = replayIds(2, "local", "A+ B+");
  assert.deepEqual(f.states, [["Stan:1"], ["Mary:1"]]);
  assert.ok(f.states.every(idsUnique));
  const m = idMerge(f.states[0], f.states[1]);
  assert.ok(!idsUnique(m));
  assert.deepEqual(clashes(m), ["Mary:1", "Stan:1"]);
  const own = replayIds(2, "own", "A+ B+ A<B B<A");
  assert.deepEqual(own.states[0], ["Mary:B1", "Stan:A1"]);
  assert.ok(idsUnique(own.states[0]));
  const sync = replayIds(2, "sync", "A+ B+");
  assert.deepEqual(sync.states[0], ["Mary:2", "Stan:1"]);
  assert.equal(sync.syncs, 2);
  // Over random histories, "own" and "sync" never produce a clash in the merge.
  for (let seed = 1; seed <= 200; seed++) {
    const r = rng(seed);
    const toks: string[] = [];
    for (let k = 0; k < 10; k++) {
      const i = Math.floor(r() * 3);
      toks.push(r() < 0.5 ? `${NAMES[i]}+` : `${NAMES[i]}<${NAMES[(i + 1 + Math.floor(r() * 2)) % 3]}`);
    }
    for (const rule of ["own", "sync"] as const) assert.ok(idsUnique(replayIds(3, rule, toks.join(" ")).states.reduce(idMerge)), `${rule}, seed ${seed}`);
  }
});

test("CALM's examples: deadlock detection only grows, garbage collection retracts", () => {
  // Every order of arrival, and every prefix: the deadlocked set of a prefix is a
  // subset of the deadlocked set of any longer prefix.
  for (const order of permutations(CALM.waits)) {
    let prev: string[] = [];
    for (let k = 1; k <= order.length; k++) {
      const now = deadlocked(order.slice(0, k));
      assert.ok(prev.every((v) => now.includes(v)));
      prev = now;
    }
    assert.deepEqual(prev, ["t1", "t2", "t3"]);
  }
  // Garbage collection in the chapter's arrival order: c and d look like garbage
  // after three edges, and the fourth edge makes them reachable.
  assert.deepEqual(garbage(CALM.refs.slice(0, 3), "root", CALM.objects), ["c", "d"]);
  assert.deepEqual(garbage(CALM.refs, "root", CALM.objects), []);
  // Some order of arrival gives the same final answer, but not every prefix is a subset.
  let retracted = 0;
  for (const order of permutations(CALM.refs)) {
    for (let k = 1; k < order.length; k++) {
      const a = garbage(order.slice(0, k), "root", CALM.objects), b = garbage(order.slice(0, k + 1), "root", CALM.objects);
      if (a.some((v) => !b.includes(v))) retracted += 1;
    }
    assert.deepEqual(garbage(order, "root", CALM.objects), []);
  }
  assert.ok(retracted > 0);
});

test("the initial states and the type checks used by the figure", () => {
  assert.deepEqual(init("g", 3), [0, 0, 0]);
  assert.deepEqual(init("pn", 2), pnInit(2));
  assert.equal(update("g", gInit(2), 0, "-"), null);
  assert.equal(update("or", orInit(), 0, "+"), null);
  assert.deepEqual(pnDec(pnInc(pnInit(2), 0), 1), { P: [1, 0], N: [0, 1] });
});
