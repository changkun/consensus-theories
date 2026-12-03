// What becomes of forks, as two studies report it, for the chapter on veto, exit and
// forks (zh/organization/23-exit.md). Plain data read by the text, the figure
// (src/figures/vx-fork.ts) and the tests (test/vx-forks.test.ts). Nothing here draws.
//
// Robles and González-Barahona (2012) classified the outcomes of 220 forked projects
// referenced from Wikipedia in 2011, a sample biased toward well-known projects. The
// book did not read their paper; the shares are as Zhou, Vasilescu and Kästner (2020,
// section 2.3) report them, and they add to 99.1%, not 100%.

export type Outcome = "branching" | "fork-ends" | "upstream-ends" | "both-fail" | "merge";

export const OUTCOMES: Array<{ key: Outcome; share: number }> = [
  { key: "branching", share: 43.6 }, // both projects stay active (successful branching)
  { key: "fork-ends", share: 29.8 }, // the fork does not sustain its activity
  { key: "upstream-ends", share: 13.8 }, // the upstream is discontinued
  { key: "both-fail", share: 8.7 },
  { key: "merge", share: 3.2 }, // the fork merges back into the upstream
];
export const ROBLES_SAMPLE = 220;

// Zhou, Vasilescu and Kästner (2020), Table 2: hard forks on GitHub by evolution
// pattern, in four groups, and the hard forks that ever synchronized or merged with the
// upstream (patterns 4-6, 8-10 and 12-14). The text quotes the shares their section 4.1
// states and the count of those that synchronized or merged; the tests check them
// against these counts. Section 4.3 calls 16.18% the share of hard forks with an active
// upstream (patterns 4-15), but it is the share of all hard forks; the text gives it so.
export const ZHOU = {
  hardForks: 15306,
  reviveDead: 1052, // patterns 1-3: the upstream was inactive when the fork was made
  notSustainedRevival: 420, // pattern 3, one of the three above
  bothAlive: 723, // patterns 4-7
  forkLivedLonger: 7280, // patterns 8-11
  forkDidNotOutlive: 6251, // patterns 12-15
  activeUpstream: 14254, // patterns 4-15
  // Patterns 4-6, 8-10, 12-14: only merge, only sync, merge and sync.
  syncOrMerge: [26, 107, 28, 174, 686, 107, 388, 762, 199],
};
