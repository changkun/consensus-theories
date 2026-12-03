// Tests of March's model of mutual learning (src/sim/march.ts): the
// bookkeeping of a run, the chapter's worked example, the article's findings
// set beside what this illustration shows, and the numbers the
// chapter quotes, including where they differ from the article's plots.

import { test } from "node:test";
import assert from "node:assert/strict";
import { ARTICLE, ARTICLE_FIG1, ARTICLE_FIG2, ARTICLE_FIG4, EXAMPLE, at, mean, moves, run, runs, scoreOf } from "../src/sim/march.ts";

const eqMean = (r1: number | number[], r2: number, rule?: "signed" | "plurality") =>
  mean(runs({ ...ARTICLE, r1, r2, rule }).map((r) => r.code[r.code.length - 1]));
const p20 = (r1: number, r3: number) => mean(runs({ ...ARTICLE, r1, r2: 0.5, r3, periods: 20 }).map((r) => at(r.code, 20)));
const r3d = (x: number) => Math.round(x * 1000) / 1000;

test("a run starts from a neutral code and is reproducible", () => {
  const a = run(ARTICLE, 7), b = run(ARTICLE, 7);
  assert.deepEqual(a, b);
  assert.equal(a.code[0], 0);
  for (const x of [...a.code, ...a.members]) assert.ok(x >= 0 && x <= 1);
  // Members start with values 1, 0, -1 equally likely: about a third right.
  const start = mean(runs(ARTICLE, 80).map((r) => r.members[0]));
  assert.ok(Math.abs(start - 1 / 3) < 0.02, String(start));
});

test("without turnover every run of the article's settings ends in the article's equilibrium", () => {
  for (const r2 of [0.1, 0.5, 0.9]) for (const r1 of [0.1, 0.5, 0.9]) {
    for (const r of runs({ ...ARTICLE, r1, r2 })) {
      assert.notEqual(r.equilibrium, null);
      assert.ok(r.shared, `r1=${r1} r2=${r2}`);
      // From then on members know exactly what the code knows on the
      // dimensions it has a belief on; no member knows more than the code.
      assert.ok(r.members[r.members.length - 1] <= r.code[r.code.length - 1] + 1e-12);
    }
  }
});

test("the plurality reading can stop with members who know more than the code", () => {
  const stuck = runs({ ...ARTICLE, r1: 0.1, r2: 0.1, rule: "plurality" }).filter((r) => !r.shared).length;
  assert.equal(stuck, 2);
});

test("the worked example: who is superior, where the code can move, who is socialized", () => {
  const { reality, code, members } = EXAMPLE;
  assert.equal(scoreOf(code, reality), 1);
  assert.deepEqual(Object.values(members).map((b) => scoreOf(b, reality)), [4, 2, 1]);
  const group = [members.A, members.B]; // strictly above the code's 1
  const m = moves(code, group);
  assert.equal(m[0], null);                 // A says 1, B says -1: a tie
  assert.deepEqual(m[1], { v: 1, k: 2 });   // both say 1, the code says 0
  assert.equal(m[2], null);                 // A says -1, B holds 0 like the code: k = 0
  assert.deepEqual(m[3], { v: 1, k: 2 });   // both say 1, the code says -1
  assert.equal(1 - (1 - 0.5) ** 2, 0.75);
  // Socialization touches only dimensions where the code has a belief and a
  // member differs: B on dimension 1, A and B on dimension 4.
  const pulled = Object.entries(members).flatMap(([name, b]) =>
    b.flatMap((x, i) => (code[i] !== 0 && x !== code[i] ? [`${name}${i + 1}`] : [])));
  assert.deepEqual(pulled, ["A4", "B1", "B4"]);
  // The code keeps its wrong -1 on dimension 4 with probability 0.25 while A
  // and B are both pulled to -1 with probability r1^2; then nobody holds the
  // right value there and, without turnover, nobody ever will.
  assert.equal(r3d(0.1 ** 2), 0.01);
  assert.equal(r3d(0.9 ** 2), 0.81);
  const r4d = (x: number) => Math.round(x * 10000) / 10000;
  assert.equal(r4d((1 - 0.75) * 0.1 ** 2), 0.0025);
  assert.equal(r4d((1 - 0.75) * 0.9 ** 2), 0.2025);
});

test("Figure 1, the illustration agrees in direction: slower socialization gives more equilibrium knowledge", () => {
  for (const r2 of [0.5, 0.9]) {
    const row = [0.1, 0.3, 0.5, 0.7, 0.9].map((r1) => eqMean(r1, r2));
    for (let i = 1; i < row.length; i++) assert.ok(row[i] < row[i - 1], `r2=${r2}: ${row}`);
  }
  // The highest value of the grid: slow socialization, fast code learning.
  assert.ok(eqMean(0.1, 0.9) > Math.max(eqMean(0.1, 0.5), eqMean(0.3, 0.9), eqMean(0.1, 0.1)));
});

test("Figure 1, where the illustration differs: the levels, and the slow code ahead at fast socialization", () => {
  // The book's means over seeds 1..80, against the values read off the
  // article's plot.
  const book: Record<string, number[]> = {
    "0.9": [0.862, 0.835, 0.806, 0.789, 0.772, 0.745, 0.730, 0.715, 0.696],
    "0.5": [0.834, 0.790, 0.772, 0.745, 0.727, 0.710, 0.688, 0.682, 0.670],
    "0.1": [0.741, 0.702, 0.668, 0.656, 0.653, 0.648, 0.645, 0.643, 0.645],
  };
  for (const r2 of ["0.9", "0.5", "0.1"]) for (let i = 0; i < 9; i++) {
    const x = r3d(eqMean((i + 1) / 10, Number(r2)));
    assert.equal(x, book[r2][i], `r2=${r2} r1=${(i + 1) / 10}`);
    assert.ok(x < ARTICLE_FIG1[r2][i], "every book value lies below the article's");
  }
  // One of the article's stated results is reversed. At fast socialization
  // (p1 = 0.9) the article has slower learning by the code better: p2 = 0.1
  // highest (about 0.793 against 0.750 and 0.744); here the order is the
  // opposite (0.645 < 0.670 < 0.696).
  assert.ok(ARTICLE_FIG1["0.1"][8] > ARTICLE_FIG1["0.9"][8] && ARTICLE_FIG1["0.1"][8] > ARTICLE_FIG1["0.5"][8]);
  assert.ok(book["0.1"][8] < book["0.5"][8] && book["0.5"][8] < book["0.9"][8]);
  // At slow socialization (p1 = 0.1) both have faster code learning better.
  assert.ok(ARTICLE_FIG1["0.9"][0] > ARTICLE_FIG1["0.5"][0] && ARTICLE_FIG1["0.5"][0] > ARTICLE_FIG1["0.1"][0]);
  assert.ok(book["0.9"][0] > book["0.5"][0] && book["0.5"][0] > book["0.1"][0]);
  // Slower socialization helps more when the code learns fast: the spread of
  // a row from p1 = 0.1 to 0.9.
  const spread = (row: number[]) => r3d(row[0] - row[8]);
  assert.deepEqual([spread(book["0.9"]), spread(book["0.1"])], [0.166, 0.096]);
  assert.deepEqual([spread(ARTICLE_FIG1["0.9"]), spread(ARTICLE_FIG1["0.1"])], [0.227, 0.064]);
});

test("Figure 2, direction shown: a mix of slow and fast learners beats a uniform rate with the same mean", () => {
  // The chapter's numbers: 10, 25 or 40 of the 50 members at 0.9, the rest at 0.1.
  const got = [10, 25, 40].map((fast) => {
    const r1 = Array.from({ length: 50 }, (_, j) => (j < fast ? 0.9 : 0.1));
    const avg = (0.9 * fast + 0.1 * (50 - fast)) / 50;
    return [r3d(eqMean(r1, 0.5)), r3d(eqMean(avg, 0.5))];
  });
  assert.deepEqual(got, [[0.806, 0.777], [0.784, 0.727], [0.733, 0.686]]);
  for (const [mix, uniform] of got) assert.ok(mix > uniform);
  // The article at an average of 0.5: about 0.90 against 0.795, the latter
  // equal to Figure 1's cell.
  assert.deepEqual([ARTICLE_FIG2.heterogeneous[3], ARTICLE_FIG2.homogeneous[3]], [0.9, 0.795]);
  assert.equal(ARTICLE_FIG2.homogeneous[3], ARTICLE_FIG1["0.5"][4]);
});

test("Figure 4, the illustration agrees in shape: turnover helps fast socialization and hurts slow", () => {
  const fast = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 1].map((r3) => r3d(p20(0.9, r3)));
  const slow = [0, 0.5, 1].map((r3) => r3d(p20(0.1, r3)));
  assert.deepEqual(fast, [0.670, 0.750, 0.781, 0.795, 0.805, 0.800, 0.690]);
  assert.deepEqual(slow, [0.750, 0.706, 0.690]);
  assert.ok(Math.max(...fast) > fast[0] && Math.max(...fast) > fast[6]);
  assert.ok(slow[0] > slow[1] && slow[1] > slow[2]);
  // The article's plot has the same shapes.
  assert.ok(ARTICLE_FIG4["0.9"][4] > ARTICLE_FIG4["0.9"][0] && ARTICLE_FIG4["0.9"][4] > ARTICLE_FIG4["0.9"][10]);
  assert.ok(ARTICLE_FIG4["0.1"][0] > ARTICLE_FIG4["0.1"][5]);
});

test("the chapter's numbers: fast socialization leads for eight periods, then slow socialization overtakes", () => {
  const slow = runs({ ...ARTICLE, r1: 0.1, r2: 0.5 }), fast = runs({ ...ARTICLE, r1: 0.9, r2: 0.5 });
  const code = (rs: typeof slow, t: number) => r3d(mean(rs.map((r) => at(r.code, t))));
  assert.deepEqual([5, 20].map((t) => [code(fast, t), code(slow, t)]), [[0.668, 0.642], [0.670, 0.750]]);
  for (let t = 3; t <= 8; t++) assert.ok(code(fast, t) > code(slow, t), `t=${t}`);
  for (let t = 9; t <= 40; t++) assert.ok(code(slow, t) > code(fast, t), `t=${t}`);
  // When the runs reach equilibrium, over the 80 seeds.
  const eq = (rs: typeof slow) => rs.map((r) => r.equilibrium!);
  assert.deepEqual([Math.round(mean(eq(slow)) * 10) / 10, Math.min(...eq(slow)), Math.max(...eq(slow))], [88.2, 65, 128]);
  assert.deepEqual([Math.round(mean(eq(fast)) * 10) / 10, Math.min(...eq(fast)), Math.max(...eq(fast))], [6.4, 4, 10]);
  // The members' average knowledge at equilibrium.
  assert.equal(r3d(mean(slow.map((r) => r.members[r.members.length - 1]))), 0.834);
  assert.equal(r3d(mean(fast.map((r) => r.members[r.members.length - 1]))), 0.670);
});

test("the plurality reading: 57 of 2,160 runs stop short of the article's equilibrium, and the levels still miss", () => {
  let stuck = 0, total = 0;
  for (const r2 of [0.1, 0.5, 0.9]) for (let i = 1; i <= 9; i++) {
    const rs = runs({ ...ARTICLE, r1: i / 10, r2, rule: "plurality" });
    stuck += rs.filter((r) => !r.shared).length;
    total += rs.length;
  }
  assert.deepEqual([stuck, total], [57, 2160]);
  assert.equal(r3d(eqMean(0.1, 0.9, "plurality")), 0.903);
  // At fast socialization the slow-learning code is still behind, not ahead.
  assert.equal(r3d(eqMean(0.9, 0.1, "plurality")), 0.660);
  assert.equal(r3d(eqMean(0.9, 0.9, "plurality")), 0.716);
  assert.ok(eqMean(0.1, 0.9, "plurality") < ARTICLE_FIG1["0.9"][0]);
});

test("exercise exr-rv-fast-code: the worked example with the code learning at 0.9", () => {
  const { reality, code, members } = EXAMPLE;
  const r4d = (x: number) => Math.round(x * 10000) / 10000;
  const m = moves(code, [members.A, members.B]);
  // (1) dimensions 2 and 4 change with 1 - 0.1^2.
  assert.deepEqual([m[1]!.k, m[3]!.k], [2, 2]);
  assert.equal(r4d(1 - (1 - 0.9) ** 2), 0.99);
  // (2) at slow socialization, r1 = 0.1, the right value on dimension 4 is
  // lost with 0.01 * 0.01, against 0.25 * 0.01 when the code learns at 0.5:
  // the direction the article reports for slow socialization.
  assert.equal(r4d((1 - 0.9) ** 2 * 0.1 ** 2), 0.0001);
  assert.equal(r4d((1 - 0.5) ** 2 * 0.1 ** 2), 0.0025);
  // (3) B holding -1 on dimension 3: B knows 3 of 4, and the code can move to -1 with k = 2.
  const B = [-1, 1, -1, 1];
  assert.equal(scoreOf(B, reality), 3);
  assert.deepEqual(moves(code, [members.A, B])[2], { v: -1, k: 2 });
});
