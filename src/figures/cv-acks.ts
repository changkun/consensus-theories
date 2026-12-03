// The acknowledgement chain of the coordinated attack problem. Top: messengers
// between A and B, odd ones from A, even ones from B; the reader picks the one
// that is lost, and after it nothing more is sent. Middle: the ladder K_B φ,
// K_A K_B φ, ..., one rung per delivered message. Bottom: the possible worlds
// in a row, each joined to the next by the general who cannot tell them apart,
// and the path from the actual world back to "A did not propose". Every truth
// value comes from src/sim/knowledge.ts.

import { defineFigure, type State } from "bookkit/figures/types.ts";
import { arrowMarker, el, g, labelWidth, svg, text, wrapText } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { tpl } from "bookkit/figures/lib/format.ts";
import { R } from "./lib/roles.ts";
import { cross, FAULT_DASH } from "./lib/marks.ts";
import { AGENT_A, ackFrame, ackWorld, chainToFailure, depth, ladder, proposedFact, rung } from "../sim/knowledge.ts";

type Lang = "en" | "zh";

/** Messages drawn; the frame behind the ladder goes up to six delivered. */
const SLOTS = 7;
const MAX = SLOTS - 1;

const labels = {
  zh: {
    got: "{who} 收到 {n} 条",
    ladder: "知识的阶梯",
    rung: "第 {j} 层",
    ok: "✓ 第 {j} 条送到了", lost: "✗ 第 {j} 条丢了", unsent: "✗ 第 {j} 条没有发出",
    worlds: "可能的世界（数字是送到的消息条数）",
    none: "未提议",
    sum0: "一条也没送到：E^1 φ 不成立，B 不知道 A 提议了。",
    sum: "送到 {d} 条：E^{d} φ 成立，E^{d1} φ 不成立。",
    path: "从实际的世界出发，A 和 B 交替地分辨不出，{k} 步走到“A 没有提议”，所以 φ 不是共同知识。",
    path1: "B 分辨不出实际的世界和“A 没有提议”，一步就走到 φ 不成立的世界，所以 φ 不是共同知识。",
    describe: "第 {lost} 条消息丢失。{sum}{path}",
  },
  en: {
    got: "{who} received {n} {n:message/messages}",
    ladder: "The ladder of knowledge",
    rung: "level {j}",
    ok: "✓ message {j} delivered", lost: "✗ message {j} lost", unsent: "✗ message {j} not sent",
    worlds: "Possible worlds (messages delivered)",
    none: "no proposal",
    sum0: "Nothing delivered: E^1 φ fails; B does not know that A proposed.",
    sum: "{d} delivered: E^{d} φ holds, E^{d1} φ does not.",
    path: "From the actual world, A and B in turn cannot tell worlds apart, and {k} steps lead to \"A did not propose\", so φ is not common knowledge.",
    path1: "B cannot tell the actual world from \"A did not propose\": one step leads to a world where φ is false, so φ is not common knowledge.",
    describe: "Message {lost} is lost. {sum} {path}",
  },
};

const params = {
  lost: { kind: "range", label: { en: "Lost message", zh: "丢失的消息" }, min: 1, max: SLOTS, default: 3, step: 1 },
} as const;

type P = { lost: number };

const delivered = (p: P): number => Math.max(0, Math.min(SLOTS, p.lost) - 1);

function summary(d: number, lang: Lang): { sum: string; path: string } {
  const L = labels[lang] ?? labels.en;
  const frame = ackFrame(MAX), phi = proposedFact(MAX);
  // The sim decides: depth is the largest j with E^j φ, the chain is the path to ¬φ.
  const k = depth(frame, phi, ackWorld(d));
  const steps = chainToFailure(frame, phi, ackWorld(d)).length - 1;
  return { sum: k === 0 ? L.sum0 : tpl(L.sum, { d: k, d1: k + 1 }), path: steps === 1 ? L.path1 : tpl(L.path, { k: steps }) };
}

function describe(st: State<P>, lang: Lang): string {
  const d = delivered(st.p);
  const s = summary(d, lang);
  return tpl((labels[lang] ?? labels.en).describe, { lost: d + 1, d, sum: s.sum, path: s.path });
}

/** A rung's formula, K_B φ, K_A K_B φ, ..., with the outermost K first. */
const formula = (j: number): string => rung(j).map((a) => `K_${a === AGENT_A ? "A" : "B"}`).join(" ") + " φ";

function render(st: State<P>, lang: Lang): string {
  const L = labels[lang] ?? labels.en;
  const d = delivered(st.p);
  const W = st.w, narrow = W < 480;
  const pad = narrow ? 14 : 24;
  const out: string[] = [];
  const arrow = `cv-acks-arr-${st.uid}`;
  out.push(el("defs", {}, arrowMarker(arrow, C.ink2, 7)));

  // --- The messengers.
  const yA = 22, yB = 92;
  const x0 = pad + 26, x1 = W - pad;
  const u = (x1 - x0) / SLOTS;
  out.push(text(pad, yA + 5, "A", { "font-size": TYPE.title, fill: C.ink, class: "fig-t-strong" }));
  out.push(text(pad, yB + 5, "B", { "font-size": TYPE.title, fill: C.ink, class: "fig-t-strong" }));
  out.push(el("line", { x1: x0, y1: yA, x2: x1, y2: yA, stroke: C.rule, "stroke-width": 1.4 }));
  out.push(el("line", { x1: x0, y1: yB, x2: x1, y2: yB, stroke: C.rule, "stroke-width": 1.4 }));
  for (let k = 1; k <= SLOTS; k++) {
    const fromA = k % 2 === 1;
    const xa = x0 + u * (k - 1) + 4, xb = x0 + u * k - 4;
    const ya = fromA ? yA : yB, yb = fromA ? yB : yA;
    const mx = (xa + xb) / 2, my = (ya + yb) / 2;
    const state = k <= d ? "ok" : k === d + 1 ? "lost" : "unsent";
    const parts: string[] = [];
    // A wide transparent stroke is the click target.
    parts.push(el("line", { x1: xa, y1: ya, x2: xb, y2: yb, stroke: "transparent", "stroke-width": 18 }));
    if (state === "ok") {
      // A messenger carries no value, so it is drawn in ink, as in im-generals.
      parts.push(el("line", { x1: xa, y1: ya, x2: xb, y2: yb, stroke: C.ink2, "stroke-width": 2, "marker-end": `url(#${arrow})` }));
    } else if (state === "lost") {
      // The messenger sets out and never arrives: dashed, ending in a cross.
      const fx = xa + (xb - xa) * 0.62, fy = ya + (yb - ya) * 0.62;
      parts.push(el("line", { x1: xa, y1: ya, x2: fx, y2: fy, stroke: R.fault, "stroke-width": 2, "stroke-dasharray": FAULT_DASH }));
      parts.push(cross(fx, fy, 6, 2.4));
    } else {
      parts.push(el("line", { x1: xa, y1: ya, x2: xb, y2: yb, stroke: C.ink3, "stroke-width": 1, "stroke-dasharray": "2 4", opacity: 0.6 }));
    }
    const lx = state === "lost" ? xa + (xb - xa) * 0.3 : mx, ly = state === "lost" ? ya + (yb - ya) * 0.3 : my;
    parts.push(text(lx + (fromA ? 8 : 8), ly + 4, String(k), {
      "font-size": TYPE.small, fill: state === "ok" ? C.ink : state === "lost" ? R.fault : C.ink3,
      class: state === "unsent" ? "fig-t-halo fig-t-num" : "fig-t-halo fig-t-num fig-t-strong",
    }));
    out.push(g({ "data-fig-hit": `m${k}` }, ...parts));
  }
  const gotA = Math.floor(d / 2), gotB = Math.ceil(d / 2);
  const yGot = yB + 26;
  out.push(text(pad, yGot, `${tpl(L.got, { who: "A", n: gotA })}${lang === "zh" ? "，" : "; "}${tpl(L.got, { who: "B", n: gotB })}`,
    { "font-size": TYPE.small, fill: C.ink2 }));

  // --- The ladder.
  const rungs = ladder(MAX, d);
  // Formulas at 14 px, so that the subscripts are 11 px.
  const yL = yGot + 30, rh = 24, fs = TYPE.title;
  out.push(text(pad, yL, L.ladder, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" }));
  const fx = narrow ? pad : pad + 58;
  const sx = fx + 188;
  rungs.forEach((holds, s) => {
    const j = s + 1;
    const y = yL + 10 + rh * (s + 1);
    if (j === d + 1) out.push(el("rect", { x: pad - 6, y: y - 17, width: Math.min(W - 2 * pad + 12, sx - pad + 150), height: rh, rx: 5, fill: "none", stroke: R.mark, "stroke-width": 1.8 }));
    if (!narrow) out.push(text(pad, y, tpl(L.rung, { j }), { "font-size": TYPE.small, fill: C.ink3 }));
    out.push(text(fx, y, formula(j), { "font-size": fs, fill: holds ? C.ink : C.ink3, class: "fig-t-math" }));
    const note = holds ? L.ok : j === d + 1 ? L.lost : L.unsent;
    out.push(text(sx, y, tpl(note, { j }), { "font-size": TYPE.small, fill: holds ? C.ink : C.ink3, class: holds ? "fig-t-strong" : "" }));
  });
  const yLadderEnd = yL + 10 + rh * rungs.length;

  // --- The worlds in a row and the path back to "not proposed".
  const yW0 = yLadderEnd + 34;
  out.push(text(pad, yW0, L.worlds, { "font-size": TYPE.label, fill: C.ink, class: "fig-t-strong" }));
  const frame = ackFrame(MAX), phi = proposedFact(MAX);
  const chain = chainToFailure(frame, phi, ackWorld(d));
  const onPath = new Set(chain.map((c) => c.world));
  const n = frame.size; // world 0 is "not proposed", world k + 1 is "k arrived"
  // World 0 carries a word, not a digit, so on a narrow figure it gets a slot as wide as the word.
  const w0 = narrow ? Math.max(54, labelWidth(L.none, 5.8, 11) + 22) : Math.max((W - 2 * pad) / n, labelWidth(L.none, 5.8, 11) + 22);
  const cw = (W - 2 * pad - w0) / (n - 1);
  const nodeW = Math.min(50, cw - (narrow ? 14 : 8)), nodeH = 26;
  const half = (w: number) => (w === 0 ? Math.max(nodeW, w0 - 10) : nodeW) / 2;
  const yN = yW0 + 46;
  const cx = (w: number) => (w === 0 ? pad + w0 / 2 : pad + w0 + cw * (w - 0.5));
  for (let w = 0; w + 1 < n; w++) {
    // Neighbouring worlds look the same to exactly one general.
    const who = frame.views[AGENT_A][w] === frame.views[AGENT_A][w + 1] ? "A" : "B";
    const lit = onPath.has(w) && onPath.has(w + 1);
    out.push(el("line", { x1: cx(w) + half(w), y1: yN, x2: cx(w + 1) - half(w + 1), y2: yN, stroke: lit ? R.mark : C.rule, "stroke-width": lit ? 2.4 : 1.2 }));
    out.push(text((cx(w) + half(w) + cx(w + 1) - half(w + 1)) / 2, narrow ? yN - 22 : yN - 7, who, { "font-size": TYPE.small, "text-anchor": "middle", fill: lit ? C.ink : C.ink3, class: lit ? "fig-t-strong" : "" }));
  }
  for (let w = 0; w < n; w++) {
    const actual = w === ackWorld(d);
    const lit = onPath.has(w);
    const x = cx(w) - half(w), y = yN - nodeH / 2, nw = 2 * half(w);
    if (actual) out.push(el("rect", { x: x - 4, y: y - 4, width: nw + 8, height: nodeH + 8, rx: 9, fill: "none", stroke: R.mark, "stroke-width": 1.4 }));
    out.push(el("rect", {
      x, y, width: nw, height: nodeH, rx: 6, fill: C.panel,
      stroke: lit ? R.mark : C.rule, "stroke-width": lit ? 2 : 1, "stroke-dasharray": w === 0 ? "4 3" : undefined,
    }));
    const lab = w === 0 ? L.none : String(w - 1);
    out.push(text(cx(w), yN + 4.5, lab, { "font-size": w === 0 ? TYPE.small : TYPE.body, "text-anchor": "middle", fill: lit ? C.ink : C.ink3, class: "fig-t-num" }));
  }

  // --- What the figure says.
  let y = yN + nodeH / 2 + 30;
  const s = summary(d, lang);
  // The line with E^d at 14 px, so that the exponents are 11 px.
  for (const [part, size, lead] of [[s.sum, fs, 22], [s.path, TYPE.body, 18]] as const) {
    for (const line of wrapText(part, W - 2 * pad, size)) {
      out.push(text(pad, y, line, { "font-size": size, fill: C.ink }));
      y += lead;
    }
  }
  return svg(W, y - 4, describe(st, lang), g({}, ...out));
}

export default defineFigure({
  name: "cv-acks",
  title: { en: "The acknowledgment chain: one level of knowledge per message", zh: "确认链：每送到一条消息，知识多一层" },
  labels,
  params,
  render: (st, lang) => render(st as State<P>, lang),
  describe: (st, lang) => describe(st as State<P>, lang),
  pointer(p, e) {
    if (e.phase !== "click" || !e.target || e.target[0] !== "m") return null;
    const k = Number(e.target.slice(1));
    return k >= 1 && k <= SLOTS ? { ...(p as P), lost: k } : null;
  },
  snapshots: {
    first: (p) => ({ ...p, lost: 1 }),
    all: (p) => ({ ...p, lost: SLOTS }),
  },
  hint: {
    en: "Click a messenger to lose it, or move the slider.",
    zh: "点击一条消息让它丢失，也可以拖动滑块。",
  },
});
