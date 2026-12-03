// The cover art, computed rather than drawn.
//
//   convergence   Many thin threads enter under the title, one for each proposal. They
//                 bend toward one point and leave it as a single line in seal red: the
//                 one version a shared state can hold. One thread stops short (a proposal
//                 that was dropped) and one turns away and leaves by the edge, dashed (a
//                 fork: a participant who disagreed and left with a copy).
//
// The title, subtitle, and author are HTML laid over the art (zh/index.md), so they use the
// book's fonts and stay text; the art is drawn on light paper and the stylesheet turns it
// for the dark theme.

import { rng } from "bookkit/figures/lib/random.ts";

const W = 400, H = 600;
const PAPER = "#f4f4f4", INK = "#0d0d0d";
export const SEAL = "#a3311f"; // the book's accent: the color of a decided value

const f = (n: number) => n.toFixed(1);

export function coverArt(seed = 20261130): string {
  const r = rng(seed);
  const top = 256, joinY = 506, joinX = 200;
  const n = 17;
  const threads: string[] = [];
  const starts: string[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = 30 + (i / (n - 1)) * 340 + (r() - 0.5) * 9;
    const y0 = top + (r() - 0.5) * 16;
    const op = 0.22 + 0.4 * r();
    const sw = 0.9 + 0.8 * r();
    // A dropped proposal stops on the way; a fork leaves by the right edge.
    const dropped = i === 4, fork = i === 13;
    starts.push(`<circle cx="${f(x0)}" cy="${f(y0)}" r="${dropped || fork ? 2.4 : 2}" fill="${INK}" fill-opacity="${f(op + 0.2)}"/>`);
    if (dropped) {
      const y1 = y0 + 92;
      threads.push(`<path d="M${f(x0)} ${f(y0)} C${f(x0)} ${f(y0 + 40)} ${f(x0 + 14)} ${f(y1 - 30)} ${f(x0 + 20)} ${f(y1)}" fill="none" stroke="${INK}" stroke-opacity="${f(op)}" stroke-width="${f(sw)}" stroke-linecap="round"/>`);
      threads.push(`<path d="M${f(x0 + 15)} ${f(y1 + 3)} h10" stroke="${INK}" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>`);
      continue;
    }
    if (fork) {
      threads.push(`<path d="M${f(x0)} ${f(y0)} C${f(x0)} ${f(y0 + 90)} ${f(x0 - 40)} ${f(y0 + 120)} ${f(x0 - 6)} ${f(y0 + 170)} S${W - 30} ${f(y0 + 232)} ${W + 6} ${f(y0 + 262)}" fill="none" stroke="${INK}" stroke-opacity="0.6" stroke-width="1.3" stroke-dasharray="5 4" stroke-linecap="round"/>`);
      continue;
    }
    const c1y = y0 + 70 + 50 * r(), c2y = joinY - 60 - 30 * r();
    const c2x = joinX + (x0 - joinX) * 0.12;
    threads.push(`<path d="M${f(x0)} ${f(y0)} C${f(x0)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${joinX} ${joinY}" fill="none" stroke="${INK}" stroke-opacity="${f(op)}" stroke-width="${f(sw)}" stroke-linecap="round"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<rect width="${W}" height="${H}" fill="${PAPER}"/>
<g>${threads.join("")}</g>
<g>${starts.join("")}</g>
<path d="M${joinX} ${joinY} V${H}" stroke="${SEAL}" stroke-width="4.2"/>
<rect x="${joinX - 11}" y="${joinY - 11}" width="22" height="22" rx="4" fill="${SEAL}"/>
</svg>
`;
}
