// Hidden context: two groups of annotators (chapter 27, @fig-ac-hidden). Group 1
// ranks A over B over C, group 2 ranks B over C over A; the reader sets group 1's
// share s and the utility β group 1 gives B. Four rows compare what each rule makes
// of the pooled comparisons: the utility learned by minimizing the loss (6) with
// a small lambda, the Borda count, the pairwise majority, and the expected
// utility (src/sim/prefs.ts). The first three rows are rules: a unique winner
// is framed in seal red on the decided tint, options tied for first each get a
// magenta frame with no tint, and the majority row frames only a Condorcet
// winner (with none it says so). The expected utility is the yardstick the
// learner fails to recover, not a rule's choice: it gets no frame, and a tie
// in it is written out ("A、B 并列"). The learned utilities get no bars, since only their differences mean
// anything. The strip shows each group's share and ranking; a key under it
// gives both groups' utilities, so they stay readable at any share and width.
// The two groups are not options: group 1 is a light ink tint, group 2 an ink
// hatch; option colours stay with the responses A, B and C. Dragging across
// the strip changes s only; the sliders, labelled with s and β, change either.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, hatch, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS, R } from "./lib/roles.ts";
import { decidedFrame } from "./lib/marks.ts";
import { FIGURE_LAMBDA, GROUP1, GROUP2, bordaCount, expectedUtility, groups, majorityWinner, minimize, rhoOf, top } from "../sim/prefs.ts";
import { name } from "../sim/voting.ts";

type Lang = "en" | "zh";
const M = 3;

const labels = {
  zh: {
    g1: "第一组 {s}", g2: "第二组 {s}", learned: "学到的效用 û", borda: "博尔达计数 BC", majority: "两两多数", mean: "平均效用 ū",
    wins: "胜 {k} 对", none: "没有孔多塞赢家", tie: "{x} 并列",
    rows: "{row}：{w}", winner: "{x} 第一", sep: "；",
    describe: "第一组占 {s}，排序 A、B、C，给 B 的效用 {b}；第二组占 {t}，排序 B、C、A。{rows}。",
    lam: "λ = {l}",
  },
  en: {
    g1: "group 1 {s}", g2: "group 2 {s}", learned: "Learned utility û", borda: "Borda count BC", majority: "Pairwise majority", mean: "Expected utility ū",
    wins: "wins {k}", none: "no Condorcet winner", tie: "{x} tie",
    rows: "{row}: {w}", winner: "{x} first", sep: "; ",
    describe: "Group 1 is {s} and ranks A, B, C, giving B utility {b}; group 2 is {t} and ranks B, C, A. {rows}.",
    lam: "λ = {l}",
  },
};

// The key under the strip: each group's utilities in its ranking order, on one
// line when both groups fit, else one line per group.
const KEY_COL = 64, KEY_SLOT = 54, KEY_W = KEY_COL + 3 * KEY_SLOT;

const params = {
  share: { kind: "range", label: { en: "Share of group 1 s", zh: "第一组的比例 s" }, min: 0, max: 1, step: 0.05, default: 0.6, percent: true },
  u1B: { kind: "range", label: { en: "Group 1's utility for B β", zh: "第一组给 B 的效用 β" }, min: 0.05, max: 0.95, step: 0.05, default: 0.2 },
} as const;
export type HiddenParams = { share: number; u1B: number };

export interface Row { key: "learned" | "borda" | "majority" | "mean"; values: number[]; winners: number[]; rule: boolean }
const snap = (x: number) => Math.round(x * 20) / 20;
export function rows(p: HiddenParams): Row[] {
  const s = snap(p.share), cs = groups(s, p.u1B), rho = rhoOf(cs);
  const learned = minimize(rho, FIGURE_LAMBDA).u, bc = bordaCount(rho), eu = expectedUtility(cs);
  const majWins = rho.map((r, x) => r.filter((v, y) => y !== x && v > 0.5 + 1e-12).length);
  const mw = majorityWinner(rho);
  return [
    { key: "learned", values: learned, winners: top(learned, 1e-7), rule: true },
    { key: "borda", values: bc, winners: top(bc, 1e-9), rule: true },
    { key: "majority", values: majWins, winners: mw === null ? [] : [mw], rule: true },
    { key: "mean", values: eu, winners: top(eu, 1e-9), rule: false },
  ];
}

const pct = (s: number) => `${Math.round(snap(s) * 100)}%`;
// The labels inside the population strip: the group's name and share, then its
// ranking by letters. A segment narrower than the group's name carries no label.
// Every slot lies inside its segment (pinned in the tests).
export const STRIP_X0 = 12;
const NAME_W = 80, MAX_SLOT = 40;
export interface StripSlot { option: number; x: number; w: number; text: string }
export interface StripSegment { group: 1 | 2; x: number; w: number; cx: number; slots: StripSlot[] }
export function stripLabels(share: number, W: number): StripSegment[] {
  const s = snap(share), sw = W - 2 * STRIP_X0, w1 = sw * s, out: StripSegment[] = [];
  const segs: [1 | 2, number, number, number[]][] = [
    [1, STRIP_X0, w1, [0, 1, 2]],
    [2, STRIP_X0 + w1, sw - w1, [1, 2, 0]],
  ];
  for (const [group, x, w, ranking] of segs) {
    if (w < NAME_W) continue;
    const tw = Math.min(MAX_SLOT, (w - 8) / ranking.length), cx = x + w / 2;
    const start = cx - (tw * ranking.length) / 2;
    const slots = ranking.map((o, i) => ({ option: o, x: start + i * tw, w: tw, text: name(o) }));
    out.push({ group, x, w, cx, slots });
  }
  return out;
}

const f2 = (v: number) => (Math.abs(v) < 0.005 ? 0 : v).toFixed(2);

// How a row marks option x: a rule's unique winner is decided, a rule's tied
// winners are a tie, and the expected utility marks nothing.
export function markOf(r: Row, x: number): "decided" | "tie" | "none" {
  if (!r.rule || !r.winners.includes(x)) return "none";
  return r.winners.length === 1 ? "decided" : "tie";
}

function verdictOf(r: Row, lang: Lang): string {
  const L = labels[lang];
  if (r.key === "majority" && r.winners.length === 0) return L.none;
  if (r.winners.length > 1) return tpl(L.tie, { x: r.winners.map(name).join(lang === "zh" ? "、" : " and ") });
  return tpl(L.winner, { x: name(r.winners[0]) });
}

function render(st: State<HiddenParams>, lang: Lang): string {
  const p = st.p, L = labels[lang], W = st.w, narrow = W < 480, s = snap(p.share), out: string[] = [];
  const pat = `${st.uid}-g2`;
  out.push(el("defs", {}, hatch(pat, C.ink3, 5, 1)));
  // The population strip: group 1 plain ink tint, group 2 hatched; each with its ranking.
  const x0 = 12, sw = W - 24, sy = 10, sh = 44, w1 = sw * s;
  if (w1 > 0) out.push(el("rect", { x: x0, y: sy, width: w1, height: sh, fill: C.ink2, "fill-opacity": 0.12, stroke: C.ink2, "stroke-width": 1, "data-fig-hit": "strip" }));
  if (w1 < sw) out.push(el("rect", { x: x0 + w1, y: sy, width: sw - w1, height: sh, fill: `url(#${pat})`, stroke: C.ink3, "stroke-width": 1, "data-fig-hit": "strip" }));
  for (const seg of stripLabels(s, W)) {
    const label = tpl(seg.group === 1 ? L.g1 : L.g2, { s: pct(seg.group === 1 ? s : 1 - s) });
    out.push(text(seg.cx, sy + 17, label, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
    seg.slots.forEach((sl) => out.push(text(sl.x + sl.w / 2, sy + 35, sl.text, { "font-size": TYPE.small, "text-anchor": "middle", fill: OPTIONS[sl.option], class: "fig-t-strong" })));
  }
  // The key: both groups' utilities, in each group's ranking order.
  let y = sy + sh + 18;
  const oneLine = 2 * KEY_W + 24 <= W - 24;
  for (const [gi, ranking, util] of [[1, [0, 1, 2], GROUP1(p.u1B)], [2, [1, 2, 0], GROUP2]] as const) {
    const kx = 12 + (oneLine && gi === 2 ? KEY_W + 24 : 0);
    out.push(text(kx, y, tpl(gi === 1 ? L.g1 : L.g2, { s: "" }).trim(), { "font-size": TYPE.small, class: "fig-t-muted" }));
    ranking.forEach((o, i) => out.push(text(kx + KEY_COL + i * KEY_SLOT, y, `${name(o)} ${f2(util[o])}`, { "font-size": TYPE.small, fill: OPTIONS[o], class: "fig-t-strong" })));
    if (!oneLine || gi === 2) y += 16;
  }
  y += 12;
  // The rows.
  const rs = rows(p);
  const headOf = (r: (typeof rs)[number]) => r.key !== "learned" ? L[r.key]
    : lang === "en" ? `${L.learned} (${tpl(L.lam, { l: FIGURE_LAMBDA })})` : `${L.learned}（${tpl(L.lam, { l: FIGURE_LAMBDA })}）`;
  // The English row labels are longer than the Chinese ones; the label column widens to fit them, so the
  // learned-utility label never runs into the cell for A. The Chinese layout keeps its 132.
  const enLabelW = lang === "en" ? Math.max(...rs.map((r) => labelWidth(headOf(r), 5.8, TYPE.small) + 8)) : 0;
  const labelW = narrow ? W - 24 : Math.max(132, enLabelW), cellW = narrow ? (W - 24) / M : Math.min(104, (W - 24 - labelW - 120) / M);
  for (const r of rs) {
    const lx = 12, cx0 = narrow ? 12 : 12 + labelW;
    out.push(text(lx, y + 4, headOf(r), { "font-size": TYPE.small, class: "fig-t-muted" }));
    const vy = narrow ? y + 22 : y;
    const vmax = Math.max(...r.values.map(Math.abs), 1e-9);
    r.values.forEach((val, x) => {
      const cx = cx0 + x * cellW;
      const mark = markOf(r, x);
      if (mark === "decided") out.push(decidedFrame(cx, vy - 11, cellW - 8, 22));
      if (mark === "tie") out.push(el("rect", { x: cx, y: vy - 11, width: cellW - 8, height: 22, rx: 3.5, fill: "none", stroke: R.mark, "stroke-width": 1.6, class: "ac-tie" }));
      out.push(text(cx + 6, vy + 4, name(x), { "font-size": TYPE.body, fill: OPTIONS[x], class: "fig-t-strong" }));
      const label = r.key === "majority" ? tpl(L.wins, { k: val }) : f2(val);
      out.push(text(cx + 20, vy + 4, label, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-num" }));
      if (r.key === "borda" || r.key === "mean") {
        const bw = Math.max(0, ((cellW - 70) * Math.max(0, val)) / vmax);
        if (bw > 0) out.push(el("rect", { x: cx + 58, y: vy - 4, width: bw, height: 8, rx: 2, fill: OPTIONS[x], "fill-opacity": 0.7 }));
      }
    });
    const vtext = verdictOf(r, lang);
    if (narrow) {
      out.push(text(W - 12, y + 4, vtext, { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink, class: "fig-t-strong" }));
      y = vy + 30;
    } else {
      out.push(text(cx0 + M * cellW + 6, vy + 4, vtext, { "font-size": TYPE.small, fill: C.ink, class: "fig-t-strong" }));
      y += 32;
    }
  }
  const lines = wrapText(describeRows(p, lang), W - 24, 12);
  lines.forEach((ln) => { out.push(text(12, y, ln, { "font-size": 12, fill: C.ink })); y += 17; });
  return svg(W, y + 2, describe(st, lang), g({}, ...out));
}

function describeRows(p: HiddenParams, lang: Lang): string {
  const L = labels[lang];
  return rows(p).map((r) => tpl(L.rows, { row: L[r.key], w: verdictOf(r, lang) })).join(L.sep);
}

function describe(st: State<HiddenParams>, lang: Lang): string {
  const p = st.p, L = labels[lang], s = snap(p.share);
  return tpl(L.describe, { s: pct(s), t: pct(1 - s), b: f2(p.u1B), rows: describeRows(p, lang) }).trim();
}

export default defineFigure({
  name: "ac-hidden",
  title: { en: "Hidden context: two groups of annotators", zh: "隐藏语境：两组标注者" },
  labels,
  params,
  render: (st, lang) => render(st as State<HiddenParams>, lang),
  describe: (st, lang) => describe(st as State<HiddenParams>, lang),
  pointer(p, e) {
    if (e.phase === "up" || e.target !== "strip") return null;
    const s = snap(Math.max(0, Math.min(1, (e.x - 12) / (e.w - 24))));
    return { ...(p as HiddenParams), share: s };
  },
  snapshots: {
    seventy: (p) => ({ ...(p as HiddenParams), share: 0.7 }),
    half: (p) => ({ ...(p as HiddenParams), share: 0.5 }),
    intense: (p) => ({ ...(p as HiddenParams), u1B: 0.5 }),
    // The second exercise: the expected utility ties A and B.
    "mean-tie": (p) => ({ ...(p as HiddenParams), share: 0.8, u1B: 0.75 }),
  },
  hint: {
    en: "Drag across the strip at the top to set group 1's share s; from the keyboard, use the slider for s. The other slider sets β.",
    zh: "在顶部的色带上拖动，设定第一组的比例 s；用键盘时用“第一组的比例 s”滑块。另一个滑块设定 β。",
  },
});
