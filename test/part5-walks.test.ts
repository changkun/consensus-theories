// The walks of Part V: where the text of chapters 26 to 29 tells the reader to
// move a figure's controls, step by step, each test here starts from the
// figure's default state and does the same, in the written order, by the
// names the reader sees: sliders through their declared range and step (and
// the figure's update), choices by their Chinese option label, buttons by
// their Chinese label, clicks and drags through the pointer handler. After
// each step it checks the numbers the text quotes against what the figure
// describes.

import { test } from "node:test";
import assert from "node:assert/strict";
import queue from "../src/figures/cp-queue.ts";
import scopeFig from "../src/figures/cp-scope.ts";
import fitFig from "../src/figures/ac-fit.ts";
import hiddenFig from "../src/figures/ac-hidden.ts";
import welfareFig from "../src/figures/md-welfare.ts";
import bridgingFig, { facts as bFacts, type BridgingParams } from "../src/figures/md-bridging.ts";
import callsFig from "../src/figures/pt-calls.ts";
import ceilingFig from "../src/figures/pt-ceiling.ts";
import krumFig, { G } from "../src/figures/pt-krum.ts";
import { CAMP_OF } from "../src/sim/bridging.ts";
import { scenario } from "../src/sim/krum.ts";
import { knowOrGuessTypes, pluralityMixture } from "../src/sim/jury.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const defaults = (f: Any): Any => Object.fromEntries(Object.entries(f.params).map(([k, v]) => [k, (v as Any).default]));
const state = (p: Any, w = 660) => ({ p, t: 0, w, uid: "t", lang: "zh" as const });
const say = (f: Any, p: Any): string => f.describe(state(p), "zh");
const through = (f: Any, p: Any, key: string) => (f.update ? f.update(p, key) : p);

// Move a slider to v: v must lie in its range and on its step.
function slide(f: Any, p: Any, key: string, v: number): Any {
  const s = f.params[key];
  assert.ok(s && s.kind === "range", `${f.name}: no slider ${key}`);
  assert.ok(v >= s.min - 1e-9 && v <= s.max + 1e-9, `${f.name}: ${key} = ${v} is outside ${s.min}–${s.max}`);
  const k = (v - s.min) / s.step;
  assert.ok(Math.abs(k - Math.round(k)) < 1e-6, `${f.name}: ${key} = ${v} is not on the step ${s.step}`);
  return through(f, { ...p, [key]: v }, key);
}
// Pick an option of a choice by the label the reader sees.
function choose(f: Any, p: Any, key: string, zh: string): Any {
  const s = f.params[key];
  assert.ok(s && s.kind === "choice", `${f.name}: no choice ${key}`);
  const o = s.options.find((x: Any) => x.label.zh === zh);
  assert.ok(o, `${f.name}: ${key} has no option “${zh}”: ${s.options.map((x: Any) => x.label.zh).join(", ")}`);
  return through(f, { ...p, [key]: o.value }, key);
}
// Press a button by its label.
function press(f: Any, p: Any, zh: string): Any {
  const a = f.actions.find((x: Any) => x.label.zh === zh);
  assert.ok(a, `${f.name}: no button “${zh}”: ${f.actions.map((x: Any) => x.label.zh).join(", ")}`);
  if (a.enabled) assert.ok(a.enabled(p), `${f.name}: “${zh}” is disabled`);
  return a.run(p);
}
function click(f: Any, p: Any, target: string, data?: { x: number; y: number }): Any {
  const q = f.pointer(p, { phase: "click", target, x: 0, y: 0, w: 660, data });
  assert.ok(q, `${f.name}: a click on ${target} did nothing`);
  return q;
}

test("26, cp-queue: past capacity, then within it, then two rules and the filter's parameters", () => {
  const f = queue;
  let p = defaults(f);
  assert.match(say(f, p), /^每周到达 90，能评审 40：积压每周增加 50，第 8 周到达的提案要等 10 周。/);
  // 把 a 调到 35，积压和等待都消失。
  p = slide(f, p, "arrivals", 35);
  assert.match(say(f, p), /^每周到达 35，能评审 40：没有积压，到了就评审。/);
  // a 调回 90。评审规则选“后到先审”：积压不变，等待落到另一部分提案上。
  p = slide(f, p, "arrivals", 90);
  p = choose(f, p, "rule", "后到先审");
  assert.match(say(f, p), /^每周到达 90，能评审 40：积压每周增加 50；被评审的不必等，其余一直等下去。/);
  // 评审规则选“先筛选”：队列不再增长，误拒 2.7 个。
  p = choose(f, p, "rule", "先筛选");
  assert.match(say(f, p), /队列不再增长。.*误拒 2\.7。$/);
  // 再把 s 调到 0.1，队列重新开始增长。
  p = slide(f, p, "screenCost", 0.1);
  assert.match(say(f, p), /剩下的评审能力 31：积压每周增加 5\.9/);
  // 把 r₁ 调到 0.8，误拒从 2.7 个增到 5.4 个。
  p = slide(f, p, "passGood", 0.8);
  assert.match(say(f, p), /误拒 5\.4。$/);
  assert.equal(p.rule, "filter");
});

test("26, cp-scope: the default triples the shared part; x₁ = 0.2 shrinks it, x₁ = 0.4 still grows it", () => {
  const f = scopeFig;
  let p = defaults(f);
  assert.match(say(f, p), /要进入共享状态的提案 24 → 72（3 倍），占全部的 80% → 80%；冲突对 55\.2 → 511\.2（9\.3 倍）/);
  p = slide(f, p, "x1", 0.2);
  assert.match(say(f, p), /要进入共享状态的提案 24 → 18（0\.8 倍）/);
  p = slide(f, p, "x1", 0.4);
  assert.match(say(f, p), /要进入共享状态的提案 24 → 36（1\.5 倍），占全部的 80% → 40%；冲突对 55\.2 → 126（2\.3 倍）/);
});

test("27, ac-fit: B against C three times, B winning all; then C's two wins removed", () => {
  const f = fitFig;
  let p = defaults(f);
  p = press(f, p, "跑到收敛");
  assert.match(say(f, p), /每一对都比较了 5 次：收敛后的顺序与胜场的顺序相同。/);
  // 把“要改的格子”设为 4（B 胜 C），按两次“这一格减一”，再按“跑到收敛”。
  p = slide(f, defaults(f), "cell", 4);
  p = press(f, p, "这一格减一");
  p = press(f, p, "这一格减一");
  p = press(f, p, "跑到收敛");
  assert.match(say(f, p), /^胜负表 AB:3 AC:3 BA:2 BC:3 CA:2 CB:0。/);
  assert.match(say(f, p), /强度 A 1\.189，B 1\.391，C 0\.420。收敛后的顺序：B > A > C。/);
  // 把 C 的两场胜利去掉：迭代在第 19 步停在 1.8、1.2、0。
  p = slide(f, defaults(f), "cell", 5);
  p = press(f, p, "这一格减一");
  p = press(f, p, "这一格减一");
  p = press(f, p, "跑到收敛");
  assert.match(say(f, p), /CA:0 CB:0。有一组选项从未输给其余的选项.*显示第 19 步，强度 A 1\.800，B 1\.200，C 0\.000。/);
});

test("27, ac-hidden: moving s by the slider or the strip; β = 0.75 at s = 0.8 ties the expected utility", () => {
  const f = hiddenFig;
  const at = (s: number) => say(f, slide(f, defaults(f), "share", s));
  // The learned utility puts A first only above s = 2/3.
  assert.match(at(0.65), /学到的效用 û：B 第一/);
  assert.match(at(0.7), /学到的效用 û：A 第一/);
  // The pairwise majority picks A once s > 1/2; at 1/2 there is no Condorcet winner.
  assert.match(at(0.5), /两两多数：没有孔多塞赢家/);
  assert.match(at(0.55), /两两多数：A 第一/);
  // The expected utility picks A above 5/9.
  assert.match(at(0.55), /平均效用 ū：B 第一/);
  assert.match(at(0.6), /平均效用 ū：A 第一/);
  // Dragging across the strip changes s only.
  const d = { ...defaults(f), u1B: 0.5 };
  let p = f.pointer!(d, { phase: "down", target: "strip", x: 12 + 0.7 * 636, y: 20, w: 660 }) as Any;
  p = f.pointer!(p, { phase: "move", target: "strip", x: 12 + 0.7 * 636, y: 20, w: 660 }) as Any;
  assert.deepEqual(p, { ...d, share: 0.7 });
  // The exercise: β = 0.75, s = 0.8.
  p = slide(f, slide(f, defaults(f), "u1B", 0.75), "share", 0.8);
  assert.match(say(f, p), /平均效用 ū：A、B 并列/);
});

test("28, md-welfare: member 5's approval of S1 from 1 to 5 makes every θ pick S1; at 4 the minimum ties S1 and S3", () => {
  const f = welfareFig;
  const d = defaults(f);
  assert.match(say(f, d), /各 θ 的选择：0 → S1、0\.5 → S1、1 → S2、2 → S2、10 → S3、∞ → S3。$/);
  // The default selection is S1 and member 5; “+ 1” four times, or four clicks on the cell.
  assert.equal(d.stmt, 1);
  assert.equal(d.member, 5);
  let p = d, q = d;
  for (let k = 0; k < 4; k++) { p = press(f, p, "+ 1"); q = click(f, q, "cell:1:5"); }
  assert.equal(p.table, q.table);
  assert.equal(p.table.split(";")[0], "7,7,6,6,5");
  assert.match(say(f, p), /各 θ 的选择：0 → S1、0\.5 → S1、1 → S1、2 → S1、10 → S1、∞ → S1。$/);
  p = press(f, p, "− 1");
  p = choose(f, p, "theta", "∞（最小值）");
  assert.match(say(f, p), /^θ = ∞（最小值）。各陈述的福利依次为 4\.00、3\.00、4\.00、2\.00；S1 与 S3 并列，规则选不出唯一的一份。/);
});

test("28, md-bridging: intercepts only lifts note 2 to 0.45; back to the factor, removing rater 7's rating gives 0.58 and no split", () => {
  const f = bridgingFig;
  let p = defaults(f) as BridgingParams;
  assert.match(say(f, p), /附注截距 η 依次为 0\.48、0\.22、0\.03、0\.24、−0\.18；达到 0\.40 的附注：1。/);
  // 改选“只有截距”。
  p = choose(f, p, "model", "只有截距");
  assert.match(say(f, p), /^只有截距（去掉 x·y）。.*附注截距 η 依次为 0\.44、0\.45、/);
  // 改回“截距加因子”，按一次“改变这个评分”：默认选的是评分者 7 和附注 2。
  p = choose(f, p, "model", "截距加因子");
  assert.equal(p.rater, 7);
  assert.equal(p.note, 2);
  const byClick = click(f, p, "cell:7:2");
  p = press(f, p, "改变这个评分");
  assert.deepEqual(p, byClick);
  assert.match(say(f, p), /^截距加因子（论文的模型）。.*附注截距 η 依次为 0\.42、0\.58、.*评分者 7（B 阵营）对附注 2：.*没有评分。/);
  const fit = bFacts(p).fit;
  assert.equal(Math.abs(fit.y[1]).toFixed(2), "0.00");
  // The raters' factors no longer split the camps: camp A has both signs.
  const signs = (camp: string) => new Set(fit.x.filter((_, i) => CAMP_OF[i] === camp).map(Math.sign));
  assert.equal(signs("A").size, 2);
  // Before the change they did: each camp on its own side.
  const before = bFacts(defaults(f)).fit;
  const side = (camp: string) => new Set(before.x.filter((_, i) => CAMP_OF[i] === camp).map(Math.sign));
  assert.equal(side("A").size, 1);
  assert.equal(side("B").size, 1);
  assert.notDeepEqual([...side("A")], [...side("B")]);
});

test("29, pt-krum: too many Byzantine workers, a vector among the correct ones, the steered mean, none", () => {
  const f = krumFig;
  let p = defaults(f);
  // 把 f 调到 4：2f + 2 = 10 不小于 9，Krum 选中四个相同的向量，离 g 3.178。
  p = slide(f, p, "f", 4);
  assert.match(say(f, p), /2f \+ 2 = 10 ≥ n，Krum 的条件不成立。平均离真实梯度 [\d.]+，Krum 选中的向量离它 3\.178。Krum 选中的是一个拜占庭工作者的向量。/);
  // 把 f 调回 2，把拜占庭的向量移到 (1.7, 0.9)：Krum 选中它，离 g 0.141，平均离 g 0.102。
  p = slide(f, p, "f", 2);
  const bySliders = slide(f, slide(f, p, "tx", 1.7), "ty", 0.9);
  const byClick = click(f, p, "plane", { x: 1.7, y: 0.9 });
  assert.deepEqual(byClick, bySliders);
  p = bySliders;
  assert.match(say(f, p), /平均离真实梯度 0\.102，Krum 选中的向量离它 0\.141。Krum 选中的是一个拜占庭工作者的向量。/);
  // 把 f 调到 1，选“把平均移到这一点”，再把点放到原点：平均恰好落在原点，Krum 仍选正确的向量，离 g 0.205。
  p = slide(f, p, "f", 1);
  p = choose(f, p, "attack", "把平均移到这一点");
  p = slide(f, slide(f, p, "tx", 0), "ty", 0);
  const s = scenario({ n: p.n, f: p.f, g: G, sigma: p.sigma, seed: p.seed, attack: p.attack, target: [p.tx, p.ty] });
  assert.ok(Math.hypot(s.mean[0], s.mean[1]) < 1e-12, `the mean is at (${s.mean})`);
  assert.match(say(f, p), /平均离真实梯度 1\.789，Krum 选中的向量离它 0\.205。Krum 选中的是一个正确工作者的向量。/);
  // 没有拜占庭工作者时，平均离 g 0.082，Krum 0.132。
  p = slide(f, p, "f", 0);
  assert.match(say(f, p), /没有拜占庭的。平均离真实梯度 0\.082，Krum 选中的向量离它 0\.132。/);
});

test("29, pt-calls: Chen et al.'s row, one call 0.575, best at 7 with 0.610, 0.548 at 41", () => {
  const f = callsFig;
  let p = defaults(f);
  assert.match(say(f, p), /高于门槛 0\.339。p₁ \+ p₂ = 1\.15 > 1：先升后降，n = 7 时最好（0\.610）.*（一次调用 0\.575）。$/);
  p = slide(f, p, "n", 41);
  assert.match(say(f, p), /n = 41 次调用的多数正确的概率是 0\.548/);
});

test("29, pt-ceiling: s near chance lifts every ceiling to about 1; p₂ = 0 makes know-or-guess flat; p₂ = 0.45 gives 0.688 and 1", () => {
  const f = ceilingFig;
  let p = slide(f, defaults(f), "s", 0.34);
  const ceilings = /上限：诱饵模型 ([\d.]+)，Dirichlet 模型 ([\d.]+)，对错独立 ([\d.]+)，知道或猜测 ([\d.]+)。/.exec(say(f, p))!.slice(1).map(Number);
  for (const c of ceilings) assert.ok(c >= 0.99, `ceiling ${c}`);
  p = slide(f, p, "p2", 0);
  assert.match(say(f, p), /知道或猜测 0\.721。11 个模型的相对多数正确的概率：[\d.]+、[\d.]+、[\d.]+、0\.721。/);
  const types = knowOrGuessTypes(p.pbar, p.s, p.p2, 4);
  for (const n of [1, 3, 11, 41, 101]) assert.ok(Math.abs(pluralityMixture(n, types) - p.pbar) < 1e-9, `n = ${n}`);
  // The exercise, from the default: p₂ = 0.45.
  p = slide(f, defaults(f), "p2", 0.45);
  assert.match(say(f, p), /知道或猜测 1\.000。.*两个模型答案相同的比例：[\d.]+、[\d.]+、[\d.]+、0\.688。$/);
});
