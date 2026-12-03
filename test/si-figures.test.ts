// The influence chapter's figures: the cascade (si-cascade), repeated
// averaging (si-degroot) and bounded confidence (si-bounded). Each renders at
// both widths in both languages; the defaults are the text's examples; the
// clicks and buttons do what their labels say; and the states the prose quotes
// are pinned.

import { test } from "node:test";
import assert from "node:assert/strict";
import cascade, { facts as cascadeFacts, flip, type CascadeParams } from "../src/figures/si-cascade.ts";
import degroot, { facts as degrootFacts, matrix, radii, RAD_MIN, type DegrootParams } from "../src/figures/si-degroot.ts";
import bounded, { facts as boundedFacts, type BoundedParams } from "../src/figures/si-bounded.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const defaults = (f: AnyFigure): any => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660, t = 0) => ({ p, t, w, uid: "t" }) as State<any>;
const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} vs ${b}`);

function statesOf(f: AnyFigure): unknown[] {
  const d = defaults(f);
  return [d, ...Object.values(f.snapshots ?? {}).map((s) => s(d))];
}

test("every figure renders at both widths in both languages, with no NaN, undefined or small text", () => {
  for (const fig of [cascade, degroot, bounded] as AnyFigure[]) {
    for (const p of statesOf(fig)) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) for (const t of [0, 2, 12]) {
      const out = fig.render(state(p, w, t), lang);
      assert.match(out, /^<svg class="fig-svg" viewBox=/, `${fig.name} ${w} ${lang}`);
      assert.doesNotMatch(out, /NaN|undefined|Infinity/, `${fig.name} ${w} ${lang} ${JSON.stringify(p)}`);
      for (const m of out.matchAll(/font-size="([\d.]+)"/g)) assert.ok(Number(m[1]) >= 11, `${fig.name} font ${m[1]}`);
      const d = fig.describe(state(p, w, t), lang);
      assert.ok(d.length > 20 && !/NaN|undefined/.test(d), `${fig.name} describe ${lang}`);
    }
  }
});

test("cascade: the default is the worked example, and its numbers are the text's", () => {
  const p = defaults(cascade) as CascadeParams;
  assert.deepEqual([p.q, p.v, p.rule, p.signals], [0.7, 0, "coin", "HHLLL"]);
  const f = cascadeFacts(p);
  assert.deepEqual(f.steps.map((s) => s.action).join(""), "AAAAA");
  assert.ok(f.steps.every((s) => !s.tie));
  assert.equal(f.firstCascade, 2);
  assert.equal(f.goodSignals, 3);
  assert.equal(f.rightActions, 0);
  near(f.limit, 0.3 * 1.3 / (2 * 0.79));
  const zh = cascade.describe(state(p), "zh");
  assert.match(zh, /第 3 人起进入采纳级联/);
  assert.match(zh, /错误级联的概率是 0\.247/);
  // the table's numbers, to three decimals at both widths
  for (const w of [660, 330]) {
    const svg = cascade.render(state(p, w), "zh");
    for (const s of ["0.700", "0.845", "0.567", "0.753"]) assert.ok(svg.includes(`>${s}<`), `${s} at ${w}`);
  }
});

test("cascade: a click on a person and the button flip the same signal", () => {
  const p = defaults(cascade) as CascadeParams;
  const byClick = cascade.pointer!(p, { phase: "click", x: 0, y: 0, w: 660, target: "person:3" }) as CascadeParams;
  const byButton = cascade.actions![0].run({ ...p, person: 3 }) as CascadeParams;
  assert.equal(byClick.signals, "HHHLL");
  assert.equal(byButton.signals, "HHHLL");
  assert.equal(flip(p, 9).signals, p.signals); // no such person
  assert.equal(cascade.pointer!(p, { phase: "move", x: 0, y: 0, w: 660, target: "person:3" }), null);
});

test("cascade: draw and the number of people keep the data valid", () => {
  const p = defaults(cascade) as CascadeParams;
  const drawn = cascade.actions![1].run(p) as CascadeParams;
  assert.match(drawn.signals, /^[HL]{5}$/);
  assert.equal(drawn.seed, 2);
  const longer = cascade.update!({ ...p, n: 8 }, "n") as CascadeParams;
  assert.equal(longer.signals.length, 8);
  assert.equal(longer.signals.slice(0, 5), "HHLLL");
  const shorter = cascade.update!({ ...p, n: 3, person: 5 }, "n") as CascadeParams;
  assert.deepEqual([shorter.signals, shorter.person], ["HHL", 3]);
  assert.equal(cascade.params.signals.validate!("HHLLL"), undefined);
  assert.ok(cascade.params.signals.validate!("HX"));
});

test("cascade: the snapshots the prose quotes", () => {
  const d = defaults(cascade) as CascadeParams;
  // a tie at person 2: with the coin on adopt, a cascade from person 3; with it on reject, no cascade yet
  const tie = cascade.snapshots!.tie(d) as CascadeParams;
  const ft = cascadeFacts(tie);
  assert.ok(ft.steps[1].tie);
  assert.equal(ft.firstCascade, 2);
  assert.equal(ft.rightActions, 0);
  const tieR = cascadeFacts({ ...tie, coin: "R" });
  assert.equal(tieR.steps.map((s) => s.action).join(""), "ARRRR");
  assert.equal(tieR.rightActions, 4);
  // under the own-signal rule: same actions here, limit 0.155
  const own = cascadeFacts(cascade.snapshots!.own(d) as CascadeParams);
  assert.equal(own.steps.map((s) => s.action).join(""), "AAAAA");
  assert.equal(Math.round(own.limit * 1000) / 1000, 0.155);
  const ok = cascadeFacts(cascade.snapshots!.correct(d) as CascadeParams);
  assert.equal(ok.steps.map((s) => s.action).join(""), "RARRR");
  // the truth role rings the right actions: none in the default, four here
  const rings = (q: CascadeParams) => (cascade.render(state(q), "zh").match(/class="si-right"/g) ?? []).length;
  assert.equal(rings(d), 0);
  assert.equal(rings(cascade.snapshots!.correct(d) as CascadeParams), 4);
});

test("degroot: the default is the four-person example at round 2, and the slider moves the limit", () => {
  const p = defaults(degroot) as DegrootParams;
  assert.deepEqual([p.net, p.w, p.seed], ["example", 0.25, 0]);
  assert.equal(degroot.timeline!.poster(p), 2);
  const f = degrootFacts(p);
  f.path[2].forEach((v, i) => near(v, [10.3125, 9.75, 9.75, 11.625][i]));
  near(f.limit!, 10.25);
  near(f.avg, 11.25);
  assert.match(degroot.describe(state(p, 660, 2), "zh"), /所有人趋于 10\.25；简单平均是 11\.25/);
  const st = degrootFacts(degroot.snapshots!.stubborn(p) as DegrootParams);
  assert.ok(st.s![0] > 0.5 && st.limit! < 10.25);
  near(st.limit!, dot3(st.s!, [6, 12, 9, 18]));
  // the reset button and a change of network restore the network's own weights
  assert.equal((degroot.actions![1].run({ ...p, w: 0.6 }) as DegrootParams).w, 0.25);
  assert.equal((degroot.update!({ ...p, net: "leader" }, "net") as DegrootParams).w, 0.8);
  assert.deepEqual(matrix({ ...p, w: 0.25 }), matrix(p));
});
const dot3 = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);

test("degroot: the leader network is the Moot case, and the two switch-off networks fail as the text says", () => {
  const d = defaults(degroot) as DegrootParams;
  const lead = degrootFacts(degroot.snapshots!.leader(d) as DegrootParams);
  near(lead.s![0], 2 / 3);
  near(lead.limit!, 12.5);
  near(lead.avg, 10.4); // the plain average of 14, 8, 10, 9, 11 the case quotes
  // circle areas are proportional to influence wherever the floor does not bind
  for (const f of [degrootFacts(d), lead]) {
    const r = radii(f), s = f.s!;
    for (let i = 0; i < r.length; i++) if (r[i] > RAD_MIN) near((r[i] / r[0]) ** 2, s[i] / s[0], 1e-9);
  }
  near((radii(lead)[0] / radii(lead)[1]) ** 2, 8, 1e-9);
  // restoring the weights keeps the starting opinions
  assert.equal((degroot.actions![1].run({ ...d, seed: 3, w: 0.6 }) as DegrootParams).seed, 3);
  const flipF = degrootFacts(degroot.snapshots!.flip(d) as DegrootParams);
  assert.equal(flipF.period, 2);
  assert.equal(flipF.limit, null);
  assert.deepEqual(flipF.path.slice(0, 3), [[6, 12], [12, 6], [6, 12]]);
  const self = degrootFacts(degroot.snapshots!.flipSelf(d) as DegrootParams);
  assert.ok(self.aperiodic && self.limit !== null);
  const blocks = degrootFacts(degroot.snapshots!.blocks(d) as DegrootParams);
  assert.equal(blocks.connected, false);
  near(blocks.far[0], 9.6, 1e-6);
  near(blocks.far[3], 14.4, 1e-6);
});

test("bounded: the default is the six-opinion example; the snapshots reproduce the paper's figures", () => {
  const p = defaults(bounded) as BoundedParams;
  assert.deepEqual([p.start, p.eps], ["six", 0.32]);
  const f = boundedFacts(p);
  assert.equal(f.firstSplit, 2);
  assert.equal(f.run.stable, 3);
  assert.deepEqual(f.groups.map((c) => [Math.round(c.value * 1000) / 1000, c.size]), [[0.264, 3], [0.736, 3]]);
  assert.equal(boundedFacts(bounded.snapshots!.wide(p) as BoundedParams).groups.length, 1);
  const hk4 = boundedFacts(bounded.snapshots!.hk4(p) as BoundedParams);
  assert.deepEqual([hk4.firstSplit, hk4.run.stable, hk4.groups.length], [6, 7, 2]);
  assert.equal(boundedFacts(bounded.snapshots!.hk7(p) as BoundedParams).groups.length, 9);
  assert.equal(boundedFacts(bounded.snapshots!.hk8(p) as BoundedParams).groups.length, 1);
  assert.match(bounded.describe(state(bounded.snapshots!.hk4(p)), "zh"), /3 次剩 1 组，47 次剩 2 组/);
  // the sweep's log axis labels the counts the text quotes, beyond 1 and 10
  const sw = bounded.render(state(p), "zh");
  for (const t of ["2", "5", "20", "40"]) assert.ok(sw.includes(`>${t}</text>`), `tick ${t}`);
  // choosing a start sets the bound the text uses with it
  assert.equal((bounded.update!({ ...p, start: "reg50" }, "start") as BoundedParams).eps, 0.2);
  const rnd = bounded.actions![0].run(p) as BoundedParams;
  assert.equal(rnd.start, "uni100");
  assert.equal((bounded.actions![0].run(rnd) as BoundedParams).seed, rnd.seed + 1);
});
