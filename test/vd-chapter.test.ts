// Chapter 7 (zh/coordination/07-validity.md) against its simulation: the
// worked example's table is read from the chapter and compared with the run
// it describes, the numbers the prose quotes are recomputed, and so are the
// numbers of the exercises' solutions.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  HALTED, WORKED, factor, intervalValid, lowerMedian, mean, medianValid, reduce, roundFn, roundsFor, runS, runS0, runSWith, select, sortNum, width,
} from "../src/sim/approx.ts";

const md = readFileSync(new URL("../zh/coordination/07-validity.md", import.meta.url), "utf8");

function block(id: string): string {
  const i = md.indexOf(`#${id} `);
  assert.ok(i >= 0, `no block #${id} in the chapter`);
  return md.slice(i, md.indexOf("\n:::", i));
}
function exercise(id: string): string {
  const i = md.indexOf(`#${id} `);
  assert.ok(i >= 0, `no exercise #${id} in the chapter`);
  return md.slice(i, md.indexOf("\n:::\n:::", i));
}
function table(id: string): string[][] {
  return block(id).split("\n").filter((l) => l.startsWith("|")).slice(2).map((l) => l.slice(1, -1).split("|").map((c) => c.trim()));
}
const nums = (s: string) => s.split("、").map((x) => Number(x.replace("−", "-")));
// "a、b、c → d、e → g": what a process received, what reduce^1 kept, and its new value.
const arrow = (s: string) => s.split(" → ").map(nums);

test("ex-vd-approx: each row is the worked run after that round", () => {
  const rows = table("ex-vd-approx");
  const r = runS0(WORKED, rows.length - 1);
  assert.deepEqual(rows.map((x) => Number(x[0])), [0, 1, 2, 3]);
  rows.forEach((row, k) => {
    assert.deepEqual(nums(row[3]), r[k].values, `round ${k}`);
    assert.equal(Number(row[4]), width(r[k].values), `round ${k} width`);
    if (k === 0) return;
    // Process 1, then processes 2 and 3, which receive the same values.
    for (const [cell, p] of [[row[1], 0], [row[2], 1]] as const) {
      const [got, kept, out] = arrow(cell);
      assert.deepEqual(got, sortNum(r[k].received[p]), `round ${k}, process ${p + 1} received`);
      assert.deepEqual(kept, reduce(got, 1));
      assert.deepEqual(out, [r[k].values[p]]);
    }
    assert.deepEqual(r[k].received[1], r[k].received[2]);
  });
});

test("the prose after the worked example: widths 1018 and 990, ten rounds, three without far values", () => {
  const s = runS(WORKED, 1);
  const first = s.rounds[1].received;
  assert.equal(width(first[0]), 1018);
  assert.equal(width(first[1]), 990);
  assert.deepEqual(s.halt, [10, 10, 10]);
  assert.equal(roundsFor([10, 12, 18, 15], 1, factor(4, 1)), 3);
  assert.equal(width(runS0(WORKED, 3)[3].values), 1);
  assert.match(md, /进程 1 收到的 \$V\$ 宽度是 1018，进程 2、3 的是 990，三个进程都算出要运行 10 轮/);
  // No process halts in the table's three rounds, so there S and S0 coincide.
  assert.deepEqual(s.rounds.slice(0, 4).map((x) => x.values), runS0(WORKED, 3).map((x) => x.values));
  assert.match(md, /\$\\varepsilon = 1\$。进程 1、2、3 正确，输入 10、12、18/);
  assert.match(md, /三个进程都算出要运行 10 轮（见表后），表中的三轮里没有进程停止，算法 \$S\$ 与 \$S_0\$ 相同/);
  assert.match(md, /\$V\$ 的宽度是 8，只要 3 轮，而例子里 3 轮之后宽度已经是 1/);
});

test("the assumptions after the proof: no trimming gives −240, 260, 260, then a width of 500", () => {
  const r = runS0({ ...WORKED, rule: "mean" }, 3);
  assert.deepEqual(r[1].values, [-240, 260, 260]);
  assert.deepEqual(r.slice(1).map((x) => width(x.values)), [500, 500, 500]);
  assert.match(md, /例子的第 1 轮就得到 −240、260、260，离开了 \[10, 18\]，此后宽度一直是 500/);
});

test("one value to all: one round makes the three equal; −1000 to all gives 11", () => {
  assert.deepEqual(runS0({ ...WORKED, lo: -1000, hi: -1000 }, 1)[1].values, [11, 11, 11]);
  assert.match(md, /拜占庭进程每轮给所有进程都发 \$-1000\$，三个进程一轮之后都是 11/);
});

test("the Moot timeout case: in [10, 18], ten rounds at ±1000, 260 with the plain mean", () => {
  assert.equal(mean([10, 12, 18, 1000]), 260);
  assert.deepEqual(runS({ ...WORKED, lo: -1000, hi: 1000 }, 1).halt, [10, 10, 10]);
  const case_ = md.slice(md.indexOf("商定一个超时的基准"), md.indexOf("**中位数有效性。**"));
  assert.match(case_, /10、12、18 毫秒/);
  assert.match(case_, /\$\\pm 1000\$ 毫秒时，\$\\varepsilon = 1\$ 毫秒要运行 10 轮/);
  assert.match(case_, /基准就成了 260 毫秒/);
});

test("the contraction factor c: at least 2 for n ≥ 3f + 1, and n − 2 for f = 1", () => {
  for (let f = 1; f <= 5; f++) for (let n = 3 * f + 1; n <= 3 * f + 8; n++) assert.ok(factor(n, f) >= 2);
  for (let n = 4; n <= 10; n++) assert.equal(factor(n, 1), n - 2);
});

test("the Qualitative Validity numbers in the text", () => {
  const bound = (n: number, f: number, k: number) => 1 - k / (n - f);
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-12, `${a} vs ${b}`);
  near(bound(4, 1, 1), 2 / 3);
  near(bound(7, 2, 1), 4 / 5);
  near(bound(7, 2, 2), 3 / 5);
  for (let f = 1; f <= 50; f++) {
    const b = bound(3 * f + 1, f, f);
    assert.ok(Math.abs(b - (f + 1) / (2 * f + 1)) < 1e-12 && b > 0.5);
  }
  assert.match(md, /\$n = 4\$、\$f = 1\$ 时，\$k = 1\$ 的界是 2\/3；\$n = 7\$、\$f = 2\$ 时，\$k = 1\$ 是 4\/5，\$k = 2\$ 是 3\/5/);
  // The geometric sum of Goren et al.'s Lemma 7: (k/n) * sum_{r >= 1} ((n - a)/n)^(r - 1) = k/a.
  for (const [n, k, a] of [[4, 1, 3], [7, 2, 5], [10, 3, 7]]) {
    let s = 0;
    for (let r = 1; r <= 2000; r++) s += (k / n) * ((n - a) / n) ** (r - 1);
    assert.ok(Math.abs(s - k / a) < 1e-12);
  }
});

test("the run after the proof: process 1 halts after round 1, the width stays at 1 in round 2", () => {
  const r = runSWith(HALTED.n, HALTED.f, HALTED.inputs, HALTED.eps, HALTED.byz);
  assert.deepEqual(r.rounds[1].received.map(width), [2, 5, 5]);
  assert.deepEqual(r.halt, [1, 3, 3]);
  assert.deepEqual(sortNum(r.rounds[2].received[1]), [-100, 0, 1, 1]);
  assert.deepEqual(reduce(r.rounds[2].received[1], 1), [0, 1]);
  assert.deepEqual(reduce(r.rounds[2].received[2], 1), [1, 1]);
  assert.deepEqual(r.rounds.map((x) => x.values), [[0, 0, 2], [0, 1, 1], [0, 0.5, 1], [0, 0.25, 0.75]]);
  assert.match(md, /\$n = 4\$，\$f = 1\$，\$\\varepsilon = 1\$，正确进程的输入是 0、0、2。第 1 轮里，拜占庭进程给进程 1 发 0，给进程 2、3 发 5。进程 1 收到的 \$V\$ 宽度是 2，算出只运行 1 轮，以 0 停止；进程 2、3 收到的宽度是 5，算出运行 3 轮，新值都是 1/);
  assert.match(md, /拜占庭进程给进程 2 发 \$-100\$，给进程 3 发 5。进程 2 收到 0、1、1、\$-100\$，去掉两端剩 0、1，新值 0\.5；进程 3 收到 0、1、1、5，剩 1、1，新值 1。三个值从 0、1、1 变成 0、0\.5、1，宽度停在 1/);
  assert.match(md, /第 3 轮之后是 0、0\.25、0\.75/);
});

test("why select_f: n = 7, f = 2, values 0, 0, 0, 1, 1; the plain mean gives 0 and 2/3, select_f 0 and 1/2", () => {
  const U = [0, 0, 0, 1, 1];
  const low = [...U, -1, -1], high = [...U, 7, 7];
  assert.equal(factor(7, 2), 2);
  assert.deepEqual([reduce(low, 2), reduce(high, 2)], [[0, 0, 0], [0, 1, 1]]);
  assert.deepEqual([mean(reduce(low, 2)), mean(reduce(high, 2))], [0, 2 / 3]);
  assert.deepEqual(select(reduce(high, 2), 2), [0, 1]);
  assert.deepEqual([roundFn(low, 2), roundFn(high, 2)], [0, 1 / 2]);
  assert.match(md, /\$n = 7\$，\$f = 2\$，\$c = 2\$，五个正确进程的值是 0、0、0、1、1，宽度是 1。拜占庭进程给一个正确进程发两个 \$-1\$，给另一个发两个 7，去掉两端之后，前者剩 0、0、0，后者剩 0、1、1。直接平均，两者是 0 和 2\/3；取最小和最大再平均，是 0 和 1\/2/);
  assert.match(md, /上面 \$n = 7\$、\$f = 2\$ 的例子里宽度只缩到 2\/3/);
});

test("the worst sends for f = 1: any value at or below 10 and at or above 18 give the worked run", () => {
  const far = runS0(WORKED, 6).map((x) => x.values);
  for (const [lo, hi] of [[10, 18], [0, 30], [-1000, 1000]]) assert.deepEqual(runS0({ ...WORKED, lo, hi }, 6).map((x) => x.values), far);
  assert.match(md, /把发给值最小的进程的值拉到 10 以下、发给另外两个的拉到 18 以上，不论拉多远，各轮的值都与 @ex-vd-approx 相同/);
});

test("Theorem 14's proof range at n = 7, f = 2: g_2 to g_4, against the stated g_1 to g_5", () => {
  const h = Math.ceil((7 - 2) / 2);
  assert.deepEqual([h - Math.ceil(2 / 2), h + Math.ceil(2 / 2)], [2, 4]);
  assert.deepEqual([h - 1 - Math.floor(2 / 2), h + 1 + Math.ceil(2 / 2)], [1, 5]);
  assert.match(md, /\$n = 7\$、\$f = 2\$ 时是 \$g_2\$ 到 \$g_4\$，@fig-vd-median 显示的就是它；定理写出的范围是 \$g_1\$ 到 \$g_5\$/);
});

test("Stolz and Wattenhofer's construction at n = 7, f = 2: open intervals (2, 4) and (4, 6), the closed ones meet at 4", () => {
  const G1 = [1, 2, 3, 4, 5], G2 = [3, 4, 5, 6, 7];
  assert.deepEqual(sortNum([...G1, 6, 7]), sortNum([...G2, 1, 2]));
  // Theorem 13 in 1-based positions: g_{h - floor(f/2)} < x < g_{h + ceil(f/2)}, h = ceil((n - k)/2).
  const h = Math.ceil(5 / 2);
  assert.equal(h, 3);
  assert.deepEqual([G1[h - 1 - 1], G1[h + 1 - 1]], [2, 4]);
  assert.deepEqual([G2[h - 1 - 1], G2[h + 1 - 1]], [4, 6]);
  assert.equal(lowerMedian([...G1, 6, 7]), 4);
  assert.match(md, /前一次要求 \$2 < x < 4\$，后一次要求 \$4 < x < 6\$，没有值同时满足。两个闭区间只在 4 相交，4 正是七个值的中位数/);
  // The altimeters: with n = 3f + 1 and k = f, median validity allows the whole range [995, 1004].
  assert.deepEqual(medianValid([995, 1002, 1004], 1), [995, 1004]);
});

test("the vd-median paragraph: the mean 71.4, one round 60 outside [20, 40]", () => {
  assert.equal(Number(mean([10, 20, 30, 40, 50, 150, 200]).toFixed(1)), 71.4);
  assert.equal(roundFn([10, 20, 30, 40, 90, 150, 200], 2), 60);
  assert.deepEqual(intervalValid([10, 20, 30, 40, 90], 2, 3), [20, 40]);
  assert.match(md, /初始画面里平均是 71\.4，而正确的输入不超过 50/);
  assert.match(md, /近似一致一轮的函数值是 60，在范围之内，却不在区间有效性的 \[20, 40\] 里/);
});

test("exr-vd-qv: the bounds 1, 4/5, 3/5 and k/a = 2/5", () => {
  const ex = exercise("exr-vd-qv");
  [0, 1, 2].forEach((k, i) => assert.ok(Math.abs(1 - k / 5 - [1, 4 / 5, 3 / 5][i]) < 1e-12));
  assert.ok(Math.abs(2 / 5 - (1 - 3 / 5)) < 1e-12);
  assert.match(ex, /三种情形分别是 1、4\/5、3\/5/);
  assert.match(ex, /上界是 \$k\/a = 2\/5\$/);
});

test("exr-vd-three: three processes stay at 0 and 10, c = 1, and validity holds", () => {
  const ex = exercise("exr-vd-three");
  const r = runS0({ n: 3, f: 1, inputs: [0, 10], lo: -1000, hi: 1000 }, 20);
  for (const x of r) assert.deepEqual(x.values, [0, 10]);
  assert.equal(factor(3, 1), 1);
  assert.match(ex, /每一轮之后仍是 0 和 10，宽度一直是 10/);
  assert.match(ex, /\$c = \\lfloor \(3 - 2 - 1\)\/1 \\rfloor \+ 1 = 1\$/);
});

test("exr-vd-altimeter: 1003 for all, 2000.25 with the plain mean, median validity [995, 1004]", () => {
  const ex = exercise("exr-vd-altimeter");
  const r = runS0({ n: 4, f: 1, inputs: [995, 1002, 1004], lo: 5000, hi: 5000 }, 1);
  assert.deepEqual(r[1].values, [1003, 1003, 1003]);
  assert.equal(mean([995, 1002, 1004, 5000]), 2000.25);
  assert.deepEqual(medianValid([995, 1002, 1004], 1), [995, 1004]);
  assert.match(ex, /平均是 1003，三个进程相同/);
  assert.match(ex, /直接平均是 2000\.25/);
  assert.match(ex, /即 \[995, 1004\]/);
});
