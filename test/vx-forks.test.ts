// The fork outcomes the chapter on veto, exit and forks quotes
// (zh/organization/23-exit.md): the shares as reported, and the shares Zhou et al.
// state in their text against the counts of their Table 2.

import { test } from "node:test";
import assert from "node:assert/strict";
import { OUTCOMES, ZHOU } from "../src/sim/forks.ts";

const pct = (a: number, b: number) => ((100 * a) / b).toFixed(1);

test("the reported outcome shares and their sum", () => {
  assert.deepEqual(OUTCOMES.map((o) => o.share), [43.6, 29.8, 13.8, 8.7, 3.2]);
  assert.equal(OUTCOMES.reduce((s, o) => s + o.share, 0).toFixed(1), "99.1");
  // Most common first.
  for (let i = 1; i < OUTCOMES.length; i++) assert.ok(OUTCOMES[i].share < OUTCOMES[i - 1].share);
});

test("Zhou et al.: the stated shares follow from Table 2", () => {
  const z = ZHOU;
  assert.equal(z.reviveDead + z.bothAlive + z.forkLivedLonger + z.forkDidNotOutlive, z.hardForks);
  // "patterns 8-11; 7280 hard forks, 47.6 %"
  assert.equal(pct(z.forkLivedLonger, z.hardForks), "47.6");
  // "patterns 3 and 12-15; 6671 hard forks, 43.6 %"
  assert.equal(z.notSustainedRevival + z.forkDidNotOutlive, 6671);
  assert.equal(pct(6671, z.hardForks), "43.6");
});

test("Zhou et al.: 16.18% is the share of all hard forks that ever synchronized or merged", () => {
  const z = ZHOU, n = z.syncOrMerge.reduce((s, v) => s + v, 0);
  assert.equal(n, 2477);
  assert.equal(z.reviveDead + z.activeUpstream, z.hardForks);
  assert.equal(((100 * n) / z.hardForks).toFixed(2), "16.18");
  // Against the hard forks with an active upstream, the denominator section 4.3 names, it
  // would be 17.4%; the chapter states the count against all 15,306.
  assert.equal(pct(n, z.activeUpstream), "17.4");
});
