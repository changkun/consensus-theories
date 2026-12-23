// Single-peaked preferences: the options laid out on an axis, each voter's ranking
// drawn as a curve over it (higher is better), the peaks, their median, and the
// Condorcet winner. The reader moves a voter's peak, adds or removes voters, or tries
// another order of the options on the axis; a ranking with a valley on the current
// axis is marked. Computation in src/sim/voting.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, labelWidth, svg, text, wrapText, linePath } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS, R } from "./lib/roles.ts";
import { decidedFrame } from "./lib/marks.ts";
import {
  LETTERS, condorcetWinner, expand, isSinglePeaked, name, options, pairwise, parseProfile, permutations, plurality,
  rankingFromIdeal, valleyOf, type Profile, type Ranking,
} from "../sim/voting.ts";
import { MOOT_LABELS, RELEASE } from "../sim/mj-profiles.ts";

type Lang = "en" | "zh";
const MAX_VOTERS = 9;

const labels = {
  zh: {
    best: "最喜欢", worst: "最不喜欢",
    median: "中位峰值", medians: "两个中位峰值",
    sp: "在这条轴上，每个人的偏好都是单峰的。",
    notSp: "在这条轴上不是单峰的：第 {k} 位投票者把 {x} 排得比左侧某个选项和右侧某个选项都低，这是一个谷。",
    valley: "谷",
    cw: "孔多塞赢家：{x}。", noCw: "没有孔多塞赢家。", tiedMedians: "没有孔多塞赢家：{x} 与 {y} 打平，{a}:{b}。",
    medianIs: "中位峰值：{x}。",
    plurality: "相对多数：{x}。",
    sep: "、", tie: "平局",
    describe: "{n} 位投票者，轴上依次是 {axis}。{sp} {med}{cw}",
  },
  en: {
    best: "best", worst: "worst",
    median: "median peak", medians: "two median peaks",
    sp: "On this axis every voter's preferences are single-peaked.",
    notSp: "Not single-peaked on this axis: voter {k} ranks {x} below an alternative on each side, a valley.",
    valley: "valley",
    cw: "Condorcet winner: {x}.", noCw: "No Condorcet winner.", tiedMedians: "No Condorcet winner: {x} and {y} tie {a}:{b}.",
    medianIs: "Median peak: {x}.",
    plurality: "Plurality: {x}.",
    sep: ", ", tie: "tie",
    describe: "{n} {n:voter/voters}, the axis reads {axis}. {sp} {med}{cw}",
  },
};

// The rankings one voter at a time, without counts ("ABCDE ABCDE CBDAE").
const voterList = (s: string): Ranking[] => expand(parseProfile(s));
const fmtVoters = (rs: Ranking[]) => rs.map((r) => r.map(name).join("")).join(" ");

function checkProfile(v: string): string | undefined {
  try {
    const p = parseProfile(v), m = options(p), n = voterList(v).length;
    if (m < 2 || m > 5) return "need 2 to 5 options";
    if (n < 1 || n > MAX_VOTERS) return `1 to ${MAX_VOTERS} voters`;
    return undefined;
  } catch (e) {
    return (e as Error).message;
  }
}
const axisOf = (s: string) => [...s].map((ch) => LETTERS.indexOf(ch));
function checkAxis(v: string): string | undefined {
  const a = axisOf(v);
  return a.some((o) => o < 0) || new Set(a).size !== a.length || a.some((o) => o >= a.length) ? "an axis lists each option once, like ABCDE" : undefined;
}

const params = {
  profile: { kind: "data", label: { en: "Rankings", zh: "排序" }, default: RELEASE.profile, validate: checkProfile },
  axis: { kind: "data", label: { en: "Order on the axis", zh: "轴上的顺序" }, default: "ABCDE", validate: checkAxis },
  // release: options are Moot's release cadences, spaced by weeks on the natural axis;
  // moot: Moot's three roadmap items; letters: A, B, C, ...
  names: {
    kind: "choice", label: { en: "Names of the alternatives", zh: "选项名称" }, default: "release", control: false,
    options: [
      { value: "release", label: { en: "release cadence", zh: "发布周期" } },
      { value: "moot", label: { en: "roadmap", zh: "路线图" } },
      { value: "letters", label: { en: "letters", zh: "字母" } },
    ],
  },
  voter: { kind: "range", label: { en: "Selected voter", zh: "选中的投票者" }, min: 1, max: MAX_VOTERS, step: 1, default: 3 },
} as const;

export type PeakParams = { profile: string; axis: string; names: string; voter: number };

// ---- State derived from the parameters -------------------------------------------------

interface View {
  voters: Ranking[];
  m: number;
  axis: number[];
  xs: number[]; // the position on the axis of each slot (slot i holds option axis[i])
  natural: boolean;
}

function view(p: PeakParams): View {
  const voters = voterList(p.profile);
  const m = voters[0].length;
  const ax = axisOf(p.axis);
  const axis = ax.length === m && checkAxis(p.axis) === undefined ? ax : [...Array(m).keys()];
  const natural = axis.every((o, i) => o === i);
  const xs = p.names === "release" && natural && m === RELEASE.positions.length ? RELEASE.positions : axis.map((_, i) => i);
  return { voters, m, axis, xs, natural };
}

const optionLabel = (o: number, p: PeakParams, lang: Lang) =>
  p.names === "release" && o < RELEASE.labels[lang].length ? RELEASE.labels[lang][o]
    : p.names === "moot" && o < MOOT_LABELS[lang].length ? MOOT_LABELS[lang][o] : name(o);

const clampVoter = (p: PeakParams): PeakParams => ({ ...p, voter: Math.max(1, Math.min(p.voter, voterList(p.profile).length)) });

// The selected voter's new ranking with the peak at slot `slot`: closer slots rank higher.
function withPeakAt(p: PeakParams, slot: number): PeakParams {
  const q = clampVoter(p), v = view(q);
  const s = Math.max(0, Math.min(v.m - 1, slot));
  const bySlot = rankingFromIdeal(v.xs[s], v.xs); // slots, best first
  const rs = v.voters.slice();
  rs[q.voter - 1] = bySlot.map((i) => v.axis[i]);
  return { ...q, profile: fmtVoters(rs) };
}
const peakSlot = (p: PeakParams) => { const q = clampVoter(p), v = view(q); return v.axis.indexOf(v.voters[q.voter - 1][0]); };
export const peakLeft = (p: PeakParams) => withPeakAt(p, peakSlot(p) - 1);
export const peakRight = (p: PeakParams) => withPeakAt(p, peakSlot(p) + 1);
export function nextAxis(p: PeakParams): PeakParams {
  const m = view(p).m;
  const axes = permutations(m).filter((a) => a[0] < a[m - 1]).map((a) => a.map(name).join(""));
  const i = axes.indexOf(p.axis);
  return { ...p, axis: axes[(i + 1) % axes.length] };
}
export function addVoter(p: PeakParams): PeakParams {
  const q = clampVoter(p), rs = view(q).voters;
  if (rs.length >= MAX_VOTERS) return q;
  rs.splice(q.voter, 0, rs[q.voter - 1].slice());
  return { ...q, profile: fmtVoters(rs), voter: q.voter + 1 };
}
export function removeVoter(p: PeakParams): PeakParams {
  const q = clampVoter(p), rs = view(q).voters;
  if (rs.length <= 1) return q;
  rs.splice(q.voter - 1, 1);
  return clampVoter({ ...q, profile: fmtVoters(rs) });
}

// What the readout says, also used by describe and the tests.
export interface PeakFacts {
  singlePeaked: boolean;
  valley: { voter: number; option: number } | null; // the first voter with a valley, 1-based
  medians: number[]; // one option for an odd number of voters, two (possibly equal) for an even number
  cw: number | null;
  plurality: number[];
}
export function facts(p: PeakParams): PeakFacts {
  const v = view(clampVoter(p));
  const prof: Profile = v.voters.map((ranking) => ({ ranking, count: 1 }));
  let valley: PeakFacts["valley"] = null;
  v.voters.some((r, i) => { const x = valleyOf(r, v.axis); if (x !== null) valley = { voter: i + 1, option: x }; return x !== null; });
  const peaks = v.voters.map((r) => v.axis.indexOf(r[0])).sort((a, b) => a - b);
  const n = peaks.length;
  const medians = n % 2 ? [v.axis[peaks[(n - 1) / 2]]] : [v.axis[peaks[n / 2 - 1]], v.axis[peaks[n / 2]]];
  return { singlePeaked: isSinglePeaked(prof, v.axis), valley, medians, cw: condorcetWinner(prof), plurality: plurality(prof).winners };
}

// ---- Drawing ---------------------------------------------------------------------------------

function readout(p: PeakParams, lang: Lang): string[] {
  const L = labels[lang], f = facts(p);
  const lab = (o: number) => optionLabel(o, p, lang);
  const out = [f.singlePeaked ? L.sp : tpl(L.notSp, { k: f.valley!.voter, x: lab(f.valley!.option) })];
  if (f.singlePeaked && f.medians.length === 1) out.push(tpl(L.medianIs, { x: lab(f.medians[0]) }));
  const v = view(clampVoter(p));
  const pr = pairwise(v.voters.map((ranking) => ({ ranking, count: 1 })));
  const [a, b] = f.medians;
  if (f.cw !== null) out.push(tpl(L.cw, { x: lab(f.cw) }));
  else if (f.singlePeaked && f.medians.length === 2 && a !== b && pr[a][b] === pr[b][a]) out.push(tpl(L.tiedMedians, { x: lab(a), y: lab(b), a: pr[a][b], b: pr[b][a] }));
  else out.push(L.noCw);
  const tie = lang === "zh" ? `（${L.tie}）` : ` (${L.tie})`;
  out.push(tpl(L.plurality, { x: f.plurality.map(lab).join(L.sep) + (f.plurality.length > 1 ? tie : "") }));
  return out.map((s) => tidy(s, lang));
}

// The templates put spaces around a name for letters and numbers ("把 B 排得"); between two
// Chinese characters ("把 事务 排得") the space goes.
const CJK = "\\u3000-\\u303f\\u4e00-\\u9fff\\uff00-\\uffef";
const tidy = (s: string, lang: Lang) => (lang === "zh" ? s.replace(new RegExp(`([${CJK}]) (?=[${CJK}])`, "g"), "$1") : s);

function render(st: State<PeakParams>, lang: Lang): string {
  const p = clampVoter(st.p), L = labels[lang];
  const v = view(p), f = facts(p);
  const W = st.w, narrow = W < 480;
  // The top margin holds two rows: the median label, then the voter numbers above the peaks.
  const left = narrow ? 58 : 72, right = W - (narrow ? 18 : 30), top = 32, plotH = narrow ? 150 : 170;
  const x0 = Math.min(...v.xs), x1 = Math.max(...v.xs);
  const X = (x: number) => left + ((x - x0) / (x1 - x0 || 1)) * (right - left);
  const Y = (level: number) => top + plotH - (level / (v.m - 1)) * plotH;
  const slotX = (slot: number) => X(v.xs[slot]);
  const out: string[] = [];
  // Click targets: one column per slot.
  v.axis.forEach((_, s) => {
    const xa = s ? (slotX(s - 1) + slotX(s)) / 2 : left - 20, xb = s < v.m - 1 ? (slotX(s) + slotX(s + 1)) / 2 : right + 14;
    out.push(el("rect", { x: xa, y: top - 10, width: xb - xa, height: plotH + 20, fill: "transparent", "data-fig-hit": `slot:${s}` }));
  });
  // Grid: a faint line for each level and each slot.
  for (let lv = 0; lv < v.m; lv++) out.push(el("line", { x1: left, x2: right, y1: Y(lv), y2: Y(lv), stroke: C.grid, "stroke-width": 1 }));
  v.axis.forEach((_, s) => out.push(el("line", { x1: slotX(s), x2: slotX(s), y1: top, y2: top + plotH, stroke: C.grid, "stroke-width": 1 })));
  out.push(text(left - 10, Y(v.m - 1) + 4, L.best, { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
  out.push(text(left - 10, Y(0) + 4, L.worst, { "font-size": TYPE.small, "text-anchor": "end", class: "fig-t-muted" }));
  // Median peak(s), when the profile is single-peaked on this axis.
  if (f.singlePeaked) {
    const ms = [...new Set(f.medians)];
    ms.forEach((o, i) => {
      const x = slotX(v.axis.indexOf(o));
      // Neutral ink for the median; magenta is kept for valleys.
      out.push(el("line", { x1: x, x2: x, y1: top - 4, y2: top + plotH, stroke: C.ink2, "stroke-width": 1.6, "stroke-dasharray": "5 3" }));
      if (i === 0) out.push(text(ms.length > 1 ? (slotX(v.axis.indexOf(ms[0])) + slotX(v.axis.indexOf(ms[1]))) / 2 : x, top - 22, ms.length > 1 ? L.medians : L.median, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink2, class: "fig-t-halo" }));
    });
  }
  // One curve per distinct ranking; the selected voter's is drawn last and dark.
  const groups = new Map<string, number[]>();
  v.voters.forEach((r, i) => { const k = r.join(""); groups.set(k, [...(groups.get(k) ?? []), i + 1]); });
  const selKey = v.voters[p.voter - 1].join("");
  const curves = [...groups.entries()].sort(([a], [b]) => (a === selKey ? 1 : b === selKey ? -1 : 0));
  for (const [key, who] of curves) {
    const r = v.voters[who[0] - 1];
    const sel = key === selKey;
    const pts: Array<[number, number]> = v.axis.map((o, s) => [slotX(s), Y(v.m - 1 - r.indexOf(o))]);
    out.push(el("path", { d: linePath(pts), fill: "none", stroke: sel ? C.ink : C.ink3, "stroke-width": sel ? 2.6 : 1.5, "stroke-linejoin": "round" }));
    const ps = v.axis.indexOf(r[0]);
    out.push(el("circle", { cx: slotX(ps), cy: Y(v.m - 1), r: sel ? 5 : 4, fill: sel ? C.ink : C.ink3, stroke: C.paper, "stroke-width": 1.5, "data-fig-hit": `voter:${who[0]}` }));
    const valley = valleyOf(r, v.axis);
    if (valley !== null) {
      const vs = v.axis.indexOf(valley);
      out.push(el("circle", { cx: slotX(vs), cy: Y(v.m - 1 - r.indexOf(valley)), r: 7, fill: "none", stroke: R.mark, "stroke-width": 2 }));
      out.push(text(slotX(vs) + 11, Y(v.m - 1 - r.indexOf(valley)) + 4, L.valley, { "font-size": TYPE.small, "text-anchor": "start", fill: R.mark, class: "fig-t-strong fig-t-halo" }));
    }
  }
  // Who sits on each peak: voter numbers above the top line.
  const atPeak = new Map<number, number[]>();
  v.voters.forEach((r, i) => { const s = v.axis.indexOf(r[0]); atPeak.set(s, [...(atPeak.get(s) ?? []), i + 1]); });
  for (const [s, who] of atPeak) {
    const lbl = who.map((k) => (k === p.voter ? `[${k}]` : String(k))).join(" ");
    out.push(text(slotX(s), Y(v.m - 1) - 9, lbl, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink2, class: "fig-t-num fig-t-halo" }));
  }
  // The axis: option chips with their names; the Condorcet winner framed in seal red.
  const yChip = top + plotH + 22;
  v.axis.forEach((o, s) => {
    const cx = slotX(s);
    if (o === f.cw) out.push(decidedFrame(cx - 15, yChip - 13, 30, 26, 6));
    out.push(el("rect", { x: cx - 12, y: yChip - 10, width: 24, height: 20, rx: 4, fill: OPTIONS[o], "fill-opacity": 0.16, stroke: OPTIONS[o], "stroke-width": 1.5 }));
    out.push(text(cx, yChip + 4, name(o), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
    if (p.names !== "letters") {
      const lines = wrapText(optionLabel(o, p, lang), Math.max(48, (right - left) / v.m - 6), TYPE.small);
      // Keep a name at either end of the axis inside the figure.
      lines.forEach((ln, i) => {
        const half = labelWidth(ln, 6.3 * TYPE.small / 12, TYPE.small) / 2;
        out.push(text(Math.min(W - half - 2, Math.max(half + 2, cx)), yChip + 26 + i * 13, ln, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
      });
    }
  });
  const yText = yChip + (p.names === "letters" ? 34 : p.names === "moot" && narrow ? 60 : 50);
  const lines = readout(p, lang).flatMap((s) => wrapText(s, W - 24, 12));
  lines.forEach((ln, i) => out.push(text(12, yText + i * 17, ln, { "font-size": 12, fill: C.ink })));
  return svg(W, yText + lines.length * 17, describe(st, lang), g({}, ...out));
}

function describe(st: State<PeakParams>, lang: Lang): string {
  const p = clampVoter(st.p), L = labels[lang], v = view(p), f = facts(p);
  const lab = (o: number) => optionLabel(o, p, lang);
  const [sp, med, ...rest] = readout(p, lang);
  void rest;
  return tidy(tpl(L.describe, {
    n: v.voters.length,
    axis: v.axis.map(lab).join(L.sep),
    sp,
    med: f.singlePeaked && f.medians.length === 1 ? `${med} ` : "",
    cw: f.cw !== null ? tpl(L.cw, { x: lab(f.cw) }) : L.noCw,
  }), lang);
}

export default defineFigure({
  name: "mj-peaks",
  title: { en: "Single-peaked preferences and the median peak", zh: "单峰偏好与中位峰值" },
  labels,
  params,
  update: (p) => clampVoter(p as PeakParams),
  render: (st, lang) => render(st as State<PeakParams>, lang),
  describe: (st, lang) => describe(st as State<PeakParams>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target) return null;
    const q = p as PeakParams;
    const [kind, k] = e.target.split(":");
    if (kind === "voter") return clampVoter({ ...q, voter: Number(k) });
    if (kind === "slot") return withPeakAt(q, Number(k));
    return null;
  },
  actions: [
    { label: { en: "Peak left", zh: "峰值左移" }, run: (p) => peakLeft(p as PeakParams), enabled: (p) => peakSlot(p as PeakParams) > 0 },
    { label: { en: "Peak right", zh: "峰值右移" }, run: (p) => peakRight(p as PeakParams), enabled: (p) => peakSlot(p as PeakParams) < view(p as PeakParams).m - 1 },
    { label: { en: "Add a voter like this one", zh: "加一位同样的投票者" }, run: (p) => addVoter(p as PeakParams), enabled: (p) => view(p as PeakParams).voters.length < MAX_VOTERS },
    { label: { en: "Remove this voter", zh: "去掉这位投票者" }, run: (p) => removeVoter(p as PeakParams), enabled: (p) => view(p as PeakParams).voters.length > 1 },
    { label: { en: "Another axis", zh: "换一种轴上的顺序" }, run: (p) => nextAxis(p as PeakParams) },
  ],
  // The chapter's edits: voter 5's peak three places left (8 to 3 weeks), and another axis.
  snapshots: {
    "voter-5-left": (p) => peakLeft(peakLeft(peakLeft(clampVoter({ ...(p as PeakParams), voter: 5 })))),
    "another-axis": (p) => nextAxis(p as PeakParams),
  },
  hint: {
    en: "Click a column to move the selected voter's peak there; click a peak to select its voter. The buttons do the same from the keyboard.",
    zh: "点击一列，选中的投票者的峰值移到那里；点击一个峰值，选中它的投票者。按钮可以做同样的操作。",
  },
});
