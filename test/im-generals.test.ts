// The two generals: the handshake family the figure draws, and every rule of
// the small flooding model, checked against the theorem.

import { test } from "node:test";
import assert from "node:assert/strict";
import { chainRun, chainRuns, floodBruteForce, floodCensus, fullRule, verdict } from "../src/sim/im-generals.ts";

test("the chapter's example: four messages, the last one lost", () => {
  const { a, b } = fullRule(4);
  assert.deepEqual([a, b], [2, 2]);
  const r = chainRun(4, 4, a, b);
  // Messages 1, 2, 3 arrive: B has both of its messages, A only one of its two.
  assert.deepEqual([r.sent, r.delivered, r.aGot, r.bGot], [4, 3, 1, 2]);
  assert.equal(r.outcome, "onlyB");
  assert.deepEqual(chainRuns(4, a, b).map((x) => x.outcome), ["both", "neither", "neither", "neither", "onlyB"]);
});

test("with each general waiting for every message meant for it, only the loss of the last message splits them", () => {
  for (let k = 2; k <= 8; k++) {
    const { a, b } = fullRule(k);
    const v = verdict(k, a, b);
    assert.ok(v.attacksWhenAllArrive && v.quietWhenNothingArrives);
    assert.deepEqual(v.disagreements, [k]);
    // The one who attacks alone is the sender of the last message.
    assert.equal(chainRun(k, k, a, b).outcome, k % 2 === 1 ? "onlyA" : "onlyB");
  }
});

test("no threshold rule of the handshake meets all three requirements", () => {
  for (let k = 1; k <= 8; k++) {
    for (let a = 0; a <= k; a++) for (let b = 0; b <= k; b++) {
      const v = verdict(k, a, b);
      assert.ok(!(v.attacksWhenAllArrive && v.quietWhenNothingArrives && v.disagreements.length === 0), `k=${k} a=${a} b=${b}`);
    }
  }
});

test("flooding model, two rounds: of 4,096 rules, only 'never attack' meets N and C", () => {
  const c = floodCensus(2);
  assert.equal(c.historiesA.length, 6);
  assert.equal(c.historiesB.length, 6);
  assert.deepEqual(floodBruteForce(2), { rules: 4096, NC: 1, NCattackSomewhere: 0, NCL: 0 });
});

test("flooding model, up to four rounds: all histories are linked to the run in which everything is lost", () => {
  for (const H of [1, 2, 3, 4]) {
    const c = floodCensus(H);
    assert.equal(c.components, 1, `H=${H}`);
    assert.ok(c.sameComponent);
  }
  assert.deepEqual([3, 4].map((H) => floodCensus(H).historiesA.length), [22, 86]);
});

test("exercise exr-im-five: five messages, then B no longer waits for message 5", () => {
  // (1) theta_A = 2, theta_B = 3: only the loss of message 5 splits them, and A attacks alone.
  assert.deepEqual(fullRule(5), { a: 2, b: 3 });
  assert.deepEqual(chainRuns(5, 2, 3).map((r) => [r.aGot, r.bGot, r.outcome]), [
    [2, 3, "both"], [0, 0, "neither"], [0, 1, "neither"], [1, 1, "neither"], [1, 2, "neither"], [2, 2, "onlyA"],
  ]);
  // (2) theta_B = 2: message 5 no longer matters, and the split moves to message 4, where B attacks alone.
  const r = chainRuns(5, 2, 2);
  assert.equal(r[5].outcome, "both");
  assert.deepEqual(verdict(5, 2, 2).disagreements, [4]);
  assert.deepEqual([r[4].aGot, r[4].bGot, r[4].outcome], [1, 2, "onlyB"]);
});
