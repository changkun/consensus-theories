// Five transactions at three nodes: the reader edits the receive orders by
// swapping neighbours, and the figure draws the graph of the ordering rule
// (an edge where at least γn nodes received the tail first), laid out by the
// blocks it delivers: one column per block, left to right in delivery order.
// A strongly connected component with more than one member is one block.
// The computing is in src/sim/order-fairness.ts.

import { defineFigure, type Lang, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS, R } from "./lib/roles.ts";
import { cycleMarker, decidedFrame } from "./lib/marks.ts";
import { FIVE, formatOrders, nodeLabel, nodeName, outcome, parseOrders, threshold, txName, type Outcome } from "../sim/order-fairness.ts";
import { gammaOf, txChip } from "./of-cycle.ts";

// X0 is the centre of the first chip, right of the row labels "节点 1" / "Node 1".
const N = 3, M = 5, X0 = 64;

const labels = {
  zh: {
    orders: "接收顺序（点击一笔交易，与相邻的一笔交换）",
    graph: "依赖图：至少 {k} 个节点先收到箭尾的交易时连一条边",
    output: "输出",
    cyclic: "{b} 互相可达，归入同一个区块；区块内部按编号排列，这一步不看接收顺序。",
    partial: "没有循环。有 {k} 对交易之间没有边，它们的先后由固定规则（编号小的在前）决定。",
    partialOne: "没有循环。有 {k} 对交易之间没有边，它们的先后由固定规则（编号小的在前）决定。",
    total: "没有循环，每一对之间都有边，输出满足接收顺序公平。",
    describe: "接收顺序：{orders}。输出：{log}。{status}",
  },
  en: {
    orders: "Receive orders (click a transaction to swap it with a neighbor)",
    graph: "Dependency graph: an arrow wherever at least {k} nodes agree with it",
    output: "Output",
    cyclic: "{b} reach one another and form one block; inside it the transactions are listed by number, not by any receive order.",
    partial: "No cycle. {k} pairs have no edge; a fixed rule (lower number first) orders them.",
    partialOne: "No cycle. {k} pair has no edge; a fixed rule (lower number first) orders it.",
    total: "No cycle, every pair has an edge, and the output satisfies receive-order fairness.",
    describe: "Receive orders: {orders}. Output: {log}. {status}",
  },
};

const params = {
  gamma: {
    kind: "choice", label: { en: "γ", zh: "γ" }, default: "2/3", control: "buttons",
    options: [
      { value: "2/3", label: { en: "2/3 (2 of 3 nodes)", zh: "2/3（3 个节点中 2 个）" } },
      { value: "1", label: { en: "1 (all 3 nodes)", zh: "1（全部 3 个节点）" } },
    ],
  },
  node: {
    kind: "choice", label: { en: "Node", zh: "节点" }, default: "2", control: "select",
    options: [0, 1, 2].map((i) => ({ value: nodeName(i), label: { en: nodeLabel(i, "en"), zh: nodeLabel(i, "zh") } })),
  },
  pos: {
    kind: "choice", label: { en: "Swap places", zh: "交换的位置" }, default: 3, control: "select",
    options: [1, 2, 3, 4].map((k) => ({ value: k, label: { en: `${k} and ${k + 1}`, zh: `第 ${k} 与第 ${k + 1} 位` } })),
  },
  orders: {
    kind: "data", label: { en: "Receive orders", zh: "接收顺序" }, default: FIVE,
    validate: (v: string) => { try { const o = parseOrders(v); return o.length === N && o[0].length === M ? undefined : "three orders of five"; } catch { return "three orders of five, like 12345 13425 14235"; } },
  },
} as const;

export type BlocksParams = { gamma: string; node: string; pos: number; orders: string };

export const computeBlocks = (p: BlocksParams): Outcome => outcome(parseOrders(p.orders), gammaOf(p.gamma));

// Swap the transactions at places pos and pos+1 (1-based) of one node's order.
export function swap(p: BlocksParams, node: number, pos: number): BlocksParams {
  const o = parseOrders(p.orders);
  const k = pos - 1;
  [o[node][k], o[node][k + 1]] = [o[node][k + 1], o[node][k]];
  return { ...p, orders: formatOrders(o), node: nodeName(node), pos };
}
export const swapSelected = (p: BlocksParams) => swap(p, Number(p.node) - 1, Number(p.pos));

function status(o: Outcome, lang: Lang): string {
  const L = labels[lang];
  const big = o.blocks.filter((b) => b.length > 1);
  if (big.length) return tpl(L.cyclic, { b: big.map((b) => `{${b.map(txName).join(", ")}}`).join(lang === "zh" ? "、" : ", ") });
  const missing = o.edges.reduce((s, row, a) => s + row.filter((v, b) => a < b && !v && !o.edges[b][a]).length, 0);
  return missing ? tpl(missing === 1 ? L.partialOne : L.partial, { k: missing }) : L.total;
}

function describe(st: State<BlocksParams>, lang: Lang): string {
  const o = computeBlocks(st.p);
  const sep = lang === "zh" ? "、" : ", ";
  const orders = o.orders.map((r, i) => `${nodeLabel(i, lang)}${lang === "zh" ? "：" : ": "}${r.map(txName).join(sep)}`).join(lang === "zh" ? "；" : "; ");
  const log = o.blocks.map((b) => b.map(txName).join(" ")).join(" | ");
  return tpl(labels[lang].describe, { orders, log, status: status(o, lang) });
}

// ---- Drawing ------------------------------------------------------------------

const heading = (x: number, y: number, s: string, w: number) =>
  wrapText(s, w, TYPE.small).map((ln, i) => text(x, y + i * 14, ln, { "font-size": TYPE.small, fill: C.ink2, class: "fig-t-muted" }));

function ordersPanel(p: BlocksParams, o: Outcome, ox: number, oy: number, w: number, lang: Lang): { svg: string; h: number } {
  const head = heading(ox, oy + 11, labels[lang].orders, w);
  const top = oy + head.length * 14 + 18;
  const sel = { node: Number(p.node) - 1, pos: Number(p.pos) - 1 };
  const out = [...head];
  o.orders.forEach((r, i) => {
    const y = top + i * 34;
    out.push(text(ox, y + 4, nodeLabel(i, lang), { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" }));
    // "Node 1" is wider than "节点 1", so the English chips start a little further right.
    const x0 = ox + X0 + (lang === "zh" ? 0 : 6);
    r.forEach((t, k) => out.push(g({ "data-fig-hit": `o:${i}:${k}`, style: "cursor:pointer" }, txChip(x0 + k * 52, y, t, 44, 24))));
    if (i === sel.node) {
      const x1 = x0 + sel.pos * 52 - 24, x2 = x0 + (sel.pos + 1) * 52 + 24;
      out.push(el("path", { d: `M${x1},${y + 15}L${x1},${y + 18}L${x2},${y + 18}L${x2},${y + 15}`, fill: "none", stroke: R.mark, "stroke-width": 2 }));
    }
  });
  return { svg: g({}, ...out), h: top - oy + 2 * 34 + 22 };
}

function graphPanel(o: Outcome, k: number, ox: number, oy: number, w: number, lang: Lang): { svg: string; h: number } {
  const head = heading(ox, oy + 11, tpl(labels[lang].graph, { k }), w);
  const nb = o.blocks.length, colW = w / nb, rowH = 40, rN = 16;
  const tall = Math.max(...o.blocks.map((b) => b.length));
  // The longest edge between blocks decides how high its arc climbs.
  const where: Array<{ x: number; y: number; col: number; row: number }> = [];
  let span = 1;
  o.blocks.forEach((b, c) => b.forEach((t, r) => { where[t] = { x: 0, y: 0, col: c, row: r }; }));
  o.edges.forEach((row, a) => row.forEach((v, b) => { if (v) span = Math.max(span, Math.abs(where[b].col - where[a].col)); }));
  const arcRoom = span > 1 ? 14 + 12 * (span - 1) : 0;
  const top = oy + head.length * 14 + 14 + arcRoom;
  const mid = top + (tall * rowH) / 2;
  o.blocks.forEach((b, c) => b.forEach((t, r) => {
    where[t].x = ox + colW * (c + 0.5);
    where[t].y = mid + (r - (b.length - 1) / 2) * rowH;
  }));
  const stackTop = mid - (tall * rowH) / 2 + rowH / 2 - rN;
  const out = [...head];
  // A grey frame groups a block of more than one transaction; the cycle inside it is
  // told by its magenta arcs, as every majority cycle is, not by the frame.
  o.blocks.forEach((b, c) => {
    if (b.length < 2) return;
    const x = ox + colW * (c + 0.5), h = b.length * rowH;
    out.push(el("rect", { x: x - 34, y: mid - h / 2 - 2, width: 68, height: h + 4, rx: 8, fill: "none", stroke: C.rule, "stroke-width": 1.2 }));
  });
  o.edges.forEach((row, a) => row.forEach((v, b) => {
    if (!v) return;
    const A = where[a], B = where[b];
    if (A.col === B.col) {
      // Inside a block: an arc on the right going down, on the left going up.
      const side = B.row > A.row ? 1 : -1, cx = A.x + side * (24 + 10 * Math.abs(B.row - A.row)), cy = (A.y + B.y) / 2;
      const s = toward(A.x, A.y, cx, cy, rN), e = toward(B.x, B.y, cx, cy, rN + 2);
      out.push(el("path", { d: `M${s[0]},${s[1]}Q${cx},${cy} ${e[0]},${e[1]}`, fill: "none", stroke: R.mark, "stroke-width": 2, "marker-end": "url(#of-b-hot)" }));
      return;
    }
    const d = B.col - A.col;
    if (d === 1) {
      const s = toward(A.x, A.y, B.x, B.y, rN), e = toward(B.x, B.y, A.x, A.y, rN + 2);
      out.push(el("line", { x1: s[0], y1: s[1], x2: e[0], y2: e[1], stroke: C.ink3, "stroke-width": 1.2, "marker-end": "url(#of-b-on)" }));
      return;
    }
    // A cubic whose top sits at `peak`. Longer edges leave and arrive more steeply,
    // so arcs of different lengths meet a node at different points of its rim.
    const peak = stackTop - 8 - 12 * (d - 2);
    const cy = (peak - (A.y + B.y) / 8) / 0.75;
    const steep = Math.tan((Math.min(80, 25 + 27 * (d - 2)) * Math.PI) / 180);
    const ax = Math.min(0.95 * (B.x - A.x) / 2, (Math.min(A.y, B.y) - cy) / steep);
    const c1: [number, number] = [A.x + ax, cy], c2: [number, number] = [B.x - ax, cy];
    const s = toward(A.x, A.y, c1[0], c1[1], rN), e = toward(B.x, B.y, c2[0], c2[1], rN + 2);
    out.push(el("path", { d: `M${s[0]},${s[1]}C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${e[0]},${e[1]}`, fill: "none", stroke: C.ink3, "stroke-width": 1.2, "marker-end": "url(#of-b-on)" }));
  }));
  where.forEach(({ x, y }, t) => out.push(
    el("circle", { cx: x, cy: y, r: rN, fill: C.paper, stroke: "none" }),
    el("circle", { cx: x, cy: y, r: rN, fill: OPTIONS[t], "fill-opacity": 0.16, stroke: OPTIONS[t], "stroke-width": 1.5 }),
    text(x, y + 4, txName(t), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" })));
  return { svg: g({}, ...out), h: mid + (tall * rowH) / 2 - oy + 6 };
}

function toward(x: number, y: number, tx: number, ty: number, d: number): [number, number] {
  const L = Math.hypot(tx - x, ty - y) || 1;
  return [x + ((tx - x) / L) * d, y + ((ty - y) / L) * d];
}

function outputRow(o: Outcome, ox: number, oy: number, w: number, lang: Lang): { svg: string; h: number } {
  const out = [text(ox, oy + 17, labels[lang].output, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" })];
  const chipW = w < 400 ? 36 : 40, step = chipW + 4;
  let x = ox + (lang === "zh" ? 36 : 52);
  o.blocks.forEach((b) => {
    const bw = b.length * step + 6;
    // Each delivered block is a chosen outcome: framed in seal red, its chips on top.
    out.push(decidedFrame(x, oy, bw, 30, 5));
    b.forEach((t, k) => out.push(txChip(x + 3 + step / 2 + k * step, oy + 15, t, chipW, 22)));
    x += bw + 6;
  });
  const lines = wrapText(status(o, lang), w, TYPE.body);
  lines.forEach((ln, i) => out.push(text(ox, oy + 52 + i * 16, ln, { "font-size": TYPE.body, fill: C.ink })));
  return { svg: g({}, ...out), h: 52 + lines.length * 16 };
}

function render(st: State<BlocksParams>, lang: Lang): string {
  const p = st.p, o = computeBlocks(p), narrow = st.w < 480;
  const W = narrow ? 330 : 660, k = threshold(N, gammaOf(p.gamma));
  const defs = el("defs", {},
    el("marker", { id: "of-b-on", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, el("path", { d: "M0,0L10,5L0,10z", fill: C.ink3 })),
    cycleMarker("of-b-hot", 6));
  const parts: string[] = [defs];
  let h: number;
  if (narrow) {
    const a = ordersPanel(p, o, 8, 0, W - 16, lang);
    const b = graphPanel(o, k, 8, a.h + 4, W - 16, lang);
    const c = outputRow(o, 8, a.h + b.h + 14, W - 16, lang);
    parts.push(a.svg, b.svg, c.svg);
    h = a.h + b.h + c.h + 22;
  } else {
    const a = ordersPanel(p, o, 8, 0, 300, lang);
    const b = graphPanel(o, k, 322, 0, 330, lang);
    const top = Math.max(a.h, b.h) + 10;
    const c = outputRow(o, 8, top, W - 16, lang);
    parts.push(a.svg, b.svg, c.svg);
    h = top + c.h + 8;
  }
  return svg(W, h, describe(st, lang), ...parts);
}

export default defineFigure({
  name: "of-blocks",
  title: { en: "A majority cycle becomes one block", zh: "多数循环归入一个区块" },
  labels,
  params,
  render: (st, lang) => render(st as State<BlocksParams>, lang),
  describe: (st, lang) => describe(st as State<BlocksParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("o:")) return null;
    const [, i, k] = e.target.split(":").map(Number);
    // The last transaction swaps with its left neighbour.
    return swap(p as BlocksParams, i, k === M - 1 ? M - 1 : k + 1);
  },
  actions: [
    { label: { en: "Swap the two", zh: "交换这两笔" }, primary: true, run: (p) => swapSelected(p as BlocksParams) },
  ],
  hint: {
    en: "Click a transaction to swap it with the one on its right (the last one swaps with the one on its left), or pick a node and two places and press the button.",
    zh: "点击一笔交易，它和右边的一笔交换位置（最后一笔和左边的一笔交换）；也可以选节点和位置，再按按钮。",
  },
  snapshots: {
    // Node 2 swaps tx4 and tx2 (places 3 and 4): it receives 1,3,2,4,5 and the cycle is gone.
    broken: (p) => swapSelected(p as BlocksParams),
    // γ = 1: no edge among tx2, tx3, tx4; five blocks of one.
    unanimous: (p) => ({ ...(p as BlocksParams), gamma: "1" }),
  },
});
