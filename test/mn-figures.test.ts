// The chapter on manipulation and agenda control draws two figures: the manipulation
// finder (mn-finder) and McKelvey's agenda in the plane (mn-mckelvey). These tests render
// each at both widths and in both languages, operate their controls, and check that what
// they say matches src/sim/mn-strategy.ts and src/sim/spatial.ts.

import { test } from "node:test";
import assert from "node:assert/strict";
import finder, { lies, nextLie, swapPlaces, type FinderParams } from "../src/figures/mn-finder.ts";
import mck, { type McParams } from "../src/figures/mn-mckelvey.ts";
import { CONFIGS } from "../src/sim/spatial.ts";
import { R } from "../src/figures/lib/roles.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

const defaults = (f: AnyFigure) => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660, t = 0) => ({ p, t, w, uid: "t" }) as State<any>;
const fmt = (r: number[]) => r.map((o) => "ABCD"[o]).join("");

test("the finder renders every rule and every lie at both widths, in both languages", () => {
  const d = defaults(finder) as FinderParams;
  for (const rule of ["borda", "runoff", "irv", "plurality"]) {
    const n = lies({ ...d, rule }).length;
    for (let pick = 0; pick <= n; pick++) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
      const p = { ...d, rule, pick };
      const out = finder.render(state(p, w), lang);
      assert.match(out, /^<svg[^>]*viewBox/);
      assert.doesNotMatch(out, /NaN|undefined|null|\{/, `${rule} ${pick} ${w} ${lang}`);
      const desc = finder.describe(state(p, w), lang);
      assert.ok(desc.length > 20 && !/NaN|undefined|\{/.test(desc), desc);
    }
  }
});

test("the finder opens on the text's Borda lie and its runoff snapshot shows BCAD", () => {
  const d = defaults(finder) as FinderParams;
  const b = lies(d);
  assert.equal(b.length, 5);
  assert.deepEqual([fmt(b[0].truth), fmt(b[0].lie), b[0].tied], ["ABCD", "ACDB", false]);
  assert.equal(b.filter((x) => x.tied).length, 3);
  assert.match(finder.describe(state(d), "zh"), /^博尔达计数，5 张选票。如实投票：B 当选。找到 5 种有利的谎报，投票者 1、2 可以用；其中 3 种的结果取决于平局规则。第 1 种：投票者 1 真实的排序是 ABCD，谎报 ACDB 后，当选者从 B 变成 A/);
  const r = finder.snapshots!.runoff(d as never) as FinderParams;
  const rl = lies(r);
  assert.equal(rl.length, 9);
  assert.deepEqual([fmt(rl[0].truth), fmt(rl[0].lie), rl[0].tied], ["CBAD", "BCAD", false]);
  assert.match(finder.describe(state(r), "zh"), /如实投票：A 当选。找到 9 种有利的谎报，投票者 4、5 可以用；其中 3 种的结果取决于平局规则。第 1 种：投票者 4 真实的排序是 CBAD，谎报 BCAD 后，当选者从 A 变成 B/);
  // Plurality on these ballots: A and C tie, and the readout says so.
  assert.match(finder.describe(state({ ...d, rule: "plurality", pick: 0 }), "zh"), /如实投票时的结果取决于平局规则/);
});

test("the finder's controls: next lie cycles, a swap edits the ballot, a click returns to sincere ballots", () => {
  const d = defaults(finder) as FinderParams;
  let p = d;
  const seen: number[] = [];
  for (let i = 0; i < 6; i++) { p = nextLie(p); seen.push(p.pick); }
  assert.deepEqual(seen, [2, 3, 4, 5, 1, 2]);
  // Swap places 1 and 2 on ballot 1: ABCD becomes BACD, and the lie shown is cleared.
  const s = swapPlaces({ ...d, voter: 1, pos: 1 });
  assert.equal(s.profile.split(" ")[0], "BACD");
  assert.equal(s.pick, 0);
  // A click while a lie is shown returns to the sincere ballots; then a click moves an option up.
  const c1 = finder.pointer!(d as never, { phase: "click", x: 0, y: 0, w: 660, target: "chip:2:3" }) as FinderParams;
  assert.equal(c1.pick, 0);
  assert.equal(c1.profile, d.profile);
  const c2 = finder.pointer!(c1 as never, { phase: "click", x: 0, y: 0, w: 660, target: "chip:2:3" }) as FinderParams;
  assert.equal(c2.profile.split(" ")[2], "BACD");
});

test("the finder marks the two places the sliders select, and puts the narrow verdict under the row label", () => {
  const d = defaults(finder) as FinderParams;
  const count = (s: string) => s.split(`stroke:${R.mark}`).length - 1;
  // On the sincere ballots the only magenta mark is the selection (34 px wide, around two
  // places); with a lie shown, the dashed box around the liar's column replaces it.
  const sincere = finder.render(state({ ...d, pick: 0, voter: 2, pos: 2 }), "zh");
  assert.equal(count(sincere), 1);
  assert.ok(sincere.includes('width="34" height="54"'));
  assert.ok(!finder.render(state(d), "zh").includes('width="34"'));
  // Moving a slider returns to the sincere ballots.
  assert.equal((finder.update!({ ...d, pick: 3 } as never, "voter") as FinderParams).pick, 0);
  assert.equal((finder.update!({ ...d, pick: 3 } as never, "pos") as FinderParams).pick, 0);
  assert.equal((finder.update!({ ...d, pick: 3 } as never, "rule") as FinderParams).pick, 3);
  // At 330 px the verdict starts at the left margin, not under the first option's cell.
  assert.match(finder.render(state({ ...d, pick: 0 }, 330), "zh"), /<rect x="13"[^>]*stroke:var\(--fig-c8\);"\/><text[^>]*>B<\/text><text[^>]*> 当选/);
});

test("the McKelvey figure renders every step of every configuration at both widths, in both languages", () => {
  const d = defaults(mck) as McParams;
  for (const config of Object.keys(CONFIGS)) {
    const c = CONFIGS[config];
    const p = { ...d, config, tx: c.target[0], ty: c.target[1] };
    const k = mck.timeline!.duration(p as never);
    for (let t = 0; t <= k; t++) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
      const out = mck.render(state(p, w, t), lang);
      assert.match(out, /^<svg[^>]*viewBox/);
      assert.doesNotMatch(out, /NaN|undefined|null|\{/, `${config} ${t} ${w} ${lang}`);
      const desc = mck.describe(state(p, w, t), lang);
      assert.ok(desc.length > 20 && !/NaN|undefined|\{/.test(desc), desc);
    }
  }
});

test("the McKelvey figure: five steps by default, red only once the target is adopted, a core stops it", () => {
  const d = defaults(mck) as McParams;
  assert.equal(mck.timeline!.duration(d as never), 5);
  assert.equal(mck.timeline!.poster(d as never), 5);
  assert.match(mck.describe(state(d, 660, 5), "zh"), /^三位投票者。第 5 步：目标以 2 比 1 胜过方案 4，议程结束。议程共 5 步/);
  assert.match(mck.describe(state(d, 660, 1), "zh"), /第 1 步：方案 1 以 2 比 1 胜过现状。/);
  const red = "var(--fig-c8)";
  assert.ok(mck.render(state(d, 660, 5), "zh").includes(red));
  assert.ok(!mck.render(state(d, 660, 4), "zh").includes(red));
  const five = mck.snapshots!.five(d as never);
  assert.equal(mck.timeline!.duration(five as never), 5);
  assert.match(mck.describe(state(five, 660, 2), "zh"), /方案 2 以 3 比 2 胜过方案 1/);
  // The yolk's label is drawn at desktop width only; at 330 px the caption names it.
  assert.ok(mck.render(state(d, 660, 5), "zh").includes(">蛋黄<"));
  assert.ok(!mck.render(state(d, 330, 5), "zh").includes(">蛋黄<"));
  const line = mck.snapshots!.line(d as never);
  assert.equal(mck.timeline!.duration(line as never), 0);
  assert.match(mck.describe(state(line, 660, 0), "zh"), /中间那位投票者的理想点是核心：任何胜过上一步的方案都离它更近。目标离核心比现状远，没有议程能到达目标。/);
});

test("the McKelvey figure's controls: a click moves the target (to the half unit), choosing voters resets it", () => {
  const d = defaults(mck) as McParams;
  const q = mck.pointer!(d as never, { phase: "click", x: 0, y: 0, w: 660, target: "plot", data: { x: -3.26, y: 7.8 } }) as McParams;
  assert.deepEqual([q.tx, q.ty], [-3.5, 8]);
  assert.equal(mck.pointer!(d as never, { phase: "click", x: 0, y: 0, w: 660, target: "other" }), null);
  const u = mck.update!({ ...q, config: "five" } as never, "config") as McParams;
  assert.deepEqual([u.tx, u.ty], [CONFIGS.five.target[0], CONFIGS.five.target[1]]);
  // Every target on the grid of even coordinates (81 targets) is reached from the status
  // quo with three voters; src/sim/spatial.ts's tests check termination more widely.
  for (let x = -8; x <= 8; x += 2) for (let y = -8; y <= 8; y += 2) {
    const k = mck.timeline!.duration({ ...d, tx: x, ty: y } as never);
    assert.ok(k >= 1 && k <= 60, `${x},${y}: ${k}`);
  }
});
