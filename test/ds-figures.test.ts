// The discussion chapter's figures render at both widths and in both
// languages, for the default state and every snapshot, and say in words what
// the prose quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import profile from "../src/figures/ds-profile.ts";
import sampling from "../src/figures/ds-sampling.ts";
import deliberation from "../src/figures/ds-deliberation.ts";
import type { AnyFigure } from "bookkit/figures/types.ts";

type Params = Record<string, string | number | boolean>;
const FIGS = [profile, sampling, deliberation] as AnyFigure[];

function defaults(fig: AnyFigure): Params {
  return Object.fromEntries(Object.entries(fig.params).map(([k, s]) => [k, (s as { default: string | number | boolean }).default]));
}

function states(fig: AnyFigure) {
  const d = defaults(fig);
  return [["default", d], ...Object.entries(fig.snapshots ?? {}).map(([name, f]) => [name, f(d)])] as [string, Params][];
}

const say = (fig: AnyFigure, p: Params, lang: "zh" | "en" = "zh") => fig.describe({ p, t: 0, w: 660, uid: "t", lang }, lang);

test("every figure renders at 660 and 330 px in both languages", () => {
  for (const fig of FIGS) {
    for (const [name, p] of states(fig)) for (const w of [660, 330]) for (const lang of ["zh", "en"] as const) {
      const out = fig.render({ p, t: 0, w, uid: "t", lang }, lang);
      assert.match(out, /^<svg class="fig-svg" viewBox="0 0 \d+(\.\d+)? \d+(\.\d+)?"/, `${fig.name} ${name} ${w} ${lang}`);
      assert.ok(!/NaN|undefined|Infinity/.test(out), `${fig.name} ${name} ${w} ${lang}: bad number in the SVG`);
      assert.ok(say(fig, p, lang).length > 20);
    }
  }
});

test("seal red stays off the hidden-profile figure: leading the known tally is not a decision", () => {
  for (const [, p] of states(profile as AnyFigure)) for (const w of [660, 330]) {
    const out = (profile as AnyFigure).render({ p, t: 0, w, uid: "t", lang: "zh" }, "zh");
    assert.ok(!out.includes("--fig-c8") && !out.includes("--fig-decided-fill"), `seal red at ${w}`);
  }
});

test("every figure keeps its text at 11 px or more", () => {
  for (const fig of FIGS) for (const [, p] of states(fig)) for (const w of [660, 330]) {
    const out = fig.render({ p, t: 0, w, uid: "t", lang: "zh" }, "zh");
    for (const m of out.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)) assert.ok(Number(m[1]) >= 11, `${fig.name} ${w}: font-size ${m[1]}`);
  }
});

test("ds-profile: A leads until two members voice their own items, and B is best on all of them", () => {
  const d = defaults(profile as AnyFigure);
  // The default has one member speaking: A still leads, so the first toggle moves the lead to B.
  assert.deepEqual([d.m1, d.m2, d.m3], [true, false, false]);
  assert.match(say(profile as AnyFigure, d), /A \+2、B \+1、C 0，领先的是 A；全部信息下最好的是 B/);
  assert.match(say(profile as AnyFigure, { ...d, m2: true }), /A \+1、B \+3、C \+1，领先的是 B/);
  assert.match(say(profile as AnyFigure, { m1: true, m2: true, m3: true }), /A 0、B \+5、C \+2，领先的是 B/);
  assert.match(say(profile as AnyFigure, { m1: false, m2: false, m3: false }), /没有人.*A \+3、B −1、C −1，领先的是 A/);
  // Which two members speak does not matter: the profile is symmetric.
  assert.match(say(profile as AnyFigure, { m1: false, m2: true, m3: true }), /领先的是 B/);
  assert.match(say(profile as AnyFigure, { m1: false, m2: false, m3: true }), /领先的是 A/);
});

test("ds-sampling says Reimer's example and the table's values, and keeps k within n", () => {
  const d = defaults(sampling as AnyFigure);
  assert.deepEqual([d.n, d.r], [3, 0.3]);
  const s = say(sampling as AnyFigure, d);
  for (const x of ["0.300", "0.510", "0.657", "0.357"]) assert.ok(s.includes(x), `${x} in ${s}`);
  assert.ok(say(sampling as AnyFigure, { ...d, n: 5, k: 5, r: 0.3 }).includes("0.832"));
  assert.ok(say(sampling as AnyFigure, { ...d, r: 0.5 }).includes("0.875"));
  assert.equal((sampling as AnyFigure).update!({ ...d, n: 2, k: 4 }, "n").k, 2);
  assert.equal((sampling as AnyFigure).update!({ ...d, n: 3, k: 7 }, "k").k, 3);
});

test("ds-deliberation says the gap and the means of Table 2", () => {
  const d = defaults(deliberation as AnyFigure);
  const s = say(deliberation as AnyFigure, d);
  for (const x of ["4.59", "6.24", "9.19 → 9.44", "5.13 → 2.97", "2.48 → 2.19"]) assert.ok(s.includes(x), `${x} in ${s}`);
  const o = say(deliberation as AnyFigure, { view: "overall" });
  for (const x of ["8.07 → 8.50", "3.48 → 2.26"]) assert.ok(o.includes(x), `${x} in ${o}`);
});
