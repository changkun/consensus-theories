// Kitcher's model of the division of cognitive labour (Philip Kitcher, "The
// Division of Cognitive Labor", The Journal of Philosophy 87(1), 1990,
// sections III and IV), for the chapter's constructed example. Nothing here
// draws.
//
// N scientists split between two methods, n on method I and N - n on method
// II. A method with n workers delivers the answer with probability p(n), its
// return function; the two methods never both deliver, so the community
// succeeds with probability p1(n) + p2(N - n) (p. 11-12). The return function
// is Kitcher's first form, p(n) = p (1 - e^(-kn)) (p. 12), with p the method's
// intrinsic prospect.
//
// Two ways to choose a method. An individually rational scientist ignores
// what the others do and takes the method with the larger p(1) (p. 14, the
// first reading). A prize-seeker compares her chance of the prize: the chance
// that her method succeeds divided by the number working on it (p. 15). A
// distribution <n, N - n> is stable downward if no one on method I gains by
// moving to II, stable upward if no one on II gains by moving to I, and
// bilaterally stable if both (p. 15).
//
// The code keeps Kitcher's letters. The chapter writes them otherwise, since
// the book fixes n as the number of participants and p as the probability
// that a person judges correctly (GLOSSARY.md, 记号): Kitcher's N is the
// chapter's n, his n (the number on method I) is a, his p1 and p2 are c_I and
// c_II, and his k is λ.

export type Setting = { N: number; p1: number; p2: number; k: number };

// The chapter's example (constructed for teaching, not Kitcher's numbers).
export const EXAMPLE: Setting = { N: 9, p1: 0.6, p2: 0.3, k: 2 };

export const ret = (p: number, k: number, n: number) => (n <= 0 ? 0 : p * (1 - Math.exp(-k * n)));

// The community's chance that some method delivers, at <n, N - n>.
export const community = (s: Setting, n: number) => ret(s.p1, s.k, n) + ret(s.p2, s.k, s.N - n);

// A prize-seeker's chance at <n, N - n> on method I and on method II.
export const shareI = (s: Setting, n: number) => (n > 0 ? ret(s.p1, s.k, n) / n : NaN);
export const shareII = (s: Setting, n: number) => (s.N - n > 0 ? ret(s.p2, s.k, s.N - n) / (s.N - n) : NaN);

export const stableDown = (s: Setting, n: number) => n === 0 || shareI(s, n) >= shareII(s, n - 1);
export const stableUp = (s: Setting, n: number) => n === s.N || shareII(s, n) >= shareI(s, n + 1);
export const stable = (s: Setting, n: number) => stableDown(s, n) && stableUp(s, n);

// Where prize-seekers end from <n, N - n> when one scientist at a time moves
// while moving pays.
export function settle(s: Setting, n: number): number {
  for (let guard = 0; guard <= s.N; guard++) {
    if (!stableDown(s, n)) n--;
    else if (!stableUp(s, n)) n++;
    else return n;
  }
  throw new Error("no stable distribution reached");
}

// The individually rational distribution: everyone on the method with the
// larger chance for a lone worker.
export const individual = (s: Setting) => (ret(s.p1, s.k, 1) >= ret(s.p2, s.k, 1) ? s.N : 0);

// The community-optimal n (the CO-distribution), by search over 0..N.
export function optimal(s: Setting): number {
  let best = 0;
  for (let n = 1; n <= s.N; n++) if (community(s, n) > community(s, best)) best = n;
  return best;
}
