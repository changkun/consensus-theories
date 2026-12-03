// The two people who lost each other, as a symmetric 2x2 coordination game.
// Left: the payoff table, with the pure Nash equilibria ringed. Right: the
// best responses in the unit square, 甲's (Alice's) probability of going to the station
// across and 乙's (Bob's) up; the solid line is 乙's best response, the dashed line 甲's,
// and the points where they meet are the equilibria. The reader edits the three
// payoffs; every number comes from src/sim/knowledge.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, linePath, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { bestResponse, indifferentEverywhere, mixedEquilibrium, payoff, pureEquilibria, type Game, type Pick } from "../sim/knowledge.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    row: "甲", col: "乙", X: "车站 X", Y: "广场 Y", go: "去",
    brB: "乙的最优反应", brA: "甲的最优反应", eq: "均衡", cell: "圈出的格子：纯策略均衡",
    axisX: "横轴：甲去车站的概率", axisY: "纵轴：乙去车站的概率",
    pure: "纯策略均衡：{list}。", pureNone: "没有纯策略均衡。",
    mixed: "混合均衡：两人各以 s* = {s} 的概率去车站，碰上的概率是 {m}，每人的期望收益是 {e}。",
    noMixed: "x − z = {a}，y − z = {c}，两者不是同号的非零数，所以没有混合均衡。",
    all: "三个收益相等：去哪里都一样，每一组策略都是均衡，整个方块都是交点。",
    overlap: "有两个收益相等，两条最优反应线有一段重合，重合处（加粗的一段）的每一点都是均衡。",
    describe: "收益 x = {x}，y = {y}，z = {z}。{pure}{mixed}",
    sep: "，",
  },
  en: {
    row: "Alice", col: "Bob", X: "station X", Y: "square Y", go: " goes to",
    brB: "Bob's best response", brA: "Alice's best response", eq: "equilibrium", cell: "ringed cells: pure equilibria",
    axisX: "horizontal axis: probability Alice goes to the station", axisY: "vertical axis: probability Bob goes to the station",
    pure: "Pure equilibria: {list}. ", pureNone: "No pure equilibrium. ",
    mixed: "Mixed equilibrium: each goes to the station with probability s* = {s}; they meet with probability {m}, and each one's expected payoff is {e}.",
    noMixed: "x − z = {a} and y − z = {c} are not both positive or both negative, so there is no mixed equilibrium.",
    all: "All three payoffs are equal: every choice is as good as any other, every pair of strategies is an equilibrium, and the two best responses meet everywhere in the square.",
    overlap: "Two payoffs are equal, so the best-response lines share a stretch, drawn thick; every point on it is an equilibrium.",
    describe: "Payoffs x = {x}, y = {y}, z = {z}. {pure}{mixed}",
    sep: ", ",
  },
};

const params = {
  x: { kind: "range", label: { en: "Both at the station x", zh: "都去车站 x" }, min: -3, max: 3, default: 1, step: 1 },
  y: { kind: "range", label: { en: "Both at the square y", zh: "都去广场 y" }, min: -3, max: 3, default: 1, step: 1 },
  z: { kind: "range", label: { en: "Missed each other z", zh: "没有碰上 z" }, min: -3, max: 3, default: 0, step: 1 },
} as const;

type P = { x: number; y: number; z: number };

const num = (v: number): string => (v < 0 ? `−${-v}` : String(v));

function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** A fraction n / d in lowest terms, with the sign in front. */
function frac(n: number, d: number): string {
  if (d < 0) { n = -n; d = -d; }
  const k = gcd(n, d);
  n /= k; d /= k;
  return d === 1 ? num(n) : `${num(n)}/${d}`;
}

/** The mixed equilibrium as exact fractions: s*, the meeting probability, the expected payoff. */
function mixedExact(gm: Game): { s: string; m: string; e: string } | null {
  if (mixedEquilibrium(gm) === null) return null;
  const a = gm.x - gm.z, c = gm.y - gm.z, t = a + c;
  return { s: frac(c, t), m: frac(a * a + c * c, t * t), e: frac(c * c * gm.x + a * a * gm.y + 2 * a * c * gm.z, t * t) };
}

/** Exactly one of x − z and z − y is zero, with the sign that makes the two best-response lines coincide on a stretch. */
const sharedStretch = (gm: Game): boolean => {
  const d0 = gm.z - gm.y, d1 = gm.x - gm.z;
  return (d0 === 0 && d1 < 0) || (d1 === 0 && d0 > 0);
};

const pairLabel = (pr: [Pick, Pick]) => `（${pr[0]}，${pr[1]}）`;
const pairLabelEn = (pr: [Pick, Pick]) => `(${pr[0]}, ${pr[1]})`;

function verdict(p: P, lang: Lang): { pure: string; mixed: string } {
  const L = labels[lang] ?? labels.en;
  const gm: Game = p;
  const eqs = pureEquilibria(gm);
  const list = eqs.map(lang === "zh" ? pairLabel : pairLabelEn).join(lang === "zh" ? "、" : ", ");
  const pure = eqs.length ? tpl(L.pure, { list }) : L.pureNone;
  if (indifferentEverywhere(gm)) return { pure, mixed: L.all };
  const mx = mixedExact(gm);
  let mixed = mx ? tpl(L.mixed, mx) : tpl(L.noMixed, { a: num(gm.x - gm.z), c: num(gm.y - gm.z) });
  if (sharedStretch(gm)) mixed += lang === "zh" ? L.overlap : ` ${L.overlap}`;
  return { pure, mixed };
}

function describe(st: State<P>, lang: Lang): string {
  const v = verdict(st.p, lang);
  return tpl((labels[lang] ?? labels.en).describe, { x: num(st.p.x), y: num(st.p.y), z: num(st.p.z), pure: v.pure, mixed: v.mixed });
}

function render(st: State<P>, lang: Lang): string {
  const p = st.p;
  const gm: Game = p;
  const L = labels[lang] ?? labels.en;
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 14 : 24;
  const out: string[] = [];

  // --- The payoff table.
  const hc = narrow ? 74 : 86, cw = narrow ? Math.min(96, (W - 2 * pad - hc) / 2) : 78, hr = 38, rh = 48;
  const mw = hc + 2 * cw;
  const mx0 = narrow ? (W - mw) / 2 : pad, my0 = narrow ? 8 : 30;
  const picks: Pick[] = ["X", "Y"];
  const color = (k: Pick) => (k === "X" ? R.a : R.b);
  const eqs = pureEquilibria(gm);
  const isEq = (r: Pick, c: Pick) => eqs.some(([a, b]) => a === r && b === c);
  picks.forEach((c, j) => {
    const cx = mx0 + hc + cw * (j + 0.5);
    out.push(text(cx, my0 + 15, `${L.col}${L.go}`, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink2 }));
    out.push(text(cx, my0 + 31, L[c], { "font-size": TYPE.body, "text-anchor": "middle", fill: color(c), class: "fig-t-strong" }));
  });
  picks.forEach((r, i) => {
    const cy = my0 + hr + rh * (i + 0.5);
    out.push(text(mx0 + 4, cy - 3, `${L.row}${L.go}`, { "font-size": TYPE.small, fill: C.ink2 }));
    out.push(text(mx0 + 4, cy + 13, L[r], { "font-size": TYPE.body, fill: color(r), class: "fig-t-strong" }));
    picks.forEach((c, j) => {
      const x = mx0 + hc + cw * j, y = my0 + hr + rh * i;
      out.push(el("rect", { x, y, width: cw, height: rh, fill: C.panel, stroke: C.rule, "stroke-width": 1 }));
      if (isEq(r, c)) out.push(el("rect", { x: x + 4, y: y + 4, width: cw - 8, height: rh - 8, rx: 6, fill: "none", stroke: R.mark, "stroke-width": 2.2 }));
      out.push(text(x + cw / 2, y + rh / 2 + 5, `${num(payoff(gm, r, c))}${L.sep}${num(payoff(gm, c, r))}`,
        { "font-size": TYPE.label, "text-anchor": "middle", fill: C.ink, class: "fig-t-num" }));
    });
  });
  const tableBottom = my0 + hr + 2 * rh;

  // --- Legend, under the table on a wide figure, under the square on a narrow one.
  const legend = (x: number, y: number): string[] => {
    const rows: string[] = [];
    rows.push(el("line", { x1: x, y1: y - 4, x2: x + 26, y2: y - 4, stroke: C.ink, "stroke-width": 2.2 }));
    rows.push(text(x + 34, y, L.brB, { "font-size": TYPE.small, fill: C.ink2 }));
    rows.push(el("line", { x1: x, y1: y + 16, x2: x + 26, y2: y + 16, stroke: C.ink2, "stroke-width": 2.2, "stroke-dasharray": "5 4" }));
    rows.push(text(x + 34, y + 20, L.brA, { "font-size": TYPE.small, fill: C.ink2 }));
    rows.push(el("circle", { cx: x + 13, cy: y + 36, r: 5, fill: R.mark }));
    rows.push(text(x + 34, y + 40, L.eq, { "font-size": TYPE.small, fill: C.ink2 }));
    rows.push(el("rect", { x: x + 4, y: y + 49, width: 18, height: 13, rx: 3, fill: "none", stroke: R.mark, "stroke-width": 2 }));
    rows.push(text(x + 34, y + 60, L.cell, { "font-size": TYPE.small, fill: C.ink2 }));
    return rows;
  };

  // --- The best-response square.
  const S = narrow ? Math.min(220, W - 2 * pad - 40) : Math.min(236, W - (pad + mw) - 96 - pad);
  const sx = narrow ? (W - S) / 2 + 10 : W - pad - S - 14;
  const sy = narrow ? tableBottom + 44 : 46;
  const X = (u: number) => sx + u * S, Y = (v: number) => sy + (1 - v) * S;
  out.push(text(sx - 28, sy - 14, L.axisY, { "font-size": TYPE.small, fill: C.ink2 }));
  out.push(text(sx + S, sy + S + 34, L.axisX, { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink2 }));
  out.push(el("rect", { x: sx, y: sy, width: S, height: S, fill: C.panel, stroke: C.rule, "stroke-width": 1 }));
  for (const u of [0.25, 0.5, 0.75]) {
    out.push(el("line", { x1: X(u), y1: sy, x2: X(u), y2: sy + S, stroke: C.grid, "stroke-width": 1 }));
    out.push(el("line", { x1: sx, y1: Y(u), x2: sx + S, y2: Y(u), stroke: C.grid, "stroke-width": 1 }));
  }
  for (const u of [0, 1]) {
    out.push(text(X(u), sy + S + 16, String(u), { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink3, class: "fig-t-num" }));
    out.push(text(sx - 8, Y(u) + 4, String(u), { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink3, class: "fig-t-num" }));
  }
  const br = bestResponse(gm);
  const s = mixedEquilibrium(gm);
  if (br === null) {
    // Indifferent everywhere: every point of the square is an equilibrium.
    out.push(el("rect", { x: sx, y: sy, width: S, height: S, fill: R.mark, opacity: 0.18 }));
  } else {
    const yi = br.map(([u, v]) => [X(u), Y(v)] as [number, number]);
    const jia = br.map(([u, v]) => [X(v), Y(u)] as [number, number]);
    if (sharedStretch(gm)) out.push(el("path", { d: linePath(yi), fill: "none", stroke: R.mark, "stroke-width": 8, opacity: 0.35, "stroke-linejoin": "round" }));
    out.push(el("path", { d: linePath(yi), fill: "none", stroke: C.ink, "stroke-width": 2.2, "stroke-linejoin": "round" }));
    out.push(el("path", { d: linePath(jia), fill: "none", stroke: C.ink2, "stroke-width": 2.2, "stroke-dasharray": "5 4", "stroke-linejoin": "round" }));
    if (s !== null) {
      out.push(text(X(s), sy + S + 16, "s*", { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink2, class: "fig-t-math" }));
    }
    // The equilibria: the pure ones at the corners, the mixed one on the diagonal.
    const dots: Array<[number, number, string]> = eqs.map(([a, b]) => [a === "X" ? 1 : 0, b === "X" ? 1 : 0, (lang === "zh" ? pairLabel : pairLabelEn)([a, b])]);
    if (s !== null) dots.push([s, s, "s*"]);
    for (const [u, v, lab] of dots) {
      out.push(el("circle", { cx: X(u), cy: Y(v), r: 5.5, fill: R.mark, stroke: C.paper, "stroke-width": 1.5 }));
      const inside = lab === "s*";
      const right = u < 0.5 || inside;
      out.push(text(X(u) + (right ? 9 : -9), Y(v) + (v > 0.5 ? 16 : -8), lab,
        { "font-size": TYPE.small, "text-anchor": right ? "start" : "end", fill: C.ink, class: inside ? "fig-t-halo fig-t-math" : "fig-t-halo" }));
    }
  }
  const squareBottom = sy + S + 34;

  // --- The verdict, across the whole width.
  let y = 0;
  if (narrow) {
    out.push(...legend(pad, squareBottom + 24));
    y = squareBottom + 24 + 60 + 26;
  } else {
    out.push(...legend(mx0, tableBottom + 30));
    y = Math.max(squareBottom, tableBottom + 30 + 60) + 28;
  }
  const v = verdict(p, lang);
  for (const part of [v.pure, v.mixed]) {
    for (const line of wrapText(part, W - 2 * pad, TYPE.body)) {
      out.push(text(pad, y, line, { "font-size": TYPE.body, fill: C.ink }));
      y += 18;
    }
  }
  return svg(W, y - 4, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "cv-game",
  title: { en: "The coordination game: payoffs and equilibria", zh: "协调博弈的收益与均衡" },
  labels,
  params,
  snapshots: {
    // Both would rather miss each other: the pure equilibria move to the other two corners.
    apart: (p) => ({ ...p, x: 1, y: 1, z: 2 }),
    // Indifferent everywhere.
    flat: (p) => ({ ...p, x: 0, y: 0, z: 0 }),
    // Two payoffs equal: the best-response lines share a stretch.
    shared: (p) => ({ ...p, x: 0, y: 1, z: 1 }),
    // The station is better whatever the other does.
    dominant: (p) => ({ ...p, x: 2, y: -1, z: 0 }),
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
