// The winner-loser gap in satisfaction with democracy as Nadeau, Daoust and
// Dassonneville (Political Studies 71(2), 2023) model it, for the chapter on
// legitimacy (zh/organization/20-legitimacy.md). Nothing here draws.
//
// Every number is printed in the article's Table 1 (p. 490): the fixed effects
// of Model 2, in which voting for a winner or for a loser, each compared with not
// voting, interacts with V-Dem's electoral democracy index x, and the
// election-level variances of the two random slopes. The sample mean of x is 0.82
// with standard deviation 0.14 (p. 489). Satisfaction runs from 0 to 3.
//
// What is computed here is the book's: each group's effect at a given x, the gap
// between them, the index at which losers are as satisfied as non-voters, and
// one standard deviation of each group's effect across elections. The article
// does not print the covariances of the coefficients, so neither the interval of
// an estimated effect nor the spread of the gap can be computed from it.

export const NADEAU = {
  winner: 0.626, winnerX: -0.444, // Winner (ref. = abstain), Winner x Electoral democracy
  loser: -0.256, loserX: 0.375, // Loser (ref. = abstain), Loser x Electoral democracy
  varWinner: 0.043, varLoser: 0.022, // sigma^2 elections, winner / loser
  mean: 0.82, sd: 0.14,
} as const;

// Model 1, without the interactions: both groups above non-voters.
export const NADEAU_MODEL1 = { winner: 0.244, loser: 0.049 } as const;

// Winners' and losers' satisfaction relative to non-voters at index x.
export const winnerAt = (x: number): number => NADEAU.winner + NADEAU.winnerX * x;
export const loserAt = (x: number): number => NADEAU.loser + NADEAU.loserX * x;

// Winners' minus losers' satisfaction at index x.
export const gapAt = (x: number): number => winnerAt(x) - loserAt(x);

// The index at which losers are as satisfied as non-voters: below it they are
// less satisfied, above it more.
export const loserParity = (): number => -NADEAU.loser / NADEAU.loserX;

// One standard deviation of each group's effect across elections, the square
// root of the printed random-slope variance. A spread across elections, not the
// uncertainty of the estimate.
export const spread = { winner: Math.sqrt(NADEAU.varWinner), loser: Math.sqrt(NADEAU.varLoser) } as const;

// The range the figure draws: from two standard deviations below the mean to the
// top of the index, kept at two decimals like the slider.
export const X_RANGE = [Math.round((NADEAU.mean - 2 * NADEAU.sd) * 100) / 100, 1] as const;

// Rounding half away from zero at k decimals, on a value first cleaned of
// floating-point noise, so that 0.0515 prints as 0.052.
export function fixed(v: number, k = 3): string {
  const m = 10 ** k;
  const scaled = Math.round(Math.abs(v) * m * 1e6) / 1e6; // 51.49999999999999 becomes 51.5
  const r = (Math.sign(v) * Math.round(scaled)) / m;
  return (r === 0 ? 0 : r).toFixed(k);
}
