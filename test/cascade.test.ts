// Information cascades (src/sim/cascade.ts): the Bayesian trace against the
// counting shortcut, the probabilities of each cascade against
// Bikhchandani, Hirshleifer and Welch's eq. (3) and against a full
// enumeration, and every number the chapter quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bhwEq3, breakThreshold, breaksCascade, cascadeProbs, cascadeProbsByEnumeration, EXAMPLE, independentMajority,
  sequentialVerdict, simulate, trace, traceByCount, wrongCascadeLimit, type Action, type Signal,
} from "../src/sim/cascade.ts";

const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} vs ${b}`);
const r3 = (x: number) => Math.round(x * 1000) / 1000;

test("the worked example: q = 0.7, signals H H L L L, coin rule", () => {
  const t = trace(EXAMPLE.signals, EXAMPLE.q, "coin");
  assert.deepEqual(t.map((s) => s.action), ["A", "A", "A", "A", "A"]);
  assert.ok(t.every((s) => !s.tie), "the default example has no tie");
  near(t[0].posterior, 0.7);
  near(t[1].posterior, 49 / 58); // 0.845
  assert.equal(r3(t[1].posterior), 0.845);
  // public belief after two adoptions: q(1+q) / (q(1+q) + (1-q)(2-q)) = 119/158
  near(t[1].publicAfter, 119 / 158);
  assert.equal(r3(t[1].publicAfter), 0.753);
  // person 3 with L: (1+q)/3 = 17/30
  near(t[2].posterior, (1 + 0.7) / 3);
  assert.equal(r3(t[2].posterior), 0.567);
  assert.deepEqual(t.map((s) => s.cascade), [null, null, "up", "up", "up"]);
  // in a cascade the public belief stops moving
  near(t[4].publicAfter, 119 / 158);
  // three of the five signals point the right way (V = 0), yet all adopt
  assert.equal(EXAMPLE.v, 0);
  assert.equal(EXAMPLE.signals.filter((s) => s === "L").length, 3);
});

test("under the own-signal rule the same signals give the same actions, with a higher public belief", () => {
  const t = trace(EXAMPLE.signals, EXAMPLE.q, "own");
  assert.deepEqual(t.map((s) => s.action), ["A", "A", "A", "A", "A"]);
  near(t[1].publicAfter, 49 / 58);
  near(t[2].posterior, 0.7);
});

test("a tie: H then L. The coin decides under the 1992 rule; her own signal under the 2024 rule", () => {
  const c = trace(["H", "L", "L"], 0.7, "coin", "A");
  assert.ok(c[1].tie);
  assert.equal(c[1].action, "A");
  near(c[1].publicAfter, prob(7 / 3 * 1.7 / 1.3));
  assert.equal(c[2].cascade, "up"); // the coin's adoption counts as a second adoption
  const c2 = trace(["H", "L", "L"], 0.7, "coin", "R");
  near(c2[1].publicAfter, 0.5); // back to the start
  assert.equal(c2[2].cascade, null);
  const o = trace(["H", "L", "L"], 0.7, "own");
  assert.equal(o[1].action, "R");
  near(o[1].publicAfter, 0.5);
});
const prob = (r: number) => r / (1 + r);

test("the Bayesian trace and the count of adopters minus rejecters choose the same actions", () => {
  for (const q of [0.55, 0.6, 0.7, 0.85, 0.95]) {
    for (let n = 1; n <= 9; n++) {
      for (let mask = 0; mask < 1 << n; mask++) {
        const sig: Signal[] = Array.from({ length: n }, (_, i) => (mask & (1 << i) ? "H" : "L"));
        for (const coins of ["A", "R", ["A", "R"], ["R", "A"]] as (Action | Action[])[]) {
          assert.deepEqual(trace(sig, q, "coin", coins).map((s) => s.action), traceByCount(sig, "coin", coins));
        }
        assert.deepEqual(trace(sig, q, "own").map((s) => s.action), traceByCount(sig, "own"));
      }
    }
  }
});

test("eq. (3) of the 1992 paper for even n, and a full enumeration for every n", () => {
  for (const q of [0.51, 0.6, 0.7, 0.8, 0.9, 0.99]) {
    for (let n = 1; n <= 12; n++) {
      const chain = cascadeProbs(q, n, "coin");
      const all = cascadeProbsByEnumeration(q, n, "coin");
      near(chain.up, all.up); near(chain.none, all.none); near(chain.down, all.down);
      if (n % 2 === 0) {
        const eq = bhwEq3(q, n);
        near(chain.up, eq.up); near(chain.none, eq.none); near(chain.down, eq.down);
      }
      const own = cascadeProbs(q, n, "own"), ownAll = cascadeProbsByEnumeration(q, n, "own");
      near(own.down, ownAll.down); near(own.up, ownAll.up);
      // by symmetry, the wrong cascade given V = 0 is the up cascade
      near(cascadeProbs(q, n, "coin", 0).up, chain.down);
    }
  }
  // eq. (2): after two people, given V = 1
  const q = 0.7, two = cascadeProbs(q, 2, "coin");
  near(two.up, (q * (q + 1)) / 2); near(two.none, q * (1 - q)); near(two.down, ((q - 2) * (q - 1)) / 2);
});

test("an odd n adds nothing: no one is in a cascade after an odd number unless she was after the even number before", () => {
  for (const q of [0.6, 0.7, 0.9]) for (const n of [1, 3, 5, 7]) {
    const a = cascadeProbs(q, n, "coin"), b = cascadeProbs(q, n - 1, "coin");
    near(a.down, b.down); near(a.up, b.up);
  }
});

test("the probability of the wrong cascade for a long line", () => {
  const coin = [0.6, 0.7, 0.8, 0.9].map((q) => r3(wrongCascadeLimit(q, "coin")));
  assert.deepEqual(coin, [0.368, 0.247, 0.143, 0.06]);
  const own = [0.6, 0.7, 0.8, 0.9].map((q) => r3(wrongCascadeLimit(q, "own")));
  assert.deepEqual(own, [0.308, 0.155, 0.059, 0.012]);
  // the 2024 survey's footnote 9: the correct cascade has probability q^2 / (q^2 + (1 - q)^2)
  for (const q of [0.6, 0.7, 0.9]) near(1 - wrongCascadeLimit(q, "own"), q * q / (q * q + (1 - q) ** 2), 1e-12);
  for (const q of [0.55, 0.7, 0.9]) {
    near(cascadeProbs(q, 200, "coin").down, wrongCascadeLimit(q, "coin"), 1e-9);
    near(cascadeProbs(q, 200, "own").down, wrongCascadeLimit(q, "own"), 1e-9);
  }
  // it falls as q rises
  let prev = 1;
  for (let q = 0.51; q < 1; q += 0.01) { const w = wrongCascadeLimit(q, "coin"); assert.ok(w < prev); prev = w; }
  near(wrongCascadeLimit(0.5 + 1e-9, "coin"), 0.5, 1e-6);
});

test("seeded runs agree with the exact probability (10,000 lines of 20 people, q = 0.7)", () => {
  const s = simulate(0.7, 20, "coin", 10000, 1);
  assert.deepEqual(s, { up: 7529, none: 0, down: 2471, runs: 10000 });
  const exact = cascadeProbs(0.7, 20, "coin").down; // 0.2468
  assert.ok(Math.abs(s.down / s.runs - exact) < 0.01);
});

test("fragility: one public signal L after two adoptions", () => {
  near(breakThreshold(0.7, "coin"), 1.7 / 3);
  assert.equal(r3(breakThreshold(0.7, "coin")), 0.567);
  assert.equal(breaksCascade(0.7, 0.56, "coin"), false);
  assert.equal(breaksCascade(0.7, 0.57, "coin"), true);
  assert.equal(breaksCascade(0.7, 0.69, "own"), false);
  assert.equal(breaksCascade(0.7, 0.7, "own"), true);
  // the upper limits: above them the public L alone makes the next person reject
  // (833/950 under the coin rule; q^3 / (q^3 + (1-q)^3) = 0.343/0.37 under the own rule, exercise 16.1 (3))
  assert.equal(breaksCascade(0.7, 833 / 950 - 1e-6, "coin"), true);
  assert.equal(breaksCascade(0.7, 833 / 950 + 1e-6, "coin"), false);
  assert.equal(r3(833 / 950), 0.877);
  const ownUpper = 0.7 ** 3 / (0.7 ** 3 + 0.3 ** 3);
  assert.equal(breaksCascade(0.7, ownUpper - 1e-6, "own"), true);
  assert.equal(breaksCascade(0.7, ownUpper + 1e-6, "own"), false);
  assert.equal(r3(ownUpper), 0.927);
  for (const q of [0.55, 0.6, 0.7, 0.8, 0.95]) {
    // under the coin rule a public signal weaker than a private one suffices
    assert.ok(breakThreshold(q, "coin") < q);
    assert.equal(breaksCascade(q, breakThreshold(q, "coin") + 1e-6, "coin"), true);
    assert.equal(breaksCascade(q, breakThreshold(q, "coin") - 1e-6, "coin"), false);
  }
  // with a public L of accuracy 0.7: the next person with L rejects, with H adopts
  const lambda = (7 / 3) * (1.7 / 1.3) * (3 / 7);
  assert.equal(r3(prob(lambda)), 0.567);
  assert.ok(prob(lambda * 3 / 7) < 0.5);
  assert.equal(r3(lambda * 3 / 7), 0.56);
  assert.ok(prob(lambda * 7 / 3) > 0.5);
  // too strong a public L is a cascade of its own: above 0.877 she rejects whatever her signal
  assert.equal(breaksCascade(0.7, 0.87, "coin"), true);
  assert.equal(breaksCascade(0.7, 0.88, "coin"), false);
  const hi = (7 / 3) * (17 / 13) * (7 / 3); // public ratio after two adoptions, times her H
  assert.equal(r3(hi / (1 + hi)), 0.877);
});

test("the Moot case: five maintainers, q = 0.7, in turn or before reading", () => {
  const five = [0.7, 0.7, 0.7, 0.7, 0.7];
  const coin = sequentialVerdict(five, "coin"), own = sequentialVerdict(five, "own");
  assert.equal(r3(coin.majorityRight), 0.751);
  near(coin.majorityRight, coin.lastRight); // the majority of the five is the fifth's action
  assert.equal(r3(own.majorityRight), 0.819);
  assert.equal(r3(independentMajority(five)), 0.837);
  near(coin.wrongCascade, cascadeProbs(0.7, 4, "coin").down);
  // a senior maintainer whose check is right with probability 0.72
  const first = sequentialVerdict([0.72, 0.7, 0.7, 0.7, 0.7], "coin");
  const last = sequentialVerdict([0.7, 0.7, 0.7, 0.7, 0.72], "coin");
  assert.equal(r3(first.majorityRight), 0.72); // everyone follows her
  assert.equal(r3(last.majorityRight), 0.752);
  // under the own-signal rule she still leads everyone when first (no tie arises), and gives 0.823 when last
  assert.equal(r3(sequentialVerdict([0.72, 0.7, 0.7, 0.7, 0.7], "own").majorityRight), 0.72);
  assert.equal(r3(sequentialVerdict([0.7, 0.7, 0.7, 0.7, 0.72], "own").majorityRight), 0.823);
  assert.equal(r3(independentMajority([0.72, 0.7, 0.7, 0.7, 0.7])), 0.842);
  const t = trace(["H", "L", "L", "L", "L"], [0.72, 0.7, 0.7, 0.7, 0.7], "coin");
  assert.deepEqual(t.map((s) => s.cascade), [null, "up", "up", "up", "up"]);
  // the paper's Result 1: if the first is slightly less precise, later people do better
  const lower = sequentialVerdict([0.68, 0.7, 0.7, 0.7, 0.7], "coin");
  assert.ok(lower.lastRight > first.lastRight);
});
