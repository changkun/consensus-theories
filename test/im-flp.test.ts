// The FLP figure's three protocols, checked exhaustively: valences against
// cases worked by hand, the paper's commutativity lemma, partial correctness,
// the admissible run that never decides, and the worked example's numbers.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CHAIN, EXAMPLE, apply, decisionValues, events, eventToken, initial, key, msgId, needed, nonDeciding, reach, reachable, runTokens, terminalFor, tokenToEvent, valence,
  type Bit, type Config, type ProtocolName,
} from "../src/sim/im-flp.ts";

const last = <T>(xs: T[]) => xs[xs.length - 1];
const majority = (x: Bit[]) => (x.filter((b) => b === 1).length >= 2 ? "1" : "0");

test("own: every initial configuration is univalent, and its valence is the majority of the inputs", () => {
  for (const x of CHAIN) assert.equal(valence("own", initial("own", x)), majority(x), x.join(""));
  // Lemma 2's chain has a 0-valent configuration next to a 1-valent one: (0,0,1) and (0,1,1) differ in process 2.
  assert.equal(valence("own", initial("own", [0, 0, 1])), "0");
  assert.equal(valence("own", initial("own", [0, 1, 1])), "1");
});

test("own: with (0,0,1), no run in which process 2 takes no steps decides", () => {
  // The step of Lemma 2's proof that fails: it needs a deciding run without process 2.
  const c = initial("own", [0, 0, 1]);
  assert.deepEqual(reach("own", c, 2).values, []);
  // With process 2 started and the others silent, 0 is already fixed; without it, nothing is.
  const nd = nonDeciding("own", [0, 0, 1]);
  assert.ok(nd);
});

test("first: unanimous inputs are univalent, every other initial configuration is bivalent", () => {
  for (const x of CHAIN) {
    const want = x.every((b) => b === 0) ? "0" : x.every((b) => b === 1) ? "1" : "bivalent";
    assert.equal(valence("first", initial("first", x)), want, x.join(""));
  }
});

test("own and first are partially correct: no reachable configuration has two decision values, and both values occur", () => {
  for (const p of ["own", "first"] as ProtocolName[]) {
    const seen = new Set<Bit>();
    for (const x of CHAIN) {
      for (const c of reachable(p, initial(p, x)).values()) {
        assert.ok(decisionValues(c).length <= 1, `${p} ${x.join("")}`);
        for (const v of decisionValues(c)) seen.add(v);
        // A decision is a value some process started with.
        for (const v of decisionValues(c)) assert.ok(x.includes(v));
      }
    }
    assert.deepEqual([...seen].sort(), [0, 1]);
  }
});

test("own and first decide in every run in which no process stops", () => {
  for (const p of ["own", "first"] as ProtocolName[]) {
    for (const x of CHAIN) {
      for (const c of reachable(p, initial(p, x)).values()) {
        if (terminalFor(c, null)) assert.equal(decisionValues(c).length, 1, `${p} ${x.join("")}`);
      }
    }
  }
});

test("own and first have an admissible run that never decides; hasty has none but breaks agreement", () => {
  for (const p of ["own", "first"] as ProtocolName[]) {
    const nd = nonDeciding(p, [0, 1, 1]);
    assert.ok(nd, p);
    assert.notEqual(nd!.stopped, null); // it needs the one crash
    assert.ok(terminalFor(nd!.config, nd!.stopped));
    assert.deepEqual(decisionValues(nd!.config), []);
  }
  for (const x of CHAIN) assert.equal(nonDeciding("hasty", x), null, x.join(""));
  assert.equal(valence("hasty", initial("hasty", [0, 1, 1])), "broken");
  // A run of hasty with two decisions. Processes 1 and 2 vote for each other's
  // input (1 votes 1, 2 votes 0); process 3 takes 2's proposal and votes 1.
  // Process 1 then holds its own 1 and 2's 0 and decides 0 (they differ);
  // process 3 holds its own 1 and 1's 1 and decides 1.
  const both = last(runTokens("hasty", [0, 1, 1], ["s1", "s2", "2>1p", "1>2p", "2>3p", "2>1v", "1>3v"]));
  assert.equal(both.procs[0].decided, 0);
  assert.equal(both.procs[2].decided, 1);
  assert.deepEqual(decisionValues(both), [0, 1]);
});

test("Lemma 1: events of different processes commute", () => {
  for (const p of ["own", "first", "hasty"] as ProtocolName[]) {
    let pairs = 0;
    for (const c of reachable(p, initial(p, [0, 1, 1])).values()) {
      const es = events(c);
      for (const e of es) for (const f of es) {
        if (e.at === f.at) continue;
        assert.equal(key(apply(p, apply(p, c, e), f)), key(apply(p, apply(p, c, f), e)));
        pairs++;
      }
    }
    assert.ok(pairs > 100, `${p}: ${pairs} pairs`);
  }
});

test("a step that fixes 0 and a step that fixes 1 from the same configuration belong to one process", () => {
  // Case 1 of Lemma 3: otherwise, by commutativity, one configuration would be both 0-valent and 1-valent.
  for (const p of ["own", "first"] as ProtocolName[]) {
    for (const x of CHAIN) {
      for (const c of reachable(p, initial(p, x)).values()) {
        if (valence(p, c) !== "bivalent") continue;
        const to0 = events(c).filter((e) => valence(p, apply(p, c, e)) === "0").map((e) => e.at);
        const to1 = events(c).filter((e) => valence(p, apply(p, c, e)) === "1").map((e) => e.at);
        for (const i of to0) for (const j of to1) assert.equal(i, j);
      }
    }
  }
});

// ---- The chapter's worked example --------------------------------------------

const ex = runTokens(EXAMPLE.protocol, EXAMPLE.inputs, EXAMPLE.tokens);
const C9 = last(ex);

test("example: every configuration of the schedule is bivalent", () => {
  assert.equal(ex.length, 10);
  for (const c of ex) assert.equal(valence("first", c), "bivalent");
  // Process 1 votes 1 (process 2's proposal), process 2 votes 0 (process 1's).
  assert.equal(ex[3].procs[0].vote, 1);
  assert.equal(ex[4].procs[1].vote, 0);
  assert.deepEqual(C9.procs.map((q) => q.vote), [1, 0, null]);
  assert.deepEqual(C9.procs.map((q) => q.heard), [[null, 0, null], [1, null, null], [null, null, null]]);
});

test("example: until process 3 votes, nothing can be decided without it", () => {
  // At steps 0 and 1 stopping process 2 blocks the protocol too; from step 2 on only process 3 does.
  for (const i of [0, 1]) assert.deepEqual(needed("first", ex[i]), [2, 3], `step ${i}`);
  for (let i = 2; i <= 9; i++) assert.deepEqual(needed("first", ex[i]), [3], `step ${i}`);
  assert.deepEqual(reach("first", ex[3], 3).values, []);
  // After step 9, every configuration in which process 3 has not voted yet still needs it.
  const before = [...reachable("first", C9).values()].filter((c) => c.procs[2].vote === null);
  assert.equal(before.length, 4);
  for (const c of before) assert.deepEqual(needed("first", c), [3]);
});

test("example: at step 9 every remaining event is process 3's; its two proposals fix the outcome", () => {
  const es = events(C9);
  assert.deepEqual(es.map(eventToken), ["1>3p", "2>3p", "1>3v", "2>3v"]);
  assert.ok(es.every((e) => e.at === 3));
  const after = Object.fromEntries(es.map((e) => [eventToken(e), valence("first", apply("first", C9, e))]));
  assert.deepEqual(after, { "1>3p": "0", "2>3p": "1", "1>3v": "bivalent", "2>3v": "bivalent" });
  // Delivering both votes first keeps it bivalent; then only the two proposals are left.
  const c11 = apply("first", apply("first", C9, tokenToEvent("1>3v")), tokenToEvent("2>3v"));
  assert.equal(valence("first", c11), "bivalent");
  assert.deepEqual(events(c11).map(eventToken), ["1>3p", "2>3p"]);
});

test("example: process 3 stopped at step 9 gives an admissible run that never decides", () => {
  assert.ok(terminalFor(C9, 3));
  assert.deepEqual(decisionValues(C9), []);
  assert.equal(valence("first", C9, 3), "none");
  // Lemma 3 fails here, as it must for a protocol that is not totally correct:
  // every configuration reachable from C9 without e, followed by e, is univalent.
  const e = tokenToEvent("1>3p");
  const withoutE: Config[] = [];
  const stack = [C9];
  const seen = new Set<string>();
  while (stack.length) {
    const c = stack.pop()!;
    if (seen.has(key(c))) continue;
    seen.add(key(c));
    withoutE.push(c);
    for (const f of events(c)) if (f.msg !== e.msg) stack.push(apply("first", c, f));
  }
  const D = withoutE.filter((c) => c.buf.some((m) => msgId(m) === e.msg)).map((c) => apply("first", c, e));
  assert.ok(D.length > 0);
  assert.ok(D.every((d) => valence("first", d) !== "bivalent"));
  assert.ok(D.some((d) => valence("first", d) === "0") && D.some((d) => valence("first", d) === "1"));
});

test("example: if process 3 takes either proposal, the run decides that value", () => {
  for (const [tok, v] of [["1>3p", 0], ["2>3p", 1]] as const) {
    const ws = runTokens("first", EXAMPLE.inputs, [...EXAMPLE.tokens, tok]);
    const c = last(ws);
    assert.equal(c.procs[2].vote, v);
    // Process 3 now holds its own vote and nothing else; the value is fixed but not yet decided anywhere.
    assert.deepEqual(decisionValues(c), []);
    assert.deepEqual(reach("first", c).values, [v]);
  }
});

test("the counts the chapter quotes: configurations reachable from (0, 1, 1) under first", () => {
  const all = [...reachable("first", initial("first", [0, 1, 1])).values()];
  assert.equal(all.length, 5008);
  const by = (v: string) => all.filter((c) => valence("first", c) === v).length;
  assert.deepEqual([by("bivalent"), by("0"), by("1"), by("none")], [384, 1168, 3456, 0]);
});

test("exercise exr-im-own: the six adjacent pairs of initial configurations with different valences", () => {
  const all: Bit[][] = [];
  for (let m = 0; m < 8; m++) all.push([(m >> 2) & 1, (m >> 1) & 1, m & 1] as Bit[]);
  const pairs: string[] = [];
  for (const x of all) {
    // (1) The valence is the majority of the inputs; no initial configuration is bivalent.
    assert.equal(valence("own", initial("own", x)), x.filter((v) => v === 1).length >= 2 ? "1" : "0");
    for (let i = 0; i < 3; i++) {
      if (x[i] !== 0) continue;
      const y = [...x] as Bit[];
      y[i] = 1;
      if (valence("own", initial("own", x)) === valence("own", initial("own", y))) continue;
      pairs.push(`${x.join("")}-${y.join("")}:${i + 1}`);
      // (3) With the differing process stopped from the start, nothing can be decided from either.
      assert.deepEqual(reach("own", initial("own", x), i + 1).values, []);
      assert.deepEqual(reach("own", initial("own", y), i + 1).values, []);
    }
  }
  // (2) Six pairs, two for each process.
  assert.deepEqual(pairs.sort(), ["001-011:2", "001-101:1", "010-011:3", "010-110:1", "100-101:3", "100-110:2"]);
});
