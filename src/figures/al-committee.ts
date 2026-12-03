// Three committee rules on one set of approval ballots. Each row is a voter, each
// column a candidate; a filled cell is an approval. The chosen rule's committee is
// drawn in seal red, and below the grid the figure checks the committee against
// justified representation and its extended form; a violating group is outlined in
// magenta. The reader toggles an approval by clicking its cell, or by picking a
// voter and a candidate and pressing the button. Every number comes from
// src/sim/committees.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { decidedFrame, failCross, tokenLine } from "./lib/marks.ts";
import {
  EXAMPLE_BALLOTS, av, ejrWitness, fmt, formatBallots, jrWitness, name, parseBallots, pav, seqPhragmen, type Election, type Witness,
} from "../sim/committees.ts";

type Lang = "en" | "zh";
const M = 6, N = 12;

const labels = {
  zh: {
    voter: "投票者", count: "当选", countShort: "当选", approvals: "认可数", approvalsShort: "认可",
    av: "AV", pav: "PAV", phragmen: "顺序 Phragmén",
    avDetail: "取认可数最多的 {k} 个",
    pavDetail: "得分 {s}；次高的是 {r}，{rs}",
    phDetail: "当选顺序 {seq}",
    jr: "合理代表性", ejr: "扩展合理代表性",
    ok: "满足", bad: "不满足",
    witness: "投票者 {vs} 共 {g} 人，共同认可 {t}，{few}；门槛 {l}n/k = {th}",
    few: "认可的当选者都少于 {l} 个", none: "都没有认可的当选者",
    tie: "有并列，按字母顺序取",
    elected: "当选：{w}",
    sep: "、",
    describe: "{rule}，委员会 {k} 人。当选：{w}。合理代表性：{jr}；扩展合理代表性：{ejr}。{tie}",
    descWit: "不满足，投票者 {vs} 共同认可 {t}，{few}",
    descTie: "规则遇到并列，按字母顺序取。",
  },
  en: {
    voter: "Voter", count: "winners", countShort: "won", approvals: "Approvals", approvalsShort: "#",
    av: "AV", pav: "PAV", phragmen: "Seq. Phragmén",
    avDetail: "the {k} most approved",
    pavDetail: "score {s}; next best {r}, {rs}",
    phDetail: "elected in order {seq}",
    jr: "Justified representation", ejr: "Extended justified representation",
    ok: "satisfied", bad: "violated",
    witness: "voters {vs} ({g}) all approve {t}, {few}; threshold {l}n/k = {th}",
    few: "each with fewer than {l} approved winners", none: "none with an approved winner",
    tie: "a tie, broken alphabetically",
    elected: "Elected: {w}",
    sep: ", ",
    describe: "{rule}, committee of {k}. Elected: {w}. Justified representation: {jr}; extended: {ejr}. {tie}",
    descWit: "violated, voters {vs} all approve {t}, {few}",
    descTie: "The rule met a tie and broke it alphabetically.",
  },
};

function checkBallots(v: string): string | undefined {
  try {
    const b = parseBallots(v, M);
    return b.length === N ? undefined : `need ${N} ballots`;
  } catch (e) {
    return (e as Error).message;
  }
}

const params = {
  ballots: { kind: "data", label: { en: "Approval ballots", zh: "认可选票" }, default: EXAMPLE_BALLOTS, validate: checkBallots },
  rule: {
    kind: "choice", label: { en: "Rule", zh: "规则" }, default: "av", control: "buttons",
    options: [
      { value: "av", label: { en: "AV", zh: "AV" } },
      { value: "pav", label: { en: "PAV", zh: "PAV" } },
      { value: "phragmen", label: { en: "Seq. Phragmén", zh: "顺序 Phragmén" } },
    ],
  },
  k: { kind: "range", label: { en: "Committee size", zh: "委员会人数" }, min: 2, max: 5, step: 1, default: 4 },
  voter: {
    kind: "choice", label: { en: "Voter", zh: "投票者" }, default: 1, control: "select",
    options: Array.from({ length: N }, (_, i) => ({ value: i + 1, label: { en: String(i + 1), zh: String(i + 1) } })),
  },
  cand: {
    kind: "choice", label: { en: "Candidate", zh: "候选者" }, default: "A", control: "buttons",
    options: [..."ABCDEF"].map((c) => ({ value: c, label: { en: c, zh: c } })),
  },
} as const;

export type CommitteeParams = { ballots: string; rule: string; k: number; voter: number; cand: string };

export const election = (p: CommitteeParams): Election => ({ m: M, k: Math.max(2, Math.min(5, Math.round(Number(p.k) || 4))), ballots: parseBallots(p.ballots, M) });

// Toggle candidate c (a letter) on voter i's ballot (1-based).
export function toggle(p: CommitteeParams, i: number, c: string): CommitteeParams {
  const bs = parseBallots(p.ballots, M);
  const ci = "ABCDEF".indexOf(c);
  if (ci < 0 || i < 1 || i > N) return p;
  const b = bs[i - 1];
  bs[i - 1] = b.includes(ci) ? b.filter((x) => x !== ci) : [...b, ci].sort((x, y) => x - y);
  return { ...p, ballots: formatBallots(bs), voter: i, cand: c };
}

export interface CommitteeFacts {
  e: Election;
  committee: number[];
  tie: boolean;
  jr: Witness | null;
  ejr: Witness | null;
  detail: string;
}

export function facts(p: CommitteeParams, lang: Lang = "en"): CommitteeFacts {
  const L = labels[lang] ?? labels.en;
  const e = election(p);
  let committee: number[], tie: boolean, detail: string;
  if (p.rule === "pav") {
    const r = pav(e);
    committee = r.committee; tie = r.tie;
    detail = tpl(L.pavDetail, { s: fmt(r.score), r: r.runnerUp ? r.runnerUp.committee.map(name).join("") : "-", rs: r.runnerUp ? fmt(r.runnerUp.score) : "-" });
  } else if (p.rule === "phragmen") {
    const r = seqPhragmen(e);
    committee = r.committee; tie = r.tie;
    detail = tpl(L.phDetail, { seq: r.rounds.map((x) => `${name(x.chosen)} ${x.t[x.chosen] ? fmt(x.t[x.chosen]!) : "-"}`).join(" → ") });
  } else {
    const r = av(e);
    committee = r.committee; tie = r.tie;
    detail = tpl(L.avDetail, { k: e.k });
  }
  return { e, committee, tie, jr: jrWitness(e, committee), ejr: ejrWitness(e, committee), detail };
}

const ruleName = (rule: string, L: (typeof labels)["zh"]) => (rule === "pav" ? L.pav : rule === "phragmen" ? L.phragmen : L.av);
const voters = (w: Witness, sep: string) => w.voters.map((i) => i + 1).join(sep);
const few = (w: Witness, L: (typeof labels)["zh"]) => (w.ell === 1 ? L.none : tpl(L.few, { l: w.ell }));

function describe(st: State<CommitteeParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p, lang);
  const wit = (w: Witness | null) => (w ? tpl(L.descWit, { vs: voters(w, L.sep), t: w.together.map(name).join(L.sep), few: few(w, L) }) : L.ok);
  return tpl(L.describe, {
    rule: ruleName(st.p.rule, L), k: f.e.k, w: f.committee.map(name).join(L.sep),
    jr: wit(f.jr), ejr: f.jr ? L.bad : wit(f.ejr), tie: f.tie ? L.descTie : "",
  }).trim();
}

function render(st: State<CommitteeParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p, lang);
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 10 : 20;
  const out: string[] = [];
  const wit = f.jr ?? f.ejr;
  const witVoters = new Set(wit?.voters ?? []);
  const witCands = new Set(wit?.together ?? []);

  // --- The grid.
  const labW = narrow ? 30 : 64, countW = narrow ? 34 : 56;
  const cellW = Math.min(52, (W - 2 * pad - labW - countW) / M), cellH = narrow ? 19 : 21;
  const gx = pad + labW, cx = (c: number) => gx + cellW * (c + 0.5);
  let y = 16;
  out.push(text(pad, y + 4, narrow ? "" : L.voter, { "font-size": TYPE.small, fill: C.ink2 }));
  // Each elected candidate's column, its name included, is framed as every chosen outcome is.
  for (let c = 0; c < M; c++) {
    if (f.committee.includes(c)) out.push(decidedFrame(gx + cellW * c + 1.5, y - 11, cellW - 3, 12 + 12 + cellH * N + 2, 5, 1.4));
    out.push(text(cx(c), y + 4, name(c), { "font-size": TYPE.label, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
  }
  out.push(text(gx + cellW * M + countW - 4, y + 4, narrow ? L.countShort : L.count, { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink2 }));
  y += 12;
  const top = y;
  const sel = Math.max(1, Math.min(N, Number(st.p.voter) || 1)), selC = "ABCDEF".indexOf(String(st.p.cand));
  f.e.ballots.forEach((b, i) => {
    const ry = top + cellH * i;
    const isSel = i + 1 === sel;
    out.push(text(pad + labW - 8, ry + cellH / 2 + 4, String(i + 1), { "font-size": TYPE.small, "text-anchor": "end", fill: isSel ? C.ink : C.ink2, class: isSel ? "fig-t-strong" : "" }));
    for (let c = 0; c < M; c++) {
      const on = b.includes(c), won = f.committee.includes(c);
      const x = gx + cellW * c + 4, w = cellW - 8;
      const cell = [
        el("rect", {
          x, y: ry + 2, width: w, height: cellH - 4, rx: 3,
          fill: on ? C.panel : C.paper,
          stroke: isSel && c === selC ? C.ink : C.rule, "stroke-width": isSel && c === selC ? 1.6 : 0.8,
        }),
      ];
      if (on) cell.push(el("circle", { cx: cx(c), cy: ry + cellH / 2, r: 4, fill: won ? C.ink : C.ink2 }));
      out.push(g({ "data-fig-hit": `cell:${i + 1}:${name(c)}`, style: "cursor:pointer" }, ...cell));
    }
    const n = b.filter((c) => f.committee.includes(c)).length;
    out.push(text(gx + cellW * M + countW - 4, ry + cellH / 2 + 4, String(n), { "font-size": TYPE.small, "text-anchor": "end", fill: n ? C.ink : C.ink3, class: "fig-t-num" }));
  });
  // The violating group: a magenta outline around each of its rows, and around the
  // cells of the candidates it approves together.
  if (wit) {
    for (const i of witVoters) {
      out.push(el("rect", { x: pad + 2, y: top + cellH * i + 1, width: labW + cellW * M - 4, height: cellH - 2, rx: 4, fill: "none", stroke: R.mark, "stroke-width": 1.6 }));
    }
    for (const c of witCands) for (const i of witVoters) {
      out.push(el("rect", { x: gx + cellW * c + 2, y: top + cellH * i + 1, width: cellW - 4, height: cellH - 2, rx: 3, fill: "none", stroke: R.mark, "stroke-width": 2.2 }));
    }
  }
  y = top + cellH * N + 16;
  // Approval counts under the columns.
  const counts = new Array(M).fill(0);
  for (const b of f.e.ballots) for (const c of b) counts[c]++;
  out.push(text(pad + labW - 8, y, narrow ? L.approvalsShort : L.approvals, { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink2 }));
  counts.forEach((n, c) => out.push(text(cx(c), y, String(n), { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink2, class: "fig-t-num" })));
  y += 22;

  // --- The rule and its committee.
  // The rule and its committee in ink; each elected name framed in seal red.
  const members = Object.fromEntries(f.committee.map((c, i) => [`m${i}`, { label: name(c), color: C.ink, decided: true }]));
  const head = `${ruleName(st.p.rule, L)}  ·  ${tpl(L.elected, { w: f.committee.map((_, i) => `{m${i}}`).join(L.sep) })}`;
  out.push(tokenLine(pad, y, head, members, TYPE.label).svg);
  y += 17;
  const tieNote = f.tie ? (lang === "zh" ? `（${L.tie}）` : ` (${L.tie})`) : "";
  for (const line of wrapText(f.detail + tieNote, W - 2 * pad, TYPE.small)) {
    out.push(text(pad, y, line, { "font-size": TYPE.small, fill: C.ink2 }));
    y += 15;
  }
  y += 8;

  // --- The two axioms.
  const n = f.e.ballots.length;
  // A JR violation is also an EJR violation (l = 1), so the second row repeats it.
  const rows: Array<{ title: string; w: Witness | null }> = [
    { title: L.jr, w: f.jr },
    { title: L.ejr, w: f.jr ?? f.ejr },
  ];
  const colon = lang === "zh" ? "：" : ": ";
  for (const r of rows) {
    const ok = !r.w;
    const iy = y + 2;
    if (ok) out.push(el("path", { d: `M${pad} ${iy - 4} l4 4 l8 -9`, fill: "none", stroke: C.ink2, "stroke-width": 2 }));
    else out.push(failCross(pad + 5, iy - 4, 5, 2.2));
    out.push(text(pad + 20, y + 2, `${r.title}${colon}${ok ? L.ok : L.bad}`, { "font-size": TYPE.label, fill: C.ink, class: ok ? "" : "fig-t-strong" }));
    y += 17;
    if (r.w) {
      const th = (r.w.ell * n) / f.e.k;
      const s = tpl(L.witness, { vs: voters(r.w, L.sep), g: r.w.voters.length, t: r.w.together.map(name).join(L.sep), l: r.w.ell === 1 ? "" : r.w.ell, few: few(r.w, L), th: Number.isInteger(th) ? th : th.toFixed(1) });
      for (const line of wrapText(s, W - 2 * pad - 20, TYPE.small)) {
        out.push(text(pad + 20, y, line, { "font-size": TYPE.small, fill: C.ink2 }));
        y += 15;
      }
    }
    y += 4;
  }
  return svg(W, y + 4, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "al-committee",
  title: { en: "Three committee rules on approval ballots", zh: "认可选票上的三条委员会规则" },
  labels,
  params,
  render: (st, lang) => render(st as State<CommitteeParams>, lang),
  describe: (st, lang) => describe(st as State<CommitteeParams>, lang),
  actions: [
    {
      label: { en: "Toggle this voter's approval", zh: "改变这位投票者对该候选者的认可" }, primary: true,
      run: (p) => toggle(p as CommitteeParams, Number(p.voter), String(p.cand)),
    },
  ],
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("cell:")) return null;
    const [, i, c] = e.target.split(":");
    return toggle(p as CommitteeParams, Number(i), c);
  },
  snapshots: {
    pav: (p) => ({ ...p, rule: "pav" }),
    phragmen: (p) => ({ ...p, rule: "phragmen" }),
  },
  hint: {
    en: "Click a cell to add or remove an approval, or pick a voter and a candidate and press the button.",
    zh: "点击格子可以加上或去掉一个认可；也可以选一位投票者和一个候选者，再按按钮。",
  },
});
