// The state machine figure: final states for every pair of orders, and which
// commands commute.

import { test } from "node:test";
import assert from "node:assert/strict";
import { COMMANDS, ORDERS, commute, same, trace } from "../src/sim/im-smr.ts";

const last = <T>(xs: T[]) => xs[xs.length - 1];
const [c1, c2, c3] = COMMANDS;

test("the figure's default: replica 2 swaps the two writes to x, replica 3 moves the write to y", () => {
  assert.deepEqual(last(trace(["c1", "c2", "c3"])), { x: 6, y: 1 });
  assert.deepEqual(last(trace(["c2", "c1", "c3"])), { x: 5, y: 1 });
  assert.deepEqual(last(trace(["c3", "c1", "c2"])), { x: 6, y: 1 });
});

test("two replicas end in the same state exactly when they run x <- 5 and x <- x + 1 in the same order", () => {
  for (const o1 of ORDERS) for (const o2 of ORDERS) {
    const before = (o: string[]) => o.indexOf("c1") < o.indexOf("c2");
    assert.equal(same(last(trace(o1)), last(trace(o2))), before(o1) === before(o2), `${o1} / ${o2}`);
  }
});

test("only the two commands on x fail to commute", () => {
  assert.equal(commute(c1, c2), false);
  assert.equal(commute(c1, c3), true);
  assert.equal(commute(c2, c3), true);
});

test("exercise exr-im-orders: three of the six orders end like 1-2-3, and there are two final states", () => {
  const finals = ORDERS.map((o) => trace(o)[3]);
  const like = ORDERS.filter((_, i) => same(finals[i], finals[0])).map((o) => o.join(""));
  assert.deepEqual(like.sort(), ["c1c2c3", "c1c3c2", "c3c1c2"]);
  assert.equal(new Set(finals.map((f) => `${f.x},${f.y}`)).size, 2);
  assert.deepEqual(finals.filter((f) => !same(f, finals[0])).map((f) => [f.x, f.y]), [[5, 1], [5, 1], [5, 1]]);
});
