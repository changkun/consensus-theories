// A review queue, this book's illustration for chapter 26; it is not a
// measured system and not a result taken from queueing theory. Nothing here
// draws.
//
// The model. Proposals arrive at a steady a per week; the reviewers can review
// c per week; a share g of the proposals is worth merging. Quantities are
// fluid (fractions of a proposal are allowed) and nothing is random, so the
// queue is empty while a <= c and grows by a - c a week once a > c. Starting
// empty at time 0:
//
//   backlog after t weeks                 (a - c) t
//   wait, first come first served         t (a - c) / c   for a proposal arriving at t
//   reviewed by t, of those arrived       c / a           under any order
//
// The first two follow from the cumulative curves: by time t, a t have arrived
// and c t have been reviewed; under first come first served the proposal that
// arrives at t is reviewed when c T = a t. The third holds whatever the order,
// because the reviewers work at capacity; the order decides only who waits.
// Newest first reviews each week's arrivals up to c at once, and the rest wait
// for as long as arrivals continue. Any order that does not look at quality
// reviews good proposals in the share g, so g c good proposals a week.
//
// A filter. Each arriving proposal is screened at a cost of s reviews (s = 0
// for an automatic check such as a test suite); it passes a good proposal with
// probability r1 and another with probability r0. What passes joins a first
// come first served queue served with the capacity left, c' = c - s a. A good
// proposal that fails the screen is a false rejection: a g (1 - r1) a week.
// While the passed flow a (g r1 + (1 - g) r0) is at most c', the queue does not
// grow and a g r1 good proposals a week are reviewed.
//
// Left out: arrivals that respond to waiting (contributors who give up, or
// stale-proposal bots); capacity that changes (chapter 19's broken-build
// months, burnout, new reviewers); proposals that differ in review cost;
// review as a yes-or-no judgment; randomness (with random arrivals a queue
// forms below capacity too, which this model cannot show); and proposals that
// conflict with each other, which section sec-cp-hypothesis takes up.

export type Rule = "fifo" | "newest" | "filter";

export interface QueueParams {
  arrivals: number; // a, proposals a week
  capacity: number; // c, reviews a week
  good: number; // g, share of proposals worth merging
  passGood: number; // r1, share of good proposals the filter passes
  passBad: number; // r0, share of other proposals the filter passes
  screenCost: number; // s, reviews spent screening one proposal
}

// Moot in late 2026 (chapter 19's numbers: 90 a week against 40), with a share
// worth merging and a filter that are set for illustration.
export const MOOT: QueueParams = { arrivals: 90, capacity: 40, good: 0.3, passGood: 0.9, passBad: 0.2, screenCost: 0 };

// Flows per week once the model has started, under a rule.
export interface Flows {
  entering: number; // proposals joining the review queue a week
  capacity: number; // reviews a week left for the queue
  reviewed: number; // proposals reviewed a week
  growth: number; // backlog growth a week
  goodArriving: number; // a g
  goodReviewed: number; // good proposals reviewed a week
  goodWaiting: number; // good proposals added to the backlog a week
  goodRejected: number; // good proposals screened out a week (false rejections)
  goodShareReviewed: number; // goodReviewed / goodArriving
}

export function flows(p: QueueParams, rule: Rule): Flows {
  const a = p.arrivals, g = p.good;
  const filter = rule === "filter";
  const entering = filter ? a * (g * p.passGood + (1 - g) * p.passBad) : a;
  const goodEntering = filter ? a * g * p.passGood : a * g;
  const capacity = Math.max(0, filter ? p.capacity - p.screenCost * a : p.capacity);
  const reviewed = Math.min(entering, capacity);
  const growth = entering - reviewed;
  // Quality-blind order inside the queue: good proposals are reviewed in their
  // share of what entered.
  const goodReviewed = entering > 0 ? (goodEntering * reviewed) / entering : 0;
  const goodArriving = a * g;
  return {
    entering, capacity, reviewed, growth, goodArriving, goodReviewed,
    goodWaiting: goodEntering - goodReviewed,
    goodRejected: filter ? a * g * (1 - p.passGood) : 0,
    goodShareReviewed: goodArriving > 0 ? goodReviewed / goodArriving : 0,
  };
}

export const backlog = (p: QueueParams, rule: Rule, t: number) => flows(p, rule).growth * t;

// Wait of a proposal that arrives at time t and is reviewed: first come first
// served (also inside the filter's queue). Under newest first, the reviewed
// part waits 0 and the rest is never reviewed while arrivals continue, so the
// function returns 0 for it and Infinity through neverReviewed.
export function wait(p: QueueParams, rule: Rule, t: number): number {
  const f = flows(p, rule);
  if (rule === "newest" || f.growth <= 0) return 0;
  return f.capacity > 0 ? (t * f.growth) / f.capacity : Infinity;
}

// Share of each week's entering proposals that newest first never reviews
// while arrivals continue.
export function neverReviewed(p: QueueParams): number {
  const f = flows(p, "newest");
  return f.entering > 0 ? f.growth / f.entering : 0;
}

// A step simulation with whole proposals, to check the closed forms: proposal
// i (0-based) arrives at time (i + 1) / a, and the reviewers finish one review
// every 1 / c of a week while the queue is not empty. Returns, for each
// proposal reviewed within the horizon, its arrival and review times.
export function simulate(p: QueueParams, rule: Exclude<Rule, "filter">, weeks: number): Array<{ arrived: number; reviewed: number }> {
  const arrivals = Array.from({ length: Math.floor(p.arrivals * weeks) }, (_, i) => (i + 1) / p.arrivals);
  const out: Array<{ arrived: number; reviewed: number }> = [];
  const queue: number[] = [];
  let next = 0, clock = 0;
  const step = 1 / p.capacity;
  while (clock + step <= weeks + 1e-12) {
    // The reviewer is free at `clock`; take what has arrived by then.
    while (next < arrivals.length && arrivals[next] <= clock + 1e-12) queue.push(arrivals[next++]);
    if (!queue.length) {
      if (next >= arrivals.length) break;
      clock = arrivals[next];
      continue;
    }
    const arrived = rule === "fifo" ? queue.shift()! : queue.pop()!;
    clock += step;
    out.push({ arrived, reviewed: clock });
  }
  return out;
}
