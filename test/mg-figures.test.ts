// The figure of the chapter on the meanings of consensus renders at both widths
// and in both languages, for the default state and every snapshot, keeps its text
// at 11 px or more, uses seal red only for a Condorcet winner and magenta only for
// valleys and cycles, and says in words what the prose quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import reconcile, { canMove, facts, move, type ReconcileParams } from "../src/figures/mg-reconcile.ts";
import { R } from "../src/figures/lib/roles.ts";
import type { AnyFigure } from "bookkit/figures/types.ts";

type Params = Record<string, string | number | boolean>;
const FIG = reconcile as AnyFigure;

const defaults = (): Params => Object.fromEntries(Object.entries(FIG.params).map(([k, s]) => [k, (s as { default: string | number | boolean }).default]));
const states = () => [["default", defaults()], ...Object.entries(FIG.snapshots ?? {}).map(([n, f]) => [n, f(defaults())])] as [string, Params][];
// The readout keeps "S = 7/9" on one line with no-break spaces; the tests read it as plain spaces.
const say = (p: Params, lang: "zh" | "en" = "zh") => FIG.describe({ p, t: 0, w: 660, uid: "t", lang }, lang).replaceAll("\u00a0", " ");
const draw = (p: Params, w = 660) => FIG.render({ p, t: 0, w, uid: "t", lang: "zh" }, "zh");
const snap = (name: string) => FIG.snapshots![name](defaults());

test("mg-reconcile renders at 660 and 330 px in both languages", () => {
  for (const [name, p] of states()) for (const w of [660, 330]) for (const lang of ["zh", "en"] as const) {
    const out = FIG.render({ p, t: 0, w, uid: "t", lang }, lang);
    assert.match(out, /^<svg class="fig-svg" viewBox="0 0 \d+(\.\d+)? \d+(\.\d+)?"/, `${name} ${w} ${lang}`);
    assert.ok(!/NaN|undefined|Infinity/.test(out), `${name} ${w} ${lang}: bad number in the SVG`);
    for (const m of out.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(m[1]) >= 11, `${name} ${w}: font-size ${m[1]}`);
  }
});

test("seal red appears exactly when there is a Condorcet winner", () => {
  for (const [name, p] of states()) {
    const out = FIG.render({ p, t: 0, w: 660, uid: "t", lang: "zh" }, "zh");
    const hasWinner = facts(p as ReconcileParams).winner !== null;
    assert.equal(out.includes("--fig-c8"), hasWinner, name);
  }
});

test("the default is the cycle, 6:3 on every edge, S = 6/9", () => {
  const s = say(defaults());
  assert.match(s, /B 以 6:3 胜 A/);
  assert.match(s, /多数关系成环，没有孔多塞赢家/);
  assert.match(s, /约定的轴 A–B–C 上单峰的投票者：6\/9。接近单峰的程度 S = 6\/9/);
});

test("one voter moved keeps the cycle at 5:4; two moved make B the Condorcet winner", () => {
  const one = say(snap("one-moved"));
  assert.match(one, /C 以 5:4 胜 B/);
  assert.match(one, /多数关系成环/);
  assert.match(one, /S = 7\/9/);
  const two = say(snap("two-moved"));
  assert.match(two, /B 以 5:4 胜 C/);
  assert.match(two, /B 是孔多塞赢家/);
  assert.match(two, /S = 8\/9/);
});

test("finding peaks on each axis makes the option in the middle of that axis the winner, with S = 1", () => {
  for (const [name, w] of [["peaks-abc", "B"], ["peaks-acb", "C"], ["peaks-bac", "A"]] as const) {
    const s = say(snap(name));
    assert.match(s, new RegExp(`${w} 是孔多塞赢家`), name);
    assert.match(s, /S = 9\/9/, name);
  }
});

test("switching the axis before anyone moves puts the valley on another bloc", () => {
  for (const [name, valley] of [["cycle", "谷：B"], ["axis-acb", "谷：C"], ["axis-bac", "谷：A"]] as const) {
    const p = snap(name);
    const out = draw(p);
    assert.ok(out.includes(valley), `${name}: ${valley}`);
    assert.equal((out.match(/谷：/g) ?? []).length, 1, `${name}: one bloc has a valley`);
    assert.equal(facts(p as ReconcileParams).onAxis, 6, name);
    assert.match(say(p), /多数关系成环/, name);
  }
});

test("the row a voter moves from is framed in ink, not in magenta", () => {
  for (const [name, p] of states()) {
    const out = draw(p);
    const from = (p as ReconcileParams).from;
    const frame = out.match(new RegExp(`<rect[^>]*data-fig-hit="row:${from}"[^>]*>`))?.[0] ?? "";
    assert.ok(frame.includes("var(--fig-ink)"), `${name}: ink frame`);
    assert.ok(!frame.includes(R.mark), `${name}: no magenta frame`);
  }
});

test("the move button stays; with an empty source row it does nothing and the readout says why", () => {
  const d = defaults() as ReconcileParams;
  const empty = { ...d, from: 0, to: 1 }; // nobody holds A > B > C at first
  assert.equal(FIG.actions![0].enabled, undefined);
  assert.equal(canMove(empty), false);
  assert.equal(canMove(d), true);
  assert.deepEqual(FIG.actions![0].run(empty), empty);
  assert.match(say(empty), /移出的排序 A > B > C 里已经没有投票者/);
  assert.match(say({ ...d, to: d.from }), /移出和移入选的是同一个排序/);
  assert.ok(!/没有投票者|同一个排序/.test(say(d)), "the default readout has no warning");
  assert.equal(FIG.pointer!(d, { phase: "click", x: 0, y: 0, w: 660, target: "row:5" })!.from, 5);
  assert.equal(FIG.pointer!(d, { phase: "click", x: 0, y: 0, w: 660 }), null);
});

test("the readout keeps S and its value together at phone width", () => {
  const out = draw(snap("one-moved"), 330);
  assert.match(out, /S\u00a0=\u00a07\/9/);
});
