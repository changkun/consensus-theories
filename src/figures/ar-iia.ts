// Independence of irrelevant alternatives, broken by Borda count on the 21 ballots of
// chapter 8 (FIVE). On the left the ballots as cast, on the right the same ballots after
// one option is moved to the bottom of every ballot: the options are the same and every
// voter orders the others as before, yet Borda count reorders a pair of them. The other
// setting takes the option off every ballot instead; the scores move the same way, but
// the set of options has changed, which is not the comparison the condition makes. Every
// number comes from editBallots(), bordaByOption() and bordaFlips() in src/sim/arrow.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS, R } from "./lib/roles.ts";
import { bordaByOption, bordaFlips, editBallots, type BallotEdit, type BordaFlip } from "../sim/arrow.ts";
import { FIVE } from "../sim/mj-profiles.ts";
import { name, options, parseProfile, voters, type Profile } from "../sim/voting.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    before: "原来的选票", last: "每张选票上把 {o} 移到最后", remove: "每张选票上去掉 {o}",
    scores: "博尔达得分",
    flip: "{x} 与 {y}：两边都是 {nx} 人把 {x} 排在前面、{ny} 人把 {y} 排在前面；博尔达得分从 {x} {bx}、{y} {by} 变成 {x} {ax}、{y} {ay}。",
    noFlip: "没有哪一对其余选项的博尔达先后改变。",
    noteLast: "两边的选项相同，只有 {o} 的位置变了：这正是无关选项独立比较的两组选票。",
    noteRemove: "去掉 {o} 后只剩 {k} 个选项。两次计分在不同的选项集合上，不是无关选项独立比较的情形。",
    describe: "{n} 张选票。原来的博尔达得分：{b}。{t}：{a}。{flips}{note}",
    sep: "、", score: "{o} {s}",
  },
  en: {
    before: "Ballots as cast", last: "{o} moved to the bottom of every ballot", remove: "{o} taken off every ballot",
    scores: "Borda scores",
    flip: "{x} and {y}: on both sides {nx} {nx:voter ranks/voters rank} {x} above {y} and {ny} {ny:ranks/rank} {y} above {x}; the Borda scores go from {x} {bx}, {y} {by} to {x} {ax}, {y} {ay}.",
    noFlip: "No pair of the other alternatives changes its Borda order.",
    noteLast: "Both sides have the same alternatives; only the place of {o} has changed. These are the two profiles that independence of irrelevant alternatives compares.",
    noteRemove: "With {o} taken off, {k} alternatives are left. The two counts are on different sets of alternatives, which is not the comparison that independence of irrelevant alternatives makes.",
    describe: "{n} ballots. Borda scores as cast: {b}. {t}: {a}. {flips}{note}",
    sep: ", ", score: "{o} {s}",
  },
};

const params = {
  moved: {
    kind: "choice", label: { en: "Alternative to move", zh: "要动的选项" }, default: 3, control: "select",
    options: [1, 2, 3, 4, 5].map((v) => ({ value: v, label: { en: name(v - 1), zh: name(v - 1) } })),
  },
  edit: {
    kind: "choice", label: { en: "Change", zh: "做法" }, default: "last", control: "buttons",
    options: [
      { value: "last", label: { en: "move it to the bottom", zh: "移到每张选票的最后" } },
      { value: "remove", label: { en: "take it off", zh: "从每张选票上去掉" } },
    ],
  },
} as const;

type P = { moved: number; edit: string };

const BALLOTS: Profile = parseProfile(FIVE);
const M = options(BALLOTS);

function read(p: P): { o: number; edit: BallotEdit } {
  const o = Math.max(1, Math.min(M, Number(p.moved) || 3)) - 1;
  return { o, edit: p.edit === "remove" ? "remove" : "last" };
}

const chip = (cx: number, cy: number, o: number, w: number, h: number) =>
  g({},
    el("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 4, fill: OPTIONS[o], "fill-opacity": 0.16, stroke: OPTIONS[o], "stroke-width": 1.5 }),
    text(cx, cy + 4, name(o), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
// What the figure points at: the pair whose Borda order changes.
const ring = (cx: number, cy: number, w: number, h: number) =>
  el("rect", { x: cx - w / 2 - 3, y: cy - h / 2 - 3, width: w + 6, height: h + 6, rx: 6, fill: "none", stroke: R.mark, "stroke-width": 1.6 });

// One side: the ballot columns (count on top) and, beside them, the Borda scores from
// the highest down; options with equal scores share a row.
function side(x: number, y: number, w: number, title: string, p: Profile, mark: number[], lang: Lang): { svg: string; h: number } {
  const L = labels[lang];
  const out: string[] = [];
  const tl = wrapText(title, w, TYPE.small);
  tl.forEach((ln, i) => out.push(text(x, y + 11 + i * 14, ln, { "font-size": TYPE.small, class: "fig-t-muted" })));
  const top = y + tl.length * 14 + 8;
  const colW = Math.min(36, (w - 110) / p.length), chipW = Math.min(26, colW - 6), chipH = 20, rowH = 25;
  p.forEach((grp, i) => {
    const cx = x + colW * (i + 0.5);
    out.push(text(cx, top + 13, grp.count, { "font-size": TYPE.label, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong fig-t-num" }));
    grp.ranking.forEach((o, r) => {
      const cy = top + 20 + r * rowH + rowH / 2;
      out.push(chip(cx, cy, o, chipW, chipH));
      if (mark.includes(o)) out.push(ring(cx, cy, chipW, chipH));
    });
  });
  // The scores.
  const sx = x + colW * p.length + 18;
  out.push(text(sx, top + 13, L.scores, { "font-size": TYPE.small, class: "fig-t-muted" }));
  const s = bordaByOption(p, M);
  const levels = [...new Set(s.filter((v): v is number => v !== null))].sort((a, b) => b - a);
  levels.forEach((v, r) => {
    const cy = top + 20 + r * rowH + rowH / 2;
    const os = s.flatMap((sv, o) => (sv === v ? [o] : []));
    os.forEach((o, j) => {
      const cx = sx + chipW / 2 + j * (chipW + 6);
      out.push(chip(cx, cy, o, chipW, chipH));
      if (mark.includes(o)) out.push(ring(cx, cy, chipW, chipH));
    });
    out.push(text(sx + os.length * (chipW + 6) + 4, cy + 4, v, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-num" }));
  });
  return { svg: g({}, ...out), h: top - y + 20 + M * rowH };
}

function flipText(f: BordaFlip, lang: Lang): string {
  return tpl(labels[lang].flip, {
    x: name(f.x), y: name(f.y), nx: f.voters[0], ny: f.voters[1], bx: f.before[0], by: f.before[1], ax: f.after[0], ay: f.after[1],
  });
}

const scoreList = (p: Profile, lang: Lang) =>
  bordaByOption(p, M).flatMap((v, o) => (v === null ? [] : [tpl(labels[lang].score, { o: name(o), s: v })])).join(labels[lang].sep);

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang];
  const { o, edit } = read(st.p);
  const after = editBallots(BALLOTS, o, edit), flips = bordaFlips(BALLOTS, o, edit);
  const note = edit === "last" ? tpl(L.noteLast, { o: name(o) }) : tpl(L.noteRemove, { o: name(o), k: M - 1 });
  return tpl(L.describe, {
    n: voters(BALLOTS), b: scoreList(BALLOTS, lang), t: tpl(L[edit], { o: name(o) }), a: scoreList(after, lang),
    flips: (flips.length ? flips.map((f) => flipText(f, lang)).join(lang === "zh" ? "" : " ") : L.noFlip) + (lang === "zh" ? "" : " "),
    note,
  });
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang];
  const { o, edit } = read(st.p);
  const after = editBallots(BALLOTS, o, edit), flips = bordaFlips(BALLOTS, o, edit);
  const mark = flips.length ? [flips[0].x, flips[0].y] : [];
  const W = st.w, narrow = W < 560, pad = 12, gap = 24;
  const out: string[] = [];
  let y = 6;
  if (narrow) {
    const a = side(pad, y, W - 2 * pad, L.before, BALLOTS, mark, lang);
    out.push(a.svg); y += a.h + 14;
    const b = side(pad, y, W - 2 * pad, tpl(L[edit], { o: name(o) }), after, mark, lang);
    out.push(b.svg); y += b.h + 8;
  } else {
    const w = (W - 2 * pad - gap) / 2;
    const a = side(pad, y, w, L.before, BALLOTS, mark, lang);
    const b = side(pad + w + gap, y, w, tpl(L[edit], { o: name(o) }), after, mark, lang);
    out.push(a.svg, b.svg, el("line", { x1: pad + w + gap / 2, y1: y, x2: pad + w + gap / 2, y2: y + Math.max(a.h, b.h), stroke: C.rule }));
    y += Math.max(a.h, b.h) + 8;
  }
  const lines = [...(flips.length ? flips.map((f) => flipText(f, lang)) : [L.noFlip]),
    edit === "last" ? tpl(L.noteLast, { o: name(o) }) : tpl(L.noteRemove, { o: name(o), k: M - 1 })];
  for (const [i, s] of lines.entries()) {
    y += 6;
    for (const ln of wrapText(s, W - 2 * pad, TYPE.body)) {
      y += 17;
      out.push(text(pad, y, ln, { "font-size": TYPE.body, fill: i < lines.length - 1 ? C.ink : C.ink2 }));
    }
  }
  return svg(W, y + 8, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "ar-iia",
  title: { en: "Borda count and an alternative moved to the bottom of every ballot", zh: "把一个选项移到每张选票的最后，博尔达计数改了先后" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    remove: (p) => ({ ...(p as P), edit: "remove" }),
    "move-d": (p) => ({ ...(p as P), moved: 4 }),
  },
  hint: {
    en: "Choose an alternative from the menu, then move it to the bottom of every ballot or take it off.",
    zh: "从菜单选一个选项，再选把它移到每张选票的最后，或从每张选票上去掉。",
  },
});
