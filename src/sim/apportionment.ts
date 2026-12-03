// Apportionment: dividing h seats among states in proportion to population
// (chapter on allocation). Nothing here draws. All comparisons are exact
// integer arithmetic on the populations, so a tie is reported as a tie.
//
// Notation as in the chapter: populations P_i, house size h, the quota of
// state i is Q_i = h·P_i / P where P is the total, and a_i is its seats.

export type Method = "hamilton" | "jefferson" | "webster" | "adams" | "dean" | "hill";
export const DIVISOR: Method[] = ["jefferson", "webster", "adams", "dean", "hill"];

export interface Apportionment { seats: number[]; tie: boolean }

const total = (pop: number[]) => pop.reduce((s, x) => s + x, 0);

// Q_i as a fraction num/den with den = P, kept as integers.
export function quota(pop: number[], h: number) {
  const P = total(pop);
  return pop.map((x) => ({ num: h * x, den: P, value: (h * x) / P, floor: Math.floor((h * x) / P), ceil: Math.ceil((h * x) / P) }));
}

// Largest remainders (Hamilton): every state gets its quota rounded down; the
// seats left go to the largest remainders. Ties go to the earlier state.
export function hamilton(pop: number[], h: number): Apportionment {
  const P = total(pop);
  const base = pop.map((x) => Math.floor((h * x) / P));
  const rem = pop.map((x, i) => h * x - base[i] * P); // remainder times P, an integer
  const left = h - base.reduce((s, x) => s + x, 0);
  const order = pop.map((_, i) => i).sort((a, b) => rem[b] - rem[a] || a - b);
  const seats = [...base];
  for (let j = 0; j < left; j++) seats[order[j]]++;
  const tie = left > 0 && left < pop.length && rem[order[left - 1]] === rem[order[left]];
  return { seats, tie };
}

// Divisor methods, run as highest averages: hand out seats one at a time, each
// to the state with the largest P_i / d(a_i), where a_i is what it holds so
// far. The priority is kept as a fraction num/den (den 0 means infinite, for
// the methods with d(0) = 0); Hill compares squares, which keeps the order.
//   Jefferson d(a) = a + 1      Webster d(a) = a + 1/2      Adams d(a) = a
//   Dean d(a) = a(a+1)/(a+1/2)  Hill d(a) = sqrt(a(a+1))
// (Balinski and Young 1980, Table 3.1.)
function priority(m: Method, P: bigint, a: bigint): [bigint, bigint] {
  switch (m) {
    case "jefferson": return [P, a + 1n];
    case "webster": return [2n * P, 2n * a + 1n];
    case "adams": return [P, a];
    case "dean": return [P * (2n * a + 1n), 2n * a * (a + 1n)];
    case "hill": return [P * P, a * (a + 1n)];
    default: throw new Error(`not a divisor method: ${m}`);
  }
}
const cmpPri = ([n1, d1]: [bigint, bigint], [n2, d2]: [bigint, bigint]) => {
  if (d1 === 0n || d2 === 0n) return d1 === d2 ? 0 : d1 === 0n ? 1 : -1;
  const x = n1 * d2 - n2 * d1;
  return x > 0n ? 1 : x < 0n ? -1 : 0;
};

export function divisor(m: Method, pop: number[], h: number): Apportionment {
  const seats = pop.map(() => 0);
  let tie = false;
  for (let j = 0; j < h; j++) {
    let best = 0;
    for (let i = 1; i < pop.length; i++) if (cmpPri(priority(m, BigInt(pop[i]), BigInt(seats[i])), priority(m, BigInt(pop[best]), BigInt(seats[best]))) > 0) best = i;
    if (j === h - 1) {
      const pb = priority(m, BigInt(pop[best]), BigInt(seats[best]));
      tie = pop.some((x, i) => i !== best && cmpPri(priority(m, BigInt(x), BigInt(seats[i])), pb) === 0);
    }
    seats[best]++;
  }
  return { seats, tie };
}

export function apportion(m: Method, pop: number[], h: number): Apportionment {
  return m === "hamilton" ? hamilton(pop, h) : divisor(m, pop, h);
}

// Staying within the quota: no state below its quota rounded down, none above
// its quota rounded up. Returns the states that break it.
export function quotaViolations(pop: number[], h: number, seats: number[]) {
  const q = quota(pop, h);
  return seats.map((a, i) => (a < q[i].floor ? { state: i, side: "lower" as const } : a > q[i].ceil ? { state: i, side: "upper" as const } : null)).filter((x) => x !== null);
}

// The Alabama paradox: the house grows by one seat and some state loses one.
export interface Paradox { h: number; state: number; before: number; after: number }
export function alabama(m: Method, pop: number[], hFrom: number, hTo: number): Paradox[] {
  const out: Paradox[] = [];
  let prev = apportion(m, pop, hFrom).seats;
  for (let h = hFrom; h < hTo; h++) {
    const next = apportion(m, pop, h + 1).seats;
    next.forEach((a, i) => { if (a < prev[i]) out.push({ h, state: i, before: prev[i], after: a }); });
    prev = next;
  }
  return out;
}

// Balinski and Young's Example 1.1 (IIASA WP-80-131, p. 2): six states whose
// populations sum to 100 000, house size 36.
export const BY_POP = [27744, 25178, 19951, 14610, 9225, 3292];
export const BY_H = 36;
// Janson and Linusson's smallest illustration (2012, Figure 1).
export const JL_POP = [53, 33, 14];
