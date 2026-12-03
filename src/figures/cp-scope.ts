// What needs agreement before and after proposals got cheaper, this book's
// illustration for chapter 26 (section sec-cp-hypothesis). Every value is set
// by the reader; none is a measurement.
//
// A year ago 30 proposals a week; now k times as many. A share x of them must
// enter shared state (the main branch, an interface, a release; clause 1 of
// chapter 24's def-na-shared); the rest can live apart (a plugin in the author's
// repository, a fork, an experiment). Two proposals that are open at the same
// time and both enter the shared state conflict with probability h, that is,
// they are exclusive (clause 2), independently; this figure counts the
// proposals of one week as open at the same time. Expected conflicting pairs
// among y such proposals: h y (y - 1) / 2.
//
// Nothing here is an option: the part entering shared state is solid ink, the
// part that can stay apart is hatched, and the two pair bars share one linear
// scale, so that a ninefold growth looks ninefold.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, hatch, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { keyRow } from "./lib/marks.ts";

type Lang = "en" | "zh";
export const BEFORE = 30;

const labels = {
  zh: {
    volume: "每周的提案", before: "一年前", after: "现在", shared: "要进入共享状态的部分", apart: "可以分开的部分",
    pairs: "要进入共享状态的提案里，同一周、彼此冲突的提案对（期望，两条按同一比例画）",
    summary: "要进入共享状态的提案 {s0} → {s1}（{rs}），占全部的 {x0} → {x1}；冲突对 {p0} → {p1}（{rp}）。",
    times: "{r} 倍", describe: "每周提案 {a0} → {a1}。{summary}所有数值都是为说明而设的。",
  },
  en: {
    volume: "Proposals a week", before: "a year ago", after: "now", shared: "must enter shared state", apart: "can be separated",
    pairs: "Of those entering shared state, pairs in the same week that conflict (expected, both bars to one scale)",
    summary: "Proposals entering shared state {s0} → {s1} ({rs}), {x0} → {x1} of all; conflicting pairs {p0} → {p1} ({rp}).",
    times: "{r}×", describe: "Proposals a week {a0} → {a1}. {summary} Every value is set for illustration.",
  },
};

const params = {
  k: { kind: "range", label: { en: "Volume, multiple of a year ago k", zh: "提案量是一年前的 k 倍" }, min: 1, max: 5, step: 0.5, default: 3 },
  x0: { kind: "range", label: { en: "Share entering shared state a year ago x₀", zh: "一年前要进入共享状态的比例 x₀" }, min: 0, max: 1, step: 0.05, default: 0.8, percent: true },
  x1: { kind: "range", label: { en: "Share entering shared state now x₁", zh: "现在要进入共享状态的比例 x₁" }, min: 0, max: 1, step: 0.05, default: 0.8, percent: true },
  h: { kind: "range", label: { en: "Chance two such proposals conflict h", zh: "两个这样的提案冲突的概率 h" }, min: 0.05, max: 0.5, step: 0.05, default: 0.2, percent: true },
} as const;

type P = { k: number; x0: number; x1: number; h: number };

export function scope(p: P) {
  const a0 = BEFORE, a1 = BEFORE * p.k;
  const s0 = a0 * p.x0, s1 = a1 * p.x1;
  const pairs = (s: number) => (p.h * s * (s - 1)) / 2;
  return { a0, a1, s0, s1, p0: Math.max(0, pairs(s0)), p1: Math.max(0, pairs(s1)) };
}

const num = (x: number) => { const v = Math.round(x * 10) / 10; return Number.isInteger(v) ? String(v) : v.toFixed(1); };
const pct = (x: number) => `${Math.round(x * 100)}%`;
const ratio = (a: number, b: number, L: typeof labels.zh) => (a > 0 ? tpl(L.times, { r: num(b / a) }) : "—");

function summary(p: P, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const s = scope(p);
  return tpl(L.summary, { s0: num(s.s0), s1: num(s.s1), rs: ratio(s.s0, s.s1, L), x0: pct(p.x0), x1: pct(p.x1), p0: num(s.p0), p1: num(s.p1), rp: ratio(s.p0, s.p1, L) });
}

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const s = scope(st.p);
  return tpl(L.describe, { a0: s.a0, a1: num(s.a1), summary: summary(st.p, lang) });
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const p = st.p, W = st.w, narrow = W < 480, pad = narrow ? 6 : 12;
  const s = scope(p);
  const hid = `${st.uid}-cp-apart`;
  const out: string[] = [el("defs", {}, hatch(hid, C.ink3, 5, 1.3))];
  const apartStyle = { fill: `url(#${hid})`, stroke: C.ink3, "stroke-width": 1 };
  // The row labels set the bar start, so a longer label (English "a year ago") never runs under a bar.
  const labelW = Math.max(narrow ? 52 : 64, ...[L.before, L.after].map((s) => labelWidth(s, 5.8, TYPE.small) + 8)), x0 = pad + labelW, barW = W - x0 - pad - (narrow ? 34 : 44), barH = 22;
  let y = 16;

  out.push(text(pad, y, L.volume, { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink }));
  y += 12;
  const vmax = BEFORE * params.k.max;
  const row = (label: string, total: number, shared: number) => {
    const ws = (shared / vmax) * barW, wt = (total / vmax) * barW;
    out.push(text(pad, y + barH / 2 + 4, label, { "font-size": TYPE.small, class: "fig-t-muted" }));
    out.push(el("rect", { x: x0, y, width: Math.max(wt, 0), height: barH, ...apartStyle }));
    if (ws > 0.5) out.push(el("rect", { x: x0, y, width: ws, height: barH, fill: C.ink2 }));
    out.push(text(x0 + wt + 6, y + barH / 2 + 4, num(total), { "font-size": TYPE.small, fill: C.ink }));
    if (ws > 24) out.push(text(x0 + 5, y + barH / 2 + 4, num(shared), { "font-size": TYPE.small, fill: C.paper }));
    y += barH + 8;
  };
  row(L.before, s.a0, s.s0);
  row(L.after, s.a1, s.s1);
  y += 10;
  const band = (style: Record<string, string | number>) => (sx: number, sy: number) => el("rect", { x: sx, y: sy - 7, width: 18, height: 11, ...style });
  const lg = keyRow(pad, y, W - 2 * pad, [{ label: L.shared, swatch: band({ fill: C.ink2 }) }, { label: L.apart, swatch: band(apartStyle) }]);
  out.push(lg.svg);
  y += lg.height + 10;

  for (const ln of wrapText(L.pairs, W - 2 * pad, TYPE.body)) { out.push(text(pad, y, ln, { "font-size": TYPE.body, class: "fig-t-strong", fill: C.ink })); y += 17; }
  y -= 5;
  // Linear, against the larger of the two bars in this state.
  const hmax = Math.max(s.p0, s.p1);
  const scale = (v: number) => (hmax > 0 ? (v / hmax) * barW : 0);
  for (const [label, v] of [[L.before, s.p0], [L.after, s.p1]] as Array<[string, number]>) {
    const w = scale(v);
    out.push(text(pad, y + barH / 2 + 4, label, { "font-size": TYPE.small, class: "fig-t-muted" }));
    if (w > 0.5) out.push(el("rect", { x: x0, y, width: w, height: barH, fill: C.ink2 }));
    out.push(text(x0 + w + 6, y + barH / 2 + 4, num(v), { "font-size": TYPE.small, fill: C.ink }));
    y += barH + 8;
  }
  y += 8;
  for (const ln of wrapText(summary(p, lang), W - 2 * pad, TYPE.body)) { out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: C.ink })); y += 17; }
  return svg(W, y, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "cp-scope",
  title: { en: "What needs agreement when proposals get cheap", zh: "提案变便宜前后需要一致的部分" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    apart: (p) => ({ ...p, x1: 0.2 }),
    both: (p) => ({ ...p, x1: 0.4 }),
  },
});
