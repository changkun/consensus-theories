// What Arrow's proof used, one premise at a time: seven rules on three voters, each
// checked against the theorem's premises over its whole domain, each giving up exactly
// one of them. A row's cells are a tick where the premise holds and a cross where it
// fails; the selected row shows the witness the check found (two profiles for
// independence, one for the others). Every verdict and witness comes from auditEscape()
// in src/sim/arrow.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS } from "./lib/roles.ts";
import { cycleMarker, cycleTriangle, failCross } from "./lib/marks.ts";
import {
  ESCAPES, auditEscape, groupsOf, isUniversal, optionsOf, relToWeak, singlePeakedOrders, strictly, type Audit, type EscapeId, type Rel, type WProfile,
} from "../sim/arrow.ts";
import { name } from "../sim/voting.ts";

type Lang = "en" | "zh";

const PREMISES = ["three", "universal", "ordering", "pareto", "iia", "nondictator"] as const;
type Premise = (typeof PREMISES)[number];

const labels = {
  zh: {
    three: "至少三个选项", universal: "全域", ordering: "社会排序", pareto: "帕累托原则", iia: "无关选项独立", nondictator: "非独裁",
    rule: "规则", legendNum: "{i} {p}",
    dictator: "投票者 2 独裁", borda: "博尔达计数", majority: "两两多数", imposed: "强加的排序 C、B、A", inverse: "投票者 2 的反向独裁",
    peaked: "单峰偏好上的两两多数", two: "两个选项时的多数规则",
    wDictator: "投票者 2 是独裁者：在全部 2,197 个组合上，他严格偏好的，社会都严格偏好。其余五条都成立。",
    wBorda: "两组选票上，每个人对 A 与 B 的排序都相同（前两人 A 在前，第三人 B 在前），只有 C 的位置变了；博尔达计数对 A 与 B 的社会排序却变了。",
    wMajority: "这三张选票上，两两多数首尾相接：A 胜 B，B 胜 C，C 又胜 A。得不到一个社会排序。",
    wImposed: "人人把 A 排在 B 前面，社会排序却总是 C、B、A。",
    wInverse: "人人把 A 排在 B 前面，社会排序是投票者 2 的排序倒过来。",
    wPeaked: "只接受在 A、B、C 这条轴上单峰的排序，共 4 种，3 个投票者有 64 个组合；在其中每一个上，两两多数都给出社会排序。C、A、B 这样把中间的 B 排在最后的选票不在定义域内。",
    wTwo: "只有两个选项时，无关选项独立没有可约束的第三个选项，两两多数满足其余每一条要求，这正是 May 定理的情形。",
    domain: "定义域中的 4 种排序", society: "社会", gives: "放弃：{p}",
    describe: "{rule}：{held}成立，{failed}不成立。{witness}",
    sep: "、",
  },
  en: {
    three: "at least three alternatives", universal: "universal domain", ordering: "social ordering", pareto: "Pareto principle", iia: "independence of irrelevant alternatives", nondictator: "non-dictatorship",
    rule: "Rule", legendNum: "{i} {p}",
    dictator: "Voter 2 dictates", borda: "Borda count", majority: "Pairwise majority", imposed: "Imposed C, B, A", inverse: "Inverse dictatorship",
    peaked: "Majority, single-peaked", two: "Majority, two alternatives",
    wDictator: "Voter 2 is a dictator: on all 2,197 profiles, whatever voter 2 strictly prefers, society strictly prefers. The other five premises hold.",
    wBorda: "In both profiles every voter orders A and B the same way (the first two put A first, the third B), and only C has moved; the Borda count's social ordering of A and B changes.",
    wMajority: "On these three ballots the pairwise majorities go round: A beats B, B beats C, and C beats A. There is no social ordering.",
    wImposed: "Everyone puts A above B, and the social ordering is always C, B, A.",
    wInverse: "Everyone puts A above B, and the social ordering is voter 2's ranking turned upside down.",
    wPeaked: "Only rankings single-peaked on the axis A, B, C are accepted: 4 of them, 64 profiles of three voters, and on each of them pairwise majority gives a social ordering. A ballot such as C, A, B, with the middle alternative B last, is outside the domain.",
    wTwo: "With two alternatives, independence of irrelevant alternatives has no third alternative to constrain, and pairwise majority meets every other premise: the case of May's theorem.",
    domain: "The 4 rankings of the domain", society: "Society", gives: "Gives up: {p}",
    describe: "{rule}: {held} hold; {failed} fails. {witness}",
    sep: ", ",
  },
};

const ROWS: EscapeId[] = ESCAPES.map((e) => e.id);

// Column headings set by hand where the wrap cannot do it: a heading's lines break only at
// spaces, so "non-dictatorship" would run into its neighbor. A premise not listed here is
// wrapped to its column.
const HEADS: Record<Lang, Partial<Record<Premise, string[]>>> = {
  zh: {},
  en: { iia: ["independence", "of irrelevant", "alternatives"], nondictator: ["non-", "dictatorship"] },
};

const params = {
  row: {
    kind: "choice", label: { en: "Rule", zh: "规则" }, default: "borda", control: "select",
    options: ROWS.map((v) => ({ value: v, label: { en: labels.en[v], zh: labels.zh[v] } })),
  },
} as const;

type P = { row: string };

const rowOf = (p: P): EscapeId => ((ROWS as string[]).includes(p.row) ? p.row : "borda") as EscapeId;

const audits = new Map<EscapeId, Audit>();
function auditOf(id: EscapeId): Audit {
  let a = audits.get(id);
  if (!a) { a = auditEscape(ESCAPES.find((e) => e.id === id)!); audits.set(id, a); }
  return a;
}
// Every cell is computed from the rule's domain: the number of options its profiles rank,
// whether it holds every profile, and the four checks of auditEscape().
const domainFacts = new Map<EscapeId, { m: number; universal: boolean }>();
function factsOf(id: EscapeId): { m: number; universal: boolean } {
  let f = domainFacts.get(id);
  if (!f) {
    const dom = ESCAPES.find((x) => x.id === id)!.domain();
    f = { m: optionsOf(dom), universal: isUniversal(dom) };
    domainFacts.set(id, f);
  }
  return f;
}
export function verdicts(id: EscapeId): Record<Premise, boolean> {
  const a = auditOf(id), f = factsOf(id);
  return { three: f.m >= 3, universal: f.universal, ordering: !a.ordering, pareto: !a.pareto, iia: !a.iia, nondictator: !a.dictators.length };
}

// The profiles a row's witness shows, each with the social relation the rule gives.
function witness(id: EscapeId): Array<{ profile: WProfile; social: Rel | null }> {
  const e = ESCAPES.find((x) => x.id === id)!, a = auditOf(id);
  const show = (p: WProfile) => ({ profile: p, social: e.rule(p) });
  switch (id) {
    case "borda": return [show(a.iia!.p), show(a.iia!.q)];
    case "majority": return [show(a.ordering!)];
    case "imposed": case "inverse": return [show(a.pareto!.profile)];
    case "peaked": return [{ profile: singlePeakedOrders([0, 1, 2]), social: null }];
    default: return [];
  }
}
const WITNESS_TEXT: Record<EscapeId, "wDictator" | "wBorda" | "wMajority" | "wImposed" | "wInverse" | "wPeaked" | "wTwo"> = {
  dictator: "wDictator", borda: "wBorda", majority: "wMajority", imposed: "wImposed", inverse: "wInverse", peaked: "wPeaked", two: "wTwo",
};

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang];
  const id = rowOf(st.p), v = verdicts(id);
  const held = PREMISES.filter((q) => v[q]).map((q) => L[q]).join(L.sep);
  const failed = PREMISES.filter((q) => !v[q]).map((q) => L[q]).join(L.sep);
  return tpl(L.describe, { rule: L[id], held, failed, witness: L[WITNESS_TEXT[id]] });
}

const chip = (cx: number, cy: number, o: number, w: number, h: number) =>
  g({},
    el("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 3, fill: OPTIONS[o], "fill-opacity": 0.16, stroke: OPTIONS[o], "stroke-width": 1.3 }),
    text(cx, cy + 4, name(o), { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
const tick = (cx: number, cy: number) =>
  el("path", { d: `M ${cx - 5} ${cy} L ${cx - 1.5} ${cy + 4} L ${cx + 5} ${cy - 4}`, fill: "none", stroke: C.ink2, "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" });
// A check that fails is a magenta cross, as in every figure of Part II.
const cross = (cx: number, cy: number) => failCross(cx, cy, 5, 2.2);

// One profile drawn small: a column of chips per voter, then society's ranking (or,
// when society's preference goes round, the three options on a cycle of magenta arrows).
function miniProfile(x: number, y: number, p: WProfile, social: Rel | null, lang: Lang, colW: number, markerId = ""): { svg: string; w: number; h: number } {
  const cw = 18, ch = 18, rowH = 22, out: string[] = [];
  const cols = p.length;
  p.forEach((w, i) => {
    const cx = x + colW * (i + 0.5);
    groupsOf(w).forEach((gr, r) => gr.forEach((o, j) => out.push(chip(cx + (j - (gr.length - 1) / 2) * (cw + 3), y + r * rowH + rowH / 2, o, cw, ch))));
  });
  let w = cols * colW;
  if (social) {
    const sx = x + w + 10, sw = 3 * cw + 2 * 3 + 12, scx = sx + sw / 2;
    out.push(el("rect", { x: sx, y: y - 18, width: sw, height: 3 * rowH + 22, rx: 5, fill: C.panel, stroke: C.rule }));
    out.push(text(scx, y - 5, labels[lang].society, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink2 }));
    const sw_ = relToWeak(social);
    if (sw_) groupsOf(sw_).forEach((gr, r) => gr.forEach((o, j) => out.push(chip(scx + (j - (gr.length - 1) / 2) * (cw + 3), y + r * rowH + rowH / 2, o, cw, ch))));
    else {
      const rels: Array<[number, number]> = [];
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (strictly(social, a, b)) rels.push([a, b]);
      out.push(cycleTriangle(scx, y + 1.5 * rowH, 20, 21, rels.slice(0, 3), (cx, cy, o) => chip(cx, cy, o, 16, 16), markerId, 12, 1.8));
    }
    w += 10 + sw;
  }
  return { svg: g({}, ...out), w, h: 3 * rowH };
}

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang];
  const sel = rowOf(st.p);
  const W = st.w, narrow = W < 480, pad = narrow ? 12 : 20;
  const markerId = `${st.uid}-ar-cycle`;
  const out: string[] = [el("defs", {}, cycleMarker(markerId, 5))];
  const labelW = Math.min(narrow ? 146 : 190, Math.max(...ROWS.map((r) => labelWidth(L[r], 6.3, narrow ? TYPE.small : TYPE.body))) + 10);
  const cellW = (W - 2 * pad - labelW) / PREMISES.length;
  const rowH = 28;
  let y = 4;

  // --- Header: the premises, numbered on a phone with a legend below the table.
  const headLines = PREMISES.map((q, i) => (narrow ? [String(i + 1)] : HEADS[lang][q] ?? wrapText(L[q], cellW - 6, TYPE.small)));
  const headH = Math.max(...headLines.map((ls) => ls.length)) * 13 + 8;
  PREMISES.forEach((_, i) => {
    const cx = pad + labelW + cellW * (i + 0.5);
    headLines[i].forEach((ln, j) => out.push(text(cx, y + 12 + j * 13 + (headH - 8 - headLines[i].length * 13), ln, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink2, class: narrow ? "fig-t-strong fig-t-num" : "" })));
  });
  out.push(text(pad, y + headH - 6, L.rule, { "font-size": TYPE.small, fill: C.ink2 }));
  y += headH;
  out.push(el("line", { x1: pad, y1: y, x2: W - pad, y2: y, stroke: C.rule }));

  // --- One row per rule.
  ROWS.forEach((id, r) => {
    const ry = y + r * rowH, v = verdicts(id), isSel = id === sel;
    const parts: string[] = [el("rect", { x: pad, y: ry + 1, width: W - 2 * pad, height: rowH - 2, rx: 4, fill: isSel ? C.panel : "transparent", stroke: isSel ? C.ink2 : "none", "stroke-width": 1.2 })];
    parts.push(text(pad + 6, ry + rowH / 2 + 4, L[id], { "font-size": narrow ? TYPE.small : TYPE.body, fill: C.ink, class: isSel ? "fig-t-strong" : "" }));
    PREMISES.forEach((q, i) => {
      const cx = pad + labelW + cellW * (i + 0.5), cy = ry + rowH / 2;
      parts.push(v[q] ? tick(cx, cy) : cross(cx, cy));
    });
    out.push(g({ "data-fig-hit": `row:${id}` }, ...parts));
  });
  y += ROWS.length * rowH + 6;

  if (narrow) {
    // Two premises to a line; a pair with a name too long for half the width takes a line each.
    const half = (W - 2 * pad) / 2;
    for (let i = 0; i < PREMISES.length; i += 2) {
      const pair = PREMISES.slice(i, i + 2).map((q, j) => tpl(L.legendNum, { i: i + j + 1, p: L[q] }));
      if (pair.every((s) => labelWidth(s, 5, TYPE.small) <= half - 4)) {
        pair.forEach((s, j) => out.push(text(pad + j * half, y + 12, s, { "font-size": TYPE.small, fill: C.ink2 })));
        y += 15;
      } else for (const s of pair) {
        out.push(text(pad, y + 12, s, { "font-size": TYPE.small, fill: C.ink2 }));
        y += 15;
      }
    }
    y += 4;
  }

  // --- The selected row: what it gives up and the witness.
  y += 10;
  const v = verdicts(sel);
  const gives = wrapText(`${L[sel]} · ${tpl(L.gives, { p: PREMISES.filter((q) => !v[q]).map((q) => L[q]).join(L.sep) })}`, W - 2 * pad, TYPE.label);
  gives.forEach((ln, j) => out.push(text(pad, y + 4 + j * 17, ln, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" })));
  y += 22 + (gives.length - 1) * 17;
  for (const line of wrapText(L[WITNESS_TEXT[sel]], W - 2 * pad, TYPE.body)) {
    out.push(text(pad, y, line, { "font-size": TYPE.body, fill: C.ink2 }));
    y += 17;
  }
  const ws = witness(sel);
  if (ws.length) {
    y += 22;
    if (sel === "peaked") {
      out.push(text(pad, y - 8, L.domain, { "font-size": TYPE.small, fill: C.ink2 }));
      y += 6;
      const m = miniProfile(pad, y, ws[0].profile, null, lang, 30);
      out.push(m.svg);
      y += m.h + 8;
    } else {
      const colW = narrow ? 26 : 30;
      const blockW = 3 * colW + 10 + 3 * 18 + 6 + 12;
      const perRow = Math.max(1, Math.floor((W - 2 * pad + 24) / (blockW + 24)));
      ws.forEach((wi, i) => {
        const bx = pad + (i % perRow) * (blockW + 24), by = y + Math.floor(i / perRow) * (3 * 22 + 34);
        out.push(miniProfile(bx, by, wi.profile, wi.social, lang, colW, markerId).svg);
      });
      y += Math.ceil(ws.length / perRow) * (3 * 22 + 34) - 12;
    }
  }
  return svg(W, y + 4, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "ar-escape",
  title: { en: "Seven rules, each giving up one premise of Arrow's theorem", zh: "七条规则，各放弃阿罗定理的一条前提" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("row:")) return null;
    const id = e.target.slice(4);
    return (ROWS as string[]).includes(id) ? { ...(p as P), row: id } : null;
  },
  snapshots: {
    majority: (p) => ({ ...p, row: "majority" }),
    peaked: (p) => ({ ...p, row: "peaked" }),
    imposed: (p) => ({ ...p, row: "imposed" }),
  },
  hint: {
    en: "Click a row, or choose a rule, to see the profiles its check found.",
    zh: "点击一行或从菜单中选一条规则，查看检查找到的选票。",
  },
});
