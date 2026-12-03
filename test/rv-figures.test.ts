// The figures of chapter 25 operated through their parameters: each control
// changes what its label says, and the default states show what the text
// quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import march from "../src/figures/rv-march.ts";
import zollman from "../src/figures/rv-zollman.ts";

type Fig = { params: Record<string, { default: unknown }>; snapshots?: Record<string, (p: any) => any>; actions?: { run: (p: any) => any }[]; render: (s: any, l: "zh" | "en") => string; describe: (s: any, l: "zh" | "en") => string };
const defaults = (f: Fig) => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, v.default]));
const state = (p: unknown, t = 0, w = 660) => ({ p, t, w, uid: "t" });

test("rv-march: the two rates and turnover move the code's knowledge as the text says", () => {
  const f = march as unknown as Fig;
  const p = defaults(f);
  const m = (q: unknown) => Number(/规范的知识平均 ([\d.]+)/.exec(f.describe(state(q), "zh"))![1]);
  assert.match(f.describe(state(p), "zh"), /r₁ = 0\.1，.*r₂ = 0\.5，.*r₃ = 0。80 次运行全部达到均衡，最晚在第 128 期。均衡时规范的知识平均 0\.83（原文图上约 0\.95）。$/);
  assert.equal(m(f.snapshots!.fast(p)), 0.67);
  assert.equal(m(f.snapshots!["fast-code"](p)), 0.86);
  assert.match(f.describe(state(f.snapshots!.turnover(p)), "zh"), /没有均衡。第 20 期规范的知识平均 0\.79（原文图上约 0\.85），成员平均/);
  assert.ok(m({ ...p, r1: 0.9, r3: 0.3 }) > m({ ...p, r1: 0.9, r3: 0 }));
  for (const w of [660, 330]) for (const s of [p, ...Object.values(f.snapshots!).map((g) => g(p))]) {
    assert.ok(f.render(state(s, 0, w), "zh").startsWith("<svg"));
    assert.ok(f.render(state(s, 0, w), "en").startsWith("<svg"));
  }
});

test("rv-zollman: the network, its size and the gap select the table's row; the action gives another run", () => {
  const f = zollman as unknown as Fig;
  const p = defaults(f);
  assert.match(f.describe(state(p), "zh"), /^完全图，10 人，两种方法差 0\.001：10,000 次中 8,971 次所有人都确信新方法更好，平均 182 轮；1,029 次所有人都回到旧方法。/);
  assert.match(f.describe(state(f.snapshots!.cycle(p)), "zh"), /^环，10 人.*10,000 次中 9,720 次/);
  assert.match(f.describe(state(f.snapshots!["gap-0.01"](p)), "zh"), /差 0\.01：10,000 次中 9,763 次/);
  assert.match(f.describe(state(f.snapshots!.wheel(p)), "zh"), /^轮图，6 人.*10,000 次中 8,553 次/);
  // Both speed measures: the successful runs (the article's text) and all runs.
  assert.match(f.describe(state(p), "zh"), /平均 182 轮；.*全部运行平均 171 轮。/);
  assert.match(f.render(state(p), "zh"), />成功的运行平均用了几轮</);
  assert.match(f.render(state(f.snapshots!["all-runs"](p)), "zh"), />全部运行平均用了几轮（失败的也算）</);
  // Size 3 is reachable for the complete graph; a cycle or a wheel is raised to its least size.
  assert.match(f.describe(state(f.snapshots!["complete-3"](p)), "zh"), /^完全图，3 人.*平均 476 轮；.*全部运行平均 324 轮。/);
  const upd = (zollman as unknown as { update: (p: any, k: string) => any }).update;
  assert.equal(upd({ ...p, net: "wheel", n: 3 }, "n").n, 5);
  assert.equal(upd({ ...p, net: "cycle", n: 3 }, "net").n, 4);
  assert.match(f.describe(state({ ...p, net: "wheel", n: 3 }), "zh"), /^轮图，5 人/);
  const next = f.actions![0].run(p);
  assert.equal(next.seed, 2);
  assert.notEqual(f.describe(state(next), "zh"), f.describe(state(p), "zh"));
  // The article's points appear only at the article's gap.
  assert.match(f.render(state(p), "zh"), />原文图读数</);
  assert.doesNotMatch(f.render(state(f.snapshots!["gap-0.01"](p)), "zh"), />原文图读数</);
  for (const w of [660, 330]) for (const s of [p, next, ...Object.values(f.snapshots!).map((g) => g(p))]) {
    assert.ok(f.render(state(s, 0, w), "zh").startsWith("<svg"));
    assert.ok(f.render(state(s, 0, w), "en").startsWith("<svg"));
  }
});
