// The information-sampling model of the discussion chapter (eq-ds-sampling):
// the probability that an item held by k of n members is mentioned at least
// once, against the probability r that any one holder mentions it. Four curves
// share the axes: an item one member holds (grey, thin), an item all n hold
// (ink, thick), an item k hold (ink2, dashed), and the gap between the shared
// and the unshared item (grey, dotted). A vertical line and dots mark the
// current r. All values come from src/sim/sampling-bias.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { frame, frameAxes, curve, dots } from "bookkit/figures/lib/plot.ts";
import { fixed, tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { MARK_DASH } from "./lib/marks.ts";
import { advantage, mentionProb } from "../sim/sampling-bias.ts";

const labels = {
  zh: {
    x: "每人提到的概率 r", y: "至少被提到一次的概率",
    one: "一人掌握", all: "全体 {n} 人掌握", some: "{k} 人掌握", diff: "全体与一人之差",
    readout: "n = {n}，r = {r}：一人掌握的信息 {one}，{k} 人掌握的 {some}，全体掌握的 {all}。",
    sub: "全体与一人之差 {diff}，两者之比 {ratio}。",
    describe: "信息抽样模型：{n} 人的小组，每人提到每条信息的概率是 {r}。只有一人掌握的信息被提到的概率是 {one}，{k} 人掌握的是 {some}，全体掌握的是 {all}；差 {diff}，比 {ratio}。",
  },
  en: {
    x: "probability r that a holder mentions it", y: "P(mentioned at least once)",
    one: "one holder", all: "all {n} hold it", some: "{k} hold{k:s/} it", diff: "all minus one",
    readout: "n = {n}, r = {r}: an item held by one member is mentioned with probability {one}, by {k} {k:member/members} {some}, by all {all}.",
    sub: "All minus one: {diff}; all over one: {ratio}.",
    describe: "Information sampling: a group of {n}, each mentioning each item with probability {r}. An item one member holds is mentioned with probability {one}, one that {k} hold{k:s/} with {some}, one that all hold with {all}; the gap is {diff}, the ratio {ratio}.",
  },
};

const params = {
  n: { kind: "range", label: { en: "Group size n", zh: "人数 n" }, min: 2, max: 10, default: 3, step: 1 },
  k: { kind: "range", label: { en: "Holders k", zh: "掌握的人数 k" }, min: 1, max: 10, default: 2, step: 1 },
  r: { kind: "range", label: { en: "Mention probability r", zh: "每人提到的概率 r" }, min: 0.05, max: 0.95, default: 0.3, step: 0.01 },
} as const;

type P = { n: number; k: number; r: number };
type L = typeof labels.zh;
const lab = (lang: "en" | "zh"): L => labels[lang] ?? labels.en;

// The four lines, styled once for the plot and the key.
const ONE = { stroke: C.ink3, "stroke-width": 1.4 };
const ALL = { stroke: C.ink, "stroke-width": 2.6 };
// Ink, not an option color: in this chapter blue is option A.
const SOME = { stroke: C.ink2, "stroke-width": 2, "stroke-dasharray": "6 4" };
const DIFF = { stroke: C.ink3, "stroke-width": 1.8, "stroke-dasharray": "1.5 3.5", "stroke-linecap": "round" };

// A key that can draw a dotted line, which the engine's legend cannot.
function key(x: number, y: number, w: number, items: [Record<string, string | number>, string][]) {
  const parts: string[] = [];
  let cx = x, cy = y;
  for (const [style, label] of items) {
    const tw = labelWidth(label) + 34;
    if (cx + tw > x + w && cx > x) { cx = x; cy += 18; }
    parts.push(el("line", { x1: cx, x2: cx + 22, y1: cy - 1, y2: cy - 1, ...style }));
    parts.push(text(cx + 28, cy + 3, label, { "font-size": TYPE.small, class: "fig-t-muted" }));
    cx += tw;
  }
  return { svg: g({}, ...parts), height: cy - y + 18 };
}

function values(p: P) {
  const k = Math.min(p.k, p.n);
  const a = advantage(p.n, p.r);
  return { k, one: a.unshared, all: a.shared, some: mentionProb(k, p.r), diff: a.diff, ratio: a.ratio };
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const L = lab(lang), v = values(st.p);
  return tpl(L.describe, {
    n: st.p.n, r: fixed(st.p.r, 2), k: v.k,
    one: fixed(v.one, 3), some: fixed(v.some, 3), all: fixed(v.all, 3), diff: fixed(v.diff, 3), ratio: fixed(v.ratio, 2),
  });
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const L = lab(lang), W = st.w, narrow = W < 480, p = st.p;
  const v = values(p);
  const out: string[] = [];

  const read = wrapText(tpl(L.readout, { n: p.n, r: fixed(p.r, 2), k: v.k, one: fixed(v.one, 3), some: fixed(v.some, 3), all: fixed(v.all, 3) }), W - 24, TYPE.label);
  read.forEach((ln, i) => out.push(text(12, 18 + i * 18, ln, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" })));
  let y = 18 + read.length * 18;
  out.push(text(12, y, tpl(L.sub, { diff: fixed(v.diff, 3), ratio: fixed(v.ratio, 2) }), { "font-size": TYPE.small, class: "fig-t-muted" }));
  y += 14;

  const lg = key(12, y + 6, W - 24, [
    [ONE, L.one], [ALL, tpl(L.all, { n: p.n })], [SOME, tpl(L.some, { k: v.k })], [DIFF, L.diff],
  ]);
  out.push(lg.svg);
  y += 6 + lg.height;

  // Room above the plot, where the label of the all-holders value goes when the curve reaches 1.
  const f = frame({ w: W, top: y + 22, height: narrow ? 170 : 210, xDomain: [0, 1], yDomain: [0, 1], xTitle: L.x, yTitle: L.y, yCount: 5 });
  out.push(frameAxes(f, { xTitle: L.x, yTitle: L.y, yCount: 5 }));

  const xs = Array.from({ length: 101 }, (_, i) => i / 100);
  out.push(curve(f, xs, xs.map((r) => advantage(p.n, r).diff), DIFF));
  out.push(curve(f, xs, xs.map((r) => mentionProb(1, r)), ONE));
  out.push(curve(f, xs, xs.map((r) => mentionProb(p.n, r)), ALL));
  // Drawn last, so it shows over the line it meets when k is 1 or n.
  out.push(curve(f, xs, xs.map((r) => mentionProb(v.k, r)), SOME));

  // The current r.
  const px = f.x(p.r);
  out.push(el("line", { x1: px, x2: px, y1: f.top, y2: f.bottom, stroke: R.mark, "stroke-width": 1.4, "stroke-dasharray": MARK_DASH }));
  out.push(dots(f, [[p.r, v.diff]], { fill: C.ink3, r: 3.8 }));
  out.push(dots(f, [[p.r, v.one]], { fill: C.ink3, r: 4.2 }));
  out.push(dots(f, [[p.r, v.all]], { fill: C.ink, r: 4.6 }));
  out.push(dots(f, [[p.r, v.some]], { fill: C.ink2, r: 3.6 }));
  const right = p.r > 0.62;
  const lx = px + (right ? -8 : 8), anchor = right ? "end" : "start";
  // The all-holders value sits above its dot, the highest curve, so it never lands
  // on another curve; the one-holder value sits below its dot, kept off the axis.
  out.push(text(lx, f.y(v.all) - 8, fixed(v.all, 3), { "font-size": TYPE.body, "text-anchor": anchor, class: "fig-t-strong fig-t-halo fig-t-num" }));
  out.push(text(lx, Math.min(f.y(v.one) + 15, f.bottom - 4), fixed(v.one, 3), { "font-size": TYPE.body, "text-anchor": anchor, class: "fig-t-muted fig-t-halo fig-t-num" }));

  return svg(W, f.bottom + 42, describe(st, lang), ...out);
}

export default defineFigure({
  name: "ds-sampling",
  title: { en: "How often an item is mentioned, by how many members hold it", zh: "一条信息被提到的概率，按掌握它的人数" },
  labels,
  params,
  // k holders cannot exceed the group.
  update(p) {
    const q = p as P;
    return q.k <= q.n ? p : { ...p, k: q.n };
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    five: (p) => ({ ...p, n: 5, k: 3, r: 0.3 }),
    high: (p) => ({ ...p, r: 0.9 }),
  },
  hint: {
    en: "Move r to see where the shared item's lead is largest; change n and k to compare items held by more members.",
    zh: "拖动 r，看共享信息的优势在哪里最大；改变 n 和 k，比较由更多人掌握的信息。",
  },
});
