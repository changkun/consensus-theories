// The film of chapter 16, social influence. It tells the chapter in its order:
// the Asch experiment and its replication, the chapter's cascade example
// (q = 0.7, signals H H L L L, computed by src/sim/cascade.ts as the figure
// si-cascade does) in two halves, the long-run probability of a wrong cascade
// under both tie rules, the public signal that breaks a cascade, the
// four-person averaging example and its influence (src/sim/opinion.ts), the
// three families of networks and the opinion leader against a ring from the
// figure si-degroot's start, the six-opinion example of bounded confidence at
// two confidence levels, the two experiments at the level the chapter reports
// them, and what both models do to the information a group uses. Left to the
// page: Asch's political questions and the meta-analysis, who should speak
// first and the Moot review case, the proofs, the networks that switch off a
// condition of the DeGroot theorem, Golub and Jackson's Proposition 3, the
// simulated sweep of 625 random opinions, the full table of the experiments,
// the aside on control and sensor networks, and the exercises.

import { AREA, clamp01, film, lerp, ramp, stagger, window01, type Group, type Mark, type PathMark, type Say, type TextMark, type Tone, type Tr } from "./kit.ts";
import { breakThreshold, EXAMPLE, prob, trace, updateLambda, wrongCascadeLimit, type Action, type Signal, type Step } from "../sim/cascade.ts";
import {
  degrees, dot, EXAMPLE_EDGES, EXAMPLE_T, EXAMPLE_X0, equalWeights, gjExample3, gjExample3Centre, hkRun, influence, iterate, limitSd,
  mean, ringEdges, SIX, splitPeriods, starEdges, type Vec,
} from "../sim/opinion.ts";
import { start as degrootStart } from "../figures/si-degroot.ts";

const L = AREA.x + 12; // the drawing's left edge

// ---- Numbers and small pieces ---------------------------------------------------

const f3 = (v: number) => v.toFixed(3);
// At most d decimals, without trailing zeros: 9, 11.25, 10.31.
const num = (v: number, d = 2) => String(Number(v.toFixed(d)));
// A weight as the fraction it is: 1/3, 1/12.
function frac(v: number): string {
  for (let d = 1; d <= 24; d++) {
    const n = Math.round(v * d);
    if (Math.abs(v * d - n) < 1e-9) return d === 1 ? String(n) : `${n}/${d}`;
  }
  return num(v, 3);
}

// Adopting and the signal H that points to it are the first option's tone,
// rejecting and L the second's, in every scene, as in the chapter's figure.
const sigTone = (s: Signal): Tone => (s === "H" ? "a" : "b");
const actTone = (a: Action): Tone => (a === "A" ? "a" : "b");
const actName = (say: Say, a: Action) => say(a === "A" ? { zh: "采", en: "A" } : { zh: "拒", en: "R" });

// A polyline through points (in px), drawn up to the fractional index r.
function partial(pts: Array<[number, number]>, r: number): string {
  const k = Math.max(0, Math.min(pts.length - 1, r));
  const i = Math.floor(k), f = k - i;
  const out = pts.slice(0, i + 1);
  if (f > 1e-9 && i + 1 < pts.length) out.push([lerp(pts[i]![0], pts[i + 1]![0], f), lerp(pts[i]![1], pts[i + 1]![1], f)]);
  if (out.length === 1) out.push(out[0]!);
  return out.map(([x, y], j) => `${j ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");
}

// Where a run of rounds stands at time t: each segment [t0, t1, from, to]
// moves it from one round to another, eased, or evenly when `even`.
function roundAt(t: number, segs: Array<[number, number, number, number]>, even = false): number {
  let r = segs[0]![2];
  for (const [a, b, from, to] of segs) if (t >= a) r = from + (to - from) * (even ? clamp01((t - a) / (b - a)) : ramp(t, a, b));
  return r;
}
// The opinions at a fractional round, between two computed rounds.
function between(path: Vec[], r: number): Vec {
  const i = Math.min(path.length - 1, Math.floor(r + 1e-9)), f = r - i;
  return path[i]!.map((v, k) => (i + 1 < path.length && f > 1e-9 ? lerp(v, path[i + 1]![k]!, f) : v));
}
const roundOf = (path: Vec[], r: number) => path[Math.min(path.length - 1, Math.floor(r + 1e-9))]!;

const roundLabel = (say: Say, k: number) => say({ zh: `第 ${k} 轮`, en: `round ${k}` });

// ---- The cascade example --------------------------------------------------------
//
// The chapter's worked example as its figure draws it: one column per person
// with her private signal, the social belief she faces, her posterior and her
// action, and under it the probability that adopting is right on a line from 0
// to 1, with the social belief (a triangle) and the posterior of the person
// now deciding (a ring) on it. Every number comes from trace().

const CX = (k: number) => 650 + 128 * k;
const ROW = { num: 104, sig: 150, pub: 214, post: 258, act: 304 };
const SC = { x0: 650, x1: 1162, y: 470 };
const scx = (v: number) => SC.x0 + v * (SC.x1 - SC.x0);

interface Shown { sig: number; pub: number; post: number; act: number }
interface CascadeFrame {
  base: number; people: Shown[];
  pubV: number; pubOn: number; postV: number; postOn: number; postTone: Tone;
  ghost: number; bracketTo: number; bracketOn: number; truth: number;
}

function cascadeView(g: Group, say: Say) {
  const steps: Step[] = trace(EXAMPLE.signals, EXAMPLE.q, "coin");
  const right: Action = EXAMPLE.v === 1 ? "A" : "R";
  const base = g.group();
  const rowLabel = (y: number, t: Tr) => base.text(L, y, say(t), { size: 17, tone: "ink3" });
  rowLabel(ROW.num, { zh: "人", en: "person" });
  rowLabel(ROW.sig + 6, { zh: "私人信号", en: "private signal" });
  rowLabel(ROW.pub + 1, { zh: "公共信念", en: "social belief" });
  rowLabel(ROW.post + 1, { zh: "后验", en: "posterior" });
  rowLabel(ROW.act + 6, { zh: "行动", en: "action" });
  const people = steps.map((s, k) => {
    const x = CX(k);
    base.text(x, ROW.num, String(k + 1), { size: 20, weight: 700, anchor: "middle" });
    const sig = g.group();
    sig.rect(x - 18, ROW.sig - 18, 36, 36, { fill: "paper", stroke: sigTone(s.signal), sw: 2.6, r: 5 });
    sig.text(x, ROW.sig + 7, s.signal, { size: 20, weight: 700, anchor: "middle" });
    const pub = g.text(x, ROW.pub, f3(s.publicBefore), { size: 19, tone: "ink2", anchor: "middle" });
    const post = g.text(x, ROW.post, f3(s.posterior), { size: 19, anchor: "middle" });
    const act = g.group();
    act.circle(x, ROW.act, 19, { fill: actTone(s.action), stroke: "none", sw: 0 });
    act.text(x, ROW.act + 6, actName(say, s.action), { size: 17, weight: 700, tone: "paper", anchor: "middle" });
    // a dashed ring in the truth's tone around an action that is right (none in this example)
    const ring = g.circle(x, ROW.act, 24, { fill: "none", stroke: "truth", sw: 2, dash: "5 3" });
    return { s, sig, pub, post, act, ring };
  });

  // The line from 0 to 1: rejecting is the better choice left of 1/2, adopting right of it.
  const half = (SC.x1 - SC.x0) / 2;
  base.rect(SC.x0, SC.y - 8, half, 16, { fill: "bSoft", stroke: "none", sw: 0 });
  base.rect(scx(0.5), SC.y - 8, half, 16, { fill: "aSoft", stroke: "none", sw: 0 });
  base.line(scx(0.5), SC.y - 14, scx(0.5), SC.y + 14, { stroke: "ink2", sw: 1.6 });
  base.text(SC.x0, SC.y + 32, "0", { size: 16, tone: "ink3", anchor: "middle" });
  base.text(scx(0.5), SC.y + 32, "1/2", { size: 16, tone: "ink3", anchor: "middle" });
  base.text(SC.x1, SC.y + 32, "1", { size: 16, tone: "ink3", anchor: "middle" });
  base.text(scx(0.25), SC.y + 32, say({ zh: "拒绝", en: "reject" }), { size: 16, weight: 600, tone: "b", anchor: "middle" });
  base.text(scx(0.75), SC.y + 32, say({ zh: "采纳", en: "adopt" }), { size: 16, weight: 600, tone: "a", anchor: "middle" });
  base.text(scx(0.5), SC.y + 94, say({ zh: "采纳是对的概率", en: "probability that adopting is right" }), { size: 16, tone: "ink2", anchor: "middle" });
  const pubMark = g.group();
  pubMark.path(`M-9 ${SC.y - 27}L9 ${SC.y - 27}L0 ${SC.y - 12}Z`, { fill: "ink", stroke: "none", sw: 0 });
  pubMark.text(0, SC.y - 35, say({ zh: "公共信念", en: "social belief" }), { size: 16, weight: 600, anchor: "middle" });
  const postMark = g.group();
  const postRing = postMark.circle(0, SC.y, 9, { fill: "paper", stroke: "a", sw: 3 });
  postMark.text(0, SC.y + 60, say({ zh: "后验", en: "posterior" }), { size: 16, weight: 600, anchor: "middle" });

  const ghost = g.text(CX(1), 352, say({ zh: "若得 L：无差异，掷硬币", en: "with L: indifferent, a coin toss" }), { size: 16, tone: "ink2", anchor: "middle" });
  const bracket = g.path("M0 0", { stroke: "point", sw: 1.8, fill: "none" });
  const bracketText = g.text(0, 356, say({ zh: "采纳级联", en: "up cascade" }), { size: 16, weight: 600, tone: "point", anchor: "middle" });
  const truth = g.text(L, 624, say(right === "R" ? { zh: "正确的选择：拒绝", en: "the right choice: reject" } : { zh: "正确的选择：采纳", en: "the right choice: adopt" }), { size: 17, weight: 600, tone: "truth" });

  return {
    steps,
    frame(o: CascadeFrame) {
      base.show(o.base);
      people.forEach((p, k) => {
        const v = o.people[k]!;
        p.sig.show(v.sig); p.pub.show(v.pub); p.post.show(v.post); p.act.show(v.act);
        p.ring.show(p.s.action === right ? v.act : 0);
      });
      pubMark.show(o.pubOn).shift(scx(o.pubV), 0);
      postMark.show(o.postOn).shift(scx(o.postV), 0);
      postRing.stroke(o.postTone);
      ghost.show(o.ghost);
      const a = CX(2) - 28, b = CX(Math.max(2, o.bracketTo)) + 28;
      bracket.el.setAttribute("d", `M${a} 322V330H${b}V322`);
      bracket.show(o.bracketTo >= 2 ? o.bracketOn : 0);
      bracketText.show(o.bracketTo >= 2 ? o.bracketOn : 0).shift((a + b) / 2, 0);
      truth.show(o.truth);
    },
  };
}

// ---- The four-person network ----------------------------------------------------
//
// The chapter's example as its figure places it: person 1 in the middle, linked
// to everyone; 2 and 3 linked. A circle's area grows with influence when asked.

const POS4: Array<[number, number]> = [[0.5, 0.45], [0.12, 0.12], [0.88, 0.12], [0.5, 0.92]];

function network4(g: Group, box: { x: number; y: number; w: number; h: number }) {
  const at = POS4.map(([u, v]): [number, number] => [box.x + u * box.w, box.y + v * box.h]);
  for (const [i, j] of EXAMPLE_EDGES) g.line(at[i]![0], at[i]![1], at[j]![0], at[j]![1], { stroke: "ink3", sw: 1.8 });
  const nodes = at.map(([x, y], k) => {
    const c = g.circle(x, y, 24, { fill: "panel", stroke: k === 0 ? "ink" : "ink2", sw: k === 0 ? 2.4 : 1.6 });
    const n = g.text(x, y + 7, String(k + 1), { size: 20, weight: 700, anchor: "middle" });
    const s = g.text(x, y + 18, "", { size: 15, tone: "ink2", anchor: "middle" });
    // The value beside the node: to the right of 1 and 4, above 2 and 3.
    const above = k === 1 || k === 2;
    const val = g.text(above ? x : x, above ? y : y + 7, "", { size: 19, weight: 600, anchor: above ? "middle" : "start" });
    return { x, y, c, n, s, val, above };
  });
  return {
    frame(o: { values: string[]; radii: number[]; shares?: string[]; shareOn?: number }) {
      nodes.forEach((d, k) => {
        const r = o.radii[k]!;
        d.c.el.setAttribute("r", r.toFixed(2));
        const on = o.shareOn ?? 0;
        d.n.shift(0, -11 * on);
        d.s.set(o.shares?.[k] ?? "").show(on);
        d.val.set(o.values[k]!);
        if (d.above) d.val.shift(0, -r - 12); else d.val.shift(r + 10, 0);
      });
    },
  };
}

// ---- Asch and its replication, as the chapter reports them (sec-si-asch) -----------
// No simulation computes these; they are the chapter's own numbers.
const ASCH = [
  { label: { zh: "Asch 1955 年", en: "Asch, 1955" }, rate: 36.8 },
  { label: { zh: "2021 年，没有额外报酬", en: "2021, no extra pay" }, rate: 33 },
  { label: { zh: "2021 年，每答对一次多得 1 瑞士法郎", en: "2021, an extra 1 Swiss franc per correct answer" }, rate: 25 },
];

export default film({
  chapter: "ch16",
  scenes: [
    // ---- 1. Conformity ------------------------------------------------------------
    {
      sec: "sec-si-asch",
      head: { zh: "约三分之一跟随错误的多数", en: "A third follow a wrong majority" },
      text: {
        zh: "Asch 的实验：从三条线中找出与标准线等长的一条。几名助手当众给出同一个错误答案，真被试在倒数第二名助手之后回答。面对意见相同的多数，个人的回答向多数靠拢，这叫从众。",
        en: "Asch's experiments: pick, out of three lines, the one as long as a standard line. Several confederates give the same wrong answer aloud, and the real subject answers after the next-to-last of them. Facing a unanimous majority, an individual's answers move toward the majority: this is conformity.",
      },
      seconds: 23,
      draw(g, say) {
        // The task: a standard line and three to compare with it; the second matches.
        const base = 262;
        const task = g.group();
        task.line(560, base - 130, 560, base, { stroke: "ink", sw: 5 });
        task.text(560, base + 28, say({ zh: "标准线", en: "standard line" }), { size: 17, tone: "ink2", anchor: "middle" });
        const lens = [100, 130, 165];
        const lines = lens.map((h, i) => {
          const lg = g.group(), x = 680 + 80 * i;
          lg.line(x, base - h, x, base, { stroke: "ink", sw: 5 });
          lg.text(x, base + 28, String(i + 1), { size: 19, weight: 700, anchor: "middle" });
          return lg;
        });
        const match = g.rect(738, base - 146, 44, 186, { fill: "none", stroke: "truth", sw: 2, dash: "5 3", r: 8 });
        const matchText = g.text(872, base - 64, say({ zh: "等长的是 2", en: "2 matches" }), { size: 17, weight: 600, tone: "truth" });
        // Six seats; the real subject is the second to last to answer.
        const xs = [570, 690, 810, 930, 1050, 1170], SUBJECT = 4, sy = 392;
        const seats = xs.map((x, i) => g.circle(x, sy, 22, i === SUBJECT ? { fill: "paper", stroke: "ink", sw: 2.4 } : { fill: "panel", stroke: "ink3", sw: 1.6 }));
        const helper = g.text(xs[0]!, sy + 46, say({ zh: "助手", en: "confederate" }), { size: 17, tone: "ink2", anchor: "middle" });
        const subject = g.text(xs[SUBJECT]!, sy + 46, say({ zh: "真被试", en: "real subject" }), { size: 17, weight: 600, anchor: "middle" });
        const answers = xs.map((x, i) => g.chip(x - 15, sy - 66, i === SUBJECT ? "?" : "1", i === SUBJECT ? "ink3" : "ink2", 30));
        const order = [0, 1, 2, 3, 5]; // the helpers in turn; the subject's turn comes before the last
        // The error rates in the critical trials.
        const title = g.text(L, 480, say({ zh: "关键试次的平均错误率", en: "mean error rate in the critical trials" }), { size: 17, weight: 600, tone: "ink2" });
        const K = 14; // px per percentage point
        const rows = ASCH.map((d, i) => {
          const y = 512 + 47 * i;
          const label = g.text(L, y, say(d.label), { size: 16, tone: "ink2" });
          const bar = g.rect(L, y + 7, d.rate * K, 16, { fill: "ink3", stroke: "none", sw: 0, r: 2 });
          const val = g.text(L + d.rate * K + 10, y + 21, `${num(d.rate, 1)}%`, { size: 17, weight: 700 });
          return { label, bar, val, y };
        });
        return (t) => {
          task.show(ramp(t, 0.2, 0.7));
          lines.forEach((l, i) => l.show(stagger(t, 0.6, 0.3, i)));
          match.show(ramp(t, 1.8, 2.2)); matchText.show(ramp(t, 1.9, 2.3));
          seats.forEach((s, i) => s.show(stagger(t, 2.6, 0.08, i, 0.4)));
          helper.show(ramp(t, 3, 3.4)); subject.show(ramp(t, 3, 3.4));
          // Each helper answers "1" in turn; the subject's turn shows a question mark.
          order.forEach((i, k) => answers[i]!.show(ramp(t, 4 + 0.7 * k + (i === 5 ? 1.4 : 0), 4.3 + 0.7 * k + (i === 5 ? 1.4 : 0))));
          answers[SUBJECT]!.show(ramp(t, 6.8, 7.1));
          seats[SUBJECT]!.stroke("ink", 2.4 + 1.6 * window01(t, 6.8, 9.2, 0.3));
          title.show(ramp(t, 9.8, 10.3));
          rows.forEach((r, i) => {
            const v = ramp(t, 10.4 + 1.2 * i, 11.4 + 1.2 * i);
            r.label.show(ramp(t, 10.2 + 1.2 * i, 10.6 + 1.2 * i));
            r.bar.show(v > 0 ? 1 : 0).stretch(Math.max(0.001, v), 1, L, r.y + 7);
            r.val.show(clamp01((v - 0.6) * 2.5));
          });
        };
      },
    },

    // ---- 2. The cascade example, persons 1 and 2 -------------------------------------
    {
      sec: "sec-si-cascade",
      head: { zh: "看得到行动，看不到信号", en: "Actions are seen, signals not" },
      text: {
        zh: "一列人依次决定采纳还是拒绝，每人私下得到信号 H 或 L，准确率 q = 0.7。只凭前人行动算出的采纳正确的概率叫公共信念；加上自己的信号，后验大于 1/2 就采纳。第 1、2 人都得 H，都采纳。",
        en: "A line of people decide in turn to adopt or reject, each with a private signal, H or L, of accuracy q = 0.7. The probability that adopting is right, computed only from the actions of those ahead, is the social belief; with her own signal added, she adopts if her posterior is above 1/2. Persons 1 and 2 get H and adopt.",
      },
      seconds: 22.5,
      draw(g, say) {
        const v = cascadeView(g, say);
        const st = v.steps;
        const A = [3.2, 11]; // when persons 1 and 2 decide
        const none: Shown = { sig: 0, pub: 0, post: 0, act: 0 };
        const shown = (t: number, a: number): Shown => ({ sig: ramp(t, a, a + 0.4), pub: ramp(t, a, a + 0.4), post: ramp(t, a + 2.2, a + 2.6), act: ramp(t, a + 2.8, a + 3.2) });
        return (t) => {
          const cur = t < A[1]! + 0.6 ? 0 : 1, a = A[cur]!, s = st[cur]!;
          v.frame({
            base: ramp(t, 0.2, 0.7),
            people: [shown(t, A[0]!), shown(t, A[1]!), none, none, none],
            // After person 1 adopts, an onlooker reads her signal from her action.
            pubV: lerp(st[0]!.publicBefore, st[0]!.publicAfter, ramp(t, A[0]! + 4.6, A[0]! + 5.8)), pubOn: ramp(t, 0.9, 1.3),
            postV: lerp(s.publicBefore, s.posterior, ramp(t, a + 1, a + 2.2)), postOn: ramp(t, A[0]! + 0.5, A[0]! + 0.9), postTone: sigTone(s.signal),
            ghost: 0, bracketTo: -1, bracketOn: 0, truth: ramp(t, 1.4, 1.9),
          });
        };
      },
    },

    // ---- 3. The cascade example, persons 3 to 5 --------------------------------------
    {
      sec: "sec-si-cascade",
      head: { zh: "第 3 人起进入采纳级联", en: "From person 3 on, an up cascade" },
      text: {
        zh: "第 2 人若得 L 会掷硬币，她的采纳只让公共信念升到 0.753。第 3 人得 L，后验 0.567 仍大于 1/2，信号是什么她都采纳：采纳级联开始。此后的行动不透露信号，公共信念不变。五个信号三个指向拒绝，五人全都采纳。",
        en: "With L, person 2 would have tossed a coin, so her adoption raises the social belief only to 0.753. Person 3 gets L, and her posterior 0.567 is still above 1/2: she adopts whatever her signal, and an up cascade starts. Later actions reveal no signals, and the social belief stays put. Three of the five signals point to reject; all five adopt.",
      },
      seconds: 25,
      draw(g, say) {
        const v = cascadeView(g, say);
        const st = v.steps;
        const all: Shown = { sig: 1, pub: 1, post: 1, act: 1 };
        // Persons 3, 4 and 5 decide at these times; the first slowly, the others quickly.
        const A = [7, 13, 16.2];
        const slide = [[7.5, 8.7], [13.3, 14.1], [16.5, 17.3]];
        return (t) => {
          const p3: Shown = { sig: ramp(t, A[0]!, A[0]! + 0.4), pub: ramp(t, 3.8, 4.2), post: ramp(t, 8.7, 9.1), act: ramp(t, 9.3, 9.7) };
          const quick = (a: number): Shown => ({ sig: ramp(t, a, a + 0.3), pub: ramp(t, a, a + 0.3), post: ramp(t, a + 1.1, a + 1.4), act: ramp(t, a + 1.5, a + 1.8) });
          const j = t < A[0]! + 0.4 ? 1 : t < A[1]! + 0.2 ? 2 : t < A[2]! + 0.2 ? 3 : 4;
          const s = st[j]!;
          const postV = j === 1 ? s.posterior : lerp(s.publicBefore, s.posterior, ramp(t, slide[j - 2]![0]!, slide[j - 2]![1]!));
          const to = t >= A[2]! + 2 ? 4 : t >= A[1]! + 2 ? 3 : t >= 10 ? 2 : -1;
          v.frame({
            base: 1, people: [all, all, p3, quick(A[1]!), quick(A[2]!)],
            pubV: lerp(st[1]!.publicBefore, st[1]!.publicAfter, ramp(t, 2.4, 3.6)), pubOn: 1,
            postV, postOn: 1, postTone: sigTone(s.signal),
            ghost: window01(t, 0.6, 6.4, 0.4), bracketTo: to, bracketOn: ramp(t, 10, 10.4), truth: 1,
          });
        };
      },
    },

    // ---- 4. The probability of a wrong cascade ---------------------------------------
    {
      sec: "sec-si-cascade",
      head: { zh: "长队伍约四分之一陷入错误级联", en: "One long line in four goes wrong" },
      text: {
        zh: "前面采纳与拒绝的人数相差 2 时级联开始，没有新的公开信息就不会结束。准确率都是 q、无差异时掷硬币，错误级联的概率在 q = 0.7 时是 0.247，q 越高越低；无差异时跟随自己的信号，是 0.155。",
        en: "A cascade starts once the adoptions and rejections ahead differ by 2, and without new public information it never ends. With the same accuracy q for all and a coin toss when indifferent, a long line ends in the wrong cascade with probability 0.247 at q = 0.7, lower as q rises; if the indifferent follow their own signal, 0.155.",
      },
      seconds: 23,
      draw(g, say) {
        const axes = g.group();
        const p = axes.plot({
          x: 610, y: 124, w: 540, h: 420, xr: [0.5, 1], yr: [0, 0.5],
          xticks: [0.5, 0.6, 0.7, 0.8, 0.9, 1], yticks: [0, 0.25, 0.5], fx: String, fy: String,
          xlabel: say({ zh: "私人信号的准确率 q", en: "accuracy of a private signal q" }),
          ylabel: say({ zh: "长队伍陷入错误级联的概率", en: "probability that a long line ends in the wrong cascade" }),
        });
        const qs = Array.from({ length: 125 }, (_, k) => 0.502 + 0.004 * k);
        const coin = p.curve(qs.map((q): [number, number] => [q, wrongCascadeLimit(q, "coin")]), { stroke: "ink", sw: 2.6 });
        const own = p.curve(qs.map((q): [number, number] => [q, wrongCascadeLimit(q, "own")]), { stroke: "ink2", sw: 2.2, dash: "7 5" });
        // The legend, in the empty corner at the top right.
        const leg = g.group();
        leg.text(915, 150, say({ zh: "无差异时：", en: "if indifferent:" }), { size: 16, tone: "ink2" });
        leg.line(915, 172, 955, 172, { stroke: "ink", sw: 2.6 });
        leg.text(965, 178, say({ zh: "掷硬币（1992）", en: "coin (1992)" }), { size: 16 });
        leg.line(915, 200, 955, 200, { stroke: "ink2", sw: 2.2, dash: "7 5" });
        leg.text(965, 206, say({ zh: "跟随自己的信号（2024）", en: "own signal (2024)" }), { size: 16 });
        const marker = g.line(0, 0, 0, 0, { stroke: "ink3", sw: 1.4, dash: "4 4" }); // from the axis up to the upper curve
        const dc = g.circle(0, 0, 6, { fill: "ink", stroke: "paper", sw: 1.5 });
        const dn = g.circle(0, 0, 6, { fill: "paper", stroke: "ink2", sw: 2.4 });
        const vc = g.text(0, 0, "", { size: 18, weight: 700 });
        const vn = g.text(0, 0, "", { size: 18, weight: 600, tone: "ink2", anchor: "end" });
        const q0 = EXAMPLE.q;
        return (t) => {
          axes.show(ramp(t, 0.2, 0.7));
          coin.show(t >= 1 ? 1 : 0).draw(ramp(t, 1, 3.6));
          own.show(t >= 2.6 ? 1 : 0).draw(ramp(t, 2.6, 5.2));
          leg.show(ramp(t, 3.6, 4.1));
          // The marker starts at the example's q, visits 0.6 and 0.85, and comes back.
          const q = t < 7 ? q0 : t < 9.5 ? lerp(q0, 0.6, ramp(t, 7, 8.6)) : t < 14 ? lerp(0.6, 0.85, ramp(t, 9.5, 13)) : lerp(0.85, q0, ramp(t, 14, 16));
          const on = ramp(t, 5.8, 6.3);
          const yc = wrongCascadeLimit(q, "coin"), yn = wrongCascadeLimit(q, "own");
          for (const [k, v] of [["x1", p.px(q)], ["x2", p.px(q)], ["y1", p.py(0)], ["y2", p.py(yc)]] as const) marker.el.setAttribute(k, v.toFixed(2));
          marker.show(on);
          dc.show(on).shift(p.px(q), p.py(yc));
          dn.show(on).shift(p.px(q), p.py(yn));
          vc.set(f3(yc)).show(on).shift(p.px(q) + 12, p.py(yc) - 8);
          vn.set(f3(yn)).show(on).shift(p.px(q) - 12, Math.min(p.py(yn) + 24, p.py(0) - 8));
        };
      },
    },

    // ---- 5. A public signal breaks the cascade ---------------------------------------
    {
      sec: "sec-si-cascade",
      head: { zh: "弱的公开信号就能打破级联", en: "A weak public signal can break it" },
      text: {
        zh: "第 3 人行动前公开一个准确率为 q′ 的 L 信号。q′ 高于 0.567，她又按信号行动，级联被打破，而私人信号的准确率是 0.7。q′ 超过 0.877，公开的 L 单独就让她拒绝。无差异时若跟随自己的信号，q′ 要达到 0.7。",
        en: "Before person 3 acts, an L signal of accuracy q′ is made public. Above 0.567 she again acts on her own signal and the cascade is broken, though a private signal's accuracy is 0.7. Above 0.877 the public L alone makes her reject. If the indifferent follow their own signal, q′ must reach 0.7.",
      },
      seconds: 23.5,
      draw(g, say) {
        const q = EXAMPLE.q;
        // The public ratio after two adoptions under the coin rule (119/39), and person 3's
        // posterior when a public L of accuracy q2 is added to it and to her own signal.
        const lam = updateLambda(updateLambda(1, q, "coin", "A"), q, "coin", "A");
        const post = (q2: number, s: Signal) => prob(lam * ((1 - q2) / q2) * (s === "H" ? q / (1 - q) : (1 - q) / q));
        const lo = breakThreshold(q, "coin"); // 0.567: below it her L still adopts
        const hi = 1 / (1 + (1 - q) / (q * lam)); // 0.877: above it her H rejects as well
        const act = (v: number): Action => (v > 0.5 ? "A" : "R");
        const top = g.group();
        top.text(L, 104, say({ zh: "第 3 人的信号、行动与后验", en: "person 3: signal, action, posterior" }), { size: 17, weight: 600, tone: "ink2" });
        const S0 = 660, S1 = 1160, sx = (v: number) => S0 + v * (S1 - S0);
        const rows = (["H", "L"] as Signal[]).map((s, i) => {
          const y = 168 + 84 * i;
          top.rect(L, y - 18, 36, 36, { fill: "paper", stroke: sigTone(s), sw: 2.6, r: 5 });
          top.text(L + 18, y + 7, s, { size: 20, weight: 700, anchor: "middle" });
          top.arrow(L + 46, y, 570, y, { stroke: "ink3", sw: 1.6, head: 8 });
          top.rect(S0, y - 8, (S1 - S0) / 2, 16, { fill: "bSoft", stroke: "none", sw: 0 });
          top.rect(sx(0.5), y - 8, (S1 - S0) / 2, 16, { fill: "aSoft", stroke: "none", sw: 0 });
          top.line(sx(0.5), y - 14, sx(0.5), y + 14, { stroke: "ink2", sw: 1.6 });
          const disc = g.circle(596, y, 19, { fill: "a", stroke: "none", sw: 0 });
          const dl = g.text(596, y + 6, "", { size: 17, weight: 700, tone: "paper", anchor: "middle" });
          const m = g.circle(0, y, 9, { fill: "paper", stroke: sigTone(s), sw: 3 });
          const mv = g.text(0, y - 20, "", { size: 17, weight: 600, anchor: "middle" });
          return { s, disc, dl, m, mv };
        });
        top.text(S0, 302, "0", { size: 15, tone: "ink3", anchor: "middle" });
        top.text(sx(0.5), 302, "1/2", { size: 15, tone: "ink3", anchor: "middle" });
        top.text(S1, 302, "1", { size: 15, tone: "ink3", anchor: "middle" });
        // The public signal's accuracy, from 0.5 (no information) to 1, in three zones.
        const ax = g.group();
        const qx = (v: number) => S0 + (v - 0.5) * 2 * (S1 - S0);
        const zones: Array<[number, number, Tone, Tr]> = [
          [0.5, lo, "aSoft", { zh: "级联继续", en: "holds" }],
          [lo, hi, "panel", { zh: "级联被打破", en: "cascade broken" }],
          [hi, 1, "bSoft", { zh: "总是拒绝", en: "always rejects" }],
        ];
        for (const [a, b, tone, label] of zones) {
          ax.rect(qx(a), 404, qx(b) - qx(a), 34, { fill: tone, stroke: "rule", sw: 1 });
          ax.text((qx(a) + qx(b)) / 2, 427, say(label), { size: 15, weight: 600, tone: "ink2", anchor: "middle" });
        }
        ax.line(S0, 452, S1, 452, { stroke: "ink3", sw: 1.4 });
        for (const v of [0.5, lo, q, hi, 1]) {
          ax.line(qx(v), 446, qx(v), 458, { stroke: "ink3", sw: 1.4 });
          ax.text(qx(v), 476, v === 0.5 || v === 1 ? String(v) : f3(v).replace(/0+$/, ""), { size: 15, tone: "ink2", anchor: "middle" });
        }
        ax.text(qx(q), 497, say({ zh: "私人信号", en: "private signal" }), { size: 15, tone: "ink3", anchor: "middle" });
        ax.text((S0 + S1) / 2, 534, say({ zh: "公开的 L 信号的准确率 q′", en: "accuracy q′ of the public L" }), { size: 16, tone: "ink2", anchor: "middle" });
        const knob = g.circle(0, 452, 9, { fill: "ink", stroke: "paper", sw: 2 });
        const knobText = g.text(0, 392, "", { size: 17, weight: 700, anchor: "middle" });
        return (t) => {
          top.show(ramp(t, 0.2, 0.8));
          ax.show(ramp(t, 1.2, 1.8));
          // q′ starts uninformative, rises to 0.95, and settles at the private signal's 0.7.
          const q2 = t < 4 ? 0.5 : t < 13 ? lerp(0.5, 0.95, ramp(t, 4, 12.4)) : lerp(0.95, q, ramp(t, 13.4, 16));
          rows.forEach((r) => {
            const v = post(q2, r.s), a = act(v);
            r.disc.fill(actTone(a)).show(ramp(t, 0.6, 1));
            r.dl.set(actName(say, a)).show(ramp(t, 0.6, 1));
            r.m.show(ramp(t, 0.6, 1)).shift(sx(v), 0);
            r.mv.set(f3(v)).show(ramp(t, 0.6, 1)).shift(sx(v), 0);
          });
          knob.show(ramp(t, 2, 2.4)).shift(qx(q2), 0);
          knobText.set(`q′ = ${q2.toFixed(2)}`).show(ramp(t, 2, 2.4)).shift(qx(q2), 0);
        };
      },
    },

    // ---- 6. Repeated averaging -------------------------------------------------------
    {
      sec: "sec-si-degroot",
      head: { zh: "反复取平均，停在 10.25", en: "Averaging settles at 10.25" },
      text: {
        zh: "其中四位维护者估计迁移的天数：6、12、9、18。人 1 与其余三人都交流，人 2 与人 3 也交流。每一轮，每人把数字换成自己和交流对象的平均。第 2 轮四个数已相差不到 2，最后都趋于 10.25，不是简单平均 11.25。",
        en: "Four of the maintainers estimate how many days a migration takes: 6, 12, 9, 18. Person 1 talks with all three others, and persons 2 and 3 also talk with each other. Each round, everyone replaces her number by the average of her own and those of the people she talks with. By round 2 the four are less than 2 apart; all tend to 10.25, not the plain average 11.25.",
      },
      seconds: 22,
      draw(g, say) {
        const ROUNDS = 12;
        const path = iterate(EXAMPLE_T, EXAMPLE_X0, ROUNDS);
        const limit = dot(influence(EXAMPLE_T), EXAMPLE_X0), avg = mean(EXAMPLE_X0);
        const netG = g.group();
        const net = network4(netG, { x: 520, y: 150, w: 260, h: 330 });
        const pg = g.group();
        const p = pg.plot({
          x: 880, y: 130, w: 310, h: 400, xr: [0, ROUNDS], yr: [5, 19], xticks: [0, 4, 8, 12], yticks: [6, 12, 18],
          xlabel: say({ zh: "轮次", en: "round" }), ylabel: say({ zh: "天数", en: "days" }),
        });
        const avgLine = p.hline(avg, { stroke: "ink3", sw: 1.4, dash: "2 4" });
        const limLine = p.hline(limit, { stroke: "ink", sw: 1.6, dash: "7 5" });
        const avgText = g.text(880 + 310, p.py(avg) - 7, say({ zh: `简单平均 ${num(avg)}`, en: `plain average ${num(avg)}` }), { size: 16, tone: "ink2", anchor: "end" });
        const limText = g.text(880 + 310, p.py(limit) + 20, say({ zh: `极限 ${num(limit)}`, en: `limit ${num(limit)}` }), { size: 16, weight: 700, anchor: "end" });
        const pts = EXAMPLE_X0.map((_, k) => path.map((x, r): [number, number] => [p.px(r), p.py(x[k]!)]));
        const lines = pts.map((_, k) => g.path("M0 0", { stroke: k === 0 ? "ink" : "ink2", sw: k === 0 ? 2.4 : 1.6, fill: "none" }));
        const counter = g.text(650, 570, "", { size: 22, weight: 700, anchor: "middle" });
        const segs: Array<[number, number, number, number]> = [[3, 4.2, 0, 1], [6.5, 7.7, 1, 2], [11, 17, 2, ROUNDS]];
        return (t) => {
          netG.show(ramp(t, 0.2, 0.8));
          pg.show(ramp(t, 0.6, 1.2));
          const r = roundAt(t, segs, t >= 11);
          const shown = roundOf(path, r);
          net.frame({ values: shown.map((v) => num(v)), radii: [24, 24, 24, 24] });
          lines.forEach((l, k) => { l.el.setAttribute("d", partial(pts[k]!, r)); l.show(ramp(t, 1, 1.4)); });
          counter.set(roundLabel(say, Math.floor(r + 1e-9))).show(ramp(t, 1, 1.4));
          limLine.show(ramp(t, 17.4, 17.9)); limText.show(ramp(t, 17.4, 17.9));
          avgLine.show(ramp(t, 18.4, 18.9)); avgText.show(ramp(t, 18.4, 18.9));
        };
      },
    },

    // ---- 7. Influence --------------------------------------------------------------
    {
      sec: "sec-si-degroot",
      head: { zh: "影响力：极限是加权平均", en: "Influence weights the limit" },
      text: {
        zh: "按影响力 s = (1/3, 1/4, 1/4, 1/6) 加权，四人意见的和逐轮不变，所以极限是 2 + 3 + 2.25 + 3 = 10.25。人 1 交流的人最多，影响力最大；起初报 18 的人 4 最小。网络强连通、非周期时，所有人都趋于这个加权平均。",
        en: "Weighted by the influence s = (1/3, 1/4, 1/4, 1/6), the four opinions keep the same sum from round to round, so the limit is 2 + 3 + 2.25 + 3 = 10.25. Person 1 talks with the most people and has the most influence; person 4, who started at 18, the least. On a strongly connected, aperiodic network, everyone tends to this weighted average.",
      },
      seconds: 21.5,
      draw(g, say) {
        const ROUNDS = 12;
        const path = iterate(EXAMPLE_T, EXAMPLE_X0, ROUNDS);
        const s = influence(EXAMPLE_T), sMax = Math.max(...s);
        const limit = dot(s, EXAMPLE_X0), avg = mean(EXAMPLE_X0);
        const big = s.map((v) => 50 * Math.sqrt(v / sMax)); // area in proportion to influence
        const netG = g.group();
        const net = network4(netG, { x: 640, y: 130, w: 300, h: 260 });
        // The weighted sum as a bar of four pieces, s_i x_i(t), whose total does not move.
        const X0 = 610, K = 52, Y = 520, H = 40;
        const bar = g.group();
        bar.text(L, Y + 27, say({ zh: "加权和", en: "weighted sum" }), { size: 17, tone: "ink2" });
        const pieces = s.map(() => bar.rect(X0, Y, 10, H, { fill: "panel", stroke: "ink2", sw: 1.4 }));
        const who = s.map((_, k) => bar.text(X0, Y - 10, String(k + 1), { size: 16, weight: 700, tone: "ink3", anchor: "middle" }));
        const part = s.map(() => bar.text(X0, Y + 27, "", { size: 16, anchor: "middle" }));
        bar.line(X0 + K * limit, Y - 30, X0 + K * limit, Y + H + 12, { stroke: "ink", sw: 2.2 });
        bar.text(X0 + K * limit, Y - 36, num(limit), { size: 18, weight: 700, anchor: "middle" });
        const avgG = g.group();
        avgG.line(X0 + K * avg, Y - 12, X0 + K * avg, Y + H + 12, { stroke: "ink3", sw: 1.6, dash: "2 4" });
        avgG.text(L + 728, Y + H + 38, say({ zh: `简单平均 ${num(avg)}`, en: `plain average ${num(avg)}` }), { size: 16, tone: "ink2", anchor: "end" });
        const counter = g.text(L + 728, 110, "", { size: 20, weight: 700, anchor: "end" });
        const segs: Array<[number, number, number, number]> = [[6.5, 7.7, 0, 1], [9.7, 10.9, 1, 2], [12.9, 16.9, 2, ROUNDS]];
        // The pieces carry their values while a round is held: exact at rounds 0 to 2, rounded at the end.
        const held = (t: number) => Math.max(window01(t, 4.6, 6.5, 0.3), window01(t, 7.9, 9.7, 0.3), window01(t, 11.1, 12.9, 0.3), ramp(t, 17.1, 17.5));
        return (t) => {
          netG.show(ramp(t, 0.2, 0.8));
          const grow = ramp(t, 1.2, 2.8);
          const r = roundAt(t, segs, t >= 12.9);
          const x = between(path, r), shown = roundOf(path, r);
          net.frame({ values: shown.map((v) => num(v)), radii: big.map((b) => lerp(24, b, grow)), shares: s.map(frac), shareOn: ramp(t, 2.8, 3.3) });
          bar.show(ramp(t, 4, 4.6));
          avgG.show(ramp(t, 6, 6.5));
          let at = X0;
          const h = held(t), d = r > 2.5 ? 2 : 4;
          s.forEach((w, k) => {
            const len = K * w * x[k]!;
            pieces[k]!.el.setAttribute("x", at.toFixed(2));
            pieces[k]!.el.setAttribute("width", len.toFixed(2));
            who[k]!.shift(at + len / 2 - X0, 0);
            part[k]!.set(num(w * x[k]!, d)).show(h).shift(at + len / 2 - X0, 0);
            at += len;
          });
          counter.set(roundLabel(say, Math.floor(r + 1e-9))).show(ramp(t, 4, 4.6));
        };
      },
    },

    // ---- 8. Wise networks ------------------------------------------------------------
    {
      sec: "sec-si-wise",
      head: { zh: "人多不够，影响力要分散", en: "Size alone is not enough" },
      text: {
        zh: "网络变大时，大家趋于的值若依概率趋于真值，网络序列叫明智。初始意见独立、以真值为均值、取值有界且方差有下界时，明智当且仅当最大的影响力趋于零。三族网络中只有环形明智。",
        en: "A sequence of growing networks is wise if everyone's limiting opinion tends to the true value in probability. If the initial opinions are independent, have the true value as their mean, take bounded values, and have variances bounded below, it is wise if and only if the largest influence tends to zero. Of three families, only the cycles are wise.",
      },
      seconds: 23,
      draw(g, say) {
        // Influence in the chapter's three families: in a ring and a star with equal weights it is
        // each one's share of the degrees (self included); in Golub and Jackson's Example 3
        // (delta = 0.2, eta = 0.6) the centre keeps 2/3 and the rest share what is left.
        const byDegree = (n: number, edges: Array<[number, number]>) => { const d = degrees(n, edges); const sum = d.reduce((a, b) => a + b, 0); return d.map((v) => v / sum); };
        const leader = (n: number) => { const c = gjExample3Centre(0.2, 0.6); return [c, ...Array.from({ length: n - 1 }, () => (1 - c) / (n - 1))]; };
        const fams = [
          { s: (n: number) => byDegree(n, ringEdges(n)), label: { zh: "环形：每人 1/n", en: "cycle: 1/n each" }, kind: "ring" },
          { s: (n: number) => byDegree(n, starEdges(n)), label: { zh: "星形：中心趋于 1/3", en: "star: center → 1/3" }, kind: "star" },
          { s: leader, label: { zh: "一人被所有人倾听：她恒为 2/3", en: "one listened to by all: always 2/3" }, kind: "leader" },
        ];
        const lg = (n: number) => Math.log10(n);
        const pg = g.group();
        const p = pg.plot({
          x: 610, y: 130, w: 330, h: 370, xr: [lg(5), 3], yr: [0, 0.8], xticks: [lg(5), 1, 2, 3], yticks: [0, 0.2, 0.4, 0.6, 0.8],
          fx: (v) => String(Math.round(10 ** v)), fy: String,
          xlabel: say({ zh: "人数 n（对数刻度）", en: "people n (log scale)" }),
          ylabel: say({ zh: "极限的标准差（以 σ 为单位）", en: "standard deviation of the limit (in units of σ)" }),
        });
        const ns = [...new Set(Array.from({ length: 41 }, (_, i) => Math.round(5 * 200 ** (i / 40))))];
        const DOTS = [5, 10, 100, 1000];
        const series = fams.map((f) => {
          const pts = ns.map((n): [number, number] => [p.px(lg(n)), p.py(limitSd(f.s(n)))]);
          const line = g.path("M0 0", { stroke: f.kind === "ring" ? "ink" : "ink2", sw: f.kind === "ring" ? 2.6 : 2, fill: "none", dash: f.kind === "star" ? "7 5" : undefined });
          const dots = DOTS.map((n) => g.circle(p.px(lg(n)), p.py(limitSd(f.s(n))), 4.5, { fill: f.kind === "ring" ? "ink" : "ink2", stroke: "paper", sw: 1.5 }));
          const yEnd = p.py(limitSd(f.s(1000)));
          const lab = g.group();
          // A small picture of the family beside its name.
          const gx = 975, gy = yEnd - 4;
          const ang = (k: number) => (2 * Math.PI * k) / 6 - Math.PI / 2;
          if (f.kind === "ring") lab.circle(gx, gy, 12, { fill: "none", stroke: "ink3", sw: 1.4 });
          else for (let k = 0; k < 6; k++) lab.line(gx, gy, gx + 12 * Math.cos(ang(k)), gy + 12 * Math.sin(ang(k)), { stroke: "ink3", sw: 1.4 });
          for (let k = 0; k < 6; k++) lab.circle(gx + 12 * Math.cos(ang(k)), gy + 12 * Math.sin(ang(k)), 2.6, { fill: "ink2", stroke: "none", sw: 0 });
          if (f.kind !== "ring") lab.circle(gx, gy, f.kind === "leader" ? 6 : 3, { fill: "ink", stroke: "none", sw: 0 });
          lab.text(gx + 22, yEnd + 2, say(f.label), { size: 17, weight: f.kind === "ring" ? 700 : 400, width: 1216 - gx - 22, lh: 1.3 });
          return { pts, line, dots, lab };
        });
        const sweep = p.vline(lg(5), { stroke: "ink3", sw: 1.2, dash: "4 4" });
        const nText = g.text(0, 148, "", { size: 17, weight: 600 });
        return (t) => {
          pg.show(ramp(t, 0.2, 0.8));
          const v = ramp(t, 2.5, 13), cur = lg(5) + v * (3 - lg(5));
          const n = Math.round(10 ** cur);
          series.forEach((sr, i) => {
            const k = sr.pts.findIndex(([x]) => x > p.px(cur) + 1e-6);
            const idx = k < 0 ? sr.pts.length - 1 : k - 1 + (p.px(cur) - sr.pts[k - 1]![0]) / (sr.pts[k]![0] - sr.pts[k - 1]![0]);
            sr.line.el.setAttribute("d", partial(sr.pts, idx));
            sr.line.show(ramp(t, 1.4, 1.8));
            sr.dots.forEach((d, j) => d.show(cur >= lg(DOTS[j]!) - 1e-9 ? ramp(t, 1.4, 1.8) : 0));
            sr.lab.show(ramp(t, 13.4 + 0.8 * i, 13.9 + 0.8 * i));
          });
          const on = window01(t, 2, 13.6, 0.4);
          sweep.show(on).shift(p.px(cur) - p.px(lg(5)), 0);
          nText.set(`n = ${n}`).show(on).shift(p.px(cur) + 8, 0);
        };
      },
    },

    // ---- 9. An opinion leader against a ring -----------------------------------------
    {
      sec: "sec-si-wise",
      head: { zh: "意见领袖把结果拉向自己", en: "Pulled toward an opinion leader" },
      text: {
        zh: "五人估计 14、8、10、9、11 天。左边一人被所有人倾听，影响力 2/3；右边是环形，每人 1/5。左边停在 12.5，靠近她起初的 14；右边停在简单平均 10.4。初始估计独立、方差相同时，左边只相当于约 2.1 个独立估计的平均。",
        en: "Five people estimate 14, 8, 10, 9, and 11 days. On the left one is listened to by all, with influence 2/3; on the right a cycle, 1/5 each. The left comes to rest at 12.5, near her initial 14; the right at the plain average 10.4. With independent initial estimates of equal variance, the left is worth the average of only about 2.1 independent ones.",
      },
      seconds: 24,
      draw(g, say) {
        const ROUNDS = 12;
        const x0 = degrootStart({ net: "leader", w: 0, seed: 0 }); // the figure's start for its five-person networks
        const nets = [gjExample3(5, 0.2, 0.6), equalWeights(5, ringEdges(5))];
        const shares = nets.map(influence);
        const paths = nets.map((T) => iterate(T, x0, ROUNDS));
        const limits = shares.map((s) => dot(s, x0)), avg = mean(x0);
        const rad = (v: number) => Math.max(13, 40 * Math.sqrt(v / shares[0]![0]!));
        // Left: the centre and four corners; right: a pentagon.
        const pos = [
          [[650, 252], [545, 157], [755, 157], [755, 347], [545, 347]],
          Array.from({ length: 5 }, (_, k) => [1050 + 100 * Math.cos((2 * Math.PI * k) / 5 - Math.PI / 2), 258 + 100 * Math.sin((2 * Math.PI * k) / 5 - Math.PI / 2)]),
        ] as Array<Array<[number, number]>>;
        const edges = [[[0, 1], [0, 2], [0, 3], [0, 4]], ringEdges(5)] as Array<Array<[number, number]>>;
        const titles = [
          { zh: `一人被所有人倾听：影响力 ${frac(shares[0]![0]!)}`, en: `one listened to by all: ${frac(shares[0]![0]!)}` },
          { zh: `环形：每人 ${frac(shares[1]![0]!)}`, en: `cycle: ${frac(shares[1]![0]!)} each` },
        ];
        const views = nets.map((_, w) => {
          const vg = g.group();
          const cx = w === 0 ? 650 : 1050;
          vg.text(cx, 86, say(titles[w]!), { size: 17, weight: 600, anchor: "middle" });
          for (const [i, j] of edges[w]!) vg.line(pos[w]![i]![0], pos[w]![i]![1], pos[w]![j]![0], pos[w]![j]![1], { stroke: "ink3", sw: 1.8 });
          const vals = pos[w]!.map(([x, y], k) => {
            const r = rad(shares[w]![k]!);
            vg.circle(x, y, r, { fill: "panel", stroke: k === 0 ? "ink" : "ink2", sw: k === 0 ? 2.4 : 1.6 });
            // the value outside the circle, on the side away from the centre of the drawing
            const dx = x - cx, dy = y - (w === 0 ? 252 : 258);
            if (Math.abs(dx) < 1 && w === 1) return vg.text(x, y - r - 9, "", { size: 17, anchor: "middle" });
            if (k === 0 && w === 0) return vg.text(x + r + 10, y + 6, "", { size: 17, weight: 700 });
            if (w === 1 && dy > 0) return vg.text(x, y + r + 22, "", { size: 17, anchor: "middle" });
            return vg.text(dx < 0 ? x - r - 8 : x + r + 8, y + 6, "", { size: 17, anchor: dx < 0 ? "end" : "start" });
          });
          return { vg, vals };
        });
        // Both runs on one line of days: the five opinions of each network drawn together.
        const D0 = 7, D1 = 15, X0 = 610, X1 = 1180, dx = (v: number) => X0 + ((v - D0) / (D1 - D0)) * (X1 - X0);
        const RY = [484, 562];
        const lineG = g.group();
        RY.forEach((y, w) => {
          lineG.line(X0, y, X1, y, { stroke: "rule", sw: 1.4 });
          lineG.text(L, y + 6, say(w === 0 ? { zh: "一人被倾听", en: "one listened to" } : { zh: "环形", en: "cycle" }), { size: 17, tone: "ink2" });
        });
        for (const v of [8, 10, 12, 14]) {
          lineG.line(dx(v), RY[1]! + 20, dx(v), RY[1]! + 28, { stroke: "ink3", sw: 1.2 });
          lineG.text(dx(v), RY[1]! + 48, String(v), { size: 15, tone: "ink3", anchor: "middle" });
        }
        const avgG = g.group();
        avgG.line(dx(avg), RY[0]! - 26, dx(avg), RY[1]! + 18, { stroke: "ink3", sw: 1.6, dash: "2 4" });
        avgG.text(dx(avg), RY[0]! - 34, say({ zh: `简单平均 ${num(avg, 1)}`, en: `plain average ${num(avg, 1)}` }), { size: 16, tone: "ink2", anchor: "middle" });
        const dots = RY.map((y) => x0.map((_, k) => g.circle(0, y, k === 0 ? 9 : 7, { fill: k === 0 ? "ink" : "ink2", stroke: "paper", sw: 1.5 })));
        const endText = g.text(dx(limits[0]!), RY[0]! - 20, num(limits[0]!, 1), { size: 18, weight: 700, anchor: "middle" });
        const counter = g.text(1216, 450, "", { size: 18, weight: 700, anchor: "end" });
        return (t) => {
          views.forEach((v, w) => v.vg.show(ramp(t, 0.3 + 0.4 * w, 0.9 + 0.4 * w)));
          lineG.show(ramp(t, 1.6, 2.2));
          avgG.show(ramp(t, 2.6, 3.1));
          const r = roundAt(t, [[4.5, 16.5, 0, ROUNDS]], true);
          paths.forEach((path, w) => {
            const x = between(path, r), shown = roundOf(path, r);
            views[w]!.vals.forEach((tx, k) => tx.set(num(shown[k]!, 1)));
            dots[w]!.forEach((d, k) => d.show(ramp(t, 1.8, 2.2)).shift(dx(x[k]!), 0));
          });
          endText.show(ramp(t, 17, 17.5));
          counter.set(roundLabel(say, Math.floor(r + 1e-9))).show(ramp(t, 1.8, 2.2));
        };
      },
    },

    // ---- 10. Bounded confidence ------------------------------------------------------
    {
      sec: "sec-si-bounded",
      head: { zh: "只听相近的意见，可能分裂", en: "Bounded confidence can split" },
      text: {
        zh: "有界信任：每人只和相差不超过信任界限 ε 的人取平均。从六个等距意见出发。ε = 0.32 时，第 2 轮人 3 与人 4 相差 0.35，超过 ε，分裂，两半停在 0.264 和 0.736。ε = 0.45 时六人都停在 0.5。分裂一旦出现就永远存在。",
        en: "Bounded confidence: each person averages only with those whose opinions differ from hers by at most the confidence level ε. From six evenly spaced opinions, at ε = 0.32 persons 3 and 4 are 0.35 apart in round 2, more than ε: a split, and the halves come to rest at 0.264 and 0.736. At ε = 0.45 all six come to rest at 0.5. A split, once it occurs, remains forever.",
      },
      seconds: 22,
      draw(g, say) {
        const EPS = [0.32, 0.45];
        const SHOW = 4; // rounds drawn; a run that stops earlier stays flat
        const boxes = [{ x: 560, w: 240 }, { x: 950, w: 200 }];
        // Person 3's reach in the left run (everyone within eps of her), drawn under the lines.
        const under = g.group();
        const band = under.rect(0, 0, 18, 10, { fill: "mark", stroke: "ink3", sw: 1.2, dash: "5 3" });
        const panels = EPS.map((eps, w) => {
          const run = hkRun(SIX, eps);
          const path = Array.from({ length: SHOW + 1 }, (_, k) => run.path[Math.min(k, run.path.length - 1)]!);
          const split = splitPeriods(run.path, eps);
          const fin = run.path[run.path.length - 1]!;
          const groups = [...new Set(fin.map((v) => v.toFixed(6)))].map((k) => ({ v: Number(k), n: fin.filter((x) => x.toFixed(6) === k).length }));
          const pg = g.group();
          const b = boxes[w]!;
          pg.text(b.x, 112, `ε = ${eps}`, { size: 19, weight: 700 });
          const p = pg.plot({ x: b.x, y: 140, w: b.w, h: 340, xr: [0, SHOW], yr: [0, 1], xticks: [0, 1, 2, 3, 4], yticks: [0, 0.5, 1], fy: String, xlabel: say({ zh: "轮次", en: "round" }) });
          const pts = SIX.map((_, i) => path.map((x, r): [number, number] => [p.px(r), p.py(x[i]!)]));
          const lines = pts.map((_, i) => g.path("M0 0", { stroke: i === 2 || i === 3 ? "ink" : "ink2", sw: i === 2 || i === 3 ? 2.4 : 1.6, fill: "none" }));
          const starts = SIX.map((v) => g.circle(p.px(0), p.py(v), 4, { fill: "ink", stroke: "none", sw: 0 }));
          const ends = groups.map((c) => g.text(b.x + b.w + 8, p.py(c.v) + 6, `${f3(c.v).replace(/0+$/, "").replace(/\.$/, "")} ×${c.n}`, { size: 16, weight: 700 }));
          return { run, path, split, p, pg, lines, pts, starts, ends, eps };
        });
        const left = panels[0]!, lp = left.p;
        const legend = g.group();
        legend.rect(560, 548, 16, 20, { fill: "mark", stroke: "ink3", sw: 1.2, dash: "5 3" });
        legend.text(586, 564, say({ zh: "人 3 听得到的范围（±ε）", en: "whom person 3 hears (±ε)" }), { size: 16, tone: "ink2" });
        const sr = left.split[0] ?? 2;
        const splitLine = lp.vline(sr, { stroke: "ink3", sw: 1.4, dash: "4 4" });
        const splitText = g.text(lp.px(sr) + 6, 160, say({ zh: `第 ${sr} 轮分裂`, en: `split in round ${sr}` }), { size: 16, weight: 600, tone: "ink2" });
        const gap = left.path[sr]![3]! - left.path[sr]![2]!;
        const gapText = g.text(lp.px(sr) + 8, lp.py(0.5) + 6, say({ zh: `相差 ${num(gap)}`, en: `${num(gap)} apart` }), { size: 16, weight: 600 });
        const segL: Array<[number, number, number, number]> = [[2.2, 3.6, 0, 1], [4.6, 6, 1, 2], [8.6, 10, 2, 3], [10, 10.6, 3, 4]];
        const segR: Array<[number, number, number, number]> = [[12.6, 17, 0, SHOW]];
        return (t) => {
          panels.forEach((pn, w) => {
            const r = roundAt(t, w === 0 ? segL : segR, w === 1);
            const on = ramp(t, w === 0 ? 0.3 : 11.6, w === 0 ? 0.9 : 12.2);
            pn.pg.show(on);
            pn.starts.forEach((s) => s.show(on));
            pn.lines.forEach((l, i) => { l.el.setAttribute("d", partial(pn.pts[i]!, r)); l.show(on); });
            pn.ends.forEach((e) => e.show(ramp(t, w === 0 ? 10.4 : 17.2, w === 0 ? 10.8 : 17.6)));
          });
          const r = roundAt(t, segL);
          const x3 = between(left.path, r)[2]!;
          const top = lp.py(Math.min(1, x3 + left.eps)), bottom = lp.py(Math.max(0, x3 - left.eps));
          band.el.setAttribute("x", (lp.px(r) - 9).toFixed(2));
          band.el.setAttribute("y", top.toFixed(2));
          band.el.setAttribute("height", (bottom - top).toFixed(2));
          const bandOn = Math.min(ramp(t, 1.2, 1.6), 1 - ramp(t, 8.6, 9));
          band.show(bandOn); legend.show(bandOn);
          splitLine.show(ramp(t, 6.2, 6.6)); splitText.show(ramp(t, 6.2, 6.6));
          gapText.show(ramp(t, 6.8, 7.2));
        };
      },
    },

    // ---- 11. Two experiments ---------------------------------------------------------
    {
      sec: "sec-si-experiments",
      head: { zh: "两组实验，结论不同", en: "Two sets of experiments differ" },
      text: {
        zh: "看到别人的估计再改，群体是否更准？两组实验里多样性都大幅下降，分歧在于准确度是否随之提高。两组在规模、比较方式、任务、呈现方式、衡量指标和报酬上都不同，差别出自哪一处，尚无定论。",
        en: "If people revise after seeing others' estimates, is the group more accurate? In both sets of experiments diversity fell sharply; they differ on whether accuracy improved with it. The two differ in size, form of comparison, task, presentation, measures, and pay, and which difference is at work is unsettled.",
      },
      seconds: 24.5,
      draw(g, say) {
        // The results as the chapter reports them (sec-si-experiments, its table and the paragraph on
        // Becker et al.); no simulation computes them. Errors in Becker et al. are in standard
        // deviations of the first round's estimates.
        const W = 352, Y = 96, H = 340, K = 220; // K: px per standard deviation
        const card = (x: number, title: Tr, meta: Tr, diversity: Tr) => {
          const cg = g.group();
          cg.rect(x, Y, W, H, { fill: "paper", stroke: "rule", sw: 1.6, r: 10 });
          cg.text(x + 22, Y + 40, say(title), { size: 20, weight: 700 });
          cg.text(x + 22, Y + 68, say(meta), { size: 16, tone: "ink3" });
          const div = g.group();
          div.text(x + 22, Y + 122, say({ zh: "多样性", en: "diversity" }), { size: 16, tone: "ink2" });
          div.text(x + 22, Y + 152, say(diversity), { size: 20, weight: 700 });
          return { cg, div };
        };
        const lorenz = card(L, { zh: "Lorenz 等（2011）", en: "Lorenz et al. (2011)" }, { zh: "12 人一组", en: "groups of 12" }, { zh: "大幅下降", en: "fell sharply" });
        const becker = card(864, { zh: "Becker 等（2017）", en: "Becker et al. (2017)" }, { zh: "去中心化网络，每个 40 人", en: "decentralized networks of 40" }, { zh: "标准差降 43%", en: "standard deviation down 43%" });
        const lAcc = g.group();
        lAcc.text(L + 22, Y + 206, say({ zh: "集体误差", en: "collective error" }), { size: 16, tone: "ink2" });
        lAcc.text(L + 22, Y + 236, say({ zh: "没有显著下降", en: "no significant fall" }), { size: 20, weight: 700 });
        const bAcc = g.group();
        bAcc.text(886, Y + 206, say({ zh: "误差（以标准差计）", en: "error, in standard deviations" }), { size: 16, tone: "ink2" });
        const errs: Array<{ name: Tr; from: number; to: number }> = [
          { name: { zh: "中位数", en: "median" }, from: 0.76, to: 0.67 },
          { name: { zh: "均值", en: "mean" }, from: 0.69, to: 0.62 },
        ];
        const bars = errs.map((e, i) => {
          const y = Y + 240 + 50 * i;
          bAcc.text(886, y, say(e.name), { size: 16 });
          bAcc.rect(886, y + 10, K * e.from, 12, { fill: "none", stroke: "ink3", sw: 1.2, r: 2 });
          const bar = g.rect(886, y + 10, K * e.from, 12, { fill: "ink3", stroke: "none", sw: 0, r: 2 });
          bAcc.text(886 + K * e.from + 10, y + 21, `${e.from} → ${e.to}`, { size: 17, weight: 700 });
          return { bar, e, y };
        });
        return (t) => {
          lorenz.cg.show(ramp(t, 0.3, 0.8));
          lorenz.div.show(ramp(t, 1.3, 1.8));
          lAcc.show(ramp(t, 2.6, 3.1));
          becker.cg.show(ramp(t, 4.4, 4.9));
          becker.div.show(ramp(t, 5.4, 5.9));
          bAcc.show(ramp(t, 6.7, 7.2));
          bars.forEach((b) => {
            b.bar.show(ramp(t, 6.7, 7.2));
            b.bar.stretch(lerp(1, b.e.to / b.e.from, ramp(t, 7.8, 9.2)), 1, 886, b.y + 10);
          });
        };
      },
    },

    // ---- 12. What looking at others does to information -------------------------------
    {
      sec: "sec-si-limits",
      head: { zh: "互相参考，可能少用信息", en: "Consulting, a group may use less" },
      text: {
        zh: "本章模型只交换结论或数字，不交换理由。初始意见独立、方差相同而影响力不均时，反复平均只相当于 1/Σs² 个独立估计；级联开始后，行动不再带信息。",
        en: "The chapter's models exchange only conclusions or numbers, not reasons. If the initial opinions are independent with equal variances and influence is unequal, repeated averaging is worth only the average of 1/Σs² independent estimates; once a cascade has started, actions carry no further information.",
      },
      seconds: 21,
      draw(g, say) {
        // Averaging: 1/Σs² for the two five-person networks of scene 9.
        const worth = [equalWeights(5, ringEdges(5)), gjExample3(5, 0.2, 0.6)].map((T) => 1 / limitSd(influence(T)) ** 2);
        const top = g.group();
        top.text(L, 108, say({ zh: "反复平均：相当于几个独立估计", en: "repeated averaging: worth how many independent estimates" }), { size: 17, weight: 600, tone: "ink2" });
        const C0 = 700, CW = 86;
        const names = [{ zh: "环形", en: "cycle" }, { zh: "一人被所有人倾听", en: "one listened to by all" }];
        const fills = worth.map((wv, i) => {
          const y = 150 + 62 * i;
          top.text(L, y + 26, say(names[i]!), { size: 17 });
          for (let k = 0; k < 5; k++) top.rect(C0 + CW * k, y, CW - 6, 38, { fill: "none", stroke: "rule", sw: 1.4, r: 4 });
          const fill = g.rect(C0, y, CW * wv - 6, 38, { fill: "ink3", stroke: "none", sw: 0, r: 4 });
          const val = g.text(C0 + CW * 5 + 4, y + 27, say(i === 0 ? { zh: num(wv, 1), en: num(wv, 1) } : { zh: `约 ${num(wv, 1)}`, en: `about ${num(wv, 1)}` }), { size: 19, weight: 700 });
          return { fill, val, y };
        });
        // The cascade: the actions of the people in it say nothing about their signals.
        const steps = trace(EXAMPLE.signals, EXAMPLE.q, "coin");
        const first = steps.findIndex((s) => s.cascade !== null);
        const bot = g.group();
        bot.text(L, 340, say({ zh: "级联", en: "cascade" }), { size: 17, weight: 600, tone: "ink2" });
        bot.text(L, 406, say({ zh: "私人信号", en: "private signal" }), { size: 17, tone: "ink3" });
        bot.text(L, 506, say({ zh: "行动", en: "action" }), { size: 17, tone: "ink3" });
        const people = steps.map((s, k) => {
          const x = CX(k);
          const sig = g.group();
          sig.rect(x - 18, 382, 36, 36, { fill: "paper", stroke: sigTone(s.signal), sw: 2.6, r: 5 });
          sig.text(x, 407, s.signal, { size: 20, weight: 700, anchor: "middle" });
          const act = g.group();
          act.circle(x, 500, 19, { fill: actTone(s.action), stroke: "none", sw: 0 });
          act.text(x, 506, actName(say, s.action), { size: 17, weight: 700, tone: "paper", anchor: "middle" });
          const link = s.cascade === null ? g.arrow(x, 424, x, 474, { stroke: "ink2", sw: 1.8, head: 8 }) : undefined;
          return { sig, act, link, inCascade: s.cascade !== null };
        });
        const bracket = g.path(`M${CX(first) - 28} 536V544H${CX(steps.length - 1) + 28}V536`, { stroke: "ink2", sw: 1.8, fill: "none" });
        const bracketText = g.text((CX(first) + CX(steps.length - 1)) / 2, 572, say({ zh: "行动不再带信息", en: "actions carry no further information" }), { size: 16, weight: 600, tone: "ink2", anchor: "middle" });
        return (t) => {
          top.show(ramp(t, 0.3, 0.8));
          fills.forEach((f, i) => {
            const v = ramp(t, 1.6 + 2.6 * i, 3.4 + 2.6 * i);
            f.fill.show(v > 0 ? 1 : 0).stretch(Math.max(0.001, v), 1, C0, f.y);
            f.val.show(ramp(t, 3.2 + 2.6 * i, 3.6 + 2.6 * i));
          });
          bot.show(ramp(t, 8, 8.5));
          people.forEach((p, k) => {
            p.sig.show(ramp(t, 8.2 + 0.15 * k, 8.6 + 0.15 * k) * (p.inCascade ? 1 - 0.65 * ramp(t, 11.5, 12.2) : 1));
            p.act.show(ramp(t, 9 + 0.15 * k, 9.4 + 0.15 * k));
            p.link?.show(ramp(t, 10.2, 10.6)).draw(ramp(t, 10.2, 10.9));
          });
          bracket.show(ramp(t, 12, 12.4)); bracketText.show(ramp(t, 12, 12.4));
        };
      },
    },
  ],
  takeaways: [
    {
      zh: "只看得到前人的行动时，q = 0.7、无差异时掷硬币，长队伍约四分之一陷入错误级联。",
      en: "When only actions are seen, with q = 0.7 and a coin at a tie, about one long line in four ends in the wrong cascade.",
    },
    {
      zh: "强连通、非周期的网络里，反复取平均的群体趋于以影响力加权的初始意见平均。",
      en: "On a strongly connected, aperiodic network, repeated averaging tends to the initial opinions weighted by influence.",
    },
    {
      zh: "初始意见独立、以真值为均值、有界且方差有下界时，网络增大后趋于真值，当且仅当最大影响力趋于零。",
      en: "Initial opinions independent, unbiased, bounded, variance bounded below: a network grows wise iff max influence → 0.",
    },
  ],
});
