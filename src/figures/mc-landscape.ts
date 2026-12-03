// Hong and Page's experiment on random and smooth landscapes
// (sec-mc-diversity). Top: the first 240 of the 2,000 points of the landscape
// of seed 1 at the chosen smoothness h (h = 1 is their random landscape; for
// h > 1 values are drawn every h points and joined by straight lines, the
// book's own construction). Bottom: for every h, the joint performance of
// 10 random agents minus that of the 10 best agents, one dot per seed (50
// seeds), the column means joined by a polyline, and above each column how
// many seeds the random group wins. The chapter writes the smoothing step h
// (s is the book's letter for Slush's threshold); the simulation calls it s. l = 12, k = 3. The runs are pinned in src/sim/hongpage-data.ts
// (written by src/sim/hongpage-table.ts and spot-checked by the tests), so
// the figure computes nothing heavy.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { curve, frame, frameAxes } from "bookkit/figures/lib/plot.ts";
import { linear } from "bookkit/figures/lib/scale.ts";
import { fixed, tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { smoothLandscape } from "../sim/hongpage.ts";
import { SEEDS, SWEEP } from "../sim/hongpage-data.ts";

type Lang = "en" | "zh";
const SHOW = 240;
export const S_VALUES: number[] = SWEEP.map((r) => r.s);

const labels = {
  zh: {
    head: "h = {s}：{n} 个种子中，随机组胜 {w} 次。最好的 10 人组平均 {b}，随机组平均 {r}，最好的单人平均 {a}。",
    land: "种子 1 的地形，2,000 个点中的前 {k} 个（h = {s}{kind}）",
    random: "，即随机地形", smooth: "，本书构造的平滑地形",
    x: "平滑程度 h（1 = 随机地形）", y: "随机组 − 最好组",
    wins: "随机组胜的次数", pos: "点", val: "值",
    describe: "平滑程度 h = {s}。{n} 个种子中，10 个随机抽取的求解者组成的组有 {w} 次胜过 10 个个人表现最好的求解者组成的组；两组的平均表现分别是 {r} 和 {b}，最好的单人 {a}。各平滑程度下随机组胜的次数：{all}。",
  },
  en: {
    head: "h = {s}: the random group wins in {w} of {n} seeds. Mean of the best ten {b}, of the random ten {r}, of the best single solver {a}.",
    land: "The landscape of seed 1, first {k} of 2,000 points (h = {s}{kind})",
    random: ", the random landscape", smooth: ", the book's smooth construction",
    x: "smoothness h (1 = random)", y: "random − best",
    wins: "seeds the random group wins", pos: "point", val: "value",
    describe: "Smoothness h = {s}. In {w} of {n} seeds, ten randomly drawn problem solvers beat the ten best individual problem solvers; their mean performances are {r} and {b}, the best single solver {a}. Seeds won by the random group at each smoothness: {all}.",
  },
};

const params = {
  h: {
    kind: "choice", label: { en: "Smoothness h", zh: "平滑程度 h" }, default: 1, control: "buttons",
    options: S_VALUES.map((v) => ({ value: v, label: { en: String(v), zh: String(v) } })),
  },
} as const;

export type LandscapeParams = { h: number };
type L = typeof labels.zh;
const lab = (lang: Lang): L => labels[lang] ?? labels.en;
const avg = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function facts(s: number) {
  const row = SWEEP.find((r) => r.s === s) ?? SWEEP[0];
  const diff = row.random.map((v, i) => v - row.best[i]);
  return {
    s: row.s, diff, wins: diff.filter((d) => d > 0).length,
    best: avg(row.best), random: avg(row.random), bestAgent: avg(row.bestAgent),
  };
}

function describe(st: State<LandscapeParams>, lang: Lang): string {
  const L = lab(lang), f = facts(Number(st.p.h));
  return tpl(L.describe, {
    s: f.s, n: SEEDS, w: f.wins, r: fixed(f.random, 2), b: fixed(f.best, 2), a: fixed(f.bestAgent, 2),
    all: S_VALUES.map((v) => `${v}: ${facts(v).wins}`).join(lang === "zh" ? "；" : "; "),
  });
}

function render(st: State<LandscapeParams>, lang: Lang): string {
  const L = lab(lang), s = Number(st.p.h), f = facts(s);
  const W = st.w, narrow = W < 480;
  const out: string[] = [];

  let y = 18;
  for (const ln of wrapText(tpl(L.head, { s, n: SEEDS, w: f.wins, b: fixed(f.best, 2), r: fixed(f.random, 2), a: fixed(f.bestAgent, 2) }), W - 24, TYPE.label)) {
    out.push(text(12, y, ln, { "font-size": TYPE.label, class: "fig-t-strong" }));
    y += 18;
  }

  // The landscape strip.
  y += 2;
  for (const ln of wrapText(tpl(L.land, { k: SHOW, s, kind: s === 1 ? L.random : L.smooth }), W - 24, TYPE.small)) {
    out.push(text(12, y, ln, { "font-size": TYPE.small, class: "fig-t-muted" }));
    y += 15;
  }
  const V = smoothLandscape(2000, s, 1);
  const lf = frame({ w: W, top: y + 2, height: narrow ? 70 : 80, xDomain: [0, SHOW - 1], yDomain: [0, 100], yCount: 2, xTicks: false });
  out.push(frameAxes(lf, { xTicks: false, yCount: 2 }));
  const xs = Array.from({ length: SHOW }, (_, i) => i);
  out.push(curve(lf, xs, xs.map((i) => V[i]), { stroke: C.ink2, "stroke-width": 1.2 }));
  y = lf.bottom + 26;

  // Differences per seed against h, at evenly spaced columns.
  const lo = Math.min(-2, ...SWEEP.flatMap((r) => r.random.map((v, i) => v - r.best[i])));
  const hi = Math.max(5, ...SWEEP.flatMap((r) => r.random.map((v, i) => v - r.best[i])));
  const cur = S_VALUES.indexOf(s);
  // the note on the counts gets its own line, above the counts
  out.push(text(12, y + 2, L.wins + " ↓", { "font-size": TYPE.small, class: "fig-t-muted" }));
  const fr = frame({ w: W, top: y + 26, height: narrow ? 170 : 200, xDomain: [-0.5, S_VALUES.length - 0.5], yDomain: [lo - 0.3, hi + 0.3], xTitle: L.x, yTitle: L.y, yCount: 5 });
  // every column is one h, so each gets its own label instead of numeric ticks
  out.push(frameAxes(fr, { yTitle: L.y, yCount: 5, xTicks: false }));
  S_VALUES.forEach((v, j) => out.push(text(fr.x(j), fr.bottom + 16, String(v), { "font-size": TYPE.small, "text-anchor": "middle", class: j === cur ? "fig-t-strong fig-t-num" : "fig-t-muted fig-t-num" })));
  out.push(text((fr.left + fr.right) / 2, fr.bottom + 32, L.x, { "font-size": TYPE.body, "text-anchor": "middle", class: "fig-t-muted" }));
  out.push(el("line", { x1: fr.left, x2: fr.right, y1: fr.y(0), y2: fr.y(0), stroke: C.ink3, "stroke-width": 1, "stroke-dasharray": "3 3" }));
  out.push(el("rect", { x: fr.x(cur - 0.45), y: fr.top, width: fr.x(cur + 0.45) - fr.x(cur - 0.45), height: fr.bottom - fr.top, fill: R.mark, "fill-opacity": 0.08, stroke: R.mark, "stroke-width": 1 }));
  const jitter = (i: number) => (((i * 37) % 50) / 50 - 0.5) * 0.5;
  S_VALUES.forEach((v, j) => {
    const d = facts(v).diff;
    d.forEach((dv, i) => out.push(el("circle", { cx: fr.x(j + jitter(i)), cy: fr.y(dv), r: narrow ? 1.8 : 2.2, fill: dv > 0 ? C.ink2 : C.ink3, "fill-opacity": 0.75 })));
    out.push(text(fr.x(j), fr.top - 5, String(facts(v).wins), { "font-size": TYPE.small, "text-anchor": "middle", class: j === cur ? "fig-t-strong fig-t-num" : "fig-t-muted fig-t-num" }));
  });
  out.push(curve(fr, S_VALUES.map((_, j) => j), S_VALUES.map((v) => avg(facts(v).diff)), { stroke: C.ink, "stroke-width": 2 }));
  return svg(W, fr.bottom + 42, describe(st, lang), ...out);
}

export default defineFigure({
  name: "mc-landscape",
  title: { en: "Random and best groups on random and smooth landscapes", zh: "随机组与最好组：随机地形与平滑地形" },
  labels,
  params,
  render: (st, lang) => render(st as State<LandscapeParams>, lang),
  describe: (st, lang) => describe(st as State<LandscapeParams>, lang),
  hint: { en: "Pick a smoothness to see its landscape and its column.", zh: "选一个平滑程度，看它的地形和对应的一列。" },
  snapshots: {
    four: (p) => ({ ...p, h: 4 }),
    eight: (p) => ({ ...p, h: 8 }),
  },
});
