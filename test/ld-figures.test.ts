// The chapter 6 figures, operated through their own controls: each poster,
// snapshot, button and click does what the text and the captions say.

import { test } from "node:test";
import assert from "node:assert/strict";
import benor from "../src/figures/ld-benor.ts";
import rounds, { columns, NS, SEEDS } from "../src/figures/ld-rounds.ts";
import sample from "../src/figures/ld-sample.ts";
import { WORKED } from "../src/sim/ld-sampling.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const defaults = (f: Any) => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, (v as Any).default]));
const st = (p: Any, w = 660, t = 0) => ({ p, t, w, uid: "t", lang: "zh" as const });
const action = (f: Any, zh: string) => f.actions.find((a: Any) => a.label.zh === zh);

test("every state the chapter shows renders at both widths with text of 11 px or more", () => {
  for (const f of [benor, rounds, sample] as Any[]) {
    const p = defaults(f);
    const states = [p, ...Object.values(f.snapshots ?? {}).map((s: Any) => s(p))];
    for (const q of states) for (const w of [660, 330]) {
      const t = f.timeline ? f.timeline.poster(q) : 0;
      const out = f.render(st(q, w, t), "zh") + f.render(st(q, w, t), "en");
      for (const m of out.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(m[1]) >= 11, `${f.name}: font-size ${m[1]}`);
      assert.match(out, /^<svg class="fig-svg" viewBox="0 0 (\d+) /);
    }
  }
});

test("ld-benor: the poster is process 1 declining to decide on one 0; the cut rule decides there", () => {
  const p: Any = defaults(benor);
  assert.equal(p.rule, "full");
  const t = benor.timeline!.poster(p);
  assert.equal(t, 8);
  assert.match(benor.describe(st(p, 660, t), "zh"), /进程 1 收齐 2 份提议（0、\?），只有 1 个 0，不到 f \+ 1 = 2 个，不决定，沿用 0。/);
  const cut = { ...p, rule: "one" };
  assert.match(benor.describe(st(cut, 660, t), "zh"), /进程 1 收齐 2 份提议（0、\?），决定 0。/);
});

test("ld-benor: at the last step all decide 1, or two values with the cut rule", () => {
  const p: Any = defaults(benor);
  const end = benor.timeline!.duration(p);
  assert.equal(end, 24);
  const full = benor.render(st(p, 660, end), "zh");
  // The text a reader sees, with the decided value drawn as its own token.
  const plain = (svg: string) => svg.replace(/<[^>]+>/g, "");
  assert.match(plain(full), /已决定 1（第 2 轮）/);
  assert.doesNotMatch(plain(full), /已决定 0/);
  // The decided value keeps its color inside a seal-red frame; the card takes no role.
  assert.match(full, /已决定 <\/text><rect[^>]*stroke:var\(--fig-c8\);"\/><text[^>]*fill:var\(--fig-c2\);">1<\/text>/);
  assert.doesNotMatch(full, /rx="6"[^>]*stroke:var\(--fig-c8\)/);
  assert.doesNotMatch(benor.describe(st(p, 660, end), "zh"), /两个值/);
  const cut = { ...p, rule: "one" };
  assert.match(plain(benor.render(st(cut, 660, end), "zh")), /已决定 0（第 1 轮）/);
  assert.match(benor.describe(st(cut, 660, end), "zh"), /两个值都被决定了：一致性被破坏/);
});

test("ld-rounds: the numbers the text quotes", () => {
  const p: Any = defaults(rounds);
  assert.equal(p.f, "max");
  assert.deepEqual(NS, [3, 5, 7, 9, 11]);
  assert.equal(SEEDS, 60);
  assert.equal(rounds.describe(st(p), "zh"), "f = (n − 1)/2 时，n = 11 的平均轮数：拆分调度 1043，随机调度 11.5（各 60 个种子）；拆分调度的期望是 1025 轮。");
  const one = (rounds.snapshots as Any).one(p);
  assert.equal(rounds.describe(st(one), "zh"), "f = 1 时，n = 11 的平均轮数：拆分调度 2.9，随机调度 1.0（各 60 个种子）；拆分调度的期望是 2.8 轮。");
  // Every run decided, under both schedulers.
  for (const mode of ["max", "one"]) for (const c of columns(mode)) {
    assert.equal(c.split.length, SEEDS);
    assert.ok(c.rand.every((v) => Number.isFinite(v) && v >= 1));
  }
});

test("ld-sample: the default is the worked example, ending all x", () => {
  const p: Any = defaults(sample);
  assert.equal(p.log, WORKED.log);
  assert.equal(sample.describe(st(p), "zh"), "第 6 次相遇之后：x 5 个，y 0 个，空白 0 个。上一次是 3 遇到 5，5 由空白变成 x。全部是 x，此后不再变化。");
});

test("ld-sample: clicking two agents and the numbered button add the same meeting", () => {
  const clear = action(sample, "清空");
  let p: Any = clear.run(defaults(sample));
  assert.equal(p.log, "");
  const click = (q: Any, i: number) => (sample.pointer as Any)(q, { phase: "click", target: `g${i}`, x: 0, y: 0, w: 660 });
  const byClick = click(click(p, 1), 4);
  assert.equal(byClick.log, "1>4");
  assert.equal(byClick.pick, "");
  assert.match(sample.describe(st(click(p, 1)), "zh"), /已选发起者 1，再点一个响应者。/);
  const byKeys = action(sample, "按上面的编号进行一次").run({ ...p, a: 1, b: 4 });
  assert.equal(byKeys.log, "1>4");
  assert.equal(sample.describe(st(byKeys), "zh"), "第 1 次相遇之后：x 3 个，y 1 个，空白 1 个。上一次是 1 遇到 4，4 由 y 变成空白。");
  // Undo removes it; changing the start clears the log.
  assert.equal(action(sample, "撤销一步").run(byKeys).log, "");
  assert.equal((sample.update as Any)({ ...byKeys, start: "12" }, "start").log, "");
  // A random step is a meeting of two distinct agents and depends only on the log.
  const r1 = action(sample, "随机一次").run(p), r2 = action(sample, "随机一次").run(p);
  assert.equal(r1.log, r2.log);
  const [i, j] = r1.log.split(">").map(Number);
  assert.ok(i !== j && i >= 1 && j >= 1 && i <= 5 && j <= 5);
});

test("ld-sample: n random meetings add n tokens; the snapshots", () => {
  const p: Any = action(sample, "清空").run(defaults(sample));
  assert.equal(action(sample, "随机 n 次").run(p).log.split(" ").length, 5);
  const even = (sample.snapshots as Any).even(defaults(sample));
  assert.equal(even.log.split(" ").length, 48);
  assert.match(sample.describe(st(even), "zh"), /^第 48 次相遇之后：x 4 个，y 11 个，空白 9 个。/);
  const slush = (sample.snapshots as Any).slush(defaults(sample));
  assert.equal(slush.proto, "slush");
  assert.match(sample.describe(st(slush), "zh"), /^第 12 次抽样之后：x 10 个，y 2 个。上一次 8 问了 2、3、4：2 个 x、1 个 y，门槛 2，8 不变。/);
  // In Slush a click on an agent is a query by that agent of k others.
  const q = (sample.pointer as Any)({ ...slush, log: "" }, { phase: "click", target: "g3", x: 0, y: 0, w: 660 });
  const [u, peers] = q.log.split(":");
  assert.equal(u, "3");
  assert.equal(peers.split(",").length, 3);
  assert.ok(!peers.split(",").includes("3"));
});
