// Dietrich and Spiekermann's causal account of independence
// (src/sim/jury-causal.ts): the conditions of Theorem 1 and its corollary read
// off each network, and checked against numbers by enumerating every value of
// every variable.

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  commonCauses, conditioningSet, EXAMPLE_MODELS, guaranteed, joint, measure, NETWORKS, NOTIONS, stateIsCommonEffect,
  type Network,
} from "../src/sim/jury-causal.ts";

test("common causes and the state as a common effect", () => {
  assert.deepEqual(commonCauses(NETWORKS.fig1), ["x"]);
  assert.deepEqual(commonCauses(NETWORKS.fig2).sort(), ["c", "x"]);
  assert.deepEqual(commonCauses(NETWORKS.fig3).sort(), ["c", "x"]); // x causes the opinions through c
  assert.deepEqual(commonCauses(NETWORKS.fig5), ["c"]);
  assert.deepEqual(commonCauses(NETWORKS.fig6a), []);
  assert.deepEqual(commonCauses(NETWORKS.fig6b), []);
  for (const id of ["fig1", "fig2", "fig3", "fig5"]) assert.equal(stateIsCommonEffect(NETWORKS[id]), false);
  assert.ok(stateIsCommonEffect(NETWORKS.fig6a) && stateIsCommonEffect(NETWORKS.fig6b));
  assert.deepEqual(conditioningSet(NETWORKS.fig5, "PI").sort(), ["c", "x"]);
});

test("what the theorem guarantees, as the paper reads it off its figures", () => {
  // "Only Figure 1 satisfies the condition for SI ... only Figures 6a and 6b
  // satisfy the 'no common cause' condition for UI"; CI always; PI unless the
  // state is a common effect (6a, 6b).
  const table = Object.fromEntries(Object.entries(NETWORKS).map(([id, net]) => [id, guaranteed(net)]));
  assert.deepEqual(Object.keys(table).filter((id) => table[id].SI), ["fig1"]);
  assert.deepEqual(Object.keys(table).filter((id) => table[id].UI), ["fig6a", "fig6b"]);
  assert.ok(Object.values(table).every((g) => g.CI));
  assert.deepEqual(Object.keys(table).filter((id) => !table[id].PI), ["fig6a", "fig6b"]);
  const loop: Network = { id: "loop", nodes: [{ id: "x", kind: "state" }, { id: "o1", kind: "opinion" }, { id: "o2", kind: "opinion" }], edges: [["o1", "o2"], ["x", "o1"]] };
  assert.throws(() => guaranteed(loop), /causes another opinion/);
});

test("the joint distribution is a distribution", () => {
  for (const id of Object.keys(NETWORKS)) {
    const total = joint(NETWORKS[id], EXAMPLE_MODELS[id]).reduce((s, r) => s + r.pr, 0);
    assert.ok(Math.abs(total - 1) < 1e-12, id);
  }
});

test("on numbers: a guaranteed independence holds, a missing condition shows up as dependence", () => {
  for (const [id, net] of Object.entries(NETWORKS)) {
    const g = guaranteed(net), m = measure(net, EXAMPLE_MODELS[id]);
    for (const n of NOTIONS) {
      if (g[n]) assert.ok(m[n].opinions < 1e-12, `${id} ${n} should be independent, gap ${m[n].opinions}`);
      else assert.ok(m[n].opinions > 0.01, `${id} ${n} should be dependent in the example, gap ${m[n].opinions}`);
    }
  }
});

test("independence given the state carries over to being correct; without the state it need not", () => {
  for (const [id, net] of Object.entries(NETWORKS)) {
    const m = measure(net, EXAMPLE_MODELS[id]);
    // Proposition 1: conditioning includes x, so independent opinions mean independent correctness.
    for (const n of ["SI", "PI"] as const) if (m[n].opinions < 1e-12) assert.ok(m[n].correct < 1e-12, `${id} ${n}`);
  }
  // Fig. 5: given the common cause alone the opinions are independent, their correctness is not.
  const f5 = measure(NETWORKS.fig5, EXAMPLE_MODELS.fig5);
  assert.ok(f5.CI.opinions < 1e-12 && f5.CI.correct > 0.05);
  assert.ok(f5.PI.correct < 1e-12);
});

test("the paper's example: independent opinions, correlated correctness", () => {
  // Two fair, independent opinions; the state is 1 exactly when both are 1.
  const dist = joint(NETWORKS.fig6a, EXAMPLE_MODELS.fig6a);
  const pr = (f: (s: Record<string, number>) => boolean) => dist.filter((r) => f(r.assign)).reduce((s, r) => s + r.pr, 0);
  const r1 = (s: Record<string, number>) => s.o1 === s.x, r2 = (s: Record<string, number>) => s.o2 === s.x;
  assert.equal(pr((s) => r1(s) && r2(s)), 1 / 2);
  assert.equal(pr(r1), 3 / 4);
  assert.equal(pr(r2), 3 / 4);
  assert.ok(pr((s) => r1(s) && r2(s)) < pr(r1) * pr(r2)); // 1/2 < 9/16
  const m = measure(NETWORKS.fig6a, EXAMPLE_MODELS.fig6a);
  assert.equal(m.UI.opinions, 0);
  assert.equal(m.UI.correct, 1 / 16);
});
