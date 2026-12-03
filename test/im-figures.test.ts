// The chapter 2 figures, operated through their own controls: each snapshot
// and button does what the text and the caption say it does.

import { test } from "node:test";
import assert from "node:assert/strict";
import flp from "../src/figures/im-flp.ts";
import generals from "../src/figures/im-generals.ts";
import smr from "../src/figures/im-smr.ts";
import { chainRuns } from "../src/sim/im-generals.ts";
import { ORDERS, same, trace } from "../src/sim/im-smr.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const defaults = (f: Any) => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, (v as Any).default]));
const st = (p: Any, w = 660) => ({ p, t: 0, w, uid: "t", lang: "zh" as const });
const action = (f: Any, zh: string) => f.actions.find((a: Any) => a.label.zh === zh);

test("im-flp: the default is the worked example at step 9, and both snapshots of process 3 say what the text says", () => {
  const p = defaults(flp);
  assert.equal(p.protocol, "first");
  assert.equal(p.inputs, "011");
  assert.equal(p.log.split(" ").length, 9);
  assert.match(flp.describe(st(p), "zh"), /已执行 9 步。当前配置：二价。/);
  assert.match(flp.describe(st(p), "zh"), /只要进程 3 此刻崩溃/);
  const stop3 = (flp.snapshots as Any).stop3(p);
  assert.match(flp.describe(st(stop3), "zh"), /其余进程已收到发给它们的全部消息，仍没有决定/);
});

test("im-flp: 'stay bivalent' takes process 3's two votes and then cannot be pressed", () => {
  const keep = action(flp, "保持二价，走一步");
  let p: Any = defaults(flp);
  p = keep.run(p);
  p = keep.run(p);
  assert.deepEqual(p.log.split(" ").slice(9), ["1>3v", "2>3v"]);
  assert.match(flp.describe(st(p), "zh"), /当前配置：二价/);
  assert.equal(keep.enabled(p), false);
});

test("im-flp: the keyboard path selects each step that can be taken, in the listed order, and takes the selected one", () => {
  const next = action(flp, "选中下一个事件");
  const take = action(flp, "执行选中的事件");
  let p: Any = defaults(flp);
  assert.equal(take.enabled(p), false);
  // At step 9 every message left is for process 3, listed in sending order.
  const seen: string[] = [];
  for (let k = 0; k < 4; k++) { p = next.run(p); seen.push(p.pick); }
  assert.deepEqual(seen, ["1>3p", "2>3p", "1>3v", "2>3v"]);
  assert.equal(next.run(p).pick, "1>3p");
  assert.match(flp.describe(st(p), "zh"), /选中的事件：进程 3 收到 2 的票 0。/);
  assert.match(flp.render(st(p), "zh"), /stroke:var\(--fig-c5\)/);
  // Taking it appends exactly that step and clears the selection.
  p = take.run(p);
  assert.deepEqual(p.log.split(" ").slice(9), ["2>3v"]);
  assert.equal(p.pick, "");
  assert.equal(take.enabled(p), false);
  // A crashed process's steps cannot be selected: with process 3 crashed at step 9 there is nothing to select.
  const stop3 = (flp.snapshots as Any).stop3(defaults(flp));
  assert.equal(next.enabled(stop3), false);
  // Crashing a process by click clears a selection of its step.
  const sel = next.run(defaults(flp));
  assert.equal((flp.pointer as Any)(sel, { phase: "click", target: "p3" }).pick, "");
});

test("im-flp: the other two protocols' snapshots", () => {
  const p = defaults(flp);
  const own = (flp.snapshots as Any).own001(p);
  assert.match(flp.describe(st(own), "zh"), /进程 2 已崩溃.*任何执行都做不出决定/);
  const hasty = (flp.snapshots as Any).hasty(p);
  assert.match(flp.describe(st(hasty), "zh"), /进程 1 决定 0，进程 3 决定 1/);
  // Changing the protocol starts over from the initial configuration.
  assert.deepEqual(flp.update!({ ...p, protocol: "own" } as Any, "protocol"), { ...p, protocol: "own", log: "", stopped: 0, pick: "" });
});

test("im-generals: the default run and the lowered threshold of the text", () => {
  const p: Any = defaults(generals);
  assert.deepEqual([p.k, p.a, p.b, p.lost], [4, 2, 2, 4]);
  assert.equal(chainRuns(p.k, p.a, p.b)[p.lost].outcome, "onlyB");
  const low = (generals.snapshots as Any).aLower(p);
  const runs = chainRuns(low.k, low.a, low.b);
  assert.deepEqual(runs.filter((r) => r.outcome === "onlyA" || r.outcome === "onlyB").map((r) => r.lost), [3]);
  assert.equal(runs[low.lost].outcome, "onlyA");
  // A click on a row of the table selects that run; changing k resets the rule to waiting for every message.
  assert.equal((generals.pointer as Any)(p, { phase: "click", target: "r0" }).lost, 0);
  assert.deepEqual(generals.update!({ ...p, k: 5 } as Any, "k"), { k: 5, a: 2, b: 3, lost: 5 });
});

test("im-smr: replica 2 differs and replica 3 agrees by default; the snapshot makes all three agree", () => {
  const p: Any = defaults(smr);
  const fin = (i: number) => trace(ORDERS[i])[3];
  assert.ok(!same(fin(p.order2), fin(0)));
  assert.ok(same(fin(p.order3), fin(0)));
  assert.deepEqual([ORDERS[p.order2], ORDERS[p.order3]], [["c2", "c1", "c3"], ["c3", "c1", "c2"]]);
  const agree = (smr.snapshots as Any).agree(p);
  assert.ok(same(fin(agree.order2), fin(0)) && same(fin(agree.order3), fin(0)));
  assert.match(smr.describe(st(agree), "zh"), /三个副本的最终状态相同/);
});

test("every figure renders every snapshot at both widths in both languages", () => {
  for (const f of [flp, generals, smr] as Any[]) {
    const p = defaults(f);
    const states = [p, ...Object.values(f.snapshots ?? {}).map((s: Any) => s(p))];
    for (const q of states) for (const w of [660, 330]) for (const lang of ["zh", "en"]) {
      const svg = f.render({ ...st(q, w), lang }, lang);
      assert.ok(svg.startsWith("<svg") && svg.length > 1000, `${f.name} ${w} ${lang}`);
    }
  }
});
