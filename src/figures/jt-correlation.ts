// Correlated voters under the book's common-cause model: with probability e
// the evidence everyone shares points to the truth and each voter is right
// with probability c; otherwise it misleads and each is right with 1 - c.
// The reader sets the average competence and the correlation between any two
// voters' correctness; the figure solves for e and c and plots the majority's
// accuracy against group size, which levels off at e instead of rising to 1.
// A toggle adds a second family (a Beta distribution of competence) with the
// same mean and correlation and a different ceiling.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { frameAxes, curve, dots, type Frame } from "bookkit/figures/lib/plot.ts";
import { linear, log } from "bookkit/figures/lib/scale.ts";
import { fixed, tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { betaCeiling, commonCause, majority, majorityBeta, majorityCommonCause } from "../sim/jury.ts";

const N_MAX = 1001;

// The curves differ in line pattern as well as colour: the common-cause model
// solid and thick, independent voters dotted, the Beta model dashed. The
// library legend draws only solid and one dash pattern, so this one takes the
// pattern of each curve.
type Line = { label: string; color: string; width: number; dash?: string };
function lineLegend(x: number, y: number, w: number, items: Line[]): { svg: string; height: number } {
  const parts: string[] = [];
  let cx = x, cy = y;
  const rowH = 18;
  for (const it of items) {
    const tw = labelWidth(it.label) + 36;
    if (cx + tw > x + w && cx > x) { cx = x; cy += rowH; }
    parts.push(el("line", { x1: cx, x2: cx + 24, y1: cy - 1, y2: cy - 1, stroke: it.color, "stroke-width": it.width, "stroke-dasharray": it.dash }));
    parts.push(text(cx + 30, cy + 3, it.label, { "font-size": TYPE.small, class: "fig-t-muted" }));
    cx += tw;
  }
  return { svg: g({}, ...parts), height: cy - y + rowH };
}

const labels = {
  zh: {
    groupSize: "人数 n（对数刻度）", acc: "多数正确的概率",
    indep: "独立", model: "共同原因模型", beta: "Beta 模型", ceiling: "上限 e = {e}", betaCeil: "Beta 上限 {b}", oneAt: "一个人：{m}",
    readout: "平均正确率 p̄ = {m}，任意两人对错的相关系数 ρ = {rho}。",
    solved: "证据指向真相的概率 e = {e}，这时每人正确的概率 a = {c}；证据误导时每人正确的概率是 {cc}。",
    at11: "n = 11：{a}（独立时 {i}）。n = 1001：{big}。",
    describe: "平均正确率 p̄ = {m}，相关系数 ρ = {rho}。共同原因模型中 e = {e}，a = {c}。11 人的多数正确的概率是 {a}，独立时是 {i}；人数无限增加时趋近 {e}。{betaNote}",
    betaNote: "均值和相关系数相同的 Beta 模型趋近 {b}。",
  },
  en: {
    groupSize: "voters n (log scale)", acc: "P(majority correct)",
    indep: "independent", model: "common-cause model", beta: "Beta model", ceiling: "ceiling e = {e}", betaCeil: "Beta ceiling {b}", oneAt: "one voter: {m}",
    readout: "Average accuracy p̄ = {m}; correlation ρ = {rho} between any two voters' correctness.",
    solved: "The evidence points to the truth with probability e = {e}, and each voter is then right with probability a = {c}; when it misleads, with probability {cc}.",
    at11: "n = 11: {a} (independent: {i}). n = 1001: {big}.",
    describe: "Average accuracy p̄ = {m}, correlation ρ = {rho}. In the common-cause model e = {e} and a = {c}. The majority of 11 voters is right with probability {a}, against {i} if they are independent; as the group grows, this probability tends to {e}. {betaNote}",
    betaNote: "A Beta model with the same mean and correlation tends to {b}.",
  },
};

const params = {
  m: { kind: "range", label: { en: "Average accuracy p̄", zh: "平均正确率 p̄" }, min: 0.55, max: 0.9, default: 0.7, step: 0.01 },
  rho: { kind: "range", label: { en: "Correlation ρ", zh: "相关系数 ρ" }, min: 0, max: 0.5, default: 0.1, step: 0.01 },
  beta: { kind: "toggle", label: { en: "Also a Beta model", zh: "同时画 Beta 模型" }, default: false },
} as const;

type P = { m: number; rho: number; beta: boolean };
type L = typeof labels.zh;
const lab = (lang: "en" | "zh"): L => labels[lang] ?? labels.en;

// Odd group sizes spread evenly on a log scale.
const SIZES = (() => {
  const s = new Set<number>();
  for (let i = 0; i <= 90; i++) {
    let v = Math.round(10 ** ((i / 90) * Math.log10(N_MAX)));
    if (v % 2 === 0) v += 1;
    s.add(Math.min(v, N_MAX));
  }
  return [...s].sort((a, b) => a - b);
})();

function numbers(p: P) {
  const cc = commonCause(p.m, p.rho);
  return {
    e: cc.e, a: cc.a,
    a11: majorityCommonCause(11, p.m, p.rho), i11: majority(11, p.m), big: majorityCommonCause(N_MAX, p.m, p.rho),
    b: p.rho > 0 ? betaCeiling(p.m, p.rho) : 1,
  };
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const p = st.p, L = lab(lang), x = numbers(p);
  return tpl(L.describe, {
    m: fixed(p.m, 2), rho: fixed(p.rho, 2), e: fixed(x.e, 3), c: fixed(x.a, 3), a: fixed(x.a11, 3), i: fixed(x.i11, 3),
    betaNote: p.beta && p.rho > 0 ? tpl(L.betaNote, { b: fixed(x.b, 3) }) : "",
  });
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const p = st.p, L = lab(lang), x = numbers(p);
  const W = st.w, narrow = W < 480;
  const out: string[] = [];
  let y = 18;
  const lines = [
    tpl(L.readout, { m: fixed(p.m, 2), rho: fixed(p.rho, 2) }),
    tpl(L.solved, { e: fixed(x.e, 3), c: fixed(x.a, 3), cc: fixed(1 - x.a, 3) }),
    tpl(L.at11, { a: fixed(x.a11, 3), i: fixed(x.i11, 3), big: fixed(x.big, 3) }),
  ];
  lines.forEach((s, j) => wrapText(s, W - 24, TYPE.body).forEach((ln) => {
    out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink, class: j === 1 ? "fig-t-strong" : "" }));
    y += 17;
  }));

  const top = y + 16, height = narrow ? 200 : 230;
  const left = narrow ? 52 : 64, right = W - (narrow ? 12 : 18);
  const yDom: [number, number] = [Math.min(Math.floor(p.m * 10) / 10, 0.5), 1];
  const f: Frame = { x: log([1, N_MAX], [left, right]), y: linear(yDom, [top + height, top]), left, right, top, bottom: top + height, w: W };
  out.push(frameAxes(f, { xTitle: L.groupSize, yTitle: L.acc, yCount: 5, xFormat: (v) => String(v) }));
  const hline = (v: number, color: string, dash: string, width = 1.4) =>
    el("line", { x1: f.left, x2: f.right, y1: f.y(v), y2: f.y(v), stroke: color, "stroke-width": width, "stroke-dasharray": dash });

  out.push(hline(p.m, C.ink3, "none", 1));
  // Every curve starts at one voter's p̄ on the left, so the label goes under the line at the right.
  out.push(text(f.right - 4, f.y(p.m) + 14, tpl(L.oneAt, { m: fixed(p.m, 2) }), { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted fig-t-halo" }));
  out.push(curve(f, SIZES, SIZES.map((n) => majority(n, p.m)), { stroke: C.ink3, "stroke-width": 1.8, "stroke-dasharray": "2 3" }));
  if (p.beta && p.rho > 0) {
    out.push(hline(x.b, C.ink2, "1 3", 1.2));
    out.push(curve(f, SIZES, SIZES.map((n) => majorityBeta(n, p.m, p.rho)), { stroke: C.ink2, "stroke-width": 1.6, "stroke-dasharray": "6 3" }));
  }
  out.push(hline(x.e, R.mark, "5 4", 1.6));
  out.push(curve(f, SIZES, SIZES.map((n) => majorityCommonCause(n, p.m, p.rho)), { stroke: C.ink, "stroke-width": 2.2 }));
  out.push(dots(f, [[11, x.a11]], { fill: R.mark, r: 4.5 }));
  // Ceiling labels at the right end; the Beta one moves below if they would collide.
  const eY = f.y(x.e) - 6;
  out.push(text(f.right - 4, eY, tpl(L.ceiling, { e: fixed(x.e, 3) }), { "font-size": TYPE.small, "text-anchor": "end", fill: R.mark, class: "fig-t-strong fig-t-halo" }));
  if (p.beta && p.rho > 0) {
    let bY = f.y(x.b) - 6;
    if (Math.abs(bY - eY) < 14) bY = x.b < x.e ? eY + 26 : eY - 14;
    out.push(text(f.right - 4, bY, tpl(L.betaCeil, { b: fixed(x.b, 3) }), { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted fig-t-halo" }));
  }

  const items: Line[] = [
    { color: C.ink, label: L.model, width: 2.2 },
    { color: C.ink3, label: L.indep, width: 1.8, dash: "2 3" },
    ...(p.beta && p.rho > 0 ? [{ color: C.ink2, label: L.beta, width: 1.6, dash: "6 3" }] : []),
  ];
  const leg = lineLegend(f.left, f.bottom + 46, f.right - f.left, items);
  out.push(leg.svg);
  return svg(W, f.bottom + 46 + leg.height, describe(st, lang), ...out);
}

export default defineFigure({
  name: "jt-correlation",
  title: { en: "Correlated voters: the majority's accuracy levels off", zh: "相关的投票者：多数的正确率有上限" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    strong: (p) => ({ ...p, rho: 0.3 }),
    beta: (p) => ({ ...p, rho: 0.3, beta: true }),
    none: (p) => ({ ...p, rho: 0 }),
  },
});
