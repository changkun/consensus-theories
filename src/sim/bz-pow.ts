// The longest-chain race of chapter 5. Three parts.
//
// 1. Nakamoto's calculation (Bitcoin paper, 2008, section 11). An attacker
//    with a share alpha of the hashing power (Nakamoto's q; the honest share
//    is p = 1 - q) is z blocks behind. The probability of ever catching up is
//    the gambler's ruin result, (q/p)^z when q < p and 1 otherwise. A merchant
//    waits for z blocks after a payment; Nakamoto takes the attacker's progress
//    in that time to be Poisson with mean lambda = z q / p and gets
//      P(z) = 1 - sum_{k=0..z} (lambda^k e^-lambda / k!) (1 - (q/p)^(z-k)).
//    attackerSuccess() is his C function, line for line.
//
// 2. The same race with the attacker's progress counted exactly. If every new
//    block is the attacker's with probability q, independently, the number of
//    attacker blocks found before the z-th honest one is negative binomial:
//    C(z+k-1, k) p^z q^k. Putting that in place of the Poisson term gives
//    exactRace(). This is the book's own calculation, not Nakamoto's. At the
//    depths his list of z for P < 0.1% gives, it is still above 0.1%, so it
//    asks for more blocks.
//
// 3. Chain quality under the strategy Garay, Kiayias and Leonardos use to show
//    their bound is tight (J. ACM 2024, Theorem 4.13): the adversary keeps the
//    blocks it finds to itself, and whenever an honest party finds a block it
//    releases one, which wins the tie. Here without network delay and one block
//    at a time; the adversary's share of the chain approaches alpha / (1 - alpha).
//
// Nothing here draws.

import { rng } from "bookkit/figures/lib/random.ts";

// ---- 1. Nakamoto --------------------------------------------------------------

// The probability that an attacker z blocks behind ever catches up.
export function catchUp(alpha: number, z: number): number {
  const p = 1 - alpha;
  if (alpha >= p) return 1;
  return Math.pow(alpha / p, z);
}

// Nakamoto's AttackerSuccessProbability(q, z).
export function attackerSuccess(q: number, z: number): number {
  const p = 1.0 - q;
  const lambda = z * (q / p);
  let sum = 1.0;
  for (let k = 0; k <= z; k++) {
    let poisson = Math.exp(-lambda);
    for (let i = 1; i <= k; i++) poisson *= lambda / i;
    sum -= poisson * (1 - Math.pow(q / p, z - k));
  }
  return sum;
}

// ---- 2. The exact race --------------------------------------------------------

// The probability that the attacker has found exactly k blocks when the honest
// chain finds its z-th, computed in logarithms so that large z does not underflow.
export function attackerBlocks(alpha: number, z: number, k: number): number {
  if (z === 0) return k === 0 ? 1 : 0;
  const p = 1 - alpha;
  let lg = z * Math.log(p) + k * Math.log(alpha);
  for (let i = 1; i <= k; i++) lg += Math.log((z + i - 1) / i);
  return Math.exp(lg);
}

export function exactRace(alpha: number, z: number): number {
  const p = 1 - alpha;
  if (alpha >= p) return 1;
  let sum = 1.0;
  for (let k = 0; k <= z; k++) sum -= attackerBlocks(alpha, z, k) * (1 - Math.pow(alpha / p, z - k));
  return sum;
}

// The least z with success probability below `risk`.
export function blocksNeeded(success: (alpha: number, z: number) => number, alpha: number, risk = 0.001, cap = 5000): number | null {
  for (let z = 0; z <= cap; z++) if (success(alpha, z) < risk) return z;
  return null;
}

// The race played out, block by block, many times: the attacker starts when
// the payment is sent, the merchant waits for z honest blocks, then the attacker
// keeps going until it catches up (success) or falls `giveUp` blocks behind.
// With `wait` false the attacker simply starts z blocks behind.
export function raceTrials(alpha: number, z: number, trials: number, seed: number, wait = true, giveUp = 80): number {
  const r = rng(seed);
  let wins = 0;
  for (let t = 0; t < trials; t++) {
    let honest = 0, attacker = 0;
    while (wait && honest < z) {
      if (r() < alpha) attacker++;
      else honest++;
    }
    let behind = z - attacker;
    while (behind > 0 && behind < giveUp) behind += r() < alpha ? -1 : 1;
    if (behind <= 0) wins++;
  }
  return wins / trials;
}

// ---- 3. Chain quality ----------------------------------------------------------

export interface Block {
  id: number;
  by: "h" | "a"; // found by an honest party or by the adversary
  height: number; // its height once published; private blocks still unpublished have -1
  inChain: boolean; // on the chain the honest parties hold at the end
}

export interface QualityRun {
  alpha: number;
  blocks: Block[]; // in the order they were found
  chain: Block[]; // the chain, by height
  hidden: number; // adversarial blocks still private at the end
  adversarialShare: number; // of the chain
}

// `found` blocks in all, each the adversary's with probability alpha.
export function withholding(alpha: number, found: number, seed: number): QualityRun {
  const r = rng(seed);
  const blocks: Block[] = [];
  const chain: Block[] = [];
  const priv: Block[] = []; // the adversary's unreleased blocks, oldest first
  for (let id = 0; id < found; id++) {
    if (r() < alpha) {
      const b: Block = { id, by: "a", height: -1, inChain: false };
      blocks.push(b);
      priv.push(b);
      continue;
    }
    const h: Block = { id, by: "h", height: chain.length, inChain: false };
    blocks.push(h);
    const a = priv.shift();
    if (a) {
      // The adversary publishes a block at the same height first; the honest one is orphaned.
      a.height = h.height;
      a.inChain = true;
      chain.push(a);
    } else {
      h.inChain = true;
      chain.push(h);
    }
  }
  const adv = chain.filter((b) => b.by === "a").length;
  return { alpha, blocks, chain, hidden: priv.length, adversarialShare: chain.length ? adv / chain.length : 0 };
}

// The bound Garay, Kiayias and Leonardos state for the adversary's share, with
// alpha in place of t/n, and the honest share it leaves.
export const adversarialBound = (alpha: number) => alpha / (1 - alpha);
export const honestShareBound = (alpha: number) => 1 - adversarialBound(alpha);

// The withholding run repeated over seeds 1..seeds: the mean, the least and the
// greatest share of the chain the adversary ends with. The chapter quotes
// these rather than one seed's run.
export function shareOverSeeds(alpha: number, found: number, seeds: number): { mean: number; min: number; max: number } {
  const s = Array.from({ length: seeds }, (_, k) => withholding(alpha, found, k + 1).adversarialShare);
  return { mean: s.reduce((a, b) => a + b, 0) / s.length, min: Math.min(...s), max: Math.max(...s) };
}
