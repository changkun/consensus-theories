// Ben-Or's protocol at the level of single messages: the worked run of the
// chapter, safety over random schedules with crashes, and the phase counts of
// the splitting scheduler against their closed form.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FULL, WORKED, endChance, expectedPhasesSplit, init, parseScript, phasesSplit, randomScheduler, run,
  scriptedCoins, splitHolds, splitScheduler, workedRun, type Bit, type CoinFn, type World,
} from "../src/sim/ld-benor.ts";
import { rng } from "bookkit/figures/lib/random.ts";

const last = (ws: World[]) => ws[ws.length - 1];
const randomCoins = (r: () => number): CoinFn => () => (r() < 0.5 ? 0 : 1);
const alternating = (n: number) => Array.from({ length: n }, (_, i) => (i % 2) as Bit);

test("worked run: phase 1 splits, the coins agree, phase 2 decides 1", () => {
  const ws = workedRun();
  // After the reports of phase 1: process 1 proposes 0, processes 2 and 3 propose ?.
  const props = ws.slice(1, 7).flatMap((w) => w.notes).filter((n) => n.kind === "propose");
  assert.deepEqual(props.map((n) => n.kind === "propose" && [n.p, n.v]), [[1, 0], [2, "?"], [3, "?"]]);
  // Process 1 sees one 0 among its proposals: no decision, it adopts 0.
  const end1 = ws[8].notes.find((n) => n.kind === "end");
  assert.ok(end1 && end1.kind === "end" && end1.p === 1 && end1.decided === null && end1.x === 0 && !end1.coin);
  // Processes 2 and 3 see only ? and flip coins, both 1.
  assert.deepEqual(ws[12].procs.map((p) => p.coins), [[], [{ r: 1, v: 1 }], [{ r: 1, v: 1 }]]);
  const w = last(ws);
  assert.deepEqual(w.procs.map((p) => [p.decided, p.decidedIn]), [[1, 2], [1, 2], [1, 2]]);
  // 1 is a value some process started with (process 3).
  assert.deepEqual(w.procs.map((p) => p.input), WORKED.inputs);
  // The worked run delivers 24 of the messages sent; the rest are never waited for.
  assert.equal(ws.length - 1, 24);
});

test("worked run with the decision rule cut to one proposal: two values are decided", () => {
  const w = last(workedRun({ decideOn: "one" }));
  assert.deepEqual(w.procs.map((p) => [p.decided, p.decidedIn]), [[0, 1], [1, 2], [1, 2]]);
});

test("safety over random schedules with up to f crashes, and every run ends", () => {
  let runs = 0, phaseSum = 0;
  for (const [n, f] of [[3, 1], [4, 1], [5, 1], [5, 2], [6, 2], [7, 2], [7, 3]]) {
    const r = rng(1000 * n + f);
    for (let s = 0; s < 300; s++) {
      const inputs = Array.from({ length: n }, () => (r() < 0.5 ? 0 : 1) as Bit);
      const res = run(init(n, f, inputs), randomScheduler(r, 0.02), FULL, randomCoins(r));
      assert.ok(res.values.length <= 1, `n=${n} f=${f} seed ${s}: decided ${res.values}`);
      for (const v of res.values) assert.ok(inputs.includes(v), `n=${n} f=${f} seed ${s}: ${v} was nobody's input`);
      assert.notEqual(res.phases, null, `n=${n} f=${f} seed ${s}: no decision`);
      assert.ok(res.w.procs.filter((p) => !p.up).length <= f);
      runs++;
      phaseSum += res.phases!;
    }
  }
  assert.equal(runs, 2100);
  assert.equal(phaseSum, 7432);
});

test("the cut rule loses agreement on random schedules too", () => {
  let bad = 0;
  const r = rng(77);
  for (let s = 0; s < 2000; s++) {
    const inputs = Array.from({ length: 5 }, () => (r() < 0.5 ? 0 : 1) as Bit);
    const res = run(init(5, 2, inputs), randomScheduler(r, 0.02), { decideOn: "one" }, randomCoins(r));
    if (res.values.length > 1) bad++;
  }
  assert.equal(bad, 114);
});

test("splitting scheduler: the phase-level rule matches single messages for every coin outcome", () => {
  for (const [n, f] of [[3, 1], [4, 1], [5, 1], [5, 2], [6, 2], [7, 3]]) {
    const inputs = alternating(n);
    let ends = 0;
    for (let mask = 0; mask < 2 ** n; mask++) {
      const coins: Record<string, Bit> = {};
      for (let p = 1; p <= n; p++) { coins[`${p}:1`] = ((mask >> (p - 1)) & 1) as Bit; coins[`${p}:2`] = 0; coins[`${p}:3`] = 0; }
      const ones = Object.entries(coins).filter(([k, v]) => k.endsWith(":1") && v === 1).length;
      const res = run(init(n, f, inputs), splitScheduler, FULL, scriptedCoins(coins));
      const expected = splitHolds(n, f, ones) ? 3 : 2;
      assert.equal(res.phases, expected, `n=${n} f=${f} coins ${mask.toString(2)}`);
      if (expected === 2) ends++;
      // Without crashes the splitting scheduler leaves every process undecided in
      // phase 1 and makes all of them flip.
      assert.ok(res.w.procs.every((p) => p.coins.some((c) => c.r === 1)));
    }
    assert.equal(ends / 2 ** n, endChance(n, f), `n=${n} f=${f}`);
  }
  // With n = 2f + 1 a phase ends the run only if all n coins agree.
  assert.equal(endChance(7, 3), 2 / 2 ** 7);
  assert.equal(expectedPhasesSplit(11, 5), 1025);
});

test("splitting scheduler: message-level phase counts against the closed form", () => {
  const rows: Array<[number, number, number]> = [];
  for (const [n, f] of [[3, 1], [5, 1], [5, 2], [7, 2], [7, 3]]) {
    const r = rng(31 * n + f);
    let sum = 0;
    const S = 200;
    for (let s = 0; s < S; s++) {
      const res = run(init(n, f, alternating(n)), splitScheduler, FULL, randomCoins(r));
      assert.deepEqual(res.values.length, 1);
      sum += res.phases!;
    }
    rows.push([n, f, sum]);
    const mean = sum / S, want = expectedPhasesSplit(n, f);
    assert.ok(Math.abs(mean - want) / want < 0.2, `n=${n} f=${f}: mean ${mean} vs ${want}`);
  }
  assert.deepEqual(rows, [[3, 1, 1039], [5, 1, 674], [5, 2, 3178], [7, 2, 1767], [7, 3, 13830]]);
});

test("phase-level sampler agrees with the closed form", () => {
  for (const [n, f] of [[5, 2], [9, 4], [9, 2], [11, 5]]) {
    const r = rng(n * 7 + f);
    let sum = 0;
    const S = 4000;
    for (let s = 0; s < S; s++) sum += phasesSplit(n, f, alternating(n), r);
    const want = expectedPhasesSplit(n, f);
    assert.ok(Math.abs(sum / S - want) / want < 0.06, `n=${n} f=${f}: ${sum / S} vs ${want}`);
  }
});

test("the script parser refuses a message that is not in flight", () => {
  const w0 = init(3, 1, [0, 0, 1]);
  assert.throws(() => parseScript(w0, "P1:1>1", FULL, scriptedCoins({})));
});
