// The film of chapter 29, AI as participants, the last of Part V. It tells the
// chapter in its order: sampling a model many times and voting, shown on the
// chapter's example of easy and hard questions (Chen et al.'s appendix row e =
// 0.5, p1 = 0.75, p2 = 0.4) as one draw of 41 calls on each kind of question,
// then the accuracy over the mixture rising to its best at 7 calls and falling,
// with easy and hard questions alone beneath it (src/sim/jury.ts, as the
// figure pt-calls computes them); debate among instances against the vote
// without discussion, at the level the chapter reports the comparisons; Kim et
// al.'s measurement of correlated errors, then the chapter's four constructed
// models fitted to the same two numbers, their curves by the number of models
// and their ceilings (as pt-ceiling computes them), and why two of them differ:
// which answer leads on each kind of question; the decision rules the surveyed
// systems use; the failure taxonomy with its shares; Krum against the mean on
// the chapter's constructed example (src/sim/krum.ts, the figure pt-krum's
// default) and the same nine workers with f = 4, where the condition fails;
// and the limits with the chapter's grades.
//
// Left to the page: Wang et al.'s results (models, benchmarks, numbers) and
// their saturation, the step formula and its derivation, the misprint in Chen
// et al.'s Theorem 2 and their Table 2, the plurality on AVERITEC's hard query
// and the truth that leads without a majority; Du et al.'s arithmetic and MMLU
// rows and the rounds, Smit et al., Wynn et al.'s groups, Choi et al.'s
// martingale and second model, Zhu et al.'s training, Estornell and Liu's
// theorems, Irving et al.'s MNIST experiment; Kim et al.'s question count, the
// share of pairs above chance, the HuggingFace regression and the extreme pair,
// the fitted parameters, the lure and Dirichlet models' details, the derivation
// of the lower bound, the third number 0.6895 and its exercise, the Moot case
// of five reviewing instances; Zhao et al.'s other models and datasets, the
// dictator who sees the ballots and the false ballots, Yang et al.'s
// participatory budget; MAST's annotation, the ten modes left unnamed in the
// bars and all fourteen definitions, the ChatDev interventions and the table of
// concepts; Proposition 1's definition of resilience, the one-dimensional
// example (n = 5, f = 1), the vector inside the cloud, the relation to approximate
// agreement, the later attacks (El Mhamdi et al., Baruch et al., Karimireddy et
// al.) and Lee et al.'s filter-and-refine; the frontier list, the reading list
// and the exercises.
//
// Tones. The answers to a question are options: the correct answer is A in the
// first option's tone and carries the truth mark (a green dashed frame, its
// label in green); the wrong answers are B (the lure, the second tone), C and D.
// The answer a majority settles on is framed in seal red, once the votes are
// in. Models, workers, rules, studies and curves are not options and are drawn
// in the ink tones, told apart by line pattern, fill and marker shape. The best
// number of calls is ringed in magenta, the spot to look at, as in pt-calls.
// Krum's choice is framed in seal red; the mean is an ink ring with no frame;
// the Byzantine workers carry the fault cross, the only fault in the film; the
// true gradient is the truth's dashed line and ring.

import { AREA, film, lerp, measure, ramp, rng, stagger, type Group, type PathMark, type Say, type Tone, type Tr } from "./kit.ts";
import {
  dirichletCeiling, dirichletFit, easyHardShape, easyHardTypes, knowOrGuessTypes, lureFit, lureShare, majority,
  majorityMixture, mixtureLimit, pluralityDirichlet, pluralityLimit, pluralityMixture, unrelatedTypes, type AnswerType,
} from "../sim/jury.ts";
import { eta, krumCondition, neighbours, scenario, sqDist, type Scenario } from "../sim/krum.ts";

const L = AREA.x + 12; // the drawing's left edge
const R = AREA.x + AREA.w - 12; // and its right edge

const MARK_DASH = "5 3"; // the figures' dash for the truth and for reference lines
const DOT_DASH = "2 3"; // their dotted line

// ---- Numbers and small pieces ---------------------------------------------------

const f3 = (v: number) => v.toFixed(3);
const f4 = (v: number) => v.toFixed(4);
// A ceiling or a probability as the chapter prints it: three decimals, 1 as 1.
const p3 = (v: number) => (Math.abs(v - 1) < 5e-4 ? "1" : f3(v));
const pct = (v: number) => `${v.toFixed(1)}%`;

// A polyline through points (in px), drawn up to the fractional index r.
function partial(pts: Array<[number, number]>, r: number): string {
  const k = Math.max(0, Math.min(pts.length - 1, r));
  const i = Math.floor(k), f = k - i;
  const out = pts.slice(0, i + 1);
  if (f > 1e-9 && i + 1 < pts.length) out.push([lerp(pts[i]![0], pts[i + 1]![0], f), lerp(pts[i]![1], pts[i + 1]![1], f)]);
  if (out.length === 1) out.push(out[0]!);
  return out.map(([x, y], j) => `${j ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");
}

// The answers to a question: A is correct, B the lure, C and D the other wrong ones.
const ANSWERS = ["A", "B", "C", "D"] as const;
const ANSWER_TONE: Tone[] = ["a", "b", "c", "d"];

// A chip with the truth mark around it (a green dashed frame) and, once a rule
// has chosen it, the decided frame outside that.
function answerChip(g: Group, x: number, y: number, k: number, size = 28) {
  const decided = g.rect(x - 9, y - 9, size + 18, size + 18, { fill: "decidedSoft", stroke: "decided", sw: 2.4, r: 7 });
  const truth = k === 0 ? g.rect(x - 4, y - 4, size + 8, size + 8, { fill: "none", stroke: "truth", sw: 2, dash: MARK_DASH, r: 6 }) : undefined;
  const chip = g.chip(x, y, ANSWERS[k]!, ANSWER_TONE[k]!, size);
  return { decided, truth, chip };
}

// ---- Cited constants (no module computes these; they are the chapter's) ---------
//
// Chen et al. 2024, appendix Table 2, the row of the chapter's example: the share
// of easy questions and one call's chance of being right on easy and on hard
// questions, parameters they set for their simulation. Two answers.
const CHEN = { e: 0.5, p1: 0.75, p2: 0.4 };
// Debate against the vote without discussion, as the chapter reports each study:
// Du et al. 2024 (GSM8K, 3 instances and 2 rounds against the majority of 6,
// with the ± of their Table 2), Huang et al. 2024 (GSM8K, 9 answers in all),
// Choi et al. 2025 (Qwen2.5-7B-Instruct, mean of seven benchmarks, the best
// debate setting against the majority of the first answers, which uses fewer
// calls), Zhu et al. 2026 (Qwen on GSM8K, their trained debate against the majority).
const DEBATE: Array<{ who: Tr; cond: Tr; debate: number; vote: number; text: [string, string]; err?: [number, number] }> = [
  { who: { zh: "Du 等人 2024", en: "Du et al. 2024" }, cond: { zh: "GSM8K，调用量相当", en: "GSM8K, equal calls" }, debate: 0.85, vote: 0.81, text: ["85.0%", "81.0%"], err: [0.035, 0.039] },
  { who: { zh: "Huang 等人 2024", en: "Huang et al. 2024" }, cond: { zh: "GSM8K，共 9 个回答", en: "GSM8K, 9 responses in all" }, debate: 0.83, vote: 0.882, text: ["83.0%", "88.2%"] },
  { who: { zh: "Choi 等人 2025", en: "Choi et al. 2025" }, cond: { zh: "Qwen，七个基准，多数调用更少", en: "Qwen, 7 benchmarks, majority uses fewer calls" }, debate: 0.7377, vote: 0.7691, text: ["0.7377", "0.7691"] },
  { who: { zh: "Zhu 等人 2026", en: "Zhu et al. 2026" }, cond: { zh: "Qwen，GSM8K，训练后的辩论", en: "Qwen, GSM8K, trained debate" }, debate: 0.932, vote: 0.908, text: ["0.932", "0.908"] },
];
// Kim et al. 2025, section 3.2: of the questions two models both get wrong, the
// share where both pick the same wrong option, averaged over pairs, and the
// share by chance; Helm (71 models, four options) and HuggingFace (349 models,
// options varying).
const KIM = {
  helm: { models: 71, same: 0.6, chance: 1 / 3, chanceText: "1/3" },
  hf: { models: 349, same: 0.423, chance: 0.127, chanceText: "0.127" },
};
// The two numbers the chapter fits its four models to: the mean of the 71
// accuracies in Kim et al.'s appendix Table 11 (the book's average, 0.721) and
// Helm's pairwise s; four options. The know-or-guess model takes p2 = 0.4.
const FIT = { pbar: 0.721, s: 0.6, m: 4, p2: 0.4 };
// Zhao, Wang and Peng 2024: how the 52 surveyed systems decide (abstract,
// Figure 1), and gpt-4 on MMLU with 10 instances voting (their Table 2).
const ZHAO = {
  systems: [
    { n: 23, name: { zh: "一个智能体决定", en: "one agent decides" } },
    { n: 13, name: { zh: "相对多数及其变体", en: "plurality or a variant" } },
    { n: 1, name: { zh: "功利的", en: "utilitarian" } },
    { n: 15, name: { zh: "没有或未说明", en: "none or not stated" } },
  ],
  gpt4: [
    { name: { zh: "随机一张选票", en: "one random ballot" }, v: 75.6 },
    { name: { zh: "相对多数", en: "plurality" }, v: 82.5 },
    { name: { zh: "其余排序规则", en: "other ranking rules" }, v: 81.9 },
  ],
};
// Cemri et al. 2025, Figure 1: each mode's share of all failures, by category,
// in the order the chapter lists them, and the category totals it prints.
const MAST: Array<{ name: Tr; total: number; near: Tr; modes: Array<{ v: number; name?: Tr; text?: string }> }> = [
  {
    name: { zh: "系统设计问题", en: "system design issues" }, total: 44.2, near: { zh: "≈ 规格与终止性", en: "≈ specification, termination" },
    modes: [{ v: 11.8 }, { v: 1.5 }, { v: 15.7, name: { zh: "步骤重复", en: "step repetition" } }, { v: 2.8 }, { v: 12.4, name: { zh: "不知道终止条件", en: "unaware of termination\nconditions" } }],
  },
  {
    name: { zh: "智能体之间未对齐", en: "inter-agent misalignment" }, total: 32.3, near: { zh: "≈ 协调失败", en: "≈ miscoordination" },
    modes: [{ v: 2.2 }, { v: 6.8 }, { v: 7.4 }, { v: 0.8 }, { v: 1.9 }, { v: 13.2, name: { zh: "推理与行动不符", en: "reasoning-action mismatch" } }],
  },
  {
    name: { zh: "任务验证", en: "task verification" }, total: 23.5, near: { zh: "≈ 有效性", en: "≈ validity" },
    modes: [{ v: 6.2 }, { v: 8.2 }, { v: 9.1, name: { zh: "错误的验证", en: "incorrect verification" }, text: "9.10%" }],
  },
];
// The chapter's constructed example of Krum (ex-pt-krum) as the figure pt-krum
// draws it by default: nine workers, the last two Byzantine and sending one
// vector, the correct ones around g with spread sigma, the figure's seed.
const KRUM = { n: 9, g: [1.6, 0.8] as const, sigma: 0.18, seed: 7, target: [-1.5, 1.5] as const };
// The chapter's comparison table (tbl-pt-compare), the book's reading: each
// concept of the earlier parts and how it corresponds among groups of models.
const COMPARE: Array<{ what: Tr; grades: Array<{ g: "strict" | "similar" | "none"; who?: Tr }> }> = [
  { what: { zh: "判断的独立", en: "independence of judgments" }, grades: [{ g: "similar" }] },
  { what: { zh: "多数的上限", en: "the majority's ceiling" }, grades: [{ g: "strict" }] },
  { what: { zh: "讨论与极化", en: "discussion and polarization" }, grades: [{ g: "similar" }] },
  { what: { zh: "拜占庭故障", en: "Byzantine faults" }, grades: [{ g: "strict", who: { zh: "Blanchard 等人", en: "Blanchard et al." } }, { g: "similar", who: { zh: "Lee 等人", en: "Lee et al." } }] },
  { what: { zh: "副本的个数 3f + 1", en: "the number of replicas 3f + 1" }, grades: [{ g: "similar" }] },
  { what: { zh: "投票者的动机", en: "voters' motives" }, grades: [{ g: "none" }] },
];
const GRADE: Record<"strict" | "similar" | "none", Tr> = { strict: { zh: "严格", en: "Exact" }, similar: { zh: "相似", en: "Similar" }, none: { zh: "没有", en: "None" } };

// ---- What the chapter computes, from its modules ----------------------------------

// Calling n times on the mixture of easy and hard questions (two answers).
const CALLS = easyHardTypes(CHEN.e, CHEN.p1, CHEN.p2);
const calls = (n: number) => majorityMixture(n, CALLS);
const SHAPE = easyHardShape(CHEN.e, CHEN.p1, CHEN.p2);
const LIMIT = mixtureLimit(CALLS);
if (SHAPE.shape !== "rise-fall" || SHAPE.best !== 7) throw new Error("ch29: the example no longer peaks at 7 calls");

// The four models fitted to (pbar, s): the know-or-guess model's two kinds of
// question and its plurality at the sizes the chapter quotes, the independent-
// correctness model's lure, and the ceilings.
const KG = knowOrGuessTypes(FIT.pbar, FIT.s, FIT.p2, FIT.m);
const LURE_SHARE = lureShare(FIT.s, FIT.m);
const IND = unrelatedTypes(FIT.pbar, FIT.s, FIT.m);
const KG_AT = [3, 5, 101].map((n) => pluralityMixture(n, KG));
const CEIL_KG = pluralityLimit(KG), CEIL_IND = pluralityLimit(IND);
const LOWER = 2 * FIT.pbar - 1;

// Krum on the example and with f = 4, the same seed (the correct workers' draws
// do not depend on f).
const krumAt = (f: number): Scenario => scenario({ n: KRUM.n, f, g: KRUM.g, sigma: KRUM.sigma, seed: KRUM.seed, attack: "cluster", target: KRUM.target });
const K2 = krumAt(2), K4 = krumAt(4);
const G_NORM = Math.hypot(KRUM.g[0], KRUM.g[1]);
const SPREAD = eta(KRUM.n, 2) * Math.SQRT2 * KRUM.sigma;
// The chapter's numbers for the example: the mean 0.686 from g, Krum's choice a
// correct worker's 0.039 from it; with f = 4 Krum takes the cluster, 3.178 away.
if (f3(K2.meanErr) !== "0.686" || f3(K2.krumErr) !== "0.039" || K2.byz[K2.chosen] || !K4.byz[K4.chosen] || f3(K4.krumErr) !== "3.178") {
  throw new Error("ch29: the Krum example no longer gives the chapter's numbers");
}

// ---- Scene 1: votes arriving on an easy and a hard question ------------------------

const N_CALLS = 41;
// One draw of 41 calls on each kind of question (true: the call answers A, the
// correct answer). The seed is the smallest whose two draws end the way the
// limit says they tend to: A ahead on the easy question, B on the hard one.
// The probabilities the drawing writes are computed, not taken from the draw.
function voteDraws(): boolean[][] {
  for (let seed = 1; seed < 1000; seed++) {
    const d = [CHEN.p1, CHEN.p2].map((p, i) => { const r = rng(1000 * seed + i); return Array.from({ length: N_CALLS }, () => r() < p); });
    const ahead = d.map((v) => 2 * v.filter(Boolean).length > N_CALLS);
    if (ahead[0] && !ahead[1]) return d;
  }
  throw new Error("ch29: no seed gives the expected draws");
}

// ---- Scenes 5 and 6: the four models -----------------------------------------------

const NS = [1, 3, 5, 7, 9, 11, 15, 21, 31, 41, 51, 71, 101];
let FOUR: Array<{ key: string; name: Tr; acc: number[]; limit: number; tone: Tone; dash?: string; shape: "circle" | "square" | "triangle" | "diamond" }> | undefined;
function fourModels() {
  if (FOUR) return FOUR;
  const lure = lureFit(FIT.pbar, FIT.s, FIT.m), { k0, k1 } = dirichletFit(FIT.pbar, FIT.s, FIT.m);
  FOUR = [
    { key: "lure", name: { zh: "诱饵模型", en: "lure model" }, acc: NS.map((n) => pluralityMixture(n, lure.types)), limit: pluralityLimit(lure.types), tone: "ink", shape: "circle" },
    { key: "dir", name: { zh: "Dirichlet 模型", en: "Dirichlet model" }, acc: NS.map((n) => pluralityDirichlet(n, k0, k1, FIT.m)), limit: dirichletCeiling(k0, k1, FIT.m), tone: "ink", dash: MARK_DASH, shape: "square" },
    { key: "ind", name: { zh: "对错独立", en: "independent correctness" }, acc: NS.map((n) => pluralityMixture(n, IND)), limit: CEIL_IND, tone: "ink2", dash: DOT_DASH, shape: "triangle" },
    { key: "kg", name: { zh: "知道或猜测", en: "know or guess" }, acc: NS.map((n) => pluralityMixture(n, KG)), limit: CEIL_KG, tone: "ink3", shape: "diamond" },
  ];
  return FOUR;
}

function marker(g: Group, shape: string, x: number, y: number, tone: Tone, r = 5.5) {
  const o = { fill: "paper" as Tone, stroke: tone, sw: 2 };
  if (shape === "circle") return g.circle(x, y, r, o);
  if (shape === "square") return g.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7, o);
  if (shape === "triangle") return g.path(`M${x} ${y - r * 1.05}L${x + r} ${y + r * 0.75}L${x - r} ${y + r * 0.75}Z`, o);
  return g.path(`M${x} ${y - r * 1.1}L${x + r * 1.05} ${y}L${x} ${y + r * 1.1}L${x - r * 1.05} ${y}Z`, o);
}

// ---- Scenes 9 and 10: the plane of Krum -------------------------------------------

const KX: [number, number] = [-2.1, 2.5], KY: [number, number] = [-0.35, 2.05];
const KU = 150; // px per unit, the same across and down
const KP = { x: AREA.x + (AREA.w - KU * (KX[1] - KX[0])) / 2, y: 86 };
const kx = (v: number) => KP.x + (v - KX[0]) * KU;
const ky = (v: number) => KP.y + (KY[1] - v) * KU;

// The plane, the truth, the workers and the mean; update(o) places them. `f` is
// the number of Byzantine workers drawn (2 or 4); `mean` where the mean ring
// is; `chosen` which vector Krum's frame is around and how far it has come in.
function krumPlane(g: Group, say: Say) {
  const plane = g.group();
  plane.rect(kx(KX[0]), ky(KY[1]), KU * (KX[1] - KX[0]), KU * (KY[1] - KY[0]), { fill: "panel", stroke: "rule", sw: 1 });
  for (let v = Math.ceil(KX[0]); v <= KX[1]; v++) plane.line(kx(v), ky(KY[1]), kx(v), ky(KY[0]), { stroke: "rule", sw: v === 0 ? 1.6 : 0.8 });
  for (let v = Math.ceil(KY[0]); v <= KY[1]; v++) plane.line(kx(KX[0]), ky(v), kx(KX[1]), ky(v), { stroke: "rule", sw: v === 0 ? 1.6 : 0.8 });
  // Krum's choice, behind the marks it frames and the truth's ring.
  const frame = g.rect(-13, -13, 26, 26, { fill: "decidedSoft", stroke: "decided", sw: 2.4, r: 5 });
  const truth = g.group();
  const tline = truth.line(kx(0), ky(0), kx(KRUM.g[0]), ky(KRUM.g[1]), { stroke: "truth", sw: 2, dash: MARK_DASH });
  truth.circle(kx(KRUM.g[0]), ky(KRUM.g[1]), 13, { fill: "none", stroke: "truth", sw: 2, dash: MARK_DASH });
  truth.text(kx(KRUM.g[0] / 2) + 14, ky(KRUM.g[1] / 2) + 26, say({ zh: "真实梯度 g", en: "true gradient g" }), { size: 16, weight: 600, tone: "truth" });
  const lines = g.group();
  const dots = K2.vs.slice(0, KRUM.n - 2).map((v) => g.circle(kx(v[0]!), ky(v[1]!), 5.5, { fill: "ink2", stroke: "paper", sw: 1.2 }));
  const byz = g.cross(kx(KRUM.target[0]), ky(KRUM.target[1]), 9, { stroke: "fault", sw: 3 });
  const times = g.text(kx(KRUM.target[0]) + 16, ky(KRUM.target[1]) - 10, "", { size: 17, weight: 700 });
  const ring = g.circle(0, 0, 10, { fill: "none", stroke: "ink", sw: 2.4 });
  // The key, under the plane.
  const key = g.group();
  const ky0 = ky(KY[0]) + 34;
  let x = L;
  const item = (draw: (x: number) => void, label: Tr) => { draw(x); const s = say(label); key.text(x + 24, ky0 + 6, s, { size: 16, tone: "ink2" }); x += 24 + measure(s, 16) + 30; };
  item((x0) => key.circle(x0 + 8, ky0, 5.5, { fill: "ink2", stroke: "paper", sw: 1.2 }), { zh: "正确的工作者", en: "correct worker" });
  item((x0) => key.cross(x0 + 8, ky0, 7, { stroke: "fault", sw: 2.6 }), { zh: "拜占庭工作者", en: "Byzantine worker" });
  item((x0) => key.circle(x0 + 8, ky0, 8, { fill: "none", stroke: "ink", sw: 2.2 }), { zh: "平均", en: "mean" });
  item((x0) => key.rect(x0, ky0 - 9, 18, 18, { fill: "decidedSoft", stroke: "decided", sw: 2, r: 4 }), { zh: "Krum 的选择", en: "Krum's choice" });
  return {
    plane, truth, tline, key, lines, dots, byz, times, ring, frame,
    // Lines from vector i of scenario s to its n - f - 2 nearest others.
    neighbourLines(s: Scenario, f: number, i: number, tone: Tone, dash?: string): PathMark[] {
      const k = neighbours(KRUM.n, f);
      const order = s.vs.map((w, j) => ({ j, d: sqDist(s.vs[i]!, w) })).filter((o) => o.j !== i).sort((a, b) => a.d - b.d).slice(0, k);
      return order.filter((o) => o.d > 1e-12).map((o) => lines.line(kx(s.vs[i]![0]!), ky(s.vs[i]![1]!), kx(s.vs[o.j]![0]!), ky(s.vs[o.j]![1]!), { stroke: tone, sw: 1.4, dash }));
    },
  };
}

export default film({
  chapter: "ch29",
  scenes: [
    // ---- 1. Votes on an easy and on a hard question ---------------------------------
    {
      sec: "sec-pt-self-consistency",
      head: { zh: "容易的题趋于对，困难的趋于错", en: "Easy right, hard wrong" },
      text: {
        zh: `Wang 等人（2023）把同一个模型按温度采样许多次，取答案的多数，称为 self-consistency。给定模型、提示和题目，各次采样独立，每道题上的多数趋于模型在这道题上最常给的答案。Chen 等人（2024）为模拟设的一行：两个答案，一次调用答对的概率在容易的题上是 ${CHEN.p1}，困难的题上是 ${CHEN.p2}。`,
        en: `Wang et al. (2023) sample one model many times with a temperature and take the majority: self-consistency. Given the model, prompt, and question, the samples are independent, so on each question the majority tends to the model's most frequent answer there. In a row Chen et al. (2024) set for simulation, with two answers, one call is right with ${CHEN.p1} on easy questions and ${CHEN.p2} on hard ones.`,
      },
      seconds: 27.6,
      draw(g, say) {
        const draws = voteDraws();
        const T0 = 3.4, DT = 0.27, TF = T0 + N_CALLS * DT + 0.5;
        const counter = g.text(R, 140, "", { size: 18, weight: 700, anchor: "end" });
        const PITCH = (R - L) / N_CALLS, BK = 13;
        const panels = [CHEN.p1, CHEN.p2].map((p, q) => {
          const y0 = 196 + 214 * q, votes = draws[q]!;
          const pg = g.group();
          pg.text(L, y0, say(q === 0 ? { zh: `容易的题，p₁ = ${p}`, en: `An easy question, p₁ = ${p}` } : { zh: `困难的题，p₂ = ${p}`, en: `A hard question, p₂ = ${p}` }), { size: 17, weight: 700 });
          const cells = votes.map((_, i) => pg.rect(L + i * PITCH + 1, y0 + 16, PITCH - 3, 20, { fill: "panel", stroke: "none", sw: 0, r: 2 }));
          const rows = [0, 1].map((k) => {
            const cy = y0 + 70 + 46 * k;
            const label = pg.text(L, cy + 6, say(k === 0 ? { zh: "正确", en: "right" } : { zh: "错误", en: "wrong" }), { size: 16, weight: 600, tone: k === 0 ? "truth" : "ink2" });
            const c = answerChip(pg, L + 66, cy - 14, k);
            const bar = pg.rect(L + 112, cy - 9, 0, 18, { fill: ANSWER_TONE[k]!, stroke: "none", sw: 0, r: 2 });
            const count = pg.text(L + 120, cy + 6, "", { size: 17, weight: 700 });
            return { label, c, bar, count, cy };
          });
          const prob = pg.text(R, y0, "", { size: 16, anchor: "end" });
          const final = 2 * votes.filter(Boolean).length > N_CALLS ? 0 : 1;
          return { pg, votes, cells, rows, prob, p, final };
        });
        return (t) => {
          const n = Math.max(0, Math.min(N_CALLS, Math.floor((t - T0) / DT + 1e-9) + 1));
          counter.set(say({ zh: `调用次数 n = ${n}`, en: `calls n = ${n}` })).show(t >= T0 ? 1 : 0);
          panels.forEach((pn, q) => {
            pn.pg.show(ramp(t, 1.2 + 0.4 * q, 1.7 + 0.4 * q));
            pn.cells.forEach((c, i) => {
              const on = ramp(t, T0 + i * DT, T0 + i * DT + 0.15);
              c.fill(on > 0.5 ? ANSWER_TONE[pn.votes[i] ? 0 : 1]! : "panel");
            });
            pn.rows.forEach((r, k) => {
              let w = 0, done = 0;
              pn.votes.forEach((v, i) => { if ((v ? 0 : 1) === k) { const a = ramp(t, T0 + i * DT, T0 + i * DT + 0.2); w += a; if (a >= 1) done++; } });
              r.bar.el.setAttribute("width", (w * BK).toFixed(2));
              r.bar.show(w > 0.01 ? 1 : 0);
              r.count.set(String(done)).shift(w * BK, 0).show(t >= T0 ? 1 : 0);
              r.c.decided.show(k === pn.final ? ramp(t, TF, TF + 0.4) : 0);
            });
            pn.prob.set(say({ zh: `多数正确的概率 ${f4(majority(Math.max(1, n), pn.p))}`, en: `P(majority right) ${f4(majority(Math.max(1, n), pn.p))}` })).show(t >= T0 ? 1 : 0);
          });
        };
      },
    },

    // ---- 2. More calls on the mixture --------------------------------------------------
    {
      sec: "sec-pt-self-consistency",
      head: { zh: "调用越多，可能越差", en: "More calls can be worse" },
      text: {
        zh: `两类题各占一半（e = ${CHEN.e}）。一次调用正确的概率是 ${f3(calls(1))}，${SHAPE.best} 次时最高，为 ${f3(calls(SHAPE.best))}，41 次时降到 ${f3(calls(41))}，无穷多次时趋于 ${LIMIT}（本书的计算）。这里 p₁ + p₂ > 1，困难题那一项衰减得慢，迟早占上风，所以先升后降。`,
        en: `Half the questions are easy (e = ${CHEN.e}). One call is right with probability ${f3(calls(1))}; the probability is highest at ${SHAPE.best} calls, ${f3(calls(SHAPE.best))}, falls to ${f3(calls(41))} at 41, and tends to ${LIMIT} with infinitely many calls (the book's calculation). Since p₁ + p₂ > 1, the term for hard questions decays more slowly and sooner or later prevails: the curve rises and then falls.`,
      },
      seconds: 22.3,
      draw(g, say) {
        const ns = Array.from({ length: (N_CALLS + 1) / 2 }, (_, i) => 2 * i + 1);
        const PX = 566, PW = 500;
        const top = g.plot({ x: PX, y: 112, w: PW, h: 236, xr: [1, N_CALLS], yr: [0.48, 0.64], xticks: [1, 7, 21, 41], yticks: [0.5, 0.55, 0.6], fy: (v) => v.toFixed(2), ylabel: say({ zh: "多数正确的概率，两类题合计", en: "P(majority right), all questions" }) });
        const limit = top.hline(LIMIT, { stroke: "ink3", sw: 1.4, dash: MARK_DASH });
        const one = top.hline(calls(1), { stroke: "ink3", sw: 1.4, dash: DOT_DASH });
        const limitText = g.text(PX + PW + 10, top.py(LIMIT) + 5, say({ zh: `极限 e = ${LIMIT}`, en: `limit e = ${LIMIT}` }), { size: 15, tone: "ink2" });
        const oneText = g.text(PX + PW + 10, top.py(calls(1)) + 5, say({ zh: `一次 ${f3(calls(1))}`, en: `one call ${f3(calls(1))}` }), { size: 15, tone: "ink2" });
        const pts = ns.map((n): [number, number] => [top.px(n), top.py(calls(n))]);
        const curve = g.path("M0 0", { stroke: "ink", sw: 2.6, fill: "none" });
        const dot = g.circle(0, 0, 6, { fill: "ink", stroke: "paper", sw: 1.5 });
        const read = g.text(0, 0, "", { size: 16, weight: 700, anchor: "middle" });
        const best = g.group();
        const bx = top.px(SHAPE.best), by = top.py(calls(SHAPE.best));
        best.circle(bx, by, 11, { fill: "none", stroke: "point", sw: 2.4 });
        best.text(bx, by - 22, say({ zh: `最好 n = ${SHAPE.best}，${f3(calls(SHAPE.best))}`, en: `best n = ${SHAPE.best}, ${f3(calls(SHAPE.best))}` }), { size: 16, weight: 700, tone: "point", anchor: "middle" });
        // Easy and hard questions alone.
        const low = g.plot({ x: PX, y: 434, w: PW, h: 140, xr: [1, N_CALLS], yr: [0, 1], xticks: [1, 7, 21, 41], yticks: [0, 1], xlabel: say({ zh: "调用次数 n", en: "calls n" }), ylabel: say({ zh: "只看一类题", en: "one kind of question" }) });
        const easyPts = ns.map((n): [number, number] => [low.px(n), low.py(majority(n, CHEN.p1))]);
        const hardPts = ns.map((n): [number, number] => [low.px(n), low.py(majority(n, CHEN.p2))]);
        const easy = g.path("M0 0", { stroke: "ink2", sw: 2.2, fill: "none" });
        const hard = g.path("M0 0", { stroke: "ink3", sw: 2.2, fill: "none" });
        const easyText = g.text(PX + PW + 10, low.py(majority(N_CALLS, CHEN.p1)) + 5, say({ zh: "容易的题", en: "easy" }), { size: 15, tone: "ink2" });
        const hardText = g.text(PX + PW + 10, low.py(majority(N_CALLS, CHEN.p2)) + 5, say({ zh: "困难的题", en: "hard" }), { size: 15, tone: "ink2" });
        const lastText = g.text(top.px(N_CALLS), top.py(calls(N_CALLS)) + 26, `${f3(calls(N_CALLS))}`, { size: 16, weight: 700, anchor: "middle" });
        const A = 1.6, B = 10.5; // the curves are drawn from n = 1 to 41 between A and B
        return (t) => {
          const k = (ns.length - 1) * ramp(t, A, B);
          limit.show(ramp(t, 0.6, 1)); limitText.show(ramp(t, 0.6, 1));
          one.show(ramp(t, 0.8, 1.2)); oneText.show(ramp(t, 0.8, 1.2));
          curve.el.setAttribute("d", partial(pts, k)); curve.show(t >= A ? 1 : 0);
          easy.el.setAttribute("d", partial(easyPts, k)); easy.show(t >= A ? 1 : 0);
          hard.el.setAttribute("d", partial(hardPts, k)); hard.show(t >= A ? 1 : 0);
          easyText.show(ramp(t, B, B + 0.4)); hardText.show(ramp(t, B, B + 0.4));
          const i = Math.min(ns.length - 1, Math.floor(k + 1e-9));
          const [x, y] = [lerp(pts[i]![0], pts[Math.min(ns.length - 1, i + 1)]![0], k - i), lerp(pts[i]![1], pts[Math.min(ns.length - 1, i + 1)]![1], k - i)];
          dot.shift(x, y).show(t >= A && t < B + 0.2 ? 1 : 0);
          read.set(`n = ${ns[i]}`).shift(x, y + 28).show(t >= A && t < B ? 1 : 0);
          best.show(ramp(t, B + 0.6, B + 1.1));
          lastText.show(ramp(t, B + 0.2, B + 0.6));
        };
      },
    },

    // ---- 3. Debate ------------------------------------------------------------------
    {
      sec: "sec-pt-debate",
      head: { zh: "辩论没有稳定地胜过投票", en: "Debate did not consistently win" },
      text: {
        zh: "Du 等人（2024）让几个模型实例读到彼此的回答再修改，几轮后取多数，称为辩论。辩论后，一个回答成了另一个回答的原因，给定题目时不再保证独立（本书的解读）。Irving 等人的辩论由人裁判，是一种训练方案，另是一回事。",
        en: "Du et al. (2024) let model instances read one another's responses and revise their own for a few rounds, then take the majority: multiagent debate. After debate one response is a cause of another, and independence given the question is no longer guaranteed (the book's reading). Irving et al.'s debate, judged by a human, is a training scheme and a different thing.",
      },
      seconds: 26.5,
      draw(g, say) {
        const X0 = 806, XW = 380, lo = 0.7, hi = 0.95;
        const px = (v: number) => X0 + ((v - lo) / (hi - lo)) * XW;
        const axis = g.group();
        const AY = 560;
        axis.line(X0, AY, X0 + XW, AY, { stroke: "ink3", sw: 1.2 });
        for (const v of [0.7, 0.8, 0.9]) {
          axis.line(px(v), 132, px(v), AY, { stroke: "rule", sw: 1 });
          axis.text(px(v), AY + 22, v.toFixed(1), { size: 15, tone: "ink3", anchor: "middle" });
        }
        axis.text(X0 + XW / 2, AY + 46, say({ zh: "正确率", en: "accuracy" }), { size: 15, tone: "ink2", anchor: "middle" });
        const key = g.group();
        key.circle(L + 8, 104, 7, { fill: "ink", stroke: "none", sw: 0 });
        const dk = say({ zh: "辩论", en: "debate" });
        key.text(L + 24, 110, dk, { size: 16 });
        const kx2 = L + 24 + measure(dk, 16) + 34;
        key.rect(kx2, 97, 14, 14, { fill: "paper", stroke: "ink", sw: 2.2 });
        key.text(kx2 + 24, 110, say({ zh: "不经讨论的多数", en: "the majority without discussion" }), { size: 16 });
        const rows = DEBATE.map((d, i) => {
          const y = 176 + 104 * i;
          const rg = g.group();
          rg.text(L, y - 6, say(d.who), { size: 18, weight: 700 });
          rg.text(L, y + 18, say(d.cond), { size: 15, tone: "ink2", width: 300, lh: 1.3 });
          const link = g.line(px(d.vote), y, px(d.debate), y, { stroke: "ink3", sw: 3 });
          const errs = g.group();
          if (d.err) {
            errs.line(px(d.debate - d.err[0]), y - 7, px(d.debate + d.err[0]), y - 7, { stroke: "ink", sw: 1.4 });
            errs.line(px(d.vote - d.err[1]), y + 7, px(d.vote + d.err[1]), y + 7, { stroke: "ink2", sw: 1.4 });
          }
          const deb = g.circle(px(d.debate), y, 8, { fill: "ink", stroke: "paper", sw: 1.5 });
          const vote = g.rect(px(d.vote) - 7, y - 7, 14, 14, { fill: "paper", stroke: "ink", sw: 2.2 });
          // The two values: debate above its mark, the vote below its own.
          const dt = g.text(px(d.debate), y - 16, d.text[0], { size: 15, weight: 700, anchor: "middle" });
          const vt = g.text(px(d.vote), y + 30, d.text[1], { size: 15, tone: "ink2", anchor: "middle" });
          return { rg, link, errs, deb, vote, dt, vt };
        });
        return (t) => {
          axis.show(ramp(t, 0.3, 0.8)); key.show(ramp(t, 0.5, 1));
          rows.forEach((r, i) => {
            const a = 1.6 + 2.6 * i;
            r.rg.show(ramp(t, a, a + 0.4));
            r.vote.show(ramp(t, a + 0.5, a + 0.8)); r.vt.show(ramp(t, a + 0.5, a + 0.8));
            r.link.show(t >= a + 0.9 ? 1 : 0).draw(ramp(t, a + 0.9, a + 1.5));
            r.deb.show(ramp(t, a + 1.4, a + 1.7)); r.dt.show(ramp(t, a + 1.4, a + 1.7));
            r.errs.show(ramp(t, a + 1.8, a + 2.2));
          });
        };
      },
    },

    // ---- 4. Kim et al.'s measurement ---------------------------------------------------
    {
      sec: "sec-pt-correlated",
      head: { zh: "两个模型都错时，常错在一处", en: "Wrong, and wrong alike" },
      text: {
        zh: `Kim 等人（2025）用排行榜上已有的回答测量相关误差：两个模型都答错的题中，选了同一个错误选项的比例。在 Helm 上，两两平均是 ${KIM.helm.same}，随机是 ${KIM.helm.chanceText}。这不是对错的相关系数 ρ：它以两者都错为条件，讲的是错在哪个选项上。`,
        en: `Kim et al. (2025) measured correlated errors in responses already on leaderboards: of the questions two models both got wrong, the share on which they chose the same wrong option. On Helm, averaged over pairs, it is ${KIM.helm.same}, against ${KIM.helm.chanceText} by chance. It is not the correlation coefficient ρ of correctness: it conditions on both being wrong, and concerns which option they are wrong on.`,
      },
      seconds: 23.5,
      draw(g, say) {
        // One four-option question, A correct; two models, both wrong, on the same option.
        const CX = (k: number) => 600 + 92 * k, CY = 112, S = 40;
        const chips = [0, 1, 2, 3].map((k) => answerChip(g, CX(k), CY, k, S));
        const right = g.text(CX(0) + S / 2, CY + S + 26, say({ zh: "正确", en: "right" }), { size: 16, weight: 600, tone: "truth", anchor: "middle" });
        const models = [0, 1].map((i) => {
          const mg = g.group(), x = 560 + 180 * i + 40, y = 288;
          mg.circle(x, y, 26, { fill: "ink", stroke: "none", sw: 0 });
          mg.text(x, y + 6, say({ zh: `模型 ${i + 1}`, en: `M${i + 1}` }), { size: 15, weight: 700, tone: "paper", anchor: "middle" });
          return { mg, x, y };
        });
        const arrows = models.map((m) => g.arrow(m.x, m.y - 28, CX(1) + S / 2 + (m.x < CX(1) ? -8 : 8), CY + S + 8, { stroke: "ink2", sw: 2, head: 11 }));
        const both = g.text(models[1]!.x + 46, models[1]!.y - 8, say({ zh: "两个都错，\n选了同一个", en: "both wrong,\nthe same option" }), { size: 17, weight: 600, lh: 1.35 });
        // The measured shares against chance.
        const BX = 708, BW = 460;
        const bars = [
          { name: { zh: `Helm，${KIM.helm.models} 个模型`, en: `Helm, ${KIM.helm.models} models` }, same: KIM.helm.same, chance: KIM.helm.chance, chanceText: KIM.helm.chanceText, sameText: String(KIM.helm.same) },
          { name: { zh: `HuggingFace，${KIM.hf.models} 个模型`, en: `HuggingFace, ${KIM.hf.models} models` }, same: KIM.hf.same, chance: KIM.hf.chance, chanceText: KIM.hf.chanceText, sameText: String(KIM.hf.same) },
        ].map((b, i) => {
          const y = 392 + 106 * i;
          const bg = g.group();
          bg.text(L, y + 4, say(b.name), { size: 17, weight: 700 });
          const chance = bg.rect(BX, y - 30, b.chance * BW, 22, { fill: "paper", stroke: "ink3", sw: 1.6, dash: MARK_DASH, r: 2 });
          const chanceT = bg.text(BX + b.chance * BW + 10, y - 13, say({ zh: `随机 ${b.chanceText}`, en: `chance ${b.chanceText}` }), { size: 15, tone: "ink2" });
          const same = g.rect(BX, y + 2, 0, 22, { fill: "ink", stroke: "none", sw: 0, r: 2 });
          const sameT = g.text(BX + b.same * BW + 10, y + 19, say({ zh: `测得 ${b.sameText}`, en: `measured ${b.sameText}` }), { size: 16, weight: 700 });
          return { bg, chance, chanceT, same, sameT, b, y };
        });
        return (t) => {
          chips.forEach((c, k) => { c.chip.show(stagger(t, 0.3, 0.15, k)); c.truth?.show(ramp(t, 1.1, 1.5)); c.decided.hide(); });
          right.show(ramp(t, 1.1, 1.5));
          models.forEach((m, i) => m.mg.show(ramp(t, 1.8 + 0.3 * i, 2.2 + 0.3 * i)));
          arrows.forEach((a, i) => a.show(t >= 2.8 + 0.8 * i ? 1 : 0).draw(ramp(t, 2.8 + 0.8 * i, 3.6 + 0.8 * i)));
          both.show(ramp(t, 4.6, 5));
          bars.forEach((b, i) => {
            const a = 6 + 1.6 * i;
            b.bg.show(ramp(t, a, a + 0.4));
            const v = ramp(t, a + 0.6, a + 1.4);
            b.same.el.setAttribute("width", (b.b.same * BW * v).toFixed(2));
            b.same.show(v > 0 ? 1 : 0);
            b.sameT.show(ramp(t, a + 1.2, a + 1.5));
          });
        };
      },
    },

    // ---- 5. Four models, four ceilings -----------------------------------------------
    {
      sec: "sec-pt-correlated",
      head: { zh: "同一个测量，四个上限", en: "One measurement, four ceilings" },
      text: {
        zh: `要从测量算出多数的上限，需要一个模型。本书构造四个，都拟合平均正确率 ${FIT.pbar} 和 s = ${FIT.s}，四个选项，取相对多数。模型越多，曲线趋于不同的上限，从 ${p3(CEIL_KG)} 到 ${p3(CEIL_IND)}（本书的计算）。上限取决于各题上答案怎样分布，这正是没有测的。`,
        en: `Computing the majority's ceiling from the measurement takes a model. This book constructs four, fitted to the average accuracy ${FIT.pbar} and s = ${FIT.s}, with four options and the plurality. With more language models, the curves tend to ceilings from ${p3(CEIL_KG)} to ${p3(CEIL_IND)} (the book's calculation). The ceiling depends on how answers are distributed on each question: exactly what was not measured.`,
      },
      seconds: 24.8,
      draw(g, say) {
        const four = fourModels();
        const PX = 570, PW = 470, PY = 100, PH = 318;
        const lg = Math.log10;
        const plot = g.plot({ x: PX, y: PY, w: PW, h: PH, xr: [0, lg(101)], yr: [0.4, 1], xticks: [0, lg(3), lg(11), lg(101)], fx: (v) => String(Math.round(10 ** v)), yticks: [0.4, 0.6, 0.8, 1], fy: (v) => v.toFixed(1), xlabel: say({ zh: "模型个数 n（对数刻度）", en: "language models n (log scale)" }), ylabel: say({ zh: "相对多数正确的概率", en: "P(plurality right)" }) });
        const IX = PX + PW + 64; // the column of ceilings, n → ∞
        g.text(IX, PY + PH + 22, "∞", { size: 16, tone: "ink3", anchor: "middle" });
        const curves = four.map((m) => {
          const pts = NS.map((n, i): [number, number] => [plot.px(lg(n)), plot.py(m.acc[i]!)]);
          const path = g.path("M0 0", { stroke: m.tone, sw: 2.4, fill: "none", dash: m.dash });
          const marks = g.group();
          for (const n of [5, 21, 101]) marker(marks, m.shape, plot.px(lg(n)), plot.py(m.acc[NS.indexOf(n)]!), m.tone);
          return { m, pts, path, marks };
        });
        // The ceilings, each with its model's marker; labels kept apart where two are close.
        const order = four.map((m, i) => ({ i, y: plot.py(m.limit) })).sort((a, b) => a.y - b.y);
        const ly = order.map((o) => o.y);
        for (let k = 1; k < ly.length; k++) if (ly[k]! - ly[k - 1]! < 19) ly[k] = ly[k - 1]! + 19;
        const ceils = order.map((o, k) => {
          const cg = g.group(), m = four[o.i]!;
          marker(cg, m.shape, IX, o.y, m.tone, 6);
          cg.text(IX + 16, ly[k]! + 5, p3(m.limit), { size: 16, weight: 700 });
          return cg;
        });
        const span = g.path(`M${IX - 12} ${plot.py(CEIL_IND)}H${IX - 18}V${plot.py(CEIL_KG)}H${IX - 12}`, { stroke: "ink3", sw: 1.6, fill: "none" });
        const ceilHead = g.text(IX, PY - 16, say({ zh: "上限", en: "ceiling" }), { size: 15, tone: "ink2", anchor: "middle" });
        const lower = plot.hline(LOWER, { stroke: "ink3", sw: 1.4, dash: DOT_DASH });
        const lowerText = g.text(PX + 10, plot.py(LOWER) - 8, say({ zh: `下界 2p̄ − 1 = ${f3(LOWER)}（本书的推导）`, en: `lower bound 2p̄ − 1 = ${f3(LOWER)} (the book's derivation)` }), { size: 15, tone: "ink2" });
        // The key, two by two.
        const key = g.group();
        four.forEach((m, i) => {
          const x = L + 300 * (i % 2) + 40, y = 520 + 34 * Math.floor(i / 2);
          key.line(x, y - 5, x + 34, y - 5, { stroke: m.tone, sw: 2.4, dash: m.dash });
          marker(key, m.shape, x + 17, y - 5, m.tone, 5);
          key.text(x + 46, y + 1, say(m.name), { size: 16 });
        });
        const A = 1.4, B = 8;
        return (t) => {
          key.show(ramp(t, 0.6, 1));
          const k = (NS.length - 1) * ramp(t, A, B);
          curves.forEach((c) => {
            c.path.el.setAttribute("d", partial(c.pts, k)); c.path.show(t >= A ? 1 : 0);
            c.marks.show(ramp(t, B, B + 0.4));
          });
          ceilHead.show(ramp(t, B + 0.4, B + 0.8));
          ceils.forEach((c, i) => c.show(stagger(t, B + 0.6, 0.35, i, 0.4)));
          span.show(ramp(t, B + 2.2, B + 2.6));
          lower.show(ramp(t, B + 4, B + 4.4)); lowerText.show(ramp(t, B + 4, B + 4.4));
        };
      },
    },

    // ---- 6. Why: who leads on each kind of question ------------------------------------
    {
      sec: "sec-pt-correlated",
      head: { zh: "上限看各题上谁占最多", en: "Who leads on each question" },
      text: {
        zh: `对错独立的模型里，每道题上正确选项占 ${FIT.pbar}，诱饵只占 ${f3((1 - FIT.pbar) * LURE_SHARE)}，模型越多，越接近必然正确。知道或猜测的模型里，比例 ${f3(KG[0]!.weight)} 的题都知道；其余的题上诱饵占 ${f3((1 - FIT.p2) * LURE_SHARE)}，高于正确选项的 ${FIT.p2}，多数趋于诱饵：3 个模型 ${f3(KG_AT[0]!)}，5 个 ${f3(KG_AT[1]!)}，101 个 ${f3(KG_AT[2]!)}。`,
        en: `With independent correctness, the correct option has ${FIT.pbar} on every question and the lure only ${f3((1 - FIT.pbar) * LURE_SHARE)}: the more language models, the surer the majority is to be right. With know or guess, ${f3(KG[0]!.weight)} of the questions are known; on the rest the lure's ${f3((1 - FIT.p2) * LURE_SHARE)} beats the correct option's ${FIT.p2}, and the majority tends to the lure: ${f3(KG_AT[0]!)} with 3 language models, ${f3(KG_AT[1]!)} with 5, ${f3(KG_AT[2]!)} with 101.`,
      },
      seconds: 24.3,
      draw(g, say) {
        // Each model as a mosaic: across, the share of questions of each kind; up,
        // one model's chance of each answer on that kind of question.
        const MW = 300, MH = 300, MY = 150;
        const mosaics: Array<{ x: number; name: Tr; types: readonly AnswerType[]; limit: number; cols: Tr[] }> = [
          { x: L + 22, name: { zh: "对错独立", en: "independent correctness" }, types: IND, limit: CEIL_IND, cols: [{ zh: "每一道题", en: "every question" }] },
          { x: L + 22 + MW + 90, name: { zh: `知道或猜测（p₂ = ${FIT.p2}）`, en: `know or guess (p₂ = ${FIT.p2})` }, types: KG, limit: CEIL_KG, cols: [{ zh: "知道的题", en: "known" }, { zh: "其余的题", en: "the rest" }] },
        ];
        const parts = mosaics.map((mo) => {
          const mg = g.group();
          mg.text(mo.x, MY - 22, say(mo.name), { size: 18, weight: 700 });
          let x = mo.x;
          const cols = mo.types.map((ty, c) => {
            const w = ty.weight * MW;
            let y = MY + MH;
            const segs = ty.pi.map((v, k) => {
              const h = v * MH;
              y -= h;
              const r = g.rect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2), { fill: ANSWER_TONE[k]!, stroke: "none", sw: 0 });
              const lab = h >= 40 && v > 0 ? g.text(x + w / 2, y + h / 2 + 6, String(Number(p3(v))), { size: 16, weight: 700, tone: "paper", anchor: "middle" }) : undefined;
              return { r, lab };
            });
            const under = g.text(x + w / 2, MY + MH + 24, say(mo.cols[c]!), { size: 15, tone: "ink2", anchor: "middle" });
            const share = g.text(x + w / 2, MY + MH + 44, mo.types.length > 1 ? f3(ty.weight) : "", { size: 15, tone: "ink2", anchor: "middle" });
            const cx = x;
            x += w;
            return { segs, under, share, x0: cx, w, leads: ty.pi[0]! > Math.max(...ty.pi.slice(1)) };
          });
          // Under the columns where the correct answer has the largest share: the ceiling.
          const lead = cols.filter((c) => c.leads);
          const x0 = lead[0]!.x0, x1 = lead[lead.length - 1]!.x0 + lead[lead.length - 1]!.w;
          const bracket = g.path(`M${x0 + 2} ${MY + MH + 58}V${MY + MH + 66}H${x1 - 2}V${MY + MH + 58}`, { stroke: "ink", sw: 2, fill: "none" });
          const ceil = g.text((x0 + x1) / 2, MY + MH + 92, say({ zh: `A 最多：上限 ${p3(mo.limit)}`, en: `A leads: ceiling ${p3(mo.limit)}` }), { size: 17, weight: 700, anchor: "middle" });
          return { mg, cols, bracket, ceil };
        });
        // The key: the answers.
        const key = g.group();
        const names: Tr[] = [{ zh: "正确", en: "right" }, { zh: "诱饵", en: "lure" }, { zh: "其余错误", en: "other wrong" }];
        let kxp = L + 22;
        [0, 1, 2].forEach((k) => {
          key.rect(kxp, 598, 18, 18, { fill: ANSWER_TONE[k]!, stroke: "none", sw: 0, r: 3 });
          if (k === 2) key.rect(kxp + 22, 598, 18, 18, { fill: ANSWER_TONE[3]!, stroke: "none", sw: 0, r: 3 });
          const lx = kxp + (k === 2 ? 48 : 26), s = `${k === 2 ? "C D" : ANSWERS[k]} ${say(names[k]!)}`;
          key.text(lx, 613, s, { size: 16, tone: k === 0 ? "truth" : "ink2", weight: k === 0 ? 600 : 400 });
          kxp = lx + measure(s, 16) + 34;
        });
        return (t) => {
          key.show(ramp(t, 0.3, 0.7));
          parts.forEach((p, m) => {
            const a = 0.8 + 5.2 * m;
            p.mg.show(ramp(t, a, a + 0.4));
            p.cols.forEach((c, ci) => {
              c.segs.forEach((s, k) => { const v = stagger(t, a + 0.5 + 1.2 * ci, 0.25, k, 0.4); s.r.show(v); s.lab?.show(v); });
              c.under.show(ramp(t, a + 0.5 + 1.2 * ci, a + 0.9 + 1.2 * ci));
              c.share.show(ramp(t, a + 0.5 + 1.2 * ci, a + 0.9 + 1.2 * ci));
            });
            p.bracket.show(ramp(t, a + 3.2, a + 3.6)); p.ceil.show(ramp(t, a + 3.2, a + 3.6));
          });
        };
      },
    },

    // ---- 7. The rules systems use ---------------------------------------------------
    {
      sec: "sec-pt-rules",
      head: { zh: "多由一个智能体决定", en: "Often one agent decides" },
      text: {
        zh: "Zhao、Wang 与 Peng（2024）考察 52 个语言模型组成的多智能体系统怎样做集体决定：23 个由一个指定的智能体决定，他们称为独裁的；13 个用相对多数或它的变体。他们也让同一模型的 10 个实例投票，用十条规则合成。",
        en: "Zhao, Wang, and Peng (2024) examined how 52 multi-agent systems based on language models make collective decisions: in 23, one designated agent decides, which they call dictatorial; 13 use plurality or a variant of it. They also had 10 instances of the same model rank the options, and combined the rankings by ten rules.",
      },
      seconds: 26.6,
      draw(g, say) {
        const total = ZHAO.systems.reduce((a, s) => a + s.n, 0);
        if (total !== 52) throw new Error("ch29: the surveyed systems do not add up to 52");
        const STYLE: Array<{ fill: Tone; stroke: Tone; dash?: string }> = [
          { fill: "ink", stroke: "ink" }, { fill: "ink2", stroke: "ink2" }, { fill: "panel", stroke: "ink", }, { fill: "paper", stroke: "ink3", dash: "4 3" },
        ];
        const head = g.text(L, 98, say({ zh: `${total} 个系统（Zhao 等人 2024）`, en: `${total} systems (Zhao et al. 2024)` }), { size: 16, weight: 600, tone: "ink2" });
        const COLS = 13, SZ = 26, GAP = 6;
        const kind = ZHAO.systems.flatMap((s, k) => Array<number>(s.n).fill(k));
        const cells = kind.map((k, i) => g.rect(L + (i % COLS) * (SZ + GAP), 122 + Math.floor(i / COLS) * (SZ + GAP), SZ, SZ, { fill: STYLE[k]!.fill, stroke: STYLE[k]!.stroke, sw: 1.6, dash: STYLE[k]!.dash, r: 3 }));
        const KX0 = L + COLS * (SZ + GAP) + 30;
        const key = ZHAO.systems.map((s, k) => {
          const kg = g.group(), y = 126 + 31 * k;
          kg.rect(KX0, y, 18, 18, { fill: STYLE[k]!.fill, stroke: STYLE[k]!.stroke, sw: 1.6, dash: STYLE[k]!.dash, r: 3 });
          kg.text(KX0 + 28, y + 15, `${s.n}  ${say(s.name)}`, { size: 16 });
          return kg;
        });
        // gpt-4 on MMLU, 10 instances voting.
        const sub = g.text(L, 320, say({ zh: "gpt-4 的 10 个实例投票，MMLU", en: "10 instances of gpt-4 voting, MMLU" }), { size: 16, weight: 600, tone: "ink2" });
        const BX = L + 190, BK = 4.6; // px per percentage point
        const bars = ZHAO.gpt4.map((b, i) => {
          const y = 364 + 56 * i;
          const lab = g.text(L, y + 16, say(b.name), { size: 16 });
          const bar = g.rect(BX, y, 0, 22, { fill: i === 0 ? "ink3" : "ink2", stroke: "none", sw: 0, r: 2 });
          const val = g.text(BX + b.v * BK + 10, y + 17, pct(b.v), { size: 17, weight: 700 });
          return { lab, bar, val, b };
        });
        const axis = g.group();
        axis.line(BX, 352, BX, 364 + 56 * 3 - 18, { stroke: "ink3", sw: 1.2 });
        axis.text(BX, 364 + 56 * 3 + 4, "0", { size: 15, tone: "ink3", anchor: "middle" });
        axis.text(BX + 100 * BK, 364 + 56 * 3 + 4, "100%", { size: 15, tone: "ink3", anchor: "middle" });
        axis.line(BX + 100 * BK, 352, BX + 100 * BK, 364 + 56 * 3 - 18, { stroke: "rule", sw: 1 });
        return (t) => {
          head.show(ramp(t, 0.2, 0.6));
          cells.forEach((c, i) => c.show(ramp(t, 0.8 + 0.05 * i, 1.1 + 0.05 * i)));
          key.forEach((k, i) => k.show(ramp(t, 1.6 + [0, 23, 36, 37][i]! * 0.05, 2 + [0, 23, 36, 37][i]! * 0.05)));
          sub.show(ramp(t, 5.6, 6)); axis.show(ramp(t, 5.8, 6.2));
          bars.forEach((b, i) => {
            const v = ramp(t, 6.4 + 0.9 * i, 7.2 + 0.9 * i);
            b.lab.show(ramp(t, 6.2 + 0.9 * i, 6.6 + 0.9 * i));
            b.bar.el.setAttribute("width", (b.b.v * BK * v).toFixed(2));
            b.bar.show(v > 0 ? 1 : 0);
            b.val.show(ramp(t, 7 + 0.9 * i, 7.3 + 0.9 * i));
          });
        };
      },
    },

    // ---- 8. The failure taxonomy -----------------------------------------------------
    {
      sec: "sec-pt-failures",
      head: { zh: "失败分三类、十四种", en: "3 categories, 14 failure modes" },
      text: {
        zh: "Cemri 等人（2025）从 7 个开源框架的 1,642 条运行记录归纳出多智能体系统的失败分类 MAST，这是一项定性研究。百分比是每种模式在全部失败中的比例。三类与本书的概念都只是相近（本书的解读）。",
        en: "Cemri et al. (2025) derived a taxonomy of multi-agent system failures, MAST, from 1,642 traces of 7 open-source frameworks; it is a qualitative study. Each percentage is a mode's share of all failures. Each of the three categories is only close to a concept of this book (the book's reading).",
      },
      seconds: 23,
      draw(g, say) {
        for (const c of MAST) {
          const sum = c.modes.reduce((a, m) => a + m.v, 0);
          if (Math.abs(sum - c.total) > 0.05) throw new Error(`ch29: the modes of "${c.name.zh}" do not add up to ${c.total}`);
        }
        const K = 15.5; // px per percentage point
        const rows = MAST.map((c, i) => {
          const y = 150 + 156 * i;
          const rg = g.group();
          rg.text(L, y - 16, `${say(c.name)}  ${pct(c.total)}`, { size: 18, weight: 700 });
          const near = g.text(R, y - 16, say(c.near), { size: 16, tone: "ink2", anchor: "end" });
          let x = L;
          const segs = c.modes.map((m) => {
            const w = m.v * K;
            const r = g.rect(x, y, Math.max(0, w - 2), 30, { fill: m.name ? "ink" : "ink3", stroke: "none", sw: 0, r: 2 });
            const lab = m.name ? g.text(x + w / 2, y + 56, `${say(m.name)} ${m.text ?? pct(m.v)}`, { size: 15, anchor: "middle" }) : undefined;
            const tick = m.name ? g.line(x + w / 2, y + 32, x + w / 2, y + 40, { stroke: "ink3", sw: 1.2 }) : undefined;
            x += w;
            return { r, lab, tick };
          });
          return { rg, near, segs };
        });
        return (t) => {
          rows.forEach((r, i) => {
            const a = 0.6 + 2.4 * i;
            r.rg.show(ramp(t, a, a + 0.4));
            r.segs.forEach((s, k) => { const v = stagger(t, a + 0.3, 0.15, k, 0.3); s.r.show(v); s.lab?.show(v); s.tick?.show(v); });
            r.near.show(ramp(t, 9 + 0.4 * i, 9.4 + 0.4 * i));
          });
        };
      },
    },

    // ---- 9. Krum against the mean ---------------------------------------------------
    {
      sec: "sec-pt-byzantine",
      head: { zh: "平均被拖走，Krum 选中正确的", en: "Krum picks a correct vector" },
      text: {
        zh: `Blanchard 等人（2017）：n 个工作者向参数服务器发梯度的估计，至多 f 个是拜占庭的，可以发任意向量。系数都不为零的线性聚合，一个拜占庭的工作者就能让它输出任意向量。Krum 给每个向量算到最近的 n − f − 2 个向量的距离平方和，输出最小的。`,
        en: `Blanchard et al. (2017): n workers send gradient estimates to a parameter server; at most f are Byzantine and may send arbitrary vectors. A single Byzantine worker can make any linear combination with all coefficients nonzero output any vector. Krum scores each vector by the sum of squared distances to its n − f − 2 closest others, and outputs the lowest-scoring one.`,
      },
      seconds: 27,
      draw(g, say) {
        const P = krumPlane(g, say);
        const s = K2, NC = KRUM.n - 2;
        const example = g.text(kx(KX[0]) + 14, ky(KY[1]) + 28, say({ zh: `构造的例子：n = ${KRUM.n}，f = 2`, en: `a constructed example: n = ${KRUM.n}, f = 2` }), { size: 16, weight: 600, tone: "ink2" });
        const meanOK = [0, 1].map((j) => s.vs.slice(0, NC).reduce((a, v) => a + v[j]!, 0) / NC);
        // Krum's look: the Byzantine vector's nearest (dashed, long) and the chosen one's (short).
        const byzLines = P.neighbourLines(s, 2, KRUM.n - 1, "ink3", "4 4");
        const chosenLines = P.neighbourLines(s, 2, s.chosen, "ink", undefined);
        const scoreByz = g.text(kx(KRUM.target[0]), ky(KRUM.target[1]) + 34, say({ zh: `得分 ${s.scores[KRUM.n - 1]!.toFixed(1)}`, en: `score ${s.scores[KRUM.n - 1]!.toFixed(1)}` }), { size: 16, weight: 600, anchor: "middle" });
        const cv = s.vs[s.chosen]!;
        const scoreOK = g.text(kx(cv[0]!) + 30, ky(cv[1]!) + 40, say({ zh: `得分 ${f3(s.scores[s.chosen]!)}`, en: `score ${f3(s.scores[s.chosen]!)}` }), { size: 16, weight: 600 });
        const meanRead = g.text(L, 540, say({ zh: `平均离 g：${f3(s.meanErr)}`, en: `the mean is ${f3(s.meanErr)} from g` }), { size: 18, weight: 700 });
        const krumRead = g.text(L + 300, 540, say({ zh: `Krum 选中的向量离 g：${f3(s.krumErr)}`, en: `Krum's choice is ${f3(s.krumErr)} from g` }), { size: 18, weight: 700 });
        return (t) => {
          P.plane.show(ramp(t, 0.2, 0.6)); P.key.show(ramp(t, 0.6, 1)); example.show(ramp(t, 0.6, 1));
          P.truth.show(ramp(t, 1, 1.4)); P.tline.draw(ramp(t, 1, 2));
          P.dots.forEach((d, i) => d.show(stagger(t, 2.4, 0.15, i, 0.3)));
          // The mean of the correct workers, then of all nine once the Byzantine pair arrives.
          const m = ramp(t, 6.4, 7.6);
          P.ring.shift(kx(lerp(meanOK[0]!, s.mean[0]!, m)), ky(lerp(meanOK[1]!, s.mean[1]!, m))).show(ramp(t, 3.8, 4.2));
          P.byz.show(ramp(t, 5.6, 6)); P.times.set("×2").show(ramp(t, 5.6, 6));
          meanRead.show(ramp(t, 7.8, 8.2));
          byzLines.forEach((l, i) => l.show(t >= 9.6 + 0.12 * i ? 1 : 0).draw(ramp(t, 9.6 + 0.12 * i, 10.4 + 0.12 * i)));
          scoreByz.show(ramp(t, 10.6, 11));
          chosenLines.forEach((l, i) => l.show(t >= 12 + 0.1 * i ? 1 : 0).draw(ramp(t, 12 + 0.1 * i, 12.6 + 0.1 * i)));
          scoreOK.show(ramp(t, 12.8, 13.2));
          P.frame.shift(kx(cv[0]!), ky(cv[1]!)).show(ramp(t, 14, 14.4));
          krumRead.show(ramp(t, 14.4, 14.8));
        };
      },
    },

    // ---- 10. The condition fails -----------------------------------------------------
    {
      sec: "sec-pt-byzantine",
      head: { zh: "条件不成立，命题就不适用", en: "When the condition fails" },
      text: {
        zh: `命题 1：2f + 2 < n 且正确估计的离散相对梯度足够小时，Krum 有 (θ, f)-拜占庭弹性；保证说的是期望。这里两条都成立。f 改为 4：2f + 2 = 10 不小于 ${KRUM.n}，命题不适用；四个相同的向量得分为 0，Krum 选中它们，离 g ${f3(K4.krumErr)}。`,
        en: `Proposition 1: if 2f + 2 < n and the correct estimates' spread is small enough relative to the gradient, Krum is (θ, f)-Byzantine resilient; the guarantee is about expectations. Both conditions hold here. With f = 4, 2f + 2 = 10 is not less than ${KRUM.n}, and the proposition does not apply: the four identical vectors score 0, and Krum chooses them, ${f3(K4.krumErr)} from g.`,
      },
      seconds: 24.2,
      draw(g, say) {
        if (!krumCondition(KRUM.n, 2) || krumCondition(KRUM.n, 4) || !(SPREAD < G_NORM)) throw new Error("ch29: the conditions are not as the column says");
        const P = krumPlane(g, say);
        const NC4 = KRUM.n - 4;
        const cond2 = g.group();
        cond2.text(L, 540, say({ zh: `f = 2：2f + 2 = 6 < ${KRUM.n}`, en: `f = 2: 2f + 2 = 6 < ${KRUM.n}` }), { size: 18, weight: 700 });
        cond2.text(L, 572, `η(${KRUM.n}, 2)·√2·σ = ${f3(SPREAD)} < ‖g‖ = ${f3(G_NORM)}`, { size: 18 });
        const cond4 = g.group();
        cond4.text(L, 540, say({ zh: `f = 4：2f + 2 = 10 ≥ ${KRUM.n}，命题 1 不适用`, en: `f = 4: 2f + 2 = 10 ≥ ${KRUM.n}, Proposition 1 does not apply` }), { size: 18, weight: 700 });
        cond4.text(L, 572, say({ zh: `平均离 g：${f3(K4.meanErr)}　Krum 选中的向量离 g：${f3(K4.krumErr)}`, en: `the mean is ${f3(K4.meanErr)} from g; Krum's choice is ${f3(K4.krumErr)}` }), { size: 18 });
        const zero = g.text(kx(KRUM.target[0]), ky(KRUM.target[1]) + 34, say({ zh: "得分 0", en: "score 0" }), { size: 16, weight: 600, anchor: "middle" });
        const c2 = K2.vs[K2.chosen]!;
        const S = 7.5; // the switch to f = 4
        return (t) => {
          P.plane.show(1); P.key.show(1); P.truth.show(1); P.tline.draw(1);
          const sw = ramp(t, S, S + 1.2);
          // Under f = 4 the last two correct workers of the example are counted among the Byzantine.
          P.dots.forEach((d, i) => d.show(i < NC4 ? 1 : 1 - sw));
          P.byz.show(1);
          P.times.set(t < S + 0.6 ? "×2" : "×4").show(1);
          P.ring.shift(kx(lerp(K2.mean[0]!, K4.mean[0]!, ramp(t, S + 1, S + 2.4))), ky(lerp(K2.mean[1]!, K4.mean[1]!, ramp(t, S + 1, S + 2.4)))).show(1);
          cond2.show(ramp(t, 0.6, 1) * (1 - ramp(t, S - 0.4, S)));
          cond4.show(ramp(t, S + 0.4, S + 0.8));
          // Krum's frame leaves the correct vector and lands on the cluster.
          const f = ramp(t, S + 3, S + 4.2);
          const to = K4.vs[K4.chosen]!;
          P.frame.shift(kx(lerp(c2[0]!, to[0]!, f)), ky(lerp(c2[1]!, to[1]!, f))).show(1);
          zero.show(ramp(t, S + 2.4, S + 2.8));
        };
      },
    },

    // ---- 11. Limits and comparison ----------------------------------------------------
    {
      sec: "sec-pt-limits",
      head: { zh: "测量会变，有条件的结论不变", en: "Measurements may change" },
      text: {
        zh: "本章的测量都针对具体的模型、数据集和年份，截至 2026 年 12 月，都可能随新的模型改变。另一些结论只依赖写明的条件。右边“严格”“相似”“没有”的分级是本书的解读。",
        en: "The chapter's measurements all concern specific models, datasets, and years, as of December 2026, and may change with new models. Other conclusions depend only on the conditions stated. The grades \"Exact\", \"Similar\", and \"None\" on the right are the book's reading.",
      },
      seconds: 23,
      draw(g, say) {
        const head = g.group();
        head.text(L, 110, say({ zh: "前面各部分的概念", en: "the earlier parts" }), { size: 16, weight: 600, tone: "ink2" });
        const GX = 900;
        head.text(GX, 110, say({ zh: "在模型的群体里", en: "populations of models" }), { size: 16, weight: 600, tone: "ink2" });
        head.line(L, 126, R, 126, { stroke: "rule", sw: 1.2 });
        const chipOf = (gr: Group, x: number, y: number, grade: "strict" | "similar" | "none") => {
          const s = say(GRADE[grade]), w = measure(s, 17) + 28;
          const st = grade === "strict" ? { fill: "ink" as Tone, stroke: "ink" as Tone, text: "paper" as Tone } : grade === "similar" ? { fill: "panel" as Tone, stroke: "ink2" as Tone, text: "ink" as Tone } : { fill: "paper" as Tone, stroke: "ink3" as Tone, text: "ink3" as Tone };
          gr.rect(x, y - 21, w, 30, { fill: st.fill, stroke: st.stroke, sw: 1.8, dash: grade === "none" ? "4 3" : undefined, r: 15 });
          gr.text(x + w / 2, y, s, { size: 17, weight: 700, tone: st.text, anchor: "middle" });
          return w;
        };
        const rows = COMPARE.map((c, i) => {
          const y = 176 + 70 * i;
          const rg = g.group();
          rg.text(L, y, say(c.what), { size: 18 });
          let x = GX;
          c.grades.forEach((gd) => {
            const w = chipOf(rg, x, y, gd.g);
            if (gd.who) rg.text(x + w / 2, y + 28, say(gd.who), { size: 15, tone: "ink2", anchor: "middle" });
            x += w + 20 + (gd.who ? 40 : 0);
          });
          rg.line(L, y + 40, R, y + 40, { stroke: "rule", sw: 0.8 });
          return rg;
        });
        return (t) => {
          head.show(ramp(t, 0.3, 0.7));
          rows.forEach((r, i) => r.show(stagger(t, 1.2, 1.1, i, 0.4)));
        };
      },
    },
  ],
  takeaways: [
    { zh: "易题和难题混合时，同一个模型调用越多，多数的正确率可能越低。", en: "On a mix of easy and hard questions, more calls to one model can make the majority less accurate." },
    { zh: "按 Kim 等人的测量，模型的错误远比随机更常相同；这个统计定不下多数的上限。", en: "By Kim et al.'s measurement, models err alike far more than by chance; that does not settle the majority's ceiling." },
    { zh: "一个拜占庭工作者就能让平均落在任意处；Krum 只在 2f + 2 < n 且离散足够小时有保证。", en: "One Byzantine worker can put the mean anywhere; Krum's guarantee holds only when 2f + 2 < n and the spread is small." },
  ],
});
