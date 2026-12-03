// The film of chapter 19, agenda and attention. It tells the chapter in its
// order: Moot's review queue (90 requests a week against 40 reviewed) and the
// satisficing example of the first section (aspiration 7, the scores 6, 4, 8, 9,
// 7 in two orders), the six constructed months of sequential attention with the
// attended goal found by the chapter's rule, incrementalism and the normal
// changes it predicts, then the garbage can model at length: the chapter's
// worked example as src/sim/garbage-can.ts steps it (workedExample, run), period
// by period with every deficit the program compares; the article's Table 1
// beside this book's re-implementation on the same 324 runs, with the one cell
// that is not explained; one run of the figure's default organization and of
// the same organization with specialized access, with the totals over the four
// entry orders; then the three streams and the policy window on the chapter's
// constructed Moot case, the shape of budget changes against a normal
// distribution and the pooled example the chapter computes (kurtosis 4.9), the
// friction model labelled as the book's illustration (src/sim/friction.ts,
// five seeds of 100,000 periods, as the chapter quotes it), and the limits.
//
// Left to the page: Simon's subgoals and Dearborn and Simon's data, the three
// mechanisms of quasi-resolution and organizational slack, the queue in the
// months of broken builds, the article's eight properties beyond the first
// (Tables 2 to 4, importance and arrival), the details of the replication (ties
// and the 134 of 324 runs that contain them, Table 5, floating-point
// arithmetic), the light-load variant of the figure's default organization, the
// critique of the program (lockstep, Olsen's reply, Fioretti and Lomi's
// agent-based version), the movement variants of the worked example, the Moot
// case of meetings, Kingdon's essential and residual randomness, the
// cross-national ranking of friction (Spearman 0.75, L-kurtosis),
// disproportionate information processing and its weighted simulation, the
// four-period friction trace and the modelling choices of the illustration, and
// the exercises.
//
// Tones. As in the chapter's garbage-can figures (ag-trace, ag-garbage), nothing
// here is an option, so everything is in the ink tones and told apart by shape:
// a problem is a square and a decision maker a circle, both ink, a choice
// opportunity a plain outline; the requirement is an ink outline and the energy
// spent an ink2 bar. A choice that has been made is framed in seal red on the
// decided tint, and how it was made (resolution, oversight, flight) is written
// on it in ink. In Kingdon's streams the problems are a solid ink line, the
// policies (solutions) an ink3 bar and the politics a dashed ink line.
// Requests, scores, goals, budgets and the friction illustration's pressure and
// responses are drawn in the ink tones too.

import { AREA, clamp01, ease, film, lerp, measure, ramp, rng, stagger, type Group, type Say, type Tone, type Tr } from "./kit.ts";
import {
  ARTICLE_TABLE1, articleConfig, averageOverEntries, ENTRY_CONDITIONS, organizations, parseCode, resolutionShare, run, workedExample,
  type GarbageCanConfig, type Run, type Style,
} from "../sim/garbage-can.ts";
import { kurtosis, shareWithin, signals, simulate, standardDeviation } from "../sim/friction.ts";

const L = AREA.x + 12; // the drawing's left edge
const R = AREA.x + AREA.w - 12; // and its right edge

const PROBLEM: Tone = "ink";
const MAKER: Tone = "ink";
const SOLUTION: Tone = "ink3";
const NEED: Tone = "ink"; // the requirement, an outline
const SPENT: Tone = "ink2"; // the energy spent, a bar

// ---- Numbers and small pieces ---------------------------------------------------

// At most d decimals, without trailing zeros, with a true minus: 2.1, 0.6, −3.
const num = (v: number, d = 2) => { const x = Number(v.toFixed(d)); return `${x < 0 ? "−" : ""}${Math.abs(x)}`; };
const two = (v: number) => v.toFixed(2);
const pct = (v: number, d: number) => `${(v * 100).toFixed(d)}%`;
const signedPct = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v)}%`;
const phi = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
// The share of a standard normal distribution within ±a, by Simpson's rule.
function within(a: number): number {
  const n = 400, h = a / n;
  let s = phi(0) + phi(a);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * phi(i * h);
  return (2 * s * h) / 3;
}
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

// A polyline through points (in px), drawn up to the fractional index k.
function partial(pts: Array<[number, number]>, k: number): string {
  const r = Math.max(0, Math.min(pts.length - 1, k));
  const i = Math.floor(r), f = r - i;
  const out = pts.slice(0, i + 1);
  if (f > 1e-9 && i + 1 < pts.length) out.push([lerp(pts[i]![0], pts[i + 1]![0], f), lerp(pts[i]![1], pts[i + 1]![1], f)]);
  if (out.length === 1) out.push(out[0]!);
  return out.map(([x, y], j) => `${j ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");
}
const polyline = (pts: Array<[number, number]>) => partial(pts, pts.length - 1);

// Where a run of segments [t0, t1, from, to] stands at time t: the value it
// moves from, the value it moves to, and how far along it is (eased).
function seg(t: number, segs: Array<[number, number, number, number]>): [number, number, number] {
  let cur: [number, number, number] = [segs[0]![2], segs[0]![2], 0];
  for (const [a, b, from, to] of segs) if (t >= a) cur = [from, to, ramp(t, a, b)];
  return cur;
}
// The last value whose time has come: [[0, 1], [0.8, 2]] is 1 before 0.8 and 2 after.
function step<T>(t: number, keys: Array<[number, T]>): T {
  let v = keys[0]![1];
  for (const [a, x] of keys) if (t >= a) v = x;
  return v;
}

const STYLE: Record<Style, Tr> = { resolution: { zh: "解决", en: "resolution" }, oversight: { zh: "忽略", en: "oversight" }, flight: { zh: "逃离", en: "flight" } };
const LETTER: Record<Style, Tr> = { resolution: { zh: "解", en: "R" }, oversight: { zh: "忽", en: "O" }, flight: { zh: "逃", en: "F" } };
const STYLES: Style[] = ["resolution", "oversight", "flight"];
const styleCounts = (say: Say, n: Record<Style, number>) => STYLES.map((s) => `${say(STYLE[s])} ${n[s]}`).join(say({ zh: "，", en: ", " }));

// ---- Cited constants (no module computes these; they are the chapter's) ---------
//
// The opening paragraph: Moot's five maintainers can review 40 merge requests a
// week with care, and 90 arrive. The first section's satisficing example: the
// scores of the candidate fixes in the order they arrive, and the aspiration level.
const MOOT = { capacity: 40, arrivals: 90 };
const SCORES = [[6, 4, 8, 9, 7], [6, 4, 9, 8, 7]];
const ASPIRATION = 7;
// The table of sequential attention (tbl-ag-sequential), six constructed months:
// build failures a week, the median review wait in days, the change in benchmark
// throughput in percent; and the aspiration level of each goal. The goal attended
// to each month is computed below by the chapter's rule (the first goal, in the
// fixed order, that misses its level); the table's last column says the same.
const MONTHS = [
  [5, 5, 1], [1, 7, 1], [2, 2, -3], [4, 4, -2], [1, 6, -2], [2, 2, -1],
];
const GOALS: Array<{ ok: (v: number) => boolean; head: Tr; name: Tr; show: (v: number) => string }> = [
  { ok: (v) => v <= 2, head: { zh: "构建失败 ≤ 2 次/周", en: "build failures\n≤ 2 a week" }, name: { zh: "构建", en: "builds" }, show: String },
  { ok: (v) => v <= 3, head: { zh: "评审等待 ≤ 3 天", en: "review wait\n≤ 3 days" }, name: { zh: "评审", en: "reviews" }, show: String },
  { ok: (v) => v >= 0, head: { zh: "吞吐量不低于上一版", en: "throughput\n≥ last release" }, name: { zh: "性能", en: "performance" }, show: signedPct },
];
const TABLE_ATTENDED = [0, 1, 2, 0, 1, 2];
const ATTENDED = MONTHS.map((m) => GOALS.findIndex((goal, c) => !goal.ok(m[c]!)));
if (ATTENDED.some((a, k) => a !== TABLE_ATTENDED[k])) throw new Error("ch19: the rule does not give the table's attended goals");
// The pooled example of the punctuated-equilibrium section: half the changes from
// a normal distribution with standard deviation 1, half from one with 3.
const POOLED = [1, 3];

// ---- The worked example (scenes 4 to 6) --------------------------------------------
//
// Three choices U, V, W entering in periods 1, 2 and 4, four problems, two decision
// makers, as src/sim/garbage-can.ts sets them up (workedExample) and runs them. Every
// state drawn is the run's state at the end of a period; every deficit is computed
// from the previous period's state, as statements 120 and 140 of the program do.

const EX_CFG = workedExample();
const EX = run(EX_CFG);
const EX_NAMES = ["U", "V", "W"];
const EX0 = {
  choice: EX_CFG.choiceEntry.map(() => 0), maker: EX_CFG.makerEnergy.map(() => -1), problem: EX_CFG.problemEntry.map(() => -2),
  required: EX_CFG.choiceEntry.map(() => EX_CFG.pendingRequirement ?? 1.1), expended: EX_CFG.choiceEntry.map(() => 0),
};
const exEnd = (p: number) => (p <= 0 ? EX0 : EX.periods[p - 1]!);
const exEff = (k: number, t: number) => EX_CFG.makerEnergy[k]![t - 1]! * EX_CFG.solution[t - 1]!;
const exDecision = (i: number) => EX.decisions.find((d) => d.choice === i);

const COLX = [612, 852, 1092], COLW = 216, COLTOP = 118, COLBOT = 436, GY = 208, GK = 40; // GK: px per unit of energy
const probAt = (i: number, j: number): [number, number] => [COLX[i]! - 81 + 44 * j, 282];
const makerAt = (i: number, k: number): [number, number] => [COLX[i]! - 32 + 64 * k, 360];
const stageProb = (j: number): [number, number] => [L + 6 + 44 * j, 466];
const stageMaker = (k: number): [number, number] => [L + 23 + 64 * k, 546];

function probLoc(p: number, j: number): [number, number] {
  const x = exEnd(p).problem[j]!;
  if (x >= 0) return probAt(x, j);
  if (x === -3) return probAt(EX.decisions.find((d) => d.solved.includes(j))!.choice, j);
  return stageProb(j);
}
function makerLoc(p: number, k: number): [number, number] {
  const x = exEnd(p).maker[k]!;
  return x >= 0 ? makerAt(x, k) : stageMaker(k);
}

// What problem 1 and decision maker 甲 compare at the start of period p: the
// deficit of the choice they are on and of the one other active choice. All four
// problems and both decision makers are alike here, so one speaks for each kind.
function compare(p: number, who: "problem" | "maker") {
  const prev = exEnd(p - 1);
  const active = [0, 1, 2].filter((i) => EX_CFG.choiceEntry[i]! <= p && prev.choice[i] !== 2);
  const from = who === "problem" ? prev.problem[0]! : prev.maker[0]!;
  const others = active.filter((i) => i !== from);
  if (others.length !== 1) throw new Error(`ch19: period ${p} has ${others.length} other active choices`);
  const to = others[0]!;
  const minus = (x: number) => (x ? ` − ${num(x)}` : "");
  const deficit = (i: number) => prev.required[i]! - prev.expended[i]!;
  const pe = EX_CFG.problemEnergy[0]!, e = exEff(0, p - 1);
  const stay = who === "problem" ? `${num(prev.required[from]!)}${minus(prev.expended[from]!)} = ${num(deficit(from))}` : num(deficit(from));
  const go = who === "problem"
    ? `${num(pe)} + ${num(prev.required[to]!)}${minus(prev.expended[to]!)} = ${num(pe + deficit(to))}`
    : `${num(prev.required[to]!)}${minus(prev.expended[to]!)} − ${num(e)} = ${num(deficit(to) - e)}`;
  const now = who === "problem" ? exEnd(p).problem[0]! : exEnd(p).maker[0]!;
  return { from, to, stay, go, moved: now === to };
}

interface TraceScript {
  period: Array<[number, number]>; // [time, the period shown from then]
  enter: number[]; // per choice: the time it turns active
  made: number[]; // per choice: the time it is made
  probs: Array<[number, number, number, number]>; // problems move: [t0, t1, from period, to period]
  makers: Array<[number, number, number, number]>;
  books: Array<[number, number, number, number]>; // requirement and energy change
  compare?: { p: number; rows: Array<{ who: "problem" | "maker"; on: number; pick: number }> };
  solved?: number; // the time the problems solved by V fade
  stage?: number; // the time the waiting problems and decision makers appear (scene 4)
}

function traceView(g: Group, say: Say, sc: TraceScript) {
  const label = g.text(L, 96, "", { size: 22, weight: 700 });
  const key = g.group();
  key.rect(R - 286, 84, 30, 14, { fill: "none", stroke: NEED, sw: 2.6, r: 3 });
  key.text(R - 248, 97, say({ zh: "需要量", en: "required" }), { size: 16, tone: "ink2" });
  key.rect(R - 150, 86, 30, 10, { fill: SPENT, stroke: "none", sw: 0, r: 3 });
  key.text(R - 112, 97, say({ zh: "已投入", en: "expended" }), { size: 16, tone: "ink2" });
  const cols = [0, 1, 2].map((i) => {
    const cx = COLX[i]!;
    const box = g.rect(cx - COLW / 2, COLTOP, COLW, COLBOT - COLTOP, { fill: "paper", stroke: "ink3", sw: 1.6, r: 10 });
    const name = g.text(cx, COLTOP + 40, EX_NAMES[i]!, { size: 28, weight: 700, anchor: "middle" });
    const entry = g.text(cx, COLTOP + 64, say({ zh: `第 ${EX_CFG.choiceEntry[i]} 期出现`, en: `enters in period ${EX_CFG.choiceEntry[i]}` }), { size: 15, tone: "ink3", anchor: "middle" });
    const gauge = g.group();
    gauge.rect(cx - 88, GY, 176, 14, { fill: "panel", stroke: "none", sw: 0, r: 3 });
    const spent = gauge.rect(cx - 88, GY, 0, 14, { fill: SPENT, stroke: "none", sw: 0, r: 3 });
    const need = gauge.rect(cx - 88, GY - 3, 0, 20, { fill: "none", stroke: NEED, sw: 2.6, r: 3 });
    const gtext = gauge.text(cx, GY + 42, "", { size: 16, tone: "ink2", anchor: "middle" });
    const d = exDecision(i);
    const made = g.text(cx, COLBOT - 28, d ? say(STYLE[d.style]) : "", { size: 21, weight: 700, tone: "ink", anchor: "middle" });
    return { box, name, entry, gauge, spent, need, gtext, made };
  });
  const probs = EX_CFG.problemEntry.map(() => g.chip(0, 0, "", PROBLEM, 30));
  const makers = EX_CFG.makerEnergy.map((_, k) => {
    const m = g.group();
    m.circle(0, 0, 17, { fill: MAKER, stroke: "none", sw: 0 });
    m.text(0, 6, say(k === 0 ? { zh: "甲", en: "X" } : { zh: "乙", en: "Y" }), { size: 16, weight: 700, tone: "paper", anchor: "middle" });
    return m;
  });
  // The comparisons of one period, one row for problems and one for decision makers.
  const rows = (sc.compare?.rows ?? []).map((row, n) => {
    const c = compare(sc.compare!.p, row.who);
    const y = 500 + 54 * n;
    const rg = g.group();
    const stayText = say({ zh: `留在 ${EX_NAMES[c.from]}：${c.stay}`, en: `stay at ${EX_NAMES[c.from]}: ${c.stay}` });
    const goText = say({ zh: `去 ${EX_NAMES[c.to]}：${c.go}`, en: `go to ${EX_NAMES[c.to]}: ${c.go}` });
    const xs = [L + 168, L + 168 + 268];
    const bands = [stayText, goText].map((s, k) => rg.rect(xs[k]! - 10, y - 21, measure(s, 18) + 20, 30, { fill: "mark", stroke: "none", sw: 0, r: 5 }));
    rg.text(L, y, say(row.who === "problem" ? { zh: "问题：", en: "problems:" } : { zh: "决策者：", en: "decision makers:" }), { size: 17, weight: 700, tone: row.who === "problem" ? PROBLEM : MAKER });
    const texts = [stayText, goText].map((s, k) => rg.text(xs[k]!, y, s, { size: 18 }));
    return { rg, bands, texts, pick: c.moved ? 1 : 0, row };
  });

  // The rows hold for their period only and fade once the next one begins.
  const rowsOff = sc.compare ? (sc.period.find(([, q]) => q > sc.compare!.p)?.[0] ?? Infinity) : Infinity;
  return (t: number) => {
    const p = step(t, sc.period);
    const since = sc.period.find(([, q]) => q === p)![0];
    label.set(say({ zh: `第 ${p} 期`, en: `period ${p}` })).show(p > 0 ? ramp(t, since, since + 0.4) : 0);
    key.show(ramp(t, 0.3, 0.7));
    const [b0, b1, bf] = seg(t, sc.books);
    cols.forEach((c, i) => {
      const on = t >= sc.enter[i]!, made = t >= sc.made[i]!;
      c.box.stroke(made ? "decided" : on ? "ink2" : "ink3", made ? 3 : 1.6).fill(made ? "decidedSoft" : "paper").dash(on ? undefined : "6 5");
      c.name.show(on ? 1 : 0.45);
      c.entry.show(on ? 0 : 0.7);
      const need = lerp(exEnd(b0).required[i]!, exEnd(b1).required[i]!, bf), spent = lerp(exEnd(b0).expended[i]!, exEnd(b1).expended[i]!, bf);
      const shown = bf < 0.5 ? b0 : b1;
      c.need.el.setAttribute("width", (Math.min(4.4, need) * GK).toFixed(2));
      c.need.show(need > 0.02 ? 1 : 0);
      c.spent.el.setAttribute("width", (Math.min(4.4, spent) * GK).toFixed(2));
      c.gtext.set(`${num(exEnd(shown).required[i]!)} / ${num(exEnd(shown).expended[i]!)}`);
      c.gauge.show(on ? ramp(t, sc.enter[i]!, sc.enter[i]! + 0.4) : 0);
      c.made.show(ramp(t, sc.made[i]!, sc.made[i]! + 0.5));
    });
    const [p0, p1, pf] = seg(t, sc.probs);
    probs.forEach((chip, j) => {
      const a = probLoc(p0, j), b = probLoc(p1, j);
      chip.shift(lerp(a[0], b[0], pf), lerp(a[1], b[1], pf));
      const staged = exEnd(p1).problem[j] === -2 && exEnd(p0).problem[j] === -2;
      chip.show((staged ? stagger(t, sc.stage ?? -1, 0.25, j, 0.4) : 1) * (sc.solved !== undefined ? 1 - 0.7 * ramp(t, sc.solved, sc.solved + 0.6) : 1));
    });
    const [m0, m1, mf] = seg(t, sc.makers);
    makers.forEach((m, k) => {
      const a = makerLoc(m0, k), b = makerLoc(m1, k);
      m.shift(lerp(a[0], b[0], mf), lerp(a[1], b[1], mf));
      const staged = exEnd(m1).maker[k] === -1 && exEnd(m0).maker[k] === -1;
      m.show(staged ? stagger(t, (sc.stage ?? -1) + 1.2, 0.25, k, 0.4) : 1);
    });
    rows.forEach((r) => {
      const off = 1 - ramp(t, rowsOff, rowsOff + 0.4);
      r.rg.show(ramp(t, r.row.on, r.row.on + 0.5) * off);
      r.bands.forEach((b, k) => b.show(k === r.pick ? ramp(t, r.row.pick, r.row.pick + 0.4) * off : 0));
      r.texts.forEach((x, k) => x.fill(k === r.pick && t >= r.row.pick ? "ink" : "ink2"));
    });
  };
}

// ---- The article's design (scenes 7 and 8) --------------------------------------

// The 324 runs: 81 organizations under the four combinations of entry orders.
let ALL: Array<{ load: number; access: number; r: Run }> | undefined;
function allRuns() {
  ALL ??= organizations().flatMap((o) => ENTRY_CONDITIONS.map(([c, p]) => ({ load: o.load, access: o.access, r: run(articleConfig(o, c, p)) })));
  return ALL;
}

// One run of an organization drawn as ten bins, one per choice, with the problems
// (squares) attached to each, the problems waiting for a choice above it, and the
// decision makers at work under it.
const BX = (i: number) => 530 + 72 * i;
const BIN = { top: 236, bot: 404 };
function binsView(g: Group, say: Say, cfg: GarbageCanConfig, r: Run) {
  const NCH = cfg.choiceEntry.length;
  const bins = Array.from({ length: NCH }, (_, i) => {
    const box = g.rect(BX(i) - 28, BIN.top, 56, BIN.bot - BIN.top, { fill: "paper", stroke: "ink3", sw: 1.4, r: 6 });
    const d = r.decisions.find((x) => x.choice === i);
    const mark = g.text(BX(i), BIN.top + 36, d ? say(LETTER[d.style]) : "", { size: 20, weight: 700, tone: "ink", anchor: "middle" });
    return { box, mark, d };
  });
  const probs = cfg.problemEntry.map(() => g.rect(0, 0, 12, 12, { fill: PROBLEM, stroke: "none", sw: 0, r: 2 }));
  const makers = cfg.makerEnergy.map(() => g.circle(0, 0, 4.5, { fill: MAKER, stroke: "none", sw: 0 }));
  const at = (p: number) => (p <= 0 ? null : r.periods[Math.min(p, r.periods.length) - 1]!);
  // Where each problem sits at the end of period p, or null when it has not
  // entered or has been solved.
  const probPlaces = (p: number): Array<[number, number] | null> => {
    const Q = at(p);
    if (!Q) return cfg.problemEntry.map(() => null);
    const count = new Map<string, number>();
    return Q.problem.map((x, j) => {
      if (x === -2 || x === -3) return null;
      const i = x >= 0 ? x : cfg.access[j]!.findIndex((a) => a === 1);
      const key = `${x >= 0 ? "in" : "wait"}${i}`;
      const k = count.get(key) ?? 0;
      count.set(key, k + 1);
      const px = BX(i) - 20 + (k % 3) * 14;
      return x >= 0 ? [px, BIN.bot - 18 - Math.floor(k / 3) * 14] : [px, BIN.top - 20 - Math.floor(k / 3) * 14];
    });
  };
  const makerPlaces = (p: number): Array<[number, number] | null> => {
    const Q = at(p);
    if (!Q) return cfg.makerEnergy.map(() => null);
    const per = new Map<number, number>();
    for (const x of Q.maker) if (x >= 0) per.set(x, (per.get(x) ?? 0) + 1);
    const count = new Map<number, number>();
    return Q.maker.map((x) => {
      if (x < 0) return null;
      const k = count.get(x) ?? 0;
      count.set(x, k + 1);
      const row = Math.min(5, per.get(x)!);
      return [BX(x) - (row - 1) * 5 + (k % 5) * 10, BIN.bot + 44 + Math.floor(k / 5) * 11];
    });
  };
  const PP = Array.from({ length: r.periods.length + 1 }, (_, p) => probPlaces(p));
  const MP = Array.from({ length: r.periods.length + 1 }, (_, p) => makerPlaces(p));
  // rr: the run's clock, 0 before period 1 and p at the end of period p.
  return (rr: number) => {
    const n = r.periods.length;
    rr = Math.max(0, Math.min(n, rr));
    const p0 = Math.min(n, Math.floor(rr + 1e-9)), f = p0 >= n ? 0 : rr - p0, p1 = Math.min(n, p0 + 1);
    const move = ease(f / 0.5), madeNow = f >= 0.6;
    bins.forEach((b, i) => {
      const entered = cfg.choiceEntry[i]! <= p0 || (f > 0 && cfg.choiceEntry[i] === p1);
      const made = !!b.d && (b.d.period <= p0 || (b.d.period === p1 && madeNow));
      b.box.stroke(made ? "decided" : entered ? "ink2" : "rule", made ? 2.6 : 1.4).fill(made ? "decidedSoft" : "paper").dash(entered ? undefined : "4 4");
      b.mark.show(made ? 1 : 0);
    });
    probs.forEach((q, j) => {
      const a = PP[p0]![j], b = f > 0 ? PP[p1]![j] : a;
      if (!a && !b) { q.hide(); return; }
      if (!a) { q.shift(b![0], b![1]).show(ramp(f, 0, 0.3)); return; }
      if (!b) { q.shift(a[0], a[1]).show(1 - ramp(f, 0.6, 0.8)); return; }
      q.shift(lerp(a[0], b[0], move), lerp(a[1], b[1], move)).show(1);
    });
    makers.forEach((m, k) => {
      const a = MP[p0]![k], b = f > 0 ? MP[p1]![k] : a;
      if (!a && !b) { m.hide(); return; }
      if (!a) { m.shift(b![0], b![1]).show(ramp(f, 0, 0.3)); return; }
      if (!b) { m.shift(a[0], a[1]).show(1 - ramp(f, 0, 0.3)); return; }
      m.shift(lerp(a[0], b[0], move), lerp(a[1], b[1], move)).show(1);
    });
  };
}

const orgName = (say: Say, code: string): string => {
  const o = parseCode(code);
  const LOAD = [{ zh: "轻负荷", en: "light load" }, { zh: "中负荷", en: "moderate load" }, { zh: "重负荷", en: "heavy load" }];
  const ACC = [{ zh: "访问不分段", en: "unsegmented access" }, { zh: "访问分层级", en: "hierarchical access" }, { zh: "访问专门化", en: "specialized access" }];
  const DEC = [{ zh: "决策不分段", en: "unsegmented decisions" }, { zh: "决策分层级", en: "hierarchical decisions" }, { zh: "决策专门化", en: "specialized decisions" }];
  const EN = [{ zh: "重要者精力少", en: "important people have less energy" }, { zh: "精力均等", en: "equal energy" }, { zh: "重要者精力多", en: "important people have more energy" }];
  return [LOAD[o.load]!, ACC[o.access]!, DEC[o.decision]!, EN[o.energy]!].map(say).join(say({ zh: "，", en: ", " }));
};

// ---- The friction illustration (scene 11) -------------------------------------------

const FRICTION = { threshold: 3, leakage: 0.4 }; // the chapter's setting, the article's Figure 7
const SEEDS = [1, 2, 3, 4, 5];
const PERIODS = 100_000;

export default film({
  chapter: "ch19",
  scenes: [
    // ---- 1. Attention is scarce -------------------------------------------------------
    {
      sec: "sec-ag-attention",
      head: { zh: "先看到什么，就选到什么", en: "What is seen first is chosen" },
      text: {
        zh: "Moot 每周能认真评审 40 个合并请求，现在收到 90 个。信息的丰富造成注意力的贫乏（Simon）。满意即止：依次搜索，找到达到期望水平的方案就停下。同样五个方案，顺序一换，选到的就不同。",
        en: "Moot's maintainers can review 40 pull requests a week with care; 90 now arrive. In Simon's words, \"a wealth of information creates a poverty of attention\". Satisficing: search one alternative at a time and stop at the first that meets the aspiration level. The same five alternatives in another order give another choice.",
      },
      seconds: 22,
      draw(g, say) {
        const N = MOOT.arrivals, K = MOOT.capacity;
        // Which 40 are reviewed is not a vote; the drawing scatters them with a fixed seed.
        const rand = rng(19);
        const order = Array.from({ length: N }, (_, i) => i);
        for (let i = N - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
        const when = new Map(order.slice(0, K).map((i, k) => [i, 4.4 + 0.06 * k]));
        const head = g.text(L, 98, say({ zh: `每周到达 ${N} 个合并请求`, en: `${N} pull requests arrive each week` }), { size: 17, weight: 600, tone: "ink2" });
        const COLS = 30, STEP = 23.6;
        const boxes = Array.from({ length: N }, (_, i) => g.rect(L + 4 + (i % COLS) * STEP, 114 + Math.floor(i / COLS) * STEP, 18, 18, { fill: "paper", stroke: "ink3", sw: 1.4, r: 3 }));
        const key = g.group();
        const kept = say({ zh: `评审 ${K}`, en: `${K} reviewed` });
        key.rect(L + 4, 197, 16, 16, { fill: "ink2", stroke: "none", sw: 0, r: 3 });
        key.text(L + 28, 211, kept, { size: 16 });
        const kx = L + 28 + measure(kept, 16) + 40;
        key.rect(kx, 197, 16, 16, { fill: "paper", stroke: "ink3", sw: 1.4, r: 3 });
        key.text(kx + 24, 211, say({ zh: `没人看 ${N - K}`, en: `${N - K} unread` }), { size: 16 });

        // Satisficing: two orders of the same five scores.
        const sat = g.text(L, 290, say({ zh: `期望水平 ${ASPIRATION}`, en: `aspiration level ${ASPIRATION}` }), { size: 17, weight: 600, tone: "ink2" });
        const BASE = 560, KY = 24, BW = 44, BS = 64;
        const yA = BASE - ASPIRATION * KY;
        const panels = SCORES.map((scores, o) => {
          const x0 = L + 40 + 380 * o;
          const pg = g.group();
          pg.line(x0 - 12, BASE, x0 + 4 * BS + BW + 12, BASE, { stroke: "ink3", sw: 1.2 });
          const bars = scores.map((s, i) => {
            const bar = pg.rect(x0 + i * BS, BASE - s * KY, BW, s * KY, { fill: "paper", stroke: "ink3", sw: 1.6, r: 3 });
            const val = pg.text(x0 + i * BS + BW / 2, BASE - s * KY - 8, String(s), { size: 18, anchor: "middle" });
            return { bar, val };
          });
          pg.line(x0 - 12, yA, x0 + 4 * BS + BW + 12, yA, { stroke: "ink2", sw: 1.6, dash: "6 5" });
          pg.text(x0 - 18, yA + 6, String(ASPIRATION), { size: 16, weight: 700, tone: "ink2", anchor: "end" });
          const stop = scores.findIndex((s) => s >= ASPIRATION);
          const unseen = Math.max(...scores.slice(stop + 1));
          const pointer = g.path(`M-8 ${BASE + 26}L8 ${BASE + 26}L0 ${BASE + 12}Z`, { fill: "ink", stroke: "none", sw: 0 });
          const out = g.text(x0 + (4 * BS + BW) / 2, 624, say(unseen > scores[stop]!
            ? { zh: `停在 ${scores[stop]}，没看到 ${unseen}`, en: `stops at ${scores[stop]}, never sees ${unseen}` }
            : { zh: `选到 ${scores[stop]}`, en: `chooses ${scores[stop]}` }), { size: 17, weight: 700, anchor: "middle" });
          return { x0, pg, bars, stop, pointer, out, start: [8.2, 12.6][o]! };
        });
        return (t) => {
          head.show(ramp(t, 0.2, 0.6));
          boxes.forEach((b, i) => {
            b.show(ramp(t, 0.5 + 0.03 * i, 0.8 + 0.03 * i));
            const w = when.get(i);
            b.fill(w !== undefined && t >= w ? "ink2" : "paper").stroke(w !== undefined && t >= w ? "ink2" : "ink3");
          });
          key.show(ramp(t, 6.8, 7.2));
          sat.show(ramp(t, 7.4, 7.8));
          panels.forEach((pn) => {
            pn.pg.show(ramp(t, 7.6, 8.0));
            const k = t < pn.start ? -1 : Math.min(pn.stop, Math.floor((t - pn.start) / 0.8));
            pn.bars.forEach((b, i) => {
              const seen = i <= k;
              const chosen = i === pn.stop && k === pn.stop;
              b.bar.fill(chosen ? "ink" : seen ? "panel" : "paper").stroke(chosen ? "ink" : seen ? "ink2" : "ink3", chosen ? 2.4 : 1.6).show(seen ? 1 : 0.45);
              b.val.show(seen ? 1 : 0.5);
            });
            pn.pointer.show(k >= 0 ? 1 : 0).shift(pn.x0 + Math.max(0, k) * BS + BW / 2, 0);
            pn.out.show(ramp(t, pn.start + 0.8 * pn.stop + 0.6, pn.start + 0.8 * pn.stop + 1));
          });
        };
      },
    },

    // ---- 2. Sequential attention ---------------------------------------------------------
    {
      sec: "sec-ag-sequential",
      head: { zh: "轮流关注冲突的目标", en: "Conflicting goals, taken in turn" },
      text: {
        zh: "组织不把冲突的目标调和成一个，而是依次关注：按固定顺序检查，把注意力给第一个没达到期望水平的目标。在构造的六个月里，性能只在第 3、6 个月得到关注。",
        en: "An organization does not reconcile its conflicting goals into one but attends to them in turn: it checks them in a fixed order and gives its attention to the first goal that has not reached its aspiration level. Over six constructed months, performance is attended to only in months 3 and 6.",
      },
      seconds: 24,
      draw(g, say) {
        const X = [672, 842, 1012], XA = 1156, Y0 = 186, DY = 56;
        const head = g.group();
        head.text(L + 14, 112, say({ zh: "月", en: "month" }), { size: 16, tone: "ink2", anchor: "middle" });
        GOALS.forEach((goal, c) => head.text(X[c]!, 100, say(goal.head), { size: 16, tone: "ink2", anchor: "middle", width: 158, lh: 1.3 }));
        head.text(XA, 112, say({ zh: "关注", en: "attended to" }), { size: 16, tone: "ink2", anchor: "middle" });
        head.line(L, 140, R, 140, { stroke: "rule", sw: 1.2 });
        const marks = MONTHS.map((_, k) => g.rect(X[ATTENDED[k]!]! - 70, Y0 + DY * k - 26, 140, 38, { fill: "mark", stroke: "none", sw: 0, r: 6 }));
        const rows = MONTHS.map((m, k) => {
          const y = Y0 + DY * k;
          const rg = g.group();
          rg.text(L + 14, y, String(k + 1), { size: 19, weight: 600, anchor: "middle" });
          GOALS.forEach((goal, c) => {
            const ok = goal.ok(m[c]!);
            rg.text(X[c]!, y, `${goal.show(m[c]!)}${ok ? " ✓" : ""}`, { size: 20, weight: ok ? 400 : 700, tone: ok ? "ink2" : "ink", anchor: "middle" });
          });
          const att = g.text(XA, y, say(GOALS[ATTENDED[k]!]!.name), { size: 18, weight: 700, anchor: "middle" });
          return { rg, att };
        });
        const scan = g.rect(0, 0, 140, 38, { fill: "none", stroke: "ink", sw: 2.2, r: 6 });
        // Month k is checked from T(k), one goal every 0.45 s, until the first that misses.
        const T = (k: number) => 2.4 + 2.2 * k;
        const settle = (k: number) => T(k) + 0.45 * ATTENDED[k]! + 0.3;
        return (t) => {
          head.show(ramp(t, 0.2, 0.6));
          rows.forEach((r, k) => { r.rg.show(ramp(t, 0.6 + 0.12 * k, 1.0 + 0.12 * k)); r.att.show(ramp(t, settle(k), settle(k) + 0.4)); });
          marks.forEach((m, k) => m.show(ramp(t, settle(k), settle(k) + 0.4)));
          const k = Math.max(0, Math.min(MONTHS.length - 1, Math.floor((t - T(0)) / 2.2)));
          const c = Math.min(ATTENDED[k]!, Math.max(0, Math.floor((t - T(k)) / 0.45)));
          scan.show(t >= T(0) && t < settle(MONTHS.length - 1) + 0.8 ? 1 : 0).shift(X[c]! - 70, Y0 + DY * k - 26);
        };
      },
    },

    // ---- 3. Incrementalism -----------------------------------------------------------------
    {
      sec: "sec-ag-incremental",
      head: { zh: "渐进调整预言正态的变动", en: "Small steps, normal changes" },
      text: {
        zh: "渐进调整：今年的预算是对去年基数的小幅调整，路径是随机游走。Jones 与 Baumgartner 推出，变动应当服从正态分布。这要求各项独立、方差有限、项数够多、没有哪几项压过其余，汇集的变动来自同一个分布。",
        en: "Incrementalism: each year's budget is a small adjustment to last year's base, so the path is a random walk. Jones and Baumgartner infer that the changes should be normally distributed. This needs independent terms with finite variance, enough of them, none far outweighing the rest, and pooled changes from one distribution.",
      },
      seconds: 21,
      draw(g, say) {
        // A picture of the prediction, not data: standard normal changes from the book's
        // generator (src/sim/friction.ts, signals), added year after year.
        const n = 240, ch = signals(1959, n);
        const levels = ch.reduce<number[]>((a, s) => { a.push(a[a.length - 1]! + s); return a; }, [0]);
        const span = Math.max(...levels.map(Math.abs));
        const W0 = L + 24, W1 = R - 8, YB = 200, KY = 64 / span;
        const wx = (i: number) => W0 + (i / n) * (W1 - W0);
        const walkPts = levels.map((v, i): [number, number] => [wx(i), YB - KY * v]);
        const title = g.text(L, 98, say({ zh: "示意：每年在去年的基数上小幅调整", en: "a sketch: each year, a small change to last year's base" }), { size: 17, weight: 600, tone: "ink2" });
        const walk = g.path("M0 0", { stroke: "ink", sw: 2, fill: "none" });
        const SY = 322, SK = 9;
        const stripLabel = g.text(L, 376, say({ zh: "每年的变动", en: "each year's change" }), { size: 16, tone: "ink2" });
        const bars = ch.map((s, i) => g.rect(wx(i) + 0.3, s > 0 ? SY - s * SK : SY, Math.max(1, (W1 - W0) / n - 0.8), Math.abs(s) * SK, { fill: "ink3", stroke: "none", sw: 0 }));
        // The distribution of the changes, half a unit to a bin.
        const B0 = -3.5, BW = 0.5, NB = 14, HX = 700, HW = 30, HB = 600, HK = 3.2;
        const bin = (s: number) => Math.floor((s - B0) / BW);
        const cum = Array.from({ length: NB }, () => new Array<number>(n + 1).fill(0));
        ch.forEach((s, i) => { for (let b = 0; b < NB; b++) cum[b]![i + 1] = cum[b]![i]! + (bin(s) === b ? 1 : 0); });
        const histLabel = g.text(L, 470, say({ zh: "变动的分布", en: "distribution of the changes" }), { size: 16, tone: "ink2" });
        const axis = g.line(HX - 10, HB, HX + NB * HW + 10, HB, { stroke: "ink3", sw: 1.2 });
        const hbars = Array.from({ length: NB }, (_, b) => g.rect(HX + b * HW + 1, HB, HW - 2, 0, { fill: "ink3", stroke: "none", sw: 0, r: 1 }));
        const curvePts = Array.from({ length: 141 }, (_, i): [number, number] => {
          const x = -3.5 + (7 * i) / 140;
          return [HX + ((x - B0) / BW) * HW, HB - n * BW * phi(x) * HK];
        });
        const curve = g.path(polyline(curvePts), { stroke: "ink", sw: 2.4, fill: "none" });
        const normal = g.text(HX + 7 * HW + 64, HB - n * BW * phi(0) * HK + 6, say({ zh: "正态", en: "normal" }), { size: 17, weight: 700 });
        return (t) => {
          title.show(ramp(t, 0.2, 0.6));
          const k = n * ramp(t, 1.2, 12);
          walk.el.setAttribute("d", partial(walkPts, k));
          walk.show(ramp(t, 1, 1.3));
          stripLabel.show(ramp(t, 1.2, 1.6));
          bars.forEach((b, i) => b.show(i < k ? 1 : 0));
          histLabel.show(ramp(t, 1.6, 2));
          axis.show(ramp(t, 1.6, 2));
          const kk = Math.floor(k);
          hbars.forEach((b, j) => {
            const h = cum[j]![kk]! * HK;
            b.el.setAttribute("y", (HB - h).toFixed(2));
            b.el.setAttribute("height", h.toFixed(2));
            b.show(h > 0 ? 1 : 0);
          });
          curve.show(t >= 12.6 ? 1 : 0).draw(ramp(t, 12.6, 14));
          normal.show(ramp(t, 14, 14.4));
        };
      },
    },

    // ---- 4. The garbage can: the model, period 1 ----------------------------------------
    {
      sec: "sec-ag-garbage",
      head: { zh: "决策机会像一个垃圾桶", en: "A choice is like a garbage can" },
      text: {
        zh: "Cohen、March 与 Olsen 把决策机会比作垃圾桶。程序的每一期，问题和决策者各去缺口（需要量减已投入）最小的活跃机会；已投入不少于需要量，机会就做出。本书的例子：机会 U、V、W，四个问题，两个决策者。",
        en: "Cohen, March, and Olsen liken a choice opportunity to a garbage can. In each period of their program, problems and decision makers each go to the active choice with the smallest deficit (requirement minus energy expended); a choice is made once the energy expended reaches its requirement. The book's example: choices U, V, and W, four problems, two decision makers.",
      },
      seconds: 22.5,
      draw(g, say) {
        const view = traceView(g, say, {
          period: [[0, 0], [7.2, 1]],
          enter: [7.2, Infinity, Infinity],
          made: [Infinity, Infinity, Infinity],
          probs: [[8.2, 9.8, 0, 1]],
          makers: [[10.4, 12, 0, 1]],
          books: [[12.6, 14.2, 0, 1]],
          stage: 2.2,
        });
        // What the waiting problems and decision makers bring, and what the gauge shows.
        const pe = EX_CFG.problemEnergy[0]!, me = EX_CFG.makerEnergy[0]![0]!, sc = EX_CFG.solution[0]!;
        const legend = g.group();
        legend.rect(674, 474, 18, 18, { fill: PROBLEM, stroke: "none", sw: 0, r: 4 });
        legend.text(704, 488, say({ zh: `问题：各需要 ${num(pe)} 份精力`, en: `problems: each requires ${num(pe)} ${pe === 1 ? "unit" : "units"} of energy` }), { size: 17 });
        legend.circle(683, 546, 10, { fill: MAKER, stroke: "none", sw: 0 });
        legend.text(704, 552, say({ zh: `决策者：每期 ${num(me)} × 方案系数 ${num(sc)}`, en: `decision makers: ${num(me)} per period × solution coefficient ${num(sc)}` }), { size: 17 });
        return (t) => {
          view(t);
          legend.show(ramp(t, 2.4, 2.9));
        };
      },
    },

    // ---- 5. Period 2: flight ----------------------------------------------------------------
    {
      sec: "sec-ag-garbage",
      head: { zh: "第 2 期：U 以逃离做出", en: "Period 2: U is made by flight" },
      text: {
        zh: "第 2 期 V 出现，还没有人碰过，需要量按 1.1 计。问题比较：留在 U 的缺口是 4 − 1 = 3，去 V 是 1 + 1.1 = 2.1；决策者比较 3 与 1.1 − 0.5 = 0.6。全都去了 V。U 上没有问题，需要量为 0，靠第 1 期留下的精力做出：这是逃离。",
        en: "In period 2, V enters; no one has touched it, so it counts as requiring 1.1. The problems compare 4 − 1 = 3 for staying at U with 1 + 1.1 = 2.1 for going to V; the decision makers compare 3 with 1.1 − 0.5 = 0.6. All go to V. Now U has no problems, requires 0, and is made on the energy left from period 1: flight.",
      },
      seconds: 23,
      draw(g, say) {
        return traceView(g, say, {
          period: [[0, 1], [0.8, 2], [17.4, 3]],
          enter: [-Infinity, 0.8, Infinity],
          made: [Infinity, Infinity, Infinity].map((x, i) => (exDecision(i)?.period === 2 ? 15 : x)),
          probs: [[5.6, 7.2, 1, 2]],
          makers: [[10.6, 12.2, 1, 2]],
          books: [[12.8, 14.4, 1, 2], [18, 19.4, 2, 3]],
          compare: { p: 2, rows: [{ who: "problem", on: 1.6, pick: 4 }, { who: "maker", on: 7.8, pick: 9.6 }] },
        });
      },
    },

    // ---- 6. Periods 4 to 6: oversight and resolution ---------------------------------
    {
      sec: "sec-ag-garbage",
      head: { zh: "W 以忽略、V 以解决做出", en: "W by oversight, V by resolution" },
      text: {
        zh: "第 4 期 W 出现。问题比较：留在 V 是 4 − 2 = 2，去 W 是 2.1，于是留下；决策者比较 2 与 0.6，去了 W。W 没有问题，当期做出：忽略。决策者回到 V，第 6 期 V 的已投入达到 4，四个问题都解决。",
        en: "In period 4, W enters. The problems compare 4 − 2 = 2 for staying at V with 2.1 for going to W, and stay; the decision makers compare 2 with 0.6 and go to W, which has no problems and is made at once: oversight. The decision makers return to V; in period 6 its energy expended reaches 4, and all four problems are resolved.",
      },
      seconds: 22,
      draw(g, say) {
        const madeAt: Record<number, number> = { 2: -Infinity, 4: 12, 6: 18 };
        return traceView(g, say, {
          period: [[0, 3], [0.8, 4], [12.8, 5], [16, 6]],
          enter: [-Infinity, -Infinity, 0.8],
          made: [0, 1, 2].map((i) => madeAt[exDecision(i)!.period]!),
          probs: [[0, 0, 3, 3]],
          makers: [[8.4, 10, 3, 4], [13.2, 14.4, 4, 5]],
          books: [[10.4, 11.8, 3, 4], [14.6, 15.6, 4, 5], [16.4, 17.6, 5, 6]],
          compare: { p: 4, rows: [{ who: "problem", on: 1.6, pick: 4 }, { who: "maker", on: 5, pick: 7.2 }] },
          solved: 18.2,
        });
      },
    },

    // ---- 7. The article's Table 1 and the re-implementation ----------------------------
    {
      sec: "sec-ag-garbage",
      head: { zh: "复现了多数数值，一格没有", en: "Most cells reproduced, one not" },
      text: {
        zh: "论文比较了 81 种组织、324 次运行：除非逃离受到严格限制或在轻负荷下的少数情况，解决不是最常见的方式。本书重新实现了程序：重负荷一行与原文一致，其余相差不超过 0.04，只有一格相差 0.13，原因没有查明。",
        en: "The article compares 81 kinds of organization in 324 runs: resolution is not the most common style, except where flight is severely restricted or in a few cases under light load. This book's re-implementation agrees exactly on the heavy-load row and within 0.04 elsewhere, but one cell is 0.13 apart, for reasons not found.",
      },
      seconds: 25,
      draw(g, say) {
        const runs = allRuns();
        // The book's side as the article's: the mean of the per-run resolution shares of the
        // 36 runs of each cell, runs without any decision left out.
        const book = [0, 1, 2].map((l) => [0, 1, 2].map((a) => {
          const xs = runs.filter((x) => x.load === l && x.access === a).map((x) => resolutionShare(x.r)).filter((x) => !Number.isNaN(x));
          return Math.round(mean(xs) * 100) / 100;
        }));
        const art = ARTICLE_TABLE1.map((row) => [...row]);
        const diff = art.map((row, l) => row.map((v, a) => Math.abs(v - book[l]![a]!)));
        const worst = diff.flat().indexOf(Math.max(...diff.flat()));
        const wl = Math.floor(worst / 3), wa = worst % 3;
        const same = [0, 1, 2].filter((l) => diff[l]!.every((d) => d < 0.005));

        const X = [700, 880, 1060], Y = [232, 352, 472], BK = 100;
        const title = g.text(L, 98, say({ zh: "以解决做出的比例", en: "share of decisions made by resolution" }), { size: 17, weight: 600, tone: "ink2" });
        const heads = g.group();
        [{ zh: "访问不分段", en: "unsegmented" }, { zh: "分层级", en: "hierarchical" }, { zh: "专门化", en: "specialized" }].forEach((h, a) => heads.text(X[a]!, 164, say(h), { size: 16, tone: "ink2", anchor: "middle" }));
        [{ zh: "轻负荷", en: "light load" }, { zh: "中负荷", en: "moderate load" }, { zh: "重负荷", en: "heavy load" }].forEach((h, l) => heads.text(L, Y[l]! + 6, say(h), { size: 16, tone: "ink2" }));
        const cells = [0, 1, 2].flatMap((l) => [0, 1, 2].map((a) => {
          const x0 = X[a]! - 74, y = Y[l]!;
          const box = g.rect(X[a]! - 84, y - 40, 168, 80, { fill: "paper", stroke: "rule", sw: 1.2, r: 8 });
          const ag = g.group();
          ag.rect(x0, y - 22, art[l]![a]! * BK, 14, { fill: "none", stroke: "ink2", sw: 1.6, r: 2 });
          ag.text(x0 + BK + 10, y - 10, two(art[l]![a]!), { size: 16, tone: "ink2" });
          const bg = g.group();
          bg.rect(x0, y + 6, book[l]![a]! * BK, 14, { fill: "ink", stroke: "none", sw: 0, r: 2 });
          bg.text(x0 + BK + 10, y + 19, two(book[l]![a]!), { size: 16, weight: 700 });
          return { box, ag, bg, l, a };
        }));
        const key = g.group();
        key.rect(L + 4, 566, 30, 14, { fill: "none", stroke: "ink2", sw: 1.6, r: 2 });
        key.text(L + 44, 579, say({ zh: "原文（表 1）", en: "the article (Table 1)" }), { size: 16, tone: "ink2" });
        key.rect(L + 260, 566, 30, 14, { fill: "ink", stroke: "none", sw: 0, r: 2 });
        key.text(L + 300, 579, say({ zh: "本书的程序", en: "this book's program" }), { size: 16 });
        const sameMark = g.group();
        for (const l of same) sameMark.text(X[2]! + 96, Y[l]! + 6, say({ zh: "一致", en: "agrees" }), { size: 16, weight: 700 });
        const ring = g.rect(X[wa]! - 88, Y[wl]! - 44, 176, 88, { fill: "none", stroke: "ink", sw: 2.4, r: 10, dash: "7 5" });
        // The column's 0.13 is this cell's difference.
        if (two(diff[wl]![wa]!) !== "0.13") throw new Error("ch19: the unexplained cell is not 0.13 apart");
        return (t) => {
          title.show(ramp(t, 0.2, 0.6));
          heads.show(ramp(t, 0.6, 1.1));
          cells.forEach((c, i) => {
            c.box.show(ramp(t, 0.8, 1.2));
            c.ag.show(stagger(t, 1.6, 0.25, i, 0.4));
            c.bg.show(stagger(t, 5.6, 0.35, i, 0.4));
          });
          key.show(ramp(t, 1.4, 1.8));
          sameMark.show(ramp(t, 10.2, 10.7));
          ring.show(ramp(t, 13, 13.5));
        };
      },
    },

    // ---- 8. The figure's default organization, and specialized access -------------------
    {
      sec: "sec-ag-garbage",
      head: { zh: "问题总被带到最新的机会", en: "Always to the newest choice" },
      text: {
        zh: "中负荷、访问不分段、决策专门化、精力均等时，问题总转到最新的机会，旧机会以逃离做出：四种进入顺序合计 36 个决定全是逃离，20 个问题都没解决。访问换成专门化，逃离消失，28 个决定中 15 个靠解决。",
        en: "With moderate load, unsegmented access, specialized decisions, and equal energy, problems always move to the newest choice, and the old one is made by flight: over the four entry orders, all 36 decisions are made by flight, and none of the 20 problems is resolved. With specialized access, flight disappears; 15 of the 28 decisions are made by resolution.",
      },
      seconds: 25,
      draw(g, say) {
        const codes = ["1021", "1221"];
        const phases = codes.map((code, n) => {
          const cfg = articleConfig(parseCode(code), "a", "a");
          const r = run(cfg);
          const pg = g.group();
          pg.text(L, 96, orgName(say, code), { size: 17, weight: 600, tone: "ink2", width: 560, lh: 1.35 });
          const view = binsView(pg.group(), say, cfg, r);
          const one = pg.text(L, 528, say({ zh: `这次运行（进入顺序 a、a）：${styleCounts(say, r.styles)}；${r.stats.KW} 个问题没有解决`, en: `this run (entry orders a, a): ${styleCounts(say, r.styles)}; ${r.stats.KW} ${r.stats.KW === 1 ? "problem" : "problems"} unresolved` }), { size: 16, width: R - L, lh: 1.35 });
          return { pg, view, one, n };
        });
        // The column's totals over the four entry orders, as the program gives them.
        const [s0, s1] = codes.map((code) => averageOverEntries(parseCode(code)));
        if (!(s0!.decisions === 36 && s0!.styles.flight === 36 && s0!.stats.KW === 20 && s1!.decisions === 28 && s1!.styles.resolution === 15 && s1!.styles.flight === 0)) {
          throw new Error("ch19: the four-order totals differ from the column");
        }
        const key = g.group();
        key.text(L, 628, say({ zh: "解 = 解决　忽 = 忽略　逃 = 逃离", en: "R = resolution, O = oversight, F = flight" }), { size: 15, tone: "ink3" });
        const clock = g.text(R, 140, "", { size: 20, weight: 700, anchor: "end" });
        // Phase one: periods 1 to 10 at 0.7 s, then on to 20, where nothing changes.
        const A = (t: number) => (t < 8.4 ? Math.max(0, Math.min(10, (t - 1.4) / 0.7)) : 10 + 10 * ramp(t, 8.4, 9));
        const B = (t: number) => Math.max(0, Math.min(20, (t - 12.8) / 0.35));
        return (t) => {
          const second = t >= 12.4;
          const rr = second ? B(t) : A(t);
          phases.forEach((ph) => {
            const on = ph.n === 0 ? ramp(t, 0.2, 0.7) * (1 - ramp(t, 12, 12.4)) : ramp(t, 12.4, 12.8);
            ph.pg.show(on);
            ph.view(ph.n === 0 ? A(t) : B(t));
            ph.one.show(ph.n === 0 ? ramp(t, 9.2, 9.6) : ramp(t, 20.2, 20.6));
          });
          key.show(ramp(t, 3, 3.4));
          const p = Math.max(1, Math.ceil(rr - 1e-9));
          clock.set(say({ zh: `第 ${p} 期`, en: `period ${p}` })).show(second ? ramp(t, 12.4, 12.8) : ramp(t, 1.2, 1.6));
        };
      },
    },

    // ---- 9. Multiple streams ----------------------------------------------------------------
    {
      sec: "sec-ag-streams",
      head: { zh: "三股源流在窗口里汇合", en: "Three streams, one window" },
      text: {
        zh: "Kingdon 认为，重大的政策改变要等问题流、政策流、政治流在短暂的政策窗口里汇合。注意力跳得快，方案成形慢，政策企业家预先备好方案。这是从访谈和案例归纳出的框架，访谈做了 240 次。",
        en: "Kingdon holds that a marked policy change waits until the problem, policy, and politics streams come together in a brief policy window. Attention lurches quickly, solutions take shape slowly, and policy entrepreneurs prepare solutions in advance. The framework is drawn from cases and from 240 interviews.",
      },
      seconds: 24,
      draw(g, say) {
        // The chapter's constructed Moot case, drawn on the three streams. The shapes are a
        // picture of the framework; nothing here is measured.
        const T0 = 620, T1 = R - 6, tx = (u: number) => T0 + u * (T1 - T0);
        const LANES = [174, 318, 462];
        const OPEN = 0.62, SHUT = 0.74;
        const names: Array<[Tr, Tone]> = [[{ zh: "问题流", en: "problem stream" }, PROBLEM], [{ zh: "政策流", en: "policy stream" }, SOLUTION], [{ zh: "政治流", en: "politics stream" }, MAKER]];
        const base = g.group();
        names.forEach(([n, tone], i) => {
          base.text(L, LANES[i]! + 6, say(n), { size: 18, weight: 700, tone });
          base.line(T0, LANES[i]! + 40, T1, LANES[i]! + 40, { stroke: "rule", sw: 1.2 });
        });
        const win = g.rect(tx(OPEN), 108, tx(SHUT) - tx(OPEN), 420, { fill: "mark", stroke: "none", sw: 0, r: 8 });
        const winText = g.text((tx(OPEN) + tx(SHUT)) / 2, 100, say({ zh: "政策窗口", en: "policy window" }), { size: 17, weight: 700, anchor: "middle" });
        // Attention to the problem: low, then a jump at the focal event, then gone.
        const att = (u: number) => 0.12 + 0.05 * Math.sin(u * 23) + 0.8 * Math.exp(-(((u - OPEN - 0.04) / 0.035) ** 2));
        const attPts = Array.from({ length: 201 }, (_, i): [number, number] => [tx(i / 200), LANES[0]! + 38 - 92 * att(i / 200)]);
        const attLine = g.path("M0 0", { stroke: PROBLEM, sw: 2.6, fill: "none" });
        const event = g.text(tx(OPEN) - 16, LANES[0]! - 22, say({ zh: "升级后丢了数据", en: "data lost on upgrade" }), { size: 16, weight: 600, anchor: "end" });
        // The solution forms slowly and is ready long before.
        const ready = 0.46;
        const sol = g.rect(tx(0.04), LANES[1]! + 18, 0, 16, { fill: SOLUTION, stroke: "none", sw: 0, r: 3 });
        const solText = g.text(tx(0.04), LANES[1]! + 4, say({ zh: "新存储引擎，早已备好", en: "new storage engine, long prepared" }), { size: 16 });
        // Politics: maintainers willing to touch the storage layer, in that week.
        const polPts = (u: number) => LANES[2]! + 38 - (u > OPEN && u < SHUT + 0.02 ? 60 : 8);
        const pol = g.path("M0 0", { stroke: MAKER, sw: 2.6, fill: "none" }).dash("10 6");
        const polText = g.text(tx(OPEN) - 16, LANES[2]! - 6, say({ zh: "愿意动存储层的维护者", en: "maintainers willing to touch storage" }), { size: 16, weight: 600, anchor: "end" });
        const cursor = g.line(0, 108, 0, 530, { stroke: "ink2", sw: 1.4, dash: "3 4" });
        const chip = g.rect(0, 0, 28, 28, { fill: SOLUTION, stroke: "none", sw: 0, r: 5 });
        const reviewed = g.text((tx(OPEN) + tx(SHUT)) / 2, 572, say({ zh: "引擎这一周得到评审", en: "the engine is reviewed this week" }), { size: 17, weight: 700, anchor: "middle" });
        const caseText = g.text(L, 620, say({ zh: "本书为说明这个框架构造的情形", en: "a situation this book constructed to illustrate the framework" }), { size: 15, tone: "ink3" });
        return (t) => {
          base.show(ramp(t, 0.2, 0.7));
          caseText.show(ramp(t, 0.6, 1));
          const uu = (t < 2 ? 0 : clamp01((t - 2) / 12));
          attLine.el.setAttribute("d", partial(attPts, 200 * uu));
          attLine.show(t >= 2 ? 1 : 0);
          event.show(uu > OPEN + 0.04 ? 1 : 0);
          const sw = Math.max(0, Math.min(uu, ready) - 0.04) * (T1 - T0);
          sol.el.setAttribute("width", sw.toFixed(2));
          sol.show(uu > 0.05 ? 1 : 0);
          solText.show(uu >= ready ? ramp(t, 2 + 12 * ready, 2.4 + 12 * ready) : 0);
          const pp = Array.from({ length: 101 }, (_, i): [number, number] => [tx(i / 100), polPts(i / 100)]);
          pol.el.setAttribute("d", partial(pp, 100 * uu));
          pol.show(t >= 2 ? 1 : 0);
          polText.show(uu > OPEN + 0.02 ? 1 : 0);
          const open = uu >= OPEN ? 1 : 0;
          win.show(open * (uu < SHUT ? 1 : 0.55));
          winText.show(open);
          cursor.show(t >= 2 && t < 14.6 ? 1 : 0).shift(tx(uu), 0);
          // The ready solution is carried into the window while it is open.
          const c = ramp(t, 2 + 12 * (OPEN + 0.02), 2 + 12 * (SHUT - 0.02));
          const cx = lerp(tx(ready) - 14, (tx(OPEN) + tx(SHUT)) / 2 - 14, c), cy = lerp(LANES[1]! + 12, 490, c);
          chip.shift(cx, cy).show(uu >= ready ? 1 : 0);
          reviewed.show(ramp(t, 2 + 12 * SHUT, 2.4 + 12 * SHUT));
        };
      },
    },

    // ---- 10. The shape of budget changes ---------------------------------------------------
    {
      sec: "sec-ag-punctuated",
      head: { zh: "预算变动尖峰厚尾", en: "Leptokurtic budget changes" },
      text: {
        zh: "美国国会预算授权 1947 至 2003 财年的年度变动，比标准差相同的正态分布尖峰厚尾；七国和两类地方政府的预算也是这样。纯粹的渐进调整不能单独解释。不过汇集方差不同的序列，也会尖峰厚尾。",
        en: "Annual changes in US congressional budget authority, fiscal years 1947–2003, are leptokurtic against a normal distribution with the same standard deviation; so are budgets in seven countries and two kinds of subnational government. Pure incrementalism cannot explain this alone. Yet pooling series with different variances also makes changes leptokurtic.",
      },
      seconds: 25,
      draw(g, say) {
        // Left: the shape the chapter describes, without its data (none is printed): a
        // Laplace density against the normal of the same standard deviation, both drawn
        // in units of that deviation. It is higher at zero, lower at one deviation and
        // higher at three, which is what "leptokurtic" says.
        const lap = (x: number) => Math.exp(-Math.SQRT2 * Math.abs(x)) / Math.SQRT2;
        if (!(lap(0) > phi(0) && lap(1) < phi(1) && lap(3) > phi(3))) throw new Error("ch19: the sketch is not leptokurtic");
        // Right: the pooled example, computed: half N(0, 1), half N(0, 3²).
        const [s1, s2] = POOLED as [number, number];
        const v = (s1 ** 2 + s2 ** 2) / 2, sd = Math.sqrt(v);
        const kPooled = (3 * (s1 ** 4 + s2 ** 4)) / 2 / v ** 2;
        const mix = (x: number) => 0.5 * phi(x / s1) / s1 + 0.5 * phi(x / s2) / s2;

        const panel = (x0: number, w: number, top: number, h: number, xr: number, ymax: number) => ({
          px: (x: number) => x0 + ((x + xr) / (2 * xr)) * w,
          py: (y: number) => top + h - (y / ymax) * h,
        });
        const A = panel(L + 10, 380, 150, 330, 4, 0.75);
        const left = g.group();
        left.text(L, 98, say({ zh: "年度变动的形状（示意，无刻度）", en: "the shape of annual changes (sketch, no scale)" }), { size: 16, weight: 600, tone: "ink2", width: 400, lh: 1.3 });
        left.line(A.px(-4), A.py(0), A.px(4), A.py(0), { stroke: "ink3", sw: 1.2 });
        const xs = Array.from({ length: 241 }, (_, i) => -4 + (8 * i) / 240);
        const normA = g.path(polyline(xs.map((x): [number, number] => [A.px(x), A.py(phi(x))])), { stroke: "ink3", sw: 2, dash: "6 5", fill: "none" });
        const obs = g.path(polyline(xs.map((x): [number, number] => [A.px(x), A.py(lap(x))])), { stroke: "ink", sw: 2.6, fill: "none" });
        const notes = g.group();
        notes.text(A.px(0) + 14, A.py(lap(0)) + 8, say({ zh: "小变动更多", en: "more small" }), { size: 16, weight: 600 });
        notes.text(A.px(1.35) + 4, A.py(phi(1.35)) - 14, say({ zh: "中等的更少", en: "fewer moderate" }), { size: 16, weight: 600 });
        notes.text(A.px(3.1), A.py(lap(3.1)) - 34, say({ zh: "大变动更多", en: "more large" }), { size: 16, weight: 600, anchor: "middle" });
        const legA = g.group();
        legA.line(L + 10, 534, L + 46, 534, { stroke: "ink3", sw: 2, dash: "6 5" });
        legA.text(L + 56, 540, say({ zh: "标准差相同的正态，峰度 3", en: "normal, same standard deviation: kurtosis 3" }), { size: 16, tone: "ink2" });
        legA.line(L + 10, 568, L + 46, 568, { stroke: "ink", sw: 2.6 });
        legA.text(L + 56, 574, say({ zh: "尖峰厚尾，峰度大于 3", en: "leptokurtic: kurtosis above 3" }), { size: 16 });

        const B = panel(906, 300, 150, 330, 9, 0.3);
        const right = g.group();
        right.text(896, 98, say({ zh: `一半标准差 ${s1}、一半 ${s2}，汇集`, en: `half with standard deviation ${s1},\nhalf with ${s2}, pooled` }), { size: 16, weight: 600, tone: "ink2", width: 320, lh: 1.3 });
        right.line(B.px(-9), B.py(0), B.px(9), B.py(0), { stroke: "ink3", sw: 1.2 });
        const xb = Array.from({ length: 241 }, (_, i) => -9 + (18 * i) / 240);
        const parts = [s1, s2].map((s) => g.path(polyline(xb.map((x): [number, number] => [B.px(x), B.py(0.5 * phi(x / s) / s)])), { stroke: "ink3", sw: 1.4, fill: "none" }));
        const normB = g.path(polyline(xb.map((x): [number, number] => [B.px(x), B.py(phi(x / sd) / sd)])), { stroke: "ink3", sw: 2, dash: "6 5", fill: "none" });
        const pooled = g.path(polyline(xb.map((x): [number, number] => [B.px(x), B.py(mix(x))])), { stroke: "ink", sw: 2.6, fill: "none" });
        const kText = g.text(B.px(0), 540, say({ zh: `峰度约 ${kPooled.toFixed(1)}（本书的计算）`, en: `kurtosis ≈ ${kPooled.toFixed(1)} (the book's calculation)` }), { size: 17, weight: 700, anchor: "middle" });
        const each = g.text(B.px(0), 574, say({ zh: "每一部分都是正态的", en: "each part is normal" }), { size: 16, tone: "ink2", anchor: "middle" });
        return (t) => {
          left.show(ramp(t, 0.2, 0.7));
          normA.show(t >= 1 ? 1 : 0).draw(ramp(t, 1, 2.4));
          obs.show(t >= 2.6 ? 1 : 0).draw(ramp(t, 2.6, 4.4));
          legA.show(ramp(t, 1.6, 2));
          notes.show(ramp(t, 5, 5.6));
          right.show(ramp(t, 12, 12.5));
          parts.forEach((p, i) => p.show(ramp(t, 12.6 + 0.6 * i, 13.2 + 0.6 * i)));
          each.show(ramp(t, 13.4, 13.8));
          normB.show(ramp(t, 14.4, 14.9));
          pooled.show(t >= 15 ? 1 : 0).draw(ramp(t, 15, 16.4));
          kText.show(ramp(t, 16.8, 17.3));
        };
      },
    },

    // ---- 11. Friction, the book's illustration ------------------------------------------------
    {
      sec: "sec-ag-punctuated",
      head: { zh: "本书的示意：摩擦与释放", en: "The book's illustration: friction" },
      text: {
        zh: "本书按 Jones 与 Baumgartner 描述的想法构造的示意模型：压力不超过阈值 C 时只反应一部分（比例 λ），其余累积；越过时一次释放。C = 3、λ = 0.4，5 个种子各 100,000 期，峰度平均 15.6，他们印出 370.89；λ 较小时，随 λ 变化的方向也不同。",
        en: "The book's illustration, after Jones and Baumgartner's idea: within a threshold C, only a share λ of each signal gets a response and the rest accumulates; past C, all is released at once. At C = 3 and λ = 0.4, 5 seeds of 100,000 periods give a mean kurtosis of 15.6; they print 370.89. For small λ, its direction of change with λ also differs from theirs.",
      },
      seconds: 23.5,
      draw(g, say) {
        const runs = SEEDS.map((s) => simulate(FRICTION, s, PERIODS));
        const sds = runs.map((r) => standardDeviation(r.response));
        const k = mean(runs.map((r) => kurtosis(r.response)));
        const near = mean(runs.map((r, i) => shareWithin(r.response, 0.1 * sds[i]!)));
        const far = mean(runs.map((r, i) => r.response.filter((x) => Math.abs(x) > 3 * sds[i]!).length / PERIODS));
        // The first periods of the first seed.
        const N = 100, first = runs[0]!;
        const X0 = L + 76, X1 = R - 4, px = (i: number) => X0 + ((i + 0.5) / N) * (X1 - X0);
        const PY = 196, PK = 22, RY = 352, RK = 15;
        const top = g.group();
        top.text(L, 98, say({ zh: `本书的示意模型，C = ${FRICTION.threshold}，λ = ${FRICTION.leakage}：前 ${N} 期`, en: `the book's illustration, C = ${FRICTION.threshold}, λ = ${FRICTION.leakage}: the first ${N} periods` }), { size: 16, weight: 600, tone: "ink2" });
        top.text(L, PY + 6, say({ zh: "压力", en: "pressure" }), { size: 16, tone: "ink2" });
        top.text(L, RY + 6, say({ zh: "反应", en: "response" }), { size: 16, tone: "ink2" });
        top.line(X0, PY, X1, PY, { stroke: "rule", sw: 1 });
        for (const s of [1, -1]) top.line(X0, PY - s * FRICTION.threshold * PK, X1, PY - s * FRICTION.threshold * PK, { stroke: "ink3", sw: 1.2, dash: "5 4" });
        top.text(X0 - 8, PY - FRICTION.threshold * PK + 5, `+${FRICTION.threshold}`, { size: 15, tone: "ink3", anchor: "end" });
        top.text(X0 - 8, PY + FRICTION.threshold * PK + 5, `−${FRICTION.threshold}`, { size: 15, tone: "ink3", anchor: "end" });
        top.line(X0, RY, X1, RY, { stroke: "rule", sw: 1 });
        const pPts = first.pressure.slice(0, N).map((x, i): [number, number] => [px(i), PY - x * PK]);
        const pressure = g.path("M0 0", { stroke: "ink3", sw: 1.8, fill: "none" });
        const resp = first.response.slice(0, N).map((x, i) => g.rect(px(i) - 2.4, x > 0 ? RY - x * RK : RY, 4.8, Math.max(0.6, Math.abs(x) * RK), { fill: "ink2", stroke: "none", sw: 0 }));
        const dots = first.crossed.slice(0, N).map((c, i) => (c ? g.circle(px(i), PY - first.pressure[i]! * PK, 4.5, { fill: "ink", stroke: "paper", sw: 1.4 }) : null));
        // The distribution of 500,000 responses, each run in its own standard deviations.
        const LO = -5, HI = 5, NB = 40, BW = (HI - LO) / NB;
        const counts = new Array<number>(NB).fill(0);
        runs.forEach((r, i) => { for (const x of r.response) { const b = Math.floor((x / sds[i]! - LO) / BW); if (b >= 0 && b < NB) counts[b]!++; } });
        const total = SEEDS.length * PERIODS;
        const dens = counts.map((c) => c / total / BW);
        const HX = L + 76, HW = 430, HB = 610, HH = 150, ymax = Math.max(...dens) * 1.05;
        const hx = (x: number) => HX + ((x - LO) / (HI - LO)) * HW, hy = (y: number) => HB - (y / ymax) * HH;
        const hist = g.group();
        hist.text(L, 438, say({ zh: `${SEEDS.length} 个种子各 ${PERIODS.toLocaleString("en-US")} 期的反应`, en: `responses, ${SEEDS.length} seeds × ${PERIODS.toLocaleString("en-US")} periods` }), { size: 16, weight: 600, tone: "ink2" });
        hist.line(HX, HB, HX + HW, HB, { stroke: "ink3", sw: 1.2 });
        dens.forEach((d, b) => { if (d > 0) hist.rect(hx(LO + b * BW) + 0.5, hy(d), HW / NB - 1, HB - hy(d), { fill: "ink3", stroke: "none", sw: 0 }); });
        const xs = Array.from({ length: 201 }, (_, i) => LO + ((HI - LO) * i) / 200);
        hist.path(polyline(xs.map((x): [number, number] => [hx(x), hy(phi(x))])), { stroke: "ink", sw: 1.8, dash: "5 4", fill: "none" });
        hist.text(hx(0), HB + 22, "0", { size: 15, tone: "ink3", anchor: "middle" });
        hist.text(hx(3), HB + 22, "3σ", { size: 15, tone: "ink3", anchor: "middle" });
        hist.text(hx(-3), HB + 22, "−3σ", { size: 15, tone: "ink3", anchor: "middle" });
        const stats = g.group();
        const SX = HX + HW + 30;
        stats.text(SX, 486, say({ zh: `峰度 ${k.toFixed(1)}，正态为 3`, en: `kurtosis ${k.toFixed(1)}, normal 3` }), { size: 18, weight: 700 });
        stats.text(SX, 526, say({ zh: `离 0 不到 0.1σ：${pct(near, 1)}，正态 ${pct(within(0.1), 1)}`, en: `within 0.1σ of 0: ${pct(near, 1)}, normal ${pct(within(0.1), 1)}` }), { size: 16, width: R - SX, lh: 1.3 });
        stats.text(SX, 582, say({ zh: `超过 3σ：${pct(far, 2)}，正态 ${pct(1 - within(3), 2)}`, en: `beyond 3σ: ${pct(far, 2)}, normal ${pct(1 - within(3), 2)}` }), { size: 16, width: R - SX, lh: 1.3 });
        return (t) => {
          top.show(ramp(t, 0.2, 0.7));
          const n = N * ramp(t, 1.2, 11.2);
          pressure.el.setAttribute("d", partial(pPts, n - 0.5));
          pressure.show(t >= 1.2 ? 1 : 0);
          resp.forEach((r, i) => r.show(i < n ? 1 : 0));
          dots.forEach((d, i) => d?.show(i < n ? 1 : 0));
          hist.show(ramp(t, 12, 12.6));
          stats.show(ramp(t, 13.4, 13.9));
        };
      },
    },

    // ---- 12. Limits ----------------------------------------------------------------------------
    {
      sec: "sec-ag-limits",
      head: { zh: "描述先后，不规定先后", en: "Describing, not prescribing" },
      text: {
        zh: "本章的模型说明组织和政府实际上怎样决定先处理什么，不说明应当怎样决定。可行不等于好：排在后面的目标要等很久，垃圾桶模型里大量决定没有解决任何问题。",
        en: "The chapter's models describe how organizations and governments actually decide what to deal with first, not how they should. Workable does not mean good: a goal further down the order waits a long time, and in the garbage can model many decisions resolve no problem at all.",
      },
      seconds: 21.5,
      draw(g, say) {
        // The six months again: the attended goal of each month.
        const left = g.group();
        left.text(L, 110, say({ zh: "六个月里关注的目标", en: "the goal attended to, by month" }), { size: 17, weight: 600, tone: "ink2" });
        // The English row name "performance" is wider than the original's; the grid and
        // the decisions beside it move right to leave it room.
        const CW = 54, CH = 54, DY = 80, X0 = L + (say.lang === "en" ? 112 : 84), Y0 = 156;
        GOALS.forEach((goal, c) => {
          left.text(L, Y0 + DY * c + 34, say(goal.name), { size: 16, tone: "ink2" });
          MONTHS.forEach((_, k) => left.rect(X0 + CW * k, Y0 + DY * c + 4, CW - 8, CH - 8, { fill: "paper", stroke: "ink3", sw: 1.2, r: 4 }));
        });
        // The attended goal of each month fills in, month by month.
        const fills = MONTHS.map((_, k) => g.rect(X0 + CW * k, Y0 + DY * ATTENDED[k]! + 4, CW - 8, CH - 8, { fill: "ink2", stroke: "ink3", sw: 1.2, r: 4 }));
        MONTHS.forEach((_, k) => left.text(X0 + CW * k + (CW - 8) / 2, Y0 + DY * 2 + CH + 28, String(k + 1), { size: 15, tone: "ink3", anchor: "middle" }));
        // The worked example's three decisions and what each solved.
        const RX = say.lang === "en" ? 944 : 924;
        const head = g.text(RX, 110, say({ zh: "例子里的三个决定", en: "the example's three decisions" }), { size: 17, weight: 600, tone: "ink2" });
        const order = [...EX.decisions].sort((a, b) => a.period - b.period);
        const rows = order.map((d, n) => {
          const y = Y0 + DY * n;
          const right = g.group();
          right.rect(RX, y + 4, 44, CH - 8, { fill: "decidedSoft", stroke: "decided", sw: 2.2, r: 5 });
          right.text(RX + 22, y + 34, EX_NAMES[d.choice]!, { size: 18, weight: 700, tone: "ink", anchor: "middle" });
          right.text(RX + 60, y + 34, say({ zh: `${STYLE[d.style].zh}，解决 ${d.solved.length} 个问题`, en: `${STYLE[d.style].en}, ${d.solved.length} resolved` }), { size: 17 });
          return right;
        });
        return (t) => {
          left.show(ramp(t, 0.3, 0.8));
          fills.forEach((f, k) => f.show(stagger(t, 1, 0.5, k, 0.3)));
          head.show(ramp(t, 4.4, 4.8));
          rows.forEach((r, n) => r.show(stagger(t, 5, 0.8, n, 0.4)));
        };
      },
    },
  ],
  takeaways: [
    { zh: "注意力不够分时，先看到什么，常常决定选到什么。", en: "When attention cannot be spread over everything, what is seen first often decides what is chosen." },
    { zh: "在 Cohen、March 与 Olsen 的程序里，多数决定靠逃离或忽略做出，结果对负荷很敏感。", en: "In Cohen, March, and Olsen's program, most decisions are made by flight or oversight, and results depend on load." },
    { zh: "在已调查的预算里，变动尖峰厚尾，纯粹的渐进调整不能单独解释；来源仍有争议。", en: "Surveyed budget changes are leptokurtic, which pure incrementalism alone cannot explain; the cause is disputed." },
  ],
});
