// Tests of the review queue of chapter 26 (src/sim/review-queue.ts): the closed
// forms against a step simulation with whole proposals, and every number the
// chapter quotes for Moot.

import { test } from "node:test";
import assert from "node:assert/strict";
import { MOOT, backlog, flows, neverReviewed, simulate, wait, type QueueParams } from "../src/sim/review-queue.ts";

const close = (x: number, y: number, tol = 1e-9) => assert.ok(Math.abs(x - y) <= tol, `${x} vs ${y}`);

test("below capacity nothing waits and every good proposal is reviewed", () => {
  const p: QueueParams = { ...MOOT, arrivals: 30 };
  for (const rule of ["fifo", "newest"] as const) {
    const f = flows(p, rule);
    assert.equal(f.growth, 0);
    close(f.goodShareReviewed, 1);
    assert.equal(wait(p, rule, 8), 0);
  }
});

test("Moot at 90 a week against 40: backlog, wait and the share reviewed", () => {
  const f = flows(MOOT, "fifo");
  assert.equal(f.growth, 50);
  assert.equal(backlog(MOOT, "fifo", 8), 400);
  close(wait(MOOT, "fifo", 8), 10);
  close(wait(MOOT, "fifo", 26), 32.5);
  close(f.reviewed / MOOT.arrivals, 4 / 9);
  close(f.goodArriving, 27);
  close(f.goodReviewed, 12);
  close(f.goodShareReviewed, 4 / 9);
  // Newest first: the same backlog and the same share reviewed; who waits differs.
  const n = flows(MOOT, "newest");
  assert.equal(n.growth, 50);
  close(n.goodReviewed, 12);
  assert.equal(wait(MOOT, "newest", 8), 0);
  close(neverReviewed(MOOT), 5 / 9);
});

test("a filter: automatic (s = 0) keeps the queue from growing; screening by people (s = 0.1) does not", () => {
  const f = flows(MOOT, "filter");
  close(f.entering, 36.9);
  assert.equal(f.growth, 0);
  close(f.goodReviewed, 24.3);
  close(f.goodRejected, 2.7);
  close(f.goodShareReviewed, 0.9);
  const h = flows({ ...MOOT, screenCost: 0.1 }, "filter");
  close(h.capacity, 31);
  close(h.growth, 5.9);
  close(h.goodRejected, 2.7);
  close(h.goodReviewed, (24.3 * 31) / 36.9);
  assert.ok(Math.round(h.goodReviewed * 10) / 10 === 20.4);
});

test("the closed forms agree with a step simulation of whole proposals", () => {
  const weeks = 26;
  const fifo = simulate(MOOT, "fifo", weeks);
  // Reviewed by the end: 40 a week.
  assert.ok(Math.abs(fifo.length - MOOT.capacity * weeks) <= 1);
  // Proposals arriving in week 8 wait about 10 weeks (within one review step either way).
  const week8 = fifo.filter((x) => x.arrived > 7.99 && x.arrived <= 8.0001);
  assert.ok(week8.length > 0);
  for (const x of week8) assert.ok(Math.abs(x.reviewed - x.arrived - wait(MOOT, "fifo", x.arrived)) < 0.05);
  // Backlog at week 8: arrived minus reviewed.
  const reviewedBy8 = fifo.filter((x) => x.reviewed <= 8 + 1e-9).length;
  assert.ok(Math.abs(MOOT.arrivals * 8 - reviewedBy8 - backlog(MOOT, "fifo", 8)) <= 1);
  // Newest first reviews the same number; most reviewed proposals wait less than a week.
  const newest = simulate(MOOT, "newest", weeks);
  assert.equal(newest.length, fifo.length);
  const quick = newest.filter((x) => x.reviewed - x.arrived < 1).length;
  assert.ok(quick / newest.length > 0.95);
  // Below capacity the step simulation keeps the queue empty: every wait is one review.
  const light = simulate({ ...MOOT, arrivals: 30 }, "fifo", weeks);
  assert.ok(light.length >= 30 * weeks - 1);
  for (const x of light) assert.ok(x.reviewed - x.arrived <= 1 / 40 + 1e-9);
});

test("the chapter's further numbers: a stricter filter, the quality-aware bound, the case and exercise 1", () => {
  // A stricter filter passes fewer bad proposals and rejects more good ones.
  const strict = flows({ ...MOOT, passGood: 0.8, passBad: 0.1 }, "filter");
  close(strict.entering, 27.9);
  close(strict.goodReviewed, 21.6);
  close(strict.goodRejected, 5.4);
  // Quality-blind review reaches g c good proposals; an order that knew quality for free, min(a g, c).
  close(MOOT.good * MOOT.capacity, 12);
  close(Math.min(MOOT.arrivals * MOOT.good, MOOT.capacity), 27);
  // The case: 20 of the machine-written requests leave for plugins and experiments, 70 remain.
  const left = { ...MOOT, arrivals: 70 };
  assert.equal(flows(left, "fifo").growth, 30);
  close(wait(left, "fifo", 8), 6);
  // Exercise 1: a sixth maintainer, capacity 48.
  const six = { ...MOOT, capacity: 48 };
  assert.equal(flows(six, "fifo").growth, 42);
  close(wait(six, "fifo", 8), 7);
  const f = flows(six, "filter");
  close(f.entering, 36.9);
  assert.equal(f.growth, 0);
  close(f.goodReviewed, 24.3);
  close(f.goodRejected, 2.7);
  const wide = flows({ ...six, passGood: 1 }, "filter");
  close(wide.entering, 39.6);
  assert.equal(wide.growth, 0);
  close(wide.goodReviewed, 27);
});
