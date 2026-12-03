// Chapter 27 draws two figures: the Bradley–Terry fit of a win–loss table
// (ac-fit) and the two groups of annotators under hidden context (ac-hidden).
// These tests render each at both widths and in both languages, in its default
// state and its snapshots, operate the controls a keyboard reaches, and check
// the marks: a unique winner is framed in seal red on the decided tint, options
// tied for first each get a magenta frame with no tint, the expected utility (a
// yardstick, not a rule) gets no frame, and nothing is drawn in the fault colour.

import { test } from "node:test";
import assert from "node:assert/strict";
import fit, { DEFAULT_TABLE, NO_ESTIMATE_TABLE, TIE_TABLE, bump, toEnd, view, type FitParams } from "../src/figures/ac-fit.ts";
import hidden, { markOf, rows, stripLabels, type HiddenParams } from "../src/figures/ac-hidden.ts";
import { FAULT_DASH } from "../src/figures/lib/marks.ts";
import { R } from "../src/figures/lib/roles.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

const defaults = (f: AnyFigure) => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" }) as State<any>;
const framed = (svg: string) => (svg.match(/fill:var\(--fig-decided-fill\);stroke:var\(--fig-c8\)/g) ?? []).length;
// Untinted magenta frames that mark a tie (the selected table cell has a bold ink border).
const tieFrames = (svg: string) => [...svg.matchAll(/<rect[^>]*class="ac-tie"[^>]*>/g)].filter((m) => m[0].includes(`fill:none;stroke:${R.mark}`)).length;

function* states(f: AnyFigure) {
  const d = defaults(f);
  yield ["default", d] as const;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  for (const [k, s] of Object.entries(f.snapshots ?? {})) yield [k, (s as any)(d)] as const;
}

test("both figures render every state at both widths, in both languages, without the fault marks", () => {
  for (const f of [fit, hidden] as AnyFigure[]) {
    for (const [k, p] of states(f)) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
      const out = f.render(state(p, w), lang);
      assert.match(out, /^<svg[^>]*viewBox/);
      assert.doesNotMatch(out, /NaN|undefined|null|\{/, `${f.name} ${k} ${w} ${lang}`);
      assert.doesNotMatch(out, /var\(--fig-bad\)/, `${f.name} ${k}: the fault colour`);
      assert.doesNotMatch(out, new RegExp(`stroke-dasharray="${FAULT_DASH}"`), `${f.name} ${k}: the fault dash`);
      // Seal red is only ever a frame on the decided tint.
      for (const m of out.matchAll(/<(\w+)([^>]*var\(--fig-c8\)[^>]*)>/g)) {
        assert.equal(m[1], "rect", `${f.name} ${k}: seal red on a ${m[1]}`);
        assert.match(m[2], /fill:var\(--fig-decided-fill\)/);
      }
      const desc = f.describe(state(p, w), lang);
      assert.ok(desc.length > 20 && !/NaN|undefined|\{/.test(desc), desc);
    }
  }
});

test("the fit opens on the text's table at step 2 and converges at step 13", () => {
  const d = defaults(fit) as FitParams;
  assert.equal(DEFAULT_TABLE, "AB:3 AC:3 BA:2 BC:5 CA:2 CB:0");
  assert.equal(d.step, 2);
  const v = view(d);
  assert.deepEqual(v.shown.map((x) => x.toFixed(3)), ["1.182", "1.481", "0.337"]);
  assert.equal(v.converged, false);
  assert.equal(framed(fit.render(state(d), "zh")), 0, "nothing is decided before convergence");
  const e = toEnd(d);
  assert.equal(e.step, 13);
  assert.deepEqual(view(e).shown.map((x) => x.toFixed(3)), ["1.134", "1.538", "0.328"]);
  assert.match(fit.describe(state(e), "zh"), /每一对都比较了 5 次：收敛后的顺序与胜场的顺序相同。显示第 13 步，强度 A 1\.134，B 1\.538，C 0\.328。收敛后的顺序：B > A > C。/);
  assert.equal(framed(fit.render(state(e), "zh")), 1, "the strongest option is framed once converged");
});

test("the fit's unbalanced snapshot and a table with no finite fit", () => {
  const d = defaults(fit) as FitParams;
  const u = fit.snapshots!.unbalanced(d as never) as FitParams;
  // B and C meet 3 times, the other pairs 5: A has the most wins (6 to B's 5), B is first.
  assert.equal(u.table, "AB:3 AC:3 BA:2 BC:3 CA:2 CB:0");
  // The text's keyboard path: cell 4 (B beats C), minus one twice, run to the end.
  const k = toEnd(bump(bump({ ...d, cell: 4 }, -1), -1));
  assert.equal(k.table, u.table);
  assert.deepEqual(view(k).shown.map((x) => x.toFixed(3)), ["1.189", "1.391", "0.420"]);
  assert.match(fit.describe(state(u), "zh"), /各对比较的次数不同.*收敛后的顺序：B > A > C。/);
  assert.equal(framed(fit.render(state(u), "zh")), 1);
  // C never beats anyone: no finite estimate. The iteration stops at step 19 with
  // pi(C) = 0, and the figure says the numbers mean nothing instead of "converged".
  const stuck = fit.snapshots!["no-estimate"](d as never) as FitParams;
  assert.equal(stuck.table, NO_ESTIMATE_TABLE);
  assert.equal(stuck.step, 19);
  const sv = view(stuck);
  assert.equal(sv.estimate, "none");
  assert.equal(sv.converged, false);
  assert.deepEqual(sv.shown.map((x) => x.toFixed(3)), ["1.800", "1.200", "0.000"]);
  assert.match(fit.describe(state(stuck), "zh"), /有限的极大似然估计不存在，迭代把其余选项的强度压向 0，停下来的数没有意义/);
  assert.doesNotMatch(fit.describe(state(stuck), "zh"), /收敛后的顺序/);
  for (const w of [660, 330]) {
    const out = fit.render(state(stuck, w), "zh");
    assert.equal(framed(out), 0);
    assert.equal(tieFrames(out), 0);
    assert.doesNotMatch(out, /收敛/);
  }
  // A never loses: still no estimate, though the stop rule fires at step 233 (past the slider's 60).
  const unbeaten = toEnd({ ...d, table: "AB:3 AC:3 BA:0 BC:3 CA:0 CB:2" });
  assert.equal(unbeaten.step, 60);
  assert.equal(view(unbeaten).estimate, "none");
  assert.equal(framed(fit.render(state(unbeaten), "zh")), 0);
  // C never compared: the estimate exists for A and B but is not unique.
  const loose = toEnd({ ...d, table: "AB:3 AC:0 BA:2 BC:0 CA:0 CB:0" });
  assert.equal(view(loose).estimate, "not-unique");
  assert.match(fit.describe(state(loose), "zh"), /极大似然估计不唯一/);
  assert.equal(framed(fit.render(state(loose), "zh")), 0);
});

test("the fit on a tie: A and B each get a magenta frame, no seal red, and the order prints \"=\"", () => {
  const d = defaults(fit) as FitParams;
  // Three clicks from the default: A beats B once more, A beats C once more, B beats C once more.
  const clicked = [1, 2, 4].reduce((p, cell) => fit.pointer!(p as never, { phase: "click", x: 0, y: 0, w: 660, target: `cell:${cell}` }) as FitParams, d);
  assert.equal(clicked.table, TIE_TABLE);
  const t = fit.snapshots!.tie(d as never) as FitParams;
  assert.equal(t.table, TIE_TABLE);
  const v = view(t);
  assert.ok(v.converged);
  assert.deepEqual(v.shown.map((x) => x.toFixed(4)), ["1.3636", "1.3636", "0.2727"]);
  assert.deepEqual(v.ranks, [[0, 1], [2]]);
  for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
    const out = fit.render(state(t, w), lang);
    assert.equal(framed(out), 0, `no seal red on a tie at ${w}`);
    assert.equal(tieFrames(out), 2, `a tie frame on A and on B at ${w}`);
    assert.match(out, /A = B &gt; C|A = B > C/);
  }
  assert.match(fit.describe(state(t), "zh"), /收敛后的顺序：A = B > C。/);
  // Off the tie the order has no "=".
  assert.doesNotMatch(fit.describe(state(toEnd(d)), "zh"), /=/);
});

test("the fit's keyboard path edits the same cell a click does", () => {
  const d = defaults(fit) as FitParams;
  // Cell 4 is B>C (5); +1 makes 6, and a click on that cell does the same.
  const k = bump({ ...d, cell: 4 }, 1);
  assert.match(k.table, /BC:6/);
  const c = fit.pointer!(d as never, { phase: "click", x: 0, y: 0, w: 660, target: "cell:4" }) as FitParams;
  assert.equal(c.table, k.table);
  // 9 wraps to 0, and -1 from 0 wraps to 9.
  assert.match(bump({ ...d, table: "AB:9 AC:3 BA:2 BC:5 CA:2 CB:0", cell: 1 }, 1).table, /AB:0/);
  assert.match(bump({ ...d, cell: 6 }, -1).table, /CB:9/);
  const labels = fit.actions!.map((a) => a.label.zh);
  assert.deepEqual(labels, ["下一步", "跑到收敛", "回到起点", "这一格加一", "这一格减一"]);
});

test("the hidden-context figure opens on the text's example: B by the fit and Borda, A by majority and mean", () => {
  const d = defaults(hidden) as HiddenParams;
  assert.deepEqual(d, { share: 0.6, u1B: 0.2 });
  const r = rows(d);
  assert.deepEqual(r.map((x) => x.winners), [[1], [1], [0], [0]]);
  assert.deepEqual(r[1].values.map((v) => v.toFixed(2)), ["0.57", "0.63", "0.30"]);
  assert.deepEqual(r[3].values.map((v) => v.toFixed(2)), ["0.60", "0.52", "0.20"]);
  assert.deepEqual(r[2].values, [2, 1, 0]);
  // Seal red on the learned, Borda and majority rows; the expected utility is not a rule and gets none.
  for (const w of [660, 330]) assert.equal(framed(hidden.render(state(d, w), "zh")), 3);
  assert.deepEqual([0, 1, 2].map((x) => markOf(r[3], x)), ["none", "none", "none"]);
  assert.equal(hidden.describe(state(d), "zh"), "第一组占 60%，排序 A、B、C，给 B 的效用 0.20；第二组占 40%，排序 B、C、A。学到的效用 û：B 第一；博尔达计数 BC：B 第一；两两多数：A 第一；平均效用 ū：A 第一。");
});

test("the hidden-context snapshots: all agree at 70%, no majority winner at 50%, the mean moves with intensity", () => {
  const d = defaults(hidden) as HiddenParams;
  const s70 = hidden.snapshots!.seventy(d as never) as HiddenParams;
  assert.deepEqual(rows(s70).map((x) => x.winners), [[0], [0], [0], [0]]);
  const half = hidden.snapshots!.half(d as never) as HiddenParams;
  assert.deepEqual(rows(half).map((x) => x.winners), [[1], [1], [], [1]]);
  // Two undefeated options (A ties both, B beats C) are no Condorcet winner: no frame on the majority row.
  assert.equal(framed(hidden.render(state(half), "zh")), 2, "no frame on the majority row");
  assert.equal(tieFrames(hidden.render(state(half), "zh")), 0);
  assert.match(hidden.describe(state(half), "zh"), /两两多数：没有孔多塞赢家/);
  const intense = hidden.snapshots!.intense(d as never) as HiddenParams;
  assert.deepEqual(rows(intense).map((x) => x.winners), [[1], [1], [0], [1]]);
  // A tie in the expected utility: the row is a yardstick, so it frames nothing and says "tie".
  const tie = { share: 0.8, u1B: 0.75 };
  assert.deepEqual(rows(tie)[3].winners, [0, 1]);
  assert.equal(framed(hidden.render(state(tie), "zh")), 3);
  assert.equal(tieFrames(hidden.render(state(tie), "zh")), 0);
  assert.match(hidden.describe(state(tie), "zh"), /平均效用 ū：A、B 并列/);
  // A rule's tie would be two magenta frames (the grid has none: 2/3 is not a multiple of 0.05).
  const ruleTie = { key: "borda" as const, values: [0.6, 0.6, 0.3], winners: [0, 1], rule: true };
  assert.deepEqual([0, 1, 2].map((x) => markOf(ruleTie, x)), ["tie", "tie", "none"]);
  for (let i = 0; i <= 20; i++) for (const u1B of [0.05, 0.2, 0.75, 0.95]) {
    for (const r of rows({ share: i / 20, u1B }).filter((x) => x.rule)) assert.ok(r.winners.length <= 1, `share ${i / 20}: ${r.key}`);
  }
});

test("the key under the strip gives both groups' utilities at every share and both widths", () => {
  const d = defaults(hidden) as HiddenParams;
  for (const w of [660, 330]) for (const share of [0, 0.6, 0.9, 1]) {
    const out = hidden.render(state({ ...d, share }, w), "zh");
    for (const t of ["B 1.00", "C 0.50", "A 0.00", "A 1.00", "B 0.20", "C 0.00"]) assert.ok(out.includes(`>${t}<`), `${t} at share ${share}, ${w}px`);
  }
});

test("dragging on the strip sets the share the slider sets", () => {
  const d = defaults(hidden) as HiddenParams;
  const p = hidden.pointer!(d as never, { phase: "move", x: 12 + 0.7 * 636, y: 20, w: 660, target: "strip" }) as HiddenParams;
  assert.equal(p.share, 0.7);
  assert.equal(hidden.params.share.step, 0.05);
  assert.equal(hidden.pointer!(d as never, { phase: "click", x: 0, y: 0, w: 660, target: "other" }), null);
});

test("the strip's labels stay inside their segments at every share and both widths", () => {
  for (const W of [660, 330]) for (let i = 0; i <= 20; i++) {
    const segs = stripLabels(i / 20, W);
    for (const seg of segs) {
      assert.ok(seg.w >= 80, `W=${W} share=${i / 20}: a label in a ${seg.w}px segment`);
      for (const sl of seg.slots) {
        assert.ok(sl.x >= seg.x - 1e-9 && sl.x + sl.w <= seg.x + seg.w + 1e-9, `W=${W} share=${i / 20} group ${seg.group}`);
        // A letter needs about 12px at the small type size.
        assert.ok(sl.w >= 12, `W=${W} share=${i / 20}: ${sl.text} in ${sl.w}px`);
      }
    }
  }
  // Each segment shows its group's ranking by letters; the utilities are in the key.
  assert.deepEqual(stripLabels(0.6, 330).map((g) => g.slots.map((x) => x.text)), [["A", "B", "C"], ["B", "C", "A"]]);
});
