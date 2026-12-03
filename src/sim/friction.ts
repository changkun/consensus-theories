// A threshold model of attention, this book's illustration of the idea of
// institutional friction in Jones and Baumgartner, "A Model of Choice for
// Public Policy", Journal of Public Administration Research and Theory 15(3),
// 2005, pp. 345-347 and footnotes 11-13. It is not their simulation: their
// code (by James Stimson; footnote 10 offers it at policyagendas.org) is not
// part of the article, and this version does not reproduce their numbers.
// Nothing here draws.
//
// Kept from their description: a standard normal input signal each period; a
// threshold C below which the system responds only partly; a partial-response
// ("efficiency") parameter lambda; an amplification parameter beta; the part
// of the signal not responded to accumulates and is added to the next period's
// signal strength; accumulated pressure may "blow over" when a signal of the
// opposite sign arrives.
//
// Chosen here, with the reason for each:
//   - pressure x = (carried pressure) + (this period's signal s), and the
//     threshold is symmetric, |x| > C: budgets are cut as well as raised, and
//     the footnote's test is written for the positive side only;
//   - if |x| > C, the response is beta * x and nothing is carried: the prose
//     says delay brings over-response when a response finally comes (p. 345),
//     while the footnote's formula responds to this period's signal only;
//   - otherwise the response is lambda * beta * s and (1 - lambda) * s is
//     added to the carried pressure;
//   - blow over is off by default, so that nothing is lost: with beta = 1 the
//     responses plus the pressure still carried add up to the signals; when on,
//     the carried pressure is dropped whenever the signal has the other sign.
//
// What it shares with their stated results: with C >= 1 and lambda < 1 the
// responses are leptokurtic; kurtosis rises with C; with lambda = 1 the
// response is beta times the signal whatever C is, and kurtosis is 3. What it
// does not share: at C = 3, lambda = 0.4 (their Figure 7) it gives a kurtosis
// of about 15.6 where they print 370.89; and in their Figure 8 kurtosis falls
// as lambda grows at every C, "exceptionally large" with little leakage and a
// high threshold (p. 347), while here it rises from lambda = 0 to about 0.3
// before falling (at C = 3: 14.3, 16.6 and 15.6 at lambda 0, 0.3 and 0.4; see
// test/friction.test.ts).

import { normals, rng } from "bookkit/figures/lib/random.ts";

export interface Friction {
  threshold: number; // C, in standard deviations of the signal
  leakage: number; // lambda in [0, 1]: share of a sub-threshold signal acted on
  gain?: number; // beta, default 1
  blowOver?: boolean; // default false
}

export interface Trace {
  signal: number[];
  response: number[];
  pressure: number[]; // x of each period, before the response
  carried: number; // pressure still carried after the last period
  crossed: boolean[]; // whether |x| exceeded the threshold
}

export function respond(signal: readonly number[], f: Friction): Trace {
  const beta = f.gain ?? 1, lambda = f.leakage, C = f.threshold, blow = f.blowOver ?? false;
  const response: number[] = [], pressure: number[] = [], crossed: boolean[] = [];
  let carried = 0;
  for (const s of signal) {
    if (blow && carried !== 0 && Math.sign(s) !== Math.sign(carried)) carried = 0;
    const x = carried + s;
    const over = Math.abs(x) > C;
    pressure.push(x);
    crossed.push(over);
    if (over) { response.push(beta * x); carried = 0; }
    else { response.push(lambda * beta * s); carried += (1 - lambda) * s; }
  }
  return { signal: [...signal], response, pressure, crossed, carried };
}

// Standard normal signals from a seed (the same seed gives the same series).
export function signals(seed: number, periods: number): number[] {
  return normals(rng(seed), periods);
}

export function simulate(f: Friction, seed: number, periods: number): Trace {
  return respond(signals(seed, periods), f);
}

// Kurtosis as the fourth central moment over the squared variance: 3 for a
// normal distribution, more for a distribution with a higher peak and fatter
// tails (leptokurtic).
export function kurtosis(xs: readonly number[]): number {
  const n = xs.length;
  let m = 0;
  for (const x of xs) m += x;
  m /= n;
  let m2 = 0, m4 = 0;
  for (const x of xs) { const d = (x - m) ** 2; m2 += d; m4 += d * d; }
  m2 /= n; m4 /= n;
  return m4 / (m2 * m2);
}

export function standardDeviation(xs: readonly number[]): number {
  const n = xs.length;
  let m = 0;
  for (const x of xs) m += x;
  m /= n;
  let v = 0;
  for (const x of xs) v += (x - m) ** 2;
  return Math.sqrt(v / n);
}

// Share of periods whose response is (numerically) zero or below a small
// magnitude, and share beyond a large one: the peak and the tails.
export function shareWithin(xs: readonly number[], bound: number): number {
  let k = 0;
  for (const x of xs) if (Math.abs(x) <= bound) k++;
  return k / xs.length;
}

// Counts of values in equal bins on [lo, hi); values outside are dropped.
export function histogram(xs: readonly number[], lo: number, hi: number, bins: number): number[] {
  const out = new Array<number>(bins).fill(0);
  const w = (hi - lo) / bins;
  for (const x of xs) {
    const b = Math.floor((x - lo) / w);
    if (b >= 0 && b < bins) out[b]++;
  }
  return out;
}
