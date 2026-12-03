// Geanakoplos's first proof of Arrow's theorem, replayed on three voters and three
// options one profile at a time. Each frame shows the three ballots the proof builds, the
// social ranking the chosen rule gives them, and each property the proof claims of that
// social ranking, checked: a tick when it holds, a cross when the rule breaks it. Under
// a dictatorship every claim holds; under Borda count, pairwise majority or an imposed
// ranking a claim fails at the step that uses the condition the rule gives up. Every
// profile, ranking and check comes from replay() in src/sim/arrow.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { el, g, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { OPTIONS, R } from "./lib/roles.ts";
import { cycleMarker, cycleTriangle, failCross } from "./lib/marks.ts";
import {
  REPLAY_RULES, groupsOf, relToWeak, replayFor, strictly, type Claim, type Frame, type Rel, type ReplayRuleId, type Weak,
} from "../sim/arrow.ts";
import { name } from "../sim/voting.ts";

type Lang = "en" | "zh";

const labels = {
  zh: {
    voter: "投票者 {i}", society: "社会排序", pivot: "关键投票者", pivotShort: "关键", cycle: "成环",
    frame: "{name}", frameTag: "{name} = {tag}",
    kLemma: "L", kAc: "A 与 C", kStep4: "所有选项对",
    iLemma: "证明第一步，引理：组合 L 中，每个投票者都把 B 排在最前或最后。引理说，社会排序也把 B 放在一端。",
    iLemmaMove: "引理的论证：假如社会把 {a} 排得不低于 B，把 B 排得不低于 {c}。每个投票者把 {c} 移到紧挨 {a} 之上，得到 L'。B 在每张选票的一端，所以没有人对 {a} 与 B、B 与 {c} 的排序改变；三条检查若都成立，社会把 {a} 排得不低于 {c}，又把 {c} 排在 {a} 前面，矛盾。",
    iStart: "证明第二步：组合 P0 中，每个投票者都把 B 排在最后。",
    iMove: "投票者 {v} 把 B 从最后移到最前，其余次序不变，得到 P{i}。",
    iPivot: "B 第一次离开社会排序的最后，投票者 {v} 就是关键投票者。移动前的组合记作 I，移动后的记作 II。",
    iStop: "B 不在 P0 的社会排序的最后，找不到关键投票者，证明在这里走不下去。",
    iStopMove: "三个人都把 B 移到了最前，B 却始终没有离开社会排序的最后。",
    iIII: "证明第三步：从 II 出发，关键投票者 {k} 把 A 移到紧挨 B 之上；其余投票者交换 A 与 C 的位置，B 不动。得到 III。",
    iAc: "III 中其余投票者对 A 与 C 的排序可以任意安排，证明不受影响。所以由无关选项独立，只要投票者 {k} 偏好 A 甚于 C，社会就如此；交换 A 与 C 的角色，反过来也一样。下面在全部 2,197 个组合上检查。",
    iStep4: "证明第四步：对 C 重做第二步，得到 C 的关键投票者，他对不含 C 的每一对选项都有决定权，A 与 B 也在其中。在 I 与 II 之间，只有投票者 {k} 改了选票，社会对 A 与 B 的排序就变了，所以 C 的关键投票者也是投票者 {k}。",
    cExtreme: "B 在社会排序的一端",
    cBottom: "B 在社会排序的最后", cBottomRef: "B 在 {ref} 的社会排序的最后",
    cTop: "B 在社会排序的最前", cTopRef: "B 在 {ref} 的社会排序的最前（引理）",
    cSameL: "社会对 {x} 与 {y} 的排序与 L 中相同（无关选项独立）",
    cSame: "社会把 {x} 排在 {y} 前面，与 {ref} 中相同（无关选项独立）",
    cPareto: "社会把 {x} 排在 {y} 前面（帕累托原则）",
    cTrans: "社会把 {x} 排在 {y} 前面（传递性）",
    cDecides: "投票者 {v} 偏好 {x} 甚于 {y} 的 {cases} 个组合，社会全都同意",
    cDecidesNot: "投票者 {v} 偏好 {x} 甚于 {y} 的 {cases} 个组合中，社会不同意的有 {f} 个",
    cPivotSame: "C 的关键投票者是投票者 {v}", cPivotNone: "C 没有关键投票者",
    cDictator: "投票者 {v} 是独裁者（全部 2,197 个组合）",
    holds: "成立", fails: "不成立",
    sep: "、", tied: "{xs} 并列", tiedSep: " 与 ", then: "，",
    describe: "{rule}。{frame}：选票 {ballots}；社会排序 {social}。{claims}",
    claimIs: "{c}：{v}",
    cycleIs: "成环，{rels}",
  },
  en: {
    voter: "voter {i}", society: "Society", pivot: "pivotal voter", pivotShort: "pivotal", cycle: "cycle",
    frame: "{name}", frameTag: "{name} = {tag}",
    kLemma: "L", kAc: "A and C", kStep4: "every pair",
    iLemma: "Proof step 1, the lemma: in profile L every voter puts B first or last. The lemma says society puts B at one end too.",
    iLemmaMove: "The lemma's argument: suppose society ranked {a} at least as high as B and B at least as high as {c}. Every voter moves {c} just above {a}, giving L'. B sits at an end of every ballot, so no one's order of {a} and B, or of B and {c}, changes; if the three checks hold, society ranks {a} at least as high as {c} and {c} above {a}, a contradiction.",
    iStart: "Proof step 2: in profile P0 every voter puts B last.",
    iMove: "Voter {v} moves B from last to first, keeping the rest in order: profile P{i}.",
    iPivot: "B leaves the bottom of the social ordering for the first time, so voter {v} is the pivotal voter. The profile before the move is called I, the one after it II.",
    iStop: "B is not last in the social ordering of P0, so there is no pivotal voter and the proof cannot go on.",
    iStopMove: "All three voters have moved B to the top, and B never left the bottom of the social ordering.",
    iIII: "Proof step 3: from II, voter {k}, the pivotal voter, moves A just above B; the other voters swap A and C and leave B in place. This is profile III.",
    iAc: "The other voters may arrange A and C in III any way they like without changing the argument. So by independence of irrelevant alternatives, whenever voter {k} prefers A to C, so does society; with A and C exchanged, the same holds the other way. Checked here on all 2,197 profiles.",
    iStep4: "Proof step 4: redoing step 2 with C gives C's pivotal voter, who decides every pair that does not contain C, including A and B. Between I and II only voter {k} changed a ballot, and society's order of A and B changed, so C's pivotal voter is voter {k} as well.",
    cExtreme: "B is at one end of the social ordering",
    cBottom: "B is last in the social ordering", cBottomRef: "B is last in the social ordering of {ref}",
    cTop: "B is first in the social ordering", cTopRef: "B is first in the social ordering of {ref} (the lemma)",
    cSameL: "society orders {x} and {y} as in L (independence of irrelevant alternatives)",
    cSame: "society puts {x} above {y}, as in {ref} (independence of irrelevant alternatives)",
    cPareto: "society puts {x} above {y} (Pareto principle)",
    cTrans: "society puts {x} above {y} (transitivity)",
    cDecides: "in all {cases} profiles where voter {v} prefers {x} to {y}, society agrees",
    cDecidesNot: "of the {cases} profiles where voter {v} prefers {x} to {y}, society disagrees in {f}",
    cPivotSame: "C's pivotal voter is voter {v}", cPivotNone: "C has no pivotal voter",
    cDictator: "voter {v} is a dictator (all 2,197 profiles)",
    holds: "holds", fails: "fails",
    sep: ", ", tied: "{xs} tied", tiedSep: " and ", then: ", ",
    describe: "{rule}. {frame}: ballots {ballots}; social ordering {social}. Claims: {claims}",
    claimIs: "{c}: {v}",
    cycleIs: "a cycle, {rels}",
  },
};

const RULE_LABELS: Record<ReplayRuleId, { en: string; zh: string }> = {
  dict1: { en: "Voter 1 dictates", zh: "投票者 1 独裁" },
  dict2: { en: "Voter 2 dictates", zh: "投票者 2 独裁" },
  dict3: { en: "Voter 3 dictates", zh: "投票者 3 独裁" },
  borda: { en: "Borda count", zh: "博尔达计数" },
  majority: { en: "Pairwise majority", zh: "两两多数" },
  imposed: { en: "Imposed C, B, A", zh: "强加的排序 C、B、A" },
};

const params = {
  rule: {
    kind: "choice", label: { en: "Rule", zh: "规则" }, default: "dict2", control: "select",
    options: REPLAY_RULES.map((v) => ({ value: v, label: RULE_LABELS[v] })),
  },
} as const;

type P = { rule: string };

const ruleOf = (p: P): ReplayRuleId => ((REPLAY_RULES as string[]).includes(p.rule) ? p.rule : "dict2") as ReplayRuleId;
const framesOf = (p: P) => replayFor(ruleOf(p));
const at = (fs: Frame[], t: number) => Math.max(0, Math.min(fs.length - 1, Math.round(t)));

// The proof stops early when B is not at the social bottom of P0 or never leaves it.
const stoppedEarly = (fs: Frame[]) => !fs.some((f) => f.id === "III");

function rankText(w: Weak, lang: Lang): string {
  const L = labels[lang];
  const list = (gr: number[]) => gr.slice(0, -1).map(name).join(L.sep) + L.tiedSep + name(gr[gr.length - 1]);
  return groupsOf(w).map((gr) => (gr.length === 1 ? name(gr[0]) : tpl(L.tied, { xs: list(gr) }))).join(L.then);
}
function cycleText(r: Rel, lang: Lang): string {
  const rels: string[] = [];
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) if (strictly(r, x, y)) rels.push(`${name(x)} ≻ ${name(y)}`);
  return tpl(labels[lang].cycleIs, { rels: rels.join(labels[lang].sep) });
}
const socialText = (r: Rel, lang: Lang) => { const w = relToWeak(r); return w ? rankText(w, lang) : cycleText(r, lang); };

function claimText(c: Claim, lang: Lang): string {
  const L = labels[lang];
  const v = (c.voter ?? 0) + 1, x = c.x !== undefined ? name(c.x) : "", y = c.y !== undefined ? name(c.y) : "";
  switch (c.kind) {
    case "extreme": return L.cExtreme;
    case "bottom": return c.ref ? tpl(L.cBottomRef, { ref: c.ref }) : L.cBottom;
    case "top": return c.ref ? tpl(L.cTopRef, { ref: c.ref }) : L.cTop;
    case "same": return c.ref === "L" ? tpl(L.cSameL, { x, y }) : tpl(L.cSame, { x, y, ref: c.ref ?? "" });
    case "pareto": return tpl(L.cPareto, { x, y });
    case "transitive": return tpl(L.cTrans, { x, y });
    case "decides": {
      const n = c.count ?? { cases: 0, failures: 0 };
      return tpl(n.failures ? L.cDecidesNot : L.cDecides, { v, x, y, cases: n.cases, f: n.failures });
    }
    case "pivotSame": return c.voter === undefined ? L.cPivotNone : tpl(L.cPivotSame, { v });
    case "dictator": return tpl(L.cDictator, { v });
  }
}

function intro(f: Frame, fs: Frame[], lang: Lang): string {
  const L = labels[lang];
  const k = (fs.at(-1)!.voter ?? 0) + 1;
  const last = f === fs.at(-1) && stoppedEarly(fs);
  // Two sentences in a row: Chinese runs them together, English needs a space.
  const cat = (a: string, b: string) => (b === "" || lang === "zh" ? a + b : `${a} ${b}`);
  switch (f.id) {
    case "lemma": return L.iLemma;
    case "lemma-move": {
      // The pair the argument works with: the claims name a and c.
      const a = name(f.claims[0].x!), c = name(f.claims[1].y!);
      return tpl(L.iLemmaMove, { a, c });
    }
    case "start": return cat(L.iStart, last ? L.iStop : "");
    case "move": {
      const s = tpl(L.iMove, { v: (f.voter ?? 0) + 1, i: f.name.slice(1) });
      if (f.tag === "II") return cat(s, tpl(L.iPivot, { v: (f.voter ?? 0) + 1 }));
      return cat(s, last ? L.iStopMove : "");
    }
    case "III": return tpl(L.iIII, { k });
    case "ac": return tpl(L.iAc, { k });
    case "step4": return tpl(L.iStep4, { k });
  }
}

const frameTitle = (f: Frame, lang: Lang) => (f.tag && f.name !== f.tag ? tpl(labels[lang].frameTag, { name: f.name, tag: f.tag }) : tpl(labels[lang].frame, { name: f.name }));

function describe(st: State<P>, lang: Lang): string {
  const L = labels[lang];
  const fs = framesOf(st.p), f = fs[at(fs, st.t)];
  const ballots = f.profile.map((w) => groupsOf(w).flat().map(name).join("")).join(L.sep);
  const claims = f.claims.map((c) => tpl(L.claimIs, { c: claimText(c, lang), v: c.holds ? L.holds : L.fails })).join(lang === "zh" ? "；" : "; ");
  return tpl(L.describe, { rule: RULE_LABELS[ruleOf(st.p)][lang], frame: frameTitle(f, lang), ballots, social: socialText(f.social, lang), claims: claims + (lang === "zh" ? "。" : ".") }).trim();
}

// An option's chip, coloured by the option.
const chip = (cx: number, cy: number, o: number, w: number, h: number) =>
  g({},
    el("rect", { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: 4, fill: OPTIONS[o], "fill-opacity": 0.16, stroke: OPTIONS[o], "stroke-width": 1.5 }),
    text(cx, cy + 4, name(o), { "font-size": TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));

// A tick for a claim that holds; a magenta cross, as in every figure of Part II, for one that fails.
const tick = (x: number, y: number) =>
  el("path", { d: `M ${x} ${y - 4} L ${x + 3.5} ${y} L ${x + 9} ${y - 8}`, fill: "none", stroke: C.ink2, "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round" });
const cross = (x: number, y: number) => failCross(x + 5, y - 4, 4, 2);

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang];
  const fs = framesOf(st.p), f = fs[at(fs, st.t)];
  const W = st.w, narrow = W < 480, pad = narrow ? 12 : 20;
  const out: string[] = [];
  const pivotKnown = f.id === "III" || f.id === "ac" || f.id === "step4" || f.tag === "II";
  const k = fs.at(-1)!.voter;

  // --- What this step does.
  let y = 16;
  out.push(text(pad, y, frameTitle(f, lang), { "font-size": TYPE.title, fill: C.ink, class: "fig-t-strong" }));
  y += 20;
  for (const line of wrapText(intro(f, fs, lang), W - 2 * pad, TYPE.body)) {
    out.push(text(pad, y, line, { "font-size": TYPE.body, fill: C.ink2 }));
    y += 17;
  }
  y += 8;

  // --- The ballots and the social ranking.
  const chipW = narrow ? 22 : 28, chipH = 22, rowH = 27, tieGap = 4;
  const arrowW = narrow ? 18 : 34;
  const socW = narrow ? 3 * chipW + 2 * tieGap + 12 : 150;
  const colW = (W - 2 * pad - arrowW - socW) / 3;
  const top = y;
  const headH = narrow ? 34 : 36;
  const moved = new Set(f.moved.map(([i, o]) => `${i}:${o}`));
  for (let i = 0; i < 3; i++) {
    const cx = pad + colW * (i + 0.5);
    const isPivot = pivotKnown && k === i;
    out.push(text(cx, top + 12, tpl(L.voter, { i: i + 1 }), { "font-size": narrow ? TYPE.small : TYPE.body, "text-anchor": "middle", fill: C.ink, class: isPivot ? "fig-t-strong" : "" }));
    if (isPivot) out.push(text(cx, top + 27, narrow ? L.pivotShort : L.pivot, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
    if (isPivot) out.push(el("rect", { x: cx - colW / 2 + 3, y: top - 2, width: colW - 6, height: headH + 3 * rowH + 6, rx: 6, fill: "none", stroke: C.ink2, "stroke-width": 1.4 }));
    groupsOf(f.profile[i]).forEach((gr, r) => {
      const cy = top + headH + r * rowH + rowH / 2;
      gr.forEach((o, j) => {
        const ox = cx + (j - (gr.length - 1) / 2) * (chipW + tieGap);
        out.push(chip(ox, cy, o, chipW, chipH));
        if (moved.has(`${i}:${o}`)) out.push(el("rect", { x: ox - chipW / 2 - 3, y: cy - chipH / 2 - 3, width: chipW + 6, height: chipH + 6, rx: 6, fill: "none", stroke: R.mark, "stroke-width": 2 }));
      });
    });
  }
  // The arrow from the ballots to society.
  const ax = pad + 3 * colW + 4, amid = top + headH + 1.5 * rowH;
  out.push(el("path", { d: `M ${ax} ${amid} L ${ax + arrowW - 10} ${amid} M ${ax + arrowW - 15} ${amid - 5} L ${ax + arrowW - 10} ${amid} L ${ax + arrowW - 15} ${amid + 5}`, fill: "none", stroke: C.ink3, "stroke-width": 1.6, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  const sx = pad + 3 * colW + arrowW, scx = sx + socW / 2;
  out.push(el("rect", { x: sx, y: top - 2, width: socW, height: headH + 3 * rowH + 6, rx: 6, fill: C.panel, stroke: C.rule, "stroke-width": 1 }));
  out.push(text(scx, top + 12, L.society, { "font-size": narrow ? TYPE.small : TYPE.body, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
  const sw = relToWeak(f.social);
  if (sw) {
    groupsOf(sw).forEach((gr, r) => {
      const cy = top + headH + r * rowH + rowH / 2;
      gr.forEach((o, j) => out.push(chip(scx + (j - (gr.length - 1) / 2) * (chipW + tieGap), cy, o, chipW, chipH)));
    });
  } else {
    // No ranking: the three strict comparisons go round, drawn as a majority cycle is.
    const rels: Array<[number, number]> = [];
    for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) if (strictly(f.social, x, z)) rels.push([x, z]);
    const markerId = `${st.uid}-ar-proof-cycle`;
    out.push(el("defs", {}, cycleMarker(markerId, 6)));
    out.push(cycleTriangle(scx, top + headH + 1.5 * rowH, narrow ? 24 : 36, 26, rels.slice(0, 3), (cx, cy, o) => chip(cx, cy, o, chipW, chipH), markerId, narrow ? 14 : 16, 2));
    out.push(text(scx, top + 27, L.cycle, { "font-size": TYPE.small, "text-anchor": "middle", fill: C.ink, class: "fig-t-strong" }));
  }
  y = top + headH + 3 * rowH + 22;

  // --- The claims, checked.
  for (const c of f.claims) {
    const lines = wrapText(claimText(c, lang), W - 2 * pad - 18, TYPE.body);
    out.push(c.holds ? tick(pad, y) : cross(pad, y));
    lines.forEach((ln, i) => out.push(text(pad + 18, y + i * 17, ln, { "font-size": TYPE.body, fill: c.holds ? C.ink : C.ink, class: c.holds ? "" : "fig-t-strong" })));
    y += lines.length * 17 + 5;
  }
  return svg(W, y + 2, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "ar-proof",
  title: { en: "Arrow's theorem: the proof replayed on three voters", zh: "阿罗定理：在三个投票者上重演证明" },
  labels,
  params,
  timeline: {
    duration: (p) => framesOf(p as P).length - 1,
    rate: 0.5,
    discrete: true,
    // The readout counts views from 1 ("3 of 8", "3 / 8") and does not say "step", so it
    // does not read as a step of the proof beside a label such as "Proof step 3": one proof
    // step spans several views.
    unit: {
      symbol: { en: "", zh: "" },
      value: (t, p, lang) => {
        const i = Math.round(t) + 1, n = framesOf(p as P).length;
        return lang === "zh" ? `${i} / ${n}` : `${i} of ${n}`;
      },
    },
    keyframes: (p, lang) => {
      const L = labels[lang] ?? labels.en;
      return framesOf(p as P).map((f, t) => ({
        t,
        label: f.id === "lemma" ? L.kLemma : f.id === "ac" ? L.kAc : f.id === "step4" ? L.kStep4 : frameTitle(f, lang),
      }));
    },
    // Profile III, where Borda and majority break; the last frame when the proof stops early.
    poster: (p) => {
      const fs = framesOf(p as P);
      const i = fs.findIndex((f) => f.id === "III");
      return i >= 0 ? i : fs.length - 1;
    },
  },
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  snapshots: {
    borda: (p) => ({ ...p, rule: "borda" }),
    majority: (p) => ({ ...p, rule: "majority" }),
    imposed: (p) => ({ ...p, rule: "imposed" }),
    dict1: (p) => ({ ...p, rule: "dict1" }),
  },
  hint: {
    en: "Step through the proof; choose another rule to see where its claims fail.",
    zh: "逐步播放证明；换一条规则，看它在哪一步的检查上失败。",
  },
});
