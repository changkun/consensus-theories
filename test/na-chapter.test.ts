// Chapter 24 (zh/organization/24-no-agreement.md) against its simulation: the three
// trace tables are read from the chapter and compared with src/sim/crdt.ts, the
// sentences after them that state other orders are replayed, the CALM example's
// claims are checked over all 24 arrival orders, and the exercises' answers are
// recomputed.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CALM, NONNEG, WORKED, deadlocked, gInc, garbage, gInit, gMerge, gValue, maxMerge, orAdd, orInit, orMerge, orRemove, orValue,
  pnMerge, pnValue, replay, replayBalance, sumMerge, type ORSet, type PNCounter,
} from "../src/sim/crdt.ts";

const md = readFileSync(new URL("../zh/organization/24-no-agreement.md", import.meta.url), "utf8");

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
// Braces in a table cell are escaped in the source (\{x\}), since an unescaped
// {...} at the end of a cell is read as attributes and dropped.
const table = (s: string) => s.split("\n").filter((l) => l.startsWith("|")).slice(2)
  .map((l) => l.slice(1, -1).split("|").map((c) => c.trim().replace(/\\([{}])/g, "$1")));
const num = (s: string) => Number(s.replace("−", "-"));
const vec = (v: number[]) => `(${v.join(", ")})`;
const pn = (s: PNCounter) => `${vec(s.P)}；${vec(s.N)}`;
const pairs = (xs: string[]) => (xs.length ? `{${xs.map((p) => p.replace(":", "·")).join(", ")}}` : "{ }");
const orCell = (s: ORSet) => `${pairs(s.E)}；${pairs(s.R)}`;
const setCell = (v: string[]) => (v.length ? `{${v.join(", ")}}` : "{ }");
const permutations = <T>(xs: T[]): T[][] => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));

test("ex-na-counter: every row of the PN-Counter trace is the model's", () => {
  const rows = table(block("ex-na-counter"));
  const toks = WORKED.pn.split(" ");
  assert.equal(rows.length, toks.length);
  rows.forEach((r, k) => {
    const f = replay("pn", 2, toks.slice(0, k + 1).join(" "));
    const [a, b] = f.states as PNCounter[];
    assert.equal(Number(r[0]), k + 1);
    assert.deepEqual([r[2], num(r[3]), r[4], num(r[5])], [pn(a), pnValue(a), pn(b), pnValue(b)], `row ${k + 1}`);
  });
});

test("ex-na-counter: the other merge order, a repeated merge, and the G-Counter", () => {
  const s = block("ex-na-counter");
  assert.match(s, /先做第 5 步再做第 4 步，第 5 步之后 B 的值是 1，A 仍是 2；第 4 步之后两者都是 \(2, 0\)；\(0, 1\)，值为 1/);
  const other = "A+ A+ B- B<A";
  const f5 = replay("pn", 2, other);
  assert.deepEqual(f5.states.map((x) => pnValue(x as PNCounter)), [2, 1]);
  const f4 = replay("pn", 2, `${other} A<B`);
  for (const x of f4.states) assert.equal(pn(x as PNCounter), "(2, 0)；(0, 1)");
  // Merging the same state again changes nothing.
  assert.deepEqual(replay("pn", 2, `${WORKED.pn} A<B B<A`).states, replay("pn", 2, WORKED.pn).states);
  assert.match(s, /A 增加两次、B 增加一次，两种先后都得到 \(2, 1\)，值为 3/);
  for (const m of ["A<B B<A", "B<A A<B"]) {
    const f = replay("g", 2, `A+ A+ B+ ${m}`);
    for (const x of f.states) { assert.deepEqual(x, [2, 1]); assert.equal(gValue(x as number[]), 3); }
  }
});

test("ex-na-orset: every row of the OR-Set trace is the model's, and the other order ends the same", () => {
  const s = block("ex-na-orset");
  const rows = table(s);
  const toks = WORKED.or.split(" ");
  assert.equal(rows.length, toks.length);
  rows.forEach((r, k) => {
    const f = replay("or", 2, toks.slice(0, k + 1).join(" "));
    const [a, b] = f.states as ORSet[];
    assert.deepEqual([r[2], r[3], r[4], r[5]], [orCell(a), setCell(orValue(a)), orCell(b), setCell(orValue(b))], `row ${k + 1}`);
  });
  assert.match(s, /先做第 6 步再做第 5 步，最后的状态相同/);
  assert.deepEqual(replay("or", 2, WORKED.orOther).states, replay("or", 2, WORKED.or).states);
  // The removal saw only a1; b1 survives.
  assert.match(s, /第 3 步的删除只看到了 a1，第 4 步的 b1 留了下来/);
  const end = replay("or", 2, WORKED.or).states[0] as ORSet;
  assert.deepEqual(end.R, ["x:a1"]);
  assert.ok(end.E.includes("x:b1"));
});

test("ex-na-nonneg: the balances, the merged P and N, and the 'own' rule", () => {
  const s = block("ex-na-nonneg");
  const rows = table(s);
  // Row 1 is the setup (two tokens); then one row per withdrawal; then both merges.
  const prefixes = [NONNEG.setup, `${NONNEG.setup} A-`, `${NONNEG.setup} A- B-`, `${NONNEG.setup} ${NONNEG.concurrent} ${NONNEG.merges}`];
  assert.equal(rows.length, prefixes.length);
  rows.forEach((r, k) => {
    const f = replayBalance(2, "local", prefixes[k]);
    const [a, b] = f.states;
    assert.deepEqual([num(r[2]), num(r[3]), num(r[4])], [pnValue(a), pnValue(b), pnValue(pnMerge(a, b))], `row ${k + 1}`);
  });
  // Each withdrawal passed its replica's check, having seen a balance of 1.
  const f = replayBalance(2, "local", `${NONNEG.setup} ${NONNEG.concurrent}`);
  for (const st of f.steps.slice(2)) { assert.equal(st.ok, true); assert.equal(st.seen, 1); }
  assert.match(s, /合并后的 \$P = \(1, 0\)\$，\$N = \(1, 1\)\$，余额 −1。两个副本合并的先后不影响这个结果/);
  const m = pnMerge(f.states[0], f.states[1]);
  assert.deepEqual(m, { P: [1, 0], N: [1, 1] });
  for (const order of [NONNEG.merges, "B<A A<B"]) {
    for (const x of replayBalance(2, "local", `${NONNEG.setup} ${NONNEG.concurrent} ${order}`).states) assert.equal(pnValue(x), -1);
  }
  // Under the rule "only one's own share", B cannot withdraw at all, though it sees 1.
  assert.match(md, /按“只动自己的份额”的规则，B 一次也不能取出，虽然它读到的余额是 1/);
  const own = replayBalance(2, "own", `${NONNEG.setup} B- B- A- B-`);
  assert.deepEqual(own.steps.filter((x) => x.tok === "B-").map((x) => [x.ok, x.seen]), [[false, 1], [false, 1], [false, 1]]);
  assert.equal(own.steps.find((x) => x.tok === "A-")!.ok, true);
});

test("ex-na-calm: deadlock is never retracted, garbage is, and both end the same in all 24 orders", () => {
  const s = block("ex-na-calm");
  assert.match(s, /按 24 种先后中的任何一种到达/);
  assert.match(s, /所有边到齐之后，24 种先后都得到“没有垃圾”/);
  // In the order given: no cycle after two edges, T1–T3 after the third and the fourth.
  const w = CALM.waits;
  assert.deepEqual(deadlocked(w.slice(0, 2)), []);
  assert.deepEqual(deadlocked(w.slice(0, 3)), ["t1", "t2", "t3"]);
  assert.deepEqual(deadlocked(w), ["t1", "t2", "t3"]);
  const ws = permutations(w), rs = permutations(CALM.refs);
  assert.equal(ws.length, 24);
  for (const order of ws) {
    let before: string[] = [];
    for (let k = 1; k <= order.length; k++) {
      const now = deadlocked(order.slice(0, k));
      assert.ok(before.every((v) => now.includes(v)), `retracted in ${order}`);
      before = now;
    }
    assert.deepEqual(before, ["t1", "t2", "t3"]);
  }
  // Garbage: after the first three edges c and d look like garbage; the fourth retracts it.
  const r = CALM.refs;
  assert.deepEqual(garbage(r.slice(0, 3), "root", CALM.objects), ["c", "d"]);
  assert.deepEqual(garbage(r, "root", CALM.objects), []);
  let retracted = 0;
  const middles = new Set<string>();
  for (const order of rs) {
    let seen = new Set<string>();
    for (let k = 1; k <= order.length; k++) {
      const now = garbage(order.slice(0, k), "root", CALM.objects);
      if ([...seen].some((v) => !now.includes(v))) retracted++;
      seen = new Set(now);
      if (k === 2) middles.add(now.join());
    }
    assert.deepEqual([...seen], []);
  }
  assert.ok(retracted > 0);
  assert.ok(middles.size > 1, "the verdict after two edges depends on the order");
});

test("exr-na-gset: the three answers are the model's", () => {
  const s = exercise("exr-na-gset");
  assert.match(s, /（1）A 是 2，B 是 1，合并后都是 2，比实际的 3 少/);
  assert.equal(maxMerge(2, 1), 2);
  assert.equal(maxMerge(1, 2), 2);
  assert.match(s, /（2）A 先是 2 \+ 1 = 3，再并一次是 4；B 并入 A 后是 1 \+ 4 = 5/);
  let a = 2;
  const b = 1;
  a = sumMerge(a, b);
  assert.equal(a, 3);
  a = sumMerge(a, b);
  assert.equal(a, 4);
  assert.equal(sumMerge(b, a), 5);
  assert.notEqual(sumMerge(3, 3), 3, "not idempotent");
  assert.match(s, /（3）A 是 \(2, 0\)，B 是 \(0, 1\)，任何先后、任何次数的合并都得到 \(2, 1\)，值为 3/);
  const A = gInc(gInc(gInit(2), 0), 0), B = gInc(gInit(2), 1);
  assert.deepEqual([A, B], [[2, 0], [0, 1]]);
  for (const s2 of [gMerge(A, B), gMerge(B, A), gMerge(gMerge(A, B), B), gMerge(A, gMerge(A, B))]) {
    assert.deepEqual(s2, [2, 1]);
    assert.equal(gValue(s2), 3);
  }
});

test("exr-na-iconf: the label, foreign-key and five-maintainer answers, as OR-Sets", () => {
  const s = exercise("exr-na-iconf");
  // (1) At least one label; each replica removes a different one of two.
  assert.match(s, /（1）不是：两个副本各删去两个标签中的一个，各自仍有一个，合并后一个也不剩/);
  let base = orAdd(orAdd(orInit(), 0, "p"), 0, "q");
  const a1 = orRemove(base, "p")!, b1 = orRemove(base, "q")!;
  assert.deepEqual([orValue(a1), orValue(b1), orValue(orMerge(a1, b1))], [["q"], ["p"], []]);
  // (2) Patches reference issues. Without deletion of issues the merge keeps every reference;
  // with it, one side deletes the issue while the other references it.
  assert.match(s, /允许删除问题时，一边删问题、一边新建引用它的补丁，合并后就有悬空的引用/);
  const issues = orAdd(orInit(), 0, "i");
  const pa = orAdd(orInit(), 0, "i"), pb = orAdd(orInit(), 1, "i"); // patches that cite issue i
  const merged = orMerge(pa, pb);
  assert.ok(orValue(merged).every((ref) => orValue(issues).includes(ref)));
  const deleted = orRemove(issues, "i")!;
  assert.deepEqual(orValue(orMerge(deleted, issues)), []);
  assert.ok(!orValue(orMerge(deleted, issues)).includes(orValue(pb)[0]));
  // (3) At most five maintainers; both replicas add one to four.
  assert.match(s, /（3）不是：两个副本在四人时各增补一位，各自是五人，合并后是六人/);
  base = ["m1", "m2", "m3", "m4"].reduce((st, m) => orAdd(st, 0, m), orInit());
  const a3 = orAdd(base, 0, "m5"), b3 = orAdd(base, 1, "m6");
  assert.deepEqual([orValue(a3).length, orValue(b3).length, orValue(orMerge(a3, b3)).length], [5, 5, 6]);
});

test("no table cell of the chapter ends in an unescaped brace group", () => {
  // markdown-it-attrs would take it for attributes and the cell would lose it.
  const bad = md.split("\n").filter((l) => l.startsWith("|")).flatMap((l) => l.slice(1, -1).split("|")).filter((c) => /(^|[^\\])\{[^}]*\}\s*$/.test(c));
  assert.deepEqual(bad, []);
});

test("the figure captions state what the figures open on", () => {
  assert.match(md, /图开在 @ex-na-orset 的前四步，两次合并留给读者/);
  assert.match(md, /图开在 @ex-na-nonneg 的前三步：两个副本都是 0，合并后是 −1/);
  const f = replayBalance(2, "local", `${NONNEG.setup} ${NONNEG.concurrent}`);
  assert.deepEqual([...f.states.map(pnValue), pnValue(pnMerge(f.states[0], f.states[1]))], [0, 0, -1]);
  // The merge figure: after both merges both replicas have delivered updates 1 to 3 and hold {x};
  // the sum counter merged twice from B holds 3 after two increments.
  assert.match(md, /两个副本都显示收到了更新 1 至 3，值都是 \{x\}/);
  const o = replay("or", 2, WORKED.or);
  assert.deepEqual(o.known, [[1, 2, 3], [1, 2, 3]]);
  assert.match(md, /让 A 两次并入 B 的状态，A 收到两次增加，值却是 3/);
  const sum = replay("sum", 2, WORKED.sum);
  assert.equal(sum.states[0], 3);
  assert.equal(sum.known[0].length, 2);
  // Each merging the other once: B's own increment comes back, and two replicas with
  // the same updates hold different values.
  assert.match(md, /让两者各并入对方一次，B 自己的增加随 A 的状态回来又加了一次，两个副本收到的更新相同，值却不同/);
  const back = replay("sum", 2, "A+ B+ A<B B<A");
  assert.deepEqual(back.known, [[1, 2], [1, 2]]);
  assert.deepEqual(back.states, [2, 3]);
});

test("ex-na-moot: four matters, each with its answers and a conclusion", () => {
  const rows = table(block("ex-na-moot"));
  assert.deepEqual(rows.map((r) => r[0]), ["配置里超时的单位", "实验性的存储引擎", "下一个版本的发布", "项目的名称"]);
  for (const r of rows) {
    assert.equal(r.length, 3);
    // Every row answers question 1, who depends on it and who wants to change it.
    assert.match(r[1], /^1 /);
  }
  // The matters that stay shared and exclusive are the ones whose merge breaks an invariant.
  assert.deepEqual(rows.map((r) => /4 会破坏/.test(r[1])), [true, false, true, true]);
});
