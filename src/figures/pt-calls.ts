// Calling a model n times and taking the majority, on a mix of easy and hard
// questions (chapter 29, @fig-pt-calls). The setting is Chen et al.'s: two
// answers; a share e of the questions are easy, where one call is right with
// probability p1 > 1/2, and the rest are hard, where it is right with
// probability p2 < 1/2; given the question the calls are independent. Top:
// the accuracy of the majority of n calls (odd n), with one call and the
// limit e for reference. Bottom: the same on easy and on hard questions
// alone. The readout says whether the first step is up, down or level, which shape the
// curve has and where it peaks (easyHardShape in src/sim/jury.ts, the book's
// derivation from chapter 14's step formula).
//
// Nothing here is an option: the curves are drawn in the ink tones; the best
// n is ringed in magenta, and the n the reader picks is a larger ink dot.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { frame, frameAxes, curve } from "bookkit/figures/lib/plot.ts";
import { R } from "./lib/roles.ts";
import { DOT_DASH, MARK_DASH } from "./lib/marks.ts";
import { easyHardShape, easyHardTypes, majority, majorityMixture, type EasyHardShape } from "../sim/jury.ts";

type Lang = "en" | "zh";
const N_MAX = 61;
const NS = Array.from({ length: (N_MAX + 1) / 2 }, (_, i) => 2 * i + 1);

const labels = {
  zh: {
    calls: "调用次数 n（奇数）", acc: "多数正确的概率", byType: "只看一类问题",
    limit: "极限 e = {e}", one: "一次调用 {v}", limitShort: "极限 {e}", oneShort: "一次 {v}", easy: "容易的问题", hard: "困难的问题", easyShort: "容易的问题", hardShort: "困难的问题", best: "最好 n = {n}",
    firstUp: "从 1 次到 3 次上升：容易问题的比例 e = {e} 高于门槛 {t}。",
    firstDown: "从 1 次到 3 次下降：容易问题的比例 e = {e} 低于门槛 {t}。",
    firstFlat: "从 1 次到 3 次不变：容易问题的比例 e = {e} 等于门槛 {t}。",
    riseFall: "p₁ + p₂ = {s} > 1：先升后降，n = {n} 时最好（{v}），此后降向极限 e。",
    fall: "{cond}：从一次调用起一路下降，降向极限 e。",
    condMore: "p₁ + p₂ = {s} > 1", condEqLow: "p₁ + p₂ = 1 且 e < 1/2",
    rise: "{cond}：一路上升，升向极限 e。",
    fallRise: "p₁ + p₂ = {s} < 1：先降后升，回升向极限 e。",
    flat: "p₁ + p₂ = 1 且 e = 1/2：每一步都不变。",
    condLess: "p₁ + p₂ = {s} < 1", condEq: "p₁ + p₂ = 1（Dietrich 与 Spiekermann 的情形）且 e > 1/2", condZero: "p₂ = 0",
    picked: "n = {n} 次调用的多数正确的概率是 {v}（一次调用 {one}）。",
    describe: "容易问题占 {e}，一次调用在容易问题上正确的概率 {p1}，在困难问题上 {p2}。{first}{shape}{picked}",
  },
  en: {
    calls: "calls n (odd)", acc: "P(majority correct)", byType: "one kind of question only",
    limit: "limit e = {e}", one: "one call {v}", limitShort: "limit {e}", oneShort: "one {v}", easy: "easy questions", hard: "hard questions", easyShort: "easy", hardShort: "hard", best: "best n = {n}",
    firstUp: "Up from 1 call to 3: the share of easy questions e = {e} is above the threshold {t}. ",
    firstDown: "Down from 1 call to 3: the share of easy questions e = {e} is below the threshold {t}. ",
    firstFlat: "Unchanged from 1 call to 3: the share of easy questions e = {e} equals the threshold {t}. ",
    riseFall: "p₁ + p₂ = {s} > 1: up, then down; best at n = {n} ({v}), then down toward the limit e. ",
    fall: "{cond}: down from one call on, toward the limit e. ",
    condMore: "p₁ + p₂ = {s} > 1", condEqLow: "p₁ + p₂ = 1 and e < 1/2",
    rise: "{cond}: up all the way, toward the limit e. ",
    fallRise: "p₁ + p₂ = {s} < 1: down, then up again toward the limit e. ",
    flat: "p₁ + p₂ = 1 and e = 1/2: no step changes anything. ",
    condLess: "p₁ + p₂ = {s} < 1", condEq: "p₁ + p₂ = 1 (Dietrich and Spiekermann's case) and e > 1/2", condZero: "p₂ = 0",
    picked: "The majority of n = {n} calls is right with probability {v} (one call: {one}).",
    describe: "Easy questions make up {e}; one call is right on an easy question with probability {p1}, on a hard one with {p2}. {first}{shape}{picked}",
  },
};

const params = {
  e: { kind: "range", label: { en: "Share of easy questions e", zh: "容易问题的比例 e" }, min: 0.05, max: 0.95, step: 0.05, default: 0.5 },
  p1: { kind: "range", label: { en: "One call right on easy questions p₁", zh: "容易问题上一次调用正确的概率 p₁" }, min: 0.55, max: 0.99, step: 0.01, default: 0.75 },
  p2: { kind: "range", label: { en: "One call right on hard questions p₂", zh: "困难问题上一次调用正确的概率 p₂" }, min: 0, max: 0.49, step: 0.01, default: 0.4 },
  n: { kind: "range", label: { en: "Calls n", zh: "调用次数 n" }, min: 1, max: N_MAX, step: 2, default: 7 },
} as const;
type P = { e: number; p1: number; p2: number; n: number };

const f3 = (v: number) => v.toFixed(3);
const f2 = (v: number) => (Math.round(v * 100) / 100).toFixed(2);
const acc = (p: P, n: number) => majorityMixture(n, easyHardTypes(p.e, p.p1, p.p2));

function shapeText(p: P, sh: EasyHardShape, L: (typeof labels)[Lang]): string {
  const s = f2(p.p1 + p.p2);
  switch (sh.shape) {
    case "rise-fall": return tpl(L.riseFall, { s, n: sh.best, v: f3(acc(p, sh.best)) });
    case "fall": return tpl(L.fall, { cond: Math.abs(p.p1 + p.p2 - 1) < 1e-9 ? L.condEqLow : tpl(L.condMore, { s }) });
    case "fall-rise": return tpl(L.fallRise, { s });
    case "flat": return L.flat;
    default: return tpl(L.rise, { cond: p.p2 === 0 ? L.condZero : Math.abs(p.p1 + p.p2 - 1) < 1e-9 ? L.condEq : tpl(L.condLess, { s }) });
  }
}
// At the threshold the step from 1 call to 3 is zero (e = 1/2 with p1 + p2 = 1
// is one such point); floating point puts the threshold a hair to either side.
export const firstStep = (sh: EasyHardShape, e: number): "up" | "down" | "flat" =>
  Math.abs(e - sh.threshold) < 1e-9 ? "flat" : sh.firstUp ? "up" : "down";
const firstText = (p: P, sh: EasyHardShape, L: (typeof labels)[Lang]) => {
  const k = firstStep(sh, p.e);
  return tpl(k === "flat" ? L.firstFlat : k === "up" ? L.firstUp : L.firstDown, { e: f2(p.e), t: f3(sh.threshold) });
};

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en, p = st.p, sh = easyHardShape(p.e, p.p1, p.p2);
  return tpl(L.describe, {
    e: f2(p.e), p1: f2(p.p1), p2: f2(p.p2), first: firstText(p, sh, L), shape: shapeText(p, sh, L),
    picked: tpl(L.picked, { n: p.n, v: f3(acc(p, p.n)), one: f3(acc(p, 1)) }),
  });
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, W = st.w, narrow = W < 480, pad = narrow ? 8 : 12, out: string[] = [];
  const sh = easyHardShape(p.e, p.p1, p.p2);
  const ys = NS.map((n) => acc(p, n));
  let y = 16;
  for (const s of [firstText(p, sh, L), shapeText(p, sh, L)]) for (const ln of wrapText(s, W - 2 * pad, TYPE.body)) {
    out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" }));
    y += 17;
  }

  // Panel 1: the majority of n calls, on a y axis fitted to the curve, the limit and one call.
  const lo = Math.min(...ys, p.e), hi = Math.max(...ys, p.e);
  const span = Math.max(0.08, hi - lo), y0 = Math.max(0, Math.floor((lo - 0.12 * span) * 20) / 20), y1 = Math.min(1, Math.ceil((hi + 0.12 * span) * 20) / 20);
  const labelRoom = narrow ? 66 : 96;
  const f1 = frame({ w: W, top: y + 10, height: narrow ? 170 : 200, yDomain: [y0, y1], xDomain: [1, N_MAX], yTitle: L.acc, right: W - pad - labelRoom, yFormat: (v) => v.toFixed(2) });
  out.push(frameAxes(f1, { xTitle: L.calls, yTitle: L.acc, yFormat: (v) => v.toFixed(2), xFormat: (v) => String(v) }));
  const hline = (v: number, dash: string, label: string) => {
    out.push(el("line", { x1: f1.left, x2: f1.right, y1: f1.y(v), y2: f1.y(v), stroke: C.ink3, "stroke-width": 1.4, "stroke-dasharray": dash }));
    return label;
  };
  const refLabels: Array<[number, string]> = [
    // On a phone the short forms keep the labels clear of the right edge.
    [p.e, hline(p.e, MARK_DASH, tpl(narrow ? L.limitShort : L.limit, { e: f2(p.e) }))],
    [ys[0], hline(ys[0], DOT_DASH, tpl(narrow ? L.oneShort : L.one, { v: f3(ys[0]) }))],
  ];
  // Keep the two labels apart when the lines are close.
  const ly = refLabels.map(([v]) => f1.y(v) + 4);
  if (Math.abs(ly[0] - ly[1]) < 13) { const mid = (ly[0] + ly[1]) / 2, up = ly[0] < ly[1] ? -1 : 1; ly[0] = mid + up * 7; ly[1] = mid - up * 7; }
  refLabels.forEach(([, s], i) => out.push(text(f1.right + 6, ly[i], s, { "font-size": TYPE.small, class: "fig-t-muted" })));
  out.push(curve(f1, NS, ys, { stroke: C.ink, "stroke-width": 2.2 }));
  NS.forEach((n, i) => out.push(el("circle", { cx: f1.x(n), cy: f1.y(ys[i]), r: narrow ? 2.4 : 2.8, fill: C.ink, "data-fig-hit": `n:${n}` })));
  // The best n, where the curve turns down (or n = 1 when it only falls).
  const best = sh.shape === "rise-fall" || sh.shape === "fall" ? sh.best : undefined;
  if (best !== undefined && best <= N_MAX) {
    const by = f1.y(acc(p, best));
    out.push(el("circle", { cx: f1.x(best), cy: by, r: 7, fill: "none", stroke: R.mark, "stroke-width": 2 }));
    out.push(text(f1.x(best) + 10, by - 9, tpl(L.best, { n: best }), { "font-size": TYPE.small, fill: R.mark, class: "fig-t-halo" }));
  }
  // The n the reader picked.
  out.push(el("circle", { cx: f1.x(p.n), cy: f1.y(acc(p, p.n)), r: 5, fill: C.ink, stroke: C.paper, "stroke-width": 1.5 }));
  y = f1.bottom + 46;

  // Panel 2: easy and hard questions alone.
  out.push(text(pad, y, L.byType, { "font-size": TYPE.body, fill: C.ink }));
  const f2_ = frame({ w: W, top: y + 10, height: narrow ? 90 : 100, yDomain: [0, 1], xDomain: [1, N_MAX], right: W - pad - labelRoom });
  out.push(frameAxes(f2_, { yCount: 2, xFormat: (v) => String(v), yFormat: (v) => v.toFixed(1) }));
  const easy = NS.map((n) => majority(n, p.p1)), hard = NS.map((n) => majority(n, p.p2));
  out.push(curve(f2_, NS, easy, { stroke: C.ink2, "stroke-width": 1.8 }));
  out.push(curve(f2_, NS, hard, { stroke: C.ink3, "stroke-width": 1.8 }));
  out.push(text(f2_.right + 6, f2_.y(easy[easy.length - 1]) + 4, narrow ? L.easyShort : L.easy, { "font-size": TYPE.small, class: "fig-t-muted" }));
  out.push(text(f2_.right + 6, f2_.y(hard[hard.length - 1]) + 4, narrow ? L.hardShort : L.hard, { "font-size": TYPE.small, class: "fig-t-muted" }));
  y = f2_.bottom + 34;

  for (const ln of wrapText(tpl(L.picked, { n: p.n, v: f3(acc(p, p.n)), one: f3(ys[0]) }), W - 2 * pad, TYPE.body)) {
    out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: C.ink }));
    y += 17;
  }
  return svg(W, y, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "pt-calls",
  title: { en: "Majority of n calls on easy and hard questions", zh: "容易与困难的问题上 n 次调用的多数" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("n:")) return null;
    return { ...(p as P), n: Number(e.target.slice(2)) };
  },
  hint: {
    en: "Click a point of the upper curve to read its n; the slider for n does the same from the keyboard.",
    zh: "点击上方曲线上的点，读出这个 n 的正确率；用键盘时用“调用次数 n”滑块。",
  },
  snapshots: {
    fragile: (p) => ({ ...p, e: 0.6, p1: 0.95, p2: 0.45, n: 3 }),
    symmetric: (p) => ({ ...p, e: 0.6, p1: 0.75, p2: 0.25 }),
    rising: (p) => ({ ...p, e: 0.6, p1: 0.85, p2: 0.1 }),
    "u-shape": (p) => ({ ...p, e: 0.4, p1: 0.85, p2: 0.1 }),
  },
});
