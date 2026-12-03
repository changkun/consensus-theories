// Winners' and losers' satisfaction with democracy relative to non-voters, as
// Nadeau et al.'s Model 2 gives it across V-Dem's electoral democracy index
// (src/sim/lg-gap.ts). Winners and losers are groups, not options, so both are
// in ink: winners a solid line with dots, losers a line in the shared mark dash
// with rings, each labelled at its left end; around each a band of one standard
// deviation of that group's effect across elections (a fill for winners, a
// hatching for losers). A grey strip marks the sample
// mean plus or minus one standard deviation (labelled above the plot, clear of
// the marker), a thin line marks the non-voters'
// level. The slider, or a click on the plot, moves a vertical marker; the
// segment between the two lines there is the gap, with its value. Nothing here
// is a decided value, so nothing is seal red.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, hatch, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { frame, frameAxes, hitArea } from "bookkit/figures/lib/plot.ts";
import { DOT_DASH, MARK_DASH } from "./lib/marks.ts";
import { NADEAU, X_RANGE, fixed, gapAt, loserAt, loserParity, spread, winnerAt } from "../sim/lg-gap.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    x: "选举民主指数", y: "相对不投票者的满意程度",
    winner: "赢家", loser: "输家", gap: "差距",
    band: "平均值 ± 1 个标准差", zero: "与不投票的人相同",
    lineW: "赢家（模型 2）", lineL: "输家（模型 2）",
    bandW: "赢家效应在选举间的 ±1 标准差", bandL: "输家效应在选举间的 ±1 标准差",
    describe: "选举民主指数为 {x} 时，赢家比不投票的人高 {w} 分，输家比不投票的人{lcmp} {l} 分，差距 {g} 分（0 到 3 分）。指数约 {p} 时输家与不投票的人持平。",
    above: "高", below: "低",
  },
  en: {
    x: "electoral democracy index", y: "satisfaction relative to abstainers",
    winner: "winners", loser: "losers", gap: "gap",
    band: "mean ± 1 SD", zero: "same as abstainers",
    lineW: "winners (Model 2)", lineL: "losers (Model 2)",
    bandW: "±1 SD of winners' effect across elections", bandL: "±1 SD of losers' effect across elections",
    describe: "At an electoral democracy index of {x}, winners are {w} points above abstainers and losers {l} points {lcmp} them, a gap of {g} points (scale 0 to 3). Losers match abstainers at an index of about {p}.",
    above: "above", below: "below",
  },
};

const params = {
  x: { kind: "range", label: { en: "Electoral democracy index", zh: "选举民主指数" }, min: 0.54, max: 1, default: 0.82, step: 0.01 },
} as const;

export type GapParams = { x: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const at = (p: GapParams) => clamp(Math.round(Number(p.x) * 100) / 100, X_RANGE[0], X_RANGE[1]);

function describe(st: State<GapParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const x = at(st.p);
  const l = loserAt(x);
  return tpl(L.describe, {
    x: x.toFixed(2), w: fixed(winnerAt(x)), l: fixed(Math.abs(l)), lcmp: l >= 0 ? L.above : L.below,
    g: fixed(gapAt(x)), p: fixed(loserParity(), 2),
  });
}

function render(st: State<GapParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const x = at(st.p);
  const W = st.w, narrow = W < 480;
  const pat = `${st.uid}-loser`;
  const out: string[] = [el("defs", {}, hatch(pat, C.ink3, 6, 1.2))];
  const fr = frame({ w: W, top: 30, left: 52, height: narrow ? 220 : 260, xDomain: [X_RANGE[0], X_RANGE[1]], yDomain: [-0.3, 0.7], xTitle: L.x, yTitle: L.y, yCount: 5 });
  // The sample mean plus or minus one SD.
  const m0 = fr.x(NADEAU.mean - NADEAU.sd), m1 = fr.x(NADEAU.mean + NADEAU.sd);
  out.push(el("rect", { x: m0, y: fr.top, width: m1 - m0, height: fr.bottom - fr.top, fill: C.ink3, opacity: 0.09 }));
  out.push(text((m0 + m1) / 2, fr.top - 9, L.band, { "font-size": TYPE.small, fill: C.ink2, "text-anchor": "middle" }));
  // Bands: one SD of each group's effect across elections.
  const xs: number[] = [];
  for (let v = X_RANGE[0]; v <= X_RANGE[1] + 1e-9; v += 0.02) xs.push(Math.min(v, X_RANGE[1]));
  const band = (f: (v: number) => number, sd: number) =>
    `M${xs.map((v) => `${fr.x(v)},${fr.y(f(v) + sd)}`).join("L")}L${[...xs].reverse().map((v) => `${fr.x(v)},${fr.y(f(v) - sd)}`).join("L")}Z`;
  out.push(el("path", { d: band(winnerAt, spread.winner), fill: C.ink3, opacity: 0.16 }));
  out.push(el("path", { d: band(loserAt, spread.loser), fill: `url(#${pat})`, opacity: 0.6 }));
  out.push(frameAxes(fr, { xTitle: L.x, yTitle: L.y, yCount: 5 }));
  // Non-voters' level.
  out.push(el("line", { x1: fr.left, x2: fr.right, y1: fr.y(0), y2: fr.y(0), stroke: C.ink2, "stroke-width": 1.2 }));
  out.push(text(fr.right - 4, fr.y(0) + 14, L.zero, { "font-size": TYPE.small, fill: C.ink2, "text-anchor": "end", class: "fig-t-halo" }));
  // The two lines, labelled at their left ends.
  // Winners and losers are groups, not options: one ink, told apart by the
  // line pattern and the marker (a dot for winners, a ring for losers).
  const line = (f: (v: number) => number, dash?: string) =>
    el("path", { d: `M${fr.x(X_RANGE[0])},${fr.y(f(X_RANGE[0]))}L${fr.x(X_RANGE[1])},${fr.y(f(X_RANGE[1]))}`, stroke: C.ink, "stroke-width": 2.5, fill: "none", "stroke-dasharray": dash });
  out.push(line(winnerAt), line(loserAt, MARK_DASH));
  const x0 = X_RANGE[0] + 0.01;
  out.push(text(fr.x(x0), fr.y(winnerAt(x0)) - 9, L.winner, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-halo" }));
  out.push(text(fr.x(x0), fr.y(loserAt(x0)) + 18, L.loser, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-halo" }));
  // The marker at the current index: the gap as a segment between the lines.
  const cx = fr.x(x), yw = fr.y(winnerAt(x)), yl = fr.y(loserAt(x));
  out.push(el("line", { x1: cx, x2: cx, y1: fr.top, y2: fr.bottom, stroke: C.ink3, "stroke-width": 1, "stroke-dasharray": DOT_DASH }));
  out.push(el("line", { x1: cx, x2: cx, y1: yw, y2: yl, stroke: C.ink, "stroke-width": 2.5 }));
  out.push(el("circle", { cx, cy: yw, r: 4.5, fill: C.ink, stroke: C.paper, "stroke-width": 1.5 }));
  out.push(el("circle", { cx, cy: yl, r: 4.2, fill: C.paper, stroke: C.ink, "stroke-width": 2 }));
  const gl = `${L.gap} ${fixed(gapAt(x))}`;
  const right = cx + 8 + labelWidth(gl) < fr.right;
  out.push(text(right ? cx + 8 : cx - 8, (yw + yl) / 2 + 4, gl, { "font-size": TYPE.small, fill: C.ink, "text-anchor": right ? "start" : "end", class: "fig-t-halo" }));
  out.push(hitArea(fr));
  // Legend.
  let y = fr.bottom + 46;
  const items: Array<[string, string]> = [
    [el("line", { x1: 0, x2: 18, y1: -3, y2: -3, stroke: C.ink, "stroke-width": 2.5 }) + el("circle", { cx: 9, cy: -3, r: 3.6, fill: C.ink }), L.lineW],
    [el("line", { x1: 0, x2: 18, y1: -3, y2: -3, stroke: C.ink, "stroke-width": 2.5, "stroke-dasharray": MARK_DASH }) + el("circle", { cx: 9, cy: -3, r: 3.4, fill: C.paper, stroke: C.ink, "stroke-width": 1.6 }), L.lineL],
    [el("rect", { x: 0, y: -9, width: 18, height: 12, fill: C.ink3, opacity: 0.3 }), L.bandW],
    [el("rect", { x: 0, y: -9, width: 18, height: 12, fill: `url(#${pat})`, stroke: C.ink3, "stroke-width": 1 }), L.bandL],
  ];
  let lx = 12;
  for (const [sw, name] of items) {
    const tw = labelWidth(name) + 34;
    if (lx + tw > W - 12 && lx > 12) { lx = 12; y += 18; }
    out.push(el("g", { transform: `translate(${lx},${y})` }, sw), text(lx + 24, y + 1, name, { "font-size": TYPE.small, class: "fig-t-muted" }));
    lx += tw;
  }
  y += 28;
  for (const ln of wrapText(describe(st, lang), W - 24, TYPE.body)) { out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink })); y += 18; }
  return svg(W, y + 4, describe(st, lang), ...out);
}

export default defineFigure({
  name: "lg-gap",
  title: { en: "The winner-loser gap across the quality of electoral democracy", zh: "赢家与输家的差距随选举民主质量的变化" },
  labels,
  params,
  update: (p) => ({ ...(p as GapParams), x: at(p as GapParams) }),
  render: (st, lang) => render(st as State<GapParams>, lang),
  describe: (st, lang) => describe(st as State<GapParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || e.target !== "plot" || !e.data) return null;
    return { ...(p as GapParams), x: at({ x: e.data.x }) };
  },
  hint: { en: "Move the slider, or click the plot, to read the three values at an index.", zh: "拖动滑块或点击图，读出某个指数上的三个数。" },
  snapshots: {
    "mean-minus-sd": (p) => ({ ...p, x: 0.68 }),
    "mean-plus-sd": (p) => ({ ...p, x: 0.96 }),
  },
});
