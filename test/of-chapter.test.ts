// Chapter 13 (zh/preference/13-order-fairness.md) against its simulation: the
// worked example's tables are read from the chapter and compared with the model,
// the counts the prose quotes are checked, the run of Melnyk et al.'s Algorithm 1
// on four cyclic rankings and the independence example are recomputed, and so are
// the exercises' answers.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CYCLIC, FIVE, KELKAR_ROUNDS, ONE, POMPE_STAMPS, TWO_THIRDS, arrivals, before, edges, linearizabilityPremise, median, outcome,
  parseOrders, receiveFair, receiveOrders, scc,
} from "../src/sim/order-fairness.ts";
import type { Ranking } from "../src/sim/voting.ts";
import blk, { type BlocksParams } from "../src/figures/of-blocks.ts";

const md = readFileSync(new URL("../zh/preference/13-order-fairness.md", import.meta.url), "utf8");

function block(id: string): string {
  const i = md.indexOf(`#${id} `);
  assert.ok(i >= 0, `no block #${id} in the chapter`);
  return md.slice(i, md.indexOf("\n:::", i));
}
function exercise(id: string): string {
  const i = md.indexOf(`#${id}}`);
  assert.ok(i >= 0, `no exercise #${id} in the chapter`);
  return md.slice(i, md.indexOf("\n:::\n:::", i));
}
const tables = (s: string) => s.split("\n\n")
  .map((t) => t.split("\n").filter((l) => l.startsWith("|")))
  .filter((ls) => ls.length > 2)
  .map((ls) => ls.slice(2).map((l) => l.slice(1, -1).split("|").map((c) => c.trim())));
const nums = (s: string) => s.split("、").map((x) => Number(x.replace(/^tx/, "")));

test("ex-of-cycle: arrivals, receive orders and pair counts are the model's", () => {
  const [arr, pairs] = tables(block("ex-of-cycle"));
  const a = arrivals(CYCLIC), o = receiveOrders(CYCLIC);
  assert.deepEqual(arr.map((r) => r[0]), ["1", "2", "3"]);
  arr.forEach((r, i) => {
    assert.deepEqual(r.slice(1, 4).map(Number), a[i]);
    assert.deepEqual(nums(r[4]), o[i].map((t) => t + 1));
  });
  const b = before(o);
  const nodes = ["1", "2", "3"];
  for (const [pair, who, count] of pairs) {
    const [x, y] = pair.split("、").map((s) => Number(s.slice(2)) - 1);
    assert.equal(Number(count), b[x][y], pair);
    const agree = o.map((r, i) => (r.indexOf(x) < r.indexOf(y) ? nodes[i] : "")).filter(Boolean).join("、");
    assert.equal(who, agree, pair);
  }
});

test("the delays the text states are the model's cyclic example", () => {
  assert.match(md, /所有链路的延迟都是 25 毫秒，只有 tx1 到节点 2、tx1 到节点 3、tx2 到节点 3 这三条是 50 毫秒/);
  assert.deepEqual(CYCLIC, [[25, 25, 25], [50, 25, 25], [50, 50, 25]]);
  // The counts over all delay settings are pinned in of-order.test.ts.
  assert.match(md, /\$4\^9 = 262\{,\}144\$ 种延迟设置里，有 14,400 种成环/);
});

test("ex-of-blocks: the three receive orders, the components and the output", () => {
  const b = block("ex-of-blocks");
  assert.match(b, /节点 1：tx1、tx2、tx3、tx4、tx5；节点 2：tx1、tx3、tx4、tx2、tx5；节点 3：tx1、tx4、tx2、tx3、tx5/);
  assert.equal(FIVE, "12345 13425 14235");
  const o = outcome(parseOrders(FIVE), TWO_THIRDS);
  assert.deepEqual(o.blocks, [[0], [1, 2, 3], [4]]);
  assert.match(b, /tx1 \| tx2 tx3 tx4 \| tx5/);
  const u = outcome(parseOrders(FIVE), ONE);
  assert.equal(u.blocks.length, 5);
});

// Step 4 of Algorithm 1 (arXiv version): propose ci > cj when it holds in at least n - f
// of the received rankings. With every node correct, every node receives every ranking.
const proposals = (orders: Ranking[], f: number) => before(orders).map((row) => row.map((c) => c >= orders.length - f));
// A set of pairs fits into one ranking exactly when it has no cycle.
const fitsOneRanking = (rel: boolean[][]) => scc(rel).every((c) => c.length === 1);
// Pareto validity when any f nodes may be Byzantine and run the protocol like correct ones:
// x must precede y whenever the nodes putting y first are at most f (and some node is left).
const forced = (orders: Ranking[], f: number) => before(orders).map((row, x) => row.map((c, y) => x !== y && orders.length - c <= f && c > 0));
// m candidates, the m rotations of 1..m, rotation k given to nodes k, k + m, ...
const rotations = (n: number, m: number): Ranking[] => Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, k) => (i + k) % m));

test("ex-of-four: Zhang et al.'s profile is Theorem 4.3's construction at n = 4; Algorithm 1's round has no valid step 9", () => {
  const n = 4, f = 1;
  // Kelkar et al.: node 1 receives tx1..txn; node i receives tx_i..tx_n, tx_1..tx_{i-1}.
  const kelkar = rotations(n, n);
  assert.deepEqual(kelkar, parseOrders("1234 2341 3412 4123"));
  const ex = block("ex-of-four");
  assert.match(ex, /\$c_1c_2c_3c_4\$、\$c_2c_3c_4c_1\$、\$c_3c_4c_1c_2\$、\$c_4c_1c_2c_3\$/);
  const b = before(kelkar);
  // Each pair c_i, c_{i+1} (mod 4) is put first by three nodes; the two chords are 2 to 2.
  for (let i = 0; i < n; i++) assert.equal(b[i][(i + 1) % n], 3);
  assert.deepEqual([b[0][2], b[2][0], b[1][3], b[3][1]], [2, 2, 2, 2]);
  assert.match(ex, /各在 3 个排序里，达到 \$n - f = 3\$/);
  assert.match(ex, /都是 2 比 2，不提议/);
  // Step 4: the four proposals; step 8: each arrives n = 4 >= f + 1 times, so all four are fixed.
  const p = proposals(kelkar, f);
  const four = p.flat().filter(Boolean).length;
  assert.equal(four, 4);
  assert.ok(p[0][1] && p[1][2] && p[2][3] && p[3][0]);
  assert.ok(n >= f + 1);
  assert.match(ex, /每个提议收到 4 次，不少于 \$f \+ 1 = 2\$/);
  // Lemma 1 holds: no three proposals form a cycle.
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) {
    assert.ok(!(p[x][y] && p[y][z] && p[z][x]));
  }
  // Step 9: no ranking holds all four fixed pairs.
  assert.equal(fitsOneRanking(p), false);
  // Any protocol: Pareto validity with one possible Byzantine node forces the same four pairs.
  assert.deepEqual(forced(kelkar, f), p);
  // Receive-order fairness at gamma = 3/4 asks for the same four precedences.
  assert.deepEqual(edges(kelkar, { num: 3, den: 4 }), p);
});

test("the note on the check of Algorithm 1 names the version read and this file", () => {
  assert.match(md, /本节读的是 arXiv 上的第 1 版（2018 年 3 月 7 日）/);
  assert.match(md, /那一版本书没有读到/);
  assert.match(md, /检查写在 `test\/of-chapter\.test\.ts` 里/);
});

test("the cyclic rotations break Pareto validity whenever m * f >= n, and three candidates never do under f < n/3", () => {
  for (const [n, f, m] of [[4, 1, 4], [5, 1, 5], [7, 2, 4], [8, 2, 4]]) {
    assert.ok(m * f >= n && 3 * f < n);
    const r = rotations(n, m);
    const req = forced(r, f);
    for (let i = 0; i < m; i++) assert.ok(req[i][(i + 1) % m], `${n} ${f} ${m}: c${i + 1} > c${((i + 1) % m) + 1}`);
    assert.equal(fitsOneRanking(req), false);
    assert.equal(fitsOneRanking(proposals(r, f)), false);
  }
  // m = 3 under f < n/3: the rotations of three candidates leave no forced cycle.
  for (let n = 4; n <= 9; n++) for (let f = 1; 3 * f < n; f++) assert.ok(fitsOneRanking(forced(rotations(n, 3), f)));
  assert.match(md, /这要求 \$mf \\ge n\$/);
});

test("ex-of-iia: swapping tx3 and tx4 at node 2 keeps every node's tx2/tx4 order but reverses the output", () => {
  const ex = block("ex-of-iia");
  const before0 = parseOrders(FIVE), after = parseOrders("12345 14325 14235");
  // Node 2's change is exactly the figure's click on its tx3.
  const B0 = Object.fromEntries(Object.entries(blk.params).map(([k, s]) => [k, (s as { default: unknown }).default])) as BlocksParams;
  const clicked = blk.pointer!(B0, { phase: "click", x: 0, y: 0, w: 660, target: "o:1:1" }) as BlocksParams;
  assert.equal(clicked.orders, "12345 14325 14235");
  assert.match(ex, /只让节点 2 交换 tx3 与 tx4，它的接收顺序变成 tx1、tx4、tx3、tx2、tx5/);
  // Every node orders tx2 and tx4 as before.
  const pos = (r: Ranking, t: number) => r.indexOf(t);
  before0.forEach((r, i) => assert.equal(pos(r, 1) < pos(r, 3), pos(after[i], 1) < pos(after[i], 3)));
  const o0 = outcome(before0, TWO_THIRDS), o1 = outcome(after, TWO_THIRDS);
  assert.ok(o0.log.indexOf(1) < o0.log.indexOf(3));
  assert.ok(o0.blocks.some((b) => b.includes(1) && b.includes(3)));
  assert.deepEqual(o1.log, [0, 3, 1, 2, 4]);
  assert.deepEqual(o1.blocks, [[0], [3], [1], [2], [4]]);
  assert.match(ex, /输出却是 tx1 \| tx4 \| tx2 \| tx3 \| tx5/);
});

test("tbl-of-median: both medians are 3 and 2, and the premise of ordering linearizability fails", () => {
  const t = tables(block("tbl-of-median"))[0];
  assert.deepEqual(t.find((r) => r[0] === "中位数")!.slice(1), ["3 与 2", "3 与 2"]);
  const { tx1, tx2, faulty } = KELKAR_ROUNDS;
  const s1 = tx1.map((x, i) => (i === faulty ? tx2[i] : x)), s2 = tx2.map((x, i) => (i === faulty ? tx1[i] : x));
  assert.deepEqual([median(s1), median(s2)], [3, 2]);
  assert.deepEqual([median(POMPE_STAMPS.c1), median(POMPE_STAMPS.c2)], [3, 2]);
  assert.match(md, /这里是 4 不早于 2、3 不早于 1/);
  assert.equal(Math.max(...tx1.filter((_, i) => i !== faulty)), 4);
  assert.equal(Math.min(...tx2.filter((_, i) => i !== faulty)), 2);
  const p = POMPE_STAMPS, q1 = p.c1.filter((_, i) => i !== p.faulty), q2 = p.c2.filter((_, i) => i !== p.faulty);
  assert.deepEqual([Math.max(...q1), Math.min(...q2)], [3, 1]);
  assert.equal(linearizabilityPremise(q1, q2), false);
});

test("exr-of-unanimous: no edge, output 1, 2, 3, and all six orders satisfy γ = 1", () => {
  const s = exercise("exr-of-unanimous");
  const orders = receiveOrders(CYCLIC);
  const o = outcome(orders, ONE);
  assert.ok(o.edges.every((row) => row.every((v) => !v)));
  assert.deepEqual(o.log, [0, 1, 2]);
  assert.match(s, /输出 tx1、tx2、tx3/);
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  assert.equal(perms.filter((p) => receiveFair(orders, ONE, p)).length, 6);
  assert.match(s, /六种顺序也全都满足/);
});

test("exr-of-resilience: the least n for each protocol", () => {
  const s = exercise("exr-of-resilience");
  const leastN = (f: number, num: number, den: number, factor: number) => {
    for (let n = 1; ; n++) if (n * (2 * num - den) > factor * f * den) return n;
  };
  assert.equal(leastN(1, 1, 1, 2), 3);
  assert.equal(leastN(1, 3, 4, 2), 5);
  assert.equal(leastN(1, 1, 1, 4), 5);
  assert.equal(leastN(1, 3, 4, 4), 9);
  assert.match(s, /\$\\gamma = 1\$ 时 \$n > 2\$，至少 3 个；\$\\gamma = 3\/4\$ 时 \$n > 4\$，至少 5 个/);
  assert.match(s, /\$\\gamma = 1\$ 时 \$n > 4\$，至少 5 个；\$\\gamma = 3\/4\$ 时 \$n > 8\$，至少 9 个/);
  assert.match(s, /Pompē 用 4 个/);
});

test("exr-of-median: medians before and after the swap, and the premise", () => {
  const s = exercise("exr-of-median");
  const { tx1, tx2, faulty } = KELKAR_ROUNDS;
  assert.deepEqual([median(tx1), median(tx2)], [2, 3]);
  assert.match(s, /1、1、2、4、4，中位数 2/);
  assert.match(s, /2、2、3、5、5，中位数 3/);
  assert.match(s, /1、1、3、4、4，中位数 3/);
  assert.match(s, /2、2、2、5、5，中位数 2/);
  const c1 = tx1.filter((_, i) => i !== faulty), c2 = tx2.filter((_, i) => i !== faulty);
  assert.equal(linearizabilityPremise(c1, c2), false);
});
