// The PBFT example of chapter 5 (ex-bz-pbft), row by row.

import { test } from "node:test";
import assert from "node:assert/strict";
import { NULL_REQUEST, newViewProposals, normalCase, type Certificate } from "../src/sim/bz-pbft.ts";

test("ex-bz-pbft: four replicas, backup 3 silent, every number of the table", () => {
  const run = normalCase(4, 1, [3]);
  const [r0, r1, r2] = run.replicas;
  assert.deepEqual(run.replicas.map((r) => r.id), [0, 1, 2]);
  // Step 2: the primary logs the prepares of 1 and 2; backup 1 its own and 2's; backup 2 its own and 1's.
  assert.deepEqual(r0.prepares, [1, 2]);
  assert.deepEqual(r1.prepares, [1, 2]);
  assert.deepEqual(r2.prepares, [1, 2]);
  // Step 3: each has 2f = 2 prepares and is prepared.
  assert.equal(2 * run.f, 2);
  for (const r of run.replicas) assert.ok(r.prepared);
  // Step 4: each logs the commits of 0, 1 and 2, that is 2f + 1 = 3, and commits.
  for (const r of run.replicas) { assert.deepEqual(r.commits, [0, 1, 2]); assert.ok(r.committed); }
  // Step 5: three equal results reach the client, which needs f + 1 = 2.
  assert.equal(run.replies, 3);
  assert.ok(run.accepted);
});

test("normal case: n - f live replicas suffice, one fewer does not", () => {
  for (const f of [1, 2, 3]) {
    const n = 3 * f + 1;
    const silent = Array.from({ length: f }, (_, k) => n - 1 - k);
    assert.ok(normalCase(n, f, silent).accepted, `n=${n} f=${f}`);
    const tooMany = [...silent, n - 1 - f];
    const run = normalCase(n, f, tooMany);
    assert.ok(run.replicas.every((r) => !r.prepared) && !run.accepted, `n=${n} f=${f}, ${f + 1} silent`);
  }
  // With no live primary, nothing is pre-prepared.
  assert.equal(normalCase(4, 1, [0]).accepted, false);
});

test("view change: the highest view wins a sequence number, and a gap gets a null request", () => {
  // The chapter's example: number 1 has x prepared in view 0 and y in view 2,
  // number 2 has no certificate, number 3 has z from view 1.
  const certs: Certificate[] = [{ seq: 1, view: 0, request: "x" }, { seq: 1, view: 2, request: "y" }, { seq: 3, view: 1, request: "w" }];
  assert.deepEqual(newViewProposals(certs), [{ seq: 1, request: "y" }, { seq: 2, request: NULL_REQUEST }, { seq: 3, request: "w" }]);
  // Numbers at or below the stable checkpoint are not proposed again.
  assert.deepEqual(newViewProposals(certs, 1), [{ seq: 2, request: NULL_REQUEST }, { seq: 3, request: "w" }]);
});

test("view change: a request committed in view 1 is proposed again whatever the 2f + 1 messages are", () => {
  // n = 4, f = 1. Request m committed at number 1 in view 1, so the two correct
  // replicas 0 and 1 hold its certificate. Correct replica 2 holds nothing or an
  // older certificate for x. Faulty replica 3 may show nothing, an older
  // certificate, or m's; it cannot show a certificate of view 1 or later for
  // another request, since that needs a correct replica's conflicting prepare.
  const m: Certificate = { seq: 1, view: 1, request: "m" };
  const correct2: Certificate[][] = [[], [{ seq: 1, view: 0, request: "x" }]];
  const faulty3: Certificate[][] = [[], [{ seq: 1, view: 0, request: "x" }], [{ seq: 1, view: 0, request: "y" }], [m]];
  let checked = 0;
  for (const c2 of correct2) for (const c3 of faulty3) {
    const held = [[m], [m], c2, c3];
    // Every set of 2f + 1 = 3 view-change messages.
    for (let skip = 0; skip < 4; skip++) {
      const certs = held.filter((_, i) => i !== skip).flat();
      assert.equal(newViewProposals(certs)[0].request, "m", `skip ${skip}`);
      checked++;
    }
  }
  assert.equal(checked, 2 * 4 * 4);
});
