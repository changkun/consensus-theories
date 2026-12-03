// Distance-based aggregation on the court agenda [P, Q, P∧Q]. The reader sets how many
// judges hold each of the four consistent judgment sets; the figure lists all eight
// complete answers to the three questions with their total Hamming distance to the
// judges. Inconsistent answers fail a check, drawn as in Part II: dashed in ink, with a
// magenta cross; the rule may not pick them. Among the consistent ones the least total
// wins; a unique winner is the answer the rule selects, framed in seal red; a tie is a
// magenta frame (the rule alone does not decide it). Tags mark the proposition-wise
// majority and the premise-based result. Every number comes from src/sim/judgment.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { decidedFrame, failCross, failFrame } from "./lib/marks.ts";
import { COURT, distanceBased, distanceTable, fromCounts, majority, premiseBased, type Candidate } from "../sim/judgment.ts";

type Lang = "en" | "zh";
const MAX = 5;

const labels = {
  zh: {
    head: "P、Q、P∧Q 的回答",
    total: "到各位法官的距离之和",
    yes: "是", no: "否",
    majTag: "逐命题多数", premTag: "前提优先",
    keyBad: "虚线加叉：不一致，不能入选",
    keyWin: "朱红框：唯一的最小者，被选中",
    keyTie: "品红框：并列最小，规则本身不能决定",
    sumWin: "{n} 位法官。一致的回答中总距离最小的是{set}，距离之和为 {d}。",
    sumTie: "{n} 位法官。一致的回答中，{sets}并列最小，距离之和都是 {d}，需要另一条规则打破平局。",
    majNote: "逐命题多数是{set}，距离之和为 {d}，{ok}。",
    majNone: "法官人数为偶数，有的问题上票数相同，逐命题多数没有给出完整的回答。",
    ok: "一致", bad: "不一致",
    sep: "、", and2: "、", andLast: "、", // a list of two, and before the last of three or more
    describe: "{sum}{maj}",
  },
  en: {
    head: "Answers",
    total: "Total distance to the judges",
    yes: "yes", no: "no",
    majTag: "majority", premTag: "premise-based",
    keyBad: "Dashed, with a cross: inconsistent, cannot be chosen",
    keyWin: "Seal-red frame: the unique least, chosen",
    keyTie: "Magenta frame: tied least; the rule alone cannot decide",
    sumWin: "Judges: {n}. Among the consistent answers, {set} has the least total distance ({d}).",
    sumTie: "Judges: {n}. Among the consistent answers, {sets} tie for the least total distance ({d}); another rule must break the tie.",
    majNote: " Proposition-wise majority gives {set} ({d}), {ok}.",
    majNone: " With an even number of judges some questions are tied, and proposition-wise majority gives no complete answer.",
    ok: "consistent", bad: "inconsistent",
    sep: ", ", and2: " and ", andLast: ", and ",
    describe: "{sum}{maj}",
  },
};

// One slider per consistent judgment set on the court agenda.
const SETS: [string, boolean[]][] = [["a", [true, true, true]], ["b", [true, false, false]], ["c", [false, true, false]], ["d", [false, false, false]]];
const slider = (en: string, zh: string, d: number) =>
  ({ kind: "range", label: { en, zh }, min: 0, max: MAX, step: 1, default: d }) as const;
const params = {
  a: slider("Judges with yes, yes, yes", "回答 是、是、是 的法官", 1),
  b: slider("Judges with yes, no, no", "回答 是、否、否 的法官", 1),
  c: slider("Judges with no, yes, no", "回答 否、是、否 的法官", 1),
  d: slider("Judges with no, no, no", "回答 否、否、否 的法官", 0),
} as const;

export type DistParams = { a: number; b: number; c: number; d: number };

const profileOf = (p: DistParams) => fromCounts(SETS.map(([k, s]) => [Math.round(Number(p[k as keyof DistParams]) || 0), s]));
// An answer to (P, Q, P∧Q): "（是，否，否）" in Chinese, as the prose writes it ("是否" alone
// reads as the word for "whether"), and "yes-no-no" in English.
const word = (set: boolean[], lang: Lang) => {
  const ws = set.map((v) => (v ? labels[lang].yes : labels[lang].no));
  return lang === "zh" ? `（${ws.join("，")}）` : ws.join("-");
};

export interface DistFacts {
  n: number;
  table: Candidate[];
  winners: boolean[][];
  majority: (boolean | null)[];
  premise: (boolean | null)[];
}

export function facts(p: DistParams): DistFacts {
  const pr = profileOf(p);
  if (!pr.length) return { n: 0, table: [], winners: [], majority: [], premise: [] };
  return { n: pr.length, table: distanceTable(COURT, pr), winners: distanceBased(COURT, pr), majority: majority(pr), premise: premiseBased(COURT, pr, [0, 1]) };
}

const same = (a: (boolean | null)[], b: boolean[]) => a.length === b.length && a.every((v, i) => v === b[i]);

// Tied answers as a list: "A and B", "A, B, and C".
function listOf(xs: string[], L: (typeof labels)["en"]): string {
  if (xs.length < 3) return xs.join(L.and2);
  return xs.slice(0, -1).join(L.sep) + L.andLast + xs[xs.length - 1];
}

function describe(st: State<DistParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  const best = f.table.find((c) => same(f.winners[0], c.set))!;
  const sum = f.winners.length === 1
    ? tpl(L.sumWin, { n: f.n, set: word(f.winners[0], lang), d: best.total })
    : tpl(L.sumTie, { n: f.n, sets: listOf(f.winners.map((s) => word(s, lang)), L), d: best.total });
  const mrow = f.table.find((c) => same(f.majority, c.set));
  const maj = mrow ? tpl(L.majNote, { set: word(mrow.set, lang), d: mrow.total, ok: mrow.consistent ? L.ok : L.bad }) : L.majNone;
  return tpl(L.describe, { sum, maj });
}

function render(st: State<DistParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 12 : 24;
  const out: string[] = [];
  const tie = f.winners.length > 1;
  const isWin = (s: boolean[]) => f.winners.some((w) => same(w, s));

  // --- Columns: three answer cells, then the bar, the number and the tags.
  const cw = narrow ? 22 : 30, ch = 20;
  const cells = 3 * cw + 2 * 3;
  const tagSep = lang === "zh" ? "、" : ", ";
  const tagW = narrow ? 0 : labelWidth(L.majTag + tagSep + L.premTag) * (TYPE.small / 12) + 10;
  const bx = pad + 18 + cells + 12;
  const maxBar = W - pad - tagW - bx - 28;
  const scale = maxBar / (3 * Math.max(1, f.n));
  let y = 16;
  out.push(text(pad + 18, y, L.head, { "font-size": TYPE.small, fill: C.ink2 }));
  if (!narrow) out.push(text(bx, y, L.total, { "font-size": TYPE.small, fill: C.ink2 }));
  y += 10;
  ["P", "Q", "P∧Q"].forEach((s, k) => out.push(text(pad + 18 + k * (cw + 3) + cw / 2, y + 10, s, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink2 })));
  if (narrow) out.push(text(bx, y + 10, L.total, { "font-size": TYPE.small, fill: C.ink2 }));
  y += 18;

  const rowH = narrow ? 42 : 30;
  for (const c of f.table) {
    const top = y, mid = top + ch / 2;
    const win = c.consistent && isWin(c.set);
    // Inconsistent: a magenta cross in front of the cells, the cells and the bar dashed.
    if (!c.consistent) out.push(failCross(pad + 6.5, mid - 0.5, 4.5, 2));
    c.set.forEach((v, k) => {
      const x = pad + 18 + k * (cw + 3);
      out.push(c.consistent
        ? el("rect", { x, y: top, width: cw, height: ch, rx: 4, fill: v ? C.panel : C.paper, stroke: C.rule })
        : failFrame(x, top, cw, ch, 4, v ? C.panel : C.paper, 1));
      out.push(text(x + cw / 2, mid + 4, v ? L.yes : L.no, { "font-size": TYPE.small, "text-anchor": "middle", fill: v ? C.ink : C.ink3, class: v ? "fig-t-strong" : "" }));
    });
    const len = Math.max(2, c.total * scale);
    // The rule's unique pick is the decided frame; a tie is a magenta frame; the rest grey.
    out.push(win && !tie ? decidedFrame(bx, top + 3, len, ch - 6, 3, 1.8)
      : win ? el("rect", { x: bx, y: top + 3, width: len, height: ch - 6, rx: 3, fill: "none", stroke: R.mark, "stroke-width": 1.8 })
      : c.consistent ? el("rect", { x: bx, y: top + 3, width: len, height: ch - 6, rx: 3, fill: C.grid, stroke: C.ink3, "stroke-width": 1 })
      : failFrame(bx, top + 3, len, ch - 6, 3, "none", 1));
    out.push(text(bx + len + 6, mid + 4, c.total, { "font-size": TYPE.label, fill: win && tie ? R.mark : win ? C.ink : c.consistent ? C.ink : C.ink3, class: win ? "fig-t-strong fig-t-num" : "fig-t-num" }));
    // Tags: the majority row and the premise-based row.
    const tags: string[] = [];
    if (same(f.majority, c.set)) tags.push(L.majTag);
    if (same(f.premise, c.set)) tags.push(L.premTag);
    if (tags.length) {
      const tx = narrow ? bx : bx + len + 28;
      const ty = narrow ? top + ch + 13 : mid + 4;
      out.push(text(tx, ty, tags.join(tagSep), { "font-size": TYPE.small, fill: C.ink2 }));
    }
    y += rowH;
  }
  y += 6;

  // --- Key and summary.
  for (const k of [L.keyBad, tie ? L.keyTie : L.keyWin]) {
    for (const line of wrapText(k, W - 2 * pad, TYPE.small)) {
      out.push(text(pad, y, line, { "font-size": TYPE.small, fill: C.ink2 }));
      y += 15;
    }
  }
  y += 6;
  for (const line of wrapText(describe(st, lang), W - 2 * pad, TYPE.body)) {
    out.push(text(pad, y, line, { "font-size": TYPE.body, fill: C.ink }));
    y += 17;
  }
  return svg(W, y, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "ja-distance",
  title: { en: "Distance-based aggregation on the court's questions", zh: "法院问题上的基于距离的聚合" },
  labels,
  params,
  // At least one judge: a slider moved to zero with nobody else left goes back to one.
  update(p, key) {
    const q = p as DistParams;
    if (q.a + q.b + q.c + q.d > 0) return p;
    return { ...p, [key]: 1 };
  },
  render: (st, lang) => render(st as State<DistParams>, lang),
  describe: (st, lang) => describe(st as State<DistParams>, lang),
  snapshots: {
    // The seven judges of the exercise: P carries 5:2, Q 4:3, P∧Q fails 2:5. The rule reverses Q.
    seven: (p) => ({ ...p, a: 2, b: 3, c: 2, d: 0 }),
  },
  hint: {
    en: "Move the sliders to change how many judges hold each consistent set of answers.",
    zh: "拖动滑块，改变持每一种一致回答的法官人数。",
  },
});
