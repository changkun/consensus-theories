// The book's illustrative program for March's model of mutual learning
// (src/sim/march.ts), written from the article's text, with the article's 30
// dimensions, 50 members and 80 runs. It does not reproduce the article's
// numbers, and reverses one of its stated results (the chapter says which). Left: the code's knowledge in every run
// period by period, the average over the 80 runs, and the members' average.
// Right: where the 80 runs end, counted at each knowledge level (the
// equilibrium without turnover; period 20 with turnover, the period of the
// article's Figure 4), beside the book's average and the value read off the
// article's plot where the article has one.
//
// Marks (lib/marks.ts): the code and its members are not options, so the figure
// is in the ink tones: each run's code a faint line, the code's mean a thick
// one, the members' mean in the shared mark dash; the article's value dotted.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { frame, frameAxes } from "bookkit/figures/lib/plot.ts";
import { DOT_DASH, keyRow, MARK_DASH } from "./lib/marks.ts";
import { linePath } from "bookkit/figures/lib/svg.ts";
import { ARTICLE, ARTICLE_FIG1, ARTICLE_FIG4, at, mean, runs, type Run } from "../sim/march.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    left: "规范的知识（80 次运行）", period: "期", knowledge: "知识",
    right: "{when}的分布", eq: "均衡时", p20: "第 20 期",
    each: "每次运行的规范", codeMean: "规范，80 次平均", members: "成员，80 次平均",
    book: "示意程序的平均", article: "原文图读数",
    summaryEq: "80 次运行全部达到均衡，最晚在第 {last} 期。均衡时规范的知识平均 {m}{art}。",
    summary20: "有人员更替，没有均衡。第 20 期规范的知识平均 {m}{art}，成员平均 {mm}。",
    art: "（原文图上约 {a}）",
    describe: "成员的社会化速率 r₁ = {r1}，规范的学习速率 r₂ = {r2}，人员更替率 r₃ = {r3}。{summary}",
  },
  en: {
    left: "The code's knowledge (80 runs)", period: "period", knowledge: "knowledge",
    right: "{when}", eq: "At equilibrium", p20: "At period 20",
    each: "code, each run", codeMean: "code, average of 80", members: "members, average of 80",
    book: "illustrative program's average", article: "read off the article",
    summaryEq: "All 80 runs reach equilibrium, the last at period {last}. Average knowledge of the code at equilibrium: {m}{art}.",
    summary20: "With turnover there is no equilibrium. Average knowledge at period 20: code {m}{art}, members {mm}.",
    art: " (about {a} on the article's plot)",
    describe: "Socialization rate r₁ = {r1}, code learning rate r₂ = {r2}, turnover r₃ = {r3}. {summary}",
  },
};

const params = {
  r1: { kind: "range", label: { en: "Members learn from the code, r₁", zh: "成员向规范学习的速率 r₁" }, min: 0.1, max: 0.9, step: 0.1, default: 0.1 },
  r2: {
    kind: "choice", label: { en: "The code learns from members, r₂", zh: "规范向成员学习的速率 r₂" }, control: "buttons", default: 0.5,
    options: [{ value: 0.1, label: { en: "0.1", zh: "0.1" } }, { value: 0.5, label: { en: "0.5", zh: "0.5" } }, { value: 0.9, label: { en: "0.9", zh: "0.9" } }],
  },
  r3: { kind: "range", label: { en: "Turnover, r₃", zh: "人员更替率 r₃" }, min: 0, max: 1, step: 0.1, default: 0 },
} as const;

type P = { r1: number; r2: number; r3: number };

const round1 = (x: number) => Math.round(x * 10) / 10;
const key = (p: P) => `${round1(p.r1)}/${p.r2}/${round1(p.r3)}`;
interface Computed { rs: Run[]; closed: boolean; T: number; end: number[]; m: number; mm: number; last: number; art: number | null }
const cache = new Map<string, Computed>();
function compute(p: P): Computed {
  const k = key(p);
  let c = cache.get(k);
  if (c) return c;
  const r1 = round1(p.r1), r3 = round1(p.r3), closed = r3 === 0;
  const rs = runs({ ...ARTICLE, r1, r2: p.r2, r3, periods: closed ? ARTICLE.periods : 60 });
  const last = closed ? Math.max(...rs.map((r) => r.equilibrium ?? ARTICLE.periods)) : 60;
  const T = closed ? Math.max(40, Math.ceil(last / 20) * 20) : 60;
  const end = rs.map((r) => (closed ? r.code[r.code.length - 1] : at(r.code, 20)));
  const m = mean(end);
  const mm = mean(rs.map((r) => (closed ? r.members[r.members.length - 1] : at(r.members, 20))));
  let art: number | null = null;
  const col = Math.round(r1 * 10) - 1;
  if (closed) art = ARTICLE_FIG1[String(p.r2)]?.[col] ?? null;
  else if (p.r2 === 0.5 && (r1 === 0.1 || r1 === 0.9)) art = ARTICLE_FIG4[String(r1)][Math.round(r3 * 10)];
  c = { rs, closed, T, end, m, mm, last, art };
  if (cache.size > 40) cache.clear();
  cache.set(k, c);
  return c;
}

const f2 = (x: number) => (Math.round(x * 100) / 100).toFixed(2);

function summary(c: Computed, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const art = c.art === null ? "" : tpl(L.art, { a: f2(c.art) });
  return c.closed ? tpl(L.summaryEq, { last: c.last, m: f2(c.m), art }) : tpl(L.summary20, { m: f2(c.m), mm: f2(c.mm), art });
}

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, c = compute(p);
  return tpl(L.describe, { r1: round1(p.r1), r2: p.r2, r3: round1(p.r3), summary: summary(c, lang) });
}

const LO = 0.3, HI = 1;

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, W = st.w, narrow = W < 480;
  const c = compute(p);
  const out: string[] = [];
  const pad = narrow ? 6 : 12;
  const top = 30, h = narrow ? 230 : 260;
  // The time panel and, to its right, the count of runs at each level; both
  // share the knowledge scale.
  const split = narrow ? W - 104 : W - 200;
  out.push(text(pad, 16, L.left, { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink }));
  const fr = frame({ w: W, top, height: h, yDomain: [LO, HI], xDomain: [0, c.T], left: 34, right: split - 14 });
  out.push(frameAxes(fr, { xTitle: L.period, yCount: 7, yFormat: (v) => v.toFixed(1) }));
  const path = (ys: number[]) => {
    const pts: Array<[number, number]> = [];
    for (let t = 0; t <= c.T; t++) pts.push([fr.x(t), fr.y(Math.max(LO, Math.min(HI, at(ys, t))))]);
    return linePath(pts);
  };
  for (const r of c.rs) out.push(el("path", { d: path(r.code), fill: "none", stroke: C.ink2, "stroke-width": 1, opacity: 0.16 }));
  const avg = (f: (r: Run) => number[]) => Array.from({ length: c.T + 1 }, (_, t) => mean(c.rs.map((r) => at(f(r), t))));
  out.push(el("path", { d: path(avg((r) => r.members)), fill: "none", stroke: C.ink2, "stroke-width": 2, "stroke-dasharray": MARK_DASH }));
  out.push(el("path", { d: path(avg((r) => r.code)), fill: "none", stroke: C.ink, "stroke-width": 2.6 }));
  if (!c.closed) {
    const x = fr.x(20);
    out.push(el("line", { x1: x, x2: x, y1: fr.top, y2: fr.bottom, stroke: C.ink3, "stroke-dasharray": DOT_DASH }));
  }

  // The counts: one bar per knowledge level k/30, the count at its end.
  const rx0 = split + 4, rx1 = W - pad;
  out.push(text(rx0, 16, tpl(L.right, { when: c.closed ? L.eq : L.p20 }), { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink }));
  const counts = new Map<number, number>();
  for (const x of c.end) { const k = Math.round(x * 30); counts.set(k, (counts.get(k) ?? 0) + 1); }
  const maxCount = Math.max(...counts.values());
  const barMax = rx1 - rx0 - 22;
  const step = (fr.y(LO) - fr.y(LO + 1 / 30));
  out.push(el("line", { x1: rx0, x2: rx0, y1: fr.top, y2: fr.bottom, stroke: C.rule }));
  const countLabels: string[] = []; // drawn over the mean lines, with a halo
  for (const [k, n] of [...counts.entries()].sort((a, b) => a[0] - b[0])) {
    const y = fr.y(Math.max(LO, k / 30));
    const len = Math.max(2, (n / maxCount) * barMax);
    out.push(el("rect", { x: rx0, y: y - step * 0.4, width: len, height: step * 0.8, fill: C.ink3, opacity: 0.75 }));
    countLabels.push(text(rx0 + len + 3, y + 4, n, { "font-size": TYPE.small, fill: C.ink, class: "fig-t-halo" }));
  }
  // The book's mean and the article's value.
  const ym = fr.y(c.m);
  out.push(el("line", { x1: rx0 - 6, x2: rx1, y1: ym, y2: ym, stroke: C.ink, "stroke-width": 1.6 }));
  if (c.art !== null) {
    const ya = fr.y(c.art);
    out.push(el("line", { x1: rx0 - 6, x2: rx1, y1: ya, y2: ya, stroke: C.ink, "stroke-width": 1.4, "stroke-dasharray": DOT_DASH }));
    out.push(el("circle", { cx: rx0 - 6, cy: ya, r: 3.6, fill: C.paper, stroke: C.ink, "stroke-width": 1.8 }));
  }
  out.push(...countLabels);

  // Legend and summary.
  let y = fr.bottom + 46;
  const lg = keyRow(pad, y, W - 2 * pad, [
    { label: L.each, color: C.ink2, width: 1, opacity: 0.4 },
    { label: L.codeMean, color: C.ink, width: 2.6 },
    { label: L.members, color: C.ink2, dash: MARK_DASH },
    { label: L.book, color: C.ink, width: 1.6 },
    ...(c.art !== null ? [{ label: L.article, swatch: (x: number, yy: number) => el("line", { x1: x, x2: x + 18, y1: yy - 1, y2: yy - 1, stroke: C.ink, "stroke-width": 1.4, "stroke-dasharray": DOT_DASH }) + el("circle", { cx: x + 3, cy: yy - 1, r: 3.6, fill: C.paper, stroke: C.ink, "stroke-width": 1.8 }) }] : []),
  ]);
  out.push(lg.svg);
  y += lg.height + 4;
  const lines = wrapText(summary(c, lang), W - 2 * pad, TYPE.body);
  lines.forEach((ln, k) => out.push(text(pad, y + k * 17, ln, { "font-size": TYPE.body, fill: C.ink })));
  y += lines.length * 17;
  return svg(W, y, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "rv-march",
  title: { en: "Mutual learning between a code and its members", zh: "规范与成员的相互学习" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    fast: (p) => ({ ...p, r1: 0.9 }),
    "fast-code": (p) => ({ ...p, r2: 0.9 }),
    turnover: (p) => ({ ...p, r1: 0.9, r3: 0.3 }),
  },
});
