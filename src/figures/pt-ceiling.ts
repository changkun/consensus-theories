// One measured statistic, four ceilings (chapter 29, @fig-pt-ceiling). Kim et
// al. measured, on the Helm leaderboard's four-option questions, how often two
// models give the same answer when both are wrong (s, about 0.6 against 1/3 by
// chance); the average accuracy of their 71 models is 0.721 (the book's average
// of their Table 11). Four homogeneous models are fitted to the same mean
// accuracy and the same s (src/sim/jury.ts): the lure model (chapter 14's
// common-cause model with four options), the Dirichlet model (chapter 14's
// Beta model with four options), independent correctness (the wrong answers
// cluster, the right ones do not), and know or guess (some questions every
// model knows, on the rest each guesses with p2). The plot shows how often
// the plurality of n models is right, n on a log scale, and on the right each
// model's limit; the table lists what else each model implies.
//
// Nothing here is an option: the four models are told apart by ink tone,
// line pattern and marker shape (circle, square, triangle, diamond).

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { frameAxes, curve, type Frame } from "bookkit/figures/lib/plot.ts";
import { linear, log } from "bookkit/figures/lib/scale.ts";
import { memo } from "bookkit/figures/lib/random.ts";
import { DOT_DASH, keyRow, MARK_DASH } from "./lib/marks.ts";
import {
  answerMoments, dirichletCeiling, dirichletFit, dirichletMoments, knowOrGuessTypes, lureFit, lureShare,
  pluralityDirichlet, pluralityLimit, pluralityMixture, unrelatedTypes,
} from "../sim/jury.ts";

type Lang = "en" | "zh";
const M = 4;
const NS = [1, 3, 5, 7, 9, 11, 15, 21, 31, 41, 51, 71, 101];
const MARK_AT = [5, 21, 101];

const labels = {
  zh: {
    head: "四个模型的平均正确率都是 {p}，两个模型都错时答案相同的比例都是 s = {s}（四个选项，随机时是 1/3）。它们的上限从 {lo} 到 {hi}。",
    models: "模型数 n（对数刻度）", acc: "相对多数正确的概率", limit: "∞",
    lure: "诱饵", dir: "Dirichlet", ind: "对错独立", kg: "知道或猜测",
    col11: "11 个", colLim: "上限", colRho: "ρ", colAgree: "答案相同",
    kgNote: "知道或猜测：不知道的题上正确的概率 {p2}，{side}诱饵的 {lure}。",
    below: "低于", above: "高于", equal: "等于",
    ref: "参照：Kim 等人附录表 7 把两个模型答案相同的比例对模型特征回归，截距 0.6895 是不同公司、平均正确率的一对的预测值，不是各对的平均。ρ 是两个模型对错的相关系数；“答案相同”是两个模型给出同一答案的比例。",
    describe: "平均正确率 {p}，s = {s}。上限：诱饵模型 {l1}，Dirichlet 模型 {l2}，对错独立 {l3}，知道或猜测 {l4}。11 个模型的相对多数正确的概率：{a1}、{a2}、{a3}、{a4}。两个模型答案相同的比例：{g1}、{g2}、{g3}、{g4}。",
  },
  en: {
    head: "All four models have average accuracy {p}, and two models that are both wrong give the same answer with probability s = {s} (four options; 1/3 by chance). Their ceilings run from {lo} to {hi}.",
    models: "language models n (log scale)", acc: "P(plurality right)", limit: "∞",
    lure: "lure", dir: "Dirichlet", ind: "independent correctness", kg: "know or guess",
    col11: "n = 11", colLim: "ceiling", colRho: "ρ", colAgree: "same",
    kgNote: "Know or guess: right on an unknown question with probability {p2}, {side} the lure's {lure}.",
    below: "below", above: "above", equal: "equal to",
    ref: "For reference: Kim et al. regress how often two models give the same answer on the models' features (Appendix Table 7); the intercept 0.6895 is the prediction for a pair from different companies at average accuracy, not a mean over pairs. ρ is the correlation of two models' correctness; \"same\" is how often two models give the same answer.",
    describe: "Average accuracy {p}, s = {s}. Ceilings: lure {l1}, Dirichlet {l2}, independent correctness {l3}, know or guess {l4}. Plurality of 11 models right: {a1}, {a2}, {a3}, {a4}. Overall pairwise agreement: {g1}, {g2}, {g3}, {g4}.",
  },
};

const params = {
  pbar: { kind: "range", label: { en: "Average accuracy p̄", zh: "平均正确率 p̄" }, min: 0.55, max: 0.9, step: 0.001, default: 0.721 },
  s: { kind: "range", label: { en: "Same answer when both wrong s", zh: "都错时答案相同的比例 s" }, min: 0.34, max: 0.95, step: 0.01, default: 0.6 },
  p2: { kind: "range", label: { en: "Know or guess: right on an unknown question p₂", zh: "知道或猜测：不知道的题上正确的概率 p₂" }, min: 0, max: 0.54, step: 0.01, default: 0.4 },
} as const;
type P = { pbar: number; s: number; p2: number };

interface ModelView { key: "lure" | "dir" | "ind" | "kg"; acc: number[]; limit: number; rho: number; agree: number }

// The four models at (pbar, s, p2): accuracy at each n of NS, the limit, rho
// and the overall agreement of two models.
const models = memo((pbar: number, s: number, p2: number): ModelView[] => {
  const lure = lureFit(pbar, s, M), lm = answerMoments(lure.types);
  const { k0, k1 } = dirichletFit(pbar, s, M), dm = dirichletMoments(k0, k1, M);
  const ind = unrelatedTypes(pbar, s, M), im = answerMoments(ind);
  const kg = knowOrGuessTypes(pbar, s, Math.min(p2, pbar - 0.005), M), km = answerMoments(kg);
  return [
    { key: "lure", acc: NS.map((n) => pluralityMixture(n, lure.types)), limit: pluralityLimit(lure.types), rho: lm.rho, agree: lm.agree },
    { key: "dir", acc: NS.map((n) => pluralityDirichlet(n, k0, k1, M)), limit: dirichletCeiling(k0, k1, M), rho: dm.rho, agree: dm.agree },
    { key: "ind", acc: NS.map((n) => pluralityMixture(n, ind)), limit: pluralityLimit(ind), rho: im.rho, agree: im.agree },
    { key: "kg", acc: NS.map((n) => pluralityMixture(n, kg)), limit: pluralityLimit(kg), rho: km.rho, agree: km.agree },
  ];
});
const viewOf = (p: P) => models(p.pbar, p.s, p.p2);

const STYLE: Record<ModelView["key"], { color: string; dash?: string; width: number; shape: "circle" | "square" | "triangle" | "diamond" }> = {
  lure: { color: C.ink, width: 2.2, shape: "circle" },
  dir: { color: C.ink, dash: MARK_DASH, width: 2, shape: "square" },
  ind: { color: C.ink2, dash: DOT_DASH, width: 2.2, shape: "triangle" },
  kg: { color: C.ink3, width: 2.2, shape: "diamond" },
};
function marker(shape: string, x: number, y: number, color: string, r = 4.2): string {
  const a = { fill: C.paper, stroke: color, "stroke-width": 1.8 };
  if (shape === "circle") return el("circle", { cx: x, cy: y, r, ...a });
  if (shape === "square") return el("rect", { x: x - r * 0.85, y: y - r * 0.85, width: r * 1.7, height: r * 1.7, ...a });
  if (shape === "triangle") return el("path", { d: `M${x},${y - r * 1.05}L${x + r},${y + r * 0.75}L${x - r},${y + r * 0.75}Z`, ...a });
  return el("path", { d: `M${x},${y - r * 1.1}L${x + r * 1.05},${y}L${x},${y + r * 1.1}L${x - r * 1.05},${y}Z`, ...a });
}

const f3 = (v: number) => v.toFixed(3);
const f2 = (v: number) => v.toFixed(2);

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en, p = st.p, v = viewOf(p), i11 = NS.indexOf(11);
  return tpl(L.describe, {
    p: f3(p.pbar), s: f2(p.s),
    l1: f3(v[0].limit), l2: f3(v[1].limit), l3: f3(v[2].limit), l4: f3(v[3].limit),
    a1: f3(v[0].acc[i11]), a2: f3(v[1].acc[i11]), a3: f3(v[2].acc[i11]), a4: f3(v[3].acc[i11]),
    g1: f3(v[0].agree), g2: f3(v[1].agree), g3: f3(v[2].agree), g4: f3(v[3].agree),
  });
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, W = st.w, narrow = W < 480, pad = narrow ? 8 : 12, out: string[] = [];
  const v = viewOf(p);
  const lims = v.map((m) => m.limit), lo = Math.min(...lims), hi = Math.max(...lims);
  let y = 16;
  for (const ln of wrapText(tpl(L.head, { p: f3(p.pbar), s: f2(p.s), lo: f3(lo), hi: f3(hi) }), W - 2 * pad, TYPE.body)) {
    out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" }));
    y += 17;
  }

  // The plot, with a narrow column on the right for the limits.
  const all = [...v.flatMap((m) => m.acc), ...lims];
  const yMin = Math.max(0, Math.floor((Math.min(...all) - 0.03) * 10) / 10);
  const top = y + 12, height = narrow ? 190 : 230, colW = narrow ? 56 : 64;
  const left = narrow ? 44 : 56, right = W - pad - colW;
  const f: Frame = { x: log([1, 101], [left, right]), y: linear([yMin, 1], [top + height, top]), left, right, top, bottom: top + height, w: W };
  // Below a span of 0.35 the ticks step by 0.05 or less and need two decimals.
  const yDigits = 1 - yMin < 0.35 ? 2 : 1;
  out.push(frameAxes(f, { xTitle: L.models, yTitle: L.acc, yCount: 5, xFormat: (n) => String(n), yFormat: (x) => x.toFixed(yDigits) }));
  for (const m of v) {
    const s = STYLE[m.key];
    out.push(curve(f, NS, m.acc, { stroke: s.color, "stroke-width": s.width, ...(s.dash ? { "stroke-dasharray": s.dash } : {}) }));
  }
  for (const m of v) for (const n of MARK_AT) out.push(marker(STYLE[m.key].shape, f.x(n), f.y(m.acc[NS.indexOf(n)]), STYLE[m.key].color));
  // The limits: each model's marker at its ceiling, and the range between
  // them, in a column labelled as the x axis's last position, n → ∞.
  const cx = right + colW / 2;
  out.push(text(cx, f.bottom + 16, L.limit, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-num fig-t-muted" }));
  out.push(el("line", { x1: cx, x2: cx, y1: f.y(hi), y2: f.y(lo), stroke: C.ink3, "stroke-width": 3, "stroke-linecap": "round", opacity: 0.45 }));
  // Markers less than 10 px apart (in a chain; a marker is at most 9.3 px
  // tall) form a cluster, spread sideways by rank about the column's centre
  // so every one of them stays visible.
  const order = v.map((m, i) => ({ i, y: f.y(m.limit) })).sort((a, b) => a.y - b.y);
  const clusters: (typeof order)[] = [];
  for (const o of order) {
    const last = clusters[clusters.length - 1];
    if (last && o.y - last[last.length - 1].y < 10) last.push(o); else clusters.push([o]);
  }
  const step = narrow ? 10 : 11;
  for (const cl of clusters) cl.forEach((o, k) => {
    out.push(marker(STYLE[v[o.i].key].shape, cx + (k - (cl.length - 1) / 2) * step, o.y, STYLE[v[o.i].key].color));
  });
  y = f.bottom + 44;

  const key = keyRow(pad, y, W - 2 * pad, v.map((m) => ({
    label: L[m.key],
    swatch: (x: number, yy: number) => el("line", { x1: x, x2: x + 18, y1: yy - 1, y2: yy - 1, stroke: STYLE[m.key].color, "stroke-width": STYLE[m.key].width, ...(STYLE[m.key].dash ? { "stroke-dasharray": STYLE[m.key].dash } : {}) }) + marker(STYLE[m.key].shape, x + 9, yy - 1, STYLE[m.key].color, 3.6),
  })));
  out.push(key.svg);
  y += key.height + 8;

  // The table: what each model implies besides the ceiling.
  const cols = narrow ? [L.colLim, L.colRho, L.colAgree] : [L.col11, L.colLim, L.colRho, L.colAgree];
  // On a phone the name column takes the longest name's width (an estimate
  // per character for Latin text), so a long English name stays clear of the
  // first column of numbers.
  const longest = Math.max(...v.map((m) => L[m.key].length));
  const nameW = narrow ? (lang === "zh" ? 92 : Math.max(92, Math.ceil(longest * TYPE.body * 0.55) + 24)) : 150;
  const cw = (W - 2 * pad - nameW) / cols.length;
  cols.forEach((c, j) => out.push(text(pad + nameW + cw * (j + 0.5), y, c, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" })));
  out.push(el("line", { x1: pad, x2: W - pad, y1: y + 6, y2: y + 6, stroke: C.rule }));
  y += 22;
  const i11 = NS.indexOf(11);
  for (const m of v) {
    out.push(marker(STYLE[m.key].shape, pad + 7, y - 4, STYLE[m.key].color, 3.8));
    out.push(text(pad + 18, y, L[m.key], { "font-size": TYPE.body, fill: C.ink }));
    const vals = narrow ? [m.limit, m.rho, m.agree] : [m.acc[i11], m.limit, m.rho, m.agree];
    vals.forEach((x, j) => out.push(text(pad + nameW + cw * (j + 0.5), y, f3(x), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-num" })));
    y += 19;
  }
  y += 6;
  // On the guessed questions the lure gets l (1 - p2) of the votes.
  const p2 = Math.min(p.p2, p.pbar - 0.005), lureHard = lureShare(p.s, M) * (1 - p2);
  const side = Math.abs(p2 - lureHard) < 5e-4 ? L.equal : p2 < lureHard ? L.below : L.above;
  for (const s of [tpl(L.kgNote, { p2: f2(p2), side, lure: f3(lureHard) }), L.ref]) for (const ln of wrapText(s, W - 2 * pad, TYPE.small)) {
    out.push(text(pad, y, ln, { "font-size": TYPE.small, class: "fig-t-muted" }));
    y += 15;
  }
  return svg(W, y + 2, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "pt-ceiling",
  title: { en: "Four models with the same measured statistic", zh: "同一个测量值下的四个模型" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    chance: (p) => ({ ...p, s: 0.34 }),
    "know-nothing": (p) => ({ ...p, p2: 0 }),
    "third-number": (p) => ({ ...p, p2: 0.45 }),
    accurate: (p) => ({ ...p, pbar: 0.85 }),
  },
});
