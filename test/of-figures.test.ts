// The bridge chapter's two figures: the receive-order cycle (of-cycle) and the
// packing of a cycle into a block (of-blocks). The tests render every state the
// chapter names at both widths and in both languages, check that clicks and
// buttons do what their labels say, and pin the states the prose quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import cyc, { compute, cycleDelay, faster, slower, type CycleParams } from "../src/figures/of-cycle.ts";
import blk, { computeBlocks, swap, swapSelected, type BlocksParams } from "../src/figures/of-blocks.ts";
import { formatOrders } from "../src/sim/order-fairness.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

const defaults = (f: AnyFigure) => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" }) as State<any>;

const C0 = defaults(cyc) as CycleParams;
const B0 = defaults(blk) as BlocksParams;

test("both figures render at both widths in both languages, with no NaN or undefined", () => {
  const cases: Array<[AnyFigure, unknown[]]> = [
    [cyc, [C0, cyc.snapshots!.acyclic(C0), cyc.snapshots!.unanimous(C0), { ...C0, delays: "100 25 25 25 100 25 25 25 100" }]],
    [blk, [B0, blk.snapshots!.broken(B0), blk.snapshots!.unanimous(B0), { ...B0, orders: "54321 54321 54321" }, { ...B0, orders: "12345 23451 34512" }]],
  ];
  for (const [fig, states] of cases) for (const p of states) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
    const out = fig.render(state(p, w), lang);
    assert.match(out, /^<svg/);
    assert.doesNotMatch(out, /NaN|undefined|Infinity/, `${fig.name} ${w} ${lang} ${JSON.stringify(p)}`);
    const vb = /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/.exec(out)!;
    assert.equal(Number(vb[1]), w < 480 ? 330 : 660);
    const d = fig.describe(state(p, w), lang);
    assert.ok(d.length > 10 && !/NaN|undefined|Infinity/.test(d), `${fig.name} describe ${lang}`);
  }
});

test("of-cycle: the default is the cyclic example, one block of three", () => {
  const o = compute(C0);
  assert.equal(formatOrders(o.orders), "123 231 312");
  assert.deepEqual(o.blocks, [[0, 1, 2]]);
  assert.equal(C0.link, "3-2");
  assert.equal(cyc.describe(state(C0), "zh"), "接收顺序：节点 1：tx1、tx2、tx3；节点 2：tx2、tx3、tx1；节点 3：tx3、tx1、tx2。多数关系成环：tx1 → tx2 → tx3 → tx1。没有一个顺序满足接收顺序公平，三笔交易归入一个区块。");
});

test("of-cycle: 'faster' on the selected link tx2 → node 3 removes the cycle", () => {
  const p = faster(C0);
  assert.equal(p.delays, "25 25 25 50 25 25 50 25 25");
  const o = compute(p);
  assert.equal(formatOrders(o.orders), "123 231 231");
  assert.deepEqual(o.log, [1, 2, 0]);
  assert.equal(o.cyclic, false);
  assert.deepEqual(cyc.snapshots!.acyclic(C0), p);
  // The acyclic button sets the same delays.
  const btn = cyc.actions!.find((a) => a.label.en === "The acyclic example")!;
  assert.equal(btn.run(C0).delays, p.delays);
  // Slower undoes it; the bounds disable the buttons.
  assert.equal(slower(p).delays, C0.delays);
  const fast = cyc.actions!.find((a) => a.label.en === "Faster by 25 ms")!;
  const slow = cyc.actions!.find((a) => a.label.en === "Slower by 25 ms")!;
  assert.equal(fast.enabled!(p), false);
  assert.equal(slow.enabled!({ ...C0, delays: "25 25 25 50 25 25 50 100 25" }), false);
});

test("of-cycle: a click steps the clicked link's delay and selects it", () => {
  const p = cyc.pointer!(C0, { phase: "click", x: 0, y: 0, w: 660, target: "c:0:2" }) as CycleParams;
  assert.equal(p.link, "1-3");
  assert.equal(p.delays, "25 25 50 50 25 25 50 50 25");
  assert.equal(cycleDelay({ ...C0, delays: "100 25 25 25 25 25 25 25 25" }, 0, 0).delays.split(" ")[0], "25");
  assert.equal(cyc.pointer!(C0, { phase: "click", x: 0, y: 0, w: 660 }), null);
});

test("of-cycle: at γ = 1 the cyclic example has no edge, so no cycle", () => {
  const p = cyc.snapshots!.unanimous(C0) as CycleParams;
  const o = compute(p);
  assert.equal(o.cyclic, false);
  assert.deepEqual(o.blocks, [[0], [1], [2]]);
  assert.match(cyc.describe(state(p), "zh"), /有 3 对交易/);
  // Every pair stays readable: three dashed sides, each with an arrowhead and its count.
  for (const w of [660, 330]) {
    const out = cyc.render(state(p, w), "zh");
    assert.equal(out.match(/stroke-dasharray="5 3"[^>]*marker-end="url\(#of-arrow-off\)"|marker-end="url\(#of-arrow-off\)"[^>]*stroke-dasharray="5 3"/g)?.length, 3);
  }
});

test("of-blocks: the default packs tx2, tx3, tx4 into one block between tx1 and tx5", () => {
  const o = computeBlocks(B0);
  assert.deepEqual(o.blocks, [[0], [1, 2, 3], [4]]);
  assert.equal(blk.describe(state(B0), "zh"), "接收顺序：节点 1：tx1、tx2、tx3、tx4、tx5；节点 2：tx1、tx3、tx4、tx2、tx5；节点 3：tx1、tx4、tx2、tx3、tx5。输出：tx1 | tx2 tx3 tx4 | tx5。{tx2, tx3, tx4} 互相可达，归入同一个区块；区块内部按编号排列，这一步不看接收顺序。");
});

test("of-blocks: swapping node 2's places 3 and 4 breaks the cycle", () => {
  const p = blk.snapshots!.broken(B0) as BlocksParams;
  assert.equal(p.orders, "12345 13245 14235");
  const o = computeBlocks(p);
  assert.deepEqual(o.blocks, [[0], [1], [2], [3], [4]]);
  assert.equal(o.cyclic, false);
  assert.match(blk.describe(state(p), "zh"), /每一对之间都有边/);
  assert.deepEqual(swapSelected(B0), p);
});

test("of-blocks: a click swaps with the right neighbour, the last chip with the left one", () => {
  const p = blk.pointer!(B0, { phase: "click", x: 0, y: 0, w: 660, target: "o:0:1" }) as BlocksParams;
  assert.equal(p.orders, "13245 13425 14235");
  assert.equal(p.node, "1");
  assert.equal(p.pos, 2);
  const q = blk.pointer!(B0, { phase: "click", x: 0, y: 0, w: 660, target: "o:2:4" }) as BlocksParams;
  assert.equal(q.orders, "12345 13425 14253");
  assert.deepEqual(swap(swap(B0, 1, 2), 1, 2).orders, B0.orders);
});

test("of-blocks: at γ = 1 the three are unconnected and ordered by number", () => {
  const p = blk.snapshots!.unanimous(B0) as BlocksParams;
  const o = computeBlocks(p);
  assert.deepEqual(o.blocks, [[0], [1], [2], [3], [4]]);
  assert.match(blk.describe(state(p), "zh"), /有 3 对交易之间没有边/);
});

test("of-blocks: long arcs into one transaction end at separate points of its rim", () => {
  // With every block a single transaction, tx5 receives arcs from three columns back.
  const p = { ...B0, orders: "12345 14325 14235" };
  for (const w of [660, 330]) {
    const out = blk.render(state(p, w), "zh");
    const ends = [...out.matchAll(/<path d="M[^"]*C[^"]* ([\d.]+),([\d.]+)"[^>]*marker-end="url\(#of-b-on\)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    assert.ok(ends.length >= 6, `${w}: ${ends.length} arcs`);
    for (let i = 0; i < ends.length; i++) for (let j = i + 1; j < ends.length; j++) {
      const gap = Math.hypot(ends[i][0] - ends[j][0], ends[i][1] - ends[j][1]);
      assert.ok(gap > 6, `${w}: arc ends ${i} and ${j} are ${gap.toFixed(1)} px apart`);
    }
  }
});
