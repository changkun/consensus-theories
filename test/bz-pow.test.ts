// The longest-chain race of chapter 5: Nakamoto's table reproduced to the last
// printed digit, the exact race against his Poisson step, a block-by-block race
// against both formulas, and the withholding strategy against the chain-quality
// bound of Garay, Kiayias and Leonardos.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  adversarialBound, attackerBlocks, attackerSuccess, blocksNeeded, catchUp, exactRace, honestShareBound, raceTrials, shareOverSeeds, withholding,
} from "../src/sim/bz-pow.ts";

// Bitcoin paper, section 11, as printed.
const Q10: Array<[number, string]> = [
  [0, "1.0000000"], [1, "0.2045873"], [2, "0.0509779"], [3, "0.0131722"], [4, "0.0034552"], [5, "0.0009137"],
  [6, "0.0002428"], [7, "0.0000647"], [8, "0.0000173"], [9, "0.0000046"], [10, "0.0000012"],
];
const Q30: Array<[number, string]> = [
  [0, "1.0000000"], [5, "0.1773523"], [10, "0.0416605"], [15, "0.0101008"], [20, "0.0024804"], [25, "0.0006132"],
  [30, "0.0001522"], [35, "0.0000379"], [40, "0.0000095"], [45, "0.0000024"], [50, "0.0000006"],
];
const NEEDED: Array<[number, number]> = [[0.10, 5], [0.15, 8], [0.20, 11], [0.25, 15], [0.30, 24], [0.35, 41], [0.40, 89], [0.45, 340]];

test("Nakamoto's two tables, every printed value", () => {
  for (const [z, s] of Q10) assert.equal(attackerSuccess(0.1, z).toFixed(7), s, `q=0.1 z=${z}`);
  for (const [z, s] of Q30) assert.equal(attackerSuccess(0.3, z).toFixed(7), s, `q=0.3 z=${z}`);
});

test("Nakamoto's list of z for P < 0.1%", () => {
  for (const [q, z] of NEEDED) assert.equal(blocksNeeded(attackerSuccess, q), z, `q=${q}`);
});

test("catching up: the gambler's ruin probability", () => {
  assert.equal(catchUp(0.5, 10), 1);
  assert.equal(catchUp(0.6, 3), 1);
  assert.ok(Math.abs(catchUp(0.1, 1) - 1 / 9) < 1e-15);
  assert.ok(Math.abs(catchUp(0.25, 2) - 1 / 9) < 1e-15);
});

test("the exact race: its terms sum to one, and z = 1 gives 2 alpha", () => {
  // Attacker blocks before the z-th honest block: a probability distribution.
  for (const [a, z] of [[0.1, 5], [0.3, 20], [0.45, 50]]) {
    let s = 0;
    for (let k = 0; k < 4000; k++) s += attackerBlocks(a, z, k);
    assert.ok(Math.abs(s - 1) < 1e-9, `alpha=${a} z=${z} sum=${s}`);
  }
  // z = 1: the next block is honest (p) and the attacker must catch up from one
  // behind (q/p), or it is the attacker's (q) and the attacker is level: 2q.
  for (const a of [0.1, 0.2, 0.3]) assert.ok(Math.abs(exactRace(a, 1) - 2 * a) < 1e-12);
  assert.equal(exactRace(0.1, 1).toFixed(7), "0.2000000");
});

test("the exact race next to Nakamoto's Poisson step (the book's calculation)", () => {
  // Pinned values, printed in the chapter.
  const pin: Array<[number, number, string]> = [
    [0.1, 5, "0.0017818"], [0.1, 6, "0.0005914"], [0.1, 10, "0.0000079"],
    [0.3, 5, "0.1976173"], [0.3, 10, "0.0651067"], [0.3, 50, "0.0000311"],
  ];
  for (const [a, z, s] of pin) assert.equal(exactRace(a, z).toFixed(7), s, `alpha=${a} z=${z}`);
  // At each depth Nakamoto's list gives, the exact race is still above 0.1%.
  for (const [q, z] of NEEDED) {
    assert.ok(exactRace(q, z) > 0.001, `alpha=${q} z=${z}: ${exactRace(q, z)}`);
    assert.ok(exactRace(q, z) > attackerSuccess(q, z), `alpha=${q} z=${z}`);
  }
  // And it needs more blocks for the same risk.
  const exact = NEEDED.map(([q]) => blocksNeeded(exactRace, q));
  assert.deepEqual(exact, [6, 9, 13, 20, 32, 58, 133, 539]);
});

test("block by block, the race agrees with the exact formula and with (q/p)^z", () => {
  // z = 0: only the catch-up part runs, and it starts level: always a win.
  assert.equal(raceTrials(0.3, 0, 1000, 1), 1);
  const cases: Array<[number, number]> = [[0.1, 2], [0.2, 3], [0.3, 5], [0.3, 10]];
  for (const [a, z] of cases) {
    const trials = 40000;
    const sim = raceTrials(a, z, trials, 17 + z);
    const ex = exactRace(a, z);
    const se = Math.sqrt((ex * (1 - ex)) / trials);
    assert.ok(Math.abs(sim - ex) < 4 * se, `alpha=${a} z=${z}: sim ${sim} exact ${ex}`);
  }
  // With the merchant's wait removed (the attacker starts z behind), the race
  // is the gambler's ruin.
  for (const [a, z] of [[0.2, 1], [0.3, 3], [0.4, 5]]) {
    const trials = 40000;
    const sim = raceTrials(a, z, trials, 29 + z, false);
    const ex = catchUp(a, z);
    const se = Math.sqrt((ex * (1 - ex)) / trials);
    assert.ok(Math.abs(sim - ex) < 4 * se + 1e-4, `alpha=${a} z=${z}: sim ${sim} catch-up ${ex}`);
  }
});

test("withholding: the adversary's share of the chain approaches alpha / (1 - alpha)", () => {
  for (const a of [0.1, 0.2, 1 / 3, 0.4]) {
    const r = withholding(a, 200000, 7);
    assert.ok(Math.abs(r.adversarialShare - adversarialBound(a)) < 0.01, `alpha=${a}: ${r.adversarialShare}`);
    // Every adversarial block not still hidden replaced an honest one.
    const advFound = r.blocks.filter((b) => b.by === "a").length;
    const honestFound = r.blocks.length - advFound;
    assert.equal(r.chain.length, honestFound);
    assert.equal(r.chain.filter((b) => b.by === "a").length, advFound - r.hidden);
  }
  // A third of the hashing power, half the blocks.
  assert.ok(Math.abs(adversarialBound(1 / 3) - 0.5) < 1e-12);
  assert.ok(Math.abs(honestShareBound(0.25) - 2 / 3) < 1e-12);
});

test("withholding: heights are consecutive and each orphaned block lost a tie", () => {
  const r = withholding(0.3, 300, 3);
  r.chain.forEach((b, i) => assert.equal(b.height, i));
  for (const b of r.blocks) {
    if (b.by === "h" && !b.inChain) assert.equal(r.chain[b.height].by, "a");
  }
});

test("exercise: Nakamoto's P for q = 0.1, z = 1 by hand", () => {
  // lambda = 1/9; P = 1 - e^-lambda (1 - 1/9) = 1 - (8/9) e^(-1/9).
  const byHand = 1 - (8 / 9) * Math.exp(-1 / 9);
  assert.equal(byHand.toFixed(7), "0.2045873");
});

test("withholding over 100 seeds at alpha = 30%, 20,000 blocks each: the numbers the chapter quotes", () => {
  const s = shareOverSeeds(0.3, 20000, 100);
  assert.deepEqual([s.mean, s.min, s.max].map((v) => (v * 100).toFixed(1)), ["42.9", "41.0", "44.8"]);
  assert.equal((adversarialBound(0.3) * 100).toFixed(1), "42.9");
  // In every run the chain is as long as the number of honest blocks found:
  // each released block replaces an honest block at the same height.
  const r = withholding(0.3, 20000, 1);
  assert.equal(r.chain.length, r.blocks.filter((b) => b.by === "h").length);
});

test("exercise: waiting one block at alpha = 0.1 without the Poisson step gives 2 alpha", () => {
  assert.equal(exactRace(0.1, 1).toFixed(7), "0.2000000");
  assert.ok(attackerSuccess(0.1, 1) > exactRace(0.1, 1));
  // At alpha = 0.1, z = 5: the exact value is close to twice Nakamoto's; the
  // ratio grows with z, to about 53 at alpha = 0.3, z = 50.
  const ratio = exactRace(0.1, 5) / attackerSuccess(0.1, 5);
  assert.ok(ratio > 1.9 && ratio < 2, String(ratio));
  assert.equal(Math.round(exactRace(0.3, 50) / attackerSuccess(0.3, 50)), 53);
  // At z = 0 the two are equal (both 1).
  assert.equal(exactRace(0.3, 0), attackerSuccess(0.3, 0));
});
