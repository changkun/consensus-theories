// The Colorado deliberation experiment of the discussion chapter: the mean
// private rating before and after discussion, on the 1 to 10 scale, for the
// five liberal groups of Boulder and the five conservative groups of Colorado
// Springs (Schkade, Sunstein and Hastie, Table 2). A hollow dot (Boulder) or
// square (Colorado Springs) is the mean before, an arrow points to the mean after. The view shows the three issues
// or the two cities' means over the three. The numbers live in
// src/sim/deliberation-day.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { arrowMarker, el, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { fixed, tpl } from "bookkit/figures/lib/format.ts";
import { MARK_DASH } from "./lib/marks.ts";
import { gap, ISSUES, row, SCALE, type City, type Issue } from "../sim/deliberation-day.ts";

const CITIES: City[] = ["boulder", "springs"];
// The two cities are not options, so they take no option colour: Boulder is a
// solid dark arrow from a round dot, Colorado Springs a dashed grey arrow from a
// square, so that the shape tells them apart without the colour.
const COLOR: Record<City, string> = { boulder: C.ink, springs: C.ink2 };
const DASH: Record<City, string | undefined> = { boulder: undefined, springs: MARK_DASH };
const start = (c: City, cx: number, cy: number) => c === "boulder"
  ? el("circle", { cx, cy, r: 4.6, fill: C.paper, stroke: COLOR[c], "stroke-width": 2 })
  : el("rect", { x: cx - 4.2, y: cy - 4.2, width: 8.4, height: 8.4, fill: C.paper, stroke: COLOR[c], "stroke-width": 2 });

const labels = {
  zh: {
    boulder: "Boulder", springs: "Colorado Springs",
    warming: "签署减少温室气体的国际协议", affirmative: "平权措施", unions: "同性伴侣的民事结合", overall: "三个议题的平均",
    against: "反对", favour: "赞成", mid: "中点",
    readout: "两地平均立场之差：讨论前 {pre}，讨论后 {post}。",
    sub: "每个点是一地五个小组全体成员的平均；两地的平均各自向原有的倾向移动。",
    describe: "科罗拉多审议实验的平均打分（1 至 10）。{rows}两地之差从 {pre} 扩大到 {post}。",
    rowFmt: "{issue}：Boulder {b0} → {b1}，Colorado Springs {s0} → {s1}。",
  },
  en: {
    boulder: "Boulder", springs: "Colorado Springs",
    warming: "an international agreement on greenhouse gases", affirmative: "affirmative action", unions: "civil unions for same-sex couples", overall: "mean of the three issues",
    against: "disagree", favour: "agree", mid: "midpoint",
    readout: "Gap between the two sites' means: {pre} before, {post} after.",
    sub: "Each point is the mean over all members of a site's five groups; each site's mean moved further its own way.",
    describe: "Mean ratings in the Colorado deliberation experiment (1 to 10). {rows}The gap between the sites grew from {pre} to {post}.",
    rowFmt: "{issue}: Boulder {b0} → {b1}, Colorado Springs {s0} → {s1}. ",
  },
};

const params = {
  view: {
    kind: "choice", label: { en: "Show", zh: "显示" }, default: "issues", control: "buttons",
    options: [
      { value: "issues", label: { en: "three issues", zh: "三个议题" } },
      { value: "overall", label: { en: "mean of the three", zh: "三个议题的平均" } },
    ],
  },
} as const;

type P = { view: string };
type L = typeof labels.zh;
const lab = (lang: "en" | "zh"): L => labels[lang] ?? labels.en;
const shown = (p: P): (Issue | "overall")[] => (p.view === "overall" ? ["overall"] : ISSUES);

function describe(st: State<P>, lang: "en" | "zh"): string {
  const L = lab(lang), d = gap();
  const rows = shown(st.p).map((is) => {
    const b = row("boulder", is), s = row("springs", is);
    return tpl(L.rowFmt, { issue: L[is], b0: fixed(b.pre, 2), b1: fixed(b.post, 2), s0: fixed(s.pre, 2), s1: fixed(s.post, 2) });
  }).join("");
  return tpl(L.describe, { rows, pre: fixed(d.pre, 2), post: fixed(d.post, 2) });
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const L = lab(lang), W = st.w, narrow = W < 480;
  const d = gap();
  const arrow = `${st.uid}-arr`;
  const out: string[] = [el("defs", {}, ...CITIES.map((c) => arrowMarker(`${arrow}-${c}`, COLOR[c], 6)))];

  const read = wrapText(tpl(L.readout, { pre: fixed(d.pre, 2), post: fixed(d.post, 2) }), W - 24, TYPE.label);
  read.forEach((ln, i) => out.push(text(12, 18 + i * 18, ln, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" })));
  let y = 18 + read.length * 18;
  const sub = wrapText(L.sub, W - 24, TYPE.small);
  sub.forEach((ln, i) => out.push(text(12, y + i * 16, ln, { "font-size": TYPE.small, class: "fig-t-muted" })));
  y += sub.length * 16 + 10;

  // The scale runs across. Wide, the city names stand in a column on the left;
  // narrow, a key above names the two kinds of arrow and the rows go full width.
  const nameW = narrow ? 0 : 124;
  if (narrow) {
    let kx = 12;
    for (const c of CITIES) {
      out.push(el("line", { x1: kx + 5, x2: kx + 28, y1: y, y2: y, stroke: COLOR[c], "stroke-width": 2.4, "stroke-dasharray": DASH[c], "marker-end": `url(#${arrow}-${c})` }));
      out.push(start(c, kx, y));
      out.push(text(kx + 34, y + 4, L[c], { "font-size": TYPE.small, class: "fig-t-muted" }));
      kx += 34 + L[c].length * 6.3 + 16;
    }
    y += 18;
  }
  const x0 = narrow ? 30 : 12 + nameW + 32, x1 = W - 36;
  const sx = (v: number) => x0 + ((v - SCALE[0]) / (SCALE[1] - SCALE[0])) * (x1 - x0);
  const rowH = 22;
  const top = y;

  for (const is of shown(st.p)) {
    out.push(text(12, y + 12, L[is], { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong fig-t-halo" }));
    y += 20;
    for (const c of CITIES) {
      const r = row(c, is), cy = y + rowH / 2;
      if (!narrow) out.push(text(12 + nameW, cy + 4, L[c], { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
      const a = sx(r.pre), b = sx(r.post), dir = Math.sign(b - a) || 1;
      // Stop the arrow short of the end point so the head lands on it.
      out.push(el("line", { x1: a + dir * 5, x2: b - dir * 1, y1: cy, y2: cy, stroke: COLOR[c], "stroke-width": 2.4, "stroke-dasharray": DASH[c], "marker-end": `url(#${arrow}-${c})` }));
      out.push(start(c, a, cy));
      // The value after, on the far side of the arrow head.
      out.push(text(b + dir * 8, cy + 4, fixed(r.post, 2), { "font-size": TYPE.small, "text-anchor": dir > 0 ? "start" : "end", fill: COLOR[c], class: "fig-t-strong fig-t-halo fig-t-num" }));
      out.push(text(a - dir * 8, cy + 4, fixed(r.pre, 2), { "font-size": TYPE.small, "text-anchor": dir > 0 ? "end" : "start", class: "fig-t-muted fig-t-halo fig-t-num" }));
      y += rowH;
    }
    y += 8;
  }

  // Behind the rows: a light line at each point of the scale, and the midpoint dashed.
  const grid: string[] = [];
  for (let v = SCALE[0]; v <= SCALE[1]; v++) grid.push(el("line", { x1: sx(v), x2: sx(v), y1: top, y2: y, stroke: C.rule, "stroke-width": 0.8, opacity: 0.6 }));
  const mx = sx((SCALE[0] + SCALE[1]) / 2);
  grid.push(el("line", { x1: mx, x2: mx, y1: top, y2: y, stroke: C.ink3, "stroke-width": 1, "stroke-dasharray": "2 3" }));
  out.splice(1, 0, ...grid);

  // The axis: ticks 1 to 10, the ends named.
  out.push(el("line", { x1: x0, x2: x1, y1: y, y2: y, stroke: C.rule }));
  for (let v = SCALE[0]; v <= SCALE[1]; v++) {
    out.push(el("line", { x1: sx(v), x2: sx(v), y1: y, y2: y + 4, stroke: C.rule }));
    out.push(text(sx(v), y + 16, String(v), { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted fig-t-num" }));
  }
  out.push(text(x0, y + 32, `← ${L.against}`, { "font-size": TYPE.small, class: "fig-t-muted" }));
  out.push(text(x1, y + 32, `${L.favour} →`, { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
  out.push(text(mx, y + 32, L.mid, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));

  return svg(W, y + 44, describe(st, lang), ...out);
}

export default defineFigure({
  name: "ds-deliberation",
  title: { en: "Like-minded groups in Colorado, before and after discussion", zh: "科罗拉多意见相近的小组，讨论前后" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    overall: (p) => ({ ...p, view: "overall" }),
  },
});
