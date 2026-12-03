// The Paxos simulation behind the chapter's figures: the scripted runs the text
// walks through, and random schedules that must never choose two values.

import { test } from "node:test";
import assert from "node:assert/strict";
import { FULL, chosenValues, decided, init, majority, parseScript, step, type Action, type World } from "../src/sim/paxos.ts";
import { scenario } from "../src/sim/paxos-scenarios.ts";
import { rng } from "bookkit/figures/lib/random.ts";

const last = (ws: World[]) => ws[ws.length - 1];

test("takeover: the second proposer must carry the chosen value forward", () => {
  const ws = scenario("takeover");
  // After step 7 (accept 1 at A1 and A2), X is chosen although no proposer knows it.
  assert.deepEqual(ws[7].chosen, [{ n: 1, v: "X" }]);
  assert.equal(ws[7].proposers[0].phase, "accept");
  // A2 reports (1, X) and A3 reports nothing; P2 wanted Y and sends X.
  const phase2 = ws[15].note!;
  assert.equal(phase2.kind, "phase2");
  assert.equal(phase2.forced, true);
  assert.equal(ws[15].proposers[1].value, "X");
  const end = last(ws);
  assert.equal(decided(end), "X");
  assert.deepEqual(end.chosen, [{ n: 1, v: "X" }, { n: 2, v: "X" }]);
  assert.equal(end.proposers[1].phase, "learned");
  assert.deepEqual(end.acceptors.map((a) => [a.promised, a.accN, a.accV]), [[1, 1, "X"], [2, 2, "X"], [2, 2, "X"]]);
});

test("takeover without the adoption rule chooses two values", () => {
  const end = last(scenario("takeover", { ...FULL, adopt: false }));
  assert.deepEqual(chosenValues(end), ["X", "Y"]);
  assert.throws(() => decided(end), /two values chosen/);
});

test("late: a promise makes acceptors refuse the older proposal", () => {
  const ws = scenario("late");
  assert.equal(ws[12].note!.kind, "ignore-accept"); // accept(1, X) at A2, which promised 2
  assert.equal(ws[13].note!.kind, "ignore-accept"); // and at A3
  const end = last(ws);
  assert.equal(decided(end), "Y");
  assert.deepEqual(end.acceptors.map((a) => [a.promised, a.accN, a.accV]), [[1, 1, "X"], [2, 2, "Y"], [2, 2, "Y"]]);
  // X was accepted by A1 alone: never a majority.
  assert.deepEqual(end.acceptedBy[1], { v: "X", by: [1] });
});

test("late without the promise rule chooses two values", () => {
  const end = last(scenario("late", { ...FULL, promise: false }));
  assert.deepEqual(chosenValues(end), ["X", "Y"]);
});

test("duel: four proposals, every accept refused, nothing chosen", () => {
  const ws = scenario("duel");
  const end = last(ws);
  assert.equal(decided(end), null);
  assert.equal(Math.max(...end.proposers.map((p) => p.n)), 4);
  assert.equal(ws.filter((w) => w.note?.kind === "ignore-accept").length, 6);
  assert.equal(ws.filter((w) => w.note?.kind === "accept").length, 0);
});

test("retry: with two reports the proposer takes the value of the higher number", () => {
  const ws = scenario("retry");
  // Step 22: P1 has promises from A1, which reports (1, X), and A2, which reports (2, Y).
  const p1 = ws[22].proposers[0];
  assert.deepEqual(p1.promises.map((x) => [x.from, x.accN, x.accV]), [[1, 1, "X"], [2, 2, "Y"]]);
  assert.equal(ws[22].note!.kind, "phase2");
  assert.equal(ws[22].note!.forced, true);
  assert.equal(p1.value, "Y"); // not its own X, and not the X of the lower-numbered report
  assert.equal(decided(last(ws)), "Y");
  // Taking the lower-numbered report's value instead is what "no adoption" does here: X after Y.
  assert.deepEqual(chosenValues(last(scenario("retry", { ...FULL, adopt: false }))), ["Y", "X"]);
});

// ---- The chapter's exercises ---------------------------------------------------

test("exercise: only A1 accepted (1, X) when P1 crashed", () => {
  const start = ["propose P1", "prepare 1 A1", "prepare 1 A2", "promise 1 A1", "promise 1 A2", "accept 1 A1", "crash P1", "propose P2"];
  // Which acceptors answer P2's prepare, and the value that ends up decided.
  const cases: Array<[string[], string]> = [[["A1", "A2"], "X"], [["A1", "A3"], "X"], [["A2", "A3"], "Y"]];
  for (const [quorum, want] of cases) {
    const lines = [...start, ...quorum.map((a) => `prepare 2 ${a}`), ...quorum.map((a) => `promise 2 ${a}`), ...quorum.map((a) => `accept 2 ${a}`)];
    const end = last(parseScript(lines, 3, ["X", "Y"]).worlds);
    assert.equal(decided(end), want, quorum.join(","));
  }
  // All three answer before P2 counts a majority: the first two replies decide, and here A1 is among them.
  const all = [...start, "prepare 2 A1", "prepare 2 A2", "prepare 2 A3", "promise 2 A1", "promise 2 A2", "promise 2 A3", "accept 2 A1", "accept 2 A2"];
  const end = last(parseScript(all, 3, ["X", "Y"]).worlds);
  assert.equal(decided(end), "X");
  assert.equal(end.note!.kind, "accept");
});

test("exercise: an acceptor that forgets its promise lets two values be decided", () => {
  // The late run up to P2's accept request, then A2 restarts without its promise.
  const lines = [
    "propose P1", "prepare 1 A1", "prepare 1 A2", "promise 1 A1", "promise 1 A2", "accept 1 A1",
    "propose P2", "prepare 2 A2", "prepare 2 A3", "promise 2 A2", "promise 2 A3",
    "crash A2", "recover A2", "forget A2",
    "accept 1 A2", // the late (1, X): accepted, since A2 no longer knows it promised 2
    "accept 2 A2", "accept 2 A3",
  ];
  const end = last(parseScript(lines, 3, ["X", "Y"]).worlds);
  assert.deepEqual(chosenValues(end), ["X", "Y"]);
  // With the promise kept, the same run decides Y only.
  const kept = last(parseScript(lines.filter((l) => l !== "forget A2"), 3, ["X", "Y"]).worlds);
  assert.equal(decided(kept), "Y");
});

test("a duplicated message changes nothing", () => {
  const lines = ["propose P1", "prepare 1 A1", "dup prepare 1 A2", "prepare 1 A2", "dup promise 1 A1", "promise 1 A1", "promise 1 A2", "dup accept 1 A1", "accept 1 A1", "accept 1 A2"];
  const ws = parseScript(lines, 3, ["X", "Y"]).worlds;
  assert.equal(ws[4].note!.kind, "ignore-prepare"); // the second copy of prepare 1 at A2
  assert.equal(ws[6].note!.kind, "counted"); // the second copy of A1's promise is not a second promise
  assert.equal(ws[6].proposers[0].promises.length, 1);
  assert.equal(decided(last(ws)), "X");
  assert.deepEqual(last(ws).chosen, [{ n: 1, v: "X" }]);
});

// A random adversary: it starts proposals, delivers, duplicates or drops any
// message in flight, crashes and restarts acceptors (which keep their state)
// and proposers (which keep only the highest number they used). It never
// corrupts a message. Whatever it does, at most one value may be chosen, and
// it must be a value some proposer started with.
function randomRun(seed: number, rules = FULL): World {
  const r = rng(seed);
  const acceptors = r() < 0.5 ? 3 : 5;
  const values = r() < 0.5 ? ["X", "Y"] : ["X", "Y", "Z"];
  let w = init(acceptors, values);
  for (let i = 0; i < 160; i++) {
    const x = r();
    let a: Action;
    if (x < 0.07 || !w.inflight.length) a = { t: "propose", p: 1 + Math.floor(r() * values.length) };
    else if (x < 0.11) {
      const acc = w.acceptors[Math.floor(r() * acceptors)];
      // Keep a majority up, as the protocol needs to make progress.
      const up = w.acceptors.filter((q) => q.up).length;
      a = acc.up ? (up > majority(acceptors) ? { t: "crash", who: `A${acc.id}` } : { t: "propose", p: 1 }) : { t: "recover", who: `A${acc.id}` };
    } else if (x < 0.13) {
      const p = w.proposers[Math.floor(r() * values.length)];
      a = { t: p.up ? "crash" : "recover", who: `P${p.id}` };
    } else {
      const m = w.inflight[Math.floor(r() * w.inflight.length)];
      const y = r();
      a = { t: y < 0.12 ? "drop" : y < 0.2 ? "dup" : "deliver", m: m.id };
    }
    w = step(w, a, rules);
    const vs = chosenValues(w);
    if (rules === FULL) {
      assert.ok(vs.length <= 1, `seed ${seed}: two values chosen after ${i + 1} steps`);
      if (vs.length) assert.ok(values.includes(vs[0]));
    }
  }
  return w;
}

const RUNS = 3000;
const count = (rules = FULL) => {
  let decidedRuns = 0, broken = 0;
  for (let seed = 1; seed <= RUNS; seed++) {
    const n = chosenValues(randomRun(seed, rules)).length;
    if (n === 1) decidedRuns++;
    if (n > 1) broken++;
  }
  return { decidedRuns, broken };
};

// The chapter quotes these counts. They are properties of this adversary and
// these seeds, not of Paxos: what matters is zero in the first line and not
// zero in the other two.
test("no schedule chooses two values (3000 random runs of 160 actions)", () => {
  assert.deepEqual(count(), { decidedRuns: 2865, broken: 0 });
});

test("without either rule, random schedules do choose two values", () => {
  assert.equal(count({ promise: false, adopt: true }).broken, 180);
  assert.equal(count({ promise: true, adopt: false }).broken, 1857);
});
