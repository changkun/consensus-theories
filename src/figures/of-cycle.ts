// Three nodes, three transactions, nine link delays the reader sets. The figure
// shows each node's receive order, the majority relation on those orders (the
// pairs counted by voting.ts), whether it cycles, and the blocks the ordering
// rule outputs. All the computing is in src/sim/order-fairness.ts.

import { defineFigure, type Lang, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS, R } from "./lib/roles.ts";
import { MARK_DASH, cycleArrow, cycleMarker, decidedFrame } from "./lib/marks.ts";
import {
  ACYCLIC, CYCLIC, DELAYS, ONE, SEND_GAP, TWO_THIRDS, arrivals, fromDelays, nodeLabel, nodeName, profileOf, threshold, txName,
  type Delays, type Gamma, type Outcome,
} from "../sim/order-fairness.ts";
import { cycle } from "../sim/voting.ts";

const N = 3;

const labels = {
  zh: {
    delays: "链路延迟（毫秒）",
    sent: "发出时刻：tx1 第 0、tx2 第 10、tx3 第 20 毫秒",
    orders: "接收顺序（数字是到达时刻）",
    majority: "多数关系",
    rule: "实线：至少 {k} 个节点先收到箭尾的交易",
    output: "输出",
    cyclic: "多数关系成环：{c}。没有一个顺序满足接收顺序公平，三笔交易归入一个区块。",
    total: "多数关系是全序 {o}。按它输出，满足接收顺序公平。",
    partial: "有 {k} 对交易没有 γ 要求的多数，图中画成虚线；这几对的先后由固定规则（编号小的在前）决定。",
    partialOne: "有 {k} 对交易没有 γ 要求的多数，图中画成虚线；这几对的先后由固定规则（编号小的在前）决定。",
    describe: "接收顺序：{orders}。{status}",
  },
  en: {
    delays: "Link delays (ms)",
    sent: "Sent at: tx1 0, tx2 10, tx3 20 ms",
    orders: "Receive orders (arrival time in ms)",
    majority: "Majority relation",
    rule: "Solid: at least {k} nodes agree with the arrow",
    output: "Output",
    cyclic: "The majority relation cycles: {c}. No order satisfies receive-order fairness; the three transactions go into one block.",
    total: "The majority relation is a total order, {o}. Output in that order satisfies receive-order fairness.",
    partial: "{k} pairs lack the majority γ asks for (dashed); a fixed rule (lower number first) orders them.",
    partialOne: "{k} pair lacks the majority γ asks for (dashed); a fixed rule (lower number first) orders it.",
    describe: "Receive orders: {orders}. {status}",
  },
};

const LINKS = [...Array(N * N).keys()].map((k) => ({ node: Math.floor(k / N), tx: k % N }));
// A link is named by its node and transaction numbers, "3-2" for tx2 to node 3.
const linkId = (node: number, tx: number) => `${nodeName(node)}-${tx + 1}`;

const fmt = (d: Delays) => d.flat().join(" ");
const DEFAULT = fmt(CYCLIC);

function parseDelays(s: string): Delays {
  const v = s.trim().split(/\s+/).map(Number);
  return [0, 1, 2].map((i) => v.slice(i * N, i * N + N));
}
const validDelays = (s: string) => {
  const v = s.trim().split(/\s+/).map(Number);
  return v.length === N * N && v.every((x) => (DELAYS as readonly number[]).includes(x)) ? undefined : "expected nine delays from 25, 50, 75, 100";
};

const params = {
  gamma: {
    kind: "choice", label: { en: "γ", zh: "γ" }, default: "2/3", control: "buttons",
    options: [
      { value: "2/3", label: { en: "2/3 (2 of 3 nodes)", zh: "2/3（3 个节点中 2 个）" } },
      { value: "1", label: { en: "1 (all 3 nodes)", zh: "1（全部 3 个节点）" } },
    ],
  },
  link: {
    kind: "choice", label: { en: "Link", zh: "链路" }, default: "3-2", control: "select",
    options: LINKS.map(({ node, tx }) => ({ value: linkId(node, tx), label: { en: `${txName(tx)} → ${nodeLabel(node, "en")}`, zh: `${txName(tx)} → ${nodeLabel(node, "zh")}` } })),
  },
  delays: { kind: "data", label: { en: "Link delays", zh: "链路延迟" }, default: DEFAULT, validate: validDelays },
} as const;

export type CycleParams = { gamma: string; link: string; delays: string };

export const gammaOf = (s: string): Gamma => (s === "1" ? ONE : TWO_THIRDS);
export const compute = (p: CycleParams): Outcome => fromDelays(parseDelays(p.delays), gammaOf(p.gamma));

const pick = (p: CycleParams) => {
  const [node, tx] = p.link.split("-").map((s) => Number(s) - 1);
  return { node, tx };
};

// Set the delay of one link, by index into DELAYS.
function setDelay(p: CycleParams, node: number, tx: number, f: (k: number) => number): CycleParams {
  const d = parseDelays(p.delays);
  const k = (DELAYS as readonly number[]).indexOf(d[node][tx]);
  d[node][tx] = DELAYS[Math.max(0, Math.min(DELAYS.length - 1, f(k)))];
  return { ...p, delays: fmt(d), link: linkId(node, tx) };
}
export const slower = (p: CycleParams) => { const { node, tx } = pick(p); return setDelay(p, node, tx, (k) => k + 1); };
export const faster = (p: CycleParams) => { const { node, tx } = pick(p); return setDelay(p, node, tx, (k) => k - 1); };
export const cycleDelay = (p: CycleParams, node: number, tx: number) => setDelay(p, node, tx, (k) => (k + 1) % DELAYS.length);
const delayAt = (p: CycleParams) => { const { node, tx } = pick(p); return parseDelays(p.delays)[node][tx]; };

function status(o: Outcome, lang: Lang): string {
  const L = labels[lang];
  if (o.cyclic) {
    const c = cycle(profileOf(o.orders))!;
    return tpl(L.cyclic, { c: [...c, c[0]].map(txName).join(" → ") });
  }
  const missing = o.edges.reduce((s, row, a) => s + row.filter((v, b) => a < b && !v && !o.edges[b][a]).length, 0);
  if (missing) return tpl(missing === 1 ? L.partialOne : L.partial, { k: missing });
  return tpl(L.total, { o: o.log.map(txName).join(lang === "zh" ? "、" : ", ") });
}

function describe(st: State<CycleParams>, lang: Lang): string {
  const o = compute(st.p);
  const sep = lang === "zh" ? "、" : ", ";
  const orders = o.orders.map((r, i) => `${nodeLabel(i, lang)}${lang === "zh" ? "：" : ": "}${r.map(txName).join(sep)}`).join(lang === "zh" ? "；" : "; ");
  return tpl(labels[lang].describe, { orders, status: status(o, lang) });
}

// ---- Drawing ------------------------------------------------------------------

export const txChip = (cx: number, cy: number, t: number, w: number, h: number, sub?: string) =>
  g({},
    el("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 4, fill: OPTIONS[t], "fill-opacity": 0.16, stroke: OPTIONS[t], "stroke-width": 1.5 }),
    sub
      ? g({},
        text(cx - 4, cy + 4, txName(t), { "font-size": TYPE.body, "text-anchor": "end", fill: C.ink, class: "fig-t-strong" }),
        text(cx + 2, cy + 4, sub, { "font-size": TYPE.small, "text-anchor": "start", fill: C.ink2, class: "fig-t-num" }))
      : text(cx, cy + 4, txName(t), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));

const heading = (x: number, y: number, s: string) => text(x, y, s, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" });
const small = (x: number, y: number, s: string, a: Record<string, string | number> = {}) =>
  text(x, y, s, { "font-size": TYPE.small, fill: C.ink2, class: "fig-t-muted", ...a });

// DX makes room for the row labels "节点 1" / "Node 1" left of the cells.
const ROW0 = 66, ROWH = 34, DX = 18;

function delayPanel(p: CycleParams, ox: number, oy: number, lang: Lang): string {
  const d = parseDelays(p.delays), sel = pick(p);
  const out = [heading(ox, oy + 14, labels[lang].delays)];
  [0, 1, 2].forEach((t) => out.push(text(ox + DX + 52 + t * 54, oy + 40, txName(t), { "font-size": TYPE.body, "text-anchor": "middle", fill: OPTIONS[t], class: "fig-t-strong" })));
  for (let i = 0; i < N; i++) {
    const y = oy + ROW0 + i * ROWH;
    out.push(text(ox, y + 4, nodeLabel(i, lang), { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" }));
    for (let t = 0; t < N; t++) {
      const on = sel.node === i && sel.tx === t;
      out.push(g({ "data-fig-hit": `c:${i}:${t}`, style: "cursor:pointer" },
        el("rect", { x: ox + DX + 28 + t * 54, y: y - 13, width: 48, height: 26, rx: 4, fill: C.panel, stroke: on ? R.mark : C.rule, "stroke-width": on ? 2.5 : 1 }),
        text(ox + DX + 52 + t * 54, y + 4, d[i][t], { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-num" })));
    }
  }
  out.push(small(ox, oy + ROW0 + 2 * ROWH + 34, labels[lang].sent));
  return g({}, ...out);
}

// The receive orders line up with the delay rows when the panels sit side by side;
// stacked, the first row follows its heading directly.
function ordersPanel(p: CycleParams, o: Outcome, ox: number, oy: number, lang: Lang, row0 = ROW0): string {
  const arr = arrivals(parseDelays(p.delays));
  const out = [heading(ox, oy + 14, labels[lang].orders)];
  o.orders.forEach((r, i) => {
    const y = oy + row0 + i * ROWH;
    out.push(text(ox, y + 4, nodeLabel(i, lang), { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" }));
    // "Node 1" is wider than "节点 1", so the English chips start a little further right.
    r.forEach((t, k) => out.push(txChip(ox + DX + (lang === "zh" ? 50 : 58) + k * 64, y, t, 60, 24, String(arr[i][t]))));
  });
  return g({}, ...out);
}

function majorityPanel(o: Outcome, g0: Gamma, ox: number, oy: number, w: number, lang: Lang): string {
  const k = threshold(N, g0);
  const out = [heading(ox, oy + 14, labels[lang].majority)];
  wrapText(tpl(labels[lang].rule, { k }), w, TYPE.small).forEach((ln, i) => out.push(small(ox, oy + 31 + i * 14, ln)));
  const cx = ox + w / 2, cy = oy + 112, rad = 50, rN = 17;
  const pos = [[cx, cy - rad], [cx + rad * 0.87, cy + rad / 2], [cx - rad * 0.87, cy + rad / 2]];
  const inBlock = (t: number) => o.blocks.find((b) => b.includes(t))!.length > 1;
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) {
    if (a === b || o.before[a][b] <= o.before[b][a]) continue; // draw each pair once, in the majority direction
    const [x1, y1] = pos[a], [x2, y2] = pos[b];
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const edge = o.edges[a][b], hot = edge && inBlock(a) && inBlock(b);
    const col = hot ? R.mark : edge ? C.ink2 : C.ink3;
    const ends = [x1 + ux * rN, y1 + uy * rN, x2 - ux * (rN + 2), y2 - uy * (rN + 2)] as const;
    // An edge of the cycle is drawn as every majority cycle is; the others in ink.
    out.push(hot ? cycleArrow(...ends, "of-arrow-hot", 2.4) : el("line", {
      x1: ends[0], y1: ends[1], x2: ends[2], y2: ends[3], stroke: col, "stroke-width": 1.6,
      "stroke-dasharray": edge ? undefined : MARK_DASH, "marker-end": `url(#of-arrow-${edge ? "on" : "off"})`,
    }));
    // The count sits outside the triangle, beside the middle of the edge.
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, nx = mx - cx, ny = my - cy, nl = Math.hypot(nx, ny) || 1;
    out.push(text(mx + (nx / nl) * 14, my + (ny / nl) * 14 + 4, `${o.before[a][b]}`, { "font-size": TYPE.body, "text-anchor": "middle", fill: col, class: "fig-t-num" }));
  }
  pos.forEach(([x, y], t) => out.push(
    el("circle", { cx: x, cy: y, r: rN, fill: OPTIONS[t], "fill-opacity": 0.16, stroke: OPTIONS[t], "stroke-width": 1.5 }),
    text(x, y + 4, txName(t), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" })));
  return g({}, ...out);
}

function outputRow(o: Outcome, ox: number, oy: number, w: number, lang: Lang): { svg: string; h: number } {
  const out = [heading(ox, oy + 14, labels[lang].output)];
  let x = ox + (lang === "zh" ? 40 : 56);
  o.blocks.forEach((b) => {
    const bw = b.length * 46 + 8;
    // Each delivered block is a chosen outcome: framed in seal red, its chips on top.
    out.push(decidedFrame(x, oy - 2, bw, 30, 5));
    b.forEach((t, k) => out.push(txChip(x + 27 + k * 46, oy + 13, t, 40, 22)));
    x += bw + 8;
  });
  const lines = wrapText(status(o, lang), w, TYPE.body);
  lines.forEach((ln, i) => out.push(text(ox, oy + 50 + i * 16, ln, { "font-size": TYPE.body, fill: C.ink })));
  return { svg: g({}, ...out), h: 50 + lines.length * 16 };
}

function render(st: State<CycleParams>, lang: Lang): string {
  const p = st.p, o = compute(p), narrow = st.w < 480;
  const W = narrow ? 330 : 660;
  const defs = el("defs", {},
    el("marker", { id: "of-arrow-on", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, el("path", { d: "M0,0L10,5L0,10z", fill: C.ink2 })),
    cycleMarker("of-arrow-hot", 6),
    // A pair short of the threshold keeps a light arrowhead, so its count still reads in one direction.
    el("marker", { id: "of-arrow-off", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, el("path", { d: "M0,0L10,5L0,10z", fill: C.ink3 })));
  const parts: string[] = [defs];
  let h: number;
  if (narrow) {
    parts.push(delayPanel(p, 8, 0, lang));
    parts.push(ordersPanel(p, o, 8, 196, lang, 44));
    parts.push(majorityPanel(o, gammaOf(p.gamma), 8, 336, W - 16, lang));
    const row = outputRow(o, 8, 530, W - 16, lang);
    parts.push(row.svg);
    h = 530 + row.h + 8;
  } else {
    parts.push(delayPanel(p, 8, 0, lang));
    parts.push(ordersPanel(p, o, 218, 0, lang));
    parts.push(majorityPanel(o, gammaOf(p.gamma), 458, 0, 194, lang));
    const row = outputRow(o, 8, 198, W - 16, lang);
    parts.push(row.svg);
    h = 198 + row.h + 8;
  }
  return svg(W, h, describe(st, lang), ...parts);
}

export default defineFigure({
  name: "of-cycle",
  title: { en: "Link delays, receive orders, and the majority cycle", zh: "链路延迟、接收顺序与多数循环" },
  labels,
  params,
  render: (st, lang) => render(st as State<CycleParams>, lang),
  describe: (st, lang) => describe(st as State<CycleParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("c:")) return null;
    const [, i, t] = e.target.split(":").map(Number);
    return cycleDelay(p as CycleParams, i, t);
  },
  actions: [
    { label: { en: "Slower by 25 ms", zh: "延迟加 25 毫秒" }, run: (p) => slower(p as CycleParams), enabled: (p) => delayAt(p as CycleParams) < DELAYS[DELAYS.length - 1] },
    { label: { en: "Faster by 25 ms", zh: "延迟减 25 毫秒" }, primary: true, run: (p) => faster(p as CycleParams), enabled: (p) => delayAt(p as CycleParams) > DELAYS[0] },
    { label: { en: "The acyclic example", zh: "无环的例子" }, run: (p) => ({ ...(p as CycleParams), delays: fmt(ACYCLIC), link: "3-2" }) },
  ],
  hint: {
    en: "Click a delay to step it through 25, 50, 75, and 100 ms, or pick a link and use the buttons.",
    zh: "点击一个延迟，它依次取 25、50、75、100 毫秒；也可以选一条链路，再用按钮加减。",
  },
  snapshots: {
    // tx2 reaches node 3 25 ms sooner: node 3 receives 2,3,1 and the cycle is gone.
    acyclic: (p) => faster(p as CycleParams),
    // The cyclic example at γ = 1: no pair is unanimous.
    unanimous: (p) => ({ ...(p as CycleParams), gamma: "1" }),
  },
});

export { DEFAULT as CYCLE_DEFAULT, SEND_GAP };
