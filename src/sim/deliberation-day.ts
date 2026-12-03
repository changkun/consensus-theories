// The Colorado deliberation experiment of Schkade, Sunstein and Hastie (2007),
// for the discussion chapter (zh/truth/17-discussion.md, section
// sec-ds-polarization). Mean private ratings before and after discussion, on a
// scale from 1 (disagree very strongly) to 10 (agree very strongly), as their
// Table 2 prints them (p. 921, checked on the page image). Boulder's groups
// leaned liberal (agreement is the liberal side on all three statements),
// Colorado Springs' groups conservative.
//
// Table 2 also counts the members who moved down, stayed or moved up. Those
// counts are left out on purpose: for Colorado Springs the per-issue rows
// (2/7/3, 1/10/2, 8/18/5) cover 12, 13 and 31 people and do not add up to the
// "Overall" row (48/35/10), while the Boulder rows do. Only the means are used.

export type City = "boulder" | "springs";
export type Issue = "warming" | "affirmative" | "unions";

export interface Row { city: City; issue: Issue | "overall"; pre: number; post: number }

export const TABLE2: Row[] = [
  { city: "boulder", issue: "warming", pre: 9.19, post: 9.44 },
  { city: "boulder", issue: "affirmative", pre: 5.81, post: 6.38 },
  { city: "boulder", issue: "unions", pre: 9.22, post: 9.69 },
  { city: "boulder", issue: "overall", pre: 8.07, post: 8.5 },
  { city: "springs", issue: "warming", pre: 5.13, post: 2.97 },
  { city: "springs", issue: "affirmative", pre: 2.84, post: 1.61 },
  { city: "springs", issue: "unions", pre: 2.48, post: 2.19 },
  { city: "springs", issue: "overall", pre: 3.48, post: 2.26 },
];

export const ISSUES: Issue[] = ["warming", "affirmative", "unions"];
export const SCALE: [number, number] = [1, 10];

export const row = (city: City, issue: Issue | "overall") => TABLE2.find((r) => r.city === city && r.issue === issue)!;

/** The gap between the two cities' overall means, before and after. */
export function gap() {
  const b = row("boulder", "overall"), s = row("springs", "overall");
  return { pre: b.pre - s.pre, post: b.post - s.post };
}

/** The direction each city leans: +1 toward agreement (Boulder), -1 toward disagreement (Colorado Springs). */
export const LEAN: Record<City, 1 | -1> = { boulder: 1, springs: -1 };
