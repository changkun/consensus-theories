// Choosing among drafted statements by a welfare function of predicted
// approvals (chapter 28, section sec-md-statements). Rows are four statements a
// model might draft for Moot's release circle, columns its five members; a cell
// is a predicted approval on a 1-7 scale. The figure scores each statement by
// the isoelastic welfare function of Bakker et al. (src/sim/welfare.ts) for the
// chosen θ, frames the statement it picks in seal red, and rings in ink the
// member who is least satisfied with that pick. When two or more statements
// share the highest welfare the rule picks none of them: each tied statement
// gets the tie frame (magenta, no tint) and nothing is seal red, as in Parts
// III and IV (src/figures/lib/marks.ts). A strip below lists the pick for
// every θ the control offers, a tie as "S1/S3". Every number is constructed.
//
// S1-S4 are drawn in ink, not in option colours. They appear in this figure
// only, whereas chapter 27's A-C carry their option colours across two figures
// (ac-fit and ac-hidden); and statements a rule picks among are not the book's
// recurring options. The members and the least-satisfied ring are ink too.
//
// The reader changes an approval by clicking its cell (up by one, 7 wraps to
// 1), or by picking a statement and a member and pressing + 1 or − 1.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { decidedFrame } from "./lib/marks.ts";
import { EXAMPLE, MEMBERS, SCALE, choose, leastSatisfied, whoIsLeast, type Table } from "../sim/welfare.ts";

type Lang = "en" | "zh";
const STATEMENTS = EXAMPLE.length;

const labels = {
  zh: {
    statement: "陈述", member: "成员", score: "福利 Φ",
    s1: "下个大版本删除", s2: "删除，下个版本留兼容开关", s3: "默认关闭，再过一个版本决定", s4: "保留",
    java: "成员 5 维护 Java 客户端", ring: "最不满意的成员",
    picked: "θ = {t}（{name}）：选 {s}。最不满意的是{who}，认可 {u}。",
    tied: "θ = {t}（{name}）：{list} 并列，福利都是 {v}，规则选不出唯一的一份。",
    and: " 与 ", tieKey: "并列：规则选不出唯一的一份",
    strip: "各 θ 的选择：",
    who: "成员 {m}", sep: "、",
    mean: "平均", product: "几何平均", min: "最小值", between: "介于其间",
    scale: "格子里是预测的认可，1 至 7，数值为构造",
    describe: "θ = {t}（{name}）。各陈述的福利依次为 {scores}，选 {s}；最不满意的是{who}，认可 {u}。各 θ 的选择：{strip}。",
    describeTie: "θ = {t}（{name}）。各陈述的福利依次为 {scores}；{list} 并列，规则选不出唯一的一份。各 θ 的选择：{strip}。",
  },
  en: {
    statement: "Statement", member: "Member", score: "Welfare Φ",
    s1: "remove in the next major version", s2: "remove, keep a switch for one version", s3: "off by default, decide a version later", s4: "keep it",
    java: "Member 5 maintains the Java client", ring: "least satisfied member",
    picked: "θ = {t} ({name}): picks {s}. Least satisfied: {who}, approval {u}.",
    tied: "θ = {t} ({name}): {list} tie at {v}; the rule picks no single statement.",
    and: " and ", tieKey: "tied: the rule picks no single statement",
    strip: "Pick for each θ: ",
    who: "member {m}", sep: ", ",
    mean: "mean", product: "geometric mean", min: "minimum", between: "in between",
    scale: "Cells are predicted approvals, 1 to 7; the numbers are constructed.",
    describe: "θ = {t} ({name}). Welfare of the statements: {scores}; picks {s}. Least satisfied: {who}, approval {u}. Pick for each θ: {strip}.",
    describeTie: "θ = {t} ({name}). Welfare of the statements: {scores}; {list} tie, so the rule picks no single statement. Pick for each θ: {strip}.",
  },
};

export const THETA_VALUES = ["0", "0.5", "1", "2", "10", "inf"] as const;
export const thetaOf = (s: string | number) => (String(s) === "inf" ? Infinity : Number(s));
const thetaLabel = (s: string) => (s === "inf" ? "∞" : s);

export const formatTable = (t: Table) => t.map((row) => row.join(",")).join(";");
export const parseTable = (v: string): Table => v.split(";").map((row) => row.split(",").map(Number));

function checkTable(v: string): string | undefined {
  const t = parseTable(v);
  if (t.length !== STATEMENTS || t.some((row) => row.length !== MEMBERS)) return `need ${STATEMENTS} rows of ${MEMBERS}`;
  if (t.some((row) => row.some((u) => !Number.isInteger(u) || u < SCALE.min || u > SCALE.max))) return `approvals are integers ${SCALE.min}-${SCALE.max}`;
  return undefined;
}

const params = {
  table: { kind: "data", label: { en: "Predicted approvals", zh: "预测的认可" }, default: formatTable(EXAMPLE), validate: checkTable },
  theta: {
    kind: "choice", label: { en: "θ", zh: "θ" }, default: "0", control: "buttons",
    options: THETA_VALUES.map((v) => ({
      value: v,
      label: v === "0" ? { en: "0 (mean)", zh: "0（平均）" } : v === "1" ? { en: "1 (geometric mean)", zh: "1（几何平均）" } : v === "inf" ? { en: "∞ (minimum)", zh: "∞（最小值）" } : { en: v, zh: v },
    })),
  },
  stmt: {
    kind: "choice", label: { en: "Statement", zh: "陈述" }, default: 1, control: "select",
    options: Array.from({ length: STATEMENTS }, (_, k) => ({ value: k + 1, label: { en: `S${k + 1}`, zh: `S${k + 1}` } })),
  },
  member: {
    kind: "choice", label: { en: "Member", zh: "成员" }, default: 5, control: "buttons",
    options: Array.from({ length: MEMBERS }, (_, i) => ({ value: i + 1, label: { en: String(i + 1), zh: String(i + 1) } })),
  },
} as const;

export type WelfareParams = { table: string; theta: string; stmt: number; member: number };

// Add d to statement s's approval by member m (both 1-based), within 1-7; wrap
// lets a click go from 7 to 1.
export function bump(p: WelfareParams, s: number, m: number, d: number, wrap = false): WelfareParams {
  if (s < 1 || s > STATEMENTS || m < 1 || m > MEMBERS) return p;
  const t = parseTable(p.table);
  let u = t[s - 1][m - 1] + d;
  if (wrap) u = u > SCALE.max ? SCALE.min : u < SCALE.min ? SCALE.max : u;
  t[s - 1][m - 1] = Math.max(SCALE.min, Math.min(SCALE.max, u));
  return { ...p, table: formatTable(t), stmt: s, member: m };
}

// tied lists every statement with the highest welfare; one entry is a pick.
// strip holds that list for each θ of the control.
export interface WelfareFacts { t: Table; theta: number; winner: number; tied: number[]; scores: number[]; least: number; who: number[]; strip: number[][] }

export function facts(p: WelfareParams): WelfareFacts {
  const t = parseTable(p.table);
  const theta = thetaOf(p.theta);
  const c = choose(t, theta);
  return {
    t, theta, winner: c.winner, tied: c.tied, scores: c.scores,
    least: leastSatisfied(t[c.winner]), who: whoIsLeast(t[c.winner]),
    strip: THETA_VALUES.map((v) => choose(t, thetaOf(v)).tied),
  };
}

const names = (ks: number[]) => ks.map((k) => `S${k + 1}`);
// "S1 与 S3", "S1、S2 与 S3"
function listOf(ks: number[], L: (typeof labels)["zh"]): string {
  const n = names(ks);
  return n.length < 2 ? n.join("") : `${n.slice(0, -1).join(L.sep)}${L.and}${n[n.length - 1]}`;
}
const stripItem = (v: string, ks: number[]) => `${thetaLabel(v)} → ${names(ks).join("/")}`;

const kind = (s: string, L: (typeof labels)["zh"]) => (s === "0" ? L.mean : s === "1" ? L.product : s === "inf" ? L.min : L.between);
const fmt = (v: number) => v.toFixed(2);

function describe(st: State<WelfareParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  return tpl(f.tied.length > 1 ? L.describeTie : L.describe, {
    t: thetaLabel(String(st.p.theta)), name: kind(String(st.p.theta), L),
    scores: f.scores.map(fmt).join(L.sep), s: `S${f.winner + 1}`, list: listOf(f.tied, L),
    who: f.who.map((i) => tpl(L.who, { m: i + 1 })).join(L.sep), u: f.least,
    strip: THETA_VALUES.map((v, k) => stripItem(v, f.strip[k])).join(L.sep),
  });
}

function render(st: State<WelfareParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 10 : 20;
  const out: string[] = [];
  const titles = [L.s1, L.s2, L.s3, L.s4];
  const tie = f.tied.length > 1;
  const selS = Math.max(1, Math.min(STATEMENTS, Number(st.p.stmt) || 1)) - 1;
  const selM = Math.max(1, Math.min(MEMBERS, Number(st.p.member) || 1)) - 1;

  // English header words are wider than Chinese ones: the narrow label column
  // grows to hold "Statement", and in the wide layout "Member" stands once
  // before the column numbers when "Member 1" would not fit a column.
  const charW = lang === "zh" ? TYPE.small : TYPE.small * 0.56;
  const labW = narrow ? Math.max(30, Math.ceil(L.statement.length * charW) + 10) : 214;
  const scoreW = narrow ? 92 : 150;
  const cellW = Math.min(50, (W - 2 * pad - labW - scoreW) / MEMBERS), rowH = 28;
  const gx = pad + labW, cx = (i: number) => gx + cellW * (i + 0.5);
  const sx = gx + cellW * MEMBERS + 14, barMax = scoreW - 50;

  let y = 18;
  out.push(text(pad, y, L.statement, { "font-size": TYPE.small, fill: C.ink2 }));
  const memberFits = !narrow && (L.member.length + 2) * charW <= cellW - 4;
  if (!narrow && !memberFits) out.push(text(gx - 6, y, L.member, { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink2 }));
  for (let i = 0; i < MEMBERS; i++) out.push(text(cx(i), y, memberFits ? `${L.member} ${i + 1}` : String(i + 1), { "font-size": TYPE.small, "text-anchor": "middle", fill: i === MEMBERS - 1 ? C.ink : C.ink2, class: i === MEMBERS - 1 ? "fig-t-strong" : undefined }));
  out.push(text(sx, y, L.score, { "font-size": TYPE.small, fill: C.ink2 }));
  y += 8;
  const top = y;

  f.t.forEach((row, k) => {
    const ry = top + rowH * k, mid = ry + rowH / 2;
    // A unique pick gets the seal-red frame; tied statements each get the tie frame.
    const won = !tie && k === f.winner, tied = tie && f.tied.includes(k), marked = won || tied;
    if (won) out.push(decidedFrame(pad - 4, ry + 1, W - 2 * pad + 8, rowH - 2, 5, 1.4));
    if (tied) out.push(el("rect", { x: pad - 4, y: ry + 1, width: W - 2 * pad + 8, height: rowH - 2, rx: 5, fill: "none", stroke: R.mark, "stroke-width": 1.6, class: "md-tie" }));
    out.push(text(pad, mid + 4, narrow ? `S${k + 1}` : `S${k + 1} ${titles[k]}`, { "font-size": TYPE.small, fill: C.ink, class: marked ? "fig-t-strong" : undefined }));
    row.forEach((u, i) => {
      const on = k === selS && i === selM;
      const x = gx + cellW * i + 5, w = cellW - 10;
      out.push(g({ "data-fig-hit": `cell:${k + 1}:${i + 1}`, style: "cursor:pointer" },
        el("rect", { x, y: ry + 4, width: w, height: rowH - 8, rx: 3, fill: C.paper, stroke: on ? C.ink : C.rule, "stroke-width": on ? 1.8 : 0.8 }),
        text(cx(i), mid + 4, String(u), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-num" }),
      ));
      if (marked && whoIsLeast(row).includes(i)) out.push(el("circle", { cx: cx(i), cy: mid, r: Math.min(12, rowH / 2 - 2), fill: "none", stroke: C.ink, "stroke-width": 1.6 }));
    });
    const s = f.scores[k];
    const bw = Math.max(1, (s / SCALE.max) * barMax);
    out.push(el("rect", { x: sx, y: mid - 5, width: bw, height: 10, fill: marked ? C.ink : C.ink3 }));
    out.push(text(sx + bw + 5, mid + 4, fmt(s), { "font-size": TYPE.small, fill: C.ink, class: "fig-t-num" }));
  });
  y = top + rowH * STATEMENTS + 20;

  // The pick and its least satisfied member.
  const who = f.who.map((i) => tpl(L.who, { m: i + 1 })).join(L.sep);
  const sentence = tpl(tie ? L.tied : L.picked, {
    t: thetaLabel(String(st.p.theta)), name: kind(String(st.p.theta), L), s: `S${f.winner + 1}`, who, u: f.least,
    list: listOf(f.tied, L), v: fmt(f.scores[f.winner]),
  });
  for (const line of wrapText(sentence, W - 2 * pad, TYPE.body)) {
    out.push(text(pad, y, line, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" }));
    y += 17;
  }
  y += 2;

  // The pick for each θ the control offers; the current one in bold.
  let x = pad;
  const stripY = () => y;
  const head = L.strip;
  out.push(text(x, stripY(), head, { "font-size": TYPE.small, fill: C.ink2 }));
  x += narrow ? W : head.length * (lang === "zh" ? 11 : 6) + 4;
  if (narrow) { y += 16; x = pad; }
  THETA_VALUES.forEach((v, k) => {
    const label = stripItem(v, f.strip[k]);
    const w = label.length * 6.4 + 14;
    if (x + w > W - pad) { y += 16; x = pad; }
    const cur = v === String(st.p.theta);
    out.push(text(x, y, label, { "font-size": TYPE.small, fill: cur ? C.ink : C.ink2, class: cur ? "fig-t-strong" : "fig-t-num" }));
    x += w;
  });
  y += 20;

  // In the narrow layout the statements are named below the table.
  if (narrow) {
    titles.forEach((n, k) => {
      for (const [li, line] of wrapText(`S${k + 1} ${n}`, W - 2 * pad, TYPE.small).entries()) {
        out.push(text(pad + (li ? 18 : 0), y, line, { "font-size": TYPE.small, fill: C.ink2 }));
        y += 15;
      }
    });
    y += 2;
  }
  // Key: the ring, the tie frame when there is a tie, then what the rows and cells are.
  out.push(el("circle", { cx: pad + 7, cy: y - 4, r: 6, fill: "none", stroke: C.ink, "stroke-width": 1.6 }));
  out.push(text(pad + 20, y, L.ring, { "font-size": TYPE.small, fill: C.ink2 }));
  y += 16;
  if (tie) {
    out.push(el("rect", { x: pad, y: y - 11, width: 14, height: 10, rx: 2, fill: "none", stroke: R.mark, "stroke-width": 1.6, class: "md-tie-key" }));
    out.push(text(pad + 20, y, L.tieKey, { "font-size": TYPE.small, fill: C.ink2 }));
    y += 16;
  }
  for (const line of wrapText(`${L.java}${lang === "zh" ? "。" : ". "}${L.scale}`, W - 2 * pad, TYPE.small)) {
    out.push(text(pad, y, line, { "font-size": TYPE.small, fill: C.ink3 }));
    y += 15;
  }
  y -= 9;
  return svg(W, y + 4, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "md-welfare",
  title: { en: "Four drafted statements under six welfare functions", zh: "四份草拟的陈述，六个福利函数" },
  labels,
  params,
  render: (st, lang) => render(st as State<WelfareParams>, lang),
  describe: (st, lang) => describe(st as State<WelfareParams>, lang),
  actions: [
    {
      label: { en: "+ 1", zh: "+ 1" }, primary: true,
      run: (p) => bump(p as WelfareParams, Number(p.stmt), Number(p.member), 1),
      enabled: (p) => parseTable(String(p.table))[Number(p.stmt) - 1]?.[Number(p.member) - 1] < SCALE.max,
    },
    {
      label: { en: "− 1", zh: "− 1" },
      run: (p) => bump(p as WelfareParams, Number(p.stmt), Number(p.member), -1),
      enabled: (p) => parseTable(String(p.table))[Number(p.stmt) - 1]?.[Number(p.member) - 1] > SCALE.min,
    },
  ],
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("cell:")) return null;
    const [, s, m] = e.target.split(":");
    return bump(p as WelfareParams, Number(s), Number(m), 1, true);
  },
  snapshots: {
    product: (p) => ({ ...p, theta: "1" }),
    minimum: (p) => ({ ...p, theta: "inf" }),
  },
  hint: {
    en: "Click a cell to raise an approval by one (7 wraps to 1), or pick a statement and a member and press + 1 or − 1.",
    zh: "点击格子可以把一个认可加一（7 之后回到 1）；也可以选一份陈述和一位成员，再按“+ 1”或“− 1”。",
  },
});
