// The error identity of the mechanisms chapter (thm-mc-identity). Five
// estimates of a migration's duration and the true duration sit on one number
// line; the mean is the group's estimate. Below, one bar of length "average
// individual squared error", on a fixed scale, is split into the squared error
// of the mean (left segment) and the variance of the estimates (right). The mean itself is
// the ink triangle on the line: an average nobody decided, so it is not framed in seal red.
// The reader drags an estimate on the line (or uses its slider), moves the
// truth, or shifts every estimate by a day with the buttons (disabled when an
// estimate would leave the axis): a shared shift
// leaves the variance alone and moves all of its effect into the mean's error.
// The default is the chapter's Moot example: 14, 8, 10, 9, 11 days, truth 10
// (constructed). Every number comes from src/sim/crowd.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { linear } from "bookkit/figures/lib/scale.ts";
import { fixed, tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { truthLine } from "./lib/marks.ts";
import { MOOT_ESTIMATES, MOOT_TRUTH, parts } from "../sim/crowd.ts";

type Lang = "en" | "zh";
const LO = 0, HI = 24, N = 5, BAR_MAX = 12;

const labels = {
  zh: {
    eq: "平均的平方误差 {c} = 个人平方误差的平均 {i} − 估计的方差 {d}",
    mean: "平均 {m}", truth: "真值 {t}", days: "天",
    barI: "个人平方误差的平均 {i}", barC: "平均的平方误差 {c}", barD: "估计的方差 {d}",
    note: "{k} 人的估计比平均离真值更远。",
    describe: "五个估计 {xs} 天，真值 {t} 天，平均 {m} 天。平均的平方误差 {c}，个人平方误差的平均 {i}，估计的方差 {d}；{c} = {i} − {d}。{k} 人的估计比平均离真值更远。",
  },
  en: {
    eq: "Squared error of the average {c} = average individual squared error {i} − variance of the estimates {d}",
    mean: "average {m}", truth: "true value {t}", days: "days",
    barI: "average individual squared error {i}", barC: "squared error of the average {c}", barD: "variance of the estimates {d}",
    note: "{k} of the estimates {k:is/are} farther from the true value than the average.",
    describe: "Five estimates {xs} days, true value {t} days, average {m} days. Squared error of the average {c}, average individual squared error {i}, variance {d}; {c} = {i} − {d}. {k} of the estimates {k:is/are} farther from the true value than the average.",
  },
};

const est = (i: number, d: number) => ({
  kind: "range", label: { en: `Estimate ${i}`, zh: `估计 ${i}` }, min: LO, max: HI, step: 0.5, default: d, unit: { en: "days", zh: "天" },
}) as const;

const params = {
  x1: est(1, MOOT_ESTIMATES[0]),
  x2: est(2, MOOT_ESTIMATES[1]),
  x3: est(3, MOOT_ESTIMATES[2]),
  x4: est(4, MOOT_ESTIMATES[3]),
  x5: est(5, MOOT_ESTIMATES[4]),
  truth: { kind: "range", label: { en: "True duration", zh: "真实的天数" }, min: LO, max: HI, step: 0.5, default: MOOT_TRUTH, unit: { en: "days", zh: "天" } },
  // the estimate a drag on the line moves (set by the pointer only)
  sel: { kind: "range", label: { en: "Dragged estimate", zh: "拖动的估计" }, min: 1, max: N, step: 1, default: 1, control: false },
} as const;

export type ErrorParams = { x1: number; x2: number; x3: number; x4: number; x5: number; truth: number; sel: number };
type L = typeof labels.zh;
const lab = (lang: Lang): L => labels[lang] ?? labels.en;
const KEYS = ["x1", "x2", "x3", "x4", "x5"] as const;

export const estimates = (p: ErrorParams): number[] => KEYS.map((k) => p[k]);

export function facts(p: ErrorParams) {
  const xs = estimates(p);
  const pt = parts(xs, p.truth);
  const farther = xs.filter((x) => Math.abs(x - p.truth) > Math.abs(pt.mean - p.truth) + 1e-12).length;
  return { xs, ...pt, farther };
}

const num = (v: number) => fixed(v, 2);
const day = (v: number) => (Number.isInteger(v) ? String(v) : fixed(v, 1));

function describe(st: State<ErrorParams>, lang: Lang): string {
  const L = lab(lang), f = facts(st.p);
  return tpl(L.describe, {
    xs: f.xs.map(day).join(lang === "zh" ? "、" : ", "), t: day(st.p.truth), m: fixed(f.mean, 2),
    c: num(f.crowd), i: num(f.individual), d: num(f.diversity), k: f.farther,
  });
}

// The number line's layout, shared by render and pointer.
function lineFrame(W: number) {
  const left = 22, right = W - 22;
  return { x: linear([LO, HI], [left, right]), left, right };
}

function render(st: State<ErrorParams>, lang: Lang): string {
  const p = st.p, L = lab(lang), f = facts(p);
  const W = st.w, narrow = W < 480;
  const out: string[] = [];

  let y = 18;
  for (const ln of wrapText(tpl(L.eq, { c: num(f.crowd), i: num(f.individual), d: num(f.diversity) }), W - 24, TYPE.label)) {
    out.push(text(12, y, ln, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" }));
    y += 18;
  }
  // the note wraps on a narrow screen; one line keeps the old spacing
  for (const ln of wrapText(tpl(L.note, { k: f.farther }), W - 24, TYPE.small)) {
    out.push(text(12, y, ln, { "font-size": TYPE.small, class: "fig-t-muted" }));
    y += 14;
  }
  y -= 2;
  // a band of its own for the labels of the truth and the mean (two rows when
  // they are close), so that they never sit on the stacked circles
  const bandY = y + 6;
  y += 30;

  // The number line: ticks every 2 days, the five estimates stacked where their
  // circles would touch (on a narrow screen one day is only a few pixels), the
  // mean as an ink triangle, the truth as a dashed green line. The line moves down
  // when a stack is more than two circles high.
  const lf = lineFrame(W);
  const levels: number[] = new Array(f.xs.length).fill(0);
  const placed: { cx: number; level: number }[] = [];
  f.xs.map((_, i) => i).sort((a, b) => f.xs[a] - f.xs[b] || a - b).forEach((i) => {
    const cx = lf.x(f.xs[i]);
    let level = 0;
    while (placed.some((q) => q.level === level && Math.abs(q.cx - cx) < 20)) level++;
    placed.push({ cx, level });
    levels[i] = level;
  });
  const axisY = y + 74 + Math.max(0, Math.max(...levels) - 1) * 20;
  out.push(el("line", { x1: lf.left, x2: lf.right, y1: axisY, y2: axisY, stroke: C.rule, "stroke-width": 1.2 }));
  for (let v = LO; v <= HI; v += 2) {
    out.push(el("line", { x1: lf.x(v), x2: lf.x(v), y1: axisY, y2: axisY + 4, stroke: C.ink3 }));
    if (!narrow || v % 4 === 0) out.push(text(lf.x(v), axisY + 17, String(v), { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted fig-t-num" }));
  }
  out.push(text(lf.right, axisY + 32, L.days, { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
  // truth
  out.push(truthLine(lf.x(p.truth), bandY + 18, lf.x(p.truth), axisY, 2));
  // mean
  const mx = lf.x(f.mean);
  out.push(el("path", { d: `M${mx - 7},${axisY + 1} L${mx + 7},${axisY + 1} L${mx},${axisY - 11} Z`, fill: C.ink }));
  // estimates: stacked dots
  f.xs.forEach((x, i) => {
    const cy = axisY - 24 - levels[i] * 20;
    const cx = lf.x(x);
    out.push(el("line", { x1: cx, x2: cx, y1: cy + 8, y2: axisY - 12, stroke: C.ink3, "stroke-width": 1 }));
    out.push(el("circle", { cx, cy, r: 9, fill: C.panel, stroke: i + 1 === p.sel ? C.ink : C.ink2, "stroke-width": i + 1 === p.sel ? 2.2 : 1.4 }));
    out.push(text(cx, cy + 4, String(i + 1), { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-strong" }));
  });
  // labels of the mean and the truth, above the line, kept apart
  const labs = [
    { x: lf.x(p.truth), s: tpl(L.truth, { t: day(p.truth) }), cls: "fig-t-strong", fill: R.truth },
    { x: mx, s: tpl(L.mean, { m: fixed(f.mean, 1) }), cls: "fig-t-strong", fill: C.ink },
  ].sort((a, b) => a.x - b.x);
  const ly = [bandY, bandY];
  if (Math.abs(labs[1].x - labs[0].x) < 80) ly[1] = bandY + 14;
  labs.forEach((l, j) => {
    const anchor = l.x < lf.left + 40 ? "start" : l.x > lf.right - 40 ? "end" : "middle";
    out.push(text(l.x, ly[j], l.s, { "font-size": TYPE.small, "text-anchor": anchor, fill: l.fill, class: `${l.cls} fig-t-halo` }));
  });
  // a transparent strip over the line and the dots: a press moves the
  // nearest estimate to the pointer, and a drag keeps moving that one
  const map = [lf.left, lf.right, LO, HI, axisY + 10, y + 6, 0, 1].join(",");
  out.push(el("rect", { x: lf.left - 10, y: y + 6, width: lf.right - lf.left + 20, height: axisY - y + 4, fill: "transparent", "data-fig-hit": "line", "data-fig-map": map, style: "cursor:ew-resize" }));

  // The bar: average individual error = crowd error + variance.
  y = axisY + 48;
  // A fixed scale, so that a shared shift visibly lengthens the bar (the
  // default's 4.40 becomes 10.00 after two days); a mean individual error
  // past BAR_MAX / 1.08 rescales it.
  const scaleMax = Math.max(BAR_MAX, f.individual * 1.08);
  const bx = linear([0, scaleMax], [12, W - 12]);
  const bh = 18;
  out.push(el("rect", { x: bx(0), y, width: bx(f.crowd) - bx(0), height: bh, fill: C.ink }));
  out.push(el("rect", { x: bx(f.crowd), y, width: bx(f.individual) - bx(f.crowd), height: bh, fill: C.ink3, "fill-opacity": 0.45 }));
  out.push(el("rect", { x: bx(0), y, width: bx(f.individual) - bx(0), height: bh, fill: "none", stroke: C.ink, "stroke-width": 1.2 }));
  y += bh + 16;
  const rows = [
    { s: tpl(L.barI, { i: num(f.individual) }), sw: el("rect", { x: 12, y: 0, width: 14, height: 10, fill: "none", stroke: C.ink, "stroke-width": 1.2 }) },
    { s: tpl(L.barC, { c: num(f.crowd) }), sw: el("rect", { x: 12, y: 0, width: 14, height: 10, fill: C.ink }) },
    { s: tpl(L.barD, { d: num(f.diversity) }), sw: el("rect", { x: 12, y: 0, width: 14, height: 10, fill: C.ink3, "fill-opacity": 0.45 }) },
  ];
  const perRow = narrow ? 1 : 3;
  const colW = (W - 24) / perRow;
  rows.forEach((r, j) => {
    const cx = 12 + (j % perRow) * colW, cy = y + Math.floor(j / perRow) * 18;
    out.push(g({ transform: `translate(${cx - 12},${cy - 9})` }, r.sw));
    out.push(text(cx + 20, cy, r.s, { "font-size": TYPE.small, class: "fig-t-muted fig-t-num" }));
  });
  y += Math.ceil(rows.length / perRow) * 18;
  return svg(W, y + 4, describe(st, lang), ...out);
}

const clamp = (v: number) => Math.min(HI, Math.max(LO, Math.round(v * 2) / 2));
// The buttons move every estimate by the same amount; when one would leave the
// axis the button is disabled rather than clamping it (clamping one estimate
// would change the variance).
const canShift = (p: ErrorParams, d: number) => KEYS.every((k) => p[k] + d >= LO && p[k] + d <= HI);
const shift = (p: ErrorParams, d: number): ErrorParams => {
  if (!canShift(p, d)) return p;
  const q = { ...p };
  for (const k of KEYS) q[k] = p[k] + d;
  return q;
};

export default defineFigure({
  name: "mc-error",
  title: { en: "The squared error of the average, split into two parts", zh: "平均的平方误差分成两部分" },
  labels,
  params,
  render: (st, lang) => render(st as State<ErrorParams>, lang),
  describe: (st, lang) => describe(st as State<ErrorParams>, lang),
  pointer(p, e) {
    const q = p as ErrorParams;
    if (e.phase === "up") return null;
    if (e.target !== "line" || !e.data) return null;
    const x = clamp(e.data.x);
    let i = q.sel;
    if (e.phase === "down" || e.phase === "click") {
      const xs = estimates(q);
      i = 1 + xs.reduce((best, v, j) => (Math.abs(v - x) < Math.abs(xs[best] - x) ? j : best), 0);
    }
    return { ...q, sel: i, [KEYS[i - 1]]: x };
  },
  actions: [
    { label: { en: "All +1 day", zh: "全部加 1 天" }, run: (p) => shift(p as ErrorParams, 1), enabled: (p) => canShift(p as ErrorParams, 1) },
    { label: { en: "All −1 day", zh: "全部减 1 天" }, run: (p) => shift(p as ErrorParams, -1), enabled: (p) => canShift(p as ErrorParams, -1) },
    {
      label: { en: "The chapter's example", zh: "本章的例子" },
      run: (p) => ({ ...p, x1: 14, x2: 8, x3: 10, x4: 9, x5: 11, truth: MOOT_TRUTH }),
    },
  ],
  hint: {
    en: "Drag an estimate along the line, or use the sliders; the buttons shift every estimate by a day.",
    zh: "沿数轴拖动一个估计，或者用滑块；按钮把所有估计一起移动一天。",
  },
  snapshots: {
    shared: (p) => shift(p as ErrorParams, 2),
    together: (p) => ({ ...p, x1: 12, x2: 12, x3: 12, x4: 12, x5: 12 }),
  },
});
