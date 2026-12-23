// The garbage can model as Cohen, March and Olsen ran it: ten choices, twenty
// problems, ten decision makers, twenty periods (src/sim/garbage-can.ts). The
// reader sets the organization (load, access structure, decision structure,
// energy distribution) and the entry sequences; the grid shows one run's
// history, the panel the decision styles and the article's statistics over the
// four combinations of entry sequences, the number of ties (comparisons between
// quantities equal in exact arithmetic) behind them, and, for the twelve
// organizations of the article's Table 5, the article's own values. Beside each
// mean stands the value of the run in the grid, so that the four runs can be
// read one at a time with the entry order.
//
// Marks (lib/marks.ts): a decision made is framed in seal red on the decided
// tint with how it was made written in it (解, 忽, 逃); the decision styles are
// not options and their bars are in ink.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { decidedFrame } from "./lib/marks.ts";
import { ARTICLE_TABLE5, articleConfig, averageOverEntries, resolutionShare, run, type Level, type Order, type Organization, type Run, type Style, type Summary } from "../sim/garbage-can.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    grid: "一次运行：选择顺序 {c}，问题顺序 {p}", choice: "机会", period: "期",
    four: "四种进入顺序合计", decisions: "做出 {n} 个决定，{k} 个未做出",
    resolution: "解决", oversight: "忽略", flight: "逃离", rS: "解", oS: "忽", fS: "逃",
    share: "以解决做出的比例", kt: "问题活跃度", ku: "问题潜伏", kx: "决策者活跃度", ky: "决策难度", kw: "未解决的问题",
    perRun: "统计", thisRun: "这次", book: "四次平均", article: "原文",
    ties: "相等比较：四次运行共 {n} 次", tiesNone: "相等比较：没有",
    keyCount: "格中数字：该机会上的问题数", keyMaker: "圆点：决策者在此工作",
    axesWide: "每行一个机会，每列一期", axesNarrow: "每列一个机会，每行一期",
    describe: "负荷{load}，{access}，{decision}，{energy}。四种进入顺序合计做出 {n} 个决定：解决 {r} 个，忽略 {o} 个，逃离 {f} 个；平均每次运行有 {kw} 个问题没有解决。{ties}。",
  },
  en: {
    grid: "One run: choice order {c}, problem order {p}", choice: "choice", period: "period",
    four: "Over the four entry orders", decisions: "{n} {n:decision/decisions} made, {k} not made",
    resolution: "resolution", oversight: "oversight", flight: "flight", rS: "R", oS: "O", fS: "F",
    share: "resolution share", kt: "problem activity", ku: "problem latency", kx: "decision maker activity", ky: "decision difficulty", kw: "unresolved problems",
    perRun: "statistics", thisRun: "this run", book: "mean of 4", article: "article",
    ties: "ties: {n} in the four runs", tiesNone: "ties: none",
    keyCount: "number: problems attached", keyMaker: "dot: decision makers at work",
    axesWide: "A row per choice, a column per period", axesNarrow: "A column per choice, a row per period",
    describe: "{load} load, {access}, {decision}, {energy}. Over the four entry orders, {n} decisions: {r} by resolution, {o} by oversight, {f} by flight; on average {kw} problems unresolved per run. {ties}.",
  },
};

const LOAD = { zh: ["轻", "中", "重"], en: ["light", "moderate", "heavy"] };
const ACCESS = { zh: ["访问不分段", "访问分层级", "访问专门化"], en: ["unsegmented access", "hierarchical access", "specialized access"] };
const DECISION = { zh: ["决策不分段", "决策分层级", "决策专门化"], en: ["unsegmented decisions", "hierarchical decisions", "specialized decisions"] };
const ENERGY = { zh: ["重要者精力少", "精力均等", "重要者精力多"], en: ["important people have less energy", "equal energy", "important people have more energy"] };

const lv = (zh: string[], en: string[]) => [0, 1, 2].map((v) => ({ value: v, label: { en: en[v], zh: zh[v] } }));

const params = {
  load: { kind: "choice", label: { en: "Load", zh: "负荷" }, default: 1, control: "buttons", options: lv(LOAD.zh, LOAD.en) },
  access: { kind: "choice", label: { en: "Access structure", zh: "访问结构" }, default: 0, control: "buttons", options: lv(["不分段", "分层级", "专门化"], ["unsegmented", "hierarchical", "specialized"]) },
  decision: { kind: "choice", label: { en: "Decision structure", zh: "决策结构" }, default: 2, control: "buttons", options: lv(["不分段", "分层级", "专门化"], ["unsegmented", "hierarchical", "specialized"]) },
  energy: { kind: "choice", label: { en: "Energy distribution", zh: "精力分布" }, default: 1, control: "select", options: lv(ENERGY.zh, ENERGY.en) },
  entry: {
    kind: "choice", label: { en: "Entry orders shown", zh: "图中运行的进入顺序" }, default: "aa", control: "select",
    options: [
      { value: "aa", label: { en: "choices a, problems a", zh: "机会 a，问题 a" } },
      { value: "ab", label: { en: "choices a, problems b", zh: "机会 a，问题 b" } },
      { value: "ba", label: { en: "choices b, problems a", zh: "机会 b，问题 a" } },
      { value: "bb", label: { en: "choices b, problems b", zh: "机会 b，问题 b" } },
    ],
  },
} as const;

type P = { load: number; access: number; decision: number; energy: number; entry: string };

const LETTER: Record<Style, "rS" | "oS" | "fS"> = { resolution: "rS", oversight: "oS", flight: "fS" };
const org = (p: P): Organization => ({ load: p.load as Level, access: p.access as Level, decision: p.decision as Level, energy: p.energy as Level });
const key = (o: Organization) => `${o.load}${o.access}${o.decision}${o.energy}`;
const sumCache = new Map<string, Summary>();
function summaryOf(p: P): Summary {
  const o = org(p), k = key(o);
  let s = sumCache.get(k);
  if (!s) { s = averageOverEntries(o); sumCache.set(k, s); }
  return s;
}
function runOf(p: P): Run {
  const [c, q] = [p.entry[0] as Order, p.entry[1] as Order];
  return run(articleConfig(org(p), c, q));
}
// Averages over four runs are multiples of 0.25, so two decimals show them exactly.
const avg = (x: number) => (Math.round(x * 100) / 100).toString();
const tieTotal = (s: Summary) => s.ties.search + s.ties.decision;
const tiesText = (s: Summary, L: typeof labels.zh) => (tieTotal(s) ? tpl(L.ties, { n: tieTotal(s) }) : L.tiesNone);

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, s = summaryOf(p);
  return tpl(L.describe, {
    load: LOAD[lang][p.load], access: ACCESS[lang][p.access], decision: DECISION[lang][p.decision], energy: ENERGY[lang][p.energy],
    n: s.decisions, r: s.styles.resolution, o: s.styles.oversight, f: s.styles.flight, kw: avg(s.stats.KW), ties: tiesText(s, L),
  });
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, W = st.w, narrow = W < 480;
  const pad = narrow ? 6 : 12;
  const r = runOf(p), s = summaryOf(p);
  const out: string[] = [];

  // The grid: one cell per choice and period. Choices run down and periods
  // across; on a phone the grid is turned, periods down and choices across,
  // so that a cell stays wide enough for a two-digit count.
  const gridW = narrow ? W - 2 * pad : Math.min(380, W * 0.56);
  const lw = 22, gx = pad + lw, gy = 40;
  const cw = narrow ? (gridW - lw) / 10 : (gridW - lw) / 20, ch = narrow ? 14 : 20;
  const cellAt = (i: number, t: number) => narrow ? { x: gx + i * cw, y: gy + (t - 1) * ch } : { x: gx + (t - 1) * cw, y: gy + i * ch };
  out.push(text(pad, 16, tpl(L.grid, { c: p.entry[0], p: p.entry[1] }), { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink }));
  const tick = (t: number) => t === 1 || t % 5 === 0;
  if (narrow) {
    for (let i = 0; i < 10; i++) out.push(text(gx + (i + 0.5) * cw, gy - 6, String(i + 1), { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
    for (let t = 1; t <= 20; t++) if (tick(t)) out.push(text(gx - 4, gy + t * ch - 3, String(t), { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
  } else {
    for (let t = 1; t <= 20; t++) if (tick(t)) out.push(text(gx + (t - 0.5) * cw, gy - 6, String(t), { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
    for (let i = 0; i < 10; i++) out.push(text(gx - 4, gy + (i + 1) * ch - 4, String(i + 1), { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
  }
  for (let i = 0; i < 10; i++) {
    for (let t = 1; t <= 20; t++) {
      const P = r.periods[t - 1], { x, y } = cellAt(i, t);
      const d = r.decisions.find((z) => z.choice === i && z.period === t);
      const cell = { x: x + 0.5, y: y + 0.5, width: cw - 1, height: ch - 1, rx: 1.5 };
      const mid = { x: x + cw / 2, y: y + ch - (narrow ? 3.5 : 3.5) };
      if (d) {
        out.push(`<g class="ag-made">${decidedFrame(cell.x + 0.5, cell.y + 0.5, cell.width - 1, cell.height - 1, 1.5, 1.2)}${text(mid.x, mid.y, L[LETTER[d.style]], { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" })}</g>`);
        continue;
      }
      if (P.choice[i] !== 1) { out.push(el("rect", { ...cell, fill: "none", stroke: C.grid })); continue; }
      const makers = P.maker.filter((m) => m === i).length;
      const k = P.problem.filter((z) => z === i).length;
      out.push(el("rect", { ...cell, fill: C.panel, stroke: C.ink3, "stroke-width": 0.8 }));
      // Decision makers at work: a filled dot, on the left on a phone (wide,
      // short cells), above the count otherwise (narrow, tall cells).
      if (makers) out.push(el("circle", narrow ? { cx: x + 5, cy: y + ch / 2, r: 2.6, fill: C.ink } : { cx: x + cw / 2, cy: y + 4.5, r: 2.4, fill: C.ink }));
      if (k) out.push(text(narrow ? mid.x + 2 : mid.x, mid.y, String(k), { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink }));
    }
  }
  let yKey = gy + (narrow ? 20 : 10) * ch + 16;
  const keyLines = wrapText([narrow ? L.axesNarrow : L.axesWide, L.keyCount, L.keyMaker].join(lang === "zh" ? "；" : "; "), gridW, TYPE.small);
  keyLines.forEach((ln, k) => out.push(text(pad, yKey + k * 14, ln, { "font-size": TYPE.small, class: "fig-t-muted" })));
  yKey += (keyLines.length - 1) * 14;

  // The panel: styles and statistics over the four entry orders.
  const px = narrow ? pad : gx + gridW - lw + 24, pw = narrow ? W - 2 * pad : W - px - pad;
  let py = narrow ? yKey + 30 : 16;
  out.push(text(px, py, L.four, { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink }));
  py += 18;
  out.push(text(px, py, tpl(L.decisions, { n: s.decisions, k: 40 - s.decisions }), { "font-size": TYPE.small, fill: C.ink2 }));
  py += 10;
  // the English style names are wider than the Chinese ones
  const labW = lang === "zh" ? (narrow ? 44 : 40) : 66, barMax = pw - labW - 34;
  for (const st2 of ["resolution", "oversight", "flight"] as Style[]) {
    const n = s.styles[st2];
    py += 20;
    out.push(text(px, py, L[st2], { "font-size": TYPE.small, fill: C.ink }));
    out.push(el("rect", { x: px + labW, y: py - 11, width: barMax, height: 13, fill: C.grid, rx: 2 }));
    if (n) out.push(el("rect", { x: px + labW, y: py - 11, width: (n / 40) * barMax, height: 13, fill: C.ink2, rx: 2 }));
    out.push(text(px + labW + barMax + 6, py, String(n), { "font-size": TYPE.small, fill: C.ink }));
  }
  py += 22;
  out.push(text(px, py, tiesText(s, L), { "font-size": TYPE.small, fill: C.ink2 }));
  // Statistics, with the article's Table 5 value beside this book's where the
  // article prints one.
  const art = ARTICLE_TABLE5[key(org(p))];
  const colB = px + pw - 4, colA = colB - 58, colR = colA - 52;
  py += 24;
  out.push(text(px, py, L.perRun, { "font-size": TYPE.small, class: "fig-t-muted" }));
  out.push(text(colR, py, L.thisRun, { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
  out.push(text(colB, py, L.book, { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
  if (art) out.push(text(colA, py, L.article, { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
  const two = (x: number) => x.toFixed(2);
  const rows: Array<[string, string, number, number, number | undefined, (x: number) => string]> = [
    ["share", L.share, resolutionShare(r), s.resolution, art?.resolution, two],
    ["kt", L.kt, r.stats.KT, s.stats.KT, art?.KT, avg], ["ku", L.ku, r.stats.KU, s.stats.KU, art?.KU, avg],
    ["kx", L.kx, r.stats.KX, s.stats.KX, art?.KX, avg], ["ky", L.ky, r.stats.KY, s.stats.KY, art?.KY, avg],
    ["kw", L.kw, r.stats.KW, s.stats.KW, undefined, avg],
  ];
  const show = (v: number, fmt: (x: number) => string) => (Number.isNaN(v) ? "–" : fmt(v));
  for (const [id, name, one, v, a, fmt] of rows) {
    py += 17;
    out.push(text(px, py, name, { "font-size": TYPE.small, fill: C.ink2 }));
    out.push(text(colR, py, show(one, fmt), { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink2, class: `ag-run-${id}` }));
    if (a !== undefined) out.push(text(colA, py, fmt(a), { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink2 }));
    out.push(text(colB, py, show(v, fmt), { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink }));
  }
  const h = Math.max(yKey, py) + 10;
  return svg(W, h, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "ag-garbage",
  title: { en: "The garbage can model of Cohen, March, and Olsen", zh: "Cohen、March 与 Olsen 的垃圾桶模型" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    light: (p) => ({ ...p, load: 0 }),
    specialized: (p) => ({ ...p, access: 2 }),
    "unsegmented-decisions": (p) => ({ ...p, decision: 0 }),
  },
});
