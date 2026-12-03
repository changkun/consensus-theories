// The review queue of chapter 26 (src/sim/review-queue.ts), this book's
// illustration. Top: the backlog over 26 weeks. Middle: how long a proposal
// that arrives in week t waits before it is reviewed. Bottom: where each
// week's proposals worth merging go: reviewed, added to the backlog, or
// screened out by the filter. The default is Moot in late 2026, 90 a week
// against 40.
//
// Nothing here is an option: the rules, the curves and the fates of the good
// proposals are drawn in the ink tones, told apart by line pattern and by fill
// (the false rejections hatched), as in the figures of Part IV. The magenta dot
// marks week 8. The three parameters of the filter act only under the rule
// "filter first"; moving one of them switches the rule to it (update).

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, hatch, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { frame, frameAxes, curve } from "bookkit/figures/lib/plot.ts";
import { R } from "./lib/roles.ts";
import { keyRow, MARK_DASH } from "./lib/marks.ts";
import { flows, neverReviewed, wait, type QueueParams, type Rule } from "../sim/review-queue.ts";

type Lang = "en" | "zh";
const WEEKS = 26;

const labels = {
  zh: {
    backlog: "积压：还没有评审的提案（件）", week: "周", waitTitle: "第 t 周到达的提案要等多少周才被评审",
    unfiltered: "不筛选", chosen: "当前的规则", sameBacklog: "先到先审与后到先审的积压相同",
    never: "后到先审：每周到达的提案里，{share} 被当周评审，其余 {rest} 一直等下去", neverPanel: "其余 {rest} 一直等，不在曲线上", noWait: "不超过能力，不必等",
    goodTitle: "每周 {n} 个值得合入的提案去了哪里", reviewed: "被评审", waiting: "进入积压", rejected: "被筛掉（误拒）",
    headOver: "每周到达 {a}，能评审 {c}：积压每周增加 {grow}，第 8 周到达的提案要等 {w8} 周。",
    headNewest: "每周到达 {a}，能评审 {c}：积压每周增加 {grow}；被评审的不必等，其余一直等下去。",
    headUnder: "每周到达 {a}，能评审 {c}：没有积压，到了就评审。",
    headFilter: "筛选后每周进入队列 {enter}，剩下的评审能力 {cap}：{state}",
    stable: "队列不再增长。", grows: "积压每周增加 {grow}，第 8 周到达的提案要等 {w8} 周。",
    goodLine: "被评审 {rev}（占 {share}），进入积压 {wait}，误拒 {rej}。",
    describe: "{head}每周 {n} 个值得合入的提案：{good}",
  },
  en: {
    backlog: "Backlog: proposals not yet reviewed", week: "week", waitTitle: "How many weeks a proposal arriving in week t waits for review",
    unfiltered: "no screening", chosen: "current rule", sameBacklog: "the same backlog under either order",
    never: "Last come, first served: of each week's arrivals, {share} are reviewed that week and the other {rest} wait indefinitely", neverPanel: "the other {rest} wait indefinitely, off the curve", noWait: "within capacity, no wait",
    goodTitle: "Where each week's {n} proposals worth merging go", reviewed: "reviewed", waiting: "join the backlog", rejected: "screened out (false rejection)",
    headOver: "{a} arrive a week, {c} can be reviewed: the backlog grows by {grow} a week, and a proposal arriving in week 8 waits {w8} {w8:week/weeks}.",
    headNewest: "{a} arrive a week, {c} can be reviewed: the backlog grows by {grow} a week; those reviewed do not wait, the rest wait indefinitely.",
    headUnder: "{a} arrive a week, {c} can be reviewed: no backlog, each is reviewed on arrival.",
    headFilter: "After screening, {enter} a week join the queue, with {cap} reviews a week left: {state}",
    stable: "the queue stops growing.", grows: "the backlog grows by {grow} a week, and a proposal arriving in week 8 waits {w8} {w8:week/weeks}.",
    goodLine: "reviewed {rev} ({share}), join the backlog {wait}, falsely rejected {rej}.",
    describe: "{head} Of {n} proposals a week worth merging: {good}",
  },
};

const params = {
  arrivals: { kind: "range", label: { en: "Arrivals a week a", zh: "每周到达的提案 a" }, min: 10, max: 150, step: 5, default: 90 },
  capacity: { kind: "range", label: { en: "Review capacity a week c", zh: "每周能评审的提案 c" }, min: 10, max: 100, step: 5, default: 40 },
  rule: {
    kind: "choice", label: { en: "Review rule", zh: "评审规则" }, default: "fifo", control: "buttons",
    options: [
      { value: "fifo", label: { en: "first come, first served", zh: "先到先审" } },
      { value: "newest", label: { en: "last come, first served", zh: "后到先审" } },
      { value: "filter", label: { en: "screen first", zh: "先筛选" } },
    ],
  },
  good: { kind: "range", label: { en: "Share worth merging g", zh: "值得合入的比例 g" }, min: 0.05, max: 0.95, step: 0.05, default: 0.3, percent: true },
  passGood: { kind: "range", label: { en: "Screen first: passes good r₁", zh: "先筛选：放过好提案的比例 r₁" }, min: 0.5, max: 1, step: 0.05, default: 0.9, percent: true },
  passBad: { kind: "range", label: { en: "Screen first: passes others r₀", zh: "先筛选：放过其他提案的比例 r₀" }, min: 0, max: 0.5, step: 0.05, default: 0.2, percent: true },
  screenCost: { kind: "range", label: { en: "Screen first: reviews per proposal screened s", zh: "先筛选：筛一个提案花费的评审 s" }, min: 0, max: 0.3, step: 0.05, default: 0 },
} as const;

type P = { arrivals: number; capacity: number; rule: Rule; good: number; passGood: number; passBad: number; screenCost: number };

const qp = (p: P): QueueParams => ({ arrivals: p.arrivals, capacity: p.capacity, good: p.good, passGood: p.passGood, passBad: p.passBad, screenCost: p.screenCost });
const num = (x: number) => { const v = Math.round(x * 10) / 10; return Number.isInteger(v) ? String(v) : v.toFixed(1); };
const pct = (x: number) => `${Math.round(x * 100)}%`;

function head(p: P, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const q = qp(p), f = flows(q, p.rule);
  if (p.rule === "filter") {
    const state = f.growth > 1e-9 ? tpl(L.grows, { grow: num(f.growth), w8: num(wait(q, "filter", 8)) }) : L.stable;
    return tpl(L.headFilter, { enter: num(f.entering), cap: num(f.capacity), state });
  }
  if (f.growth <= 1e-9) return tpl(L.headUnder, { a: p.arrivals, c: p.capacity });
  if (p.rule === "newest") return tpl(L.headNewest, { a: p.arrivals, c: p.capacity, grow: num(f.growth) });
  return tpl(L.headOver, { a: p.arrivals, c: p.capacity, grow: num(f.growth), w8: num(wait(q, "fifo", 8)) });
}

function goodText(p: P, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = flows(qp(p), p.rule);
  return tpl(L.goodLine, { rev: num(f.goodReviewed), share: pct(f.goodShareReviewed), wait: num(f.goodWaiting), rej: num(f.goodRejected) });
}

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p;
  return tpl(L.describe, { head: head(p, lang), n: num(p.arrivals * p.good), good: goodText(p, lang) });
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, W = st.w, narrow = W < 480, pad = narrow ? 6 : 12;
  const q = qp(p), f = flows(q, p.rule), base = flows(q, "fifo");
  const out: string[] = [];
  const ts = Array.from({ length: WEEKS + 1 }, (_, i) => i);
  let y = 16;

  for (const ln of wrapText(head(p, lang), W - 2 * pad, TYPE.body)) { out.push(text(pad, y, ln, { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink })); y += 17; }

  // Panel 1: the backlog. The axis is set by the unfiltered queue, so that the
  // rules can be compared by switching.
  y += 8;
  out.push(text(pad, y, L.backlog, { "font-size": TYPE.body, fill: C.ink }));
  const top1 = y + 14, h1 = narrow ? 110 : 120;
  const ymax1 = Math.max(100, base.growth * WEEKS);
  const f1 = frame({ w: W, top: top1, height: h1, yDomain: [0, ymax1], xDomain: [0, WEEKS], left: narrow ? 40 : 46, right: W - pad });
  out.push(frameAxes(f1, { yCount: 4, xFormat: (v) => String(v) }));
  const showBase = p.rule === "filter";
  if (showBase) out.push(curve(f1, ts, ts.map((t) => base.growth * t), { stroke: C.ink3, "stroke-width": 1.5, "stroke-dasharray": MARK_DASH }));
  out.push(curve(f1, ts, ts.map((t) => f.growth * t), { stroke: C.ink, "stroke-width": 2.4 }));
  y = f1.bottom + 30;
  const lg1 = keyRow(pad, y, W - 2 * pad, showBase
    ? [{ label: L.chosen, color: C.ink, width: 2.4 }, { label: L.unfiltered, color: C.ink3, dash: MARK_DASH, width: 1.5 }]
    : [{ label: L.sameBacklog, color: C.ink, width: 2.4 }]);
  out.push(lg1.svg);
  y += lg1.height + 6;

  // Panel 2: the wait of a proposal by its arrival week.
  for (const ln of wrapText(L.waitTitle, W - 2 * pad, TYPE.body)) { out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: C.ink })); y += 17; }
  const top2 = y - 3, h2 = narrow ? 100 : 110;
  const ymax2 = Math.max(10, wait(q, "fifo", WEEKS));
  const f2 = frame({ w: W, top: top2, height: h2, yDomain: [0, ymax2], xDomain: [0, WEEKS], xTitle: L.week, left: narrow ? 40 : 46, right: W - pad });
  out.push(frameAxes(f2, { yCount: 4, xTitle: L.week, xFormat: (v) => String(v) }));
  const ws = ts.map((t) => Math.min(wait(q, p.rule, t), ymax2 * 1.02));
  out.push(curve(f2, ts, ws, { stroke: C.ink, "stroke-width": 2.4 }));
  // Newest first: the curve shows only the proposals that are reviewed.
  if (p.rule === "newest" && f.growth > 1e-9) out.push(text(f2.left + 8, f2.top + 14, tpl(L.neverPanel, { rest: pct(neverReviewed(q)) }), { "font-size": TYPE.small, fill: C.ink, class: "fig-t-halo" }));
  if (p.rule === "fifo" || p.rule === "filter") {
    const w8 = wait(q, p.rule, 8);
    if (w8 > 1e-9 && w8 <= ymax2) {
      out.push(el("circle", { cx: f2.x(8), cy: f2.y(w8), r: 4, fill: R.mark, stroke: C.paper, "stroke-width": 1.5 }));
      out.push(text(f2.x(8) + 8, f2.y(w8) - 6, `${num(w8)}`, { "font-size": TYPE.small, fill: C.ink, class: "fig-t-halo" }));
    }
  }
  y = f2.bottom + 44;
  let note = "";
  if (p.rule === "newest" && f.growth > 1e-9) note = tpl(L.never, { share: pct(1 - neverReviewed(q)), rest: pct(neverReviewed(q)) });
  else if (f.growth <= 1e-9) note = L.noWait;
  for (const ln of note ? wrapText(note, W - 2 * pad, TYPE.small) : []) { out.push(text(pad, y, ln, { "font-size": TYPE.small, class: "fig-t-muted" })); y += 15; }
  y += 10;

  // Panel 3: each week's good proposals.
  const n = p.arrivals * p.good;
  for (const ln of wrapText(tpl(L.goodTitle, { n: num(n) }), W - 2 * pad, TYPE.body)) { out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: C.ink })); y += 17; }
  const barX = pad, barW = W - 2 * pad, barH = 22, by = y - 4;
  // Reviewed in dark ink, waiting in light ink, falsely rejected hatched.
  const hid = `${st.uid}-cp-rejected`;
  out.push(el("defs", {}, hatch(hid, C.ink2, 5, 1.3)));
  const fills: Array<[number, Record<string, string | number>]> = [
    [f.goodReviewed, { fill: C.ink, stroke: C.paper, "stroke-width": 1 }],
    [f.goodWaiting, { fill: C.ink3, stroke: C.paper, "stroke-width": 1 }],
    [f.goodRejected, { fill: `url(#${hid})`, stroke: C.ink2, "stroke-width": 1 }],
  ];
  let x = barX;
  for (const [v, style] of fills) {
    const w = n > 0 ? (v / n) * barW : 0;
    if (w > 0.5) out.push(el("rect", { x, y: by, width: w, height: barH, ...style }));
    x += w;
  }
  y = by + barH + 18;
  const swatch = (style: Record<string, string | number>) => (sx: number, sy: number) => el("rect", { x: sx, y: sy - 7, width: 18, height: 11, ...style });
  const lg3 = keyRow(pad, y, W - 2 * pad, [
    { label: L.reviewed, swatch: swatch(fills[0][1]) },
    { label: L.waiting, swatch: swatch(fills[1][1]) },
    { label: L.rejected, swatch: swatch(fills[2][1]) },
  ]);
  out.push(lg3.svg);
  y += lg3.height + 4;
  for (const ln of wrapText(goodText(p, lang), W - 2 * pad, TYPE.body)) { out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: C.ink })); y += 17; }
  return svg(W, y, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "cp-queue",
  title: { en: "A review queue past capacity", zh: "超过能力的评审队列" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  // The filter's parameters act only under "filter first": moving one selects it.
  update: (p, key) => (["passGood", "passBad", "screenCost"].includes(key) && p.rule !== "filter" ? { ...p, rule: "filter" } : p),
  hint: { en: "Moving one of the three screening parameters switches the review rule to \"screen first\".", zh: "移动筛选的三个参数之一，评审规则就换成“先筛选”。" },
  snapshots: {
    "a-year-ago": (p) => ({ ...p, arrivals: 30 }),
    newest: (p) => ({ ...p, rule: "newest" }),
    filter: (p) => ({ ...p, rule: "filter" }),
    "screened-by-people": (p) => ({ ...p, rule: "filter", screenCost: 0.1 }),
  },
});
