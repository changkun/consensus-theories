// Tests of the garbage can model (src/sim/garbage-can.ts): the bookkeeping of
// every run the article reports, the chapter's worked example and its
// variants, the article's tables as far as this re-implementation reproduces
// them, the comparisons between equal quantities (ties) behind each result
// the chapter quotes, the lockstep that Bendor, Moe and Shotts found in the
// program, and what raising the solution coefficient does.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ARTICLE_TABLE1, ARTICLE_TABLE5, ENTRY_CONDITIONS, accessStructure, articleConfig, averageOverEntries, code,
  decisionStructure, energyDistribution, entryPeriods, organizations, parseCode, resolutionShare, run,
  workedExample, type Movement, type Run, type Style,
} from "../src/sim/garbage-can.ts";

const ALL = organizations().flatMap((org) => ENTRY_CONDITIONS.map(([c, p]) => {
  const cfg = articleConfig(org, c, p);
  return { org, cfg, r: run(cfg) };
}));

const close = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol + 1e-9;
const STYLES: Style[] = ["resolution", "oversight", "flight"];

// ---- The article's structures ------------------------------------------------

test("structures, energies and entry times are the article's", () => {
  assert.equal(organizations().length, 81);
  assert.equal(ALL.length, 324);
  for (const level of [0, 1, 2] as const) {
    const e = energyDistribution(level);
    assert.ok(close(e.reduce((a, b) => a + b, 0), 5.5, 1e-12));
  }
  // A1: problem 1 and 2 reach every choice; problem 20 reaches only choice 10.
  const a1 = accessStructure(1);
  assert.deepEqual(a1[0], new Array(10).fill(1));
  assert.deepEqual(a1[19], [0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
  assert.deepEqual(a1[2], [0, 1, 1, 1, 1, 1, 1, 1, 1, 1]);
  // A2: each problem reaches exactly one choice.
  for (const row of accessStructure(2)) assert.equal(row.reduce((a, b) => a + b, 0), 1);
  // D1: decision maker 1 may work on every choice, 10 only on choice 10.
  const d1 = decisionStructure(1);
  assert.equal(d1[0].reduce((a, b) => a + b, 0), 10);
  assert.equal(d1[9].reduce((a, b) => a + b, 0), 1);
  // Entry: choice 10 enters first in sequence a; problems 8 and 20 enter in period 1.
  const ce = entryPeriods([10, 7, 9, 5, 2, 3, 4, 1, 6, 8], 1);
  assert.equal(ce[9], 1);
  assert.equal(ce[7], 10);
  const pe = entryPeriods([8, 20, 14, 16, 6, 7, 15, 17, 2, 13, 11, 19, 4, 9, 3, 12, 1, 10, 5, 18], 2);
  assert.equal(pe[7], 1);
  assert.equal(pe[19], 1);
  assert.equal(pe[17], 10);
  assert.deepEqual(parseCode(code({ load: 2, access: 1, decision: 0, energy: 2 })), { load: 2, access: 1, decision: 0, energy: 2 });
});

// ---- Bookkeeping, over all 324 runs ------------------------------------------------

function checkBookkeeping(cfg: ReturnType<typeof articleConfig>, r: Run) {
  const NCH = cfg.choiceEntry.length, NPR = cfg.problemEntry.length, NDM = cfg.makerEnergy.length;
  const madeAt = new Map<number, number>();
  for (const d of r.decisions) {
    assert.ok(!madeAt.has(d.choice), "a choice is made at most once");
    madeAt.set(d.choice, d.period);
  }
  let totalEffective = 0;
  for (const P of r.periods) {
    const t = P.t;
    for (let k = 0; k < NDM; k++) totalEffective += cfg.makerEnergy[k][t - 1] * cfg.solution[t - 1];
    for (let i = 0; i < NCH; i++) {
      const entered = cfg.choiceEntry[i] > 0 && cfg.choiceEntry[i] <= t;
      const made = madeAt.has(i) && madeAt.get(i)! <= t;
      assert.equal(P.choice[i], !entered ? 0 : made ? 2 : 1, "choice states follow entry and decision");
    }
    for (let j = 0; j < NPR; j++) {
      const x = P.problem[j];
      if (cfg.problemEntry[j] === 0 || cfg.problemEntry[j] > t) assert.equal(x, -2);
      if (x >= 0) {
        assert.ok(cfg.access[j][x] === 1, "a problem attaches only where it has access");
        assert.ok(P.choice[x] === 1 || P.made.includes(x), "a problem attaches only to an active choice");
      }
    }
    for (let k = 0; k < NDM; k++) {
      const x = P.maker[k];
      if (x >= 0) {
        assert.ok(cfg.decision[k][x] === 1, "a decision maker works only where eligible");
        assert.ok(P.choice[x] === 1 || P.made.includes(x), "a decision maker works only on an active choice");
      }
    }
    // The requirement of a choice is the sum of its attached problems' requirements.
    for (let i = 0; i < NCH; i++) {
      if (P.choice[i] === 0) continue;
      let req = 0;
      for (let j = 0; j < NPR; j++) if (P.problem[j] === i || (P.problem[j] === -3 && P.made.includes(i) && r.decisions.find((d) => d.choice === i)!.solved.includes(j))) req += cfg.problemEnergy[j];
      assert.ok(close(P.required[i], req, 1e-9), "requirement is additive");
    }
    for (const i of P.made) assert.ok(P.required[i] <= P.expended[i] + 1e-9, "a choice is made when its energy reaches its requirement");
  }
  // Effective energy is either spent on a choice or rests.
  const spent = r.periods[r.periods.length - 1].expended.reduce((a, b) => a + b, 0);
  assert.ok(close(spent + r.stats.XR, totalEffective, 1e-9), "energy is conserved");
  assert.ok(r.stats.XS >= -1e-9);
  // Styles: resolution exactly when problems are solved.
  for (const d of r.decisions) assert.equal(d.style === "resolution", d.solved.length > 0);
  // Problems solved, counted two ways.
  const solved = r.decisions.reduce((a, d) => a + d.solved.length, 0);
  assert.equal(r.stats.KW, NPR - solved);
  assert.equal(r.stats.KZ, NCH - r.decisions.length);
  assert.equal(STYLES.reduce((a, s) => a + r.styles[s], 0), r.decisions.length);
}

test("bookkeeping holds in all 324 runs of the article's design", () => {
  for (const { cfg, r } of ALL) checkBookkeeping(cfg, r);
});

test("bookkeeping holds in random small worlds under every movement rule", () => {
  let seed = 12345;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  for (let n = 0; n < 400; n++) {
    const periods = 4 + Math.floor(rnd() * 10), NCH = 1 + Math.floor(rnd() * 5), NPR = Math.floor(rnd() * 8), NDM = 1 + Math.floor(rnd() * 4);
    const movement = (["both", "makers", "problems", "neither"] as Movement[])[n % 4];
    const cfg = {
      periods,
      choiceEntry: Array.from({ length: NCH }, () => 1 + Math.floor(rnd() * periods)),
      problemEntry: Array.from({ length: NPR }, () => 1 + Math.floor(rnd() * periods)),
      problemEnergy: Array.from({ length: NPR }, () => [0.5, 1, 1.5][Math.floor(rnd() * 3)]),
      makerEnergy: Array.from({ length: NDM }, () => Array.from({ length: periods }, () => [0.5, 1][Math.floor(rnd() * 2)])),
      solution: Array.from({ length: periods }, () => [0.5, 1][Math.floor(rnd() * 2)]),
      access: Array.from({ length: NPR }, () => Array.from({ length: NCH }, () => (rnd() < 0.7 ? 1 : 0))),
      decision: Array.from({ length: NDM }, () => Array.from({ length: NCH }, () => (rnd() < 0.7 ? 1 : 0))),
      movement,
    };
    const r = run(cfg);
    checkBookkeeping(cfg, r);
    if (movement === "makers" || movement === "neither") {
      // Problems that do not move stay on their first choice until it is made.
      for (let j = 0; j < NPR; j++) {
        const seen = r.periods.map((P) => P.problem[j]).filter((x) => x >= 0);
        assert.ok(seen.every((x) => x === seen[0]));
      }
    }
  }
});

// ---- The worked example ------------------------------------------------------------

const show = (r: Run) => r.decisions.map((d) => `${"UVW"[d.choice]}${d.period}${d.style[0]}`).join(" ");
const tieCount = (r: { ties: { search: number; decision: number } }) => r.ties.search + r.ties.decision;

test("worked example: flight, oversight, then resolution", () => {
  const r = run(workedExample());
  assert.equal(show(r), "U2f W4o V6r");
  // One tie: V is made when its energy equals its requirement, 4 = 4, exact in binary.
  assert.deepEqual(r.ties, { search: 0, decision: 1 });
  const P = r.periods;
  // Period 1: all four problems and both decision makers on U; U needs 4, has 1.
  assert.deepEqual(P[0].problem, [0, 0, 0, 0]);
  assert.deepEqual(P[0].maker, [0, 0]);
  assert.ok(close(P[0].required[0], 4, 0) && close(P[0].expended[0], 1, 0));
  // Period 2: V enters looking like 1.1 to everyone; the problems (deficit 3 on U
  // against 1 + 1.1 on V) and the decision makers (3 against 1.1 - 0.5) move to V.
  assert.deepEqual(P[1].problem, [1, 1, 1, 1]);
  assert.deepEqual(P[1].maker, [1, 1]);
  assert.ok(close(P[1].required[0], 0, 0) && close(P[1].expended[0], 1, 0)); // U is empty and made
  assert.ok(close(P[1].required[1], 4, 0) && close(P[1].expended[1], 1, 0));
  // Period 4: W enters; the problems stay (2 on V against 2.1 on W), the decision
  // makers leave (2 against 0.6), and W is made with nothing attached.
  assert.deepEqual(P[3].problem, [1, 1, 1, 1]);
  assert.deepEqual(P[3].maker, [2, 2]);
  assert.ok(close(P[3].expended[1], 2, 0) && close(P[3].expended[2], 1, 0));
  // Period 6: V has accumulated 4 and is made; all four problems are solved.
  assert.ok(close(P[5].expended[1], 4, 0));
  assert.deepEqual(r.decisions[2].solved, [0, 1, 2, 3]);
  assert.equal(r.stats.KZ, 0);
  assert.equal(r.stats.KW, 0);
});

test("worked example with movement switched off", () => {
  // Problems stay where they first attached: no flight; U is resolved in period 6.
  assert.equal(show(run(workedExample("makers"))), "V2o W4o U6r");
  // Decision makers stay: the problems flee twice and nothing is solved.
  const p = run(workedExample("problems"));
  assert.equal(show(p), "U2f V4f");
  assert.equal(p.stats.KW, 4);
  assert.equal(p.stats.KZ, 1);
  // Nobody moves: U is resolved in period 4, V and W are made by oversight.
  assert.equal(show(run(workedExample("neither"))), "V2o U4r W4o");
});

// ---- The article's Table 5 -----------------------------------------------------------

test("seven of the twelve organizations of Table 5 are reproduced", () => {
  const matched: string[] = [];
  for (const [c, a] of Object.entries(ARTICLE_TABLE5)) {
    const s = averageOverEntries(parseCode(c));
    const want = [a.resolution, a.KT, a.KU, a.KX, a.KY];
    const got = [s.resolution, s.stats.KT, s.stats.KU, s.stats.KX, s.stats.KY];
    const ok = close(got[0], want[0], 0.005) && got.slice(1).every((g, i) => close(g, want[i + 1], 0.5));
    if (ok) matched.push(c);
  }
  assert.deepEqual(matched.sort(), ["0001", "0002", "0111", "0200", "1110", "1221", "2112"]);
});

test("the five organizations that differ all contain comparisons between equal quantities", () => {
  // Pinned: what this module computes for them.
  const pinned: Record<string, [number, number, number, number, number]> = {
    "1002": [0.0556, 293, 0, 95, 26.5],
    "1111": [0.35, 186.25, 26, 65.5, 27.5],
    "1112": [0.575, 183.75, 17.5, 74.25, 35.5],
    "2211": [0.5804, 100.75, 148, 72.5, 51.75],
    "1211": [0.6146, 78.5, 150.75, 76.5, 39.75],
  };
  for (const [c, want] of Object.entries(pinned)) {
    const s = averageOverEntries(parseCode(c));
    assert.ok(close(s.resolution, want[0], 0.0001), c);
    assert.deepEqual([s.stats.KT, s.stats.KU, s.stats.KX, s.stats.KY], want.slice(1), c);
    assert.ok(s.ties.search + s.ties.decision > 0, c);
    // The article's resolution share is reachable by changing only the runs with ties.
    const runs = s.runs.filter((r) => r.decisions.length > 0), free = runs.filter((r) => tieCount(r) === 0);
    const fixed = free.reduce((a, r) => a + resolutionShare(r), 0);
    const art = ARTICLE_TABLE5[c].resolution;
    assert.ok(art >= fixed / runs.length - 0.005 && art <= (fixed + runs.length - free.length) / runs.length + 0.005, c);
  }
  // Every organization of Table 5 without such comparisons is reproduced.
  for (const c of ["0200", "2112", "0002", "0001", "1221"]) {
    const s = averageOverEntries(parseCode(c));
    assert.equal(s.ties.search + s.ties.decision, 0, c);
  }
  // Two that match the article do contain them.
  for (const c of ["0111", "1110"]) {
    const s = averageOverEntries(parseCode(c));
    assert.ok(s.ties.search + s.ties.decision > 0, c);
  }
  // Over all 81 organizations, 36 run without them.
  assert.equal(organizations().filter((o) => { const s = averageOverEntries(o); return s.ties.search + s.ties.decision === 0; }).length, 36);
});

// ---- The article's other tables and its stated properties ---------------------------------

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

test("Table 1: resolution share by load and access, against the article", () => {
  const cell = (load: number, access: number) => mean(ALL.filter(({ org }) => org.load === load && org.access === access).map(({ r }) => resolutionShare(r)).filter((x) => !Number.isNaN(x)));
  const got = [0, 1, 2].map((l) => [0, 1, 2].map((a) => Math.round(cell(l, a) * 100) / 100));
  // This module; the article prints .38 .61 .65 / .04 .27 .60 / .35 .23 .50.
  assert.deepEqual(got, [[0.41, 0.48, 0.65], [0.06, 0.31, 0.59], [0.35, 0.23, 0.5]]);
  // As in the article, specialized access has the highest share under every load,
  // and moderate load with unsegmented access the lowest.
  for (const l of [0, 1, 2]) assert.ok(got[l][2] > got[l][0] && got[l][2] > got[l][1]);
  assert.equal(Math.min(...got.flat()), got[1][0]);
});

test("Table 1 and ties: only the light, hierarchical cell lies outside what ties could explain", () => {
  // 134 of the 324 runs contain a tie.
  assert.equal(ALL.filter(({ r }) => tieCount(r) > 0).length, 134);
  // Hold the share of every run without ties fixed and let every run with ties
  // take any share from 0 to 1: the range the cell's mean can reach.
  for (const load of [0, 1, 2]) for (const access of [0, 1, 2]) {
    const runs = ALL.filter(({ org, r }) => org.load === load && org.access === access && r.decisions.length > 0).map(({ r }) => r);
    const free = runs.filter((r) => tieCount(r) === 0);
    const fixed = free.reduce((a, r) => a + resolutionShare(r), 0);
    const lo = fixed / runs.length, hi = (fixed + runs.length - free.length) / runs.length;
    const want = ARTICLE_TABLE1[load][access];
    if (load === 0 && access === 1) {
      assert.equal(runs.length, 36);
      assert.equal(free.length, 24);
      assert.ok(close(lo, 0.264, 0.0005) && close(hi, 0.597, 0.0005), `${lo} ${hi}`);
      assert.ok(want > hi + 0.01, "0.61 is out of reach");
    } else {
      assert.ok(want >= lo - 0.005 && want <= hi + 0.005, `load ${load} access ${access}: ${lo}-${hi} against ${want}`);
    }
  }
});

test("first property: resolution is the most common style only under specialized access or light load", () => {
  for (const load of [0, 1, 2]) for (const access of [0, 1, 2]) {
    const n: Record<Style, number> = { resolution: 0, oversight: 0, flight: 0 };
    for (const { org, r } of ALL) if (org.load === load && org.access === access) for (const s of STYLES) n[s] += r.styles[s];
    const plurality = n.resolution > n.flight && n.resolution > n.oversight;
    assert.equal(plurality, access === 2 || load === 0, `load ${load} access ${access}`);
  }
  // Under specialized access a problem can reach only one choice, so it never leaves: no flight.
  for (const { org, r } of ALL) if (org.access === 2) assert.equal(r.styles.flight, 0);
  // Means over all 324 runs; the article gives 1.0 choices not made and 12.3 problems not solved.
  assert.ok(close(mean(ALL.map(({ r }) => r.stats.KZ)), 1.05, 0.005));
  assert.ok(close(mean(ALL.map(({ r }) => r.stats.KW)), 12.01, 0.005));
});

test("second property (Table 2): load raises problem activity, decision maker activity and decision difficulty", () => {
  const row = (load: number) => {
    const rs = ALL.filter(({ org }) => org.load === load).map(({ r }) => r);
    return [mean(rs.map((r) => r.stats.KT)), mean(rs.map((r) => r.stats.KX)), mean(rs.map((r) => r.stats.KY)), mean(rs.map((r) => 1 - resolutionShare(r)).filter((x) => !Number.isNaN(x)))];
  };
  const [light, moderate, heavy] = [row(0), row(1), row(2)];
  for (let m = 0; m < 3; m++) assert.ok(light[m] < moderate[m] && moderate[m] < heavy[m]);
  // Flight or oversight: more under any load than under light load (the article: .45, .70, .64).
  assert.ok(light[3] < moderate[3] && light[3] < heavy[3]);
  const r1 = (x: number) => Math.round(x * 10) / 10;
  assert.deepEqual(light.slice(0, 3).map(r1), [114.8, 61, 19.5]);
  assert.deepEqual(moderate.slice(0, 3).map(r1), [201.3, 66, 34.1]);
  assert.deepEqual(heavy.slice(0, 3).map(r1), [210, 76.9, 46.1]);
});

test("fourth property: access segmentation trades problem activity for latency, decision segmentation the reverse", () => {
  const by = (dim: "access" | "decision", lv: number) => {
    const rs = ALL.filter(({ org }) => org[dim] === lv).map(({ r }) => r);
    return { KT: mean(rs.map((r) => r.stats.KT)), KU: mean(rs.map((r) => r.stats.KU)), KY: mean(rs.map((r) => r.stats.KY)) };
  };
  const a = [0, 1, 2].map((lv) => by("access", lv)), d = [0, 1, 2].map((lv) => by("decision", lv));
  // More segmented access: fewer problem periods attached, more latent, and
  // ("in most cases") longer decisions: specialized above unsegmented, though
  // hierarchical is below it.
  assert.ok(a[0].KT > a[1].KT && a[1].KT > a[2].KT);
  assert.ok(a[0].KU < a[1].KU && a[1].KU < a[2].KU);
  assert.ok(a[2].KY > a[0].KY && a[1].KY < a[0].KY);
  // More segmented decisions: less latency, more problem activity, longer decisions.
  assert.ok(d[0].KU > d[1].KU && d[1].KU > d[2].KU);
  assert.ok(d[0].KT < d[1].KT && d[1].KT < d[2].KT);
  assert.ok(d[0].KY < d[1].KY && d[1].KY < d[2].KY);
});

test("unsegmented access with specialized decisions: stable, decides nearly everything, solves nothing", () => {
  for (const org of organizations().filter((o) => o.access === 0 && o.decision === 2)) {
    const s = averageOverEntries(org);
    assert.equal(s.resolution, 0);
    assert.equal(s.stats.KU, 0);
    assert.equal(s.stats.KW, 20);
    assert.ok(s.stats.KZ <= 1);
    const maxKT = Math.max(...organizations().filter((o) => o.load === org.load).map((o) => averageOverEntries(o).stats.KT));
    assert.equal(s.stats.KT, maxKT);
  }
});

test("sixth, seventh and eighth properties: importance and time of arrival", () => {
  // Table 3 (hierarchical access): share of problems solved, by importance and arrival.
  const t3: Record<string, [number, number]> = { hiE: [0, 0], hiL: [0, 0], loE: [0, 0], loL: [0, 0] };
  // Table 4 (hierarchical access or decisions): share of choices made by flight or oversight.
  const t4: Record<string, [number, number]> = { hiE: [0, 0], hiL: [0, 0], loE: [0, 0], loL: [0, 0] };
  const fail = [0, 0, 0];
  let runs = 0;
  for (const { org, cfg, r } of ALL) {
    if (org.access === 1) {
      const solved = new Set(r.decisions.flatMap((d) => d.solved));
      for (let j = 0; j < 20; j++) {
        const k = (j < 10 ? "hi" : "lo") + (cfg.problemEntry[j] <= 5 ? "E" : "L");
        t3[k][0] += solved.has(j) ? 1 : 0;
        t3[k][1]++;
      }
    }
    if (org.access === 1 || org.decision === 1) {
      runs++;
      for (const d of r.decisions) {
        const k = (d.choice < 5 ? "hi" : "lo") + (cfg.choiceEntry[d.choice] <= 5 ? "E" : "L");
        t4[k][0] += d.style === "resolution" ? 0 : 1;
        t4[k][1]++;
      }
      const last = r.periods[r.periods.length - 1];
      for (let i = 0; i < 10; i++) if (last.choice[i] === 1) fail[i < 3 ? 0 : i < 7 ? 1 : 2]++;
    }
  }
  const f = (x: [number, number]) => Math.round((x[0] / x[1]) * 100) / 100;
  // This module; the article prints .46 .44 / .48 .25.
  assert.deepEqual([f(t3.hiE), f(t3.hiL), f(t3.loE), f(t3.loL)], [0.52, 0.47, 0.5, 0.27]);
  assert.ok(f(t3.loL) < Math.min(f(t3.hiE), f(t3.hiL), f(t3.loE)));
  // Important above unimportant and early above late, in both groups here; the
  // article's early problems have .46 against .48.
  assert.ok(f(t3.hiE) > f(t3.loE) && f(t3.hiL) > f(t3.loL));
  assert.ok(f(t3.hiE) > f(t3.hiL) && f(t3.loE) > f(t3.loL));
  // This module; the article prints .86 .65 / .54 .60.
  assert.deepEqual([f(t4.hiE), f(t4.hiL), f(t4.loE), f(t4.loL)], [0.86, 0.64, 0.51, 0.6]);
  assert.ok(f(t4.hiE) > f(t4.loE) && f(t4.hiL) > f(t4.loL));
  assert.ok(f(t4.hiE) - f(t4.loE) > f(t4.hiL) - f(t4.loL));
  // Choice failures per choice; the article prints .14 .05 .12.
  assert.equal(runs, 180);
  assert.deepEqual(fail, [73, 38, 62]);
  const per = [fail[0] / 3 / runs, fail[1] / 4 / runs, fail[2] / 3 / runs].map((x) => Math.round(x * 100) / 100);
  assert.deepEqual(per, [0.14, 0.05, 0.11]);
});

// ---- Lockstep -----------------------------------------------------------------------

test("lockstep: with unsegmented decisions, all working decision makers are on one choice", () => {
  let periods = 0;
  for (const { org, r } of ALL) {
    if (org.decision !== 0) continue;
    for (const P of r.periods) {
      periods++;
      assert.ok(new Set(P.maker.filter((x) => x >= 0)).size <= 1);
    }
  }
  assert.equal(periods, 108 * 20);
  // 78 of these 108 runs contain ties; the 30 without ties show the same.
  assert.equal(ALL.filter(({ org, r }) => org.decision === 0 && tieCount(r) > 0).length, 78);
  // The organization the figure switches to (1001) has 420 ties in its four runs.
  assert.equal(tieCount(averageOverEntries(parseCode("1001"))), 420);
});

// ---- Numbers the chapter quotes from the figure and its exercise ------------------------

test("the figure's default organization and the states the text visits, none with ties", () => {
  // Default: moderate load, unsegmented access, specialized decisions, equal
  // energy. Every choice is made, all by flight, and no problem is solved.
  const base = averageOverEntries(parseCode("1021"));
  assert.deepEqual(base.styles, { resolution: 0, oversight: 0, flight: 36 });
  assert.equal(base.decisions, 36);
  assert.equal(base.stats.KW, 20);
  assert.equal(base.stats.KU, 0);
  assert.equal(base.stats.KT, 310);
  assert.deepEqual(base.ties, { search: 0, decision: 0 });
  // Specialized access as well: no flight; fewer choices made, some problems solved, long latency.
  const spec = averageOverEntries(parseCode("1221"));
  assert.deepEqual(spec.styles, { resolution: 15, oversight: 13, flight: 0 });
  assert.equal(spec.decisions, 28);
  assert.equal(spec.stats.KW, 12.75);
  assert.equal(spec.stats.KU, 127.25);
  assert.deepEqual(spec.ties, { search: 0, decision: 0 });
  // Light load from the default: oversight and flight, still nothing solved.
  const light = averageOverEntries(parseCode("0021"));
  assert.deepEqual(light.styles, { resolution: 0, oversight: 16, flight: 20 });
  assert.equal(light.stats.KW, 20);
  assert.deepEqual(light.ties, { search: 0, decision: 0 });
});

test("exercise: choice W entering in period 3", () => {
  const r = run({ ...workedExample(), choiceEntry: [1, 2, 3] });
  assert.equal(show(r), "U2f V3f W6r");
  assert.deepEqual(r.ties, { search: 0, decision: 1 });
  // In period 3 the problems leave V: deficit 3 on V against 1 + 1.1 on W.
  assert.deepEqual(r.periods[2].problem, [2, 2, 2, 2]);
  assert.deepEqual(r.periods[2].maker, [2, 2]);
  assert.deepEqual(r.decisions[2].solved, [0, 1, 2, 3]);
});

// ---- Solutions as the solution coefficient ------------------------------------------------

test("a higher solution coefficient acts as a lighter load: more resolution, less flight, not monotone", () => {
  const COEF = [0.3, 0.45, 0.6, 0.75, 0.9];
  const at = (load: number, coef: number) => {
    const shares: number[] = [];
    let flight = 0, ties = 0;
    for (const org of organizations().filter((o) => o.load === load)) for (const [c, p] of ENTRY_CONDITIONS) {
      const cfg = articleConfig(org, c, p);
      cfg.solution = cfg.solution.map(() => coef);
      const r = run(cfg);
      const x = resolutionShare(r);
      if (!Number.isNaN(x)) shares.push(x);
      flight += r.styles.flight;
      ties += tieCount(r);
    }
    return { share: Math.round(mean(shares) * 100) / 100, flight, ties };
  };
  const grid = [0, 1, 2].map((load) => COEF.map((k) => at(load, k)));
  assert.deepEqual(grid.map((row) => row.map((x) => x.share)), [
    [0.32, 0.49, 0.51, 0.54, 0.55],
    [0.3, 0.37, 0.32, 0.33, 0.5],
    [0.1, 0.29, 0.36, 0.4, 0.42],
  ]);
  assert.deepEqual(grid.map((row) => row.map((x) => x.flight)), [
    [323, 216, 221, 183, 181],
    [419, 385, 442, 402, 287],
    [582, 428, 403, 379, 375],
  ]);
  // At the article's 0.6, moderate load has 2132 ties in its 108 runs.
  assert.equal(grid[1][2].ties, 2132);
});
