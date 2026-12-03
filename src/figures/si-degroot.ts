// Repeated averaging (DeGroot's model) on a small network. Each round every
// person replaces her opinion by a weighted average of the opinions she
// listens to. Left: the network, each person drawn with an area proportional
// to her influence s_i (the left eigenvector of the weight matrix; a floor
// radius keeps the number legible) and her opinion at the current round. Right: the opinions round by round, with the
// limit s . x(0) and the plain average. The default is the chapter's
// four-person example; the slider sets person 1's weight on herself. Two
// networks switch a condition of the theorem off: two people who only listen
// to each other (Golub and Jackson's Example 1, period 2) and Hegselmann and
// Krause's two separate groups (not strongly connected). Every number comes
// from src/sim/opinion.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { curve, frameAxes, type Frame } from "bookkit/figures/lib/plot.ts";
import { linear } from "bookkit/figures/lib/scale.ts";
import { fixed, tpl } from "bookkit/figures/lib/format.ts";
import { rng } from "bookkit/figures/lib/random.ts";
import { R } from "./lib/roles.ts";
import { MARK_DASH } from "./lib/marks.ts";
import {
  aperiodic, dot, equalWeights, EXAMPLE_T, EXAMPLE_X0, GJ_EXAMPLE1, gjExample3, HK_BLOCKS, influence, iterate, mean,
  period, ringEdges, starEdges, stronglyConnected, type Mat, type Vec,
} from "../sim/opinion.ts";

type Lang = "en" | "zh";
// Circle radii: area proportional to influence, radius RAD_MAX * sqrt(s / sMax),
// with a floor that leaves room for the number (the caption says so). A
// network without a unique influence vector draws every circle alike.
export const RAD_MAX = 26, RAD_MIN = 8;
export function radii(f: { s: number[] | null; aperiodic: boolean; x0: number[] }): number[] {
  if (!f.s || !f.aperiodic) return f.x0.map(() => 13);
  const sMax = Math.max(...f.s);
  return f.s.map((v) => Math.max(RAD_MIN, RAD_MAX * Math.sqrt(v / sMax)));
}
const ROUNDS = 12;

interface Net { T: Mat; x0: Vec; pos: [number, number][]; edges: [number, number][] }
const FIVE_X0 = [14, 8, 10, 9, 11];
const pentagon = (): [number, number][] => Array.from({ length: 5 }, (_, k) => [0.5 + 0.42 * Math.sin((2 * Math.PI * k) / 5), 0.5 - 0.42 * Math.cos((2 * Math.PI * k) / 5)]);
const NETS: Record<string, Net> = {
  example: { T: EXAMPLE_T, x0: EXAMPLE_X0, pos: [[0.5, 0.45], [0.12, 0.12], [0.88, 0.12], [0.5, 0.92]], edges: [[0, 1], [0, 2], [0, 3], [1, 2]] },
  leader: { T: gjExample3(5, 0.2, 0.6), x0: FIVE_X0, pos: [[0.5, 0.5], [0.12, 0.12], [0.88, 0.12], [0.88, 0.88], [0.12, 0.88]], edges: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  star: { T: equalWeights(5, starEdges(5)), x0: FIVE_X0, pos: [[0.5, 0.5], [0.12, 0.12], [0.88, 0.12], [0.88, 0.88], [0.12, 0.88]], edges: starEdges(5) },
  ring: { T: equalWeights(5, ringEdges(5)), x0: FIVE_X0, pos: pentagon(), edges: ringEdges(5) },
  flip: { T: GJ_EXAMPLE1, x0: [6, 12], pos: [[0.18, 0.5], [0.82, 0.5]], edges: [[0, 1]] },
  blocks: { T: HK_BLOCKS, x0: EXAMPLE_X0, pos: [[0.12, 0.2], [0.12, 0.8], [0.88, 0.2], [0.88, 0.8]], edges: [[0, 1], [2, 3]] },
};
const NATURAL_W: Record<string, number> = Object.fromEntries(Object.entries(NETS).map(([k, n]) => [k, n.T[0][0]]));

const labels = {
  zh: {
    s: "影响力 s = ({s})", sum: "Σs² = {q}（{n} 人等权平均时为 {u}）",
    round: "第 {t} 轮：({x})", limit: "所有人趋于 {c}；简单平均是 {m}。",
    periodic: "周期为 {d}：意见来回交换，不收敛。", blocks: "不是强连通：两组各自趋于 {a} 和 {b}，不趋于同一个值。",
    xTitle: "轮次 t", yTitle: "意见", lim: "极限 {c}", avg: "简单平均 {m}", person: "人 {i}",
    describe: "网络：{net}。人 1 给自己的权重 {w}。{s}。第 {t} 轮的意见：({x})。{end}",
    netExample: "四人例子", netLeader: "一人被所有人倾听（Golub 与 Jackson 的例 3）", netStar: "星形", netRing: "环形", netFlip: "两人只听对方", netBlocks: "两个互不倾听的小组",
    noS: "不是强连通，影响力没有唯一的定义",
  },
  en: {
    s: "Influence s = ({s})", sum: "Σs² = {q} ({u} for an equal average of {n})",
    round: "Round {t}: ({x})", limit: "Everyone tends to {c}; the plain average is {m}.",
    periodic: "Period {d}: the opinions swap back and forth and do not converge.", blocks: "Not strongly connected: the two groups tend to {a} and {b}, not to one value.",
    xTitle: "round t", yTitle: "opinion", lim: "limit {c}", avg: "plain average {m}", person: "person {i}",
    describe: "Network: {net}. Person 1's weight on herself: {w}. {s}. Opinions at round {t}: ({x}). {end}",
    netExample: "the four-person example", netLeader: "one person everyone listens to (Golub and Jackson's Example 3)", netStar: "star", netRing: "cycle", netFlip: "two people who listen only to each other", netBlocks: "two groups that do not listen to each other",
    noS: "not strongly connected, so influence is not uniquely defined",
  },
};

const params = {
  net: {
    kind: "choice", label: { en: "Network", zh: "网络" }, default: "example", control: "select",
    options: [
      { value: "example", label: { en: "four-person example", zh: "四人例子" } },
      { value: "leader", label: { en: "one listened to by all (5)", zh: "一人被所有人倾听（5 人）" } },
      { value: "star", label: { en: "star (5)", zh: "星形（5 人）" } },
      { value: "ring", label: { en: "cycle (5)", zh: "环形（5 人）" } },
      { value: "flip", label: { en: "two who listen only to each other", zh: "两人只听对方" } },
      { value: "blocks", label: { en: "two separate groups", zh: "两个互不倾听的小组" } },
    ],
  },
  w: { kind: "range", label: { en: "Person 1's weight on herself", zh: "人 1 给自己的权重" }, min: 0, max: 0.95, step: 0.01, default: 0.25 },
  seed: { kind: "range", label: { en: "Start", zh: "初始意见" }, min: 0, max: 100000, step: 1, default: 0, control: false },
} as const;

export type DegrootParams = { net: string; w: number; seed: number };
type L = typeof labels.zh;
const lab = (lang: Lang): L => labels[lang] ?? labels.en;

// The weight matrix: the network's own, with person 1's row changed when the
// slider is away from her own weight. The rest of her attention keeps the
// proportions the network gives it.
export function matrix(p: DegrootParams): Mat {
  const net = NETS[p.net] ?? NETS.example;
  const T = net.T.map((r) => r.slice());
  if (Math.abs(p.w - T[0][0]) < 0.005) return T;
  const others = T[0].reduce((s, v, j) => s + (j === 0 ? 0 : v), 0);
  T[0] = T[0].map((v, j) => (j === 0 ? p.w : others > 0 ? (v / others) * (1 - p.w) : 0));
  return T;
}

export function start(p: DegrootParams): Vec {
  const net = NETS[p.net] ?? NETS.example;
  if (!p.seed) return net.x0.slice();
  const r = rng(p.seed * 977 + 3);
  return net.x0.map(() => 5 + Math.floor(r() * 16));
}

export function facts(p: DegrootParams) {
  const T = matrix(p), x0 = start(p);
  const path = iterate(T, x0, ROUNDS + 200);
  const connected = stronglyConnected(T);
  const ap = connected && aperiodic(T);
  const s = connected ? influence(T) : null;
  return {
    T, x0, path: path.slice(0, ROUNDS + 1), far: path[path.length - 1], connected, aperiodic: ap,
    period: connected ? period(T) : 0, s, limit: s && ap ? dot(s, x0) : null, avg: mean(x0),
  };
}

const vec = (x: Vec, d = 2) => x.map((v) => fixed(v, d)).join(", ");
const netName = (L: L, net: string) => ({ example: L.netExample, leader: L.netLeader, star: L.netStar, ring: L.netRing, flip: L.netFlip, blocks: L.netBlocks } as Record<string, string>)[net] ?? net;

function endNote(L: L, f: ReturnType<typeof facts>): string {
  if (!f.connected) return tpl(L.blocks, { a: fixed(f.far[0], 2), b: fixed(f.far[f.far.length - 1], 2) });
  if (!f.aperiodic) return tpl(L.periodic, { d: f.period });
  return tpl(L.limit, { c: fixed(f.limit!, 2), m: fixed(f.avg, 2) });
}

function describe(st: State<DegrootParams>, lang: Lang): string {
  const p = st.p, L = lab(lang), f = facts(p);
  const t = Math.round(st.t);
  return tpl(L.describe, {
    net: netName(L, p.net), w: fixed(f.T[0][0], 2),
    s: f.s ? tpl(L.s, { s: vec(f.s, 3) }) : L.noS,
    t, x: vec(f.path[Math.min(t, ROUNDS)]), end: endNote(L, f),
  });
}

function render(st: State<DegrootParams>, lang: Lang): string {
  const p = st.p, L = lab(lang), f = facts(p);
  const W = st.w, narrow = W < 480;
  const t = Math.min(ROUNDS, Math.max(0, Math.round(st.t)));
  const net = NETS[p.net] ?? NETS.example;
  const n = f.x0.length;
  const out: string[] = [];

  let y = 18;
  const lines = [
    f.s ? tpl(L.s, { s: vec(f.s, 3) }) + (lang === "zh" ? "；" : "; ") + tpl(L.sum, { q: fixed(f.s.reduce((a, v) => a + v * v, 0), 3), u: fixed(1 / n, 3), n }) : L.noS,
    tpl(L.round, { t, x: vec(f.path[t]) }),
    endNote(L, f),
  ];
  lines.forEach((s, j) => wrapText(s, W - 24, TYPE.body).forEach((ln) => {
    out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink, class: j === 2 ? "fig-t-strong" : "" }));
    y += 17;
  }));

  // The network. Area proportional to influence when it is defined.
  const boxW = narrow ? W - 24 : 230, boxH = narrow ? 170 : 220;
  const bx = 12, by = y + 10;
  const px = (k: number) => bx + 24 + net.pos[k][0] * (boxW - 48);
  const py = (k: number) => by + 20 + net.pos[k][1] * (boxH - 40);
  for (const [i, j] of net.edges) {
    const both = f.T[i][j] > 0 && f.T[j][i] > 0;
    out.push(el("line", { x1: px(i), y1: py(i), x2: px(j), y2: py(j), stroke: C.ink3, "stroke-width": 1.6, "stroke-dasharray": both ? undefined : MARK_DASH }));
  }
  const radius = radii(f);
  for (let k = 0; k < n; k++) {
    const rad = radius[k];
    out.push(el("circle", { cx: px(k), cy: py(k), r: rad, fill: C.panel, stroke: k === 0 ? C.ink : C.ink2, "stroke-width": k === 0 ? 2.4 : 1.4 }));
    out.push(text(px(k), py(k) + 4, String(k + 1), { "font-size": TYPE.label, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
    const val = fixed(f.path[t][k], 2);
    const right = net.pos[k][0] <= 0.5;
    const lx = right ? px(k) - rad - 4 : px(k) + rad + 4;
    out.push(text(lx, py(k) + 4, val, { "font-size": TYPE.small, "text-anchor": right ? "end" : "start", fill: C.ink, class: "fig-t-halo" }));
  }

  // Opinions round by round.
  const top = narrow ? by + boxH + 30 : by + 6, height = narrow ? 170 : boxH - 30;
  const left = narrow ? 44 : bx + boxW + 54, right = W - (narrow ? 40 : 58);
  const all = f.path.flat();
  let lo = Math.min(...all), hi = Math.max(...all);
  if (hi - lo < 1) { lo -= 0.5; hi += 0.5; }
  const pad = (hi - lo) * 0.08;
  const fr: Frame = { x: linear([0, ROUNDS], [left, right]), y: linear([lo - pad, hi + pad], [top + height, top]), left, right, top, bottom: top + height, w: W };
  out.push(frameAxes(fr, { xTitle: L.xTitle, yTitle: L.yTitle, yCount: 4, xFormat: (v) => String(Math.round(v)) }));
  const ts = Array.from({ length: ROUNDS + 1 }, (_, k) => k);
  const hline = (v: number, color: string, dash: string, width = 1.4) =>
    el("line", { x1: fr.left, x2: fr.right, y1: fr.y(v), y2: fr.y(v), stroke: color, "stroke-width": width, "stroke-dasharray": dash });
  out.push(hline(f.avg, C.ink3, "2 3", 1.3));
  if (f.limit !== null) out.push(hline(f.limit, C.ink, "6 4", 1.4));
  for (let k = n - 1; k >= 0; k--) {
    out.push(curve(fr, ts, f.path.map((x) => x[k]), { stroke: k === 0 ? C.ink : C.ink2, "stroke-width": k === 0 ? 2.2 : 1.3, "stroke-opacity": k === 0 ? 1 : 0.85 }));
  }
  // person labels just inside the plot at round 0 (the axis' own numbers sit
  // left of it), spread so that they do not overlap
  const ends = f.x0.map((v, k) => ({ k, y: fr.y(v) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 12) ends[i].y = ends[i - 1].y + 12;
  for (const e of ends) {
    out.push(el("circle", { cx: fr.left, cy: fr.y(f.x0[e.k]), r: 2.6, fill: e.k === 0 ? C.ink : C.ink2 }));
    out.push(text(fr.left + 6, e.y + 4, String(e.k + 1), { "font-size": TYPE.small, fill: C.ink, class: "fig-t-strong fig-t-halo" }));
  }
  out.push(el("line", { x1: fr.x(t), x2: fr.x(t), y1: fr.top, y2: fr.bottom, stroke: R.mark, "stroke-width": 1.4 }));
  // labels of the two reference lines at the right edge
  const refs: { v: number; s: string; cls: string }[] = [{ v: f.avg, s: tpl(L.avg, { m: fixed(f.avg, 2) }), cls: "fig-t-muted" }];
  if (f.limit !== null) refs.push({ v: f.limit, s: tpl(L.lim, { c: fixed(f.limit, 2) }), cls: "fig-t-strong" });
  refs.sort((a, b) => b.v - a.v);
  let lastY = -Infinity;
  for (const r of refs) {
    let yy = fr.y(r.v) - 5;
    if (yy - lastY < 13) yy = lastY + 13;
    lastY = yy;
    out.push(text(fr.right, yy, r.s, { "font-size": TYPE.small, "text-anchor": "end", class: `${r.cls} fig-t-halo` }));
  }
  const bottom = Math.max(fr.bottom + 40, narrow ? 0 : by + boxH);
  return svg(W, bottom + 8, describe(st, lang), ...out);
}

export default defineFigure({
  name: "si-degroot",
  title: { en: "Repeated averaging on a network", zh: "网络上的反复平均" },
  labels,
  params,
  timeline: {
    duration: () => ROUNDS,
    rate: 1.5,
    discrete: true,
    // English reads the position as "t = 2", the axis's own variable, since the
    // keyframe label beside it already says "round 2".
    unit: { symbol: { en: "", zh: "轮" }, value: (t, _p, lang) => (lang === "zh" ? String(Math.round(t)) : `t = ${Math.round(t)}`) },
    keyframes: (_p, lang) => Array.from({ length: ROUNDS + 1 }, (_, k) => ({ t: k, label: lang === "zh" ? `第 ${k} 轮` : `round ${k}` })),
    // Round 2: the last round the text computes by hand.
    poster: () => 2,
  },
  render: (st, lang) => render(st as State<DegrootParams>, lang),
  describe: (st, lang) => describe(st as State<DegrootParams>, lang),
  update(p, key) {
    if (key === "net") return { ...p, w: NATURAL_W[p.net as string] ?? 0.25, seed: 0 };
    return p;
  },
  actions: [
    { label: { en: "New starting opinions", zh: "换一组初始意见" }, run: (p) => ({ ...p, seed: Number(p.seed) + 1 }) },
    { label: { en: "The network's own weights", zh: "恢复网络原来的权重" }, run: (p) => ({ ...p, w: NATURAL_W[p.net as string] ?? 0.25 }) },
  ],
  snapshots: {
    stubborn: (p) => ({ ...p, w: 0.7 }),
    leader: (p) => ({ ...p, net: "leader", w: NATURAL_W.leader }),
    flip: (p) => ({ ...p, net: "flip", w: 0 }),
    flipSelf: (p) => ({ ...p, net: "flip", w: 0.1 }),
    blocks: (p) => ({ ...p, net: "blocks", w: 0.5 }),
  },
});
