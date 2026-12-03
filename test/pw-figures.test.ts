// The governance figure of chapter 22 operated through its parameters: the
// default is the worked case the text walks through, each control changes what
// the Facilitator rules, and the comparison panel says only what the sources say.

import { test } from "node:test";
import assert from "node:assert/strict";
import governance from "../src/figures/pw-governance.ts";

type Fig = { params: Record<string, { default: unknown }>; snapshots?: Record<string, (p: any) => any>; render: (s: any, l: "zh" | "en") => string; describe: (s: any, l: "zh" | "en") => string; timeline?: any };
const f = governance as unknown as Fig;
const defaults = Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, v.default]));
const state = (p: unknown, t = 0, w = 660) => ({ p, t, w, uid: "t" });
const keys = (q: unknown) => f.timeline.keyframes(q, "zh").map((k: { label: string }) => k.label);

test("pw-governance: the default is the worked case of the text", () => {
  const p = defaults;
  assert.equal(f.timeline.duration(p), 7);
  assert.deepEqual(keys(p), ["提出提案", "澄清问题", "反应轮", "提案人回应", "反对轮 1：乙", "反对轮 1：丙", "整合", "反对轮 2 · 通过"]);
  assert.equal(f.timeline.poster(p), 4);
  assert.equal(
    f.describe(state(p, 4), "zh"),
    "第 5 步，反对轮 1：主持人检验乙的顾虑，记为反对。 这次推演：2 项顾虑中 1 项算作反对；修改后的提案在第 2 轮反对中通过；戊缺席。",
  );
  assert.match(f.describe(state(p, 5), "zh"), /主持人检验丙的顾虑，不算反对/);
  assert.match(f.describe(state(p, 2), "zh"), /乙、丙、丁依次说出/);
  // At the poster all four questions are answered and the verdict is that it counts.
  const poster = f.render(state(p, 4), "zh");
  assert.equal(poster.match(/class="pw-argued"/g)?.length, 4);
  assert.doesNotMatch(poster, /class="pw-unargued"/);
  assert.match(poster, /class="pw-chip-current"/);
  assert.match(poster, /class="pw-speaking"/);
  assert.match(poster, /class="pw-status-counts"/);
});

test("pw-governance: the proposal is shown adopted only at the last step", () => {
  for (const q of [defaults, ...Object.values(f.snapshots!).map((g) => g(defaults))]) {
    const n = f.timeline.duration(q);
    for (let t = 0; t <= n; t++) {
      const svg = f.render(state(q, t), "zh");
      assert.equal(/class="pw-proposal-adopted"/.test(svg), t === n, `t=${t}`);
      assert.equal(/class="pw-proposal"/.test(svg), t !== n, `t=${t}`);
    }
  }
  const last = f.render(state(defaults, 7), "zh");
  assert.match(last, /class="pw-status-resolved"/);
  assert.match(last, /class="pw-status-discarded"/);
});

test("pw-governance: each control changes what the Facilitator or the Secretary rules", () => {
  const p = defaults;
  const s = f.snapshots!;
  // One argument missing: the concern is discarded, no integration, adopted unchanged.
  assert.deepEqual(keys(s["no-argument-3"](p)), ["提出提案", "澄清问题", "反应轮", "提案人回应", "反对轮 1：乙", "反对轮 1：丙", "反对轮 1 · 通过"]);
  assert.match(f.describe(state(s["no-argument-3"](p), 4), "zh"), /主持人检验乙的顾虑，不算反对。 这次推演：2 项顾虑都不算反对；原提案在第 1 轮反对中通过/);
  for (const k of ["k1", "k2", "k3", "k4"]) {
    const svg = f.render(state({ ...p, [k]: false }, 4), "zh");
    assert.equal(svg.match(/class="pw-unargued"/g)?.length, 1, k);
  }
  // A claimed violation goes to the Secretary.
  assert.match(f.describe(state(s["violation-dismissed"](p), 4), "zh"), /秘书解释乙所称的违反章程，不算反对/);
  assert.match(f.describe(state({ ...p, b: "violation-yes" }, 4), "zh"), /秘书解释乙所称的违反章程，记为反对/);
  assert.equal(f.timeline.duration({ ...p, b: "violation-yes" }), 7);
  // No concern from B: one test, adopted in the first round.
  assert.deepEqual(keys({ ...p, b: "none" }).slice(4), ["反对轮 1：丙", "反对轮 1 · 通过"]);
  // The circle lead present: one more speaker in the reaction round, the same result.
  assert.match(f.describe(state(s["nobody-absent"](p), 2), "zh"), /乙、丙、丁、戊依次说出/);
  assert.match(f.describe(state(s["nobody-absent"](p), 7), "zh"), /修改后的提案在第 2 轮反对中通过；无人缺席。$/);
});

test("pw-governance: the reporting line says where its sources stop", () => {
  const q = f.snapshots!["reporting-line"](defaults);
  const lines = Array.from({ length: 8 }, (_, t) => f.describe(state(q, t), "zh"));
  assert.match(lines[0], /常规汇报线中，提案交给谁、怎样提出：来源没有说明；本例设甲交给上级戊。/);
  for (const t of [1, 2, 3]) assert.match(lines[t], /常规汇报线中，要不要、怎样听取其他人：本章的来源没有说明。/);
  assert.match(lines[4], /常规汇报线中，顾虑由谁判断、按什么标准：来源没有说明。/);
  assert.match(lines[6], /常规汇报线中，要不要为消除顾虑修改提案：来源没有说明。/);
  assert.match(lines[7], /常规汇报线中，戊缺席时怎样决定：来源没有说明。/);
  assert.match(f.describe(state({ ...q, absent: false }, 7), "zh"), /常规汇报线中，按直接监督，由上级戊下指令（本书的解释）。/);
  assert.doesNotMatch(f.describe(state(defaults, 0), "zh"), /常规汇报线/);
  for (let t = 0; t <= 7; t++) assert.match(f.render(state(q, t), "zh"), /class="pw-line-step"/);
  assert.doesNotMatch(f.render(state(defaults, 4), "zh"), /class="pw-line-step"/);
});

test("pw-governance: every state renders at both widths and in both languages", () => {
  const variants = [defaults, ...Object.values(f.snapshots!).map((g) => g(defaults)), { ...defaults, b: "violation-yes" }, { ...defaults, b: "none" }];
  for (const w of [660, 330]) for (const q of variants) for (let t = 0; t <= f.timeline.duration(q); t++)
    for (const lang of ["zh", "en"] as const) {
      const svg = f.render(state(q, t, w), lang);
      assert.ok(svg.startsWith("<svg"));
      // No text below the book's smallest size.
      for (const m of svg.matchAll(/font-size="([\d.]+)"/g)) assert.ok(Number(m[1]) >= 11, `font-size ${m[1]}`);
    }
  assert.match(f.describe(state(defaults, 4), "en"), /^Step 5, /);
});
