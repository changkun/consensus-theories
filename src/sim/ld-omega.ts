// The eventual leader detector Ω and the eventually weak detector 𝒲 of
// Chandra, Hadzilacos and Toueg ("The Weakest Failure Detector for Solving
// Consensus", Cornell TR 94-1426), on finite histories, for the chapter on
// leaders. Ω outputs at each process one process it trusts; 𝒲 outputs a set
// of suspects. Theorem 1 of the report turns Ω into 𝒲: each process suspects
// every process except the one it trusts.
//
// A history here is a list of rows, one per moment, and the last row stands
// for every later moment: "there is a time after which P holds forever"
// becomes "P holds in some row and in every row after it". Processes are
// 1-based; a crashed process has no output (null).

export type Row<T> = Array<T | null>;

// Theorem 1's transformation at one process.
export const toW = (n: number, trusted: number): number[] =>
  Array.from({ length: n }, (_, i) => i + 1).filter((q) => q !== trusted);

// The first row from which all correct processes trust one and the same
// correct process in every row; null if no row does.
export function omegaFrom(rows: Row<number>[], correct: number[]): number | null {
  let best: number | null = null;
  for (const q of correct) {
    const k = firstStable(rows.map((r) => correct.every((p) => r[p - 1] === q)));
    if (k !== null && (best === null || k < best)) best = k;
  }
  return best;
}

// The first row from which both properties of 𝒲 hold in every row: every
// crashed process is suspected by some correct process, and one and the same
// correct process is suspected by no correct process.
export function wFrom(rows: Row<number[]>[], correct: number[], crashed: number[]): number | null {
  const complete = rows.map((r) => crashed.every((c) => correct.some((p) => (r[p - 1] ?? []).includes(c))));
  const fromComplete = firstStable(complete);
  let best: number | null = null;
  for (const q of correct) {
    const k = firstStable(rows.map((r) => correct.every((p) => !(r[p - 1] ?? []).includes(q))));
    if (k !== null && (best === null || k < best)) best = k;
  }
  return fromComplete === null || best === null ? null : Math.max(fromComplete, best);
}

function firstStable(ok: boolean[]): number | null {
  let k: number | null = null;
  for (let i = ok.length - 1; i >= 0 && ok[i]; i--) k = i;
  return k;
}
