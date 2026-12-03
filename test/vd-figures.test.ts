// The chapter 7 figures, operated through their own controls: each poster,
// snapshot and button shows what the text and the captions say, and the
// numbers come from the simulation.

import { test } from "node:test";
import assert from "node:assert/strict";
import approx from "../src/figures/vd-approx.ts";
import median, { outcomes } from "../src/figures/vd-median.ts";
import { WORKED, runS0 } from "../src/sim/approx.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const defaults = (f: Any) => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, (v as Any).default]));
const st = (p: Any, w = 660, t = 0) => ({ p, t, w, uid: "t", lang: "zh" as const });
const action = (f: Any, zh: string) => f.actions.find((a: Any) => a.label.zh === zh);

test("every state the chapter shows renders at both widths with text of 11 px or more", () => {
  for (const f of [approx, median] as Any[]) {
    const p = defaults(f);
    const states = [p, ...Object.values(f.snapshots ?? {}).map((s: Any) => s(p))];
    for (const q of states) for (const w of [660, 330]) {
      const ts = f.timeline ? [0, f.timeline.poster(q), f.timeline.duration(q)] : [0];
      for (const t of ts) {
        const out = f.render(st(q, w, t), "zh") + f.render(st(q, w, t), "en");
        for (const m of out.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(m[1]) >= 11, `${f.name}: font-size ${m[1]}`);
        assert.match(out, /^<svg class="fig-svg" viewBox="0 0 (\d+) /);
      }
    }
  }
});

test("vd-approx: the defaults are the worked example, and the poster is its third round", () => {
  const p: Any = defaults(approx);
  assert.deepEqual([p.x1, p.x2, p.x3, p.lo, p.hi, p.rule], [...WORKED.inputs, WORKED.lo, WORKED.hi, "dolev"]);
  assert.equal(approx.timeline!.poster(p), 3);
  const sim = runS0(WORKED, 3);
  assert.deepEqual(sim[3].values, [14, 15, 15]);
  assert.equal(approx.describe(st(p, 660, 0), "zh"), "三个正确进程的输入是 10、12、18，宽度 8。");
  assert.equal(approx.describe(st(p, 660, 1), "zh"),
    "第 1 轮后，三个正确进程的值是 11、15、15，宽度 4，是上一轮宽度 8 的一半。都在输入的范围 [10, 18] 内。这一轮拜占庭进程给进程 1 发 −1000，给另外两个进程发 1000。");
  assert.match(approx.describe(st(p, 660, 3), "zh"), /^第 3 轮后，三个正确进程的值是 14、15、15，宽度 1，是上一轮宽度 2 的一半。/);
  assert.match(approx.describe(st(p, 660, 6), "zh"), /14\.875、15、15，宽度 0\.125/);
});

test("vd-approx: without trimming the values leave the inputs' range and stay 500 apart", () => {
  const p: Any = (approx.snapshots as Any).mean(defaults(approx));
  assert.match(approx.describe(st(p, 660, 1), "zh"), /值是 −240、260、260，宽度 500，比上一轮的 8 宽。有值超出了输入的范围 \[10, 18\]。/);
  assert.match(approx.describe(st(p, 660, 2), "zh"), /值是 −180、320、320，宽度 500，与上一轮相同。/);
  assert.match(approx.render(st(p, 660, 1), "zh"), /超出输入的范围/);
});

test("vd-approx: one value sent to all makes the three values equal after one round", () => {
  const p: Any = (approx.snapshots as Any).same(defaults(approx));
  assert.equal(approx.describe(st(p, 660, 1), "zh"),
    "第 1 轮后，三个正确进程的值是 15、15、15，宽度 0。都在输入的范围 [10, 18] 内。这一轮拜占庭进程给三个进程都发 1000。");
});

test("vd-approx: inputs set by the reader keep every round inside their range", () => {
  for (const [x1, x2, x3] of [[0, 30, 15], [5, 5, 29], [30, 0, 0]]) for (const [lo, hi] of [[-1000, 1000], [1000, -1000], [7, 7], [0, 30]]) {
    const p: Any = { ...defaults(approx), x1, x2, x3, lo, hi };
    for (let t = 1; t <= 6; t++) assert.match(approx.describe(st(p, 660, t), "zh"), /都在输入的范围/);
  }
});

test("vd-median: the default, the skewed inputs, and the three buttons", () => {
  const p: Any = defaults(median);
  assert.equal(median.describe(st(p), "zh"),
    "正确进程的输入是 10、20、30、40、50，两个拜占庭进程的值是 150 和 200。七个值的中位数是 40，在区间有效性的范围 [20, 40] 内。近似一致一轮的函数值是 40，在区间有效性的范围 [20, 40] 内。七个值的平均是 71.4，在输入的范围 [10, 50] 之外。");
  const skew = (median.snapshots as Any).skew(p);
  assert.match(median.describe(st(skew), "zh"), /近似一致一轮的函数值是 60，在输入的范围 \[10, 90\] 内，不在区间有效性的范围 \[20, 40\] 内。/);
  const low = action(median, "两个都放在最低处").run(p);
  assert.match(median.describe(st(low), "zh"), /中位数是 20，.*函数值是 20，.*平均是 7\.1，在输入的范围 \[10, 50\] 之外。/);
  const high = action(median, "两个都放在最高处").run(p);
  assert.match(median.describe(st(high), "zh"), /中位数是 40，/);
  const split = action(median, "一低一高").run(p);
  assert.match(median.describe(st(split), "zh"), /中位数是 30，.*函数值是 30，.*平均是 42\.9，在输入的范围 \[10, 50\] 内，不在区间有效性的范围 \[20, 40\] 内。/);
});

test("vd-median: over every placement of the two values, the median stays in [g2, g4] and one round in [g1, g5]", () => {
  for (const preset of ["even", "skew"]) {
    let meanLeft = false;
    for (let b1 = -50; b1 <= 200; b1 += 5) for (let b2 = -50; b2 <= 200; b2 += 5) {
      const o = outcomes({ preset, b1, b2 });
      assert.ok(o.median >= o.interval[0] && o.median <= o.interval[1]);
      assert.ok(o.round >= o.range[0] && o.round <= o.range[1]);
      if (o.mean < o.range[0] || o.mean > o.range[1]) meanLeft = true;
    }
    // With the sliders' bounds the mean leaves [10, 50]; it cannot leave [10, 90].
    assert.equal(meanLeft, preset === "even");
  }
});
