// The chapter's worked run of Ben-Or's protocol (n = 3, f = 1, inputs 0, 0, 1),
// one delivered message at a time. Each process has a card with what it saw
// in each phase and what it did; the step's change is outlined in magenta.
// The decision rule can be cut from f + 1 matching proposals to one: the same
// schedule and the same coins then end with two values decided.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { FULL, decidedValues, workedRun, type Note, type Vote, type World } from "../sim/ld-benor.ts";
import { R } from "./lib/roles.ts";
import { cross, tokenLine } from "./lib/marks.ts";

const labels = {
  zh: {
    proc: "进程 {i}", input: "输入 {v}", phase: "第 {r} 轮", reports: "报告", props: "提议",
    toProp: "提议", adopt: "沿用 {v}", coin: "掷币得 {v}", decide: "决定 {v}",
    waitR: "第 {r} 轮，等报告", waitP: "第 {r} 轮，等提议", decided: "已决定 {v}（第 {r} 轮）",
    start: "开始：三个进程把第 1 轮的报告发给所有进程（包括自己）。",
    deliver: "进程 {to} 收到进程 {from} 第 {r} 轮的{kind} {v}。",
    kindR: "报告", kindP: "提议",
    proposeNote: "进程 {p} 收齐 2 份报告（{seen}），{what}。",
    noMaj: "没有过半的值，提议 ?", maj: "{v} 过半，提议 {v}",
    endNote: "进程 {p} 收齐 2 份提议（{seen}），{what}。",
    endAdopt: "沿用 {v}", endCoin: "都是 ?，掷硬币得 {v}", endDecide: "决定 {v}",
    endNoDecide: "只有 1 个 {v}，不到 f + 1 = 2 个，不决定，沿用 {v}",
    inflight: "在途消息 {k} 条", two: "两个值都被决定了：一致性被破坏",
    step: "第 {i} 步，共 {n} 步。",
  },
  en: {
    proc: "Process {i}", input: "input {v}", phase: "Phase {r}", reports: "reports", props: "proposals",
    toProp: "proposes", adopt: "adopts {v}", coin: "coin {v}", decide: "decides {v}",
    waitR: "phase {r}, waiting for reports", waitP: "phase {r}, waiting for proposals", decided: "decided {v} (phase {r})",
    start: "Start: each process sends its phase 1 report to every process, itself included.",
    deliver: "Process {to} receives process {from}'s phase {r} {kind} {v}.",
    kindR: "report", kindP: "proposal",
    proposeNote: "Process {p} has its 2 reports ({seen}): {what}.",
    noMaj: "no value has more than half, so it proposes ?", maj: "{v} has more than half, so it proposes {v}",
    endNote: "Process {p} has its 2 proposals ({seen}): {what}.",
    endAdopt: "it adopts {v}", endCoin: "all are ?, so it tosses a coin and gets {v}", endDecide: "it decides {v}",
    endNoDecide: "only one {v}, fewer than f + 1 = 2, so it does not decide and adopts {v}",
    inflight: "Messages in transit: {k}", two: "Two values decided: agreement is violated",
    step: "Step {i} of {n}.",
  },
};
type L = typeof labels.zh;
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(v[k]));

const params = {
  rule: {
    kind: "choice", label: { en: "Decision rule", zh: "决定的条件" }, default: "full", control: "buttons",
    options: [
      { value: "full", label: { en: "f + 1 = 2 proposals of one value", zh: "f + 1 = 2 个相同的提议" } },
      { value: "one", label: { en: "1 proposal (rule removed)", zh: "1 个提议（去掉的规则）" } },
    ],
  },
} as const;

type P = { rule: string };

const cache = new Map<string, World[]>();
function worlds(p: P): World[] {
  let ws = cache.get(p.rule);
  if (!ws) { ws = workedRun(p.rule === "one" ? { decideOn: "one" } : FULL); cache.set(p.rule, ws); }
  return ws;
}
const at = (p: P, t: number) => Math.max(0, Math.min(worlds(p).length - 1, Math.round(t)));

const colorOf = (v: Vote) => (v === 0 ? R.a : v === 1 ? R.b : C.ink3);
const show = (v: Vote) => String(v);

// What each process did in each phase, from the notes of steps 1..i.
interface Row { r: number; reports: Vote[]; prop?: Vote; props: Vote[]; end?: Extract<Note, { kind: "end" }> }
function history(ws: World[], i: number): Row[][] {
  const w = ws[i];
  const rows: Row[][] = w.procs.map(() => []);
  const row = (p: number, r: number) => {
    let x = rows[p - 1].find((y) => y.r === r);
    if (!x) { x = { r, reports: [], props: [] }; rows[p - 1].push(x); }
    return x;
  };
  for (let k = 1; k <= i; k++) for (const n of ws[k].notes) {
    if (n.kind === "deliver" && !n.stale) {
      const x = row(n.m.to, n.m.r);
      (n.m.tag === "R" ? x.reports : x.props).push(n.m.v);
    }
    if (n.kind === "propose") row(n.p, n.r).prop = n.v;
    if (n.kind === "end") row(n.p, n.r).end = n;
  }
  for (const rs of rows) rs.sort((a, b) => a.r - b.r);
  return rows;
}

function chip(x: number, y: number, v: Vote, mark = false): string {
  const col = colorOf(v);
  return g({},
    el("rect", { x, y, width: 18, height: 18, rx: 4, fill: v === "?" ? C.paper : col, "fill-opacity": v === "?" ? 1 : 0.18, stroke: mark ? R.mark : col, "stroke-width": mark ? 2.2 : 1.2, "stroke-dasharray": v === "?" ? "3 2" : undefined }),
    text(x + 9, y + 13.5, show(v), { "text-anchor": "middle", "font-size": TYPE.body, class: "fig-t-num fig-t-strong", fill: v === "?" ? C.ink2 : col }),
  );
}

function noteLine(ws: World[], i: number, lang: "en" | "zh"): string {
  const L = labels[lang] as L;
  if (i === 0) return L.start;
  const parts: string[] = [];
  for (const n of ws[i].notes) {
    if (n.kind === "deliver") parts.push(fill(L.deliver, { to: n.m.to, from: n.m.from, r: n.m.r, kind: n.m.tag === "R" ? L.kindR : L.kindP, v: show(n.m.v) }));
    if (n.kind === "propose") parts.push(fill(L.proposeNote, { p: n.p, seen: n.seen.join(lang === "zh" ? "、" : ", "), what: n.v === "?" ? L.noMaj : fill(L.maj, { v: n.v }) }));
    if (n.kind === "end") {
      const firm = n.seen.filter((s) => s !== "?");
      const what = n.decided !== null ? fill(L.endDecide, { v: n.decided })
        : n.coin ? fill(L.endCoin, { v: n.x })
        : firm.length === 1 ? fill(L.endNoDecide, { v: n.x }) : fill(L.endAdopt, { v: n.x });
      parts.push(fill(L.endNote, { p: n.p, seen: n.seen.join(lang === "zh" ? "、" : ", "), what }));
    }
  }
  return parts.join(lang === "zh" ? "" : " ");
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const ws = worlds(st.p);
  const i = at(st.p, st.t);
  const L = labels[lang] as L;
  const two = decidedValues(ws[i]).length > 1;
  return `${fill(L.step, { i, n: ws.length - 1 })} ${noteLine(ws, i, lang)}${two ? ` ${L.two}${lang === "zh" ? "。" : "."}` : ""}`;
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const ws = worlds(st.p);
  const i = at(st.p, st.t);
  const w = ws[i];
  const L = labels[lang] as L;
  const W = st.w;
  const pad = 8, gap = 8;
  // The widest row a card must hold: phase, tag, two chips, then the longer
  // of "→ proposes" with its chip and the longest outcome. Cards stack when
  // three of them side by side cannot hold it, so English needs more width.
  const phaseW0 = labelWidth(fill(L.phase, { r: 9 }), 6.3, 11) + 8;
  const tagW0 = Math.max(labelWidth(L.reports, 6.3, 11), labelWidth(L.props, 6.3, 11)) + 8;
  const tail = Math.max(
    10 + labelWidth(`→ ${L.toProp}`, 6.3, 11) + 18,
    // A decided value is framed, which takes 10 more.
    14 + labelWidth(`→ ${fill(L.decide, { v: 1 })}`, 6.3, 11),
    ...[fill(L.coin, { v: 1 }), fill(L.adopt, { v: 1 })].map((s) => 4 + labelWidth(`→ ${s}`, 6.3, 11)),
  );
  const need = 10 + phaseW0 + tagW0 + 2 * 22 + tail + 8;
  const narrow = W < Math.max(480, 3 * need + 2 * gap + 2 * pad);
  const cardW = narrow ? W - 2 * pad : (W - 2 * pad - 2 * gap) / 3;
  const rows = history(ws, i);
  const last = i > 0 ? ws[i].notes.find((n) => n.kind === "deliver") : undefined;
  const lineH = 24, headH = 44;
  // Room for every phase of the run, so the figure keeps its height while it plays.
  const phases = Math.max(1, ...history(ws, ws.length - 1).map((r) => r.length));
  const cardH = headH + phases * (2 * lineH + 6) + 4;
  const parts: string[] = [];

  w.procs.forEach((p, k) => {
    const x0 = narrow ? pad : pad + k * (cardW + gap);
    const y0 = narrow ? pad + k * (cardH + gap) : pad;
    const status = p.decided !== null ? fill(L.decided, { v: p.decided, r: p.decidedIn! }) : fill(p.wait === "R" ? L.waitR : L.waitP, { r: p.r });
    parts.push(el("rect", { x: x0, y: y0, width: cardW, height: cardH, rx: 6, fill: C.panel, stroke: C.rule, "stroke-width": 1 }));
    parts.push(text(x0 + 10, y0 + 18, fill(L.proc, { i: p.id }), { "font-size": TYPE.label, class: "fig-t-strong", fill: C.ink }));
    parts.push(text(x0 + 10 + labelWidth(fill(L.proc, { i: p.id }), 6.3, 13) + 8, y0 + 18, fill(L.input, { v: p.input }), { "font-size": TYPE.small, fill: C.ink2 }));
    // A decided value is framed in seal red and keeps its own color; the words around it are ink.
    parts.push(p.decided !== null
      ? tokenLine(x0 + 10, y0 + 35, L.decided.replace("{r}", String(p.decidedIn)), { v: { label: show(p.decided), color: colorOf(p.decided), decided: true } }, TYPE.small, C.ink).svg
      : text(x0 + 10, y0 + 35, status, { "font-size": TYPE.small, fill: C.ink2 }));
    rows[k].forEach((row, j) => {
      const y = y0 + headH + j * (2 * lineH + 6);
      parts.push(el("line", { x1: x0 + 8, x2: x0 + cardW - 8, y1: y - 3, y2: y - 3, stroke: C.grid }));
      const tagW = Math.max(labelWidth(L.reports, 6.3, 11), labelWidth(L.props, 6.3, 11)) + 8;
      const phaseW = labelWidth(fill(L.phase, { r: 9 }), 6.3, 11) + 8;
      let x = x0 + 10;
      parts.push(text(x, y + 14, fill(L.phase, { r: row.r }), { "font-size": TYPE.small, fill: C.ink3 }));
      x += phaseW;
      // Reports, then the proposal.
      parts.push(text(x, y + 14, L.reports, { "font-size": TYPE.small, fill: C.ink2 }));
      let cx = x + tagW;
      row.reports.forEach((v, q) => {
        const isLast = !!last && last.kind === "deliver" && last.m.tag === "R" && last.m.to === p.id && last.m.r === row.r && q === row.reports.length - 1;
        parts.push(chip(cx, y, v, isLast)); cx += 22;
      });
      if (row.prop !== undefined) {
        parts.push(text(cx + 4, y + 14, `→ ${L.toProp}`, { "font-size": TYPE.small, fill: C.ink2 }));
        parts.push(chip(cx + 10 + labelWidth(`→ ${L.toProp}`, 6.3, 11), y, row.prop));
      }
      // Proposals, then what the process did with them.
      const y2 = y + lineH;
      parts.push(text(x, y2 + 14, L.props, { "font-size": TYPE.small, fill: C.ink2 }));
      cx = x + tagW;
      row.props.forEach((v, q) => {
        const isLast = !!last && last.kind === "deliver" && last.m.tag === "P" && last.m.to === p.id && last.m.r === row.r && q === row.props.length - 1;
        parts.push(chip(cx, y2, v, isLast)); cx += 22;
      });
      if (row.end) {
        const e = row.end;
        const s = e.decided !== null ? fill(L.decide, { v: e.decided }) : e.coin ? fill(L.coin, { v: e.x }) : fill(L.adopt, { v: e.x });
        parts.push(e.decided !== null
          ? tokenLine(cx + 4, y2 + 14, `→ ${L.decide}`, { v: { label: show(e.decided), color: colorOf(e.decided), decided: true } }, TYPE.small, C.ink).svg
          : text(cx + 4, y2 + 14, `→ ${s}`, { "font-size": TYPE.small, fill: C.ink }));
      }
    });
  });

  // The step in words, and the warning when two values are decided.
  const top = narrow ? pad + 3 * (cardH + gap) : pad + cardH + gap;
  const lines = wrapText(noteLine(ws, i, lang), W - 2 * pad - 10, TYPE.small);
  lines.forEach((s, k) => parts.push(text(pad + 4, top + 14 + k * 16, s, { "font-size": TYPE.small, fill: C.ink })));
  let y = top + 14 + lines.length * 16;
  parts.push(text(pad + 4, y, fill(L.inflight, { k: w.net.length }), { "font-size": TYPE.small, fill: C.ink3 }));
  if (decidedValues(w).length > 1) {
    y += 20;
    const cx = pad + 10;
    parts.push(cross(cx, y - 4, 5));
    parts.push(text(cx + 12, y, L.two, { "font-size": TYPE.body, fill: R.fault, class: "fig-t-strong" }));
  }
  return svg(W, y + 10, describe(st, lang), ...parts);
}

// Keyframes at the start of each wait: phase 1 reports, proposals, phase 2.
const KEYS: Array<{ t: number; zh: string; en: string }> = [
  { t: 0, zh: "第 1 轮：报告", en: "Phase 1: reports" },
  { t: 6, zh: "第 1 轮：提议", en: "Phase 1: proposals" },
  { t: 12, zh: "第 2 轮：报告", en: "Phase 2: reports" },
  { t: 18, zh: "第 2 轮：提议", en: "Phase 2: proposals" },
];

export default defineFigure({
  name: "ld-benor",
  title: { en: "A trace of Ben-Or's protocol with three processes", zh: "三个进程运行 Ben-Or 协议的一次推演" },
  labels,
  params,
  timeline: {
    duration: (p) => worlds(p as P).length - 1,
    rate: 0.8,
    discrete: true,
    keyframes: (_p, lang) => KEYS.map((k) => ({ t: k.t, label: lang === "zh" ? k.zh : k.en })),
    // Process 1 has seen one 0 and does not decide; with the cut rule it does.
    poster: () => 8,
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
});
