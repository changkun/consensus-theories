// The chapter on majority rule draws three figures: the ballot lab (mj-lab), the
// single-peaked curves (mj-peaks) and the cycle probabilities (mj-cycles). These tests
// render each at both widths and in both languages, check that the buttons and clicks
// do what their labels say, and replay the edits the chapter asks the reader to make.

import { test } from "node:test";
import assert from "node:assert/strict";
import lab, {
  LAB_RULES, addVoter, canRemove, copyColumn, removeOption, removeVoter, restrict, ruleResult, swapPlaces, type LabParams,
} from "../src/figures/mj-lab.ts";
import peaks, { facts, nextAxis, peakLeft, peakRight, addVoter as addPeakVoter, removeVoter as removePeakVoter, type PeakParams } from "../src/figures/mj-peaks.ts";
import cycles, { cycleTables } from "../src/figures/mj-cycles.ts";
import { borda, condorcetWinner, name, pairwise, parseProfile } from "../src/sim/voting.ts";
import { R } from "../src/figures/lib/roles.ts";
import { FIVE, MOOT_CYCLE } from "../src/sim/mj-profiles.ts";
import type { AnyFigure, Lang, State } from "bookkit/figures/types.ts";

const defaults = (f: AnyFigure) => Object.fromEntries(Object.entries(f.params).map(([k, s]) => [k, (s as { default: unknown }).default]));
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const state = (p: unknown, w = 660) => ({ p, t: 0, w, uid: "t" }) as State<any>;
const names = (os: number[]) => os.map(name).join("");

// The parameter sets the chapter's figure blocks use.
const LAB_STATES: LabParams[] = [
  defaults(lab) as LabParams,
  { ...(defaults(lab) as LabParams), profile: MOOT_CYCLE, view: "graph", group: 3, pos: 2 },
  { ...(defaults(lab) as LabParams), view: "rules", rules: LAB_RULES.join(",") },
  { ...(defaults(lab) as LabParams), profile: "3:AB 2:BA" },
  { ...(defaults(lab) as LabParams), profile: "2:ABCD BCDA CDAB DABC" },
  { ...(defaults(lab) as LabParams), group: 3, pos: 2 },
];
const PEAK_STATES: PeakParams[] = [
  defaults(peaks) as PeakParams,
  { profile: MOOT_CYCLE, axis: "ABC", names: "moot", voter: 5 },
  { profile: "ABC BCA CAB", axis: "ABC", names: "letters", voter: 1 },
  { profile: "2:ABCDE CBDAE DCEBA EDCBA EDCBA", axis: "ABCDE", names: "release", voter: 6 },
];

test("every figure renders at both widths in both languages, with no NaN or undefined", () => {
  const cases: Array<[AnyFigure, unknown[]]> = [[lab, LAB_STATES], [peaks, PEAK_STATES], [cycles, [{ n: 3 }, { n: 7 }, { n: 51 }]]];
  for (const [fig, states] of cases) for (const p of states) for (const w of [660, 330]) for (const lang of ["zh", "en"] as Lang[]) {
    const out = fig.render(state(p, w), lang);
    assert.match(out, /^<svg[^>]*viewBox/, `${fig.name} ${w} ${lang}`);
    assert.doesNotMatch(out, /NaN|undefined/, `${fig.name} ${w} ${lang} ${JSON.stringify(p)}`);
    const d = fig.describe(state(p, w), lang);
    assert.ok(d.length > 10 && !/NaN|undefined/.test(d), `${fig.name} describe ${lang}`);
  }
});

// ---- The ballot lab --------------------------------------------------------------------

test("lab: the default ballots give five rules five winners, and describe names them", () => {
  const p = parseProfile(FIVE);
  const got = (["plurality", "runoff", "irv", "borda", "condorcet"] as const).map((r) => names(ruleResult(r, p, "zh").winners));
  assert.deepEqual(got, ["A", "B", "C", "D", "E"]);
  assert.equal(names(ruleResult("kemeny", p, "zh").winners), "E");
  const d = lab.describe(state(defaults(lab)), "zh");
  assert.match(d, /^21 位投票者，5 个选项。/);
  assert.match(d, /孔多塞赢家.*E/);
});

test("lab: names \"moot\" gives Moot's three roadmap items in the page's language", () => {
  const p = { ...(defaults(lab) as LabParams), profile: MOOT_CYCLE, view: "graph", names: "moot" };
  const words = (svgText: string) => svgText.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  assert.match(words(lab.render(state(p), "en")), /A geo-replication · B transactions · C storage plugin interface/);
  assert.match(words(lab.render(state(p), "zh")), /A 跨地域复制 · B 事务 · C 存储插件接口/);
  // The same legend as the names written out, which the original's figure block gives.
  const written = { ...p, names: "跨地域复制,事务,存储插件接口" };
  assert.equal(lab.render(state(written), "zh"), lab.render(state(p), "zh"));
});

test("lab: the buttons do what their labels say", () => {
  const p0 = defaults(lab) as LabParams; // column 1 selected: 8 voters A E D B C
  assert.equal(addVoter(p0).profile.split(" ")[0], "9:AEDBC");
  assert.equal(removeVoter(p0).profile.split(" ")[0], "7:AEDBC");
  assert.equal(swapPlaces(p0).profile.split(" ")[0], "8:EADBC"); // places 1 and 2
  assert.equal(swapPlaces({ ...p0, pos: 2 }).profile.split(" ")[0], "8:ADEBC");
  const c = copyColumn(p0);
  assert.equal(c.profile.split(" ").length, 6);
  assert.equal(c.profile.split(" ")[5], "1:AEDBC"); // a new column of one voter with the same ranking
  assert.equal(c.group, 6);
  // A column of one voter disappears when its voter is removed.
  const one = { ...p0, profile: "1:AB 2:BA", group: 1 };
  assert.equal(parseProfile(removeVoter(one).profile).length, 1);
  // The four buttons, in order, and the primary one.
  assert.deepEqual(lab.actions!.map((a) => a.label.zh), ["这一列加一人", "这一列减一人", "交换这两个名次", "复制这一列", "从每张选票上去掉这个选项"]);
  assert.equal(lab.actions!.find((a) => a.primary)!.label.zh, "交换这两个名次");
});

test("lab: clicking a letter moves it up one place on its ballot; clicking a count selects the column", () => {
  const p0 = defaults(lab) as LabParams;
  assert.equal((lab.pointer!(p0, { phase: "click", x: 0, y: 0, w: 660, target: "col:3" }) as LabParams).group, 4);
  const moved = lab.pointer!(p0, { phase: "click", x: 0, y: 0, w: 660, target: "chip:1:3" }) as LabParams;
  assert.equal(moved.profile.split(" ")[1], "5:BDECA"); // E up from fourth to third
  assert.equal(moved.group, 2);
  // The top letter cannot move up: the click only selects.
  const top = lab.pointer!(p0, { phase: "click", x: 0, y: 0, w: 660, target: "chip:2:0" }) as LabParams;
  assert.equal(top.profile, p0.profile);
  assert.equal(top.group, 3);
});

test("lab, the chapter's edit on Moot's cycle: B up on the last ballot breaks the cycle, and B wins", () => {
  const p0 = LAB_STATES[1];
  const p1 = lab.pointer!(p0, { phase: "click", x: 0, y: 0, w: 660, target: "chip:2:2" }) as LabParams;
  assert.equal(p1.profile, "2:ABC 2:BCA 1:CBA");
  // The keyboard path to the same edit: column 3 and places 2 and 3 are the block's settings.
  assert.equal(swapPlaces(p0).profile, p1.profile);
  const q = parseProfile(p1.profile), pr = pairwise(q);
  assert.equal(condorcetWinner(q), 1);
  assert.deepEqual([pr[1][0], pr[0][1], pr[1][2], pr[2][1]], [3, 2, 4, 1]);
  assert.match(lab.describe(state(p1), "zh"), /孔多塞赢家.*B/);
  // Before the edit the graph marks the cycle; after it, the cycle note is gone.
  assert.match(lab.render(state(p0), "zh"), /首尾相接成环/);
  assert.doesNotMatch(lab.render(state(p1), "zh"), /首尾相接成环/);
});

test("lab, the chapter's edit on the five-rule ballots: swapping places 2 and 3 in column 3 moves only Borda, to E", () => {
  const p0 = LAB_STATES[5]; // the block's settings: column 3, places 2 and 3
  const p1 = swapPlaces(p0);
  assert.equal(p1.profile, "8:AEDBC 5:BDCEA 4:CEDBA 3:EDCBA 1:ACBED");
  const q = parseProfile(p1.profile);
  const got = (["plurality", "runoff", "irv", "borda", "condorcet"] as const).map((r) => names(ruleResult(r, q, "zh").winners));
  assert.deepEqual(got, ["A", "B", "C", "E", "E"]);
});

// ---- Single-peaked curves ----------------------------------------------------------

test("peaks: the release cadences are single-peaked; the median peak, 4 weeks, beats all, plurality picks 2 weeks", () => {
  const f = facts(PEAK_STATES[0]);
  assert.ok(f.singlePeaked);
  assert.deepEqual(f.medians, [2]);
  assert.equal(f.cw, 2);
  assert.deepEqual(f.plurality, [0]);
  assert.match(peaks.describe(state(PEAK_STATES[0]), "zh"), /中位峰值：4 周。.*孔多塞赢家：4 周。/);
});

test("peaks, the chapter's edit: voter 5's peak to 3 weeks makes 3 weeks the median and the Condorcet winner", () => {
  const sel = peaks.pointer!(PEAK_STATES[0], { phase: "click", x: 0, y: 0, w: 660, target: "voter:5" }) as PeakParams;
  assert.equal(sel.voter, 5);
  const moved = peaks.pointer!(sel, { phase: "click", x: 0, y: 0, w: 660, target: "slot:1" }) as PeakParams;
  assert.equal(moved.profile.split(" ")[4], "BACDE");
  const f = facts(moved);
  assert.ok(f.singlePeaked);
  assert.deepEqual(f.medians, [1]);
  assert.equal(f.cw, 1);
  assert.deepEqual(f.plurality, [0]);
  // The keyboard path: "peak left" three times from 8 weeks.
  assert.equal(peakLeft(peakLeft(peakLeft(sel))).profile, moved.profile);
  // The first press of "another axis" swaps 6 and 8 weeks, and a valley appears.
  const turned = nextAxis(moved);
  assert.equal(turned.axis, "ABCED");
  assert.ok(!facts(turned).singlePeaked);
  assert.ok(facts(turned).valley !== null);
});

test("peaks: the buttons move the peak one place, add a voter like the selected one, remove the selected one", () => {
  const p0 = PEAK_STATES[0]; // voter 3 likes 4 weeks best
  assert.equal(peakRight(p0).profile.split(" ")[2][0], "D");
  assert.equal(peakLeft(p0).profile.split(" ")[2][0], "B");
  const more = addPeakVoter(p0);
  assert.equal(more.profile.split(" ").length, 6);
  assert.equal(more.profile.split(" ").filter((r) => r === "CBDAE").length, 2);
  const fewer = removePeakVoter(p0);
  assert.equal(fewer.profile.split(" ").length, 4);
  assert.ok(!fewer.profile.split(" ").includes("CBDAE"));
});

test("peaks on Moot's three items: every axis has a valley, and it moves to another voter", () => {
  let p = PEAK_STATES[1];
  const f0 = facts(p);
  assert.deepEqual(f0.valley, { voter: 5, option: 1 }); // the voter who ranks C, A, B: B is a valley
  assert.match(peaks.render(state(p), "zh"), /第 5 位投票者把事务排得比左侧某个选项和右侧某个选项都低/);
  const seen = new Set<string>();
  for (let i = 0; i < 3; i++) {
    const f = facts(p);
    assert.ok(!f.singlePeaked && f.valley !== null, `axis ${p.axis}`);
    seen.add(p.axis);
    p = nextAxis(p);
  }
  assert.deepEqual([...seen].sort(), ["ABC", "ACB", "BAC"]); // the three axes up to reversal
  assert.equal(p.axis, "ABC"); // and back to the start
  assert.notEqual(facts(nextAxis(PEAK_STATES[1])).valley!.voter, 5);
});

test("peaks, the exercise: six voters with the extra 8-week voter have two medians tied 3 to 3", () => {
  const f = facts(PEAK_STATES[3]);
  assert.ok(f.singlePeaked);
  assert.deepEqual(f.medians, [2, 3]);
  assert.equal(f.cw, null);
  assert.match(peaks.render(state(PEAK_STATES[3]), "zh"), /4 周与 6 周打平，3:3/);
});

// ---- Cycle probabilities -------------------------------------------------------------

test("cycles: the readout at seven voters quotes the table's values", () => {
  const t = cycleTables();
  assert.equal(t[3].length, 52);
  assert.equal(cycles.describe(state({ n: 7 }), "zh"), "每位投票者独立、等可能地取一种排序时，没有孔多塞赢家的概率。n = 7 时：3 个选项 7.5%，4 个选项 15.0%，5 个选项 21.5%。");
  assert.match(cycles.describe(state({ n: 3 }), "zh"), /3 个选项 5\.6%，4 个选项 11\.1%，5 个选项 16\.0%/);
  assert.match(cycles.describe(state({ n: 51 }), "zh"), /3 个选项 8\.6%，4 个选项 17\.2%，5 个选项 24\.7%/);
});

// ---- Names, taking an option off, tie-break notes, colours ----------------------------

test("lab: long names go in a legend and into describe; short names replace the letters", () => {
  const p = { ...(defaults(lab) as LabParams), profile: MOOT_CYCLE, names: "跨地域复制,事务,存储插件接口" };
  const svg = lab.render(state(p), "zh");
  assert.match(svg, /A 跨地域复制 · B 事务 · C 存储插件接口/);
  assert.match(lab.describe(state(p), "zh"), /没有孔多塞赢家/);
  const q = { ...(defaults(lab) as LabParams), profile: "3:ABC 2:BCA", names: "T1,T2,T3", rules: "plurality,borda" };
  const d = lab.describe(state(q), "zh");
  assert.match(d, /相对多数：T1；博尔达计数：T2/);
  assert.doesNotMatch(lab.render(state(q), "zh"), /T1 ·|A T1/);
});

test("lab: taking an option off every ballot can reverse the Borda order, and letters keep their meaning", () => {
  // Borda on A, B, C: A 6, B 7, C 2, so B. Without C the ballots are 3:AB 2:BA, and A wins.
  const p0 = { ...(defaults(lab) as LabParams), profile: "3:ABC 2:BCA", rules: "borda" };
  assert.deepEqual(borda(parseProfile(p0.profile)).scores, [6, 7, 2]);
  const sel = lab.pointer!(p0, { phase: "click", x: 0, y: 0, w: 660, target: "node:2" }) as LabParams;
  assert.equal(sel.drop, 3);
  const p1 = removeOption(sel);
  assert.equal(p1.removed, "C");
  assert.equal(p1.profile, p0.profile); // the option stays in the profile, so reset brings it back
  const { q, orig } = restrict(parseProfile(p1.profile), p1.removed);
  assert.deepEqual(orig, [0, 1]);
  assert.deepEqual(borda(q).scores, [3, 2]);
  assert.equal(lab.describe(state(p1), "zh"), "已去掉 C。5 位投票者，2 个选项。博尔达计数：A。孔多塞赢家是 A。");
  // Two options left: nothing more can go.
  assert.equal(canRemove({ ...p1, drop: 1 }), false);
  // Swapping places among the options left: column 2 shows B, A and becomes A, B.
  assert.equal(swapPlaces({ ...p1, group: 2, pos: 1 }).profile, "3:ABC 2:ACB");
  // Taking off D from a five-option profile keeps E's letter and colour.
  const five = removeOption({ ...(defaults(lab) as LabParams), drop: 4 });
  assert.equal(five.removed, "D");
  // The selection moves to the first option left, so the button can be pressed again.
  assert.equal(five.drop, 1);
  assert.equal(canRemove(five), true);
  const fromA = removeOption({ ...(defaults(lab) as LabParams), drop: 1 });
  assert.equal(fromA.removed, "A");
  assert.equal(fromA.drop, 2);
  assert.match(lab.render(state(five), "zh"), /已从每张选票上去掉：D/);
  assert.match(lab.describe(state(five), "zh"), /^已去掉 D。21 位投票者，4 个选项。/);
});

test("lab: the runoff and instant-runoff notes say when the letter rule decided", () => {
  const r = ruleResult("runoff", parseProfile("1:ABC 1:BCA 1:CAB"), "zh");
  assert.match(r.detail, /A、B、C 首轮并列，按字母取 A、B/);
  const t = ruleResult("irv", parseProfile("3:ABC 2:BAC 2:CBA"), "zh");
  assert.match(t.detail, /B、C 并列最少，淘汰字母在后的 C/);
  assert.doesNotMatch(ruleResult("irv", parseProfile(FIVE), "zh").detail, /并列/);
  assert.doesNotMatch(ruleResult("runoff", parseProfile(FIVE), "zh").detail, /并列/);
});

test("lab: magenta marks only a cycle; the selected column and places are drawn in ink", () => {
  const p = defaults(lab) as LabParams; // FIVE has no cycle
  const stroke = `stroke:${R.mark}`;
  assert.ok(!lab.render(state(p), "zh").includes(stroke));
  assert.ok(lab.render(state(LAB_STATES[1]), "zh").includes(stroke));
});
