// Colors by the job they do in this book, on top of the engine's theme tokens
// (bookkit/figures/lib/theme.ts). The same thing keeps its color in every
// chapter, so a reader who has seen one figure can read the next.
//
//   decided   a value that has been decided, a winner, the chosen outcome.
//             Seal red, and nothing else in the book is seal red.
//   a b c d   the identity of an option, a proposal, a candidate: option A is
//             blue in every figure of an example, B orange, C aqua, D violet.
//   truth     the correct answer, where a problem has one (green, drawn dashed in
//             MARK_DASH, never a fill; see marks.ts).
//   fault     a crashed or lying process, a lost message. Always paired with a
//             shape (a cross, a dashed line), never told by color alone.
//   mark      what a figure points at without it being data: the members two
//             sets share, the step that just changed (magenta).
//
// An option's color says which option or value a thing carries, never which
// process sent it: a message carrying value X is blue whoever sends it.
//
// Processes that behave, text, and other marks that are not data use C.ink,
// C.ink2, C.ink3.

import { C } from "bookkit/figures/lib/theme.ts";

export const R = {
  decided: "var(--fig-c8)",
  decidedFill: "var(--fig-decided-fill)",
  a: C.c1,
  b: C.c2,
  c: C.c3,
  d: C.c7,
  e: C.c4,
  truth: C.good,
  fault: C.bad,
  mark: C.c5,
} as const;

// The option colors in order, for figures that index options by number.
export const OPTIONS = [R.a, R.b, R.c, R.d, R.e] as const;
