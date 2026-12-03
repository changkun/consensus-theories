// The chapter on Arrow's theorem draws three figures: Borda count and an option moved to
// the bottom of every ballot (ar-iia), the proof replayed step by step (ar-proof), and the
// rules that each give up one premise (ar-escape). These tests render
// each at both widths and in both languages, at every step, and check that what the
// figures say matches the checks in src/sim/arrow.ts.

import { test } from "node:test";
import assert from "node:assert/strict";
import iia from "../src/figures/ar-iia.ts";
import proof from "../src/figures/ar-proof.ts";
import escape, { verdicts } from "../src/figures/ar-escape.ts";
import { REPLAY_RULES, replayFor } from "../src/sim/arrow.ts";
import { R } from "../src/figures/lib/roles.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

const defaults = (f: AnyFigure) => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660, t = 0) => ({ p, t, w, uid: "t" }) as State<any>;

test("the proof stepper renders every step of every rule at both widths, in both languages", () => {
  for (const rule of REPLAY_RULES) {
    const p = { rule };
    const n = proof.timeline!.duration(p as never);
    assert.equal(n, replayFor(rule).length - 1);
    for (let t = 0; t <= n; t++) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
      const out = proof.render(state(p, w, t), lang);
      assert.match(out, /^<svg[^>]*viewBox/);
      assert.doesNotMatch(out, /NaN|undefined/, `${rule} t=${t} ${w} ${lang}`);
      const d = proof.describe(state(p, w, t), lang);
      assert.ok(d.length > 20 && !/NaN|undefined|\{/.test(d), `${rule} t=${t} describe ${lang}: ${d}`);
    }
  }
});

test("the proof stepper: in English, two sentences of a step are parted by a space", () => {
  const words = (svg: string) => svg.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  for (const rule of REPLAY_RULES) {
    const n = proof.timeline!.duration({ rule } as never);
    for (let t = 0; t <= n; t++) {
      const text = words(proof.render(state({ rule }, 660, t), "en"));
      assert.doesNotMatch(text, /[a-z0-9]\.[A-Z]/, `${rule} t=${t}: ${text}`);
    }
  }
  assert.match(words(proof.render(state({ rule: "imposed" }, 660, 2), "en")), /puts B last\. B is not last/);
});

test("the proof stepper: steps under dictator 2, and where the other rules fail", () => {
  const keys = proof.timeline!.keyframes({ rule: "dict2" } as never, "zh").map((k) => k.label);
  assert.deepEqual(keys, ["L", "L'", "P0", "P1 = I", "P2 = II", "III", "A 与 C", "所有选项对"]);
  assert.equal(proof.timeline!.poster({ rule: "dict2" } as never), 5);
  // Under a dictator nothing is crossed out; under Borda the poster (profile III) is,
  // with the magenta cross of a failed check.
  const crossed = (svg: string) => /<path d="M[^"]*L[^"]*M[^"]*L[^"]*"[^>]*stroke:var\(--fig-c5\)/.test(svg);
  for (let t = 0; t < 8; t++) assert.ok(!crossed(proof.render(state({ rule: "dict2" }, 660, t), "zh")));
  assert.ok(crossed(proof.render(state({ rule: "borda" }, 660, 5), "zh")));
  const dm = proof.describe(state({ rule: "majority" }, 660, 5), "zh");
  assert.match(dm, /^两两多数。III：选票 BCA、ABC、CAB；社会排序 成环，A ≻ B、B ≻ C、C ≻ A。/);
  assert.match(dm, /社会把 A 排在 C 前面（传递性）：不成立/);
  const db = proof.describe(state({ rule: "borda" }, 660, 5), "zh");
  assert.match(db, /社会排序 A、B 与 C 并列/);
  const di = proof.describe(state({ rule: "imposed" }, 660, 2), "zh");
  assert.match(di, /B 在社会排序的最后：不成立/);
  assert.equal(proof.timeline!.duration({ rule: "imposed" } as never), 2);
  const d4 = proof.describe(state({ rule: "dict2" }, 660, 7), "zh");
  assert.match(d4, /投票者 2 是独裁者（全部 2,197 个组合）：成立/);
});

test("the escape table renders each row at both widths, in both languages", () => {
  for (const row of escape.params.row.options.map((o) => o.value)) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
    const out = escape.render(state({ row }, w), lang);
    assert.match(out, /^<svg[^>]*viewBox/);
    assert.doesNotMatch(out, /NaN|undefined|@sec/, `${row} ${w} ${lang}`);
    const d = escape.describe(state({ row }, w), lang);
    assert.ok(!/NaN|undefined|@sec|\{/.test(d), d);
  }
});

test("the escape table: each row fails one premise, and clicking a row selects it", () => {
  const failed = (id: string) => Object.entries(verdicts(id as never)).filter(([, v]) => !v).map(([k]) => k);
  assert.deepEqual(
    ["dictator", "borda", "majority", "imposed", "inverse", "peaked", "two"].map(failed),
    [["nondictator"], ["iia"], ["ordering"], ["pareto"], ["pareto"], ["universal"], ["three"]],
  );
  const p = defaults(escape);
  assert.deepEqual(escape.pointer!(p as never, { phase: "click", x: 0, y: 0, w: 660, target: "row:majority" }), { row: "majority" });
  assert.equal(escape.pointer!(p as never, { phase: "click", x: 0, y: 0, w: 660, target: "col:1" }), null);
  assert.match(escape.describe(state(p), "zh"), /^博尔达计数：至少三个选项、全域、社会排序、帕累托原则、非独裁成立，无关选项独立不成立。/);
});

test("the Borda figure renders every option and both changes at both widths, in both languages", () => {
  for (const moved of [1, 2, 3, 4, 5]) for (const edit of ["last", "remove"]) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
    const out = iia.render(state({ moved, edit }, w), lang);
    assert.match(out, /^<svg[^>]*viewBox/);
    assert.doesNotMatch(out, /NaN|undefined|null|@sec|@tbl/, `${moved} ${edit} ${w} ${lang}`);
    const d = iia.describe(state({ moved, edit }, w), lang);
    assert.ok(!/NaN|undefined|null|@|\{/.test(d), d);
  }
});

test("the Borda figure's default: C moved to the bottom, D and E reversed, ringed in magenta", () => {
  const p = defaults(iia);
  assert.deepEqual(p, { moved: 3, edit: "last" });
  const d = iia.describe(state(p), "zh");
  assert.match(d, /原来的博尔达得分：A 36、B 37、C 35、D 52、E 50。每张选票上把 C 移到最后：A 48、B 45、C 0、D 57、E 60。/);
  assert.match(d, /D 与 E：两边都是 9 人把 D 排在前面、12 人把 E 排在前面；博尔达得分从 D 52、E 50 变成 D 57、E 60。/);
  assert.match(d, /B 与 A：两边都是 12 人把 B 排在前面、9 人把 A 排在前面/);
  assert.match(d, /这正是无关选项独立比较的两组选票。$/);
  // The ring: D and E on every ballot and in both score columns (5 + 5 ballots, 2 columns).
  const out = iia.render(state(p), "zh");
  assert.equal(out.split(R.mark).length - 1, 2 * 2 * 5 + 2 * 2);
  const off = iia.describe(state({ ...p, edit: "remove" }), "zh");
  assert.match(off, /每张选票上去掉 C：A 27、B 24、D 36、E 39。/);
  assert.match(off, /去掉 C 后只剩 4 个选项。/);
});
