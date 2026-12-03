// The bridging factorization of Birdwatch / Community Notes on a small rating
// matrix (chapter 28, section sec-md-bridging). Rows are raters, columns are
// notes; a cell is 1 (helpful), 0 (not helpful) or · (not rated). The figure
// fits r̂ = μ + ρ_i + η_j + x_i·y_j by src/sim/bridging.ts and shows each
// rater's intercept and factor, each note's intercept as a bar against the
// paper's thresholds and as a number in the row below, its factor, its raw
// helpful share and its status. A note whose intercept reaches 0.40 is framed
// in seal red, down to its status when wide and down to its bar on a phone,
// where the numbers are wider than a column. Each note's status is its own threshold test, not a choice
// among notes, so there is nothing to tie; an intercept that rounds to a
// threshold it does not reach prints with three decimals. The line under the
// table gives the loss, so a change of basin after an edit can be seen. The two camps are told
// apart by marker shape and ink tone, never by an option colour: they are
// groups of raters, not options. The camps are labels for the reader; the fit
// does not see them.
//
// The reader changes a rating by clicking its cell, or by picking a rater and a
// note and pressing 改变这个评分 (Change this rating); a rating goes
// 1 → 0 → · → 1, which the hint says. The model switch (截距加因子, 只有截距)
// drops the factor term. The selected cell has a bold ink border. The matrix is constructed for the book.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { DOT_DASH, MARK_DASH, decidedFrame, keyRow } from "./lib/marks.ts";
import {
  CAMP_OF, EXAMPLE_ROWS, HELPFUL, NOT_HELPFUL, fitBest, formatMatrix, helpfulShare, parseMatrix, predict, r2, status,
  type Fit, type Matrix, type Rating, type Status,
} from "../sim/bridging.ts";

type Lang = "en" | "zh";
const RATERS = EXAMPLE_ROWS.length, NOTES = EXAMPLE_ROWS[0].length;

const labels = {
  zh: {
    rater: "评分者", note: "附注", noteShort: "",
    rho: "ρ", x: "x", eta: "η 附注截距", etaShort: "η", y: "y 附注因子", yShort: "y",
    share: "说有帮助的", shareShort: "比例", state: "状态", stateShort: "状态",
    helpful: "有帮助", notHelpful: "无帮助", needsMore: "待定",
    helpfulShort: "有", notHelpfulShort: "无", needsMoreShort: "待", loss: "损失",
    th1: "0.40", th2: "−0.08",
    campA: "A 阵营（评分者 1–6）", campB: "B 阵营（评分者 7–9）",
    th1Key: "η ≥ 0.40：有帮助", th2Key: "η ≤ −0.08：无帮助；其间待定",
    // On a phone the status row has the short words, so the key names them too.
    th1KeyShort: "η ≥ 0.40：有帮助（有）", th2KeyShort: "η ≤ −0.08：无帮助（无）；其间待定（待）",
    factor: "截距加因子（论文的模型）", intercept: "只有截距（去掉 x·y）",
    pred: "评分者 {i}（{camp} 阵营）对附注 {j}：预测 {terms} = {p}；{actual}。",
    actual: "实际评分 {r}", unrated: "没有评分",
    termsFactor: "μ + ρ + η + x·y = {mu} + {rho} + {eta} + ({x})×({y})",
    termsIntercept: "μ + ρ + η = {mu} + {rho} + {eta}",
    none: "没有", sep: "、",
    describe: "{model}。μ = {mu}；附注截距 η 依次为 {etas}；达到 0.40 的附注：{pass}。{pred}",
    camps: "阵营只为读者标出，拟合看不到它",
  },
  en: {
    rater: "Rater", note: "Note ", noteShort: "",
    rho: "ρ", x: "x", eta: "η intercept", etaShort: "η", y: "y factor", yShort: "y",
    share: "Helpful share", shareShort: "share", state: "Status", stateShort: "status",
    helpful: "helpful", notHelpful: "not helpful", needsMore: "pending",
    helpfulShort: "yes", notHelpfulShort: "no", needsMoreShort: "open", loss: "loss",
    th1: "0.40", th2: "−0.08",
    campA: "camp A (raters 1–6)", campB: "camp B (raters 7–9)",
    th1Key: "η ≥ 0.40: helpful", th2Key: "η ≤ −0.08: not helpful; between: pending",
    // On a phone the status row has the short words, so the key names them too.
    th1KeyShort: "η ≥ 0.40: helpful (yes)", th2KeyShort: "η ≤ −0.08: not helpful (no); between: pending (open)",
    factor: "Intercepts and factor (the paper's model)", intercept: "Intercepts only (no x·y)",
    pred: "Rater {i} (camp {camp}) on note {j}: predicted {terms} = {p}; {actual}.",
    actual: "rated {r}", unrated: "not rated",
    termsFactor: "μ + ρ + η + x·y = {mu} + {rho} + {eta} + ({x})×({y})",
    termsIntercept: "μ + ρ + η = {mu} + {rho} + {eta}",
    none: "none", sep: ", ",
    describe: "{model}. μ = {mu}; note intercepts η: {etas}; notes at 0.40 or above: {pass}. {pred}",
    camps: "The camps are marked for the reader; the fit does not see them",
  },
};

function checkRatings(v: string): string | undefined {
  const rows = v.trim().split(/\s+/);
  if (rows.length !== RATERS) return `need ${RATERS} rows`;
  if (!rows.every((r) => r.length === NOTES && /^[01.]+$/.test(r))) return `each row needs ${NOTES} of 0, 1, .`;
  return undefined;
}

const params = {
  ratings: { kind: "data", label: { en: "Ratings", zh: "评分" }, default: EXAMPLE_ROWS.join(" "), validate: checkRatings },
  model: {
    kind: "choice", label: { en: "Model", zh: "模型" }, default: "factor", control: "buttons",
    options: [
      { value: "factor", label: { en: "Intercepts and factor", zh: "截距加因子" } },
      { value: "intercept", label: { en: "Intercepts only", zh: "只有截距" } },
    ],
  },
  rater: {
    kind: "choice", label: { en: "Rater", zh: "评分者" }, default: 7, control: "select",
    options: Array.from({ length: RATERS }, (_, i) => ({ value: i + 1, label: { en: `${i + 1} (${CAMP_OF[i]})`, zh: `${i + 1}（${CAMP_OF[i]}）` } })),
  },
  note: {
    kind: "choice", label: { en: "Note", zh: "附注" }, default: 2, control: "buttons",
    options: Array.from({ length: NOTES }, (_, j) => ({ value: j + 1, label: { en: String(j + 1), zh: String(j + 1) } })),
  },
} as const;

export type BridgingParams = { ratings: string; model: string; rater: number; note: number };

export const matrix = (p: BridgingParams): Matrix => parseMatrix(p.ratings.trim().split(/\s+/));

const next = (r: Rating): Rating => (r === 1 ? 0 : r === 0 ? null : 1);

// Change rater i's rating of note j (both 1-based): 1 → 0 → not rated → 1.
export function cycle(p: BridgingParams, i: number, j: number): BridgingParams {
  if (i < 1 || i > RATERS || j < 1 || j > NOTES) return p;
  const m = matrix(p);
  m[i - 1][j - 1] = next(m[i - 1][j - 1]);
  return { ...p, ratings: formatMatrix(m).join(" "), rater: i, note: j };
}

export interface BridgingFacts { m: Matrix; fit: Fit; statuses: Status[]; pass: number[] }

export function facts(p: BridgingParams): BridgingFacts {
  const m = matrix(p);
  const fit = fitBest(m, undefined, { dims: p.model === "intercept" ? 0 : 1 });
  const statuses = fit.eta.map(status);
  return { m, fit, statuses, pass: statuses.flatMap((s, j) => (s === "helpful" ? [j] : [])) };
}

const num = (v: number) => { const t = r2(v); return (t < 0 ? "−" : "") + Math.abs(t).toFixed(2); };
const statusLabel = (s: Status, L: (typeof labels)["zh"], short = false) =>
  s === "helpful" ? (short ? L.helpfulShort : L.helpful) : s === "not-helpful" ? (short ? L.notHelpfulShort : L.notHelpful) : (short ? L.needsMoreShort : L.needsMore);
// A note intercept: two decimals, or three where two would print a threshold
// the intercept does not reach (0.3996 is not 0.40).
export function etaText(v: number): string {
  const t = r2(v);
  const misleads = (t >= HELPFUL && v < HELPFUL) || (t <= NOT_HELPFUL && v > NOT_HELPFUL) || (t > NOT_HELPFUL && v <= NOT_HELPFUL) || (t < HELPFUL && v >= HELPFUL);
  if (!misleads) return num(v);
  const u = Math.round(v * 1000) / 1000;
  return (u < 0 ? "−" : "") + Math.abs(u).toFixed(3);
}

function predLine(p: BridgingParams, f: BridgingFacts, L: (typeof labels)["zh"]): string {
  const i = Math.max(1, Math.min(RATERS, Number(p.rater) || 1)) - 1;
  const j = Math.max(1, Math.min(NOTES, Number(p.note) || 1)) - 1;
  const fit = f.fit, r = f.m[i][j];
  const terms = p.model === "intercept"
    ? tpl(L.termsIntercept, { mu: num(fit.mu), rho: num(fit.rho[i]), eta: num(fit.eta[j]) })
    : tpl(L.termsFactor, { mu: num(fit.mu), rho: num(fit.rho[i]), eta: num(fit.eta[j]), x: num(fit.x[i]), y: num(fit.y[j]) });
  return tpl(L.pred, {
    i: i + 1, j: j + 1, camp: CAMP_OF[i], terms, p: num(predict(fit, i, j)),
    actual: r === null ? L.unrated : tpl(L.actual, { r }),
  });
}

function describe(st: State<BridgingParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  return tpl(L.describe, {
    model: st.p.model === "intercept" ? L.intercept : L.factor,
    mu: num(f.fit.mu),
    etas: f.fit.eta.map(etaText).join(L.sep),
    pass: f.pass.length ? f.pass.map((j) => `${j + 1}`).join(L.sep) : L.none,
    pred: predLine(st.p, f, L),
  });
}

// A rater's camp: camp A a filled circle in ink, camp B a filled square in the
// second ink tone.
function campMark(cx: number, cy: number, camp: "A" | "B", s = 4.2): string {
  return camp === "A"
    ? el("circle", { cx, cy, r: s, fill: C.ink })
    : el("rect", { x: cx - s, y: cy - s, width: 2 * s, height: 2 * s, fill: C.ink2 });
}

function render(st: State<BridgingParams>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const f = facts(st.p);
  const fit = f.fit;
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 10 : 20;
  const out: string[] = [];
  const selI = Math.max(1, Math.min(RATERS, Number(st.p.rater) || 1)) - 1;
  const selJ = Math.max(1, Math.min(NOTES, Number(st.p.note) || 1)) - 1;
  const factor = st.p.model !== "intercept";

  // Columns: the rater label, five notes, ρ, x (with a track when wide).
  const labW = narrow ? 28 : 78;
  const numW = narrow ? 38 : 44;
  const trackW = narrow ? 0 : 96;
  const cellW = Math.min(70, (W - 2 * pad - labW - 2 * numW - trackW) / NOTES);
  const gx = pad + labW, cx = (j: number) => gx + cellW * (j + 0.5);
  const rhoX = gx + cellW * NOTES + numW - (narrow ? 2 : 6), xX = rhoX + numW;
  const trackL = xX + 14, trackR = trackL + trackW - 18;
  const cellH = narrow ? 20 : 21;

  // Frames of the notes that pass run from the header to the status row; they
  // are drawn first, behind everything, so the y extent is computed ahead.
  let y = 18;
  const headY = y;
  const top = headY + 12;
  const gridBottom = top + cellH * RATERS;
  const etaTop = gridBottom + 14, etaH = narrow ? 64 : 72;
  const etaBottom = etaTop + etaH;
  const rowY = (k: number) => etaBottom + 18 + 17 * k;
  const statusY = rowY(3);
  // On a phone's column (about 280 px) a note column is narrower than "−0.06" at
  // 11 px, so there the frame ends below the bars and the numbers sit under it.
  const frameBottom = narrow ? etaBottom + 4 : statusY + 6;
  for (const j of f.pass) out.push(decidedFrame(gx + cellW * j + 1.5, headY - 13, cellW - 3, frameBottom - headY + 13, 5, 1.4));

  // Header.
  out.push(text(pad, headY + 2, narrow ? "" : L.rater, { "font-size": TYPE.small, fill: C.ink2 }));
  for (let j = 0; j < NOTES; j++) out.push(text(cx(j), headY + 2, narrow ? String(j + 1) : `${L.note}${j + 1}`, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
  out.push(text(rhoX, headY + 2, L.rho, { "font-size": TYPE.label, "text-anchor": "end", fill: C.ink2 }));
  if (factor) out.push(text(xX, headY + 2, L.x, { "font-size": TYPE.label, "text-anchor": "end", fill: C.ink2 }));

  // The ratings.
  f.m.forEach((row, i) => {
    const ry = top + cellH * i, mid = ry + cellH / 2;
    const camp = CAMP_OF[i];
    const sel = i === selI;
    out.push(text(pad + labW - (narrow ? 18 : 22), mid + 4, narrow ? String(i + 1) : `${L.rater} ${i + 1}`, { "font-size": TYPE.small, "text-anchor": "end", fill: sel ? C.ink : C.ink2, class: sel ? "fig-t-strong" : undefined }));
    out.push(campMark(pad + labW - (narrow ? 8 : 11), mid, camp));
    row.forEach((r, j) => {
      const on = sel && j === selJ;
      const x = gx + cellW * j + 4, w = cellW - 8;
      out.push(g({ "data-fig-hit": `cell:${i + 1}:${j + 1}`, style: "cursor:pointer" },
        el("rect", { x, y: ry + 2, width: w, height: cellH - 4, rx: 3, fill: r === 1 ? C.panel : C.paper, stroke: on ? C.ink : C.rule, "stroke-width": on ? 1.8 : 0.8 }),
        text(cx(j), mid + 4, r === null ? "·" : String(r), { "font-size": TYPE.body, "text-anchor": "middle", fill: r === null ? C.ink3 : C.ink, class: r === 1 ? "fig-t-strong" : undefined }),
      ));
    });
    out.push(text(rhoX, mid + 4, num(fit.rho[i]), { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink2, class: "fig-t-num" }));
    if (factor) {
      out.push(text(xX, mid + 4, num(fit.x[i]), { "font-size": TYPE.small, "text-anchor": "end", fill: C.ink, class: "fig-t-num" }));
      if (trackW) {
        const tx = (v: number) => trackL + ((Math.max(-1.2, Math.min(1.2, v)) + 1.2) / 2.4) * (trackR - trackL);
        out.push(el("line", { x1: trackL, x2: trackR, y1: mid, y2: mid, stroke: C.rule, "stroke-width": 1 }));
        out.push(el("line", { x1: tx(0), x2: tx(0), y1: mid - 5, y2: mid + 5, stroke: C.ink3, "stroke-width": 1 }));
        out.push(campMark(tx(fit.x[i]), mid, camp, 3.6));
      }
    }
  });

  // η as bars against the two thresholds.
  const lo = Math.min(-0.3, ...fit.eta) - 0.02, hi = Math.max(0.7, ...fit.eta) + 0.02;
  const ey = (v: number) => etaBottom - ((v - lo) / (hi - lo)) * etaH;
  const gridR = gx + cellW * NOTES;
  out.push(text(pad, ey(0) + 4, L.etaShort, { "font-size": TYPE.small, fill: C.ink2 }));
  out.push(el("line", { x1: gx, x2: gridR, y1: ey(0), y2: ey(0), stroke: C.ink3, "stroke-width": 1 }));
  out.push(el("line", { x1: gx, x2: gridR + 4, y1: ey(HELPFUL), y2: ey(HELPFUL), stroke: C.ink2, "stroke-width": 1.2, "stroke-dasharray": MARK_DASH }));
  out.push(el("line", { x1: gx, x2: gridR + 4, y1: ey(NOT_HELPFUL), y2: ey(NOT_HELPFUL), stroke: C.ink2, "stroke-width": 1.2, "stroke-dasharray": DOT_DASH }));
  out.push(text(gridR + 8, ey(HELPFUL) + 4, L.th1, { "font-size": TYPE.small, fill: C.ink2, class: "fig-t-num" }));
  out.push(text(gridR + 8, ey(NOT_HELPFUL) + 8, L.th2, { "font-size": TYPE.small, fill: C.ink2, class: "fig-t-num" }));
  fit.eta.forEach((v, j) => {
    const bw = Math.min(22, cellW * 0.4);
    const y0 = ey(0), y1 = ey(v);
    out.push(el("rect", { x: cx(j) - bw / 2, y: Math.min(y0, y1), width: bw, height: Math.max(0.8, Math.abs(y1 - y0)), fill: C.ink2 }));
  });

  // The intercepts as numbers (the bars carry no labels, so no value sits on a
  // threshold line), then y, the helpful share, the status.
  const rows: Array<[string, (j: number) => string, boolean]> = [
    [narrow ? L.etaShort : L.eta, (j) => etaText(fit.eta[j]), false],
    [narrow ? L.yShort : L.y, (j) => (factor ? num(fit.y[j]) : "–"), false],
    [narrow ? L.shareShort : L.share, (j) => { const s = helpfulShare(f.m, j); return s.rated ? `${s.helpful}/${s.rated}` : "–"; }, false],
    [narrow ? L.stateShort : L.state, (j) => statusLabel(f.statuses[j], L, narrow), true],
  ];
  rows.forEach(([name, val, strong], k) => {
    out.push(text(pad, rowY(k), name, { "font-size": TYPE.small, fill: C.ink2 }));
    for (let j = 0; j < NOTES; j++) out.push(text(cx(j), rowY(k), val(j), { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink, class: strong ? "fig-t-strong" : "fig-t-num" }));
  });
  y = statusY + 24;

  // The model and μ, then the selected cell's prediction.
  for (const line of wrapText(`${factor ? L.factor : L.intercept}  ·  μ = ${num(fit.mu)}  ·  ${L.loss} ${fit.loss.toFixed(2)}`, W - 2 * pad, TYPE.body)) {
    out.push(text(pad, y, line, { "font-size": TYPE.body, fill: C.ink, class: "fig-t-strong" }));
    y += 17;
  }
  for (const line of wrapText(predLine(st.p, f, L), W - 2 * pad, TYPE.small)) {
    out.push(text(pad, y, line, { "font-size": TYPE.small, fill: C.ink2 }));
    y += 15;
  }
  y += 8;

  // Key.
  const key = keyRow(pad, y, W - 2 * pad, [
    { label: L.campA, swatch: (x, yy) => campMark(x + 9, yy - 1, "A") },
    { label: L.campB, swatch: (x, yy) => campMark(x + 9, yy - 1, "B") },
    { label: narrow ? L.th1KeyShort : L.th1Key, dash: MARK_DASH, color: C.ink2, width: 1.2 },
    { label: narrow ? L.th2KeyShort : L.th2Key, dash: DOT_DASH, color: C.ink2, width: 1.2 },
  ]);
  out.push(key.svg);
  y += key.height;
  out.push(text(pad, y, L.camps, { "font-size": TYPE.small, fill: C.ink3 }));
  y += 6;

  return svg(W, y + 4, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "md-bridging",
  title: { en: "The bridging factorization on nine raters and five notes", zh: "九位评分者、五条附注上的桥接分解" },
  labels,
  params,
  render: (st, lang) => render(st as State<BridgingParams>, lang),
  describe: (st, lang) => describe(st as State<BridgingParams>, lang),
  actions: [
    {
      label: { en: "Change this rating", zh: "改变这个评分" }, primary: true,
      run: (p) => cycle(p as BridgingParams, Number(p.rater), Number(p.note)),
    },
  ],
  pointer(p, e) {
    if (e.phase !== "click" || !e.target?.startsWith("cell:")) return null;
    const [, i, j] = e.target.split(":");
    return cycle(p as BridgingParams, Number(i), Number(j));
  },
  snapshots: {
    "intercept-only": (p) => ({ ...p, model: "intercept" }),
    "deleted": (p) => cycle(p as BridgingParams, 7, 2),
  },
  hint: {
    en: "Click a cell to change a rating (1 → 0 → · → 1), or pick a rater and a note and press \"Change this rating\". \"Intercepts only\" drops the factor term.",
    zh: "点击格子可以改变一个评分（1 → 0 → · → 1）；也可以选一位评分者和一条附注，再按“改变这个评分”。“只有截距”去掉因子项。",
  },
});
