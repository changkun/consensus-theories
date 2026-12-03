// The two generals with a handshake of k messages (src/sim/im-generals.ts).
// Left: the run the reader picked, as a message chart; any message may be
// lost, and the ones after a lost message are never sent. Right: every run of
// the handshake under the current rule, with who attacks in each. Whatever
// rule the reader sets, some run splits the generals, or they do not attack
// even when every message arrives, or one attacks with nothing received.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText, arrowMarker } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { cross, FAULT_DASH } from "./lib/marks.ts";
import { chainRuns, fullRule, senderOf, verdict, type ChainRun } from "../sim/im-generals.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    A: "将军 A", B: "将军 B", msg1: "黎明进攻", ack: "确认 {j}",
    lostTag: "丢失", unsent: "未发出",
    attack: "进攻", stay: "不进攻",
    runs: "所有可能的执行", colRun: "执行", colGot: "A / B 收到", colA: "A", colB: "B",
    none: "全部送达", firstLost: "第 {j} 条丢失",
    v_ok: "两人都进攻", v_no: "都不进攻", v_split: "只有 {who} 进攻",
    s_split: "第 {list} 条消息丢失时，两人的行动不同。",
    s_never: "全部送达时两人也不进攻。",
    s_alone: "一条消息都没收到，{who} 就进攻了。", s_aloneBoth: "一条消息都没收到，两人就进攻了。",
    s_all: "全部送达时两人都进攻。", listSep: "、", join: "",
    describe: "握手共 {k} 条消息，A 收到至少 {a} 条才进攻，B 收到至少 {b} 条才进攻。所选的执行：{run}，A {ra}，B {rb}。{summary}",
  },
  en: {
    A: "General A", B: "General B", msg1: "attack at dawn", ack: "ack {j}",
    lostTag: "lost", unsent: "not sent",
    attack: "attacks", stay: "does not attack",
    runs: "Every possible run", colRun: "run", colGot: "A / B received", colA: "A", colB: "B",
    none: "all delivered", firstLost: "message {j} lost",
    v_ok: "both attack", v_no: "neither attacks", v_split: "only {who} attacks",
    s_split: "Runs in which the generals act differently, by first message lost: {list}.",
    s_never: "Even when every message is delivered, they do not attack.",
    s_alone: "{who} attacks with nothing received.", s_aloneBoth: "Both attack with nothing received.",
    s_all: "When every message is delivered, both attack.", listSep: ", ", join: " ",
    describe: "A handshake of {k} {k:message/messages}; A attacks after at least {a} {a:message/messages}, B after at least {b}. Selected run: {run}; A {ra}, B {rb}. {summary}",
  },
};

const params = {
  k: { kind: "range", label: { en: "Messages in the handshake", zh: "握手的消息条数" }, min: 1, max: 6, default: 4, step: 1 },
  a: { kind: "range", label: { en: "A attacks after receiving", zh: "A 收到几条就进攻" }, min: 0, max: 3, default: 2, step: 1 },
  b: { kind: "range", label: { en: "B attacks after receiving", zh: "B 收到几条就进攻" }, min: 0, max: 3, default: 2, step: 1 },
  lost: {
    kind: "range", label: { en: "First message lost (0: none)", zh: "最先丢失的消息（0 表示没有）" }, min: 0, max: 6, default: 4, step: 1,
  },
} as const;

type P = { k: number; a: number; b: number; lost: number };

const clampP = (p: P): P => ({ ...p, lost: Math.min(p.lost, p.k) });

function runName(r: ChainRun, lang: Lang): string {
  const L = labels[lang];
  return r.lost === 0 ? L.none : tpl(L.firstLost, { j: r.lost });
}

function outcomeText(r: ChainRun, lang: Lang): string {
  const L = labels[lang];
  return r.outcome === "both" ? L.v_ok : r.outcome === "neither" ? L.v_no : tpl(L.v_split, { who: r.outcome === "onlyA" ? "A" : "B" });
}

function summary(p: P, lang: Lang): string {
  const L = labels[lang];
  const v = verdict(p.k, p.a, p.b);
  const parts: string[] = [];
  parts.push(v.attacksWhenAllArrive ? L.s_all : L.s_never);
  if (!v.quietWhenNothingArrives) {
    const first = chainRuns(p.k, p.a, p.b)[1];
    parts.push(first.a && first.b ? L.s_aloneBoth : tpl(L.s_alone, { who: first.a ? "A" : "B" }));
  }
  if (v.disagreements.length) parts.push(tpl(L.s_split, { list: v.disagreements.join(L.listSep) }));
  return parts.join(L.join);
}

function describe(st: State<P>, lang: Lang): string {
  const p = clampP(st.p);
  const L = labels[lang];
  const r = chainRuns(p.k, p.a, p.b)[p.lost];
  return tpl(L.describe, { k: p.k, a: p.a, b: p.b, run: runName(r, lang), ra: r.a ? L.attack : L.stay, rb: r.b ? L.attack : L.stay, summary: summary(p, lang) });
}

function render(st: State<P>, lang: Lang): string {
  const p = clampP(st.p);
  const L = labels[lang];
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 8 : 12;
  const runs = chainRuns(p.k, p.a, p.b);
  const run = runs[p.lost];
  const out: string[] = [arrowMarker(`${st.uid}-ar`, C.ink2), arrowMarker(`${st.uid}-af`, R.fault)];

  // The chart: on a narrow page it takes the full width and the table goes below.
  const chartW = narrow ? W - 2 * pad : 300;
  const xA = pad + 34, xB = pad + chartW - 34;
  const top = 30, step = 30;
  out.push(text(xA, 18, L.A, { "font-size": TYPE.label, "text-anchor": "middle", class: "fig-t-strong", fill: C.ink }));
  out.push(text(xB, 18, L.B, { "font-size": TYPE.label, "text-anchor": "middle", class: "fig-t-strong", fill: C.ink }));
  const yEnd = top + p.k * step + 12;
  out.push(el("line", { x1: xA, x2: xA, y1: top, y2: yEnd, stroke: C.ink3, "stroke-width": 1.4 }));
  out.push(el("line", { x1: xB, x2: xB, y1: top, y2: yEnd, stroke: C.ink3, "stroke-width": 1.4 }));
  for (let i = 1; i <= p.k; i++) {
    const fromA = senderOf(i) === "A";
    const x1 = fromA ? xA : xB, x2 = fromA ? xB : xA;
    const y1 = top + (i - 1) * step + 4, y2 = y1 + step - 6;
    const label = i === 1 ? L.msg1 : tpl(L.ack, { j: i - 1 });
    const sent = i <= run.sent, lost = i === run.lost;
    if (!sent) {
      out.push(el("line", { x1, y1, x2, y2, stroke: C.ink3, "stroke-width": 1, "stroke-dasharray": "2 4", opacity: 0.6 }));
    } else if (lost) {
      const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2;
      out.push(el("line", { x1, y1, x2: xm, y2: ym, stroke: R.fault, "stroke-width": 1.6, "stroke-dasharray": FAULT_DASH }));
      out.push(cross(xm, ym, 5));
    } else {
      out.push(el("line", { x1, y1, x2, y2, stroke: C.ink2, "stroke-width": 1.6, "marker-end": `url(#${st.uid}-ar)` }));
    }
    // Labels sit centred above the middle of the arrow, clear of its slope; a
    // lost message's label goes beside the cross, on the half never travelled.
    const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2;
    const tag = !sent ? `${i} ${L.unsent}` : lost ? `${i} ${L.lostTag}` : `${i} ${label}`;
    const fill = !sent ? C.ink3 : lost ? R.fault : C.ink;
    if (lost) out.push(text(fromA ? xm + 10 : xm - 10, ym + 4, tag, { "font-size": 11, "text-anchor": fromA ? "start" : "end", fill, class: "fig-t-halo" }));
    else out.push(text(xm, ym - 8, tag, { "font-size": 11, "text-anchor": "middle", fill, class: "fig-t-halo" }));
  }
  // Decisions under each general.
  const dy = yEnd + 22;
  const decision = (x: number, att: boolean, split: boolean) => {
    const label = att ? L.attack : L.stay;
    const w = labelWidth(label, 6.3, 12) + 22;
    // A long label stays inside the chart: the pill moves in from its edge.
    const cx = Math.min(Math.max(x, pad + w / 2), pad + chartW - w / 2);
    return el("rect", { x: cx - w / 2, y: dy - 15, width: w, height: 22, rx: 11, fill: att ? C.panel : C.paper, stroke: split ? R.fault : C.ink2, "stroke-width": att || split ? 1.6 : 1, "stroke-dasharray": split ? FAULT_DASH : att ? undefined : "4 3" })
      + text(cx, dy, label, { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: att ? "fig-t-strong" : "" });
  };
  const split = run.outcome === "onlyA" || run.outcome === "onlyB";
  out.push(decision(xA, run.a, split), decision(xB, run.b, split));
  if (split) out.push(cross((xA + xB) / 2, dy - 4, 6));
  let chartBottom = dy + 14;

  // The table of runs.
  const tx = narrow ? pad : pad + chartW + 24;
  const tw = narrow ? W - 2 * pad : W - tx - pad;
  let ty = narrow ? chartBottom + 26 : 18;
  out.push(text(tx, ty, L.runs, { "font-size": TYPE.small, fill: C.ink2 }));
  ty += 8;
  const rowH = 22;
  const c1 = tx + 6, c2 = tx + tw * 0.46, c3 = tx + tw * 0.66;
  runs.forEach((r, j) => {
    const y = ty + j * rowH;
    const here = j === p.lost;
    const bad = r.outcome === "onlyA" || r.outcome === "onlyB";
    out.push(g({ "data-fig-hit": `r${j}` },
      el("rect", { x: tx, y, width: tw, height: rowH - 3, rx: 4, fill: here ? C.panel : C.paper, stroke: here ? R.mark : C.rule, "stroke-width": here ? 1.8 : 1 }),
      text(c1, y + 14, runName(r, lang), { "font-size": 11, fill: C.ink }),
      text(c2, y + 14, `${r.aGot} / ${r.bGot}`, { "font-size": 11, fill: C.ink2, class: "fig-t-num" }),
      text(c3, y + 14, outcomeText(r, lang), { "font-size": 11, fill: bad ? R.fault : C.ink, class: bad ? "fig-t-strong" : "" }),
      bad ? cross(tx + tw - 10, y + 9.5, 4) : "",
    ));
  });
  // Column heads above the rows, small.
  const tableBottom = ty + runs.length * rowH;
  out.push(text(c2, ty - 10, L.colGot, { "font-size": 11, fill: C.ink3 }));

  // The summary: under the table on a wide page, under everything on a narrow one.
  const sx = narrow ? pad : tx, sw = narrow ? W - 2 * pad : tw;
  const yS = (narrow ? Math.max(chartBottom, tableBottom) : tableBottom) + 22;
  const lines = wrapText(summary(p, lang), sw, 12);
  lines.forEach((ln, i) => out.push(text(sx, yS + i * 18, ln, { "font-size": 12, fill: C.ink })));
  // Keep the height of the largest handshake, so moving k does not make the page jump.
  const bottom6 = top + 6 * step + 12 + 22 + 14 + 8;
  const minH = narrow ? bottom6 + 26 + 8 + 7 * rowH + 22 + 3 * 18 : Math.max(bottom6, 26 + 7 * rowH + 22 + 3 * 18);
  chartBottom = Math.max(chartBottom + 8, yS + lines.length * 18);
  return svg(W, Math.max(chartBottom, minH), describe(st, lang), ...out);
}

export default defineFigure({
  name: "im-generals",
  title: { en: "The two generals with a handshake of k messages", zh: "k 条消息的握手：两将军问题" },
  labels,
  params,
  update: (p, key) => {
    const q = p as P;
    if (key === "k") { const r = fullRule(q.k); return { ...q, a: r.a, b: r.b, lost: q.k }; }
    return clampP(q);
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target || e.target[0] !== "r") return null;
    return { ...(p as P), lost: Number(e.target.slice(1)) };
  },
  hint: { en: "Click a row of the table, or move \"First message lost\", and the diagram shows that run.", zh: "点击表中的一行，或拖动“最先丢失的消息”，时序图显示那一次执行。" },
  snapshots: {
    // Everything arrives: both attack.
    allArrive: (p) => ({ ...p, lost: 0 }),
    // A stops waiting for message 4: that message no longer matters, and the split moves to message 3.
    aLower: (p) => ({ ...p, a: 1, lost: 3 }),
  },
});
