// Rubinstein's alternating offers (src/sim/bargaining.ts). Two bars divide a pie of
// size 1: the agreement when player 1 proposes (accepted at once, the seal-red split)
// and the offer player 2 would make if he proposed first. Blue is player 1's share
// (the replication line in the chapter's case), orange player 2's. Below, player 1's
// share as a function of his discount factor d1 at the current d2, beside the curve for
// equal discount factors, 1 / (1 + d) (dashed); the dotted line, labelled on the plot, is
// one half. The reader moves
// either factor with its slider, or clicks the plot to set d1.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { frame, frameAxes, hitArea, legend } from "bookkit/figures/lib/plot.ts";
import { R } from "./lib/roles.ts";
import { MARK_DASH, decidedFrame } from "./lib/marks.ts";
import { rubinstein } from "../sim/bargaining.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    first: "参与者 1 先出价，参与者 2 立即接受",
    second: "若参与者 2 先出价，他给参与者 1 的份额",
    p1: "参与者 1", p2: "参与者 2", share: "{p}：{v}",
    x: "参与者 1 的贴现因子 δ₁", y: "参与者 1 的份额 x*",
    curve: "x*，δ₂ 取当前值", equal: "两人贴现因子相同时的 1/(1+δ)", half: "1/2",
    stat: "检验：1 − x* = {l} = δ₂(1 − y*)，y* = {y} = δ₁x*。",
    describe: "δ₁ = {d1}，δ₂ = {d2}。参与者 1 先出价，提议自己得 {x}、对方得 {ox}，对方立即接受。若由参与者 2 先出价，他提议参与者 1 得 {y}，自己留 {oy}。",
  },
  en: {
    first: "Player 1 proposes, player 2 accepts at once",
    second: "What player 2 would offer player 1 if he proposed first",
    p1: "player 1", p2: "player 2", share: "{p}: {v}",
    x: "player 1's discount factor δ₁", y: "player 1's share x*",
    curve: "x* at the current δ₂", equal: "1/(1+δ) when both factors are equal", half: "1/2",
    stat: "Check: 1 − x* = {l} = δ₂(1 − y*), and y* = {y} = δ₁x*.",
    describe: "δ₁ = {d1}, δ₂ = {d2}. Player 1 proposes {x} for himself and {ox} for player 2, who accepts at once. If player 2 proposed first, he would offer {y} to player 1 and keep {oy}.",
  },
};

const params = {
  d1: { kind: "range", label: { en: "Player 1's discount factor δ₁", zh: "参与者 1 的贴现因子 δ₁" }, min: 0.05, max: 0.99, default: 0.9, step: 0.01 },
  d2: { kind: "range", label: { en: "Player 2's discount factor δ₂", zh: "参与者 2 的贴现因子 δ₂" }, min: 0.05, max: 0.99, default: 0.8, step: 0.01 },
} as const;

export type AltParams = { d1: number; d2: number };

const round = (v: number, k = 2) => Math.round(v * 10 ** k) / 10 ** k;
const f3 = (v: number) => round(v, 3).toFixed(3);

export function facts(p: AltParams) {
  const d1 = round(Number(p.d1)), d2 = round(Number(p.d2));
  const { x, y } = rubinstein(d1, d2);
  return { d1, d2, x, y };
}

function describe(st: State<AltParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  return tpl(L.describe, { d1: f.d1.toFixed(2), d2: f.d2.toFixed(2), x: f3(f.x), ox: f3(1 - f.x), y: f3(f.y), oy: f3(1 - f.y) });
}

function render(st: State<AltParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  const W = st.w, narrow = W < 480;
  const out: string[] = [];
  const left = 12, right = W - 12, bw = right - left;
  // The two bars.
  let y = 18;
  const bar = (title: string, share: number, decided: boolean) => {
    out.push(text(left, y, title, { "font-size": TYPE.small, fill: C.ink2 }));
    y += 8;
    const h = 24, cut = left + bw * share;
    // The split the two agree on is framed as every chosen outcome is.
    if (decided) out.push(decidedFrame(left - 3, y - 3, bw + 6, h + 6, 4));
    out.push(el("rect", { x: left, y, width: cut - left, height: h, fill: R.a, opacity: decided ? 1 : 0.55 }));
    out.push(el("rect", { x: cut, y, width: right - cut, height: h, fill: R.b, opacity: decided ? 1 : 0.55 }));
    out.push(text(left, y + h + 15, tpl(L.share, { p: L.p1, v: f3(share) }), { "font-size": TYPE.small, fill: C.ink }));
    out.push(text(right, y + h + 15, tpl(L.share, { p: L.p2, v: f3(1 - share) }), { "font-size": TYPE.small, fill: C.ink, "text-anchor": "end" }));
    y += h + 36;
  };
  bar(L.first, f.x, true);
  bar(L.second, f.y, false);
  // The curve of x* over d1 at the current d2, and the equal-factor curve.
  const fr = frame({ w: W, top: y + 4, height: narrow ? 170 : 200, xDomain: [0, 1], yDomain: [0, 1], xTitle: L.x, yTitle: L.y, yCount: 5 });
  out.push(frameAxes(fr, { xTitle: L.x, yTitle: L.y, yCount: 5 }));
  const xs = Array.from({ length: 95 }, (_, i) => 0.05 + i * 0.01);
  const pathOf = (g: (v: number) => number) => xs.map((v, i) => `${i ? "L" : "M"}${fr.x(v).toFixed(1)},${fr.y(g(v)).toFixed(1)}`).join("");
  // The half line is dotted and labelled on the plot, so the legend needs no swatch for it.
  out.push(el("line", { x1: fr.left, x2: fr.right, y1: fr.y(0.5), y2: fr.y(0.5), stroke: C.ink3, "stroke-width": 1.2, "stroke-dasharray": "2 3" }));
  out.push(text(fr.left + 4, fr.y(0.5) - 5, L.half, { "font-size": TYPE.small, fill: C.ink2, class: "fig-t-halo" }));
  out.push(el("path", { d: pathOf((v) => 1 / (1 + v)), fill: "none", stroke: C.ink2, "stroke-width": 1.4, "stroke-dasharray": "6 4" }));
  out.push(el("path", { d: pathOf((v) => rubinstein(v, f.d2).x), fill: "none", stroke: R.a, "stroke-width": 2.2 }));
  out.push(el("line", { x1: fr.x(f.d1), x2: fr.x(f.d1), y1: fr.top, y2: fr.bottom, stroke: R.mark, "stroke-width": 1.4, "stroke-dasharray": MARK_DASH }));
  out.push(el("circle", { cx: fr.x(f.d1), cy: fr.y(f.x), r: 5, fill: R.mark, stroke: C.paper, "stroke-width": 1.6 }));
  out.push(hitArea(fr));
  y = fr.bottom + 50;
  const lg = legend(12, y, W - 24, [
    { kind: "line", color: R.a, label: L.curve },
    { kind: "dash", color: C.ink2, label: L.equal },
  ]);
  out.push(lg.svg);
  y += lg.height + 6;
  const lines = [describe(st, lang), tpl(L.stat, { l: f3(1 - f.x), y: f3(f.y) })];
  for (const line of lines) for (const ln of wrapText(line, W - 24, TYPE.body)) { out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink })); y += 18; }
  return svg(W, y + 4, describe(st, lang), ...out);
}

export default defineFigure({
  name: "bg-alternating",
  title: { en: "Shares in Rubinstein's alternating offers model", zh: "Rubinstein 轮流出价模型中的份额" },
  labels,
  params,
  update: (p) => ({ ...(p as AltParams), d1: round(Number(p.d1)), d2: round(Number(p.d2)) }),
  render: (st, lang) => render(st as State<AltParams>, lang),
  describe: (st, lang) => describe(st as State<AltParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || e.target !== "plot" || !e.data) return null;
    return { ...(p as AltParams), d1: Math.min(0.99, Math.max(0.05, round(e.data.x))) };
  },
  hint: { en: "Move the two sliders, or click the plot to set δ₁.", zh: "拖动两个滑块，或点击下方的图设定 δ₁。" },
  snapshots: {
    swapped: (p) => ({ ...p, d1: 0.8, d2: 0.9 }),
    patient: (p) => ({ ...p, d1: 0.99, d2: 0.99 }),
  },
});
