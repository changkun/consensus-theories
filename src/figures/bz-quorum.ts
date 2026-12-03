// Two quorums of q out of n replicas when f of them may lie. The quorums are
// placed as far apart as possible (one from the left, one from the right) and
// the f Byzantine replicas are put where they hurt most: in the overlap. The
// figure asks the two questions of the lemma in the text: is a correct replica
// left in the overlap (2q - n - f >= 1), and can a quorum still be gathered when
// the f faulty replicas say nothing (q <= n - f)? Both hold only when n >= 3f + 1.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { cross, FAULT_DASH } from "./lib/marks.ts";
import { goodQuorums, minCorrectShared, minShared, reachable } from "../sim/bz-generals.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    qa: "一个法定人数：{q}", qb: "另一个法定人数：{q}",
    shared: "两个法定人数尽量错开，仍共有 {k} 个副本（2q\u00a0−\u00a0n\u00a0=\u00a0{k}）。",
    apart: "两个法定人数可以完全错开，没有共同的副本。",
    correctOk: "即使 {f} 个拜占庭副本全在共有的部分，也还剩 {c} 个正确的副本，两边都有它的票。",
    correctBad: "共有的副本可能全是拜占庭的：它们可以在两边投相反的票。",
    reachOk: "{f} 个副本不回应时，其余 {m} 个副本仍凑得够 {q} 票。",
    reachBad: "{f} 个副本不回应时，其余只有 {m} 个副本，凑不够 {q} 票。",
    sizes: "n = {n}、f = {f} 时，两条都满足的 q：{list}。", none: "没有",
    describe: "{n} 个副本，至多 {f} 个是拜占庭的，法定人数取 {q}。{a}{b}{c}{d}",
  },
  en: {
    qa: "one quorum: {q}", qb: "another quorum: {q}",
    shared: "Placed as far apart as possible, the two quorums still share {k} {k:replica/replicas} (2q\u00a0−\u00a0n\u00a0=\u00a0{k}).",
    apart: "The two quorums can be disjoint.",
    correctOk: "Even if the shared part holds every Byzantine replica, {c} correct {c:replica/replicas} in it voted in both.",
    correctBad: "Every shared replica may be Byzantine and vote both ways.",
    reachOk: "With {f} {f:replica/replicas} silent, the other {m} still make up {q} {q:vote/votes}.",
    reachBad: "With {f} {f:replica/replicas} silent, only {m} {m:is/are} left: not enough for {q} {q:vote/votes}.",
    sizes: "For n = {n} and f = {f}, the sizes q that pass both: {list}.", none: "none",
    describe: "{n} replicas, at most {f} Byzantine, quorums of {q}. {a} {b} {c} {d}",
  },
};

const params = {
  n: { kind: "range", label: { en: "Replicas n", zh: "副本数 n" }, min: 3, max: 10, default: 4, step: 1 },
  f: { kind: "range", label: { en: "Byzantine replicas f", zh: "拜占庭副本数 f" }, min: 0, max: 3, default: 1, step: 1 },
  q: { kind: "range", label: { en: "Quorum size q", zh: "法定人数 q" }, min: 1, max: 10, default: 3, step: 1 },
} as const;

type P = { n: number; f: number; q: number };

const clampP = (p: P): P => ({ ...p, q: Math.min(p.q, p.n), f: Math.min(p.f, p.n - 1) });

function lines(p: P, lang: Lang) {
  const L = labels[lang];
  const k = minShared(p.n, p.q), c = minCorrectShared(p.n, p.q, p.f), m = p.n - p.f;
  const ok1 = c >= 1, ok2 = reachable(p.n, p.q, p.f);
  const sizes = goodQuorums(p.n, p.f);
  return {
    a: k > 0 ? tpl(L.shared, { k }) : L.apart,
    b: ok1 ? tpl(L.correctOk, { f: p.f, c }) : L.correctBad,
    c: tpl(ok2 ? L.reachOk : L.reachBad, { f: p.f, m, q: p.q }),
    d: tpl(L.sizes, { n: p.n, f: p.f, list: sizes.length ? sizes.join(lang === "zh" ? "、" : ", ") : L.none }),
    ok1, ok2, sizes,
  };
}

function describe(st: State<P>, lang: Lang): string {
  const p = clampP(st.p);
  const s = lines(p, lang);
  return tpl(labels[lang].describe, { n: p.n, f: p.f, q: p.q, a: s.a, b: s.b, c: s.c, d: s.d });
}

function render(st: State<P>, lang: Lang): string {
  const p = clampP(st.p);
  const L = labels[lang];
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 10 : 36;
  const gap = (W - 2 * pad) / p.n;
  const rad = Math.min(narrow ? 12 : 17, gap * 0.36);
  const cx = (i: number) => pad + gap * (i + 0.5);
  const yTop = 34, yDots = 86, yBot = 138;
  const inA = (i: number) => i < p.q, inB = (i: number) => i >= p.n - p.q;
  // The Byzantine replicas: first the shared ones (from the middle out), then the rest from the right.
  const shared = Array.from({ length: p.n }, (_, i) => i).filter((i) => inA(i) && inB(i));
  const rest = Array.from({ length: p.n }, (_, i) => p.n - 1 - i).filter((i) => !(inA(i) && inB(i)));
  const bad = new Set([...shared, ...rest].slice(0, p.f));
  const out: string[] = [];
  // The two quorums are bracketed in ink, the second dashed: blue and orange
  // are values elsewhere in the part, and a quorum is not a value.
  const bracket = (from: number, to: number, y: number, up: boolean, color: string, label: string, dash?: string) => {
    const x1 = cx(from) - rad - 4, x2 = cx(to) + rad + 4, tick = up ? 9 : -9;
    return el("path", { d: `M${x1},${y + tick}V${y}H${x2}V${y + tick}`, fill: "none", stroke: color, "stroke-width": 1.8, "stroke-dasharray": dash })
      + text((x1 + x2) / 2, up ? y - 8 : y + 18, label, { "font-size": TYPE.body, "text-anchor": "middle", fill: color, class: "fig-t-strong fig-t-halo" });
  };
  out.push(bracket(0, p.q - 1, yTop + 14, true, C.ink2, tpl(L.qa, { q: p.q })));
  out.push(bracket(p.n - p.q, p.n - 1, yBot - 14, false, C.ink2, tpl(L.qb, { q: p.q }), "6 3"));
  for (let i = 0; i < p.n; i++) {
    const both = inA(i) && inB(i);
    const b = bad.has(i);
    out.push(el("circle", { cx: cx(i), cy: yDots, r: rad, fill: C.panel, stroke: b ? R.fault : both ? R.mark : inA(i) || inB(i) ? C.ink2 : C.rule, "stroke-width": both || b ? 2.2 : 1.4, "stroke-dasharray": b ? FAULT_DASH : undefined }));
    if (both) out.push(el("circle", { cx: cx(i), cy: yDots, r: rad + 4, fill: "none", stroke: R.mark, "stroke-width": 1.2 }));
    if (b) out.push(cross(cx(i), yDots, rad * 0.45));
    else out.push(text(cx(i), yDots + 4, i + 1, { "font-size": narrow ? TYPE.small : TYPE.body, "text-anchor": "middle", fill: C.ink, class: both ? "fig-t-strong" : "" }));
  }
  const s = lines(p, lang);
  let y = yBot + 34;
  for (const [line, ok] of [[s.a, true], [s.b, s.ok1], [s.c, s.ok2], [s.d, s.sizes.includes(p.q)]] as Array<[string, boolean]>) {
    const ls = wrapText(line, W - 2 * pad - (ok ? 0 : 14), TYPE.body);
    ls.forEach((ln, i) => {
      if (!ok && i === 0) out.push(cross(pad + 4, y - 4, 4));
      out.push(text(pad + (ok ? 0 : 14), y, ln, { "font-size": TYPE.body, fill: ok ? C.ink : R.fault, class: ok ? "" : "fig-t-strong" }));
      y += 18;
    });
  }
  return svg(W, Math.max(y, yBot + 34 + (narrow ? 9 : 5) * 18) - 4, describe(st, lang), ...out);
}

export default defineFigure({
  name: "bz-quorum",
  title: { en: "Two quorums when f replicas may lie", zh: "f 个副本可能说谎时的两个法定人数" },
  labels,
  params,
  update: (p) => clampP(p as P),
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    // Three replicas, one Byzantine: no quorum size works.
    three: (p) => ({ ...p, n: 3, f: 1, q: 2 }),
    // Seven replicas, two Byzantine, quorums of five.
    seven: (p) => ({ ...p, n: 7, f: 2, q: 5 }),
  },
});
