// The three judges of the doctrinal paradox. Each judge answers the two premises (a valid
// contract, P; a breach, Q); the judge's answer on liability, P∧Q, follows from them by
// the doctrine, so every judge is consistent. Below the table: the majority on each
// column, whether the majority answers taken together are consistent, and the verdicts of
// the premise-based and the conclusion-based procedure. The reader flips a premise by
// clicking its cell, or by choosing a judge and pressing a button. Every result comes
// from src/sim/judgment.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { decidedFrame, failCross, failFrame } from "./lib/marks.ts";
import { COURT, conclusionBased, consistent, counts, majority, premiseBased, type Profile } from "../sim/judgment.ts";

type Lang = "en" | "zh";
const N = 3;

const labels = {
  zh: {
    colP: "合同有效", colQ: "违约", colR: "承担责任",
    judge: "法官 {i}", majority: "多数",
    yes: "是", no: "否",
    derived: "第三列由前两列推出：两者都是“是”才承担责任。",
    tally: "{a}:{b}",
    setTitle: "多数的判断合在一起",
    setOk: "一致", setBad: "不一致：接受了 P 和 Q，却拒绝 P∧Q",
    premTitle: "前提优先", premSub: "对 P、Q 取多数，再按规则推出",
    concTitle: "结论优先", concSub: "直接对 P∧Q 取多数",
    liable: "承担责任", notLiable: "不承担责任",
    differ: "两种程序的判决不同", same: "两种程序的判决相同",
    sep: "，",
    describe: "{rows}。多数：{maj}，{set}。前提优先：{prem}；结论优先：{conc}。",
    row: "法官 {i}：{p}、{q}、{r}",
    accP: "合同有效", rejP: "合同无效", accQ: "违约", rejQ: "未违约", accR: "承担责任", rejR: "不承担责任",
  },
  en: {
    colP: "Contract", colQ: "Breach", colR: "Liable",
    judge: "Judge {i}", majority: "Majority",
    yes: "yes", no: "no",
    derived: "The third column follows from the first two: liable only if both are yes.",
    tally: "{a}:{b}",
    setTitle: "The majority answers taken together",
    setOk: "consistent", setBad: "inconsistent: P and Q accepted, P∧Q rejected",
    premTitle: "Premise-based", premSub: "majority on P and Q, then the doctrine",
    concTitle: "Conclusion-based", concSub: "majority on P∧Q directly",
    liable: "liable", notLiable: "not liable",
    differ: "The two procedures give different verdicts", same: "The two procedures give the same verdict",
    sep: "; ",
    describe: "{rows}. Majority: {maj}, {set}. Premise-based: {prem}; conclusion-based: {conc}.",
    row: "judge {i}: {p}, {q}, {r}",
    accP: "valid contract", rejP: "no valid contract", accQ: "breach", rejQ: "no breach", accR: "liable", rejR: "not liable",
  },
};

// Each judge's answers on P and Q, as two digits, judges separated by commas.
const DEFAULT_ROWS = "11,10,01";
function checkRows(v: string): string | undefined {
  const rs = v.split(",");
  if (rs.length !== N) return `need ${N} judges`;
  return rs.every((r) => /^[01]{2}$/.test(r)) ? undefined : "each judge is two digits, 0 or 1";
}

const params = {
  rows: { kind: "data", label: { en: "The judges' answers on P and Q", zh: "各位法官对 P、Q 的回答" }, default: DEFAULT_ROWS, validate: checkRows },
  judge: {
    kind: "choice", label: { en: "Judge", zh: "法官" }, default: 1, control: "buttons",
    options: [1, 2, 3].map((v) => ({ value: v, label: { en: String(v), zh: String(v) } })),
  },
} as const;

export type CourtParams = { rows: string; judge: number };

// The profile on the court agenda [P, Q, P∧Q].
export function profileOf(rows: string): Profile {
  return rows.split(",").map((r) => {
    const p = r[0] === "1", q = r[1] === "1";
    return [p, q, p && q];
  });
}

// Flip premise k (0 for P, 1 for Q) of judge i (1-based).
export function flip(p: CourtParams, i: number, k: number): CourtParams {
  const rs = p.rows.split(",");
  const r = rs[i - 1].split("");
  r[k] = r[k] === "1" ? "0" : "1";
  rs[i - 1] = r.join("");
  return { ...p, rows: rs.join(","), judge: i };
}

export interface CourtFacts {
  profile: Profile;
  counts: number[];
  majority: boolean[];
  majorityConsistent: boolean;
  premiseLiable: boolean;
  conclusionLiable: boolean;
}

export function facts(p: CourtParams): CourtFacts {
  const profile = profileOf(p.rows);
  const maj = majority(profile) as boolean[]; // three judges: no ties
  return {
    profile,
    counts: counts(profile),
    majority: maj,
    majorityConsistent: consistent(COURT, maj),
    premiseLiable: premiseBased(COURT, profile, [0, 1])[2] === true,
    conclusionLiable: conclusionBased(profile, [2])[2] === true,
  };
}

function describe(st: State<CourtParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  const rows = f.profile.map((j, t) => tpl(L.row, { i: t + 1, p: j[0] ? L.accP : L.rejP, q: j[1] ? L.accQ : L.rejQ, r: j[2] ? L.accR : L.rejR })).join(L.sep);
  const maj = [f.majority[0] ? L.accP : L.rejP, f.majority[1] ? L.accQ : L.rejQ, f.majority[2] ? L.accR : L.rejR].join(lang === "zh" ? "、" : ", ");
  return tpl(L.describe, {
    rows, maj, set: f.majorityConsistent ? L.setOk : L.setBad,
    prem: f.premiseLiable ? L.liable : L.notLiable, conc: f.conclusionLiable ? L.liable : L.notLiable,
  });
}

function render(st: State<CourtParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 12 : 24;
  const out: string[] = [];

  // --- The table: one row per judge, then the majority row.
  const labW = narrow ? 58 : 92;
  const colW = (W - 2 * pad - labW) / 3;
  const cellW = Math.min(colW - 10, 110), cellH = 28, rowH = 36;
  const cx = (k: number) => pad + labW + colW * (k + 0.5);
  let y = 18;
  const heads = [L.colP, L.colQ, L.colR], syms = ["P", "Q", "P∧Q"];
  heads.forEach((h, k) => {
    out.push(text(cx(k), y, h, { "font-size": TYPE.label, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
    out.push(text(cx(k), y + 16, syms[k], { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink2 }));
  });
  y += 30;
  const sel = Math.max(1, Math.min(N, Number(st.p.judge) || 1));
  f.profile.forEach((j, t) => {
    const top = y + rowH * t;
    const mid = top + cellH / 2;
    const isSel = t + 1 === sel;
    out.push(text(pad + (isSel ? 12 : 0), mid + 4, tpl(L.judge, { i: t + 1 }), { "font-size": TYPE.label, fill: C.ink, class: isSel ? "fig-t-strong" : "" }));
    if (isSel) out.push(el("path", { d: `M${pad} ${mid - 5} L${pad + 7} ${mid} L${pad} ${mid + 5} Z`, fill: R.mark }));
    j.forEach((v, k) => {
      const x = cx(k) - cellW / 2;
      const derived = k === 2;
      // A derived cell has no outline: it is not clickable. Dashes mean "inconsistent" in
      // this chapter's figures, so they are not used here.
      const cell = [
        el("rect", {
          x, y: top, width: cellW, height: cellH, rx: 6,
          fill: derived ? C.panel : v ? C.panel : C.paper,
          stroke: derived ? "none" : isSel ? R.mark : C.rule, "stroke-width": isSel && !derived ? 1.6 : 1,
        }),
        text(cx(k), mid + 4.5, v ? L.yes : L.no, { "font-size": TYPE.label, "text-anchor": "middle", fill: v ? C.ink : C.ink3, class: v ? "fig-t-strong" : "" }),
      ];
      out.push(derived ? g({}, ...cell) : g({ "data-fig-hit": `cell:${t + 1}:${k}`, style: "cursor:pointer" }, ...cell));
    });
  });
  y += rowH * N + 4;
  out.push(el("line", { x1: pad, y1: y - 2, x2: W - pad, y2: y - 2, stroke: C.rule, "stroke-width": 1 }));
  const midM = y + cellH / 2 + 4;
  out.push(text(pad, midM + 4, L.majority, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" }));
  f.majority.forEach((v, k) => {
    const a = f.counts[k], b = N - a;
    const s = `${v ? L.yes : L.no}  ${tpl(L.tally, { a, b })}`;
    out.push(text(cx(k), midM + 4, s, { "font-size": TYPE.label, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong fig-t-num" }));
  });
  y = midM + 22;
  for (const line of wrapText(L.derived, W - 2 * pad, TYPE.small)) {
    out.push(text(pad, y, line, { "font-size": TYPE.small, fill: C.ink2 }));
    y += 15;
  }
  y += 10;

  // --- The majority set's consistency.
  const setLines = wrapText(f.majorityConsistent ? L.setOk : L.setBad, W - 2 * pad - 34, TYPE.label);
  const setH = 26 + setLines.length * 17;
  // An inconsistent set fails a check, as in Part II: a dashed frame and a magenta cross.
  out.push(f.majorityConsistent
    ? el("rect", { x: pad, y, width: W - 2 * pad, height: setH, rx: 8, fill: C.paper, stroke: C.rule, "stroke-width": 1 })
    : failFrame(pad, y, W - 2 * pad, setH, 8, C.paper, 1.6));
  out.push(text(pad + 12, y + 18, L.setTitle, { "font-size": TYPE.small, fill: C.ink2 }));
  const iy = y + 22 + 9;
  if (f.majorityConsistent) {
    out.push(el("path", { d: `M${pad + 12} ${iy} l4 4 l8 -9`, fill: "none", stroke: C.ink2, "stroke-width": 2 }));
  } else {
    out.push(failCross(pad + 17, iy, 5, 2.2));
  }
  setLines.forEach((line, t) => out.push(text(pad + 34, y + 36 + t * 17, line, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" })));
  y += setH + 12;

  // --- The two procedures.
  const boxes = [
    { title: L.premTitle, sub: L.premSub, liable: f.premiseLiable },
    { title: L.concTitle, sub: L.concSub, liable: f.conclusionLiable },
  ];
  const gap = 12;
  const bw = narrow ? W - 2 * pad : (W - 2 * pad - gap) / 2;
  let rowBottom = y;
  boxes.forEach((b, t) => {
    const bx = narrow ? pad : pad + t * (bw + gap);
    const subLines = wrapText(b.sub, bw - 24, TYPE.small);
    const top = narrow ? rowBottom : y;
    const h = 30 + subLines.length * 15 + 30;
    // Each procedure selects a verdict, so each verdict is framed in seal red, as the
    // winner of each rule is in Part II; the verdict itself keeps its value's colour,
    // liable in the first option color and not liable in the second, in both boxes and
    // in every state.
    out.push(el("rect", { x: bx, y: top, width: bw, height: h, rx: 8, fill: C.paper, stroke: C.rule, "stroke-width": 1.2 }));
    out.push(text(bx + 12, top + 20, b.title, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" }));
    subLines.forEach((line, u) => out.push(text(bx + 12, top + 36 + u * 15, line, { "font-size": TYPE.small, fill: C.ink2 })));
    const verdict = b.liable ? L.liable : L.notLiable;
    out.push(decidedFrame(bx + 6, top + h - 31, labelWidth(verdict, 7.8, TYPE.title) + 14, 26, 4));
    out.push(text(bx + 13, top + h - 12, verdict, { "font-size": TYPE.title, fill: b.liable ? R.a : R.b, class: "fig-t-strong" }));
    rowBottom = narrow ? top + h + 10 : Math.max(rowBottom, top + h + 10);
  });
  y = rowBottom + 8;
  const differ = f.premiseLiable !== f.conclusionLiable;
  const note = differ ? L.differ : L.same;
  if (differ) out.push(el("rect", { x: pad, y: y - 13, width: Math.min(W - 2 * pad, labelWidth(note) + 20), height: 22, rx: 11, fill: "none", stroke: R.mark, "stroke-width": 1.6 }));
  out.push(text(pad + 10, y + 3, note, { "font-size": TYPE.body, fill: differ ? C.ink : C.ink2, class: differ ? "fig-t-strong" : "" }));
  y += 20;

  return svg(W, y, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "ja-court",
  title: { en: "Three judges, two procedures", zh: "三位法官，两种程序" },
  labels,
  params,
  render: (st, lang) => render(st as State<CourtParams>, lang),
  describe: (st, lang) => describe(st as State<CourtParams>, lang),
  actions: [
    { label: { en: "Flip this judge's P", zh: "改变这位法官对 P 的回答" }, primary: true, run: (p) => flip(p as CourtParams, Number(p.judge), 0) },
    { label: { en: "Flip this judge's Q", zh: "改变这位法官对 Q 的回答" }, run: (p) => flip(p as CourtParams, Number(p.judge), 1) },
  ],
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("cell:")) return null;
    const [, i, k] = e.target.split(":").map(Number);
    if (!(i >= 1 && i <= N && (k === 0 || k === 1))) return null;
    return flip(p as CourtParams, i, k);
  },
  snapshots: {
    // Judge 2 also finds a breach: P and Q both carry with judges 1 and 2, the majority set is
    // consistent, and both procedures find the defendant liable.
    agree: (p) => ({ ...p, rows: "11,11,01" }),
  },
  hint: {
    en: "Click a yes or no in the first two columns to change it, or pick a judge and use the buttons.",
    zh: "点击前两列的“是”或“否”可以改变它；也可以选一位法官，再用按钮。",
  },
});
