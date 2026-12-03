// One way of drawing each fault and each decision, shared by the figures of
// Part I so that a reader who has learned a mark in one chapter can read it in
// the next.
//
//   crashed or lying process   a dashed outline in the fault color, with a cross
//   lost message               a dashed line or frame in the fault color, with a cross
//   decided value              the value in its own color, framed in seal red
//   verdict line               sentence text in ink; only the value tokens in it
//                              are framed in seal red; a broken property gets a
//                              dashed fault outline and a cross
//
// Fading means one thing only: a process cut off by a partition. A crashed
// process is not faded; its outline and cross say it is down.
//
// Part II (preference) uses the same decided frame and adds three marks:
//
//   chosen outcome     a winner, an elected member, an agreed split, a delivered
//                      block: decidedFrame around it, drawn behind the chips
//   majority cycle     the arrows that close the cycle, solid magenta with a
//                      magenta head (cycleArrow); a cycle is never a frame
//   failed check       a magenta cross (failCross); the fault color is kept for
//                      faults, and no figure of Part II has one
//   other dashes       MARK_DASH; the fault dash stays with faults
//
// Part III (truth) keeps the marks of Part II and adds one for the truth:
//
//   the truth          where a problem has a correct answer: a green line, ring or
//                      frame in MARK_DASH with its label next to it (truthLine,
//                      truthRing, truthFrame); never a fill, so it does not read
//                      as a value someone chose
//   a group's answer   the answer a group or a method selects: decidedFrame around
//                      the value in its own colour; an average or an estimate that
//                      nobody decided is drawn in ink
//   a tie              answers a rule cannot choose between: each in a magenta
//                      frame with no tint, never seal red
//   a wrong outcome,   failCross, and failFrame where a frame is needed; no figure
//   an inconsistent    of Part III has a fault
//   set of judgments
//
// Part IV (organization) keeps the marks of Parts II and III and settles what
// is not an option:
//
//   not an option      a cost curve, a network, a method of the friction model,
//                      a rule, winners and losers as groups, friction or none, a
//                      problem or a decision maker of the garbage can: the ink
//                      tones (C.ink, C.ink2, C.ink3), told apart by line pattern
//                      (solid, MARK_DASH, DOT_DASH) and by marker shape. Option
//                      colours stay with options and with the two values of a
//                      choice (accept or subvert, the original or the fork, the
//                      old method or the new).
//   a decision made    in the garbage can: decidedFrame around the choice, with
//                      how it was made written in it (解, 忽, 逃 / R, O, F)
//   a failed check     a broken invariant, clashing records, a concern refused as
//                      an objection: failFrame and failCross, and failVerdict for
//                      a sentence; no figure of Part IV has a fault
//   dotted             DOT_DASH: a guide to a point, a third line style
//
// Part V (AI) keeps the marks of Parts II to IV and settles these:
//
//   chosen outcome     the statement a welfare function picks, a rule's unique
//                      first place, the strongest option once the fit has
//                      converged, a note whose intercept reaches 0.40, the vector
//                      Krum chooses: decidedFrame, with the value inside in its
//                      own colour (an option letter in its option colour, the
//                      Byzantine cross in the fault colour)
//   a tie              items a rule cannot choose between: each in a magenta
//                      frame with no tint, never seal red
//   an average         the expected utility, the mean of the workers' vectors: not
//                      a pick among the candidates, so no frame; the mean is an
//                      ink ring, and a tie in the expected utility is written out
//   magenta            in the figures that can tie (ac-fit, ac-hidden,
//                      md-welfare) only ties; elsewhere the spot to look at (week
//                      8 in cp-queue, the best n in pt-calls), never anyone's
//                      choice. A reader's selection is ink: a bold border on the
//                      selected cell, a larger dot on the chosen n
//   the fault          only pt-krum's Byzantine workers: Part I's cross in the
//                      fault colour with no FAULT_DASH outline, as chapter 7's
//                      Byzantine values; the dashed outline stays with processes
//   the truth          the true gradient g: truthLine from the origin and
//                      truthRing, with its label in the truth colour
//   not an option      review rules, where proposals go, groups of annotators,
//                      camps of raters, members, drafted statements, notes, the
//                      four error models, kinds of question: the ink tones, told
//                      apart by line pattern (solid, MARK_DASH, DOT_DASH), fill
//                      or hatch, and marker shape. Option colours stay with
//                      chapter 27's responses A, B and C.
//   thresholds and     ink MARK_DASH or DOT_DASH
//   reference lines
//
// test/part5-marks.test.ts checks these.

import { arrowMarker, el, labelWidth, text } from "bookkit/figures/lib/svg.ts";
import { C, TYPE } from "bookkit/figures/lib/theme.ts";
import { R } from "./roles.ts";

// The one dash pattern for a fault: a crashed or lying process, a lost message.
export const FAULT_DASH = "4 3";

// A cross in the fault color.
export function cross(cx: number, cy: number, s: number, width = 2): string {
  return el("path", { d: `M${cx - s},${cy - s}L${cx + s},${cy + s}M${cx + s},${cy - s}L${cx - s},${cy + s}`, stroke: R.fault, "stroke-width": width, "stroke-linecap": "round", fill: "none" });
}

// The outline of a crashed or lying process, or the frame of a lost or forged
// message: dashed, in the fault color. Pair it with a cross.
export function faultRect(x: number, y: number, w: number, h: number, rx = 4, fillColor: string = "none", width = 1.4): string {
  return el("rect", { x, y, width: w, height: h, rx, fill: fillColor, stroke: R.fault, "stroke-width": width, "stroke-dasharray": FAULT_DASH });
}

// A lost message: a dashed line in the fault color with a cross at the point
// where it is lost (its middle unless given).
export function lostLine(x1: number, y1: number, x2: number, y2: number, s = 5, at?: [number, number]): string {
  const [cx, cy] = at ?? [(x1 + x2) / 2, (y1 + y2) / 2];
  return el("line", { x1, y1, x2, y2, stroke: R.fault, "stroke-width": 1.6, "stroke-dasharray": FAULT_DASH })
    + cross(cx, cy, s);
}

// A decided value: the frame in seal red on the decided tint, the value inside
// in its own color (C.ink when it has none).
export function decidedFrame(x: number, y: number, w: number, h: number, rx = 3.5, width = 1.6): string {
  return el("rect", { x, y, width: w, height: h, rx, fill: R.decidedFill, stroke: R.decided, "stroke-width": width });
}

export function decidedValue(x: number, y: number, w: number, h: number, label: string | number, color: string, size = 12, rx = 3.5): string {
  return decidedFrame(x, y, w, h, rx)
    + text(x + w / 2, y + h / 2 + size * 0.36, label, { "font-size": size, "text-anchor": "middle", fill: color, class: "fig-t-strong" });
}

// One line of text with value tokens in it: "已决定：{v}" with v drawn as a
// decided value. Text runs are in ink; a token is its label in its own color,
// framed in seal red when it is decided. Returns the markup and the width.
export interface Token { label: string; color: string; decided?: boolean }

export function tokenLine(x: number, y: number, template: string, tokens: Record<string, Token>, size = 12.5, color: string = C.ink, strong = true): { svg: string; w: number } {
  const latin = size * 0.53;
  const parts: string[] = [];
  let cx = x;
  for (const piece of template.split(/(\{\w+\})/)) {
    if (!piece) continue;
    const m = /^\{(\w+)\}$/.exec(piece);
    const tok = m ? tokens[m[1]] : undefined;
    if (!tok) {
      parts.push(text(cx, y, piece, { "font-size": size, fill: color, class: strong ? "fig-t-strong" : undefined }));
      cx += labelWidth(piece, latin, size);
      continue;
    }
    const tw = labelWidth(tok.label, latin, size) + 10;
    if (tok.decided) parts.push(decidedFrame(cx + 1, y - size * 0.95, tw - 2, size * 1.3, 3, 1.4));
    parts.push(text(cx + tw / 2, y, tok.label, { "font-size": size, "text-anchor": "middle", fill: tok.color, class: "fig-t-strong" }));
    cx += tw;
  }
  return { svg: parts.join(""), w: cx - x };
}

// A verdict pill: a neutral frame, or a dashed fault frame with a cross after
// it when a property is broken. The sentence is in ink; decided values in it
// carry their own seal-red frames.
export function verdict(x: number, y: number, maxW: number, template: string, tokens: Record<string, Token>, broken: boolean, quiet = false): string {
  return pill(x, y, maxW, template, tokens, broken ? "fault" : "ok", quiet);
}

function pill(x: number, y: number, maxW: number, template: string, tokens: Record<string, Token>, kind: "ok" | "fault" | "fail", quiet: boolean): string {
  const broken = kind !== "ok";
  // The cross after a broken pill needs room inside maxW; a sentence too long
  // for the pill is set smaller, down to 11 px, rather than run past its frame.
  const room = broken ? maxW - 26 : maxW;
  let size = 12.5;
  let line = tokenLine(x + 14, y + 16.5, template, tokens, size, quiet ? C.ink2 : C.ink);
  while (line.w + 28 > room && size > 11) {
    size -= 0.5;
    line = tokenLine(x + 14, y + 16.5, template, tokens, size, quiet ? C.ink2 : C.ink);
  }
  const w = Math.min(room, line.w + 28);
  const frame = kind === "fault"
    ? el("rect", { x, y, width: w, height: 24, rx: 12, fill: C.paper, stroke: R.fault, "stroke-width": 1.6, "stroke-dasharray": FAULT_DASH })
    : kind === "fail"
      ? failFrame(x, y, w, 24, 12, C.paper, 1.6)
      : el("rect", { x, y, width: w, height: 24, rx: 12, fill: C.paper, stroke: quiet ? C.rule : C.ink3, "stroke-width": 1 });
  const mark = kind === "fault" ? cross(x + w + 14, y + 12, 5.5) : kind === "fail" ? failCross(x + w + 14, y + 12, 5.5) : "";
  return frame + line.svg + mark;
}

// ---- Part II -------------------------------------------------------------------

// The dash of every dashed mark that is not a fault: a tie, a pair short of a
// threshold, a reference line.
export const MARK_DASH = "5 3";

// A check that fails (an axiom, a claim of a proof): a cross in magenta.
export function failCross(cx: number, cy: number, s = 4, width = 2): string {
  return el("path", { d: `M${cx - s},${cy - s}L${cx + s},${cy + s}M${cx + s},${cy - s}L${cx - s},${cy + s}`, stroke: R.mark, "stroke-width": width, "stroke-linecap": "round", fill: "none" });
}

// The arrowhead of a majority cycle; put it in the figure's <defs> under an id
// that is unique on the page (prefix it with the figure's uid).
export const cycleMarker = (id: string, size = 6) => arrowMarker(id, R.mark, size);

// One arrow of a majority cycle, from (x1, y1) to (x2, y2).
export function cycleArrow(x1: number, y1: number, x2: number, y2: number, markerId: string, width = 2.2): string {
  return el("line", { x1, y1, x2, y2, stroke: R.mark, "stroke-width": width, "marker-end": `url(#${markerId})` });
}

// Three options whose majority or social preference goes round, drawn as a
// cycle: the options on a triangle (the first at the top), and for each pair
// [a, b] in `beats` a magenta arrow from a to b. `node` draws an option centred
// at (x, y); `gap` is how far an arrow stops short of a centre.
export function cycleTriangle(cx: number, cy: number, rx: number, ry: number, beats: Array<[number, number]>, node: (x: number, y: number, o: number) => string, markerId: string, gap = 14, width = 2): string {
  const opts = [...new Set(beats.flat())];
  const spot = new Map(opts.map((o, i) => [o, i === 0 ? [cx, cy - ry] : i === 1 ? [cx + rx, cy + ry] : [cx - rx, cy + ry]] as const));
  const arrows = beats.map(([a, b]) => {
    const [x1, y1] = spot.get(a)!, [x2, y2] = spot.get(b)!;
    const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    return cycleArrow(x1 + ux * gap, y1 + uy * gap, x2 - ux * (gap + 1), y2 - uy * (gap + 1), markerId, width);
  });
  return arrows.join("") + opts.map((o) => node(spot.get(o)![0], spot.get(o)![1], o)).join("");
}

// ---- Part III ------------------------------------------------------------------

// A frame around something that fails a check (a set of judgments that cannot all
// be true, an answer a rule may not pick): dashed in ink, with failCross beside it.
export function failFrame(x: number, y: number, w: number, h: number, rx = 4, fillColor: string = "none", width = 1.4): string {
  return el("rect", { x, y, width: w, height: h, rx, fill: fillColor, stroke: C.ink2, "stroke-width": width, "stroke-dasharray": MARK_DASH });
}

// The truth, where a problem has one: green and dashed, never filled. Label it.
export function truthLine(x1: number, y1: number, x2: number, y2: number, width = 2): string {
  return el("line", { x1, y1, x2, y2, stroke: R.truth, "stroke-width": width, "stroke-dasharray": MARK_DASH });
}

export function truthRing(cx: number, cy: number, r: number, width = 1.8, fillColor: string = "none"): string {
  return el("circle", { cx, cy, r, fill: fillColor, stroke: R.truth, "stroke-width": width, "stroke-dasharray": MARK_DASH });
}

export function truthFrame(x: number, y: number, w: number, h: number, rx = 4, width = 1.6): string {
  return el("rect", { x, y, width: w, height: h, rx, fill: "none", stroke: R.truth, "stroke-width": width, "stroke-dasharray": MARK_DASH });
}

// ---- Part IV -------------------------------------------------------------------

// The dotted pattern: a guide from a point to an axis, the third of three line
// styles when two are solid and MARK_DASH.
export const DOT_DASH = "2 3";

// A verdict on a check that fails without a fault (an invariant broken by a
// merge): the pill of verdict(), its frame dashed in ink with a magenta cross
// after it when the check fails.
export function failVerdict(x: number, y: number, maxW: number, template: string, tokens: Record<string, Token>, failed: boolean, quiet = false): string {
  return pill(x, y, maxW, template, tokens, failed ? "fail" : "ok", quiet);
}

// A row of legend entries in the engine's layout, for series told apart by line
// pattern and marker rather than by colour: a line swatch takes the series' own
// dash, and an entry may bring its own swatch, drawn in an 18 by 12 box whose
// baseline is the label's.
export type Key = { label: string; color?: string; dash?: string; width?: number; opacity?: number; swatch?: (x: number, y: number) => string };

export function keyRow(x: number, y: number, w: number, items: Key[]): { svg: string; height: number } {
  const parts: string[] = [];
  let cx = x, cy = y;
  const rowH = 18;
  for (const it of items) {
    const tw = labelWidth(it.label) + 30;
    if (cx + tw > x + w && cx > x) { cx = x; cy += rowH; }
    parts.push(it.swatch
      ? it.swatch(cx, cy)
      : el("line", { x1: cx, x2: cx + 18, y1: cy - 1, y2: cy - 1, stroke: it.color ?? C.ink, "stroke-width": it.width ?? 2, opacity: it.opacity, "stroke-dasharray": it.dash }));
    parts.push(text(cx + 24, cy + 3, it.label, { "font-size": TYPE.small, class: "fig-t-muted" }));
    cx += tw;
  }
  return { svg: parts.join(""), height: cy - y + rowH };
}
