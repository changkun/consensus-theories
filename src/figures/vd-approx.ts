// Approximate agreement with n = 4 and f = 1, round by round (algorithm S0 of
// Dolev et al.): three correct processes with inputs the reader sets, one
// Byzantine process that sends one value to the correct process holding the
// smallest value and another to the other two. Each row is a round: the dots
// are the correct processes' values, the shaded bar their range, the crosses
// what the Byzantine process sent in that round (at the edge, with the number,
// when it lies off the axis). The dashed lines mark the range of the inputs.
// The rule can be cut to the plain mean of the four values.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { lowTarget, runS0, width, type Round, type Setup } from "../sim/approx.ts";
import { R } from "./lib/roles.ts";
import { cross as crossMark } from "./lib/marks.ts";

const cross = (x: number, y: number, s = 4) => crossMark(x, y, s, 1.8);

const labels = {
  zh: {
    round: "第 {r} 轮", inputs: "输入", width: "宽度 {d}",
    legendVal: "正确进程的值", legendByz: "拜占庭进程发出的值", legendRange: "输入的范围",
    start: "三个正确进程的输入是 {vals}，宽度 {d}。",
    after: "第 {r} 轮后，三个正确进程的值是 {vals}，宽度 {d}{ratio}。",
    half: "，是上一轮宽度 {p} 的一半", part: "，是上一轮宽度 {p} 的 {q}", same: "，与上一轮相同", wider: "，比上一轮的 {p} 宽",
    inside: "都在输入的范围 [{lo}, {hi}] 内。",
    outside: "有值超出了输入的范围 [{lo}, {hi}]。",
    sent: "这一轮拜占庭进程给进程 {low} 发 {lo}，给另外两个进程发 {hi}。",
    sentSame: "这一轮拜占庭进程给三个进程都发 {lo}。",
    out: "超出输入的范围",
  },
  en: {
    round: "Round {r}", inputs: "Inputs", width: "diameter {d}",
    legendVal: "correct processes' values", legendByz: "values the Byzantine process sent", legendRange: "range of the inputs",
    start: "The inputs of the three correct processes are {vals}; diameter {d}.",
    after: "After round {r}, the three correct processes hold {vals}; diameter {d}{ratio}.",
    half: ", half the previous diameter {p}", part: ", {q} of the previous diameter {p}", same: ", the same as in the previous round", wider: ", larger than the previous {p}",
    inside: "All lie within the range of the inputs, [{lo}, {hi}].",
    outside: "Some lie outside the range of the inputs, [{lo}, {hi}].",
    sent: "In this round the Byzantine process sent {lo} to process {low} and {hi} to the other two.",
    sentSame: "In this round the Byzantine process sent {lo} to all three.",
    out: "outside the range of the inputs",
  },
};
type L = typeof labels.zh;
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k]));

const ROUNDS = 6;
const LO = 0, HI = 30;

const params = {
  x1: { kind: "range", label: { en: "Input of process 1", zh: "进程 1 的输入" }, min: LO, max: HI, step: 1, default: 10 },
  x2: { kind: "range", label: { en: "Input of process 2", zh: "进程 2 的输入" }, min: LO, max: HI, step: 1, default: 12 },
  x3: { kind: "range", label: { en: "Input of process 3", zh: "进程 3 的输入" }, min: LO, max: HI, step: 1, default: 18 },
  lo: { kind: "range", label: { en: "Byzantine value to the process with the smallest value", zh: "拜占庭进程发给值最小的进程" }, min: -1000, max: 1000, step: 1, default: -1000 },
  hi: { kind: "range", label: { en: "Byzantine value to the other two", zh: "拜占庭进程发给另外两个进程" }, min: -1000, max: 1000, step: 1, default: 1000 },
  rule: {
    kind: "choice", label: { en: "Each round", zh: "每一轮" }, default: "dolev", control: "buttons",
    options: [
      { value: "dolev", label: { en: "drop the smallest and the largest, average the rest", zh: "去掉最小和最大，平均其余的" } },
      { value: "mean", label: { en: "average all four (no trimming)", zh: "直接平均四个值（不去掉）" } },
    ],
  },
} as const;

type P = { x1: number; x2: number; x3: number; lo: number; hi: number; rule: string };

const setup = (p: P): Setup => ({ n: 4, f: 1, inputs: [p.x1, p.x2, p.x3], lo: p.lo, hi: p.hi, rule: p.rule === "mean" ? "mean" : "dolev" });
const cache = new Map<string, Round[]>();
function run(p: P): Round[] {
  const key = JSON.stringify(setup(p));
  let r = cache.get(key);
  if (!r) { r = runS0(setup(p), ROUNDS); cache.set(key, r); }
  return r;
}
const at = (t: number) => Math.max(0, Math.min(ROUNDS, Math.round(t)));

/** A number as the text prints it: at most three decimals, a true minus sign. */
export function num(x: number): string {
  const s = String(Number(x.toFixed(3)));
  return s.replace("-", "−");
}
/** How the width compares with the previous round's. */
function ratio(L: L, d: number, prev: number): string {
  if (prev === 0 || d === 0) return "";
  if (Math.abs(d - prev) < 1e-9) return L.same;
  if (d > prev) return fill(L.wider, { p: num(prev) });
  const q = d / prev;
  if (Math.abs(q - 0.5) < 1e-9) return fill(L.half, { p: num(prev) });
  for (let k = 3; k <= 12; k++) if (Math.abs(q - 1 / k) < 1e-9) return fill(L.part, { p: num(prev), q: `1/${k}` });
  return fill(L.part, { p: num(prev), q: num(q) });
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const L = labels[lang] as L;
  const rs = run(st.p);
  const r = at(st.t);
  const sep = lang === "zh" ? "、" : ", ";
  const vals = rs[r].values.map(num).join(sep);
  const lo = Math.min(st.p.x1, st.p.x2, st.p.x3), hi = Math.max(st.p.x1, st.p.x2, st.p.x3);
  if (r === 0) return fill(L.start, { vals, d: num(width(rs[0].values)) });
  const d = width(rs[r].values), prev = width(rs[r - 1].values);
  const rt = ratio(L, d, prev);
  const inside = rs[r].values.every((x) => x >= lo - 1e-9 && x <= hi + 1e-9);
  const low = lowTarget(rs[r - 1].values) + 1;
  const parts = [
    fill(L.after, { r, vals, d: num(d), ratio: rt }),
    fill(inside ? L.inside : L.outside, { lo: num(lo), hi: num(hi) }),
    fill(st.p.lo === st.p.hi ? L.sentSame : L.sent, { low, lo: num(st.p.lo), hi: num(st.p.hi) }),
  ];
  return parts.join(lang === "zh" ? "" : " ");
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const L = labels[lang] as L;
  const p = st.p;
  const rs = run(p);
  const r = at(st.t);
  const W = st.w;
  const narrow = W < 480;
  const padL = narrow ? 6 : 10;
  const rowLabelW = Math.max(...Array.from({ length: ROUNDS + 1 }, (_, k) => labelWidth(fill(L.round, { r: k }), 6.3, 11))) + 10;
  const widthW = labelWidth(fill(L.width, { d: "0.125" }), 6.3, 11) + 8;
  const edge = narrow ? 40 : 44; // room at each end for off-axis values
  // A phone column puts the round and the width above each row, so the axis gets the whole width.
  const x0 = narrow ? padL + edge : padL + rowLabelW + edge;
  const x1 = narrow ? W - padL - edge : W - widthW - edge - 4;
  const X = (v: number) => x0 + ((v - LO) / (HI - LO)) * (x1 - x0);
  const parts: string[] = [];

  // Legend.
  let y = 16;
  const items: Array<[string, string]> = [["dot", L.legendVal], ["cross", L.legendByz], ["dash", L.legendRange]];
  let lx = padL;
  for (const [kind, s] of items) {
    const wItem = 16 + labelWidth(s, 6.3, 11) + 14;
    if (lx + wItem > W - padL) { lx = padL; y += 16; }
    if (kind === "dot") parts.push(el("circle", { cx: lx + 5, cy: y - 4, r: 4.5, fill: C.ink }));
    if (kind === "cross") parts.push(cross(lx + 5, y - 4, 3.5));
    if (kind === "dash") parts.push(el("line", { x1: lx + 5, x2: lx + 5, y1: y - 11, y2: y + 3, stroke: C.ink3, "stroke-dasharray": "3 2", "stroke-width": 1.2 }));
    parts.push(text(lx + 15, y, s, { "font-size": TYPE.small, fill: C.ink2 }));
    lx += wItem;
  }

  const top = y + 14;
  const rowH = narrow ? 64 : 40;
  const lo = Math.min(p.x1, p.x2, p.x3), hi = Math.max(p.x1, p.x2, p.x3);
  const bottom = top + (ROUNDS + 1) * rowH;
  // On a narrow figure a round's label sits above its row and the crosses
  // below it, so every other row is shaded to keep each round together.
  const striped = (k: number) => narrow && k % 2 === 1;
  for (let k = 0; k <= ROUNDS; k++) if (striped(k)) parts.push(el("rect", { x: 0, y: top + k * rowH, width: W, height: rowH, fill: C.panel }));

  // The inputs' range across all rows.
  for (const v of [lo, hi]) parts.push(el("line", { x1: X(v), x2: X(v), y1: top, y2: bottom, stroke: C.ink3, "stroke-dasharray": "3 2", "stroke-width": 1.2 }));

  for (let k = 0; k <= ROUNDS; k++) {
    const yc = top + k * rowH + (narrow ? 42 : rowH / 2 + 4);
    parts.push(el("line", { x1: x0 - edge, x2: x1 + edge, y1: yc, y2: yc, stroke: C.grid }));
    parts.push(text(padL, narrow ? yc - 26 : yc + 4, k === 0 ? L.inputs : fill(L.round, { r: k }), { "font-size": TYPE.small, fill: k === r ? C.ink : C.ink3, class: k === r ? "fig-t-strong" : undefined }));
    if (k > r) continue;
    const vals = rs[k].values;
    const inAxis = (v: number) => v >= LO && v <= HI;
    const clampX = (v: number) => (v < LO ? x0 - edge + 8 : v > HI ? x1 + edge - 8 : X(v));
    // Where the label boxes go: under this row's band, crosses and dots.
    const under = parts.length;
    // The range of the correct values.
    const a = Math.min(...vals), b = Math.max(...vals);
    const xa = clampX(a), xb = clampX(b);
    parts.push(el("rect", { x: Math.min(xa, xb) - 6, y: yc - 7, width: Math.abs(xb - xa) + 12, height: 14, rx: 7, fill: C.band }));
    // What the Byzantine process sent in this round. `below` keeps the horizontal extent of
    // each mark under the row's line, so that a value label placed under the line can keep
    // clear of them.
    const below: [number, number][] = [];
    if (k > 0) {
      const sent = p.lo === p.hi ? [p.lo] : [p.lo, p.hi];
      for (const v of sent) {
        const x = clampX(v);
        parts.push(cross(x, yc + 12, 3.5));
        below.push([x - 4.5, x + 4.5]);
        if (!inAxis(v)) {
          parts.push(text(x + (v < LO ? 6 : -6), yc + 16, num(v), { "font-size": TYPE.small, fill: R.fault, "text-anchor": v < LO ? "start" : "end" }));
          const vw = labelWidth(num(v), 6.3, 11);
          below.push(v < LO ? [x + 5, x + 7 + vw] : [x - 7 - vw, x - 5]);
        }
      }
    }
    // The correct values: one dot each, one label per distinct value.
    const groups = new Map<string, number>();
    for (const v of vals) groups.set(num(v), (groups.get(num(v)) ?? 0) + 1);
    const ordered = [...groups.entries()].map(([s, c]) => ({ s, c, v: vals.find((x) => num(x) === s)! })).sort((u, w) => u.v - w.v);
    let lastRight = -Infinity, flip = false;
    for (const o of ordered) {
      const x = clampX(o.v);
      parts.push(el("circle", { cx: x, cy: yc, r: narrow ? 3 : 4.5, fill: inAxis(o.v) ? C.ink : C.paper, stroke: C.ink, "stroke-width": narrow ? 1 : 1.4 }));
      const s = o.c > 1 ? `${o.s} ×${o.c}` : o.s;
      const lw = labelWidth(s, 6.3, 11);
      // Off-axis values sit at an end; their labels run inward so they stay inside the figure.
      const anchor = o.v < LO ? "start" : o.v > HI ? "end" : "middle";
      const at = o.v < LO ? x - 5 : o.v > HI ? x + 5 : x;
      let left = anchor === "start" ? at : anchor === "end" ? at - lw : at - lw / 2;
      flip = left < lastRight + 3 ? !flip : false;
      const ty = flip ? yc + 19 : yc - 9;
      // A label under the line that would sit on a cross, on a sent value or on an earlier
      // label under the line moves sideways to the nearer place that clears them all, within
      // the row's line; with no such place it stays where it is.
      if (flip) {
        const clear = (l: number) => below.every(([a, b]) => l + lw + 2 <= a || l - 2 >= b);
        if (!clear(left)) {
          const from = left, minL = x0 - edge, maxL = x1 + edge - lw;
          const moves = below.flatMap(([a, b]) => [a - 2 - lw, b + 2]).filter((l) => l >= minL && l <= maxL && clear(l));
          if (moves.length) left = moves.reduce((m, l) => (Math.abs(l - from) < Math.abs(m - from) ? l : m));
        }
        below.push([left - 2, left + lw + 2]);
      }
      const tx = anchor === "start" ? left : anchor === "end" ? left + lw : left + lw / 2;
      // A label sits on a box of the background, so a dashed range line does not show
      // between its digits; the box goes under the row's marks, which stay whole.
      parts.splice(under, 0, el("rect", { x: left - 2, y: ty - 9, width: lw + 4, height: 12, fill: striped(k) ? C.panel : C.paper }));
      parts.push(text(tx, ty, s, { "font-size": TYPE.small, fill: C.ink, "text-anchor": anchor, class: "fig-t-num", stroke: striped(k) ? C.panel : C.paper, "stroke-width": 3, "paint-order": "stroke" }));
      lastRight = left + lw;
    }
    const outside = vals.some((v) => v < lo - 1e-9 || v > hi + 1e-9);
    parts.push(text(W - padL, narrow ? yc - 26 : yc + 4, fill(L.width, { d: num(width(vals)) }), { "font-size": TYPE.small, fill: outside ? R.fault : C.ink2, "text-anchor": "end", class: "fig-t-num" }));
  }

  // Axis.
  const ya = bottom + 6;
  parts.push(el("line", { x1: X(LO), x2: X(HI), y1: ya, y2: ya, stroke: C.rule }));
  for (let v = LO; v <= HI; v += 5) {
    parts.push(el("line", { x1: X(v), x2: X(v), y1: ya, y2: ya + 4, stroke: C.rule }));
    if (!narrow || v % 10 === 0) parts.push(text(X(v), ya + 16, v, { "font-size": TYPE.small, fill: C.ink3, "text-anchor": "middle" }));
  }

  // The round in words.
  const lines = wrapText(describe(st, lang), W - 2 * padL, TYPE.small);
  let yt = ya + 36;
  for (const s of lines) { parts.push(text(padL, yt, s, { "font-size": TYPE.small, fill: C.ink })); yt += 16; }
  const outNow = rs[r].values.some((v) => v < lo - 1e-9 || v > hi + 1e-9);
  if (outNow) {
    parts.push(g({}, cross(padL + 5, yt - 4, 4), text(padL + 16, yt, L.out, { "font-size": TYPE.body, fill: R.fault, class: "fig-t-strong" })));
    yt += 18;
  }
  return svg(W, yt, describe(st, lang), ...parts);
}

export default defineFigure({
  name: "vd-approx",
  title: { en: "Approximate agreement, round by round, with one Byzantine process", zh: "近似一致逐轮进行，有一个拜占庭进程" },
  labels,
  params,
  timeline: {
    duration: () => ROUNDS,
    rate: 0.8,
    discrete: true,
    keyframes: (_p, lang) => Array.from({ length: ROUNDS + 1 }, (_, k) => ({ t: k, label: k === 0 ? (lang === "zh" ? "输入" : "Inputs") : fill(labels[lang].round, { r: k }) })),
    // Three rounds: the worked example's table.
    poster: () => 3,
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    mean: (p) => ({ ...p, rule: "mean" }),
    same: (p) => ({ ...p, lo: 1000, hi: 1000 }),
  },
});
