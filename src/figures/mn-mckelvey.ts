// McKelvey's agenda in a two-dimensional policy space: voters' ideal points, the yolk
// (the smallest circle meeting every median line), and an agenda from the status quo
// to a target chosen by the reader, each proposal beating the one before by a
// majority. The timeline steps through the votes; each step shows the median line it
// uses and the voters who vote for the new proposal. Two configurations have a core,
// and there the construction stops. Computation in src/sim/spatial.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, linePath, svg, text, wrapText, arrowMarker } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl, fixed } from "bookkit/figures/lib/format.ts";
import { memo } from "bookkit/figures/lib/random.ts";
import { R } from "./lib/roles.ts";
import { MARK_DASH, decidedFrame } from "./lib/marks.ts";
import { CONFIGS, agenda, dist, votesFor, type Agenda, type Pt } from "../sim/spatial.ts";

type Lang = "en" | "zh";
const KEYS = ["three", "five", "line", "symmetric"] as const;
type Key = (typeof KEYS)[number];

const labels = {
  zh: {
    status: "现状", target: "目标", yolk: "蛋黄", core: "核心",
    step: "第 {t} 步：方案 {t} 以 {a} 比 {b} 胜过{prev}。",
    prevStatus: "现状", prevProp: "方案 {k}",
    final: "第 {t} 步：目标以 {a} 比 {b} 胜过{prev}，议程结束。",
    start: "表决之前：现状在 ({x}, {y})，目标在 ({gx}, {gy})。按播放键逐步表决。",
    summary: "议程共 {k} 步，每一步都得到多数支持；离蛋黄中心最远的方案在 {d} 个单位之外。",
    coreNote: "{who}是核心：任何胜过上一步的方案都离它更近。目标离核心比现状远，没有议程能到达目标。",
    coreNear: "{who}是核心：任何胜过上一步的方案都离它更近。本图只在没有核心时构造议程。",
    coreWin: "这组理想点有核心，但目标直接以多数胜过现状。",
    describe: "{conf}。{state}",
    conf3: "三位投票者", conf5: "五位投票者", confLine: "三位投票者在一条直线上", confSym: "五位投票者，一位在另外四位的中心",
    whoLine: "中间那位投票者的理想点", whoSym: "中心那位投票者的理想点",
    // The transport's label for a step after the first names what that step brings in.
    kAlt: "方案 {i}", kTarget: "目标",
  },
  en: {
    status: "status quo", target: "target", yolk: "yolk", core: "core",
    step: "Step {t}: alternative {t} beats {prev}, {a} to {b}.",
    prevStatus: "the status quo", prevProp: "alternative {k}",
    final: "Step {t}: the target beats {prev}, {a} to {b}, and the agenda ends.",
    start: "Before any vote: status quo at ({x}, {y}), target at ({gx}, {gy}). Press play to step through the votes.",
    summary: "The agenda has {k} {k:step/steps}, each winning a majority; the alternative furthest from the yolk's center is {d} units away.",
    coreNote: "{who} is the core: every alternative that beats the previous one is closer to it. The target is further from the core than the status quo, so no agenda reaches the target.",
    coreNear: "{who} is the core: every alternative that beats the previous one is closer to it. The figure builds agendas only when there is no core.",
    coreWin: "These ideal points have a core, but the target beats the status quo directly.",
    describe: "{conf}. {state}",
    conf3: "Three voters", conf5: "Five voters", confLine: "Three voters on a line", confSym: "Five voters, one at the center of the other four",
    whoLine: "The middle voter's ideal point", whoSym: "The central voter's ideal point",
    kAlt: "alternative {i}", kTarget: "target",
  },
};

const params = {
  config: {
    kind: "choice", label: { en: "Voters", zh: "投票者" }, default: "three", control: "select",
    options: [
      { value: "three", label: { en: "three, a triangle", zh: "三位，三角形" } },
      { value: "five", label: { en: "five", zh: "五位" } },
      { value: "line", label: { en: "three on a line (core)", zh: "三位在一条线上（有核心）" } },
      { value: "symmetric", label: { en: "five, one at the center (core)", zh: "五位，一位在中心（有核心）" } },
    ],
  },
  tx: { kind: "range", label: { en: "Target, x", zh: "目标的横坐标" }, min: -8, max: 8, step: 0.5, default: CONFIGS.three.target[0] },
  ty: { kind: "range", label: { en: "Target, y", zh: "目标的纵坐标" }, min: -8, max: 8, step: 0.5, default: CONFIGS.three.target[1] },
} as const;

export type McParams = { config: string; tx: number; ty: number };

const conf = (p: McParams) => CONFIGS[(KEYS as readonly string[]).includes(p.config) ? p.config : "three"];
export const plan = memo((key: string, tx: number, ty: number): Agenda => {
  const c = CONFIGS[key];
  return agenda(c.voters, c.start, [tx, ty]);
}, 64);
const planOf = (p: McParams) => plan(KEYS.includes(p.config as Key) ? p.config : "three", p.tx, p.ty);

const snap = (v: number) => Math.max(-8, Math.min(8, Math.round(v * 2) / 2));

function stateText(p: McParams, t: number, lang: Lang): string[] {
  const L = labels[lang], a = planOf(p), c = conf(p), k = a.points.length - 1;
  const f = (v: number) => fixed(v, 1).replace(/\.0$/, "");
  if (!a.reached) {
    if (a.reason === "core") {
      const core = a.yolk.c;
      const who = p.config === "line" ? L.whoLine : L.whoSym;
      return [tpl(dist([p.tx, p.ty], core) > dist(c.start, core) ? L.coreNote : L.coreNear, { who })];
    }
  }
  if (a.reached && a.yolk.r < 1e-6) return [L.coreWin];
  const lines: string[] = [];
  const tt = Math.max(0, Math.min(k, Math.round(t)));
  if (tt === 0) lines.push(tpl(L.start, { x: f(c.start[0]), y: f(c.start[1]), gx: f(p.tx), gy: f(p.ty) }));
  else {
    const s = a.steps[tt - 1], n = c.voters.length;
    const prev = tt === 1 ? L.prevStatus : tpl(L.prevProp, { k: tt - 1 });
    lines.push(tpl("final" in s ? L.final : L.step, { t: tt, a: s.votes, b: n - s.votes, prev }));
  }
  const far = Math.max(...a.points.map((q) => dist(q, a.yolk.c)));
  lines.push(tpl(L.summary, { k, d: fixed(far, 1) }));
  return lines;
}

function render(st: State<McParams>, lang: Lang): string {
  const p = st.p, L = labels[lang], c = conf(p), a = planOf(p), W = st.w, narrow = W < 480;
  const k = a.points.length - 1;
  const t = Math.max(0, Math.min(k, Math.round(st.t)));
  // A square view that holds every point drawn.
  const all: Pt[] = [...c.voters, ...a.points, [p.tx, p.ty], c.start];
  const xs = all.map((q) => q[0]), ys = all.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const half = Math.max(9, (Math.max(...xs) - Math.min(...xs)) / 2 + 1.5, (Math.max(...ys) - Math.min(...ys)) / 2 + 1.5);
  const size = Math.min(W - 24, narrow ? 306 : 420);
  const left = (W - size) / 2, top = 10;
  const X = (x: number) => left + ((x - (cx - half)) / (2 * half)) * size;
  const Y = (y: number) => top + size - ((y - (cy - half)) / (2 * half)) * size;
  const out: string[] = [];
  const mid = `mn-mck-arrow-${st.uid}`;
  out.push(el("defs", {}, arrowMarker(mid, C.ink2)));
  out.push(el("rect", { x: left, y: top, width: size, height: size, fill: "none", stroke: C.rule }));
  // Grid every 2 units, and the axes through the origin when in view.
  for (let v = Math.ceil((cx - half) / 2) * 2; v <= cx + half; v += 2) out.push(el("line", { x1: X(v), x2: X(v), y1: top, y2: top + size, stroke: C.grid, "stroke-width": v === 0 ? 1.2 : 0.8 }));
  for (let v = Math.ceil((cy - half) / 2) * 2; v <= cy + half; v += 2) out.push(el("line", { x1: left, x2: left + size, y1: Y(v), y2: Y(v), stroke: C.grid, "stroke-width": v === 0 ? 1.2 : 0.8 }));
  // The voters' hull (the Pareto set), lightly filled.
  const hull = convexHull(c.voters);
  if (hull.length >= 3) out.push(el("path", { d: linePath(hull.map((q) => [X(q[0]), Y(q[1])])) + "Z", fill: C.ink3, "fill-opacity": 0.08, stroke: C.ink3, "stroke-width": 1, "stroke-dasharray": "3 3" }));
  else out.push(el("path", { d: linePath(hull.map((q) => [X(q[0]), Y(q[1])])), stroke: C.ink3, "stroke-width": 1, "stroke-dasharray": "3 3", fill: "none" }));
  // The yolk.
  const pxPerUnit = size / (2 * half);
  if (a.yolk.r > 1e-6) {
    out.push(el("circle", { cx: X(a.yolk.c[0]), cy: Y(a.yolk.c[1]), r: a.yolk.r * pxPerUnit, fill: "none", stroke: C.ink2, "stroke-width": 1.4, "stroke-dasharray": MARK_DASH }));
    // At narrow width the label crowds the proposals near the yolk; the caption names the
    // dashed circle.
    if (!narrow) out.push(text(X(a.yolk.c[0]), Y(a.yolk.c[1] + a.yolk.r) - 4, L.yolk, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted fig-t-halo" }));
  } else {
    out.push(el("path", { d: `M${X(a.yolk.c[0]) - 6},${Y(a.yolk.c[1]) - 6}L${X(a.yolk.c[0]) + 6},${Y(a.yolk.c[1]) + 6}M${X(a.yolk.c[0]) - 6},${Y(a.yolk.c[1]) + 6}L${X(a.yolk.c[0]) + 6},${Y(a.yolk.c[1]) - 6}`, stroke: C.ink, "stroke-width": 1.6 }));
    out.push(text(X(a.yolk.c[0]) + 9, Y(a.yolk.c[1]) + 16, L.core, { "font-size": TYPE.small, class: "fig-t-strong fig-t-halo" }));
  }
  // The current step's median line and the voters who vote for the new proposal.
  const cur = t > 0 ? a.steps[t - 1] : null;
  if (cur && "u" in cur) {
    const [ux, uy] = cur.u, tt = cur.t;
    // Points on the line y·u = t: base t·u, direction (-uy, ux).
    const base: Pt = [tt * ux, tt * uy], far = 4 * half;
    out.push(el("clipPath", { id: `mn-mck-clip-${st.uid}` }, el("rect", { x: left, y: top, width: size, height: size })));
    out.push(el("line", { x1: X(base[0] - far * uy), y1: Y(base[1] + far * ux), x2: X(base[0] + far * uy), y2: Y(base[1] - far * ux), stroke: R.mark, "stroke-width": 1.6, "stroke-dasharray": "6 4", "clip-path": `url(#mn-mck-clip-${st.uid})` }));
  }
  if (cur) {
    const prev = a.points[t - 1], next = a.points[t];
    c.voters.forEach((v) => {
      if (dist(v, next) < dist(v, prev)) out.push(el("circle", { cx: X(v[0]), cy: Y(v[1]), r: 9, fill: "none", stroke: R.mark, "stroke-width": 2 }));
    });
  }
  // The path so far.
  for (let i = 1; i <= t; i++) {
    const from = a.points[i - 1], to = a.points[i];
    out.push(el("line", { x1: X(from[0]), y1: Y(from[1]), x2: X(to[0]), y2: Y(to[1]), stroke: C.ink2, "stroke-width": i === t ? 2 : 1.3, "marker-end": `url(#${mid})`, opacity: i === t ? 1 : 0.7 }));
  }
  for (let i = 1; i <= t && i < k + (a.reached ? 0 : 1); i++) {
    const q = a.points[i];
    out.push(el("circle", { cx: X(q[0]), cy: Y(q[1]), r: 4, fill: C.paper, stroke: C.ink2, "stroke-width": 1.6 }));
    out.push(text(X(q[0]) + 7, Y(q[1]) - 6, String(i), { "font-size": TYPE.small, class: "fig-t-num fig-t-halo" }));
  }
  // Voters: filled dots without numbers, so that the only numbers in the plot are the
  // proposals'.
  c.voters.forEach((v) => {
    out.push(el("circle", { cx: X(v[0]), cy: Y(v[1]), r: 4.5, fill: C.ink, stroke: C.paper, "stroke-width": 1.5 }));
  });
  // Status quo (square) and target (ring with a plus, framed in seal red once the agenda
  // adopts it). The core is the only mark drawn as an x.
  out.push(el("rect", { x: X(c.start[0]) - 5, y: Y(c.start[1]) - 5, width: 10, height: 10, fill: C.paper, stroke: C.ink, "stroke-width": 1.8 }));
  out.push(text(X(c.start[0]) + 8, Y(c.start[1]) + 15, L.status, { "font-size": TYPE.small, class: "fig-t-halo" }));
  const done = a.reached && t === k;
  if (done) out.push(decidedFrame(X(p.tx) - 11, Y(p.ty) - 11, 22, 22, 4));
  out.push(el("circle", { cx: X(p.tx), cy: Y(p.ty), r: 7, fill: "none", stroke: C.ink, "stroke-width": 2 }));
  out.push(el("path", { d: `M${X(p.tx) - 4},${Y(p.ty)}H${X(p.tx) + 4}M${X(p.tx)},${Y(p.ty) - 4}V${Y(p.ty) + 4}`, stroke: C.ink, "stroke-width": 1.5 }));
  out.push(text(X(p.tx) + 14, Y(p.ty) - 8, L.target, { "font-size": TYPE.small, fill: C.ink, class: "fig-t-strong fig-t-halo" }));
  // Pointer area: data coordinates for a click.
  const map = [left, left + size, cx - half, cx + half, top + size, top, cy - half, cy + half].join(",");
  out.push(el("rect", { x: left, y: top, width: size, height: size, fill: "transparent", "data-fig-hit": "plot", "data-fig-map": map }));
  // Readout.
  const lines = stateText(p, t, lang).flatMap((s) => wrapText(s, W - 24, 12));
  const y0 = top + size + 22;
  lines.forEach((ln, i) => out.push(text(12, y0 + i * 17, ln, { "font-size": 12, fill: C.ink })));
  return svg(W, y0 + lines.length * 17, describe(st, lang), g({}, ...out));
}

function convexHull(ps: readonly Pt[]): Pt[] {
  const pts = [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Pt[] = [], upper: Pt[] = [];
  for (const q of pts) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
  for (const q of [...pts].reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

function describe(st: State<McParams>, lang: Lang): string {
  const p = st.p, L = labels[lang];
  const name = { three: L.conf3, five: L.conf5, line: L.confLine, symmetric: L.confSym }[conf(p) === CONFIGS[p.config] ? (p.config as Key) : "three"];
  const k = planOf(p).points.length - 1;
  return tpl(L.describe, { conf: name, state: stateText(p, Math.max(0, Math.min(k, Math.round(st.t))), lang).join(lang === "zh" ? "" : " ") });
}

export default defineFigure({
  name: "mn-mckelvey",
  title: { en: "McKelvey agenda", zh: "McKelvey 议程" },
  labels,
  params,
  timeline: {
    duration: (p) => Math.max(0, planOf(p as McParams).points.length - 1),
    rate: 1,
    discrete: true,
    unit: { symbol: { en: "", zh: "步" }, value: (t, _p, lang) => (lang === "zh" ? String(Math.round(t)) : `step ${Math.round(t)}`) },
    keyframes: (p, lang) => {
      const a = planOf(p as McParams), L = labels[lang], last = a.points.length - 1;
      return a.points.map((_, i) => ({ t: i, label: i === 0 ? L.status : tpl(a.reached && i === last ? L.kTarget : L.kAlt, { i }) }));
    },
    poster: (p) => Math.max(0, planOf(p as McParams).points.length - 1),
  },
  update(p, key) {
    const q = p as McParams;
    if (key === "config") { const c = conf(q); return { ...q, tx: c.target[0], ty: c.target[1] }; }
    return q;
  },
  render: (st, lang) => render(st as State<McParams>, lang),
  describe: (st, lang) => describe(st as State<McParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || e.target !== "plot" || !e.data) return null;
    return { ...(p as McParams), tx: snap(e.data.x), ty: snap(e.data.y) };
  },
  snapshots: {
    five: (p) => ({ ...(p as McParams), config: "five", tx: CONFIGS.five.target[0], ty: CONFIGS.five.target[1] }),
    line: (p) => ({ ...(p as McParams), config: "line", tx: CONFIGS.line.target[0], ty: CONFIGS.line.target[1] }),
    symmetric: (p) => ({ ...(p as McParams), config: "symmetric", tx: CONFIGS.symmetric.target[0], ty: CONFIGS.symmetric.target[1] }),
  },
  hint: {
    en: "Click the plot to move the target, or use the two sliders; when there is an agenda, play or step through its votes.",
    zh: "点击图中任一处把目标移到那里，也可以用两个滑块；按播放或单步查看每一次表决。",
  },
});

export { votesFor };
