// Feddersen and Pesendorfer's jury: the two error probabilities in the
// symmetric equilibrium for every number of votes needed to convict, as in
// Fig. 1 of their 1999 paper, beside what they would be if every juror voted
// her own signal. The reader moves the jury size, the threshold of reasonable
// doubt and the rule, and switches between strategic and sincere jurors.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { frame, frameAxes } from "bookkit/figures/lib/plot.ts";
import { fixed, sig, tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { juryEquilibrium, naiveErrors, type JuryEquilibrium } from "../sim/jury-strategic.ts";

const labels = {
  zh: {
    k: "定罪所需票数 k", guilty: "有罪者被放走", innocent: "无辜者被定罪",
    head: "{n} 名陪审员，合理怀疑的门槛 {z}，k = {k}{rule}。",
    unan: "（一致同意）", maj: "（简单多数）",
    informative: "均衡中每人按自己的信号投票。",
    "g-mixes": "均衡中收到 i 信号的人投无罪，收到 g 信号的人以 {s} 的概率投有罪。",
    "i-mixes": "均衡中收到 g 信号的人投有罪，收到 i 信号的人以 {s} 的概率投有罪。",
    "nobody-convicts": "均衡中没有人投有罪。",
    naive: "每人按自己的信号投票（信息性投票），不论这是不是均衡。",
    errs: "无辜者被定罪 {ci}，有罪者被放走 {ag}。",
    describe: "{head}{mode}{errs}",
  },
  en: {
    k: "votes needed to convict, k", guilty: "guilty acquitted", innocent: "innocent convicted",
    head: "{n} jurors, threshold of reasonable doubt {z}, k = {k}{rule}. ",
    unan: " (unanimity)", maj: " (simple majority)",
    informative: "In equilibrium every juror votes her signal. ",
    "g-mixes": "In equilibrium a juror with signal i acquits; one with signal g convicts with probability {s}. ",
    "i-mixes": "In equilibrium a juror with signal g convicts; one with signal i convicts with probability {s}. ",
    "nobody-convicts": "In equilibrium nobody votes to convict. ",
    naive: "Every juror votes her own signal (informative voting), whether or not that is an equilibrium. ",
    errs: "Innocent convicted {ci}; guilty acquitted {ag}.",
    describe: "{head}{mode}{errs}",
  },
};

const params = {
  n: { kind: "range", label: { en: "Jurors n", zh: "陪审员人数 n" }, min: 3, max: 24, default: 12, step: 1 },
  k: { kind: "range", label: { en: "Votes to convict k", zh: "定罪所需票数 k" }, min: 1, max: 24, default: 12, step: 1 },
  z: { kind: "range", label: { en: "Reasonable doubt z", zh: "合理怀疑门槛 z" }, min: 0.55, max: 0.95, default: 0.9, step: 0.01 },
  voting: {
    kind: "choice", label: { en: "Jurors", zh: "陪审员" }, default: "strategic", control: "buttons",
    options: [
      { value: "strategic", label: { en: "strategic (equilibrium)", zh: "策略性（均衡）" } },
      { value: "naive", label: { en: "vote their signal", zh: "按信号投票" } },
    ],
  },
  accuracy: { kind: "range", label: { en: "Signal accuracy", zh: "信号准确率" }, min: 0.6, max: 0.95, default: 0.8, step: 0.01, control: false },
} as const;

type P = { n: number; k: number; z: number; voting: string; accuracy: number };
type L = typeof labels.zh;
const lab = (lang: "en" | "zh"): L => labels[lang] ?? labels.en;

const clampP = (p: P): P => ({ ...p, k: Math.max(1, Math.min(p.k, p.n)) });

function errorsAt(p: P, k: number): { ci: number; ag: number; eq?: JuryEquilibrium } {
  const j = { n: p.n, k, z: p.z, accuracy: p.accuracy };
  if (p.voting === "naive") { const e = naiveErrors(j); return { ci: e.convictInnocent, ag: e.acquitGuilty }; }
  const eq = juryEquilibrium(j);
  return { ci: eq.convictInnocent, ag: eq.acquitGuilty, eq };
}

// Small probabilities in scientific notation, with the exponent as superscript digits.
const SUP: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const supExp = (s: string) => s.replace(/\^(-?\d+)/, (_, e: string) => [...e].map((c) => SUP[c]).join(""));
const fmt = (v: number) => (v === 0 ? "0" : v < 1e-3 ? supExp(sig(v, 2)) : v < 0.01 ? fixed(v, 4) : fixed(v, 3));

function texts(p: P, lang: "en" | "zh") {
  const L = lab(lang), e = errorsAt(p, p.k);
  const rule = p.k === p.n ? L.unan : p.k === Math.floor(p.n / 2) + 1 ? L.maj : "";
  const head = tpl(L.head, { n: p.n, z: fixed(p.z, 2), k: p.k, rule });
  let mode = L.naive;
  if (e.eq) {
    const s = e.eq.kind === "g-mixes" ? e.eq.strategy.g : e.eq.strategy.i;
    mode = tpl(L[e.eq.kind], { s: fixed(s, 3) });
  }
  return { head, mode, errs: tpl(L.errs, { ci: fmt(e.ci), ag: fmt(e.ag) }) };
}

function describe(st: State<P>, lang: "en" | "zh"): string {
  const t = texts(clampP(st.p), lang);
  return tpl(lab(lang).describe, t);
}

function render(st: State<P>, lang: "en" | "zh"): string {
  const p = clampP(st.p), L = lab(lang), W = st.w, narrow = W < 480;
  const out: string[] = [];
  const t = texts(p, lang);
  let y = 18;
  for (const [s, strong] of [[t.head + t.mode, false], [t.errs, true]] as const) {
    for (const ln of wrapText(s, W - 24, TYPE.body)) {
      out.push(text(12, y, ln, { "font-size": TYPE.body, fill: C.ink, class: strong ? "fig-t-strong" : "" }));
      y += 17;
    }
  }
  const all = Array.from({ length: p.n }, (_, i) => errorsAt(p, i + 1));
  const panel = (top: number, title: string, vals: number[]) => {
    const hi = Math.max(...vals);
    const yMax = hi <= 0 ? 0.01 : hi > 0.2 ? 1 : Math.ceil(hi * 1.15 / 10 ** Math.floor(Math.log10(hi * 1.15))) * 10 ** Math.floor(Math.log10(hi * 1.15));
    const f = frame({ w: W, top, height: narrow ? 92 : 104, xDomain: [0.4, p.n + 0.6], yDomain: [0, yMax], yTitle: title, yCount: 3, yFormat: (v) => (v === 0 ? "0" : fixed(v, v < 0.01 ? 3 : 2)) });
    out.push(frameAxes(f, { yTitle: title, xTicks: false, yCount: 3, yFormat: (v) => (v === 0 ? "0" : fixed(v, v < 0.01 ? 3 : 2)) }));
    const bw = Math.max(3, Math.min(24, (f.x(1) - f.x(0)) * 0.7));
    vals.forEach((v, i) => {
      const k = i + 1, x = f.x(k) - bw / 2, yy = f.y(Math.min(v, yMax)), sel = k === p.k;
      const h = Math.max(f.y(0) - yy, v > 0 ? 1 : 0);
      out.push(el("rect", { x, y: f.y(0) - h, width: bw, height: h, fill: sel ? R.mark : C.ink3, opacity: sel ? 1 : 0.7 }));
    });
    return f;
  };
  const f1 = panel(y + 16, L.guilty, all.map((e) => e.ag));
  const f2 = panel(f1.bottom + 30, L.innocent, all.map((e) => e.ci));
  // Shared k axis under the lower panel.
  const step = p.n > 14 && narrow ? 3 : p.n > 14 ? 2 : 1;
  for (let k = 1; k <= p.n; k++) {
    if ((k - 1) % step !== 0 && k !== p.n && k !== p.k) continue;
    out.push(text(f2.x(k), f2.bottom + 15, String(k), { "font-size": TYPE.small, "text-anchor": "middle", fill: k === p.k ? R.mark : C.ink2, class: k === p.k ? "fig-t-strong fig-t-num" : "fig-t-num" }));
  }
  out.push(text((f2.left + f2.right) / 2, f2.bottom + 34, L.k, { "font-size": TYPE.small, "text-anchor": "middle", class: "fig-t-muted" }));
  return svg(W, f2.bottom + 42, describe(st, lang), ...out);
}

export default defineFigure({
  name: "jt-unanimity",
  title: { en: "Error probabilities of a strategic jury", zh: "策略性陪审团的两种错误" },
  labels,
  params,
  update: (p) => clampP(p as P),
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    majority: (p) => ({ ...p, k: 7 }),
    naive: (p) => ({ ...p, voting: "naive" }),
    eight: (p) => ({ ...p, k: 8 }),
  },
});
