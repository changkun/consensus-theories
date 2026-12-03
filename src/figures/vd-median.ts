// Where two Byzantine values can push three ways of combining seven numbers,
// n = 7 and f = 2. Every correct process holds the same seven values (as
// after interactive consistency, or when the Byzantine processes send one
// value to everyone): five correct inputs and the two Byzantine values the
// reader places. The rules: the median (the second stage of Stolz and
// Wattenhofer's Theorem 14), one round of Dolev et al.'s function, and the
// plain mean. The brackets are the range of the correct inputs, which is what
// median validity allows when n = 3f + 1 and both Byzantine processes are
// present, and Melnyk and Wattenhofer's interval validity around the third
// smallest correct input.
//
// The axis covers 0 to 100, the region of the correct inputs; every rule's
// value stays in it for any slider position (the mean lies between 7.1 and
// 84.3). A Byzantine value off the axis is drawn at that end with its number,
// both in one cross when they lie off the same end. The rule markers are ink:
// the rows name the rules, so they need no option colours.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { intervalValid, lowerMedian, mean, roundFn, sortNum } from "../sim/approx.ts";
import { R } from "./lib/roles.ts";
import { cross as crossMark } from "./lib/marks.ts";

const cross = (x: number, y: number, s = 4) => crossMark(x, y, s, 1.8);

const PRESETS: Record<string, number[]> = { even: [10, 20, 30, 40, 50], skew: [10, 20, 30, 40, 90] };
const LO = -50, HI = 200; // the sliders
const AX0 = 0, AX1 = 100; // the axis
const F = 2;

const labels = {
  zh: {
    inputs: "七个值", range: "输入的范围", interval: "区间有效性",
    median: "中位数", round: "近似一致一轮", mean: "平均",
    legendIn: "正确进程的输入", legendByz: "拜占庭进程的值",
    head: "正确进程的输入是 {g}，两个拜占庭进程的值是 {b1} 和 {b2}。",
    says: "{rule}是 {x}，{where}。",
    inInterval: "在区间有效性的范围 [{c}, {d}] 内",
    inRange: "在输入的范围 [{a}, {b}] 内，不在区间有效性的范围 [{c}, {d}] 内",
    outside: "在输入的范围 [{a}, {b}] 之外",
    ruleMedian: "七个值的中位数", ruleRound: "近似一致一轮的函数值", ruleMean: "七个值的平均",
  },
  en: {
    inputs: "all seven", range: "input range", interval: "interval validity",
    median: "median", round: "one round", mean: "mean",
    legendIn: "correct processes' inputs", legendByz: "Byzantine values",
    head: "The correct inputs are {g}; the two Byzantine values are {b1} and {b2}.",
    says: "{rule} is {x}, {where}.",
    inInterval: "within the range of interval validity, [{c}, {d}]",
    inRange: "within the range of the inputs, [{a}, {b}], but outside the range of interval validity, [{c}, {d}]",
    outside: "outside the range of the inputs, [{a}, {b}]",
    ruleMedian: "The median of the seven values", ruleRound: "The value of one round of approximate agreement", ruleMean: "The mean of the seven values",
  },
};
type L = typeof labels.zh;
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k]));

const params = {
  preset: {
    kind: "choice", label: { en: "Correct inputs", zh: "正确进程的输入" }, default: "even", control: "buttons",
    options: [
      { value: "even", label: { en: "10, 20, 30, 40, 50", zh: "10、20、30、40、50" } },
      { value: "skew", label: { en: "10, 20, 30, 40, 90", zh: "10、20、30、40、90" } },
    ],
  },
  b1: { kind: "range", label: { en: "First Byzantine value", zh: "第一个拜占庭进程的值" }, min: LO, max: HI, step: 1, default: 150 },
  b2: { kind: "range", label: { en: "Second Byzantine value", zh: "第二个拜占庭进程的值" }, min: LO, max: HI, step: 1, default: 200 },
} as const;

type P = { preset: string; b1: number; b2: number };

export function outcomes(p: P) {
  const g = PRESETS[p.preset] ?? PRESETS.even;
  const all = [...g, p.b1, p.b2];
  return {
    g,
    range: [Math.min(...g), Math.max(...g)] as [number, number],
    interval: intervalValid(g, F, 3),
    median: lowerMedian(all),
    round: roundFn(all, F),
    mean: mean(all),
  };
}

const num = (x: number) => String(Number(x.toFixed(1))).replace("-", "−");

function where(L: L, x: number, o: ReturnType<typeof outcomes>): string {
  const v = { a: num(o.range[0]), b: num(o.range[1]), c: num(o.interval[0]), d: num(o.interval[1]) };
  if (x >= o.interval[0] && x <= o.interval[1]) return fill(L.inInterval, v);
  if (x >= o.range[0] && x <= o.range[1]) return fill(L.inRange, v);
  return fill(L.outside, v);
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const L = labels[lang] as L;
  const o = outcomes(st.p);
  const sep = lang === "zh" ? "、" : ", ";
  const parts = [
    fill(L.head, { g: sortNum(o.g).map(num).join(sep), b1: num(st.p.b1), b2: num(st.p.b2) }),
    fill(L.says, { rule: L.ruleMedian, x: num(o.median), where: where(L, o.median, o) }),
    fill(L.says, { rule: L.ruleRound, x: num(o.round), where: where(L, o.round, o) }),
    fill(L.says, { rule: L.ruleMean, x: num(o.mean), where: where(L, o.mean, o) }),
  ];
  return parts.join(lang === "zh" ? "" : " ");
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const L = labels[lang] as L;
  const p = st.p;
  const o = outcomes(p);
  const W = st.w;
  const narrow = W < 480;
  const padL = narrow ? 6 : 10;
  const rowNames = [L.inputs, L.range, L.interval, L.median, L.round, L.mean];
  const labW = Math.max(...rowNames.map((s) => labelWidth(s, 6.3, 11))) + 12;
  const edge = narrow ? 40 : 44; // room at each end for Byzantine values off the axis
  const x0 = (narrow ? padL : padL + labW + 8) + edge, x1 = W - padL - edge;
  const X = (v: number) => x0 + ((v - AX0) / (AX1 - AX0)) * (x1 - x0);
  const sepNum = lang === "zh" ? "、" : ", ";
  const parts: string[] = [];
  const halo = { stroke: C.paper, "stroke-width": 3, "paint-order": "stroke" };
  // A row's name and a value's label sit on a box of the background, so a guide line does
  // not show between their letters (the English row names are long enough to reach the
  // dashed line at 330 px).
  const backing = (x: number, y: number, str: string, anchor: "start" | "middle" | "end") => {
    const lw = labelWidth(str, 6.3, 11), left = anchor === "start" ? x : anchor === "end" ? x - lw : x - lw / 2;
    parts.push(el("rect", { x: left - 2, y: y - 9, width: lw + 4, height: 12, fill: C.paper }));
  };

  // Legend.
  let y = 16, lx = padL;
  for (const [kind, s] of [["dot", L.legendIn], ["cross", L.legendByz]] as const) {
    const wItem = 16 + labelWidth(s, 6.3, 11) + 14;
    if (lx + wItem > W - padL) { lx = padL; y += 16; }
    if (kind === "dot") parts.push(el("circle", { cx: lx + 5, cy: y - 4, r: 4.5, fill: C.ink }));
    else parts.push(cross(lx + 5, y - 4, 3.5));
    parts.push(text(lx + 15, y, s, { "font-size": TYPE.small, fill: C.ink2 }));
    lx += wItem;
  }

  const rowH = narrow ? 40 : 30;
  const top = y + (narrow ? 46 : 24);
  const yRow = (k: number) => top + k * rowH + (k === 0 ? 0 : 10);
  const rowLabel = (k: number) => {
    const yy = yRow(k);
    backing(padL, narrow ? yy - 13 : yy + 4, rowNames[k], "start");
    parts.push(text(padL, narrow ? yy - 13 : yy + 4, rowNames[k], { "font-size": TYPE.small, fill: C.ink2, ...halo }));
  };

  // Vertical guides: the inputs' range (dashed) and interval validity (solid), across the rule rows.
  const yG0 = yRow(1) - 8, yG1 = yRow(5) + 10;
  for (const v of o.range) parts.push(el("line", { x1: X(v), x2: X(v), y1: yG0, y2: yG1, stroke: C.ink3, "stroke-dasharray": "3 2", "stroke-width": 1.1 }));
  for (const v of o.interval) parts.push(el("line", { x1: X(v), x2: X(v), y1: yRow(2) - 8, y2: yG1, stroke: C.ink2, "stroke-width": 1.1 }));

  // Row 0: the seven values.
  rowLabel(0);
  const y0 = yRow(0);
  parts.push(el("line", { x1: x0 - edge, x2: x1 + edge, y1: y0, y2: y0, stroke: C.grid }));
  const g = sortNum(o.g);
  let lastRight = -Infinity, flip = false;
  for (const v of g) {
    const x = X(v);
    parts.push(el("circle", { cx: x, cy: y0, r: 4.5, fill: C.ink }));
    const s = num(v), lw = labelWidth(s, 6.3, 11);
    flip = x - lw / 2 < lastRight + 2 ? !flip : false;
    parts.push(text(x, flip ? y0 - 21 : y0 - 9, s, { "font-size": TYPE.small, fill: C.ink, "text-anchor": "middle", class: "fig-t-num", ...halo }));
    lastRight = x + lw / 2;
  }
  // Byzantine values: in place on the axis, or at the end they lie beyond.
  const bs = [p.b1, p.b2].sort((a, b) => a - b);
  const side = (v: number) => (v < AX0 ? -1 : v > AX1 ? 1 : 0);
  const marks: Array<{ x: number; s: string; anchor: string; lx: number }> = [];
  for (const sd of [-1, 1]) {
    const off = bs.filter((v) => side(v) === sd);
    if (off.length === 0) continue;
    const x = sd < 0 ? x0 - edge + 8 : x1 + edge - 8;
    marks.push({ x, s: off.map(num).join(sepNum), anchor: sd < 0 ? "start" : "end", lx: sd < 0 ? x0 - edge : x1 + edge });
  }
  for (const v of bs.filter((v) => side(v) === 0)) marks.push({ x: X(v), s: num(v), anchor: "middle", lx: X(v) });
  marks.sort((a, b) => a.x - b.x);
  let prevRight = -Infinity;
  for (const m of marks) {
    parts.push(cross(m.x, y0, 4));
    const lw = labelWidth(m.s, 6.3, 11);
    const left = m.anchor === "start" ? m.lx : m.anchor === "end" ? m.lx - lw : m.lx - lw / 2;
    const low = left < prevRight + 4;
    parts.push(text(m.lx, low ? y0 + 30 : y0 + 18, m.s, { "font-size": TYPE.small, fill: R.fault, "text-anchor": m.anchor, class: "fig-t-num", ...halo }));
    if (!low) prevRight = left + lw;
  }

  // Rows 1 and 2: the two brackets.
  const bracket = (k: number, a: number, b: number, color: string, dash?: string) => {
    const yy = yRow(k);
    parts.push(el("path", { d: `M${X(a)},${yy - 5}V${yy}H${X(b)}V${yy - 5}`, stroke: color, "stroke-width": 1.6, fill: "none", "stroke-dasharray": dash }));
    const s = `[${num(a)}, ${num(b)}]`;
    // Narrow: on the row label's line, at the right end; wide: under the bracket.
    if (narrow) backing(W - padL, yy - 13, s, "end");
    else backing((X(a) + X(b)) / 2, yy + 14, s, "middle");
    if (narrow) parts.push(text(W - padL, yy - 13, s, { "font-size": TYPE.small, fill: color, "text-anchor": "end", class: "fig-t-num", ...halo }));
    else parts.push(text((X(a) + X(b)) / 2, yy + 14, s, { "font-size": TYPE.small, fill: color, "text-anchor": "middle", class: "fig-t-num", ...halo }));
  };
  rowLabel(1); bracket(1, o.range[0], o.range[1], C.ink3, "3 2");
  rowLabel(2); bracket(2, o.interval[0], o.interval[1], C.ink);

  // Rows 3 to 5: where each rule lands.
  const rules: Array<[number, number]> = [[3, o.median], [4, o.round], [5, o.mean]];
  for (const [k, x] of rules) {
    rowLabel(k);
    const yy = yRow(k);
    parts.push(el("line", { x1: x0, x2: x1, y1: yy, y2: yy, stroke: C.grid }));
    const cx = X(x);
    parts.push(el("path", { d: `M${cx},${yy - 6}L${cx + 6},${yy}L${cx},${yy + 6}L${cx - 6},${yy}Z`, fill: C.ink, stroke: C.paper, "stroke-width": 1 }));
    const s = num(x), lw = labelWidth(s, 6.3, 11);
    const right = cx + 9 + lw <= x1 + 8;
    backing(right ? cx + 9 : cx - 9, yy + 4, s, right ? "start" : "end");
    parts.push(text(right ? cx + 9 : cx - 9, yy + 4, s, { "font-size": TYPE.small, fill: C.ink, "text-anchor": right ? "start" : "end", class: "fig-t-num", ...halo }));
  }

  // Axis.
  const ya = yRow(5) + 18;
  parts.push(el("line", { x1: x0, x2: x1, y1: ya, y2: ya, stroke: C.rule }));
  for (let v = AX0; v <= AX1; v += 20) {
    parts.push(el("line", { x1: X(v), x2: X(v), y1: ya, y2: ya + 4, stroke: C.rule }));
    parts.push(text(X(v), ya + 16, num(v), { "font-size": TYPE.small, fill: C.ink3, "text-anchor": "middle" }));
  }

  const lines = wrapText(describe(st, lang), W - 2 * padL, TYPE.small);
  let yt = ya + 38;
  for (const s of lines) { parts.push(text(padL, yt, s, { "font-size": TYPE.small, fill: C.ink })); yt += 16; }
  return svg(W, yt, describe(st, lang), ...parts);
}

export default defineFigure({
  name: "vd-median",
  title: { en: "How far two Byzantine values can push the median, one round of approximate agreement, and the mean", zh: "两个拜占庭的值能把中位数、近似一致的一轮和平均推多远" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  actions: [
    { label: { en: "Both lowest", zh: "两个都放在最低处" }, run: (p) => ({ ...p, b1: LO, b2: LO }) },
    { label: { en: "Both highest", zh: "两个都放在最高处" }, run: (p) => ({ ...p, b1: HI, b2: HI }) },
    { label: { en: "One low, one high", zh: "一低一高" }, run: (p) => ({ ...p, b1: LO, b2: HI }) },
  ],
  snapshots: {
    skew: (p) => ({ ...p, preset: "skew" }),
    low: (p) => ({ ...p, b1: LO, b2: LO }),
    split: (p) => ({ ...p, b1: LO, b2: HI }),
  },
});
