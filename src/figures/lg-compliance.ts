// The loser's choice (src/sim/lg-compliance.ts), the book's own minimal
// formalization of Przeworski's argument. The plane has the chance of winning a
// later election w across and the chance that subversion succeeds r up; the line
// is the threshold r*(w) at the current G, L, c and delta. Below it accepting
// has the larger expected value (blue fill, labelled), above it subverting
// (orange hatching, labelled), so the regions differ in pattern and label as well
// as in color.
// Neither region is a decided value, so nothing here is seal red. The magenta
// point is the current (w, r). Under the plane, two bars compare the expected
// values A and D at that point. Every slider changes the picture; a click on the plane
// sets w and r, which the two sliders also set.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, hatch, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { frame, frameAxes, hitArea } from "bookkit/figures/lib/plot.ts";
import { R } from "./lib/roles.ts";
import { accept, accepts, rStar, subvert, type Stakes } from "../sim/lg-compliance.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    x: "胜选概率 w", y: "推翻成功的概率 r",
    accept: "接受", subvert: "推翻",
    line: "门槛 r*(w)", here: "当前的 (w, r)",
    barA: "接受的期望价值 A", barD: "推翻的期望价值 D",
    describe: "w = {w}，r = {r}，G = {G}，L = {L}，c = {c}，δ = {d}。接受的期望价值 A = {A}，推翻的期望价值 D = {D}。在这个 w 上，门槛 r* = {rs}；r {cmp} r*，输家{choice}。",
    above: "门槛 r* = {rs} 大于 1：无论 r 多大，输家都接受。",
    le: "不超过", gt: "超过", yes: "接受", no: "推翻",
  },
  en: {
    x: "probability of winning w", y: "probability that subversion succeeds r",
    accept: "accept", subvert: "subvert",
    line: "threshold r*(w)", here: "current (w, r)",
    barA: "accepting A", barD: "subverting D",
    describe: "w = {w}, r = {r}, G = {G}, L = {L}, c = {c}, δ = {d}. The expected value of accepting is A = {A}, of subverting D = {D}. At this w the threshold is r* = {rs}; r {cmp} r*, so the loser {choice}.",
    above: "The threshold r* = {rs} exceeds 1: the loser accepts whatever r is.",
    le: "does not exceed", gt: "exceeds", yes: "accepts", no: "subverts",
  },
};

const params = {
  w: { kind: "range", label: { en: "Probability of winning a later election w", zh: "以后每次选举的胜选概率 w" }, min: 0, max: 1, default: 0.4, step: 0.01 },
  r: { kind: "range", label: { en: "Probability that subversion succeeds r", zh: "推翻成功的概率 r" }, min: 0, max: 1, default: 0.3, step: 0.01 },
  G: { kind: "range", label: { en: "Payoff of a period in office G", zh: "执政一期的收益 G" }, min: 1, max: 20, default: 10, step: 0.5 },
  L: { kind: "range", label: { en: "Payoff of a period out of office L (at most G)", zh: "在野一期的收益 L（不超过 G）" }, min: 0, max: 20, default: 4, step: 0.5 },
  c: { kind: "range", label: { en: "Cost of subverting c", zh: "推翻的成本 c" }, min: 0, max: 20, default: 2, step: 0.5 },
  delta: { kind: "range", label: { en: "Discount factor δ", zh: "贴现因子 δ" }, min: 0, max: 0.98, default: 0.9, step: 0.01 },
} as const;

export type LgParams = { w: number; r: number; G: number; L: number; c: number; delta: number };

const round = (v: number, k = 2) => Math.round(v * 10 ** k) / 10 ** k;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function stakes(p: LgParams): Stakes {
  const G = clamp(round(Number(p.G), 1), 1, 20);
  return {
    w: clamp(round(Number(p.w)), 0, 1),
    r: clamp(round(Number(p.r)), 0, 1),
    G,
    L: clamp(round(Number(p.L), 1), 0, G),
    c: clamp(round(Number(p.c), 1), 0, 20),
    delta: clamp(round(Number(p.delta)), 0, 0.98),
  };
}

const num = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : round(v, 1).toFixed(1));

function describe(st: State<LgParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const s = stakes(st.p);
  const rs = rStar(s);
  const base = tpl(L.describe, {
    w: s.w.toFixed(2), r: s.r.toFixed(2), G: num(s.G), L: num(s.L), c: num(s.c), d: s.delta.toFixed(2),
    A: num(accept(s)), D: num(subvert(s)), rs: rs.toFixed(3),
    cmp: s.r <= rs + 1e-12 ? L.le : L.gt, choice: accepts(s) ? L.yes : L.no,
  });
  return rs > 1 ? `${base}${lang === "zh" ? "" : " "}${tpl(L.above, { rs: rs.toFixed(3) })}` : base;
}

function render(st: State<LgParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const s = stakes(st.p);
  const W = st.w, narrow = W < 480;
  const pat = `${st.uid}-subvert`;
  const out: string[] = [el("defs", {}, hatch(pat, R.b, 6, 1.3))];
  const fr = frame({ w: W, top: 14, left: 52, height: narrow ? 220 : 260, xDomain: [0, 1], yDomain: [0, 1], xTitle: L.x, yTitle: L.y, yCount: 5 });
  // The threshold is linear in w; clip it to the unit square.
  const th = (w: number) => rStar({ ...s, w });
  const ys = (v: number) => fr.y(clamp(v, 0, 1));
  const x0 = fr.x(0), x1 = fr.x(1);
  const t0 = th(0), t1 = th(1);
  // The threshold clipped to the square: r* is at least 0 and rises with w, so it
  // can leave only through the top edge.
  const pts: Array<[number, number]> = [[0, Math.min(t0, 1)]];
  if (t0 < 1 && t1 > 1) pts.push([(1 - t0) / (t1 - t0), 1]);
  pts.push([1, Math.min(t1, 1)]);
  const linePts = pts.map(([a, b]) => `${fr.x(a)},${ys(b)}`);
  // Accept: below the line. Subvert: above it.
  out.push(el("path", { d: `M${x0},${fr.y(0)}L${linePts.join("L")}L${x1},${fr.y(0)}Z`, fill: R.a, opacity: 0.16 }));
  out.push(el("path", { d: `M${x0},${fr.y(1)}L${linePts.join("L")}L${x1},${fr.y(1)}Z`, fill: `url(#${pat})`, opacity: 0.55 }));
  out.push(frameAxes(fr, { xTitle: L.x, yTitle: L.y, yCount: 5 }));
  // The threshold line, where it lies inside the square.
  const drawn = pts.length === 3 ? linePts.slice(0, 2) : linePts;
  if (t0 < 1) out.push(el("path", { class: "lg-threshold", d: `M${drawn.join("L")}`, fill: "none", stroke: C.ink, "stroke-width": 2 }));
  // Region labels, placed where each region has room.
  const lab = (wv: number, rv: number, s1: string) => text(fr.x(wv), fr.y(rv), s1, { "font-size": TYPE.label, fill: C.ink, "text-anchor": "middle", class: "fig-t-halo" });
  // The threshold rises with w, so accepting has most room on the right and
  // subverting on the left.
  if (th(0.82) > 0.14) out.push(lab(0.82, Math.min(th(0.82), 1) / 2, L.accept));
  if (th(0.18) < 0.86) out.push(lab(0.18, (Math.max(th(0.18), 0) + 1) / 2, L.subvert));
  // The current point.
  out.push(el("circle", { class: "lg-point", cx: fr.x(s.w), cy: fr.y(s.r), r: 6, fill: R.mark, stroke: C.paper, "stroke-width": 2 }));
  // The threshold at the current w, as a ring on the line.
  const here = th(s.w);
  if (here <= 1) {
    out.push(el("circle", { cx: fr.x(s.w), cy: fr.y(here), r: 4.5, fill: C.paper, stroke: C.ink, "stroke-width": 1.8 }));
    // The line rises to the right, so the label sits above and to the left of
    // the ring, or below and to the right where that has no room.
    const [dx, dy, anchor] = s.w >= 0.3 && here <= 0.88 ? [-8, -9, "end"] : s.w < 0.7 ? [8, 17, "start"] : [-10, 19, "end"];
    out.push(text(fr.x(s.w) + dx, fr.y(here) + dy, `r* = ${here.toFixed(3)}`, { "font-size": TYPE.small, fill: C.ink, "text-anchor": anchor, class: "fig-t-halo" }));
  }
  out.push(hitArea(fr));
  let y = fr.bottom + 46;
  // The legend draws the regions as they are drawn on the plane: a pale fill and a hatching.
  const items: Array<[string, string]> = [
    [el("rect", { x: 0, y: -9, width: 18, height: 12, fill: R.a, opacity: 0.3, stroke: R.a, "stroke-width": 1 }), L.accept],
    [el("rect", { x: 0, y: -9, width: 18, height: 12, fill: `url(#${pat})`, stroke: R.b, "stroke-width": 1 }), L.subvert],
    [el("line", { x1: 0, x2: 18, y1: -3, y2: -3, stroke: C.ink, "stroke-width": 2 }), L.line],
    [el("circle", { cx: 9, cy: -3, r: 4.5, fill: R.mark, stroke: C.paper, "stroke-width": 1.5 }), L.here],
  ];
  let lx = 12;
  for (const [sw, name] of items) {
    const tw = labelWidth(name) + 34;
    if (lx + tw > W - 12 && lx > 12) { lx = 12; y += 18; }
    out.push(el("g", { transform: `translate(${lx},${y})` }, sw), text(lx + 24, y + 1, name, { "font-size": TYPE.small, class: "fig-t-muted" }));
    lx += tw;
  }
  y += 26;
  // The two values at the current point, on one scale that includes zero.
  const A = accept(s), D = subvert(s);
  const lo = Math.min(0, A, D), hi = Math.max(1, A, D);
  const labW = narrow ? 96 : 130, bx0 = 12 + labW, bx1 = W - 52;
  const sx = (v: number) => bx0 + ((v - lo) / (hi - lo)) * (bx1 - bx0);
  const bar = (name: string, v: number, color: string, hatchIt: boolean, cls: string) => {
    out.push(text(12, y + 12, name, { "font-size": TYPE.small, fill: C.ink2 }));
    const a = sx(Math.min(0, v)), b = sx(Math.max(0, v));
    out.push(el("rect", { class: cls, x: a, y, width: Math.max(b - a, 1), height: 16, fill: hatchIt ? `url(#${pat})` : color, stroke: color, "stroke-width": 1.2 }));
    out.push(text(Math.max(b, sx(0)) + 5, y + 12, num(v), { "font-size": TYPE.small, fill: C.ink }));
    y += 24;
  };
  bar(L.barA, A, R.a, false, "lg-bar-a");
  bar(L.barD, D, R.b, true, "lg-bar-d");
  out.push(el("line", { x1: sx(0), x2: sx(0), y1: y - 52, y2: y - 4, stroke: C.ink3, "stroke-width": 1 }));
  y += 10;
  for (const ln of wrapText(describe(st, lang), W - 24, TYPE.body)) { out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink })); y += 18; }
  return svg(W, y + 4, describe(st, lang), ...out);
}

export default defineFigure({
  name: "lg-compliance",
  title: { en: "When a loser accepts the outcome", zh: "输家什么时候接受结果" },
  labels,
  params,
  update: (p) => {
    const s = stakes(p as LgParams);
    return { ...(p as LgParams), ...s };
  },
  render: (st, lang) => render(st as State<LgParams>, lang),
  describe: (st, lang) => describe(st as State<LgParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || e.target !== "plot" || !e.data) return null;
    return { ...(p as LgParams), w: clamp(round(e.data.x), 0, 1), r: clamp(round(e.data.y), 0, 1) };
  },
  hint: { en: "Move the sliders, or click the plane to set w and r.", zh: "拖动滑块，或点击平面设定 w 和 r。" },
  snapshots: {
    "nothing-left": (p) => ({ ...p, L: 0, w: 0.1 }),
    "nothing-left-fair-chance": (p) => ({ ...p, L: 0 }),
    "strong-odds": (p) => ({ ...p, r: 0.7 }),
    impatient: (p) => ({ ...p, delta: 0 }),
  },
});
