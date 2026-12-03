// The constructed hidden profile of the discussion chapter (tbl-ds-profile):
// one row per option, the shared items on the left and each member's own
// items on the right, filled squares for points in favour and hollow ones for
// points against. The reader decides which members voice their own items; the
// tally on the right is what the group then knows, with the option that leads
// it framed in magenta (what the figure points at: leading is not a decision)
// and the option that is best on all the items, the correct answer by
// construction, framed in green dashes. The default has one member speaking,
// so the reader's first toggle moves the lead from A to B. All numbers come
// from src/sim/sampling-bias.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { truthFrame } from "./lib/marks.ts";
import { groupTally, isShared, memberTally, OPTIONS, PROFILE, tally, winner, type Option } from "../sim/sampling-bias.ts";

const labels = {
  zh: {
    members: "甲,乙,丙", shared: "三人共享", known: "小组已知",
    readout: "说出独有信息的成员：{who}。小组已知的合计：{t}；领先的是 {lead}。",
    nobody: "没有人", tie: "并列", own: "每人自己所见：{t}。全部信息下最好的是 {best}。",
    describe: "隐藏剖面：{who}说出了自己独有的信息。小组已知的合计为 {t}，领先的是 {lead}；全部信息下最好的是 {best}。",
    sep: "、", lead: "当前合计领先", best: "全部信息下最好",
  },
  en: {
    members: "X,Y,Z", shared: "shared", known: "known",
    readout: "Members voicing their own items: {who}. What the group knows sums to {t}; {lead} leads.",
    nobody: "nobody", tie: "a tie", own: "Each member alone sees {t}. On all the items, {best} is best.",
    describe: "Hidden profile: {who} voiced their own items. The group's tally is {t}, and {lead} leads; on all the items {best} is best.",
    sep: ", ", lead: "leads the known tally", best: "best on all items",
  },
};

const params = {
  m1: { kind: "toggle", label: { en: "X voices own items", zh: "甲说出独有的信息" }, default: true },
  m2: { kind: "toggle", label: { en: "Y voices own items", zh: "乙说出独有的信息" }, default: false },
  m3: { kind: "toggle", label: { en: "Z voices own items", zh: "丙说出独有的信息" }, default: false },
} as const;

type P = { m1: boolean; m2: boolean; m3: boolean };
type L = typeof labels.zh;
const lab = (lang: "en" | "zh"): L => labels[lang] ?? labels.en;
const COLOR: Record<Option, string> = { A: R.a, B: R.b, C: R.c };

const voiced = (p: P) => [p.m1, p.m2, p.m3].flatMap((on, i) => (on ? [i] : []));
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");
const fmt = (t: Record<Option, number>, sep: string) => OPTIONS.map((o) => `${o} ${signed(t[o])}`).join(sep);

function summary(p: P, L: L) {
  const names = L.members.split(",");
  const v = voiced(p);
  const t = groupTally(v), lead = winner(t);
  return {
    who: v.length ? v.map((i) => names[i]).join(L.sep) : L.nobody,
    t: fmt(t, L.sep), lead: lead ?? L.tie,
    own: fmt(memberTally(0), L.sep), best: winner(tally(PROFILE))!,
  };
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const L = lab(lang), s = summary(st.p, L);
  return tpl(L.describe, { who: s.who, t: s.t, lead: s.lead, best: s.best });
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const L = lab(lang), W = st.w, narrow = W < 480, p = st.p;
  const s = summary(p, L), v = voiced(p);
  const out: string[] = [];

  // Readout first.
  const lines = [
    ...wrapText(tpl(L.readout, { who: s.who, t: s.t, lead: s.lead }), W - 24, TYPE.label),
    ...wrapText(tpl(L.own, { t: s.own, best: s.best }), W - 24, TYPE.small),
  ];
  const nStrong = wrapText(tpl(L.readout, { who: s.who, t: s.t, lead: s.lead }), W - 24, TYPE.label).length;
  lines.forEach((ln, i) => out.push(text(12, 18 + i * 18, ln, i < nStrong
    ? { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" }
    : { "font-size": TYPE.small, class: "fig-t-muted" })));
  let y = 18 + lines.length * 18 + 10;

  // Columns: option label, the shared block (3 slots), each member's block (2 slots), the tally.
  const cell = narrow ? 17 : 24, gap = narrow ? 4 : 6, blockGap = narrow ? 10 : 28;
  const labelW = narrow ? 22 : 34, tallyW = narrow ? 52 : 92;
  const slots = [3, 2, 2, 2];
  const blockW = slots.map((n) => n * cell + (n - 1) * gap);
  const used = labelW + blockW.reduce((a, b) => a + b, 0) + blockGap * 4 + tallyW;
  const x0 = Math.max(8, (W - used) / 2);
  const blockX: number[] = [];
  let x = x0 + labelW;
  for (const w of blockW) { blockX.push(x); x += w + blockGap; }
  const tallyX = x;

  // Column heads.
  const names = L.members.split(",");
  const heads = [L.shared, ...names];
  heads.forEach((h, i) => {
    const active = i === 0 || v.includes(i - 1);
    out.push(text(blockX[i] + blockW[i] / 2, y + 4, h, { "font-size": TYPE.small, "text-anchor": "middle", class: active ? "fig-t-strong" : "fig-t-muted" }));
  });
  out.push(text(tallyX + tallyW / 2, y + 4, L.known, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
  // A rule between the shared block and the members' blocks.
  const sepX = blockX[1] - blockGap / 2;
  y += 14;
  const rowH = cell + (narrow ? 14 : 16);
  out.push(el("line", { x1: sepX, x2: sepX, y1: y - 4, y2: y + rowH * 3 - 6, stroke: C.rule, "stroke-dasharray": "3 3" }));

  const t = groupTally(v), lead = winner(t), best = winner(tally(PROFILE));
  OPTIONS.forEach((o, ri) => {
    const ry = y + ri * rowH;
    out.push(text(x0 + labelW / 2, ry + cell * 0.75, o, { "font-size": TYPE.title, "text-anchor": "middle", fill: COLOR[o], class: "fig-t-strong" }));
    // Items of this option in each block, points in favour first.
    const blocks: (typeof PROFILE)[] = [
      PROFILE.filter((it) => it.option === o && isShared(it)),
      ...[0, 1, 2].map((m) => PROFILE.filter((it) => it.option === o && !isShared(it) && it.holders[0] === m)),
    ];
    blocks.forEach((items, bi) => {
      const on = bi === 0 || v.includes(bi - 1);
      [...items].sort((a, b) => b.sign - a.sign).forEach((it, k) => {
        const cx = blockX[bi] + k * (cell + gap);
        const plus = it.sign > 0;
        out.push(el("rect", {
          x: cx + 1, y: ry + 1, width: cell - 2, height: cell - 2, rx: 2,
          fill: plus ? COLOR[o] : C.paper, stroke: COLOR[o], "stroke-width": 1.6,
          opacity: on ? 1 : 0.28, "stroke-dasharray": on ? undefined : "2 2",
        }));
        out.push(text(cx + cell / 2, ry + cell / 2 + 4, plus ? "+" : "−", {
          "font-size": narrow ? TYPE.small : TYPE.label, "text-anchor": "middle",
          fill: plus ? C.paper : COLOR[o], opacity: on ? 1 : 0.4, class: "fig-t-strong",
        }));
      });
    });
    // The tally, framed by role.
    const bx = tallyX + (tallyW - (narrow ? 40 : 56)) / 2, bw = narrow ? 40 : 56;
    if (o === best) out.push(truthFrame(bx - 4, ry - 4, bw + 8, cell + 8, 4, 1.6));
    if (o === lead) out.push(el("rect", { x: bx, y: ry, width: bw, height: cell, rx: 3, fill: "none", stroke: R.mark, "stroke-width": 2.2 }));
    out.push(text(bx + bw / 2, ry + cell / 2 + 5, signed(t[o]), { "font-size": TYPE.title, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong fig-t-num" }));
  });
  y += rowH * 3 + 4;

  // A key for the frames.
  const keyLead = `${L.lead}`, keyBest = `${L.best}`;
  const kx = x0;
  out.push(el("rect", { x: kx, y: y, width: 14, height: 10, rx: 2, fill: "none", stroke: R.mark, "stroke-width": 1.8 }));
  out.push(text(kx + 20, y + 9, keyLead, { "font-size": TYPE.small, class: "fig-t-muted" }));
  const kx2 = kx + 34 + labelWidth(keyLead);
  out.push(truthFrame(kx2, y, 14, 10, 2, 1.6));
  out.push(text(kx2 + 20, y + 9, keyBest, { "font-size": TYPE.small, class: "fig-t-muted" }));
  y += 24;

  return svg(W, y, describe(st, lang), ...out);
}

export default defineFigure({
  name: "ds-profile",
  title: { en: "A hidden profile: who voices their own items", zh: "隐藏剖面：谁说出了自己独有的信息" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    none: (p) => ({ ...p, m1: false, m2: false, m3: false }),
    two: (p) => ({ ...p, m1: true, m2: true, m3: false }),
    all: (p) => ({ ...p, m1: true, m2: true, m3: true }),
  },
  hint: {
    en: "Let a second member speak and watch the lead move from A to B.",
    zh: "再让一名成员说出独有的信息，看领先的选项怎样从 A 变成 B。",
  },
});
