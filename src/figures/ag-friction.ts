// The threshold model of attention (src/sim/friction.ts): normal signals go in,
// the system responds partially below a threshold and releases the
// accumulated pressure above it. Top: the first periods of a run, signals and
// responses. Bottom: the distribution of 100,000 responses against a normal
// distribution with the same standard deviation, with the kurtosis.
//
// Marks (lib/marks.ts): nothing here is an option, so the figure is in the ink
// tones: the signal a pale grey, the response in ink (paler in the histogram,
// so that the normal curve reads over it), the normal curve in the shared mark
// dash.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { frame, frameAxes, curve } from "bookkit/figures/lib/plot.ts";
import { normalPdf } from "bookkit/figures/lib/stats.ts";
import { keyRow, MARK_DASH } from "./lib/marks.ts";
import { histogram, kurtosis, shareWithin, simulate, standardDeviation, type Trace } from "../sim/friction.ts";

type Lang = "en" | "zh";
const SIGNAL_OPACITY = 0.45, HIST_OPACITY = 0.5;

const labels = {
  zh: {
    series: "前 {n} 期：输入的信号与系统的反应", signal: "信号", response: "反应", crossed: "越过阈值",
    dist: "{n} 期反应的分布：横轴以标准差为单位，纵轴是密度", normal: "同标准差的正态分布", sd: "标准差",
    stats: "峰度 {k}（正态分布为 3）。离 0 不到 0.1 个标准差的反应占 {near}（正态 8.0%）；超过 3 个标准差的占 {far}（正态 0.27%）。",
    describe: "阈值 C = {c}，阈值以下的反应比例 λ = {l}{blow}。{stats}",
    blowOn: "，累积压力可以平息",
  },
  en: {
    series: "First {n} periods: input signals and responses", signal: "signal", response: "response", crossed: "threshold crossed",
    dist: "Distribution of {n} responses: standard deviations across, density up", normal: "normal, same standard deviation", sd: "standard deviations",
    stats: "Kurtosis {k} (3 for a normal distribution). Responses within 0.1 standard deviations of 0: {near} (normal 8.0%); beyond 3: {far} (normal 0.27%).",
    describe: "Threshold C = {c}, sub-threshold response λ = {l}{blow}. {stats}",
    blowOn: ", pressure may blow over",
  },
};

const params = {
  threshold: { kind: "range", label: { en: "Threshold C", zh: "阈值 C" }, min: 0, max: 4, step: 0.5, default: 3 },
  leakage: { kind: "range", label: { en: "Sub-threshold response λ", zh: "阈值以下的反应比例 λ" }, min: 0, max: 1, step: 0.1, default: 0.4 },
  blowOver: { kind: "toggle", label: { en: "Pressure may blow over", zh: "累积压力可以平息" }, default: false },
  seed: { kind: "range", label: { en: "Seed", zh: "随机种子" }, min: 1, max: 5, step: 1, default: 1, control: false },
} as const;

type P = { threshold: number; leakage: number; blowOver: boolean; seed: number };

const N = 100_000, LO = -5, HI = 5, BINS = 40;
interface Computed { t: Trace; sd: number; k: number; near: number; far: number; hist: number[] }
const cache = new Map<string, Computed>();
function compute(p: P): Computed {
  const key = `${p.threshold}/${p.leakage}/${p.blowOver}/${p.seed}`;
  let c = cache.get(key);
  if (!c) {
    const t = simulate({ threshold: p.threshold, leakage: p.leakage, blowOver: p.blowOver }, p.seed, N);
    const sd = standardDeviation(t.response);
    const z = t.response.map((x) => x / sd);
    c = { t, sd, k: kurtosis(t.response), near: shareWithin(z, 0.1), far: z.filter((x) => Math.abs(x) > 3).length / N, hist: histogram(z, LO, HI, BINS) };
    if (cache.size > 40) cache.clear();
    cache.set(key, c);
  }
  return c;
}

const pct1 = (x: number) => `${(Math.round(x * 1000) / 10).toFixed(1)}%`;
const pct2 = (x: number) => `${(Math.round(x * 10000) / 100).toFixed(2)}%`;

function statsText(c: Computed, lang: Lang) {
  const L = labels[lang] ?? labels.en;
  return tpl(L.stats, { k: (Math.round(c.k * 10) / 10).toFixed(1), near: pct1(c.near), far: pct2(c.far) });
}

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, c = compute(p);
  return tpl(L.describe, { c: p.threshold, l: p.leakage, blow: p.blowOver ? L.blowOn : "", stats: statsText(c, lang) });
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, W = st.w, narrow = W < 480;
  const c = compute(p);
  const out: string[] = [];
  const pad = narrow ? 6 : 12;

  // Panel 1: the first periods, signal and response as bars around zero; fewer
  // periods on a phone, so that the two bars of a period stay apart.
  const WINDOW = narrow ? 60 : 120;
  out.push(text(pad, 16, tpl(L.series, { n: WINDOW }), { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink }));
  const bar = (color: string, opacity: number) => (x: number, y: number) => el("rect", { x, y: y - 6, width: 18, height: 10, fill: color, opacity, rx: 2 });
  const lg = keyRow(pad, 34, W - 2 * pad, [
    { label: L.signal, swatch: bar(C.ink3, SIGNAL_OPACITY) },
    { label: L.response, swatch: bar(C.ink, 1) },
    { label: L.crossed, swatch: (x, y) => el("circle", { cx: x + 9, cy: y - 1, r: 2.4, fill: C.ink }) },
  ]);
  out.push(lg.svg);
  const top1 = 34 + lg.height + 6, h1 = narrow ? 110 : 120;
  const win = c.t.response.slice(0, WINDOW), sig = c.t.signal.slice(0, WINDOW);
  const ymax = Math.max(3, Math.ceil(Math.max(...win.map(Math.abs), ...sig.map(Math.abs))));
  const f1 = frame({ w: W, top: top1, height: h1, yDomain: [-ymax, ymax], xDomain: [0, WINDOW], left: narrow ? 30 : 36, right: W - pad });
  out.push(frameAxes(f1, { xTicks: false, yCount: 4 }));
  const bw = (f1.right - f1.left) / WINDOW;
  const y0 = f1.y(0);
  for (let i = 0; i < WINDOW; i++) {
    const x = f1.left + i * bw;
    const ys = f1.y(sig[i]), yr = f1.y(win[i]);
    out.push(el("rect", { x: x + bw * 0.1, y: Math.min(ys, y0), width: bw * 0.35, height: Math.abs(ys - y0), fill: C.ink3, opacity: SIGNAL_OPACITY }));
    out.push(el("rect", { x: x + bw * 0.5, y: Math.min(yr, y0), width: bw * 0.4, height: Math.max(Math.abs(yr - y0), 0.5), fill: C.ink }));
    if (c.t.crossed[i]) out.push(el("circle", { cx: x + bw * 0.7, cy: Math.min(yr, y0) - 4 + (win[i] < 0 ? Math.abs(yr - y0) + 8 : 0), r: 2.4, fill: C.ink }));
  }
  out.push(el("line", { x1: f1.left, x2: f1.right, y1: y0, y2: y0, stroke: C.rule }));
  out.push(text(f1.left + 4, f1.bottom + 14, `1`, { "font-size": TYPE.small, class: "fig-t-muted" }));
  out.push(text(f1.right, f1.bottom + 14, String(WINDOW), { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));

  // Panel 2: the distribution against the normal.
  const distLines = wrapText(tpl(L.dist, { n: N.toLocaleString("en-US") }), W - 2 * pad, TYPE.body);
  const t2 = f1.bottom + 40;
  distLines.forEach((ln, k) => out.push(text(pad, t2 + k * 17, ln, { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink })));
  const top2 = t2 + (distLines.length - 1) * 17 + 18;
  const bwid = (HI - LO) / BINS;
  const dens = c.hist.map((k) => k / N / bwid);
  const ytop = Math.max(0.45, Math.max(...dens) * 1.08);
  const h2 = narrow ? 140 : 160;
  const f2 = frame({ w: W, top: top2, height: h2, yDomain: [0, ytop], xDomain: [LO, HI], xTitle: L.sd, left: narrow ? 30 : 36, right: W - pad });
  out.push(frameAxes(f2, { xTitle: L.sd, yCount: 3, yFormat: (v) => v.toFixed(1) }));
  for (let b = 0; b < BINS; b++) {
    const x0 = f2.x(LO + b * bwid), x1 = f2.x(LO + (b + 1) * bwid);
    if (dens[b] > 0) out.push(el("rect", { x: x0 + 0.5, y: f2.y(dens[b]), width: Math.max(x1 - x0 - 1, 0.5), height: f2.bottom - f2.y(dens[b]), fill: C.ink, opacity: HIST_OPACITY }));
  }
  const xs = Array.from({ length: 201 }, (_, i) => LO + (i * (HI - LO)) / 200);
  out.push(curve(f2, xs, xs.map((x) => normalPdf(x, 0, 1)), { stroke: C.ink, "stroke-dasharray": MARK_DASH, "stroke-width": 1.6 }));
  const lg2 = keyRow(f2.left, f2.bottom + 44, W - f2.left - pad, [
    { label: L.response, swatch: bar(C.ink, HIST_OPACITY) },
    { label: L.normal, color: C.ink, dash: MARK_DASH, width: 1.6 },
  ]);
  out.push(lg2.svg);
  let y = f2.bottom + 44 + lg2.height + 8;
  const lines = wrapText(statsText(c, lang), W - 2 * pad, TYPE.body);
  lines.forEach((ln, k) => out.push(text(pad, y + k * 17, ln, { "font-size": TYPE.body, fill: C.ink })));
  y += lines.length * 17;
  return svg(W, y, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "ag-friction",
  title: { en: "A threshold model of attention", zh: "带阈值的注意力模型" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    "no-friction": (p) => ({ ...p, leakage: 1 }),
    "low-threshold": (p) => ({ ...p, threshold: 1 }),
    gridlock: (p) => ({ ...p, leakage: 0 }),
  },
});
