// The leaderless sampling protocols of the chapter on leaders: the three-state
// approximate majority protocol and Slush. The table and the worked example
// are checked exactly; convergence statistics are pinned as counts.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  WORKED, count, interact, meet, pair, query, replay, runAAE, runSlush, sample, settled, start, type Token,
} from "../src/sim/ld-sampling.ts";
import { rng } from "bookkit/figures/lib/random.ts";

test("the transition table of Angluin, Aspnes and Eisenstat", () => {
  // Rows: initiator x, blank, y; columns: responder x, blank, y.
  const order: Token[] = ["x", "e", "y"];
  const table = order.map((a) => order.map((b) => meet(a, b)).join(""));
  assert.deepEqual(table, ["xxe", "xey", "eyy"]);
});

test("the worked example: five agents reach all x in six meetings", () => {
  const ts = replay(start(WORKED.x, WORKED.y), WORKED.log).map((t) => t.join(""));
  assert.deepEqual(ts, ["xxxyy", "xxxey", "xexey", "xxxey", "xxxee", "xxxxe", "xxxxx"]);
});

test("all-x, all-y and all-blank configurations never change", () => {
  const r = rng(5);
  for (const ts0 of [start(6, 0), start(0, 6), start(0, 0, 6)]) {
    let ts = ts0;
    for (let s = 0; s < 200; s++) { const [i, j] = pair(6, r); ts = interact(ts, i, j); }
    assert.deepEqual(ts, ts0);
  }
});

test("ordered pairs are uniform over the n(n - 1) choices", () => {
  const r = rng(9);
  const seen = new Map<string, number>();
  for (let s = 0; s < 60000; s++) { const [i, j] = pair(4, r); assert.notEqual(i, j); seen.set(`${i}${j}`, (seen.get(`${i}${j}`) ?? 0) + 1); }
  assert.equal(seen.size, 12);
  for (const c of seen.values()) assert.ok(Math.abs(c - 5000) < 300);
});

test("the count-level run matches agent-level meetings", () => {
  const n = 20, S = 3000;
  const r1 = rng(11), r2 = rng(12);
  let a = 0, b = 0;
  for (let s = 0; s < S; s++) {
    let ts = start(11, 9), steps = 0;
    while (!settled(count(ts), n)) { const [i, j] = pair(n, r1); ts = interact(ts, i, j); steps++; }
    a += steps;
    b += runAAE(11, 9, r2).steps;
  }
  assert.ok(Math.abs(a - b) / a < 0.05, `${a / S} vs ${b / S}`);
});

test("from an even split, convergence takes about 3 n ln n meetings", () => {
  const rows: Array<[number, number]> = [];
  for (const n of [100, 1000]) {
    const r = rng(n);
    let sum = 0;
    for (let s = 0; s < 400; s++) {
      const res = runAAE(n / 2, n / 2, r);
      assert.notEqual(res.winner, null);
      sum += res.steps;
    }
    rows.push([n, sum]);
    const perLn = sum / 400 / n / Math.log(n);
    assert.ok(perLn > 2.5 && perLn < 3.5, `n=${n}: ${perLn}`);
  }
  // n = 1000: 8,281,358 meetings over 400 runs, 20.7 units of parallel time each.
  assert.deepEqual(rows, [[100, 576939], [1000, 8281358]]);
});

test("the initial majority wins more often as the margin grows", () => {
  const wins: number[] = [];
  for (const margin of [0, 30, 100]) {
    const r = rng(1000 + margin);
    let w = 0;
    for (let s = 0; s < 1000; s++) if (runAAE((1000 + margin) / 2, (1000 - margin) / 2, r).winner === "x") w++;
    wins.push(w);
  }
  assert.deepEqual(wins, [488, 814, 998]);
});

test("Slush: a node takes a color only when alpha of its k answers name it", () => {
  const cs = ["x", "x", "y", "y", "y", "x"] as const;
  assert.equal(query([...cs], 0, [1, 2, 3], 2), "y");
  assert.equal(query([...cs], 0, [1, 2, 5], 3), "x");
  assert.equal(query([...cs], 2, [0, 1, 3], 3), "y"); // two x, one y: no color reaches 3
  const r = rng(3);
  for (let s = 0; s < 500; s++) {
    const peers = sample(10, 4, 5, r);
    assert.equal(new Set(peers).size, 5);
    assert.ok(!peers.includes(4));
  }
  assert.throws(() => runSlush(5, 5, 4, 2, r));
});

test("Slush from 55 x and 45 y: queries until all nodes agree", () => {
  const rows: Array<[number, number, number, number]> = [];
  for (const [k, alpha] of [[5, 3], [5, 4], [10, 8]]) {
    const r = rng(k * 10 + alpha);
    let steps = 0, x = 0;
    for (let s = 0; s < 200; s++) {
      const res = runSlush(55, 45, k, alpha, r);
      assert.notEqual(res.winner, null);
      steps += res.steps;
      if (res.winner === "x") x++;
    }
    rows.push([k, alpha, steps, x]);
  }
  assert.deepEqual(rows, [[5, 3, 124949, 155], [5, 4, 127450, 186], [10, 8, 142837, 197]]);
});
