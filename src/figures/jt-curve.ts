// The jury theorem in two panels. Above: the distribution of the number of
// correct votes among n independent voters of competence p, with the counts
// that make a correct majority dark and the others light (the truth role is
// kept for a correct answer itself, drawn dashed). Below: the probability of a
// correct majority against the number of voters, with one voter's p as a
// dashed reference. Moving p below one half turns the curve downwards; the
// tie setting shows what an even group does.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, svg, text, wrapText, hatch } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { frame, frameAxes, curve, dots } from "bookkit/figures/lib/plot.ts";
import { fixed, tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { binomialPmf, majority, type Ties } from "../sim/jury.ts";

const N_MAX = 51;

const labels = {
  zh: {
    count: "投对的人数", prob: "概率", groupSize: "人数 n", acc: "多数正确的概率",
    one: "一个人：{p}", right: "多数投对", wrong: "多数投错", tie: "平票",
    readout: "{n} 人，每人正确的概率 {p}：多数正确的概率 {acc}。",
    tieCoin: "平票时掷硬币，算对一半。", tieWrong: "平票不算多数正确。",
    describe: "{n} 个独立的投票者，每人正确的概率是 {p}，多数正确的概率是 {acc}（一个人是 {p}）。{trend}",
    up: "人数增加时这个概率上升。", down: "个人正确率低于一半，人数增加时这个概率下降。", flat: "个人正确率恰好是一半，人数不改变它。",
  },
  en: {
    count: "correct votes", prob: "probability", groupSize: "voters n", acc: "P(majority correct)",
    one: "one voter: {p}", right: "majority right", wrong: "majority wrong", tie: "tie",
    readout: "{n} voters, each right with probability {p}: the majority is right with probability {acc}.",
    tieCoin: "A tie is settled by a coin toss and counts as one half.", tieWrong: "A tie is not a correct majority.",
    describe: "{n} independent voters, each right with probability {p}; the majority is right with probability {acc} (one voter: {p}). {trend}",
    up: "It rises as voters are added.", down: "Below one half, it falls as voters are added.", flat: "At exactly one half, group size changes nothing.",
  },
};

const params = {
  p: { kind: "range", label: { en: "Accuracy p", zh: "个人正确率 p" }, min: 0.3, max: 0.95, default: 0.7, step: 0.01 },
  n: { kind: "range", label: { en: "Voters n", zh: "人数 n" }, min: 1, max: N_MAX, default: 5, step: 1 },
  ties: {
    kind: "choice", label: { en: "A tie", zh: "平票" }, default: "coin", control: "select",
    options: [
      { value: "coin", label: { en: "is settled by a coin", zh: "掷硬币决定" } },
      { value: "wrong", label: { en: "counts as wrong", zh: "算作多数不正确" } },
    ],
  },
} as const;

type P = { p: number; n: number; ties: string };
type L = typeof labels.zh;
const lab = (lang: "en" | "zh"): L => labels[lang] ?? labels.en;

function trend(p: number, L: L) {
  return p > 0.5 ? L.up : p < 0.5 ? L.down : L.flat;
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const { p, n } = st.p, L = lab(lang);
  const acc = majority(n, p, st.p.ties as Ties);
  return tpl(L.describe, { n, p: fixed(p, 2), acc: fixed(acc, 3), trend: trend(p, L) });
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const { p, n } = st.p, ties = st.p.ties as Ties, L = lab(lang);
  const W = st.w, narrow = W < 480;
  const out: string[] = [el("defs", {}, hatch(`${st.uid}-tie`, C.ink2, 4, 1.4))];
  const acc = majority(n, p, ties);

  // Readout first, so a phone reader sees the number before the plots.
  const read = wrapText(tpl(L.readout, { n, p: fixed(p, 2), acc: fixed(acc, 3) }), W - 24, TYPE.label);
  read.forEach((ln, i) => out.push(text(12, 18 + i * 18, ln, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" })));
  let y = 18 + read.length * 18;
  const sub = n % 2 === 0 ? (ties === "coin" ? L.tieCoin : L.tieWrong) : "";
  if (sub) { out.push(text(12, y, sub, { "font-size": TYPE.small, class: "fig-t-muted" })); y += 16; }

  // Panel 1: the distribution of correct votes.
  const pmf = binomialPmf(n, p);
  const top1 = y + 14, h1 = narrow ? 110 : 120;
  const yMax1 = Math.max(0.05, Math.ceil(Math.max(...pmf) * 10 + 0.0001) / 10);
  const f1 = frame({ w: W, top: top1, height: h1, xDomain: [-0.5, n + 0.5], yDomain: [0, yMax1], xTitle: L.count, yTitle: L.prob, yCount: 3 });
  out.push(frameAxes(f1, { xTitle: L.count, yTitle: L.prob, yCount: 3, xFormat: (v) => (Number.isInteger(v) ? String(v) : "") }));
  const bw = Math.max(1, Math.min(26, (f1.x(1) - f1.x(0)) * 0.78));
  pmf.forEach((pr, k) => {
    const x = f1.x(k) - bw / 2, yy = f1.y(pr), h = f1.y(0) - yy;
    if (h <= 0) return;
    const isTie = 2 * k === n, right = 2 * k > n;
    const fill = right ? C.ink : isTie ? `url(#${st.uid}-tie)` : C.ink3;
    out.push(el("rect", { x, y: yy, width: bw, height: h, fill, stroke: isTie ? C.ink2 : "none", "stroke-width": isTie ? 1 : 0, opacity: right ? 0.8 : isTie ? 0.9 : 0.45 }));
  });
  // A divider at n/2: right of it the majority is correct.
  const half = f1.x(n / 2);
  out.push(el("line", { x1: half, x2: half, y1: f1.top - 4, y2: f1.bottom, stroke: C.ink2, "stroke-width": 1, "stroke-dasharray": "3 3" }));
  out.push(text(half + 5, f1.top + 8, L.right, { "font-size": TYPE.small, fill: C.ink, class: "fig-t-strong fig-t-halo" }));
  out.push(text(half - 5, f1.top + 8, L.wrong, { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted fig-t-halo" }));

  // Panel 2: accuracy against group size.
  const top2 = f1.bottom + (narrow ? 58 : 56), h2 = narrow ? 130 : 150;
  const xs = Array.from({ length: N_MAX }, (_, i) => i + 1);
  const ys = xs.map((m) => majority(m, p, ties));
  const lo = Math.min(p, ...ys), hi = Math.max(p, ...ys);
  // Leave room under the lowest value, so the one-voter line never sits on the axis.
  const yDom: [number, number] = [Math.max(0, Math.floor((lo - 0.05) * 10) / 10), Math.min(1, Math.ceil(hi * 10) / 10)];
  if (yDom[1] - yDom[0] < 0.2) yDom[1] = Math.min(1, yDom[0] + 0.2);
  const f2 = frame({ w: W, top: top2, height: h2, xDomain: [1, N_MAX], yDomain: yDom, xTitle: L.groupSize, yTitle: L.acc, yCount: 4 });
  out.push(frameAxes(f2, { xTitle: L.groupSize, yTitle: L.acc, yCount: 4 }));
  // One voter: the reference.
  out.push(el("line", { x1: f2.left, x2: f2.right, y1: f2.y(p), y2: f2.y(p), stroke: C.ink3, "stroke-width": 1.4, "stroke-dasharray": "5 4" }));
  const oneY = f2.y(p) + (ys[ys.length - 1] > p ? 14 : -6);
  out.push(text(f2.right - 4, oneY, tpl(L.one, { p: fixed(p, 2) }), { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted fig-t-halo" }));
  out.push(curve(f2, xs, ys, { stroke: C.ink, "stroke-width": 1.8 }));
  out.push(dots(f2, [[n, acc]], { fill: R.mark, r: 5 }));
  const tx = f2.x(n), anchor = tx > f2.left + (f2.right - f2.left) * 0.7 ? "end" : "start";
  const ty = f2.y(acc) + (acc > (yDom[0] + yDom[1]) / 2 ? 18 : -10);
  out.push(text(tx + (anchor === "end" ? -8 : 8), ty, fixed(acc, 3), { "font-size": TYPE.body, "text-anchor": anchor, fill: R.mark, class: "fig-t-strong fig-t-halo fig-t-num" }));

  return svg(W, f2.bottom + 40, describe(st, lang), ...out);
}

export default defineFigure({
  name: "jt-curve",
  title: { en: "How often a majority of independent voters is right", zh: "独立投票者的多数有多大概率正确" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    three: (p) => ({ ...p, n: 3 }),
    below: (p) => ({ ...p, p: 0.4, n: 11 }),
  },
});
