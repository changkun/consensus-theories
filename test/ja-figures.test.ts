// The chapter on judgment aggregation draws two figures: the three judges (ja-court) and
// distance-based aggregation (ja-distance). These tests render each at both widths and in
// both languages, check that the clicks and buttons do what their labels say, that the
// default states are the text's examples, and pin the states the prose quotes.

import { test } from "node:test";
import assert from "node:assert/strict";
import court, { facts as courtFacts, flip, type CourtParams } from "../src/figures/ja-court.ts";
import dist, { facts as distFacts, type DistParams } from "../src/figures/ja-distance.ts";
import { R } from "../src/figures/lib/roles.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const defaults = (f: AnyFigure): any => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" }) as State<any>;
const bits = (j: (boolean | null)[]) => j.map((v) => (v === null ? "-" : v ? "1" : "0")).join("");

const COURT_STATES: CourtParams[] = [
  defaults(court) as CourtParams,
  court.snapshots!.agree(defaults(court)) as CourtParams,
  { rows: "00,00,00", judge: 3 },
  { rows: "11,11,11", judge: 2 },
];
const DIST_STATES: DistParams[] = [
  defaults(dist) as DistParams,
  dist.snapshots!.seven(defaults(dist)) as DistParams,
  { a: 0, b: 0, c: 0, d: 1 },
  { a: 5, b: 5, c: 5, d: 5 },
  { a: 1, b: 1, c: 0, d: 0 },
];

test("both figures render at both widths in both languages, with no NaN or undefined", () => {
  const cases: Array<[AnyFigure, unknown[]]> = [[court, COURT_STATES], [dist, DIST_STATES]];
  for (const [fig, states] of cases) for (const p of states) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
    const out = fig.render(state(p, w), lang);
    assert.match(out, /^<svg[^>]*viewBox/, `${fig.name} ${w} ${lang}`);
    assert.doesNotMatch(out, /NaN|undefined/, `${fig.name} ${w} ${lang} ${JSON.stringify(p)}`);
    // No text below 11 px.
    for (const m of out.matchAll(/font-size="([\d.]+)"/g)) assert.ok(Number(m[1]) >= 11, `${fig.name} font ${m[1]}`);
    const d = fig.describe(state(p, w), lang);
    assert.ok(d.length > 10 && !/NaN|undefined/.test(d), `${fig.name} describe ${lang}`);
  }
});

test("court: the default is the chapter's table, with an inconsistent majority set and the two verdicts apart", () => {
  const p0 = defaults(court) as CourtParams;
  assert.equal(p0.rows, "11,10,01");
  const f = courtFacts(p0);
  assert.deepEqual(f.profile.map(bits), ["111", "100", "010"]);
  assert.deepEqual(f.counts, [2, 2, 1]);
  assert.equal(bits(f.majority), "110");
  assert.ok(!f.majorityConsistent);
  assert.ok(f.premiseLiable && !f.conclusionLiable);
  const svg = court.render(state(p0), "zh");
  assert.match(svg, /不一致/);
  assert.match(svg, /两种程序的判决不同/);
  assert.match(court.describe(state(p0), "zh"), /前提优先：承担责任；结论优先：不承担责任/);
});

test("court: a click on a premise flips it and selects the judge; the buttons flip the selected judge's P and Q", () => {
  const p0 = defaults(court) as CourtParams;
  const clicked = court.pointer!(p0, { phase: "click", x: 0, y: 0, w: 660, target: "cell:2:1" }) as CourtParams;
  assert.equal(clicked.rows, "11,11,01");
  assert.equal(clicked.judge, 2);
  // The keyboard path to the same state: judge 2, then the Q button.
  const [flipP, flipQ] = court.actions!;
  assert.equal(flipQ.run({ ...p0, judge: 2 }).rows, clicked.rows);
  assert.equal(flipP.run({ ...p0, judge: 3 }).rows, "11,10,11");
  assert.deepEqual(court.actions!.map((a) => a.label.zh), ["改变这位法官对 P 的回答", "改变这位法官对 Q 的回答"]);
  // The conclusion column is not clickable: it follows from the premises.
  assert.equal(court.pointer!(p0, { phase: "click", x: 0, y: 0, w: 660, target: "cell:1:2" }), null);
  assert.doesNotMatch(court.render(state(p0), "zh"), /cell:\d:2/);
  // Flipping twice restores the table.
  assert.equal(flip(flip(p0, 1, 0), 1, 0).rows, p0.rows);
});

test("court: the snapshot the caption mentions makes the procedures agree", () => {
  const f = courtFacts(court.snapshots!.agree(defaults(court)) as CourtParams);
  assert.ok(f.majorityConsistent && f.premiseLiable && f.conclusionLiable);
  assert.match(court.render(state(court.snapshots!.agree(defaults(court))), "zh"), /两种程序的判决相同/);
});

test("court: each procedure's verdict is framed in seal red and keeps its value's colour; only the inconsistent set is dashed", () => {
  const count = (svg: string, c: string) => [...svg.matchAll(new RegExp(c.replace(/[()]/g, "\\$&"), "g"))].length;
  const svg = court.render(state(defaults(court)), "zh");
  assert.equal(count(svg, R.decided), 2);
  assert.equal(count(svg, R.a), 1); // premise-based: liable
  assert.equal(count(svg, R.b), 1); // conclusion-based: not liable
  const agree = court.render(state(court.snapshots!.agree(defaults(court))), "zh");
  assert.equal(count(agree, R.a), 2);
  assert.equal(count(agree, R.b), 0);
  // The only dashes are the inconsistent majority set's box; derived cells have no outline.
  assert.deepEqual([...svg.matchAll(/stroke-dasharray="([^"]+)"/g)].map((m) => m[1]), ["5 3"]);
  assert.equal(count(agree, "stroke-dasharray"), 0);
});

test("distance: the default is the court profile, a three-way tie at 4, drawn magenta", () => {
  const p0 = defaults(dist) as DistParams;
  assert.deepEqual([p0.a, p0.b, p0.c, p0.d], [1, 1, 1, 0]);
  const f = distFacts(p0);
  assert.equal(f.n, 3);
  assert.deepEqual(f.table.map((c) => c.total), [4, 3, 5, 4, 5, 4, 6, 5]);
  assert.deepEqual(f.winners.map(bits), ["111", "100", "010"]);
  assert.equal(bits(f.majority), "110");
  assert.equal(bits(f.premise), "111");
  const svg = dist.render(state(p0), "zh");
  assert.ok(!svg.includes(R.decided));
  assert.ok(svg.includes(R.mark));
  assert.match(dist.describe(state(p0), "zh"), /（是，是，是）、（是，否，否）、（否，是，否）并列最小，距离之和都是 4/);
  assert.match(dist.describe(state(p0), "zh"), /逐命题多数是（是，是，否），距离之和为 3，不一致/);
});

test("distance: seven judges give a unique winner, drawn seal red; the rule reverses the majority on Q", () => {
  const p = dist.snapshots!.seven(defaults(dist)) as DistParams;
  const f = distFacts(p);
  assert.equal(f.n, 7);
  assert.deepEqual(f.winners.map(bits), ["100"]);
  const tot = Object.fromEntries(f.table.map((c) => [bits(c.set), c.total]));
  assert.deepEqual([tot["100"], tot["110"], tot["111"], tot["010"], tot["000"]], [8, 7, 10, 10, 11]);
  assert.equal(bits(f.premise), "111");
  const svg = dist.render(state(p), "zh");
  assert.ok(svg.includes(R.decided));
  assert.match(dist.describe(state(p), "zh"), /总距离最小的是（是，否，否），距离之和为 8/);
});

test("distance: with a consistent majority the rule returns it, and an even split is reported", () => {
  const f = distFacts({ a: 2, b: 1, c: 0, d: 0 });
  assert.equal(bits(f.majority), "111");
  assert.deepEqual(f.winners.map(bits), ["111"]);
  assert.match(dist.describe(state({ a: 1, b: 1, c: 0, d: 0 }), "zh"), /偶数/);
  // Nobody left: the slider moved to zero goes back to one.
  assert.deepEqual(dist.update!({ a: 0, b: 0, c: 0, d: 0 }, "c"), { a: 0, b: 0, c: 1, d: 0 });
});
