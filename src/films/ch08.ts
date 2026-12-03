// The film of chapter 8, majority rule. It tells the chapter in its order, on the
// chapter's own profiles (src/sim/mj-profiles.ts) counted by its own code
// (src/sim/voting.ts, src/sim/mj-may.ts): Moot's two options and majority rule as
// the sign of a sum, May's four conditions, the rules that each break one of them
// (each shown on a profile found by searching the rule's table), the three-option
// cycle with each pairwise vote counted on the ballots, how often there is no
// Condorcet winner under the impartial culture (noCondorcetWinnerTable, as the
// figure mj-cycles draws it), Condorcet's 81 voters against any decreasing scores,
// the 21 ballots counted five ways on the same ballots (plurality, two-round runoff,
// instant-runoff voting, the Borda count, the Condorcet winner), the release
// cadences with their single peaks and voter 5's peak moved from 8 to 3 weeks as
// the figure mj-peaks moves it, and the Kemeny ranking of seven cycling ballots.
// Left to the page: the proof of May's theorem, the rule without universal domain
// and the full census table, Condorcet's 60 voters (plurality, the runoff and the
// cyclic variant), the agenda, the top cycle, the proposition that the Borda count
// never elects a Condorcet loser and Fishburn's generalization, the edits in the
// ballot lab, the valley and the axis of the cycle, the proof of Black's theorem,
// the derivation of the Kemeny ranking, the best option against the best ranking
// on the 81 voters, the jury theorem, the limits, and the exercises.
//
// Options keep their tone in every scene: A blue, B orange, C aqua, D violet,
// E ochre, as in the chapter's figures.

import { AREA, beat, ease, film, lerp, measure, ramp, stagger, window01, type Chip, type Group, type Mark, type Say, type TextMark, type Tone, type Tr } from "./kit.ts";
import {
  borda, condorcetWinner, expand, irv, kemeny, majorityComponents, mallowsPosterior, medianPeak, name, noCondorcetWinnerTable, pairwise,
  parseProfile, permutations, plurality, positional, rankingFromIdeal, runoff, type Profile, type Ranking,
} from "../sim/voting.ts";
import { CONDORCET_81, FIVE, KEMENY_SEVEN, MOOT_CYCLE, MOOT_LABELS, MOOT_TWO, RELEASE } from "../sim/mj-profiles.ts";
import { alwaysTie, conditions, defaultUnless, dictator, inverseMajority, majority, supermajority, tabulate, type Decision, type Vote } from "../sim/mj-may.ts";

const L = AREA.x + 12; // the drawing's left edge
const R = AREA.x + AREA.w - 12; // and its right edge

// ---- Numbers and small pieces ---------------------------------------------------

const TONES: Tone[] = ["a", "b", "c", "d", "e"];
const toneOf = (o: number): Tone => TONES[o] ?? "ink3";
// At most d decimals, without trailing zeros: 9, 50.5, 45.43.
const num = (v: number, d = 2) => String(Number(v.toFixed(d)));
const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");
const voteName = (v: Vote) => (v === 1 ? "A" : "B");
const voteTone = (v: Vote): Tone => (v === 1 ? "a" : "b");

// The ballots of a profile as the chapter's figures draw them: one column per
// ranking, its count on top, the options from first place down.
interface Column { x: number; ys: number[]; ranking: Ranking; count: TextMark; chips: Chip[]; hl: Mark[] }
function ballots(g: Group, p: Profile, o: { x: number; y: number; col: number; size: number; step: number }): Column[] {
  return p.map((grp, i) => {
    const x = o.x + o.col * i;
    const count = g.text(x, o.y, String(grp.count), { size: 18, weight: 700, anchor: "middle" });
    const ys: number[] = [], hl: Mark[] = [], chips: Chip[] = [];
    grp.ranking.forEach((opt, r) => {
      const y = o.y + 12 + r * o.step;
      ys.push(y);
      // An outline just outside the chip: this ballot's choice in the count shown.
      hl.push(g.rect(x - o.size / 2 - 4, y - 4, o.size + 8, o.size + 8, { fill: "none", stroke: "ink", sw: 2.6, r: o.size * 0.2 + 3 }));
      chips.push(g.chip(x - o.size / 2, y, name(opt), toneOf(opt), o.size));
    });
    return { x, ys, ranking: grp.ranking, count, chips, hl };
  });
}

// An option as a node of a majority graph.
function node(g: Group, x: number, y: number, o: number, r = 28) {
  const n = g.group();
  n.circle(x, y, r, { fill: toneOf(o), stroke: "none", sw: 0 });
  n.text(x, y + 8, name(o), { size: 22, weight: 700, tone: "paper", anchor: "middle" });
  return n;
}
// An arrow between two nodes, from the side a majority prefers, stopping short of both.
function edge(g: Group, a: [number, number], b: [number, number], gap: number) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  return g.arrow(a[0] + ux * gap, a[1] + uy * gap, b[0] - ux * (gap + 3), b[1] - uy * (gap + 3), { stroke: "ink2", sw: 2.4, head: 11 });
}
// Where an edge's count goes: beside its middle, away from the centre of the graph.
function beside(a: [number, number], b: [number, number], c: [number, number], off: number): [number, number] {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  let nx = -(b[1] - a[1]), ny = b[0] - a[0];
  const k = Math.hypot(nx, ny);
  nx /= k; ny /= k;
  if (nx * (mx - c[0]) + ny * (my - c[1]) < 0) { nx = -nx; ny = -ny; }
  return [mx + nx * off, my + ny * off + 6];
}

// ---- May's conditions: a profile that shows a rule breaking one ------------------

const N_MAY = 5;
const kFor = (k: number): Vote[] => Array.from({ length: N_MAY }, (_, i) => (i < k ? 1 : -1) as Vote);
type Cond = 0 | 1 | 2; // anonymity, neutrality, positive responsiveness
interface Counter { before: Vote[]; after: Vote[]; cond: Cond; need: Decision | "same" }
// Searched over the profiles where the first k voters vote A: the same votes handed
// to other voters, every vote reversed, or one more voter switching to A.
function counterexample(f: (v: Vote[]) => Decision, cond: Cond): Counter | null {
  if (cond === 0) {
    for (let k = 1; k < N_MAY; k++) {
      const v = kFor(k), w = v.slice().reverse();
      if (f(v) !== f(w)) return { before: v, after: w, cond, need: "same" };
    }
  } else if (cond === 1) {
    for (let k = N_MAY; k >= 0; k--) {
      const v = kFor(k), w = v.map((x) => -x as Vote);
      if (f(w) !== -f(v)) return { before: v, after: w, cond, need: (f(v) === 0 ? 0 : -f(v)) as Decision };
    }
  } else {
    for (let k = N_MAY - 1; k >= 0; k--) {
      const v = kFor(k), w = kFor(k + 1);
      if (f(v) >= 0 && f(w) !== 1) return { before: v, after: w, cond, need: 1 };
    }
  }
  return null;
}

const CONDS: Tr[] = [{ zh: "匿名性", en: "anonymity" }, { zh: "中立性", en: "neutrality" }, { zh: "正向回应性", en: "positive responsiveness" }];

// ---- The 21 ballots (sec-mj-rules) ---------------------------------------------------
//
// The same ballots in the same place in every scene of the section, a tally on the
// right, and along the bottom one card per rule, filled in as each count ends.

const RULE_NAMES: Tr[] = [
  { zh: "相对多数", en: "plurality rule" },
  { zh: "两轮决选", en: "two-round runoff" },
  { zh: "排序复选", en: "instant-runoff voting" },
  { zh: "博尔达计数", en: "Borda count" },
  { zh: "孔多塞赢家", en: "Condorcet winner" },
];
const BX = 548, BY = 108, BCOL = 64, BSIZE = 40, BSTEP = 50; // the ballots
const TX = 868, TBAR = 912, TY = (o: number) => 118 + 50 * o; // the tally rows
const CARD = (i: number) => 488 + 147 * i, CARD_Y = 444, CARD_W = 138, CARD_H = 128;
const KV = 12; // px per vote

interface FiveView {
  p: Profile;
  cols: Column[];
  rows: Array<{ chip: Chip; bar: Mark<SVGRectElement>; val: TextMark }>;
  half: Group; caption: TextMark;
  cards: Array<{ g: Group; chip: Chip; frame: Mark }>;
  winners: number[];
}

function fiveView(g: Group, say: Say): FiveView {
  const p = parseProfile(FIVE);
  const winners = [plurality(p).winners[0]!, runoff(p).winners[0]!, irv(p).winners[0]!, borda(p).winners[0]!, condorcetWinner(p)!];
  const cards = RULE_NAMES.map((rn, i) => {
    const cg = g.group();
    const frame = cg.rect(CARD(i), CARD_Y, CARD_W, CARD_H, { fill: "paper", stroke: "rule", sw: 1.6, r: 8 });
    cg.text(CARD(i) + CARD_W / 2, CARD_Y + 28, say(rn), { size: 16, weight: 600, tone: "ink2", anchor: "middle", width: CARD_W - 12, lh: 1.25 });
    const chip = cg.chip(CARD(i) + CARD_W / 2 - 20, CARD_Y + 70, name(winners[i]!), toneOf(winners[i]!), 40);
    return { g: cg, chip, frame };
  });
  const cols = ballots(g, p, { x: BX, y: BY, col: BCOL, size: BSIZE, step: BSTEP });
  const half = g.group();
  half.line(TBAR + 10.5 * KV, TY(0) - 8, TBAR + 10.5 * KV, TY(4) + 40, { stroke: "ink3", sw: 1.4, dash: "4 4" });
  half.text(TBAR + 10.5 * KV, TY(0) - 16, say({ zh: "过半", en: "half" }), { size: 15, tone: "ink2", anchor: "middle" });
  const caption = g.text(TX, TY(0) - 16, "", { size: 16, weight: 600, tone: "ink2" });
  const rows = [0, 1, 2, 3, 4].map((o) => ({
    chip: g.chip(TX, TY(o), name(o), toneOf(o), 30),
    bar: g.rect(TBAR, TY(o) + 4, 0, 22, { fill: toneOf(o), stroke: "none", sw: 0, r: 3 }),
    val: g.text(TBAR, TY(o) + 22, "", { size: 17, weight: 700 }),
  }));
  return { p, cols, rows, half, caption, cards, winners };
}

// One frame of the ballots: each chip's opacity and outline.
function paintBallots(v: FiveView, on: (col: number) => number, op: (o: number, col: number) => number, hl: (o: number, col: number) => number) {
  v.cols.forEach((c, i) => {
    c.count.show(on(i));
    c.ranking.forEach((o, r) => {
      c.chips[r]!.show(on(i) * op(o, i));
      c.hl[r]!.show(on(i) * hl(o, i));
    });
  });
}
// One frame of the tally: each option's bar (px), its label, and its opacity.
function paintTally(v: FiveView, len: (o: number) => number, label: (o: number) => string, op: (o: number) => number) {
  v.rows.forEach((row, o) => {
    const w = Math.max(0, len(o));
    row.bar.el.setAttribute("width", w.toFixed(2));
    row.chip.show(op(o));
    row.bar.show(op(o));
    row.val.set(label(o)).show(op(o)).shift(w + 8, 0);
  });
}
// Cards of the rules counted in earlier scenes stay up; this scene's card comes in at `at`.
function paintCards(v: FiveView, t: number, done: number, at: number) {
  v.cards.forEach((c, i) => {
    const on = i < done ? 1 : i === done ? ramp(t, at, at + 0.5) : 0;
    c.g.show(on);
    c.chip.ring("decided", i < done ? 1 : i === done ? ramp(t, at + 0.4, at + 0.8) : 0);
    c.frame.stroke("rule", 1.6);
  });
}
// The scores after the first k columns are counted, for a rule given as a function of a profile.
const prefix = (p: Profile, k: number, f: (q: Profile) => number[]) => (k <= 0 ? [0, 0, 0, 0, 0] : f(p.slice(0, k)));
// A bar that grows from the scores before column k to those after it, over `dur` seconds.
const grown = (t: number, start: number, every: number, k: number, before: number[], after: number[], o: number, dur = 0.5) =>
  lerp(before[o]!, after[o]!, k <= 0 ? 0 : ramp(t, start + every * (k - 1), start + every * (k - 1) + dur));

// ---- The release cadences (sec-mj-single-peaked) ----------------------------------------

const PX = (o: number) => 640 + ((RELEASE.positions[o]! - 2) / 6) * 520;
const PY = (rank: number) => 140 + 50 * rank;

export default film({
  chapter: "ch08",
  scenes: [
    // ---- 1. Two options: majority rule and May's conditions -----------------------------
    {
      sec: "sec-mj-two",
      head: { zh: "两个选项：只有多数规则", en: "Two alternatives, one rule" },
      text: {
        zh: "三位维护者投 A，两位投 B。投 A 记 +1，投 B 记 −1，多数规则看总和的正负。May 定理：两个选项、不弃权时，满足全域、匿名性、中立性和正向回应性的规则只有多数规则。",
        en: "Three maintainers vote A, two vote B. A vote for A counts +1, a vote for B −1, and majority rule takes the sign of the sum. May's theorem: with two alternatives and no abstention, majority rule is the only rule that satisfies universal domain, anonymity, neutrality, and positive responsiveness.",
      },
      seconds: 23,
      draw(g, say) {
        const base = expand(parseProfile(MOOT_TWO)).map((r): Vote => (r[0] === 0 ? 1 : -1));
        const X = (i: number) => 610 + 110 * i, CY = 174;
        const people = g.group();
        base.forEach((_, i) => {
          people.circle(X(i), 108, 22, { fill: "panel", stroke: "ink3", sw: 1.4 });
          people.text(X(i), 115, String(i + 1), { size: 18, weight: 700, anchor: "middle" });
        });
        const votes = base.map((_, i) => ({ chip: g.chip(X(i) - 20, CY - 20, "A", "a", 40), val: g.text(X(i), 230, "", { size: 19, weight: 600, anchor: "middle" }) }));
        const sumG = g.group();
        sumG.text(L, 300, say({ zh: "总和", en: "sum" }), { size: 18, tone: "ink2" });
        sumG.arrow(640, 293, 690, 293, { stroke: "ink3", sw: 1.8, head: 8 });
        const sumVal = g.text(600, 301, "", { size: 22, weight: 700, anchor: "middle" });
        const dec = g.chip(704, 273, "A", "a", 40);
        const REQ: Array<[Tr, Tr]> = [
          [CONDS[0]!, { zh: "只看票数，不看谁投", en: "only the count matters, not who voted" }],
          [CONDS[1]!, { zh: "票反过来，决定也反过来", en: "reverse every vote and the decision reverses" }],
          [CONDS[2]!, { zh: "有人改投 A：A 仍赢，平局变 A", en: "votes move to A: a win stays A, a tie becomes A" }],
          [{ zh: "全域", en: "universal domain" }, { zh: "每种组合都有决定", en: "a decision for every profile" }],
        ];
        const gx = L + Math.max(...REQ.map(([nm]) => measure(say(nm), 18))) + 36; // the glosses, past the widest name
        const rows = REQ.map(([nm, gloss], k) => {
          const y = 392 + 54 * k;
          const band = g.rect(L - 8, y - 26, R - L + 16, 38, { fill: "mark", stroke: "none", sw: 0, r: 6 });
          const rg = g.group();
          rg.text(L, y, say(nm), { size: 18, weight: 700 });
          rg.text(gx, y, say(gloss), { size: 17, tone: "ink2" });
          return { band, rg };
        });
        return (t) => {
          people.show(ramp(t, 0.2, 0.8));
          // Anonymity: voters 3 and 4 trade their votes (8.8 s); neutrality: every vote
          // turns over (12.8 s) and back (15.8 s).
          const swap = ramp(t, 8.8, 10), arc = Math.sin(Math.PI * swap);
          const phase = ramp(t, 12.8, 13.6) + ramp(t, 15.8, 16.6);
          const flipped = phase > 0.5 && phase < 1.5;
          const kx = Math.max(0.02, Math.abs(Math.cos(Math.PI * phase)));
          const now = base.map((v) => (flipped ? -v : v) as Vote);
          votes.forEach(({ chip, val }, i) => {
            const dx = i === 2 ? 110 * swap : i === 3 ? -110 * swap : 0;
            const dy = i === 2 ? -50 * arc : i === 3 ? 50 * arc : 0;
            chip.set(voteName(now[i]!), voteTone(now[i]!)).show(stagger(t, 1.2, 0.35, i, 0.4)).shift(dx, dy).stretch(kx, 1, X(i), CY);
            val.set(now[i] === 1 ? "+1" : "−1").show(stagger(t, 1.4, 0.35, i, 0.4)).shift(dx, dy);
          });
          const d = majority(now), sOn = ramp(t, 3.4, 3.9);
          sumG.show(sOn);
          sumVal.set(signed(now.reduce((a, b) => a + b, 0))).show(sOn);
          dec.set(d === 1 ? "A" : "B", d === 1 ? "a" : "b").show(ramp(t, 4, 4.4)).ring("decided", ramp(t, 4.3, 4.7));
          rows.forEach((r, k) => {
            r.rg.show(stagger(t, 5.2, 0.6, k, 0.5));
            r.band.show(k === 0 ? window01(t, 8.2, 11.4) : k === 1 ? window01(t, 12.2, 17.2) : 0);
          });
        };
      },
    },

    // ---- 2. What each other rule breaks ----------------------------------------------------
    {
      sec: "sec-mj-two",
      head: { zh: "少一条要求，就有别的规则", en: "What other rules break" },
      text: {
        zh: "独裁违反匿名性；不对称的超多数规则违反中立性；对称的超多数规则、反多数规则和“永远平局”违反正向回应性。3 个投票者时共 6,561 条规则，三条都满足的只有多数规则。",
        en: "A dictatorship violates anonymity; an asymmetrical supermajority rule violates neutrality; the symmetrical supermajority rule, the inverse majority rule, and \"always a tie\" violate positive responsiveness. Of the 6,561 rules for 3 voters, only majority rule satisfies all three.",
      },
      seconds: 24,
      draw(g, say) {
        const RS: Array<{ f: (v: Vote[]) => Decision; label: Tr }> = [
          { f: majority, label: { zh: "多数规则", en: "majority rule" } },
          { f: dictator(0), label: { zh: "独裁：第 1 人决定", en: "dictatorship: voter 1 decides" } },
          { f: defaultUnless(4), label: { zh: "A 要 4 票，否则 B", en: "A needs 4 votes, else B" } },
          { f: supermajority(4), label: { zh: "任一方要 4 票", en: "either side needs 4 votes" } },
          { f: inverseMajority, label: { zh: "反多数规则", en: "inverse majority rule" } },
          { f: alwaysTie, label: { zh: "永远平局", en: "always a tie" } },
        ];
        const met = RS.map((r) => { const c = conditions(N_MAY, tabulate(N_MAY, r.f)); return [c.anonymous, c.neutral, c.positive]; });
        const demos = RS.map((r, i) => { const k = met[i]!.findIndex((ok) => !ok); return k < 0 ? null : counterexample(r.f, k as Cond); });
        const CX = [880, 1000, 1140], RY = (k: number) => 154 + 44 * k;
        const head = g.group();
        CONDS.forEach((c, j) => head.text(CX[j]!, 96, say(c), { size: 17, weight: 600, tone: "ink2", anchor: "middle", width: 140, lh: 1.3 }));
        const bands = RS.map((_, k) => g.rect(L - 8, RY(k) - 27, R - L + 16, 38, { fill: "mark", stroke: "none", sw: 0, r: 6 }));
        const rows = RS.map((r, k) => {
          const rg = g.group();
          rg.text(L, RY(k), say(r.label), { size: 17, weight: k === 0 ? 700 : 400 });
          met[k]!.forEach((ok, j) => {
            const x = CX[j]!, y = RY(k) - 7;
            if (ok) rg.path(`M${x - 9} ${y}L${x - 3} ${y + 7}L${x + 10} ${y - 8}`, { stroke: "ink2", sw: 2.4 });
            else rg.cross(x, y, 8);
          });
          return rg;
        });
        // The profile that shows it, before and after the change the condition is about.
        const frame = g.group();
        const mkRow = (y: number) => {
          frame.arrow(796, y + 17, 836, y + 17, { stroke: "ink3", sw: 1.6, head: 8 });
          return {
            chips: Array.from({ length: N_MAY }, (_, i) => g.chip(560 + 46 * i, y, "A", "a", 34)),
            dc: g.chip(848, y, "A", "a", 34),
            tie: g.text(848, y + 24, say({ zh: "平局", en: "tie" }), { size: 18, weight: 700, tone: "ink2" }),
          };
        };
        const before = mkRow(432);
        const after = mkRow(532);
        const how = g.text(560, 508, "", { size: 16, tone: "ink2" });
        const cross = g.cross(920, 549, 8);
        const need = g.text(940, 555, "", { size: 16, weight: 600, tone: "ink2" });
        type Row = ReturnType<typeof mkRow>;
        const setRow = (row: Row, v: Vote[], d: Decision, on: number) => {
          row.chips.forEach((c, i) => c.set(voteName(v[i]!), voteTone(v[i]!)).show(on));
          row.dc.set(d === 1 ? "A" : "B", d === 1 ? "a" : "b").show(d === 0 ? 0 : on);
          row.tie.show(d === 0 ? on : 0);
        };
        const HOW: Tr[] = [{ zh: "同样的票换给别人", en: "the same votes, cast by others" }, { zh: "票全反过来", en: "every vote reversed" }, { zh: "一人改投 A", en: "one voter switches to A" }];
        const decName = (d: Decision | "same") => say(d === "same" ? { zh: "相同的决定", en: "the same decision" } : d === 0 ? { zh: "平局", en: "a tie" } : { zh: voteName(d), en: voteName(d) });
        const T0 = 4.6, EACH = 3.4;
        return (t) => {
          head.show(ramp(t, 0.2, 0.7));
          rows.forEach((r, k) => r.show(stagger(t, 0.6, 0.5, k)));
          frame.show(ramp(t, 4.2, 4.6));
          // Rules 2 to 6 in turn, each on its counterexample.
          const k = Math.max(0, Math.min(4, Math.floor((t - T0) / EACH)));
          const u = t - T0 - EACH * k, ri = k + 1, c = demos[ri]!, f = RS[ri]!.f;
          const live = t >= T0 - 0.4 ? 1 : 0;
          bands.forEach((b, j) => b.show(j === ri ? live * (k === 0 ? ramp(t, T0 - 0.4, T0) : ramp(u, 0, 0.3)) : 0));
          setRow(before, c.before, f(c.before), live * ramp(u, 0, 0.3));
          setRow(after, c.after, f(c.after), live * ramp(u, 1, 1.3));
          how.set(say(HOW[c.cond]!)).show(live * ramp(u, 0.6, 0.9));
          need.set(`${say(CONDS[c.cond]!)}${say({ zh: "要求：", en: " needs " })}${decName(c.need)}`).show(live * ramp(u, 1.6, 1.9));
          cross.show(live * ramp(u, 1.6, 1.9));
        };
      },
    },

    // ---- 3. Three options: the cycle ------------------------------------------------------
    {
      sec: "sec-mj-cycle",
      head: { zh: "三个选项：多数可能成环", en: "Majorities can cycle" },
      text: {
        zh: "加入第三件事 C。两两各做一次多数表决：A 胜 B，B 胜 C，C 又胜 A。每个人的排序都前后一致，多数却首尾相接，这叫孔多塞循环。多数胜其余每一个的选项称为孔多塞赢家，这里没有。",
        en: "A third item, C, is added. A majority vote on each pair: A beats B, B beats C, and C beats A. Each individual ranking is consistent, yet the majorities run around in a circle: a Condorcet cycle. An alternative that beats every other by majority is the Condorcet winner; here there is none.",
      },
      seconds: 23,
      draw(g, say) {
        const p = parseProfile(MOOT_CYCLE);
        const pr = pairwise(p);
        const cols = ballots(g, p, { x: 556, y: 116, col: 92, size: 44, step: 56 });
        const legend = g.group();
        MOOT_LABELS.zh.forEach((_, o) => {
          const y = 332 + 40 * o;
          legend.chip(L, y, name(o), toneOf(o), 26);
          legend.text(L + 38, y + 19, say({ zh: MOOT_LABELS.zh[o]!, en: MOOT_LABELS.en[o]! }), { size: 17, tone: "ink2" });
        });
        const POS: Array<[number, number]> = [[1010, 132], [1140, 372], [880, 372]];
        const MID: [number, number] = [1010, 292];
        const PAIRS: Array<[number, number]> = [[0, 1], [1, 2], [2, 0]];
        const edges = PAIRS.map(([x, y]) => {
          const [w, l] = pr[x]![y]! > pr[y]![x]! ? [x, y] : [y, x];
          const [lx, ly] = beside(POS[x]!, POS[y]!, MID, 24);
          return { x, y, arrow: edge(g, POS[w]!, POS[l]!, 34), label: g.text(lx, ly, `${pr[w]![l]} : ${pr[l]![w]}`, { size: 18, weight: 700, anchor: "middle" }) };
        });
        const nodes = POS.map(([x, y], o) => node(g, x, y, o, 30));
        // The count of the pair now on the ballots, one column at a time.
        const tally = g.group();
        const tl = tally.chip(906, 524, "A", "a", 34), tr = tally.chip(1080, 524, "B", "b", 34);
        const tv = g.text(1010, 549, "", { size: 22, weight: 700, anchor: "middle" });
        const cyc = g.text(MID[0], MID[1] + 28, say({ zh: "孔多塞循环", en: "Condorcet cycle" }), { size: 19, weight: 700, anchor: "middle" });
        const none = g.text(1010, 470, say({ zh: "没有孔多塞赢家", en: "no Condorcet winner" }), { size: 17, tone: "ink2", anchor: "middle" });
        const T = (k: number) => 2.6 + 4.6 * k, DONE = T(3) - 0.2;
        return (t) => {
          const k = t < T(0) || t >= DONE ? -1 : Math.min(2, Math.floor((t - T(0)) / 4.6));
          const pair = k >= 0 ? PAIRS[k]! : null;
          const counted = k >= 0 ? beat(t, T(k) + 0.6, 0.7, cols.length) : 0;
          const focus = k >= 0 ? Math.min(ramp(t, T(k), T(k) + 0.4), 1 - ramp(t, T(k) + 4.2, T(k) + 4.6)) : 0;
          cols.forEach((c, i) => {
            c.count.show(ramp(t, 0.2, 0.7));
            const top = pair ? (c.ranking.indexOf(pair[0]) < c.ranking.indexOf(pair[1]) ? pair[0] : pair[1]) : -1;
            c.ranking.forEach((o, r) => {
              const out = pair && o !== pair[0] && o !== pair[1] ? 0.75 * focus : 0;
              c.chips[r]!.show(stagger(t, 0.2, 0.15, i, 0.5) * (1 - out));
              c.hl[r]!.show(o === top && i < counted ? focus : 0);
            });
          });
          legend.show(ramp(t, 0.8, 1.3));
          nodes.forEach((n, o) => n.show(stagger(t, 1.2, 0.2, o, 0.4)));
          edges.forEach((e, j) => {
            const v = ramp(t, T(j) + 3, T(j) + 3.6);
            e.arrow.show(v > 0 ? 1 : 0).draw(v).tone(t >= DONE ? "point" : "ink2");
            e.label.show(ramp(t, T(j) + 3.4, T(j) + 3.8));
          });
          const q = pair ? pairwise(p.slice(0, Math.max(1, counted))) : pr;
          const a = pair && counted > 0 ? q[pair[0]]![pair[1]]! : 0, b = pair && counted > 0 ? q[pair[1]]![pair[0]]! : 0;
          tally.show(focus);
          tv.show(focus);
          if (pair) { tl.set(name(pair[0]), toneOf(pair[0])); tr.set(name(pair[1]), toneOf(pair[1])); tv.set(`${a} : ${b}`); }
          cyc.show(ramp(t, DONE + 0.4, DONE + 0.9));
          none.show(ramp(t, DONE + 1.2, DONE + 1.7));
        };
      },
    },

    // ---- 4. How often there is no Condorcet winner -------------------------------------------
    {
      sec: "sec-mj-cycle",
      head: { zh: "没有孔多塞赢家的概率", en: "Chance of no Condorcet winner" },
      text: {
        zh: "无偏文化假设每人独立、等可能地取一种排序。在这个假设下，人数为奇数时，人数和选项越多，没有孔多塞赢家的概率越高。这个假设很强；实际选举中通常没有出现多数循环。",
        en: "The impartial culture assumes that each voter independently takes one of the rankings, each equally likely. Under this assumption, with an odd number of voters, the chance of no Condorcet winner rises with the number of voters and of alternatives. The assumption is strong; majority cycles have typically not occurred in actual elections.",
      },
      seconds: 24.5,
      draw(g, say) {
        // The 216 profiles of three voters with three options, each checked.
        const perms = permutations(3);
        const cells: boolean[] = [];
        for (const a of perms) for (const b of perms) for (const c of perms) cells.push(condorcetWinner([a, b, c].map((ranking) => ({ ranking, count: 1 }))) === null);
        const none = cells.filter(Boolean).length;
        const grid = g.group();
        grid.text(560, 94, say({ zh: `3 个投票者、3 个选项：${cells.length} 种偏好组合`, en: `3 voters, 3 alternatives: ${cells.length} preference profiles` }), { size: 16, tone: "ink2" });
        const lit = g.group();
        cells.forEach((c, i) => {
          const x = 560 + 16 * (i % 36), y = 104 + 16 * Math.floor(i / 36);
          grid.rect(x, y, 13, 13, { fill: "panel", stroke: "rule", sw: 1, r: 2 });
          if (c) lit.rect(x, y, 13, 13, { fill: "ink", stroke: "none", sw: 0, r: 2 });
        });
        const key = g.group();
        key.rect(560, 214, 13, 13, { fill: "ink", stroke: "none", sw: 0, r: 2 });
        key.text(582, 226, say({ zh: `${none} 种没有孔多塞赢家：${none}/${cells.length} ≈ ${pct(none / cells.length)}`, en: `${none} with no Condorcet winner: ${none}/${cells.length} ≈ ${pct(none / cells.length)}` }), { size: 16, weight: 600 });
        // The exact probabilities for 3, 4 and 5 options and odd n up to 51.
        const M = [3, 4, 5], NMAX = 51;
        const tables = M.map((m) => noCondorcetWinnerTable(m, NMAX));
        const odd = Array.from({ length: (NMAX - 1) / 2 }, (_, i) => 3 + 2 * i);
        const axes = g.group();
        const p = axes.plot({
          x: 600, y: 300, w: 500, h: 216, xr: [1, NMAX], yr: [0, 0.3], xticks: [3, 11, 21, 31, 41, 51], yticks: [0, 0.1, 0.2, 0.3],
          fy: (v) => `${Math.round(v * 100)}%`,
          xlabel: say({ zh: "投票者人数 n（奇数）", en: "voters n (odd)" }),
          ylabel: say({ zh: "没有孔多塞赢家的概率", en: "probability of no Condorcet winner" }),
        });
        const DASH = ["2 4", "8 5", undefined];
        const curves = tables.map((tb, j) => p.curve(odd.map((n): [number, number] => [n, tb[n]!]), { stroke: "ink", sw: j === 2 ? 2.6 : 2, dash: DASH[j] }));
        const names = tables.map((tb, j) => g.text(p.px(NMAX) + 10, p.py(tb[NMAX]!) + 6, say({ zh: `${M[j]} 个选项`, en: `${M[j]} alternatives` }), { size: 16 }));
        const marker = g.line(p.px(3), p.py(0), p.px(3), p.py(0.3), { stroke: "ink3", sw: 1.4, dash: "4 4" });
        const dots = tables.map(() => g.circle(0, 0, 5, { fill: "ink", stroke: "paper", sw: 1.5 }));
        const vals = tables.map(() => g.text(0, 0, "", { size: 16, weight: 700, anchor: "middle" }));
        const nText = g.text(0, p.py(0) - 8, "", { size: 16, weight: 600, tone: "ink2" });
        return (t) => {
          grid.show(ramp(t, 0.3, 0.9));
          lit.show(ramp(t, 1.6, 2.2));
          key.show(ramp(t, 2, 2.5));
          axes.show(ramp(t, 4, 4.6));
          curves.forEach((c, j) => c.show(t >= 4.6 + 0.5 * j ? 1 : 0).draw(ramp(t, 4.6 + 0.5 * j, 6.6 + 0.5 * j)));
          names.forEach((n, j) => n.show(ramp(t, 6.6 + 0.5 * j, 7 + 0.5 * j)));
          // The marker waits at n = 3, then steps over every odd n to 51.
          const n = 3 + 2 * beat(t, 10, 0.24, odd.length - 1);
          const on = ramp(t, 8, 8.5), x = p.px(n);
          marker.show(on).shift(x - p.px(3), 0);
          tables.forEach((tb, j) => {
            dots[j]!.show(on).shift(x, p.py(tb[n]!));
            vals[j]!.set(pct(tb[n]!)).show(on).shift(x, p.py(tb[n]!) - 12);
          });
          nText.set(`n = ${n}`).show(on).shift(x + 8, 0);
        };
      },
    },

    // ---- 5. Borda against Condorcet: the 81 voters ------------------------------------------
    {
      sec: "sec-mj-borda",
      head: { zh: "计分可能错过孔多塞赢家", en: "Scoring can miss the winner" },
      text: {
        zh: "按名次计分与两两对决是两种标准。孔多塞的 81 位投票者中，A 是孔多塞赢家。第一名 1 分、第二名 w 分（w < 1）时，B 总比 A 多 8(1 − w) 分：分值怎样递减，按名次计分都选 B。",
        en: "Scoring by rank and pairwise contests are two standards. Among Condorcet's 81 voters, A is the Condorcet winner. With 1 point for first place and w for second (w < 1), B always has 8(1 − w) points more than A: however the points decrease, scoring by rank chooses B.",
      },
      seconds: 24,
      draw(g, say) {
        const p = parseProfile(CONDORCET_81).slice().sort((a, b) => a.ranking.join("").localeCompare(b.ranking.join("")));
        const pr = pairwise(p), cw = condorcetWinner(p)!, bw = borda(p);
        const cols = ballots(g, p, { x: 520, y: 112, col: 56, size: 32, step: 40 });
        // The pairwise contests, the winner of each on the left.
        const pairs = [[0, 1], [0, 2], [1, 2]].map(([x, y], k) => {
          const [w, l] = pr[x!]![y!]! > pr[y!]![x!]! ? [x!, y!] : [y!, x!];
          const pg = g.group(), y0 = 112 + 44 * k;
          pg.chip(880, y0, name(w), toneOf(w), 28);
          pg.text(980, y0 + 21, `${pr[w]![l]} : ${pr[l]![w]}`, { size: 19, weight: 700, anchor: "middle" });
          pg.chip(1052, y0, name(l), toneOf(l), 28);
          return pg;
        });
        const cwG = g.group();
        cwG.text(880, 266, say({ zh: "孔多塞赢家", en: "Condorcet winner" }), { size: 17, tone: "ink2" });
        const cwChip = g.chip(1052, 246, name(cw), toneOf(cw), 28);
        // Positional scores: 1 for first place, w for second, 0 for third.
        const K = 8, X0 = 532, BY0 = (o: number) => 352 + 46 * o;
        const title = g.text(L, 330, "", { size: 17, weight: 600, tone: "ink2" });
        const bars = [0, 1, 2].map((o) => ({
          chip: g.chip(L, BY0(o), name(o), toneOf(o), 28),
          bar: g.rect(X0, BY0(o) + 3, 0, 22, { fill: toneOf(o), stroke: "none", sw: 0, r: 3 }),
          val: g.text(X0, BY0(o) + 21, "", { size: 17, weight: 700 }),
        }));
        const gap = g.text(L, 512, "", { size: 18, weight: 600 });
        const slider = g.group();
        const S0 = 620, S1 = 1100, sx = (w: number) => S0 + w * (S1 - S0);
        slider.line(S0, 580, S1, 580, { stroke: "ink3", sw: 1.6 });
        for (const [w, s] of [[0, "0"], [0.5, "1/2"], [1, "1"]] as Array<[number, string]>) {
          slider.line(sx(w), 574, sx(w), 586, { stroke: "ink3", sw: 1.4 });
          slider.text(sx(w), 606, s, { size: 15, tone: "ink3", anchor: "middle" });
        }
        const knob = g.circle(0, 580, 9, { fill: "ink", stroke: "paper", sw: 2 });
        const knobText = g.text(0, 560, "", { size: 17, weight: 700, anchor: "middle" });
        const BORDA = 16.4;
        return (t) => {
          cols.forEach((c, i) => {
            const on = stagger(t, 0.2, 0.12, i, 0.5);
            c.count.show(on);
            c.chips.forEach((ch, r) => { ch.show(on); c.hl[r]!.hide(); });
          });
          pairs.forEach((pg, k) => pg.show(stagger(t, 1.4, 0.8, k)));
          cwG.show(ramp(t, 4, 4.4));
          cwChip.show(ramp(t, 4, 4.4)).ring("decided", ramp(t, 4.3, 4.7));
          // w rises from 0 to 0.9, comes back to 1/2, and stays: the Borda count, points doubled.
          const raw = t < 6 ? 0 : t < 13 ? lerp(0, 0.9, ramp(t, 6, 13)) : lerp(0.9, 0.5, ramp(t, 13.6, 15.6));
          const w = Math.round(raw * 100) / 100;
          const sc = positional(p, [1, w, 0]).scores;
          const isBorda = t >= BORDA;
          const on = ramp(t, 5, 5.5);
          title.set(say(isBorda ? { zh: "w = 1/2，分值乘以 2：博尔达计数", en: "w = 1/2, points doubled: the Borda count" } : { zh: "第一名 1 分，第二名 w 分，第三名 0 分", en: "1 for first, w for second, 0 for third" })).show(on);
          bars.forEach((b, o) => {
            const len = K * sc[o]!;
            b.chip.show(on).ring("decided", o === bw.winners[0] ? ramp(t, BORDA + 0.3, BORDA + 0.7) : 0);
            b.bar.el.setAttribute("width", len.toFixed(2));
            b.bar.show(on);
            b.val.set(isBorda ? String(bw.scores[o]) : num(sc[o]!)).show(on).shift(len + 10, 0);
          });
          gap.set(`B − A = 8(1 − w) = ${num(sc[1]! - sc[0]!)}`).show(on * (1 - ramp(t, BORDA - 0.2, BORDA)));
          slider.show(on);
          knob.show(on).shift(sx(w), 0);
          knobText.set(`w = ${w.toFixed(2)}`).show(on).shift(sx(w), 0);
        };
      },
    },

    // ---- 6. The 21 ballots: plurality ------------------------------------------------------
    {
      sec: "sec-mj-rules",
      head: { zh: "相对多数只看第一名：A", en: "Plurality rule elects A" },
      text: {
        zh: "Moot 的 21 位贡献者给五项提案 A 到 E 排序（为教学构造的数据）。相对多数只看每张选票的第一名：A 得 8 + 1 = 9 票，最多，当选。",
        en: "21 of Moot's contributors rank five proposals, A to E (numbers constructed for teaching). Plurality rule looks only at the first place on each ballot: A has 8 + 1 = 9 votes, the most, and is elected.",
      },
      seconds: 19,
      draw(g, say) {
        const v = fiveView(g, say);
        const f = (q: Profile) => plurality(q).scores;
        const START = 3, EVERY = 0.8;
        return (t) => {
          const k = beat(t, START, EVERY, v.cols.length);
          const before = prefix(v.p, k - 1, f), after = prefix(v.p, k, f);
          paintBallots(v, (i) => stagger(t, 0.2, 0.15, i, 0.5), () => 1, (o, i) => (i < k && v.cols[i]!.ranking[0] === o ? 1 : 0));
          const on = ramp(t, 1.8, 2.3);
          v.caption.set(say({ zh: "第一名票数", en: "first-place votes" })).show(on);
          v.half.hide();
          paintTally(v, (o) => KV * grown(t, START, EVERY, k, before, after, o), (o) => (k > 0 ? String(after[o]) : ""), () => on);
          paintCards(v, t, 0, 8);
        };
      },
    },

    // ---- 7. The 21 ballots: two-round runoff ------------------------------------------------
    {
      sec: "sec-mj-rules",
      head: { zh: "两轮决选：B 胜 A", en: "Two-round runoff elects B" },
      text: {
        zh: "没有选项过半，第一轮得票最多的 A 与 B 进入第二轮，每人支持两者中排在前面的那个。除把 A 排第一的 9 人，其余 12 人都把 B 排在 A 前面：B 以 12 比 9 当选。",
        en: "No alternative has more than half the votes, so A and B, with the most first-place votes, go to a second round, where each voter supports whichever of the two they rank higher. Apart from the 9 voters who rank A first, all 12 others rank B above A: B is elected by 12 votes to 9.",
      },
      seconds: 21.5,
      draw(g, say) {
        const v = fiveView(g, say);
        const r = runoff(v.p);
        const [fa, fb] = r.finalists as [number, number];
        const second = (q: Profile) => { const pr = pairwise(q); return [0, 1, 2, 3, 4].map((o) => (o === fa ? pr[fa]![fb]! : o === fb ? pr[fb]![fa]! : 0)); };
        const START = 4.6, EVERY = 0.8;
        return (t) => {
          const out = ramp(t, 2.6, 3.1); // the options that do not reach round two
          const inTwo = (o: number) => o === fa || o === fb;
          const k = beat(t, START, EVERY, v.cols.length);
          const before = prefix(v.p, k - 1, second), after = prefix(v.p, k, second);
          paintBallots(v, () => 1, (o) => (inTwo(o) ? 1 : 1 - 0.75 * out), (o, i) => {
            const c = v.cols[i]!;
            const top = c.ranking.indexOf(fa) < c.ranking.indexOf(fb) ? fa : fb;
            return i < k && o === top ? 1 : 0;
          });
          const round2 = t >= START - 0.6;
          v.caption.set(say(round2 ? { zh: "第二轮", en: "second round" } : { zh: "第一轮", en: "first round" })).show(1);
          v.half.show(ramp(t, 1, 1.5));
          const shrink = 1 - ramp(t, START - 1.2, START - 0.6);
          paintTally(
            v,
            (o) => KV * (round2 ? grown(t, START, EVERY, k, before, after, o) : r.first[o]! * shrink),
            (o) => (round2 ? (k > 0 && inTwo(o) ? String(after[o]) : "") : String(r.first[o])),
            (o) => (inTwo(o) ? 1 : 1 - 0.75 * out),
          );
          paintCards(v, t, 1, 9.2);
        };
      },
    },

    // ---- 8. The 21 ballots: instant-runoff voting ---------------------------------------------
    {
      sec: "sec-mj-rules",
      head: { zh: "排序复选：逐轮淘汰，C 胜", en: "Instant-runoff voting elects C" },
      text: {
        zh: "每轮淘汰得票最少的选项，它的票转给下一个尚未淘汰的选项。D 没有第一名票，先被淘汰；E 的 3 票转给 C；B 的 5 票也转给 C。C 得 12 票，过半，当选。",
        en: "Each round eliminates the alternative with the fewest votes, and its votes go to the next alternative not yet eliminated. D, with no first-place votes, is eliminated first; E's 3 votes go to C; B's 5 votes also go to C. C has 12 votes, more than half, and is elected.",
      },
      seconds: 21.5,
      draw(g, say) {
        const v = fiveView(g, say);
        const rounds = irv(v.p).rounds;
        const RT = (r: number) => 1.2 + 3.2 * r; // round r is shown from RT(r); its loser leaves at RT(r) + 1.8
        const dropAt = (o: number) => { const r = rounds.findIndex((x) => x.dropped === o); return r < 0 ? Infinity : RT(r) + 1.8; };
        return (t) => {
          const r = Math.max(0, Math.min(rounds.length - 1, Math.floor((t - RT(0)) / 3.2)));
          const gone = (o: number) => ramp(t, dropAt(o), dropAt(o) + 0.5);
          const alive = (o: number) => t < dropAt(o) + 0.25;
          paintBallots(v, () => 1, (o) => 1 - 0.8 * gone(o), (o, i) => (t >= RT(0) && v.cols[i]!.ranking.find(alive) === o ? 1 : 0));
          v.caption.set(say({ zh: `第 ${r + 1} 轮`, en: `round ${r + 1}` })).show(ramp(t, 0.6, 1));
          v.half.show(ramp(t, 0.6, 1));
          const prev = r > 0 ? rounds[r - 1]!.scores : [0, 0, 0, 0, 0];
          const grow = ramp(t, RT(r), RT(r) + 0.7);
          paintTally(v, (o) => KV * lerp(prev[o]!, rounds[r]!.scores[o]!, grow) * (1 - gone(o)), (o) => (alive(o) ? String(rounds[r]!.scores[o]) : ""), (o) => 1 - 0.8 * gone(o));
          paintCards(v, t, 2, RT(rounds.length - 1) + 1.2);
        };
      },
    },

    // ---- 9. The 21 ballots: the Borda count ------------------------------------------------
    {
      sec: "sec-mj-rules",
      head: { zh: "博尔达计数：D 胜", en: "Borda count elects D" },
      text: {
        zh: "博尔达计数给第一名 4 分，依次递减到第五名 0 分。D 没有一张第一名的票，12 人把它排第二，8 人排第三，得 52 分，最高，当选。",
        en: "The Borda count gives first place 4 points, decreasing to 0 for fifth place. No one ranks D first; 12 voters rank it second and 8 third, for 52 points, the most, and D is elected.",
      },
      seconds: 21.5,
      draw(g, say) {
        const v = fiveView(g, say);
        const KB = 5; // px per point
        const pts = g.group();
        pts.text(500, BY, say({ zh: "分", en: "pts" }), { size: 15, tone: "ink3", anchor: "middle" });
        v.cols[0]!.ys.forEach((y, r) => pts.text(500, y + BSIZE / 2 + 7, String(v.cols[0]!.ranking.length - 1 - r), { size: 18, weight: 700, tone: "ink2", anchor: "middle" }));
        const f = (q: Profile) => borda(q).scores;
        const START = 2.4, EVERY = 1;
        const D = v.winners[3]!;
        return (t) => {
          pts.show(ramp(t, 0.8, 1.3));
          const k = beat(t, START, EVERY, v.cols.length);
          const before = prefix(v.p, k - 1, f), after = prefix(v.p, k, f);
          const dOn = ramp(t, 9.6, 10);
          paintBallots(v, () => 1, () => 1, (o, i) => (i === k - 1 && t < START + EVERY * k ? 1 : o === D ? dOn : 0));
          v.caption.set(say({ zh: "博尔达得分", en: "Borda score" })).show(1);
          v.half.hide();
          paintTally(v, (o) => KB * grown(t, START, EVERY, k, before, after, o, 0.7), (o) => (k > 0 ? String(after[o]) : ""), () => 1);
          paintCards(v, t, 3, 8.4);
        };
      },
    },

    // ---- 10. The 21 ballots: the Condorcet winner, and five winners --------------------------
    {
      sec: "sec-mj-rules",
      head: { zh: "五种规则，五个赢家", en: "Five rules, five winners" },
      text: {
        zh: "孔多塞的标准只问两两之间谁得到多数：E 胜过其余每一个，是孔多塞赢家。多数关系并不成环，五种规则却选出五个赢家；输给其余每一个的 A，相对多数却选了它。",
        en: "Condorcet's standard asks only, for each pair, which one a majority prefers: E beats every other alternative and is the Condorcet winner. The majority relation has no cycle, yet five rules elect five winners; A loses to every other alternative, and yet plurality rule elects it.",
      },
      seconds: 23,
      draw(g, say) {
        const v = fiveView(g, say);
        const pr = pairwise(v.p), E = v.winners[4]!;
        const others = [0, 1, 2, 3, 4].filter((o) => o !== E);
        const PT = (k: number) => 1 + 2.4 * k;
        const rows = others.map((o, k) => {
          const rg = g.group(), y = 112 + 52 * k;
          rg.chip(TX, y, name(E), toneOf(E), 32);
          rg.text(TX + 122, y + 24, `${pr[E]![o]} : ${pr[o]![E]}`, { size: 20, weight: 700, anchor: "middle" });
          rg.chip(TX + 212, y, name(o), toneOf(o), 32);
          return rg;
        });
        const order = majorityComponents(v.p).map((c) => c.map(name).join("")).join(say({ zh: "、", en: ", " }));
        const orderText = g.text(TX, 348, say({ zh: `多数顺序：${order}`, en: `majority order: ${order}` }), { size: 18, weight: 600 });
        const loser = g.text(CARD(0) + CARD_W / 2, CARD_Y + CARD_H + 26, say({ zh: "A 是孔多塞输家", en: "A: Condorcet loser" }), { size: 16, weight: 600, tone: "ink2", anchor: "middle" });
        const DONE = PT(others.length), SUM = DONE + 2.6;
        return (t) => {
          const k = t < PT(0) || t >= DONE ? -1 : Math.min(others.length - 1, Math.floor((t - PT(0)) / 2.4));
          const x = k >= 0 ? others[k]! : -1;
          const focus = k >= 0 ? Math.min(ramp(t, PT(k), PT(k) + 0.3), 1 - ramp(t, PT(k) + 2.1, PT(k) + 2.4)) : 0;
          const fade = 1 - 0.78 * ramp(t, DONE, DONE + 0.6); // the ballots step back once the last pair is counted
          paintBallots(v, () => fade, (o) => (k >= 0 && o !== E && o !== x ? 1 - 0.75 * focus : 1), (o, i) => {
            const c = v.cols[i]!;
            return k >= 0 && o === (c.ranking.indexOf(E) < c.ranking.indexOf(x) ? E : x) && t >= PT(k) + 0.5 ? focus : 0;
          });
          v.caption.hide();
          v.half.hide();
          paintTally(v, () => 0, () => "", () => 0);
          rows.forEach((rg, j) => rg.show(ramp(t, PT(j) + 1, PT(j) + 1.4)));
          paintCards(v, t, 4, DONE + 0.8);
          orderText.show(ramp(t, SUM + 0.6, SUM + 1.1));
          const lo = ramp(t, SUM + 2.4, SUM + 2.9);
          loser.show(lo);
          v.cards[0]!.frame.stroke(lo > 0.5 ? "ink" : "rule", lo > 0.5 ? 2.4 : 1.6);
        };
      },
    },

    // ---- 11. Single peaks and the median voter ------------------------------------------
    {
      sec: "sec-mj-single-peaked",
      head: { zh: "单峰时，中位峰值胜出", en: "The median peak wins" },
      text: {
        zh: "五位维护者给发布周期排序，每人的偏好只有一个峰，叫单峰偏好。Black 定理：在同一条轴上单峰、投票者人数为奇数时，中位峰值多数胜其余每一个，是孔多塞赢家。第 5 人的峰值移到 3 周，赢家随之变成 3 周。",
        en: "Five maintainers rank release cadences, and each one's preferences have a single peak: they are single-peaked. Black's theorem: when preferences are single-peaked on one axis and the number of voters is odd, the median peak beats every other alternative by majority and is the Condorcet winner. When voter 5's peak moves to 3 weeks, the winner becomes 3 weeks.",
      },
      seconds: 24,
      draw(g, say) {
        const base = expand(parseProfile(RELEASE.profile));
        const m = base[0]!.length, axis = [...Array(m).keys()];
        // Voter 5's peak moves left one place at a time, 8 → 6 → 4 → 3 weeks, as the chapter's figure moves it.
        const steps = [8, 6, 4, 3].map((w) => rankingFromIdeal(w, RELEASE.positions));
        const states = steps.map((r5) => {
          const rs = base.map((r, i) => (i === 4 ? r5 : r));
          const prof: Profile = rs.map((ranking) => ({ ranking, count: 1 }));
          return { rs, pr: pairwise(prof), med: medianPeak(prof, axis)!, cw: condorcetWinner(prof)!, plu: plurality(prof).winners };
        });
        const grid = g.group();
        for (let r = 0; r < m; r++) grid.line(PX(0), PY(r), PX(m - 1), PY(r), { stroke: "rule", sw: 1 });
        for (const o of axis) grid.line(PX(o), PY(0), PX(o), PY(m - 1), { stroke: "rule", sw: 1 });
        grid.text(PX(0) - 14, PY(0) + 6, say({ zh: "最喜欢", en: "liked most" }), { size: 16, tone: "ink3", anchor: "end" });
        grid.text(PX(0) - 14, PY(m - 1) + 6, say({ zh: "最不喜欢", en: "liked least" }), { size: 16, tone: "ink3", anchor: "end" });
        axis.forEach((o) => grid.chip(PX(o) - 17, 368, String(RELEASE.positions[o]), toneOf(o), 34));
        grid.text((PX(0) + PX(m - 1)) / 2, 432, say({ zh: "发布周期（周）", en: "release cadence (weeks)" }), { size: 16, tone: "ink2", anchor: "middle" });
        const ring = axis.map((o) => g.rect(PX(o) - 21, 364, 42, 42, { fill: "none", stroke: "decided", sw: 2.6, r: 9 }));
        // Voters 1 to 4 keep their rankings; 1 and 2 share one.
        const pts = (r: Ranking) => axis.map((o): [number, number] => [PX(o), PY(r.indexOf(o))]);
        const path = (ps: Array<[number, number]>) => ps.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");
        const fixed = [base[0]!, base[2]!, base[3]!].map((r) => ({ line: g.path(path(pts(r)), { stroke: "ink3", sw: 1.8, fill: "none" }), dot: g.circle(PX(r[0]!), PY(0), 5, { fill: "ink3", stroke: "paper", sw: 1.5 }) }));
        const five = g.path("M0 0", { stroke: "ink", sw: 2.6, fill: "none" });
        const fiveDot = g.circle(0, PY(0), 6, { fill: "ink", stroke: "paper", sw: 1.5 });
        // Who has each peak, above it; voter 5 is listed once it has settled.
        const who = axis.map((o) => g.text(PX(o), PY(0) - 14, "", { size: 16, weight: 600, tone: "ink2", anchor: "middle" }));
        const med = g.group();
        med.line(0, PY(0) + 8, 0, PY(m - 1) + 12, { stroke: "ink2", sw: 1.8, dash: "6 4" }); // under the voters' numbers
        med.text(0, PY(0) - 38, say({ zh: "中位峰值", en: "median peak" }), { size: 16, weight: 600, tone: "ink2", anchor: "middle" });
        // The median peak against each other option, under the axis.
        const beatsLabel = g.text(L, 476, say({ zh: "中位峰值胜它", en: "median beats it" }), { size: 16, tone: "ink2" });
        const tallies = axis.map((o) => g.text(PX(o), 476, "", { size: 17, weight: 700, anchor: "middle" }));
        const label = (o: number) => say({ zh: RELEASE.labels.zh[o]!, en: RELEASE.labels.en[o]! });
        const plu = g.text(L, 532, `${say({ zh: "相对多数：", en: "plurality rule: " })}${states[0]!.plu.map(label).join(say({ zh: "、", en: ", " }))}`, { size: 17, weight: 600 });
        const MOVE = [12.4, 14.6, 16.8]; // when each step of voter 5's peak starts; each takes 1.4 s
        return (t) => {
          grid.show(ramp(t, 0.2, 0.8));
          // Where voter 5 stands: settled at step s, moving toward s + 1 by u.
          let s = 0, u = 0;
          MOVE.forEach((a, j) => { if (t >= a + 1.4) s = j + 1; else if (t >= a) { s = j; u = ease((t - a) / 1.4); } });
          const st = states[s]!, from = steps[s]!, to = steps[Math.min(steps.length - 1, s + 1)]!;
          const ps = axis.map((o): [number, number] => [PX(o), PY(lerp(from.indexOf(o), to.indexOf(o), u))]);
          fixed.forEach((f, j) => { const v = ramp(t, 1 + 0.7 * j, 1.8 + 0.7 * j); f.line.show(v > 0 ? 1 : 0).draw(v); f.dot.show(ramp(t, 1.6 + 0.7 * j, 2 + 0.7 * j)); });
          const v5 = ramp(t, 3.1, 3.9);
          five.el.setAttribute("d", path(ps));
          five.show(v5 > 0 ? 1 : 0).draw(v5);
          fiveDot.show(ramp(t, 3.7, 4.1)).shift(lerp(PX(from[0]!), PX(to[0]!), u), 0);
          const moving = u > 0;
          axis.forEach((o) => {
            const ids = st.rs.flatMap((r, i) => (r[0] === o && !(moving && i === 4) ? [i + 1] : []));
            who[o]!.set(ids.join(say({ zh: "、", en: ", " }))).show(ramp(t, 1.6, 2.1) * (ids.length ? 1 : 0));
          });
          const mx = lerp(PX(st.med), PX(states[Math.min(states.length - 1, s + 1)]!.med), u);
          med.show(ramp(t, 5, 5.5)).shift(mx, 0);
          ring.forEach((rg, o) => rg.show(o === st.cw ? ramp(t, 6, 6.4) : 0));
          beatsLabel.show(ramp(t, 6.4, 6.8));
          tallies.forEach((tx, o) => tx.set(o === st.cw ? "" : `${st.pr[st.cw]![o]}:${st.pr[o]![st.cw]}`).show(stagger(t, 6.6, 0.3, o, 0.4)));
          // Plurality as the chapter states it, for the table as given; it steps back before voter 5 moves.
          plu.show(window01(t, 8.4, MOVE[0]! - 0.2));
        };
      },
    },

    // ---- 12. A vote as an estimate: the Kemeny ranking ---------------------------------------
    {
      sec: "sec-mj-mle",
      head: { zh: "Kemeny 排序：冲突最少", en: "Kemeny ranking: least conflict" },
      text: {
        zh: "孔多塞设想有一个正确的排序，每人判断每一对选项对的可能性大于错的。按 Young 的解释，在 Mallows 模型下，最可能的正确排序是与选票冲突的两两比较最少的 Kemeny 排序。七张成环的选票上，它推翻最弱的 4 比 3。",
        en: "Condorcet supposed a correct ranking, with each voter more likely to judge each pair correctly than incorrectly. On Young's reading, under the Mallows model the most likely correct ranking is the Kemeny ranking, which conflicts with the fewest pairwise comparisons on the ballots. On seven ballots that cycle, it overturns the weakest majority, 4 to 3.",
      },
      seconds: 25.5,
      draw(g, say) {
        const p = parseProfile(KEMENY_SEVEN);
        const pr = pairwise(p);
        const best = kemeny(p);
        // Every ranking with the number of pairwise comparisons on the ballots it contradicts.
        const rows = mallowsPosterior(p, 0.5).map((r) => ({ ranking: r.ranking, d: r.disagreements })).sort((a, b) => a.d - b.d);
        const cols = ballots(g, p, { x: 530, y: 112, col: 72, size: 36, step: 44 });
        const POS: Array<[number, number]> = [[930, 118], [1060, 300], [800, 300]];
        const MID: [number, number] = [930, 240];
        const edges = ([[0, 1], [1, 2], [2, 0]] as Array<[number, number]>).map(([x, y]) => {
          const [w, l] = pr[x]![y]! > pr[y]![x]! ? [x, y] : [y, x];
          const [lx, ly] = beside(POS[x]!, POS[y]!, MID, 22);
          return { w, l, arrow: edge(g, POS[w]!, POS[l]!, 30), label: g.text(lx, ly, `${pr[w]![l]} : ${pr[l]![w]}`, { size: 18, weight: 700, anchor: "middle" }) };
        });
        const nodes = POS.map(([x, y], o) => node(g, x, y, o, 26));
        // The weakest majority, the one the Kemeny ranking overturns.
        const weak = edges.reduce((a, e) => (pr[e.w]![e.l]! < pr[a.w]![a.l]! ? e : a));
        const [wx, wy] = beside(POS[weak.w]!, POS[weak.l]!, MID, 22);
        const over = g.text(wx, wy + 22, say({ zh: "被推翻", en: "overturned" }), { size: 16, weight: 600, tone: "ink2", anchor: "middle" });
        const cap = g.text(L, 378, say({ zh: "与选票冲突的两两比较", en: "conflicting pairwise comparisons" }), { size: 16, weight: 600, tone: "ink2" });
        const K = 22, RY = (k: number) => 396 + 38 * k;
        const list = rows.map((r, k) => {
          const rg = g.group();
          r.ranking.forEach((o, j) => rg.chip(L + 30 * j, RY(k), name(o), toneOf(o), 26));
          const bar = g.rect(600, RY(k) + 3, K * r.d, 20, { fill: "ink3", stroke: "none", sw: 0, r: 3 });
          const val = g.text(600 + K * r.d + 8, RY(k) + 19, String(r.d), { size: 17, weight: 700 });
          return { rg, bar, val, k };
        });
        const kRow = rows.findIndex((r) => r.ranking.join() === best.rankings[0]!.join());
        const ringK = g.rect(L - 5, RY(kRow) - 5, 96, 36, { fill: "none", stroke: "decided", sw: 2.6, r: 7 });
        const kText = g.text(600 + K * best.disagreements + 40, RY(kRow) + 19, say({ zh: "Kemeny 排序", en: "Kemeny ranking" }), { size: 17, weight: 700 });
        return (t) => {
          cols.forEach((c, i) => { const on = stagger(t, 0.2, 0.15, i, 0.5); c.count.show(on); c.chips.forEach((ch, r) => { ch.show(on); c.hl[r]!.hide(); }); });
          nodes.forEach((n, o) => n.show(stagger(t, 1, 0.2, o, 0.4)));
          edges.forEach((e, j) => {
            const v = ramp(t, 2 + 1.1 * j, 2.6 + 1.1 * j);
            const fade = e === weak ? 1 - 0.6 * ramp(t, 13.2, 13.8) : 1;
            e.arrow.show((v > 0 ? 1 : 0) * fade).draw(v);
            e.label.show(ramp(t, 2.4 + 1.1 * j, 2.8 + 1.1 * j));
          });
          over.show(ramp(t, 13.6, 14));
          cap.show(ramp(t, 5.6, 6.1));
          list.forEach((l) => {
            const v = stagger(t, 6.2, 0.9, l.k, 0.6);
            l.rg.show(v);
            l.bar.show(v > 0 ? 1 : 0).stretch(Math.max(0.001, v), 1, 600, RY(l.k));
            l.val.show(stagger(t, 6.5, 0.9, l.k, 0.4));
          });
          ringK.show(ramp(t, 12, 12.4));
          kText.show(ramp(t, 12, 12.4));
        };
      },
    },
  ],
  takeaways: [
    {
      zh: "两个选项、不弃权时，满足 May 四条要求的规则只有多数规则。",
      en: "With two alternatives and no abstention, only majority rule satisfies May's four requirements.",
    },
    {
      zh: "选项多于两个时，两两多数可能成环；同一组选票在不同规则下可以选出不同的赢家。",
      en: "With more than two alternatives, majorities can cycle, and rules can elect different winners on the same ballots.",
    },
    {
      zh: "偏好在同一条轴上单峰、人数为奇数时，中位峰值是孔多塞赢家。",
      en: "With single-peaked preferences on one axis and an odd number of voters, the median peak is the Condorcet winner.",
    },
  ],
});
