// Dietrich and Spiekermann's causal networks and their four independence
// conditions. The reader picks a network; the figure draws it and lists, for
// each condition, what the opinions are conditioned on, whether Theorem 1 or
// its corollary guarantees independence, and, on example numbers for that
// network, how far the two opinions and the two events "this voter is right"
// are from independent. A jury theorem needs the second number to be zero.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { arrowMarker, el, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { fixed, tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { truthRing } from "./lib/marks.ts";
import { conditioningSet, EXAMPLE_MODELS, guaranteed, measure, NETWORKS, NOTIONS, type Notion } from "../sim/jury-causal.ts";

const labels = {
  zh: {
    fig1: "状态直接影响两人的判断", fig2: "状态之外还有一个共同原因 c（例如天气）", fig3: "状态只通过共同的证据 c 影响判断",
    fig5: "c 同时影响状态和判断（买过氰化物）", fig6a: "判断影响状态（自我实现的预言）", fig6b: "两人各自的原因共同决定状态（会面）",
    UI: "无条件", SI: "给定状态", CI: "给定共同原因", PI: "给定问题",
    cond: "条件", thm: "定理保证", op: "判断的偏差", corr: "对错的偏差",
    yes: "保证", no: "不保证", none: "无",
    note: "偏差：这组示例数值下条件概率与乘积之差的最大值，0 表示独立，不是相关系数。陪审团定理要的是“对错”独立。",
    describe: "网络：{name}。{rows}",
    row: "{notion}（以 {cond} 为条件）{g}，示例中判断的偏差 {o}，对错的偏差 {r}。",
  },
  en: {
    fig1: "the state directly causes both opinions", fig2: "a second common cause c besides the state (the weather)", fig3: "the state acts only through shared evidence c",
    fig5: "c causes the state and the opinions (the cyanide purchase)", fig6a: "the opinions cause the state (a self-fulfilling prophecy)", fig6b: "private causes of the opinions jointly cause the state (the meeting)",
    UI: "unconditional", SI: "the state", CI: "common causes", PI: "the problem",
    cond: "condition", thm: "theorem", op: "opinions", corr: "correctness",
    yes: "yes", no: "no", none: "nothing",
    note: "The last two columns give the gap for the opinions and for correctness: the largest difference between a conditional probability and the product, on this network's example numbers; 0 means independent. It is not a correlation coefficient. A jury theorem needs correctness to be independent.",
    describe: "Network: {name}. {rows}",
    row: "{notion} (given {cond}): guaranteed by the theorem, {g}; in the example, the gap is {o} for the opinions and {r} for correctness.",
  },
};

const params = {
  net: {
    kind: "choice", label: { en: "Network", zh: "因果网络" }, default: "fig3", control: "select",
    options: [
      { value: "fig1", label: { en: "Fig. 1: state only", zh: "原文图 1：只有状态" } },
      { value: "fig2", label: { en: "Fig. 2: two common causes", zh: "原文图 2：两个共同原因" } },
      { value: "fig3", label: { en: "Fig. 3: shared evidence", zh: "原文图 3：共同的证据" } },
      { value: "fig5", label: { en: "Fig. 5: a cause of the state", zh: "原文图 5：状态的原因" } },
      { value: "fig6a", label: { en: "Fig. 6a: opinions cause the state", zh: "原文图 6a：判断决定状态" } },
      { value: "fig6b", label: { en: "Fig. 6b: private causes", zh: "原文图 6b：各自的原因" } },
    ],
  },
} as const;

type P = { net: string };
type L = typeof labels.zh;
const lab = (lang: "en" | "zh"): L => labels[lang] ?? labels.en;

// Node positions in a unit box, per network.
const LAYOUT: Record<string, Record<string, [number, number]>> = {
  fig1: { x: [0.5, 0.12], o1: [0.18, 0.88], o2: [0.82, 0.88] },
  fig2: { x: [0.25, 0.12], c: [0.75, 0.12], o1: [0.25, 0.88], o2: [0.75, 0.88] },
  fig3: { x: [0.5, 0.08], c: [0.5, 0.48], o1: [0.18, 0.9], o2: [0.82, 0.9] },
  fig5: { c: [0.5, 0.1], x: [0.5, 0.9], o1: [0.12, 0.62], o2: [0.88, 0.62] },
  fig6a: { o1: [0.18, 0.12], o2: [0.82, 0.12], x: [0.5, 0.88] },
  fig6b: { c1: [0.12, 0.1], c2: [0.88, 0.1], o1: [0.12, 0.88], o2: [0.88, 0.88], x: [0.5, 0.55] },
};

const num = (v: number) => (v < 1e-12 ? "0" : fixed(v, 3));

function rows(net: string) {
  const n = NETWORKS[net], g = guaranteed(n), m = measure(n, EXAMPLE_MODELS[net]);
  return NOTIONS.map((k) => ({ k, cond: conditioningSet(n, k), g: g[k], o: m[k].opinions, r: m[k].correct }));
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const L = lab(lang);
  const rs = rows(st.p.net).map((r) => tpl(L.row, {
    notion: `${r.k} ${L[r.k as Notion]}`, cond: r.cond.length ? r.cond.join(", ") : L.none, g: r.g ? L.yes : L.no, o: num(r.o), r: num(r.r),
  }));
  return tpl(L.describe, { name: L[st.p.net as keyof L], rows: rs.join(" ") });
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const L = lab(lang), net = st.p.net, network = NETWORKS[net];
  const W = st.w, narrow = W < 480;
  const out: string[] = [el("defs", {}, arrowMarker(`${st.uid}-arr`, C.ink2, 7))];

  // Caption of the network.
  const cap = wrapText(L[net as keyof L], W - 24, TYPE.label);
  cap.forEach((ln, i) => out.push(text(12, 18 + i * 18, ln, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" })));
  const top = 18 + cap.length * 18 + 6;

  // The graph: on the left at full width, on top on a phone.
  const gw = narrow ? W - 24 : 230, gh = narrow ? 150 : 190;
  const gx = 12, gy = top;
  const rad = 17;
  const pos = (id: string): [number, number] => {
    const [u, v] = LAYOUT[net][id];
    return [gx + rad + u * (gw - 2 * rad), gy + rad + v * (gh - 2 * rad)];
  };
  for (const [a, b] of network.edges) {
    const [x1, y1] = pos(a), [x2, y2] = pos(b);
    const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    out.push(el("line", { x1: x1 + ux * rad, y1: y1 + uy * rad, x2: x2 - ux * (rad + 2), y2: y2 - uy * (rad + 2), stroke: C.ink2, "stroke-width": 1.5, "marker-end": `url(#${st.uid}-arr)` }));
  }
  for (const nd of network.nodes) {
    const [cx, cy] = pos(nd.id);
    if (nd.kind === "state") out.push(truthRing(cx, cy, rad, 2, C.panel));
    else if (nd.kind === "opinion") out.push(el("circle", { cx, cy, r: rad, fill: C.panel, stroke: C.ink, "stroke-width": 1.5 }));
    else out.push(el("rect", { x: cx - rad, y: cy - rad * 0.8, width: 2 * rad, height: 1.6 * rad, rx: 4, fill: C.panel, stroke: C.ink3, "stroke-width": 1.5 }));
    const lbl = nd.id.replace(/^([a-z])(\d)$/, "$1_$2");
    // Subscripted symbols are set at 15 px so the lowered digit stays legible.
    out.push(text(cx, cy + 5, lbl, { "font-size": 15, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
  }

  // The table.
  const tx = narrow ? 12 : gx + gw + 26, ty = narrow ? gy + gh + 22 : top + 4;
  const tw = W - tx - 12;
  const cols = narrow
    ? [0, 0.38, 0.6, 0.8].map((f) => tx + f * tw)
    : [0, 0.33, 0.55, 0.78].map((f) => tx + f * tw);
  const headY = ty + 12;
  const heads = [L.cond, L.thm, L.op, L.corr];
  heads.forEach((h, i) => out.push(text(cols[i] + (i ? 0 : 0), headY, h, { "font-size": TYPE.small, class: "fig-t-muted" })));
  out.push(el("line", { x1: tx, x2: tx + tw, y1: headY + 7, y2: headY + 7, stroke: C.rule }));
  const rh = 38;
  rows(net).forEach((r, i) => {
    const y = headY + 26 + i * rh;
    out.push(text(cols[0], y, `${r.k}`, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" }));
    out.push(text(cols[0] + 26, y, L[r.k as Notion], { "font-size": TYPE.small, class: "fig-t-muted" }));
    const condStr = r.cond.length ? r.cond.map((v) => v.replace(/^([a-z])(\d)$/, "$1_$2")).join(", ") : L.none;
    out.push(text(cols[0], y + 16, condStr, { "font-size": TYPE.small, fill: C.ink2 }));
    // A guarantee is a check mark; its absence a dash. Ink for both: green is the
    // state's, the truth of the problem, and a guarantee is not an answer.
    out.push(text(cols[1], y + 8, r.g ? `✓ ${L.yes}` : `– ${L.no}`, { "font-size": TYPE.small, fill: r.g ? C.ink : C.ink2, class: r.g ? "fig-t-strong" : "" }));
    out.push(text(cols[2], y + 8, num(r.o), { "font-size": TYPE.body, fill: r.o < 1e-12 ? C.ink3 : C.ink, class: "fig-t-num" }));
    out.push(text(cols[3], y + 8, num(r.r), { "font-size": TYPE.body, fill: r.r < 1e-12 ? C.ink3 : R.mark, class: r.r < 1e-12 ? "fig-t-num" : "fig-t-num fig-t-strong" }));
    if (i < 3) out.push(el("line", { x1: tx, x2: tx + tw, y1: y + 22, y2: y + 22, stroke: C.grid }));
  });
  const tableBottom = headY + 26 + 3 * rh + 24;
  const bottom = Math.max(tableBottom, narrow ? 0 : gy + gh);
  const note = wrapText(L.note, W - 24, TYPE.small);
  note.forEach((ln, i) => out.push(text(12, bottom + 18 + i * 15, ln, { "font-size": TYPE.small, class: "fig-t-muted" })));
  return svg(W, bottom + 18 + note.length * 15 + 4, describe(st, lang), ...out);
}

export default defineFigure({
  name: "jt-causal",
  title: { en: "Causal networks and four kinds of independence", zh: "因果网络与四种独立性" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    fig1: () => ({ net: "fig1" }),
    fig5: () => ({ net: "fig5" }),
    fig6a: () => ({ net: "fig6a" }),
  },
});
