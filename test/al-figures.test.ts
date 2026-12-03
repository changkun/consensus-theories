// The chapter on allocation draws two figures: three committee rules on approval
// ballots (al-committee) and apportionment on six states (al-apportion). These tests
// render each at both widths and in both languages, check that clicks and buttons do
// what their labels say, that the default states are the text's examples, and pin the
// states the prose and captions quote.

import { test } from "node:test";
import assert from "node:assert/strict";
import committee, { facts as cFacts, toggle, type CommitteeParams } from "../src/figures/al-committee.ts";
import apportion, { facts as aFacts, nextParadox, type ApportionParams } from "../src/figures/al-apportion.ts";
import { EXAMPLE_BALLOTS, names } from "../src/sim/committees.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const defaults = (f: AnyFigure): any => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" }) as State<any>;

const C0 = defaults(committee) as CommitteeParams;
const COMMITTEE_STATES: CommitteeParams[] = [
  C0,
  committee.snapshots!.pav(C0) as CommitteeParams,
  committee.snapshots!.phragmen(C0) as CommitteeParams,
  { ...C0, k: 2, rule: "phragmen" },
  { ...C0, k: 5, rule: "pav" },
  { ...C0, ballots: "- - - - - - - - - - - -" },
  { ...C0, ballots: "ABCDEF ABCDEF ABCDEF ABCDEF ABCDEF ABCDEF ABCDEF ABCDEF ABCDEF ABCDEF ABCDEF ABCDEF", rule: "phragmen" },
  { ...C0, ballots: "A A A A A A B B B C C D", rule: "av", k: 3 },
];
const APPORTION_STATES: ApportionParams[] = [{ h: 36 }, { h: 37 }, { h: 38 }, { h: 6 }, { h: 60 }, { h: 12 }, { h: 13 }];

test("both figures render at both widths in both languages, with no NaN or undefined", () => {
  const cases: Array<[AnyFigure, unknown[]]> = [[committee, COMMITTEE_STATES], [apportion, APPORTION_STATES]];
  for (const [fig, states] of cases) for (const p of states) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
    const out = fig.render(state(p, w), lang);
    assert.match(out, /^<svg[^>]*viewBox/, `${fig.name} ${w} ${lang}`);
    assert.doesNotMatch(out, /NaN|undefined|Infinity/, `${fig.name} ${w} ${lang} ${JSON.stringify(p)}`);
    for (const m of out.matchAll(/font-size="([\d.]+)"/g)) assert.ok(Number(m[1]) >= 11, `${fig.name} font ${m[1]}`);
    const d = fig.describe(state(p, w), lang);
    assert.ok(d.length > 10 && !/NaN|undefined|Infinity/.test(d), `${fig.name} describe ${lang}`);
  }
});

test("committee: the default is the chapter's twelve ballots under AV, which break JR through the three F voters", () => {
  assert.equal(C0.ballots, EXAMPLE_BALLOTS);
  assert.equal(C0.rule, "av");
  assert.equal(C0.k, 4);
  const f = cFacts(C0);
  assert.equal(names(f.committee), "ABCD");
  assert.deepEqual(f.jr?.voters, [9, 10, 11]);
  assert.equal(committee.describe(state(C0), "zh"), "AV，委员会 4 人。当选：A、B、C、D。合理代表性：不满足，投票者 10、11、12 共同认可 F，都没有认可的当选者；扩展合理代表性：不满足。");
  const svg = committee.render(state(C0), "zh");
  assert.match(svg, /合理代表性：不满足/);
  assert.match(svg, /门槛 n\/k = 3/);
});

test("committee: the PAV and Phragmén snapshots are the committees the text computes, both satisfying EJR", () => {
  const p = cFacts(committee.snapshots!.pav(C0) as CommitteeParams, "zh");
  assert.equal(names(p.committee), "ABDF");
  assert.match(p.detail, /得分 33\/2；次高的是 ABCF，49\/3/);
  const f = cFacts(committee.snapshots!.phragmen(C0) as CommitteeParams, "zh");
  assert.equal(names(f.committee), "ABCF");
  assert.equal(f.detail, "当选顺序 A 1/8 → B 15/56 → F 1/3 → C 123/280");
  assert.equal(p.jr ?? p.ejr ?? f.jr ?? f.ejr, null);
  assert.equal(committee.describe(state(committee.snapshots!.pav(C0)), "zh"), "PAV，委员会 4 人。当选：A、B、D、F。合理代表性：满足；扩展合理代表性：满足。");
});

test("committee: a click toggles an approval and selects the cell; the button does the same from the selected voter and candidate", () => {
  const clicked = committee.pointer!(C0, { phase: "click", x: 0, y: 0, w: 660, target: "cell:9:D" }) as CommitteeParams;
  assert.equal(clicked.ballots, "ABC ABC ABC ABC ABD ABD ABD AC E F F F");
  assert.equal(clicked.voter, 9);
  assert.equal(clicked.cand, "D");
  assert.equal(committee.actions![0].run({ ...C0, voter: 9, cand: "D" }).ballots, clicked.ballots);
  assert.equal(toggle(toggle(C0, 3, "F"), 3, "F").ballots, C0.ballots);
  assert.equal(committee.pointer!(C0, { phase: "click", x: 0, y: 0, w: 660, target: "other" }), null);
  // After the switch PAV agrees with Phragmén (the first exercise).
  assert.equal(names(cFacts({ ...clicked, rule: "pav" }).committee), "ABCF");
  // AV now ties D and F for the fourth seat, and says so.
  assert.equal(cFacts({ ...clicked, rule: "av" }).tie, true);
  assert.match(committee.render(state({ ...clicked, rule: "av" }), "zh"), /有并列，按字母顺序取/);
  // Every cell is a hit target.
  assert.equal([...committee.render(state(C0), "zh").matchAll(/data-fig-hit="cell:/g)].length, 72);
});

test("committee: a smaller committee changes the threshold the check uses", () => {
  // k = 2: n/k = 6, and AV elects A and B, which every group of six or more sharing a candidate approves.
  const f = cFacts({ ...C0, k: 2 });
  assert.equal(names(f.committee), "AB");
  assert.equal(f.jr, null);
  assert.equal(f.ejr, null);
});

test("apportion: the default is 36 seats with the table's three columns; the snapshot shows the paradox at 38", () => {
  const f = aFacts({ h: 36 });
  assert.deepEqual(f.seats.hamilton, [10, 9, 7, 5, 4, 1]);
  assert.deepEqual(f.seats.jefferson, [11, 9, 7, 5, 3, 1]);
  assert.deepEqual(f.seats.webster, [10, 9, 8, 5, 3, 1]);
  assert.deepEqual(f.outside, [{ method: "jefferson", state: 0 }]);
  assert.deepEqual(f.lost, []);
  assert.equal((defaults(apportion) as ApportionParams).h, 36);
  const g = aFacts(apportion.snapshots!.paradox({ h: 36 }) as ApportionParams);
  assert.deepEqual(g.lost, [{ method: "hamilton", state: 4, before: 4, after: 3 }]);
  assert.equal(apportion.describe(state({ h: 38 }), "zh"), "总席位 38。配额 10.543、9.568、7.581、5.552、3.506、1.251。最大余额法 10、10、8、6、3、1；Jefferson 11、10、8、5、3、1；Webster 10、10、8、6、3、1。与 37 席时相比，最大余额法：州 5 从 4 席降到 3 席。三种方法都在配额之内。");
  assert.match(apportion.render(state({ h: 38 }), "zh"), /阿拉巴马悖论/);
});

test("apportion: the button jumps to the next paradox, the first at 13 and then 19 and 38", () => {
  assert.equal(nextParadox(6), 13);
  assert.equal(nextParadox(13), 19);
  assert.equal(nextParadox(36), 38);
  assert.equal(apportion.actions![0].run({ h: 36 }).h, 38);
  assert.equal(apportion.actions![0].run({ h: 60 }).h, 13);
  assert.deepEqual(aFacts({ h: 13 }).lost.map((x) => x.state), [5]);
});
