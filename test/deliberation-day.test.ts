// The Colorado deliberation data (src/sim/deliberation-day.ts) against the
// numbers Schkade, Sunstein and Hastie state in their prose.

import { test } from "node:test";
import assert from "node:assert/strict";
import { gap, ISSUES, LEAN, row, TABLE2 } from "../src/sim/deliberation-day.ts";

test("the gap between the cities grows from 4.59 to 6.24", () => {
  const g = gap();
  assert.equal(g.pre.toFixed(2), "4.59");
  assert.equal(g.post.toFixed(2), "6.24");
});

test("each overall mean is the mean of the three issues, to the printed rounding", () => {
  for (const city of ["boulder", "springs"] as const) for (const k of ["pre", "post"] as const) {
    const m = ISSUES.reduce((s, i) => s + row(city, i)[k], 0) / 3;
    assert.ok(Math.abs(m - row(city, "overall")[k]) < 0.006, `${city} ${k}`);
  }
});

test("every mean moves toward the city's lean, and stays on the scale", () => {
  for (const r of TABLE2) {
    assert.ok((r.post - r.pre) * LEAN[r.city] > 0, `${r.city} ${r.issue}`);
    for (const v of [r.pre, r.post]) assert.ok(v >= 1 && v <= 10);
  }
});
