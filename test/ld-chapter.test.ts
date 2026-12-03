// Chapter 6 (zh/coordination/06-leaders.md) against its simulations: the
// tables of the worked examples are read from the chapter and compared with
// the runs they describe, and the numbers of the exercises' solutions are
// recomputed.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FULL, endChance, expectedPhasesSplit, init, randomScheduler, run, workedRun, type Bit } from "../src/sim/ld-benor.ts";
import { WORKED, count, interact, replay, runAAE, start, type Token } from "../src/sim/ld-sampling.ts";
import { rng } from "bookkit/figures/lib/random.ts";
import { omegaFrom, toW, wFrom } from "../src/sim/ld-omega.ts";

const md = readFileSync(new URL("../zh/coordination/06-leaders.md", import.meta.url), "utf8");

// The fenced div that starts with the attribute #id, up to its closing ":::".
function block(id: string): string {
  const i = md.indexOf(`#${id} `);
  assert.ok(i >= 0, `no block #${id} in the chapter`);
  return md.slice(i, md.indexOf("\n:::", i));
}
// An exercise with its solution, which holds a fenced div of its own.
function exercise(id: string): string {
  const i = md.indexOf(`#${id} `);
  assert.ok(i >= 0, `no exercise #${id} in the chapter`);
  return md.slice(i, md.indexOf("\n:::\n:::", i));
}
// The body rows of the first table in that block, as trimmed cells.
function table(id: string): string[][] {
  return block(id).split("\n").filter((l) => l.startsWith("|")).slice(2).map((l) => l.slice(1, -1).split("|").map((c) => c.trim()));
}

test("ex-ld-benor: each row is the state of the worked run after its last step", () => {
  const rows = table("ex-ld-benor");
  const ws = workedRun();
  let prev = 0;
  for (const r of rows) {
    const [a, b] = r[0].split(" 至 ").map(Number);
    assert.equal(a, prev + 1, `rows cover the steps in order (${r[0]})`);
    prev = b;
    const cells = ws[b].procs.map((p) => (p.decided === null ? `${p.x}` : `${p.decided} 已决定`));
    assert.deepEqual(r.slice(2), cells, `after step ${b}`);
  }
  assert.equal(prev, ws.length - 1);
});

test("ex-ld-omega: suspects are Theorem 1's transformation; Ω and 𝒲 hold from the last row, not before", () => {
  const rows = table("ex-ld-omega");
  assert.deepEqual(rows.map((r) => r[0]), ["1", "2", "3", "4 及以后"]);
  const trust: Array<Array<number | null>> = [];
  const suspects: Array<Array<number[] | null>> = [];
  for (const r of rows) {
    const cells = r.slice(2);
    trust.push(cells.map((c) => (c === "×" ? null : Number(c.split(" / ")[0]))));
    suspects.push(cells.map((c) => (c === "×" ? null : c.split(" / ")[1].split("、").map(Number))));
    cells.forEach((c, i) => {
      if (c !== "×") assert.deepEqual(suspects.at(-1)![i], toW(3, trust.at(-1)![i]!), `row ${r[0]}, process ${i + 1}`);
    });
  }
  // Process 3 crashes at moment 2 and has no output after.
  assert.deepEqual(trust.map((t) => t[2] === null), [false, true, true, true]);
  const last = rows.length - 1;
  assert.equal(omegaFrom(trust, [1, 2]), last);
  assert.equal(wFrom(suspects, [1, 2], [3]), last);
  // Process 1 is correct and suspected by both correct processes in the last row.
  assert.ok(suspects[last][0]!.includes(1) && suspects[last][1]!.includes(1));
});

test("ex-ld-aae: each row is the population after that meeting", () => {
  const rows = table("ex-ld-aae");
  const meetings = rows.slice(1).map((r) => r[1].match(/^(\d+) → (\d+)/)!.slice(1).join(">"));
  assert.equal(meetings.join(" "), WORKED.log);
  const ts = replay(start(WORKED.x, WORKED.y), WORKED.log);
  const shown = (t: Token) => (t === "e" ? "空" : t);
  rows.forEach((r, k) => assert.deepEqual(r.slice(2), ts[k].map(shown), `meeting ${r[0]}`));
});

test("tbl-ld-aae: majority wins out of 1,000 runs, and the even split's convergence time", () => {
  const lines = block("tbl-ld-aae").split("\n").filter((l) => l.startsWith("|"));
  const margins = lines[0].slice(1, -1).split("|").map((c) => c.trim()).slice(1).map(Number);
  const wins = table("tbl-ld-aae")[0];
  const got = margins.map((m) => {
    const r = rng(1000 + m);
    let w = 0;
    for (let s = 0; s < 1000; s++) if (runAAE((1000 + m) / 2, (1000 - m) / 2, r).winner === "x") w++;
    return String(w);
  });
  assert.deepEqual(wins.slice(1), got);
  // The prose: 400 runs from 500 x and 500 y average 20,703 meetings, 3.0 n ln n.
  const r = rng(1000);
  let sum = 0;
  for (let s = 0; s < 400; s++) sum += runAAE(500, 500, r).steps;
  assert.equal(Math.round(sum / 400), 20703);
  assert.match(md, /400 次运行平均 20,703 步/);
  assert.equal((sum / 400 / 1000 / Math.log(1000)).toFixed(1), "3.0");
});

test("the prose quotes the simulation results pinned in ld-benor, ld-figures and ld-sampling", () => {
  assert.match(md, /2,000 次运行中有 114 次决定了两个值/);
  assert.match(md, /2,100 次运行都只决定了一个值/);
  assert.match(md, /拆分调度下平均 1,043 轮，随机调度下平均 11\.5 轮/);
  assert.match(md, /期望降到 2\.8 轮，60 个种子的平均是 2\.9 轮/);
  assert.match(md, /开始时 55 个 x、45 个 y，每一步随机挑一个节点询问，各运行 200 次/);
  assert.match(md, /全部变成 x 的次数：\$k = 5\$、\$s = 3\$ 时 155 次，\$k = 5\$、\$s = 4\$ 时 186 次，\$k = 10\$、\$s = 8\$ 时 197 次/);
});

test("a scheduler that picks the pairs can keep the three-state protocol from converging", () => {
  // x, y, blank, blank: x meets a blank, then y meets that new x.
  const ts0 = start(1, 1, 2);
  const ts1 = interact(ts0, 0, 2);
  assert.deepEqual(ts1, ["x", "y", "x", "e"]);
  assert.deepEqual(interact(ts1, 1, 2), ts0);
});

test("exr-ld-same: with equal inputs every correct process decides in phase 1, whatever the schedule", () => {
  assert.match(exercise("exr-ld-same"), /第 1 轮之后才决定/);
  let runs = 0;
  for (const [n, f] of [[3, 1], [4, 1], [5, 1], [5, 2], [6, 2], [7, 2], [7, 3]]) {
    const r = rng(500 * n + f);
    for (let s = 0; s < 100; s++) {
      const v = (s % 2) as Bit;
      const res = run(init(n, f, Array(n).fill(v)), randomScheduler(r, 0.05), FULL, () => (r() < 0.5 ? 0 : 1));
      for (const p of res.w.procs.filter((p) => p.up)) assert.deepEqual([p.decided, p.decidedIn], [v, 1]);
      runs++;
    }
  }
  assert.equal(runs, 700);
});

test("exr-ld-split: the end chances and expected phases for n = 5", () => {
  const sol = exercise("exr-ld-split");
  assert.equal(endChance(5, 2), 1 / 16);
  assert.equal(expectedPhasesSplit(5, 2), 17);
  assert.equal(endChance(5, 1), 3 / 8);
  assert.ok(Math.abs(expectedPhasesSplit(5, 1) - 11 / 3) < 1e-12);
  assert.match(sol, /1 \+ 16 = 17/);
  assert.match(sol, /12\/32 = 3\/8/);
  assert.match(sol, /11\/3/);
  // Both splits hold at the start: the rarer input value is held by 2 of 5.
  assert.match(sol, /较少的值有 2 个/);
});

test("exr-ld-aae: fewest meetings from three x and two y to all y and to all x", () => {
  // Breadth-first search over the 3^5 populations.
  const enc = (ts: Token[]) => ts.join("");
  const dist = new Map<string, number>([[enc(start(3, 2)), 0]]);
  let frontier = [start(3, 2)];
  while (frontier.length) {
    const next: Token[][] = [];
    for (const ts of frontier) for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      if (i === j) continue;
      const u = interact(ts, i, j);
      if (!dist.has(enc(u))) { dist.set(enc(u), dist.get(enc(ts))! + 1); next.push(u); }
    }
    frontier = next;
  }
  assert.equal(dist.get("yyyyy"), 6);
  assert.equal(dist.get("xxxxx"), 4);
  // The solution's sequence: agent 4 initiates with 1, 1, 2, 2, 3, 3.
  const seq = "4>1 4>1 4>2 4>2 4>3 4>3";
  assert.equal(replay(start(3, 2), seq).at(-1)!.join(""), "yyyyy");
  const sol = exercise("exr-ld-aae");
  assert.match(sol, /至少 6 次/);
  assert.match(sol, /至少 4 次/);
  assert.equal(count(start(3, 2)).x, 3);
});
