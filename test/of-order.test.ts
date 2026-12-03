// The bridge chapter's receive-order model: receive orders from link delays, the
// majority relation on them through voting.ts, and blocks as strongly connected
// components. The tests build the chapter's cyclic and acyclic examples, check
// the blocks against an independent reachability computation over every delay
// setting of the three-node example, and fix every number the text and the
// exercises quote.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ACYCLIC, CYCLIC, DELAYS, FIVE, KELKAR_ROUNDS, MAX_TX, ONE, POMPE_STAMPS, SEND_GAP, TWO_THIRDS,
  arrivals, blockFair, blocks, edges, formatOrders, fromDelays, linearizabilityPremise, median, outcome,
  parseOrders, profileOf, receiveFair, receiveOrders, scc, threshold, type Gamma,
} from "../src/sim/order-fairness.ts";
import { cycle, majorityComponents } from "../src/sim/voting.ts";
import { rng } from "bookkit/figures/lib/random.ts";

// Components by brute force: x and y share one when each reaches the other.
function reachComponents(adj: boolean[][]): number[][] {
  const m = adj.length, r = adj.map((row, x) => row.map((v, y) => v || x === y));
  for (let k = 0; k < m; k++) for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (r[i][k] && r[k][j]) r[i][j] = true;
  const seen = new Set<number>(), out: number[][] = [];
  for (let x = 0; x < m; x++) {
    if (seen.has(x)) continue;
    const c = [...Array(m).keys()].filter((y) => r[x][y] && r[y][x]);
    c.forEach((y) => seen.add(y));
    out.push(c);
  }
  return out;
}
const canon = (cs: number[][]) => cs.map((c) => [...c].sort((a, b) => a - b).join(",")).sort();

test("the constants keep arrivals at one node apart for up to five transactions", () => {
  for (let i = 1; i < MAX_TX; i++) {
    for (const d1 of DELAYS) for (const d2 of DELAYS) assert.notEqual(i * SEND_GAP, d2 - d1, `gap ${i} vs ${d1},${d2}`);
  }
});

test("the cyclic example: Kelkar et al.'s receive orders, a cycle and one block", () => {
  assert.deepEqual(arrivals(CYCLIC), [[25, 35, 45], [50, 35, 45], [50, 60, 45]]);
  assert.equal(formatOrders(receiveOrders(CYCLIC)), "123 231 312");
  const o = fromDelays(CYCLIC, TWO_THIRDS);
  assert.deepEqual(o.before, [[0, 2, 1], [1, 0, 2], [2, 1, 0]]);
  assert.deepEqual(cycle(profileOf(o.orders)), [0, 1, 2]);
  assert.deepEqual(o.blocks, [[0, 1, 2]]);
  assert.deepEqual(o.log, [0, 1, 2]);
  assert.equal(o.cyclic, true);
  // No order of the three satisfies receive-order fairness at γ = 2/3.
  for (const log of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) assert.equal(receiveFair(o.orders, TWO_THIRDS, log), false);
  assert.equal(blockFair(o.orders, TWO_THIRDS, o.blocks), true);
});

test("the acyclic example: tx2 reaches node 3 sooner, the majority order is 2,3,1", () => {
  const o = fromDelays(ACYCLIC, TWO_THIRDS);
  assert.equal(formatOrders(o.orders), "123 231 231");
  assert.deepEqual(o.before, [[0, 1, 1], [2, 0, 3], [2, 0, 0]]);
  assert.equal(cycle(profileOf(o.orders)), null);
  assert.deepEqual(o.blocks, [[1], [2], [0]]);
  assert.deepEqual(o.log, [1, 2, 0]);
  assert.equal(o.cyclic, false);
  assert.equal(receiveFair(o.orders, TWO_THIRDS, o.log), true);
});

test("γ = 1 on the cyclic example: no edge, three blocks, order by number", () => {
  const o = fromDelays(CYCLIC, ONE);
  assert.ok(o.edges.every((row) => row.every((v) => !v)));
  assert.deepEqual(o.blocks, [[0], [1], [2]]);
  assert.equal(receiveFair(o.orders, ONE, o.log), true);
  // Any of the six orders satisfies the γ = 1 condition: it asks nothing here.
  for (const log of [[0, 1, 2], [2, 1, 0], [1, 2, 0]]) assert.equal(receiveFair(o.orders, ONE, log), true);
});

test("thresholds: γn rounded up, two regimes at n = 3", () => {
  assert.equal(threshold(3, TWO_THIRDS), 2);
  assert.equal(threshold(3, ONE), 3);
  assert.equal(threshold(3, { num: 3, den: 5 }), 2);
  assert.equal(threshold(3, { num: 3, den: 4 }), 3);
  assert.throws(() => edges(receiveOrders(CYCLIC), { num: 1, den: 2 }));
});

test("every delay setting of the three-node example: ties never occur, blocks are the components, both fairness checks hold", () => {
  const vals = DELAYS.length, links = 9;
  let cyc = 0, total = 0;
  for (let code = 0; code < vals ** links; code++) {
    const d: number[][] = [[], [], []];
    let c = code;
    for (let k = 0; k < links; k++) { d[Math.floor(k / 3)].push(DELAYS[c % vals]); c = Math.floor(c / vals); }
    const orders = receiveOrders(d); // throws on a tie
    for (const g of [TWO_THIRDS, ONE] as Gamma[]) {
      const o = outcome(orders, g);
      assert.deepEqual(canon(o.blocks), canon(reachComponents(o.edges)));
      assert.ok(blockFair(orders, g, o.blocks));
      if (!o.cyclic) assert.ok(receiveFair(orders, g, o.log));
      if (g === TWO_THIRDS) {
        // With an odd number of nodes, γ = 2/3 at n = 3 is strict majority: the
        // components are voting.ts's majority components.
        assert.deepEqual(canon(o.blocks), canon(majorityComponents(profileOf(orders))));
        assert.equal(o.cyclic, cycle(profileOf(orders)) !== null);
        if (o.cyclic) cyc++;
      } else {
        assert.equal(o.cyclic, false); // unanimous edges never form a cycle
      }
    }
    total++;
  }
  assert.equal(total, 262144);
  assert.equal(cyc, CYCLES_IN_GRID);
});
// How many of the 4^9 delay settings give a majority cycle (γ = 2/3).
const CYCLES_IN_GRID = 14400;

test("five transactions: tx1, then the cycle tx2 tx3 tx4 as one block, then tx5", () => {
  const orders = parseOrders(FIVE);
  const o = outcome(orders, TWO_THIRDS);
  assert.deepEqual(o.blocks, [[0], [1, 2, 3], [4]]);
  assert.deepEqual(o.log, [0, 1, 2, 3, 4]);
  assert.ok(blockFair(orders, TWO_THIRDS, o.blocks));
  assert.equal(receiveFair(orders, TWO_THIRDS, o.log), false);
  // At γ = 1 the three are unconnected: singletons, ordered by number.
  const u = outcome(orders, ONE);
  assert.deepEqual(u.blocks, [[0], [1], [2], [3], [4]]);
  assert.ok(!u.edges[1][2] && !u.edges[2][1] && !u.edges[2][3] && !u.edges[3][1]);
  assert.ok(u.edges[0][4] && u.edges[0][1] && u.edges[3][4]);
});

test("random receive orders, 3 to 7 nodes and up to 5 transactions: Tarjan agrees with reachability and blocks are fair", () => {
  const r = rng(13);
  const gammas: Gamma[] = [TWO_THIRDS, ONE, { num: 3, den: 5 }, { num: 3, den: 4 }];
  for (let run = 0; run < 3000; run++) {
    const n = 3 + Math.floor(r() * 5), m = 2 + Math.floor(r() * 4);
    const orders = Array.from({ length: n }, () => {
      const a = [...Array(m).keys()];
      for (let i = m - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    });
    for (const g of gammas) {
      const e = edges(orders, g);
      assert.deepEqual(canon(scc(e)), canon(reachComponents(e)));
      const bs = blocks(e);
      assert.deepEqual(bs.flat().sort((a, b) => a - b), [...Array(m).keys()]);
      assert.ok(blockFair(orders, g, bs));
      // No pair has edges both ways when γ > 1/2.
      e.forEach((row, a) => row.forEach((v, b) => assert.ok(!(v && e[b][a]))));
    }
  }
});

test("median timestamps: Kelkar et al.'s strawman and the Pompē example", () => {
  const { tx1, tx2, faulty } = KELKAR_ROUNDS;
  assert.equal(median(tx1), 2);
  assert.equal(median(tx2), 3);
  const s1 = [...tx1], s2 = [...tx2];
  [s1[faulty], s2[faulty]] = [tx2[faulty], tx1[faulty]];
  assert.equal(median(s1), 3);
  assert.equal(median(s2), 2);
  // Every node received tx1 first, yet the premise of ordering linearizability
  // fails on the four correct nodes' rounds (4 is not below 2).
  const c1 = tx1.filter((_, i) => i !== faulty), c2 = tx2.filter((_, i) => i !== faulty);
  assert.ok(c1.every((x, i) => x < c2[i]));
  assert.equal(linearizabilityPremise(c1, c2), false);
  const p = POMPE_STAMPS;
  assert.equal(median(p.c1), 3);
  assert.equal(median(p.c2), 2);
  const q1 = p.c1.filter((_, i) => i !== p.faulty), q2 = p.c2.filter((_, i) => i !== p.faulty);
  assert.ok(q1.every((x, i) => x < q2[i]));
  assert.equal(linearizabilityPremise(q1, q2), false);
  // A case where the premise holds: correct stamps 0,1 and 2,3.
  assert.equal(linearizabilityPremise([0, 1], [2, 3]), true);
});

// Exercise: the least n for the resilience bounds of Kelkar et al.'s protocols.
const leastN = (f: number, g: Gamma, factor: 2 | 4) => {
  // n > factor·f / (2γ - 1)  <=>  n·(2num - den) > factor·f·den
  for (let n = 1; ; n++) if (n * (2 * g.num - g.den) > factor * f * g.den) return n;
};
test("exercise: least n for n > 2f/(2γ-1) and n > 4f/(2γ-1)", () => {
  assert.equal(leastN(1, ONE, 2), 3);
  assert.equal(leastN(1, ONE, 4), 5);
  assert.equal(leastN(1, { num: 3, den: 4 }, 2), 5);
  assert.equal(leastN(1, { num: 3, den: 4 }, 4), 9);
  assert.equal(leastN(2, ONE, 2), 5);
  assert.equal(leastN(2, ONE, 4), 9);
});
