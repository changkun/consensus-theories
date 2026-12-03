// The figures of chapter 19 operated through their parameters: each control
// changes what its label says, and the default states show what the text quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import trace from "../src/figures/ag-trace.ts";
import garbage from "../src/figures/ag-garbage.ts";
import friction from "../src/figures/ag-friction.ts";

type Fig = { params: Record<string, { default: unknown }>; snapshots?: Record<string, (p: any) => any>; render: (s: any, l: "zh" | "en") => string; describe: (s: any, l: "zh" | "en") => string; timeline?: any };
const defaults = (f: Fig) => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, v.default]));
const state = (p: unknown, t = 0, w = 660) => ({ p, t, w, uid: "t" });

test("ag-trace: the movement rule changes the decisions, the keyframes say what happens", () => {
  const f = trace as unknown as Fig;
  const p = defaults(f);
  const keys = (q: unknown) => f.timeline.keyframes(q, "zh").map((k: { label: string }) => k.label);
  assert.deepEqual(keys(p), ["U 出现", "V 出现；U 以逃离做出", "没有新的机会，也没有做出决定", "W 出现；W 以忽略做出", "没有新的机会，也没有做出决定", "V 以解决做出"]);
  assert.deepEqual(keys(f.snapshots!.makers(p)).filter((_: string, i: number) => i % 2 === 1), ["V 出现；V 以忽略做出", "W 出现；W 以忽略做出", "U 以解决做出"]);
  assert.deepEqual(keys(f.snapshots!.problems(p)).filter((_: string, i: number) => i % 2 === 1), ["V 出现；U 以逃离做出", "W 出现；V 以逃离做出", "没有新的机会，也没有做出决定"]);
  assert.equal(keys(f.snapshots!.neither(p))[3], "W 出现；U 以解决做出；W 以忽略做出");
  for (const w of [660, 330]) for (const s of [p, ...Object.values(f.snapshots!).map((g) => g(p))])
    for (let t = 0; t <= 6; t++) assert.ok(f.render(state(s, t, w), "zh").startsWith("<svg"));
  assert.match(f.describe(state(p, 4), "zh"), /^第 4 期。U：第 2 期以逃离做出；V：待决，挂着 4 个问题，需要 4\.0，已投入 2\.0；W：第 4 期以忽略做出。$/);
});

test("ag-garbage: each structure control changes the organization run", () => {
  const f = garbage as unknown as Fig;
  const p = defaults(f);
  // Default: moderate load, unsegmented access, specialized decisions, equal energy (1021).
  assert.match(f.describe(state(p), "zh"), /决策专门化.*做出 36 个决定：解决 0 个，忽略 0 个，逃离 36 个；平均每次运行有 20 个问题没有解决。相等的比较：没有。$/);
  assert.match(f.describe(state(f.snapshots!.light(p)), "zh"), /做出 36 个决定：解决 0 个，忽略 16 个，逃离 20 个.*相等的比较：没有/);
  assert.match(f.describe(state(f.snapshots!.specialized(p)), "zh"), /访问专门化.*做出 28 个决定：解决 15 个，忽略 13 个，逃离 0 个.*相等的比较：没有/);
  assert.match(f.describe(state(f.snapshots!["unsegmented-decisions"](p)), "zh"), /决策不分段.*相等的比较：四次运行共 420 次/);
  // The article's values appear for an organization of its Table 5 (1221), not for the default.
  assert.match(f.render(state(f.snapshots!.specialized(p)), "zh"), />原文</);
  assert.doesNotMatch(f.render(state(p), "zh"), />原文</);
  for (const w of [660, 330]) for (const entry of ["aa", "ab", "ba", "bb"]) assert.ok(f.render(state({ ...p, entry }, 0, w), "zh").startsWith("<svg"));
});

test("ag-friction: the controls move the kurtosis as the text says", () => {
  const f = friction as unknown as Fig;
  const p = defaults(f);
  const k = (q: unknown) => Number(/峰度 ([\d.]+)/.exec(f.describe(state(q), "zh"))![1]);
  assert.equal(k(f.snapshots!["no-friction"](p)), 3);
  assert.equal(k(f.snapshots!["low-threshold"](p)), 3.9);
  assert.equal(k(p), 15.7);
  assert.ok(k({ ...p, blowOver: true }) > k(p));
  assert.ok(k(f.snapshots!.gridlock(p)) > 3);
  for (const w of [660, 330]) assert.ok(f.render(state(p, 0, w), "zh").startsWith("<svg"));
});
