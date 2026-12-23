// Three replicas of one deterministic state machine (src/sim/im-smr.ts) run
// the same three commands, each in its own order. Replica 1's order is fixed;
// the reader sets the other two. The final states agree exactly when the two
// commands on x run in the same order: the command on y commutes with both.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { cross, FAULT_DASH } from "./lib/marks.ts";
import { ORDERS, same, trace, type KV } from "../sim/im-smr.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    replica: "副本 {i}", start: "初始", final: "最终", startState: "{start}：{kv}",
    differs: "与副本 1 不同", agrees: "与副本 1 相同",
    s_all: "三个副本的最终状态相同。",
    s_some: "副本 {list} 的最终状态与副本 1 不同：它执行两条写 x 的命令的顺序不同。",
    s_some2: "副本 {list} 的最终状态与副本 1 不同：它们执行两条写 x 的命令的顺序都不同。",
    describe: "副本 1 的顺序是 {o1}，副本 2 是 {o2}，副本 3 是 {o3}。{summary}",
  },
  en: {
    replica: "Replica {i}", start: "start", final: "final", startState: "{start}: {kv}",
    differs: "differs", agrees: "agrees",
    s_all: "The three replicas end in the same state.",
    s_some: "Replica {list} ends in a state other than replica 1's: it executes the two writes to x in the other order.",
    s_some2: "Replicas {list} end in states other than replica 1's: each executes the two writes to x in the other order.",
    describe: "Replica 1 executes {o1}, replica 2 {o2}, replica 3 {o3}. {summary}",
  },
};

const NUM = ["①", "②", "③"];
const CMD_TEXT = ["x ← 5", "x ← x + 1", "y ← y + 1"];
const CMD_COLOR = [R.a, R.b, R.c];
const idx = (id: string) => Number(id.slice(1)) - 1;
const orderLabel = (o: string[]) => o.map((id) => NUM[idx(id)]).join(" ");

const orderParam = (i: number, def: number) => ({
  kind: "choice" as const, label: { en: `Order at replica ${i}`, zh: `副本 ${i} 的顺序` }, default: def, control: "select" as const,
  options: ORDERS.map((o, k) => ({ value: k, label: { en: orderLabel(o), zh: orderLabel(o) } })),
});

const params = {
  order2: orderParam(2, 2),
  order3: orderParam(3, 4),
} as const;

type P = { order2: number; order3: number };

const orders = (p: P) => [ORDERS[0], ORDERS[Number(p.order2)], ORDERS[Number(p.order3)]];
const finals = (p: P): KV[] => orders(p).map((o) => trace(o)[3]);
const kvText = (s: KV) => `x = ${s.x}, y = ${s.y}`;

function summary(p: P, lang: Lang): string {
  const L = labels[lang];
  const f = finals(p);
  const off = [2, 3].filter((i) => !same(f[i - 1], f[0]));
  return off.length ? tpl(off.length > 1 ? L.s_some2 : L.s_some, { list: off.join(lang === "zh" ? "、" : " and ") }) : L.s_all;
}

function describe(st: State<P>, lang: Lang): string {
  const o = orders(st.p);
  return tpl(labels[lang].describe, { o1: orderLabel(o[0]), o2: orderLabel(o[1]), o3: orderLabel(o[2]), summary: summary(st.p, lang) });
}

function render(st: State<P>, lang: Lang): string {
  const p = st.p;
  const L = labels[lang];
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 6 : 12, gap = narrow ? 5 : 14;
  const cw = (W - 2 * pad - 2 * gap) / 3;
  const os = orders(p), f = finals(p);
  const out: string[] = [];
  const rowH = 38;
  os.forEach((o, k) => {
    const x = pad + k * (cw + gap);
    const states = trace(o);
    const off = k > 0 && !same(f[k], f[0]);
    let y = 18;
    out.push(text(x + cw / 2, y, tpl(L.replica, { i: k + 1 }), { "font-size": TYPE.label, "text-anchor": "middle", class: "fig-t-strong", fill: C.ink }));
    y += 10;
    out.push(el("rect", { x, y, width: cw, height: 24, rx: 4, fill: C.panel, stroke: C.rule }));
    out.push(text(x + cw / 2, y + 16, tpl(L.startState, { start: L.start, kv: kvText(states[0]) }), { "font-size": 11, "text-anchor": "middle", fill: C.ink2, class: "fig-t-num" }));
    y += 24;
    o.forEach((id, j) => {
      const ci = idx(id);
      const yy = y + j * rowH;
      // The command, in its color, then the state it leads to; the state after
      // the last command is the final state, drawn below.
      out.push(el("rect", { x: x + 4, y: yy + 5, width: cw - 8, height: 18, rx: 9, fill: C.paper, stroke: CMD_COLOR[ci], "stroke-width": 1.6 }));
      out.push(text(x + cw / 2, yy + 18, `${NUM[ci]} ${CMD_TEXT[ci]}`, { "font-size": 11, "text-anchor": "middle", fill: C.ink, class: "fig-t-num" }));
      if (j < 2) out.push(text(x + cw / 2, yy + rowH - 3, kvText(states[j + 1]), { "font-size": 11, "text-anchor": "middle", fill: C.ink2, class: "fig-t-num" }));
    });
    y += 3 * rowH - 8;
    // The final state, marked when it differs from replica 1's.
    out.push(el("rect", { x, y, width: cw, height: 26, rx: 5, fill: C.paper, stroke: off ? R.fault : C.ink2, "stroke-width": 1.6, "stroke-dasharray": off ? FAULT_DASH : undefined }));
    out.push(text(x + cw / 2, y + 17, `${L.final} ${kvText(f[k])}`, { "font-size": 11, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong fig-t-num" }));
    if (k > 0) {
      const note = off ? L.differs : L.agrees;
      out.push(text(x + cw / 2 + (off ? 7 : 0), y + 42, note, { "font-size": 11, "text-anchor": "middle", fill: off ? R.fault : C.ink2 }));
      if (off) out.push(cross(x + cw / 2 - labelWidth(note, 6.3, 11) / 2 - 2, y + 38, 4));
    }
  });
  const yS = 28 + 24 + 3 * rowH - 8 + 26 + 38;
  const lines = wrapText(summary(p, lang), W - 2 * pad, 12);
  lines.forEach((ln, i) => out.push(text(pad, yS + i * 18, ln, { "font-size": 12, fill: C.ink })));
  return svg(W, yS + Math.max(lines.length, narrow ? 3 : 2) * 18, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "im-smr",
  title: { en: "Three replicas, three commands, three orders", zh: "三个副本以各自的顺序执行同样的三条命令" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    // Replica 2 runs the commands on x in replica 1's order: all three agree.
    agree: (p) => ({ ...p, order2: 1 }),
  },
});
