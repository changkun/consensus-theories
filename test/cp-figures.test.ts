// The figures of chapter 26 operated through their parameters: each control
// changes what its label says, and the default states show what the text quotes.
// Neither figure draws an option: both keep to the marks of Part IV (ink tones,
// the shared dashes, magenta for the marked week, no option colour, no fault).

import { test } from "node:test";
import assert from "node:assert/strict";
import queue from "../src/figures/cp-queue.ts";
import scopeFig, { scope } from "../src/figures/cp-scope.ts";
import { DOT_DASH, MARK_DASH } from "../src/figures/lib/marks.ts";
import { R } from "../src/figures/lib/roles.ts";
import { C } from "bookkit/figures/lib/theme.ts";

type Fig = { params: Record<string, { default: unknown }>; snapshots?: Record<string, (p: any) => any>; update?: (p: any, k: string) => any; render: (s: any, l: "zh" | "en") => string; describe: (s: any, l: "zh" | "en") => string };
const defaults = (f: Fig) => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, v.default]));
const state = (p: unknown, t = 0, w = 660) => ({ p, t, w, uid: "t" });

test("cp-queue: the default is Moot at 90 a week against 40, and each control moves what it names", () => {
  const f = queue as unknown as Fig;
  const p = defaults(f);
  assert.equal(f.describe(state(p), "zh"), "每周到达 90，能评审 40：积压每周增加 50，第 8 周到达的提案要等 10 周。每周 27 个值得合入的提案：被评审 12（占 44%），进入积压 15，误拒 0。");
  assert.match(f.describe(state(f.snapshots!["a-year-ago"](p)), "zh"), /没有积压.*被评审 9（占 100%）/);
  assert.match(f.describe(state(f.snapshots!.newest(p)), "zh"), /积压每周增加 50；被评审的不必等.*被评审 12（占 44%）/);
  assert.match(f.describe(state(f.snapshots!.filter(p)), "zh"), /进入队列 36\.9，剩下的评审能力 40：队列不再增长。.*被评审 24\.3（占 90%），进入积压 0，误拒 2\.7/);
  assert.match(f.describe(state(f.snapshots!["screened-by-people"](p)), "zh"), /剩下的评审能力 31：积压每周增加 5\.9.*被评审 20\.4（占 76%），进入积压 3\.9，误拒 2\.7/);
  // Capacity, the share worth merging and the filter's rates each change the text.
  assert.match(f.describe(state({ ...p, capacity: 60 }), "zh"), /积压每周增加 30/);
  assert.match(f.describe(state({ ...p, good: 0.5 }), "zh"), /每周 45 个值得合入的提案/);
  assert.match(f.describe(state({ ...p, rule: "filter", passGood: 0.8 }), "zh"), /误拒 5\.4/);
  assert.match(f.describe(state({ ...p, rule: "filter", passBad: 0.5 }), "zh"), /进入队列 55\.8/);
  for (const w of [660, 330]) for (const s of [p, ...Object.values(f.snapshots!).map((g) => g(p))]) {
    const svg = f.render(state(s, 0, w), "zh");
    assert.ok(svg.startsWith("<svg"));
    assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
  }
  // Extremes stay drawable.
  for (const s of [{ ...p, arrivals: 150, capacity: 10 }, { ...p, rule: "filter", screenCost: 0.3, arrivals: 150, capacity: 10 }, { ...p, good: 0.05 }])
    assert.doesNotMatch(f.render(state(s), "zh"), /NaN|undefined/);
});

test("cp-scope: the default leaves the share unchanged; the snapshots move it", () => {
  const f = scopeFig as unknown as Fig;
  const p = defaults(f);
  assert.equal(f.describe(state(p), "zh"), "每周提案 30 → 90。要进入共享状态的提案 24 → 72（3 倍），占全部的 80% → 80%；冲突对 55.2 → 511.2（9.3 倍）。所有数值都是为说明而设的。");
  assert.match(f.describe(state(f.snapshots!.apart(p)), "zh"), /24 → 18（0\.8 倍），占全部的 80% → 20%；冲突对 55\.2 → 30\.6/);
  assert.match(f.describe(state(f.snapshots!.both(p)), "zh"), /24 → 36（1\.5 倍），占全部的 80% → 40%；冲突对 55\.2 → 126（2\.3 倍）/);
  // Agreement on shared state falls exactly when k x1 < x0.
  for (const k of [1, 2, 3, 4, 5]) for (const x1 of [0.1, 0.2, 0.3, 0.5, 0.8]) {
    const s = scope({ k, x0: 0.8, x1, h: 0.2 });
    assert.equal(s.s1 < s.s0, k * x1 < 0.8 - 1e-12);
  }
  assert.match(f.describe(state({ ...p, h: 0.1 }), "zh"), /冲突对 27\.6 → 255\.6/);
  for (const w of [660, 330]) for (const s of [p, ...Object.values(f.snapshots!).map((g) => g(p)), { ...p, x0: 0, x1: 0 }, { ...p, k: 5, x1: 1, h: 0.5 }]) {
    const svg = f.render(state(s, 0, w), "zh");
    assert.ok(svg.startsWith("<svg"));
    assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
  }
});

test("cp-scope: the chapter's numbers and exercise 2", () => {
  const base = { k: 3, x0: 0.8, x1: 0.8, h: 0.2 };
  const s = scope(base);
  assert.equal(s.s0, 24);
  assert.equal(s.s1, 72);
  assert.equal(Math.round((s.p1 / s.p0) * 10) / 10, 9.3);
  const both = scope({ ...base, x1: 0.4 });
  assert.ok(Math.abs(both.s1 - 36) < 1e-9);
  assert.ok(Math.abs(both.p1 - 126) < 1e-9);
  assert.equal(Math.round((both.p1 / both.p0) * 10) / 10, 2.3);
  // Exercise 2: fewer proposals on shared state, and fewer conflicting pairs, exactly when x1 < 0.8 / 3.
  for (const x1 of [0.2, 0.25, 0.26, 0.27, 0.3]) {
    const t = scope({ ...base, x1 });
    assert.equal(t.s1 < t.s0, x1 < 0.8 / 3);
    for (const h of [0.05, 0.2, 0.5]) { const u = scope({ ...base, x1, h }); assert.equal(u.p1 < u.p0, x1 < 0.8 / 3); }
  }
  const q = scope({ ...base, x1: 0.25 });
  assert.ok(Math.abs(q.s1 - 22.5) < 1e-9);
  assert.equal(Math.round(q.p0 * 10) / 10, 55.2);
  assert.equal(Math.round(q.p1 * 10) / 10, 48.4);
});

test("cp-queue and cp-scope: ink tones only, shared dashes, no option colour", () => {
  const NEUTRAL = new Set<string>([C.ink, C.ink2, C.ink3, C.paper, C.panel, C.rule, C.grid, R.mark]);
  for (const f of [queue, scopeFig] as unknown as Fig[]) {
    const p = defaults(f);
    for (const s of [p, ...Object.values(f.snapshots!).map((g) => g(p))]) for (const w of [660, 330]) {
      const svg = f.render(state(s, 0, w), "zh");
      for (const c of [R.a, R.b, R.c, R.d, R.e, R.decided]) assert.ok(!svg.includes(c), c);
      for (const m of svg.matchAll(/var\(--fig-[a-z0-9-]+\)/g)) assert.ok(NEUTRAL.has(m[0]), m[0]);
      for (const m of svg.matchAll(/stroke-dasharray="([^"]*)"/g)) assert.ok([MARK_DASH, DOT_DASH].includes(m[1]), m[1]);
    }
  }
});

test("cp-queue: the filter's parameters act; moving one selects the filter", () => {
  const f = queue as unknown as Fig;
  const p = defaults(f);
  for (const key of ["passGood", "passBad", "screenCost"]) assert.equal(f.update!({ ...p, [key]: 0.1 }, key).rule, "filter");
  for (const key of ["arrivals", "capacity", "good", "rule"]) assert.equal(f.update!(p, key).rule, "fifo");
  // Newest first says inside the wait panel that the rest wait indefinitely.
  assert.match(f.render(state(f.snapshots!.newest(p)), "zh"), /其余 56% 一直等/);
});

test("cp-scope: the two pair bars are drawn to one linear scale", () => {
  const f = scopeFig as unknown as Fig;
  const p = defaults(f);
  for (const s of [p, ...Object.values(f.snapshots!).map((g) => g(p))]) {
    const svg = f.render(state(s, 0, 660), "zh");
    const bars = [...svg.matchAll(/<rect[^>]*width="([0-9.]+)"[^>]*fill:var\(--fig-ink-2\)/g)].map((m) => Number(m[1]));
    // The last two ink-2 rectangles are the pair bars, after the two shared parts of the volume.
    const [b0, b1] = bars.slice(-2);
    const v = scope(s);
    assert.ok(Math.abs(b1 / b0 - v.p1 / v.p0) < 0.01, `${b1 / b0} against ${v.p1 / v.p0}`);
  }
});
