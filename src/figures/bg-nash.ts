// Nash's bargaining solution on the review-day example of the chapter
// (src/sim/bargaining.ts): the feasible set S of utility pairs, the disagreement
// point d, which the reader drags or sets with two sliders, and the point of S+ where
// the product of the gains is largest (seal red), with the level curve of the product
// through it. When the point lies inside an edge, the edge's line is drawn between the
// lines u1 = d1 and u2 = d2 (magenta) and the point sits at its middle. A second
// solution can be shown for comparison (a ring): the Kalai-Smorodinsky solution, Roth's
// equal-gains solution E, or the replication line's lexicographic dictatorship. The
// replication line can be capped at seven days, which removes points that Nash's
// solution does not choose; and the transactions maintainer's utility can be counted
// twice over (u2 doubled). The picture is then the same set with the vertical axis
// relabelled: Nash's point stays where it was (the same split of days), while E, which
// compares the two gains in the units given, moves.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { frame, frameAxes, hitArea, legend } from "bookkit/figures/lib/plot.ts";
import { R } from "./lib/roles.ts";
import { decidedFrame } from "./lib/marks.ts";
import {
  MOOT, MOOT_CAPPED, MOOT_DAYS, dictator, equalGainsE, ideal, kalaiSmorodinsky, mapPoly, mootDaysFromU1, nash, nashProduct, reach,
  type Poly, type Pt,
} from "../sim/bargaining.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    x: "复制线维护者的效用 u₁", y: "事务线维护者的效用 u₂",
    nash: "Nash 讨价还价解", d: "谈判破裂点 d", level: "收益之积的等值线", mid: "N 所在边的直线被两条点线截下的线段",
    cut: "封顶后去掉", ideal: "理想点", qv: "u₁ = d₁", qh: "u₂ = d₂",
    ks: "Kalai-Smorodinsky 解", E: "Roth 的等收益解 E", dict: "参与者 1 的字典序独裁",
    point: "Nash 讨价还价解 ({u1}, {u2})：复制线 {r1} 天，事务线 {r2} 天；收益之积 {prod}。",
    onEdge: "它是边所在直线被 u₁ = {d1} 和 u₂ = {d2} 截下的线段的中点，线段两端是 ({a1}, {a2}) 和 ({b1}, {b2})。",
    onVertex: "它落在折点 ({v1}, {v2}) 上，这里没有切线，两条边各自的最大点都在折点上或越过了折点。",
    onCap: "它落在封顶的角 ({v1}, {v2}) 上。",
    cmp: "{name}：({u1}, {u2})，复制线 {r1} 天，事务线 {r2} 天。",
    cmpOff: "{name}：({u1}, {u2})，不在边界上。",
    capped: "复制线至多 7 天：可行集去掉了 u₁ > 11 的部分。",
    units: "事务线的效用按原来的 2 倍计，纵轴的刻度随之加倍，两人的偏好没有变。",
    describe: "{units}谈判破裂点 d = ({d1}, {d2})。{cap}{point}{where}{cmp}",
  },
  en: {
    x: "replication maintainer's utility u₁", y: "transactions maintainer's utility u₂",
    nash: "Nash bargaining solution", d: "disagreement point d", level: "level curve of the product of gains", mid: "the segment of N's edge line between the dotted lines",
    cut: "removed", ideal: "ideal point", qv: "u₁ = d₁", qh: "u₂ = d₂",
    ks: "Kalai-Smorodinsky solution", E: "Roth's equal gains solution E", dict: "Player 1's lexicographic dictatorship",
    point: "Nash bargaining solution ({u1}, {u2}): {r1} {r1:day/days} to replication, {r2} to transactions; product of gains {prod}.",
    onEdge: " It is the midpoint of the segment that u₁ = {d1} and u₂ = {d2} cut from its edge's line, from ({a1}, {a2}) to ({b1}, {b2}).",
    onVertex: " It sits on the kink ({v1}, {v2}), where there is no tangent: the best point of each edge lies at the kink or beyond it.",
    onCap: " It sits on the corner ({v1}, {v2}) made by the cap.",
    cmp: " {name}: ({u1}, {u2}), {r1} {r1:day/days} to replication, {r2} to transactions.",
    cmpOff: " {name}: ({u1}, {u2}), not on the frontier.",
    capped: "Replication capped at 7 days: the part with u₁ > 11 is removed. ",
    units: "Transactions' utility counted at twice its original value: the vertical scale doubles with it, and neither player's preferences change. ",
    describe: "{units}Disagreement point d = ({d1}, {d2}). {cap}{point}{where}{cmp}",
  },
};

const params = {
  d1: { kind: "range", label: { en: "Replication's payoff at the disagreement point, d₁", zh: "复制线在谈判破裂点的收益 d₁" }, min: 0, max: 12, default: 6, step: 0.5 },
  d2: { kind: "range", label: { en: "Transactions' payoff at the disagreement point, d₂ (original units)", zh: "事务线在谈判破裂点的收益 d₂（原单位）" }, min: 0, max: 11, default: 3, step: 0.5 },
  set: {
    kind: "choice", label: { en: "Feasible set", zh: "可行集" }, default: "full", control: "buttons",
    options: [
      { value: "full", label: { en: "all splits", zh: "全部分法" } },
      { value: "capped", label: { en: "replication ≤ 7 days", zh: "复制线至多 7 天" } },
    ],
  },
  units: {
    kind: "choice", label: { en: "Units of transactions' utility", zh: "事务线效用的单位" }, default: "1", control: "buttons",
    options: [
      { value: "1", label: { en: "original", zh: "原单位" } },
      { value: "2", label: { en: "doubled", zh: "乘以 2" } },
    ],
  },
  compare: {
    kind: "choice", label: { en: "Compare with", zh: "对照" }, default: "none", control: "select",
    options: [
      { value: "none", label: { en: "nothing", zh: "无" } },
      { value: "ks", label: { en: "Kalai-Smorodinsky solution", zh: "Kalai-Smorodinsky 解" } },
      { value: "E", label: { en: "Roth's equal gains solution E", zh: "Roth 的等收益解 E" } },
      { value: "dict", label: { en: "player 1's lexicographic dictatorship", zh: "参与者 1 的字典序独裁" } },
    ],
  },
} as const;

export type NashParams = { d1: number; d2: number; set: string; compare: string; units: string };

const polyOf = (p: NashParams): Poly => (p.set === "capped" ? MOOT_CAPPED : MOOT);
const scaleOf = (p: NashParams) => (p.units === "2" ? 2 : 1);
// The frontier u2 = phi(u1) of the full set, in the original units.
const front = (u1: number) => (u1 <= 8 ? 12 - u1 / 2 : Math.max(0, 16 - u1));
const r2 = (v: number) => Math.round(v * 100) / 100;
const fmt = (v: number) => String(r2(v));

// Keep d strictly inside S, on the half-unit grid of the original units: something must
// be better for both.
export function clampD(p: NashParams, moved: "d1" | "d2"): NashParams {
  const cap = p.set === "capped" ? 10.5 : 12;
  const snap = (v: number) => Math.round(v * 2) / 2;
  let d1 = Math.min(cap, Math.max(0, snap(Number(p.d1) || 0)));
  let d2 = Math.min(11, Math.max(0, snap(Number(p.d2) || 0)));
  const maxD2 = (u1: number) => Math.floor((front(u1) - 0.25) * 2) / 2;
  const maxD1 = (u2: number) => Math.min(cap, Math.floor(((u2 >= 8 ? 2 * (12 - u2) : 16 - u2) - 0.25) * 2) / 2);
  if (moved === "d1") d2 = Math.min(d2, maxD2(d1));
  else d1 = Math.min(d1, maxD1(d2));
  return { ...p, d1, d2 };
}

export interface NashFacts {
  S: Poly; d: Pt; N: Pt; product: number; k: number;
  days: [number, number];
  edge: { a: Pt; b: Pt } | null; // the segment whose midpoint N is, when N is inside an edge
  other: { name: string; x: Pt; days: [number, number] | null; ideal?: Pt; ray?: Pt } | null;
}

const daysOf = (u1: number): [number, number] => {
  const r = mootDaysFromU1(u1);
  return [r2(r), r2(MOOT_DAYS - r)];
};

// Everything in the units shown: u2 multiplied by k.
export function facts(p: NashParams): NashFacts {
  const S0 = polyOf(p), k = scaleOf(p);
  const S = mapPoly({ a: [1, k], b: [0, 0] }, S0);
  const d: Pt = [Number(p.d1), k * Number(p.d2)];
  const N = nash(S, d);
  const product = nashProduct(N, d);
  // On the frontier of S0 (u2 back in the original units)?
  const onFrontier = (x: Pt) => {
    const u2 = x[1] / k;
    const top = x[0] <= 8 ? 12 - x[0] / 2 : 16 - x[0];
    const capped = S0 === MOOT_CAPPED;
    return (capped ? x[0] <= 11 + 1e-9 : true) && (Math.abs(u2 - top) < 1e-6 || (capped && Math.abs(x[0] - 11) < 1e-6));
  };
  let edge: NashFacts["edge"] = null;
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
  const d20 = Number(p.d2);
  if (!(near(N[0], 8) && near(N[1], 8 * k)) && !(S0 === MOOT_CAPPED && near(N[0], 11))) {
    if (N[0] < 8) edge = { a: [d[0], k * (12 - d[0] / 2)], b: [2 * (12 - d20), d[1]] };
    else edge = { a: [d[0], k * (16 - d[0])], b: [16 - d20, d[1]] };
  }
  let other: NashFacts["other"] = null;
  if (p.compare !== "none") {
    const f = p.compare === "ks" ? kalaiSmorodinsky : p.compare === "E" ? equalGainsE : dictator(0);
    const x = f(S, d);
    const t = reach(S, d, [1, 1]);
    other = {
      name: p.compare, x, days: onFrontier(x) ? daysOf(x[0]) : null,
      ideal: p.compare === "ks" ? ideal(S, d) : undefined,
      ray: p.compare === "E" ? [d[0] + t, d[1] + t] : undefined,
    };
  }
  return { S, d, N, product, k, days: daysOf(N[0]), edge, other };
}

const nameOf = (L: (typeof labels)["zh"], name: string) => (name === "ks" ? L.ks : name === "E" ? L.E : L.dict);

function describe(st: State<NashParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  const point = tpl(L.point, { u1: fmt(f.N[0]), u2: fmt(f.N[1]), r1: f.days[0], r2: f.days[1], prod: fmt(f.product) });
  const where = f.edge
    ? tpl(L.onEdge, { d1: fmt(f.d[0]), d2: fmt(f.d[1]), a1: fmt(f.edge.a[0]), a2: fmt(f.edge.a[1]), b1: fmt(f.edge.b[0]), b2: fmt(f.edge.b[1]) })
    : tpl(Math.abs(f.N[0] - 8) < 1e-6 ? L.onVertex : Math.abs(f.N[0] - 11) < 1e-6 ? L.onCap : "", { v1: fmt(f.N[0]), v2: fmt(f.N[1]) });
  let cmp = "";
  if (f.other) {
    const name = nameOf(L, f.other.name);
    cmp = f.other.days
      ? tpl(L.cmp, { name, u1: fmt(f.other.x[0]), u2: fmt(f.other.x[1]), r1: f.other.days[0], r2: f.other.days[1] })
      : tpl(L.cmpOff, { name, u1: fmt(f.other.x[0]), u2: fmt(f.other.x[1]) });
  }
  return tpl(L.describe, {
    units: f.k === 2 ? L.units : "", d1: fmt(f.d[0]), d2: fmt(f.d[1]),
    cap: st.p.set === "capped" ? L.capped : "", point, where, cmp,
  });
}

function render(st: State<NashParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p;
  const f = facts(p);
  const k = f.k;
  const W = st.w, narrow = W < 480;
  const fr = frame({ w: W, top: 14, height: narrow ? 230 : 290, xDomain: [0, 17], yDomain: [0, 13 * k], xTitle: L.x, yTitle: L.y, yCount: narrow ? 4 : 6 });
  const X = (v: number) => fr.x(v), Y = (v: number) => fr.y(v);
  const path = (pts: Pt[], close = false) => pts.map((q, i) => `${i ? "L" : "M"}${X(q[0]).toFixed(1)},${Y(q[1]).toFixed(1)}`).join("") + (close ? "Z" : "");
  const out: string[] = [];
  const clipId = `${st.uid}-clip`, hatchId = `${st.uid}-hatch`;
  out.push(el("defs", {},
    el("clipPath", { id: clipId }, el("rect", { x: fr.left, y: fr.top, width: fr.right - fr.left, height: fr.bottom - fr.top })),
    el("pattern", { id: hatchId, width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" },
      el("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: C.ink3, "stroke-width": 1.2 })),
  ));
  out.push(frameAxes(fr, { xTitle: L.x, yTitle: L.y, yCount: narrow ? 4 : 6 }));
  // The feasible set, and what the cap removes (hatched, labelled on the plot).
  if (p.set === "capped") {
    out.push(el("path", { d: path([[11, 0], [16, 0], [11, 5 * k]], true), fill: `url(#${hatchId})`, stroke: C.ink3, "stroke-width": 1, "stroke-dasharray": "3 3" }));
  }
  out.push(el("path", { d: path(f.S, true), fill: C.panel, stroke: C.ink2, "stroke-width": 1.6, "stroke-linejoin": "round" }));
  if (p.set === "capped") out.push(text(X(11.4), Y(0.6 * k), L.cut, { "font-size": TYPE.small, fill: C.ink2, class: "fig-t-halo" }));
  // The quadrant above d: the dotted lines u1 = d1 and u2 = d2, labelled where they end.
  const [d1, d2] = f.d;
  const d20 = d2 / k;
  const top2 = k * front(d1);
  const right1 = p.set === "capped" ? Math.min(11, d20 >= 8 ? 2 * (12 - d20) : 16 - d20) : d20 >= 8 ? 2 * (12 - d20) : 16 - d20;
  const dot = { stroke: C.ink3, "stroke-width": 1.4, "stroke-dasharray": "1.5 3", "stroke-linecap": "round" };
  out.push(el("line", { x1: X(d1), x2: X(d1), y1: Y(d2), y2: Y(top2), ...dot }));
  out.push(el("line", { x1: X(d1), x2: X(right1), y1: Y(d2), y2: Y(d2), ...dot }));
  const qvLeft = X(d1) - 6 - 40 > fr.left;
  out.push(text(qvLeft ? X(d1) - 6 : X(d1) + 6, Y(d2 + (top2 - d2) * 0.45), L.qv, { "font-size": TYPE.small, fill: C.ink2, "text-anchor": qvLeft ? "end" : "start", class: "fig-t-halo" }));
  out.push(text(X(right1) - 4, Y(d2) + 14, L.qh, { "font-size": TYPE.small, fill: C.ink2, "text-anchor": "end", class: "fig-t-halo" }));
  // The level curve of the product through N: u2 = d2 + P / (u1 - d1).
  if (f.product > 1e-9) {
    const pts: Pt[] = [];
    const lo = d1 + f.product / (13.9 * k - d2);
    for (let i = 0; i <= 80; i++) {
      const u1 = lo + (17 - lo) * (i / 80);
      pts.push([u1, d2 + f.product / (u1 - d1)]);
    }
    out.push(g({ "clip-path": `url(#${clipId})` }, el("path", { d: path(pts), fill: "none", stroke: C.ink2, "stroke-width": 1.3, "stroke-dasharray": "5 4" })));
  }
  // The midpoint construction.
  if (f.edge) {
    out.push(el("line", { x1: X(f.edge.a[0]), y1: Y(f.edge.a[1]), x2: X(f.edge.b[0]), y2: Y(f.edge.b[1]), stroke: R.mark, "stroke-width": 2.2 }));
    for (const q of [f.edge.a, f.edge.b]) out.push(el("circle", { cx: X(q[0]), cy: Y(q[1]), r: 3.2, fill: R.mark, stroke: C.paper, "stroke-width": 1.2 }));
  }
  // The comparison solution, with its construction (dash-dot): the line to the ideal
  // point for Kalai-Smorodinsky, the line of equal gains (in the units shown) for E.
  const dashDot = { stroke: C.ink3, "stroke-width": 1.2, "stroke-dasharray": "6 2 1.5 2" };
  if (f.other) {
    const x = f.other.x;
    if (f.other.ideal) {
      const m = f.other.ideal;
      out.push(el("line", { x1: X(d1), y1: Y(d2), x2: X(m[0]), y2: Y(m[1]), ...dashDot }));
      out.push(el("rect", { x: X(m[0]) - 4, y: Y(m[1]) - 4, width: 8, height: 8, fill: C.paper, stroke: C.ink2, "stroke-width": 1.4 }));
      out.push(text(X(m[0]) + 7, Y(m[1]) - 6, L.ideal, { "font-size": TYPE.small, fill: C.ink2, class: "fig-t-halo" }));
    } else if (f.other.ray) {
      out.push(el("line", { x1: X(d1), y1: Y(d2), x2: X(f.other.ray[0]), y2: Y(f.other.ray[1]), ...dashDot }));
    }
    out.push(el("circle", { cx: X(x[0]), cy: Y(x[1]), r: 6.5, fill: "none", stroke: C.ink, "stroke-width": 2 }));
  }
  // d and N.
  out.push(el("circle", { cx: X(d1), cy: Y(d2), r: 5.5, fill: C.ink, stroke: C.paper, "stroke-width": 1.8 }));
  out.push(text(X(d1) - 8, Y(d2) + 15, "d", { "font-size": TYPE.label, "text-anchor": "end", fill: C.ink, class: "fig-t-halo", "font-style": "italic" }));
  // N is the outcome the solution chooses: an ink point in the seal-red frame of a chosen outcome.
  out.push(decidedFrame(X(f.N[0]) - 7, Y(f.N[1]) - 7, 14, 14, 3));
  out.push(el("circle", { cx: X(f.N[0]), cy: Y(f.N[1]), r: 3.5, fill: C.ink }));
  out.push(text(X(f.N[0]) + 11, Y(f.N[1]) - 9, "N", { "font-size": TYPE.label, fill: C.ink, class: "fig-t-halo", "font-weight": 600 }));
  out.push(hitArea(fr));
  // Legend and readout. The engine's legend has no swatch for a chosen outcome, so N's
  // entry is drawn on its own line, framed as in the plot.
  let y = fr.bottom + 50;
  out.push(decidedFrame(14, y - 8, 14, 14, 3), el("circle", { cx: 21, cy: y - 1, r: 2.6, fill: C.ink }),
    text(36, y + 3, L.nash, { "font-size": TYPE.small, class: "fig-t-muted" }));
  y += 18;
  const items = [
    { kind: "dot" as const, color: C.ink, label: L.d },
    { kind: "dash" as const, color: C.ink2, label: L.level },
    ...(f.edge ? [{ kind: "line" as const, color: R.mark, label: L.mid }] : []),
    ...(f.other ? [{ kind: "ring" as const, color: C.ink, label: nameOf(L, f.other.name) }] : []),
  ];
  const lg = legend(12, y, W - 24, items);
  out.push(lg.svg);
  y += lg.height + 6;
  const lines = describe(st, lang);
  for (const ln of wrapText(lines, W - 24, TYPE.body)) { out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink })); y += 18; }
  return svg(W, y + 4, describe(st, lang), ...out);
}

export default defineFigure({
  name: "bg-nash",
  title: { en: "The Nash bargaining solution in the review-day example", zh: "评审日例子上的 Nash 讨价还价解" },
  labels,
  params,
  update: (p, key) => {
    const q = p as NashParams;
    if (key === "d2") return clampD(q, "d2");
    return clampD(q, "d1");
  },
  render: (st, lang) => render(st as State<NashParams>, lang),
  describe: (st, lang) => describe(st as State<NashParams>, lang),
  pointer(p, e) {
    if (e.phase === "up" || e.target !== "plot" || !e.data) return null;
    const q = p as NashParams;
    return clampD({ ...q, d1: e.data.x, d2: e.data.y / scaleOf(q) }, "d1");
  },
  hint: { en: "Drag the point d, or use the two sliders, to move the disagreement point.", zh: "拖动点 d，或拖动两个滑块，移动谈判破裂点。" },
  snapshots: {
    better: (p) => ({ ...p, d2: 5 }),
    vertex: (p) => ({ ...p, d2: 6 }),
    ks: (p) => ({ ...p, compare: "ks" }),
    ksCapped: (p) => ({ ...p, compare: "ks", set: "capped" }),
    E: (p) => ({ ...p, compare: "E" }),
    unitsE: (p) => ({ ...p, compare: "E", units: "2" }),
    dict: (p) => ({ ...p, compare: "dict" }),
  },
});
