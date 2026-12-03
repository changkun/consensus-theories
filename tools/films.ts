// Check, inspect, and render the chapter films (src/films/chNN.ts).
//
//   node tools/films.ts --check [ch03 ...]   draw every quarter second of each film and report text
//                                             that leaves the frame or the drawing area, text lying on
//                                             other text, drawing outside the area, text smaller than
//                                             the rules allow, scenes too short to read, frames that
//                                             differ when drawn after a jump, and script errors
//   node tools/films.ts --check --reading ch03   also list each scene's reading load
//   node tools/films.ts --sheet ch03         twelve frames of the film in one picture: .cache/films/ch03-sheet.png
//   node tools/films.ts --scenes ch03        two thirds into every scene, one picture each: .cache/films/ch03-s01.png …
//   node tools/films.ts --at ch03 42.5       one frame: .cache/films/ch03-42.5.png
//   node tools/films.ts [ch03 ...] [--jobs 4] render to .cache/films/chNN.mp4 (1920 × 1080, 30 fps, no sound)
//                                             (FILMS=<dir> puts videos and stills there instead)
//
//   --lang en     the film in another edition (its video is chNN.en.mp4); the default is the original
//   --dark        stills in the dark theme, to see that a film reads there too (videos are always light)
//   --no-build    reuse the newest earlier build that holds these films; --site <dir> names one
//
// It builds the site into .cache/films-site-<names> first and photographs
// assets/film-frame.html#<lang>/chNN in the headless Chromium that Playwright
// has cached (CHROME=/path overrides). Rendering needs ffmpeg.

import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";
import { chromePath as engineChrome, serve } from "bookkit/tools/site.ts";
import type { FilmMeta } from "../src/films/assemble.ts";
import { AREA, H, ORIGINAL, READ_UNIT, RULES, W, type Lang } from "../src/films/kit.ts";
import { videoFile } from "../src/films/registry.ts";
import { currentRecord, writeRecord } from "../src/films/source.ts";

const OUT = process.env.FILMS || ".cache/films";
const FPS = 30;
const args = process.argv.slice(2);
const flag = (f: string) => args.includes(f);
const value = (f: string) => (args.includes(f) ? args[args.indexOf(f) + 1] : undefined);
// Flags that take a value; --at takes a film and a time, and the film counts as a name.
const valued = new Set(["--jobs", "--lang", "--site"].filter((f) => args.includes(f)).map((f) => args.indexOf(f) + 1));
if (flag("--at")) valued.add(args.indexOf("--at") + 2);
const names = args.filter((a, i) => !a.startsWith("--") && !valued.has(i) && /^ch\d\d$/.test(a));
const atTime = flag("--at") ? Number(args[args.indexOf("--at") + 2]) : undefined;
const LANG = (value("--lang") ?? ORIGINAL) as Lang;
const DARK = flag("--dark");
const REPORT_READING = flag("--reading");
let SITE = ".cache/films-site";
const buildErrors: string[] = []; // what the build reports about the films being checked

// The headless shell Playwright caches beside its Chromium, as the page checks use.
function chromePath(): string | undefined {
  if (process.env.CHROME) return process.env.CHROME;
  for (const base of [join(homedir(), "Library/Caches/ms-playwright"), join(homedir(), ".cache/ms-playwright")]) {
    if (!existsSync(base)) continue;
    for (const d of readdirSync(base).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse()) {
      for (const p of ["chrome-headless-shell-mac-arm64/chrome-headless-shell", "chrome-headless-shell-linux64/chrome-headless-shell"]) {
        if (existsSync(join(base, d, p))) return join(base, d, p);
      }
    }
  }
  return engineChrome();
}

// The layout the page checks run against, from the kit, so a change to it is checked as it is.
const LAYOUT = { W, H, area: { l: AREA.x, r: AREA.x + AREA.w, t: AREA.y, b: AREA.y + AREA.h }, slack: 6, minText: RULES.minText, units: READ_UNIT.source, lang: LANG, original: ORIGINAL };
type Layout = typeof LAYOUT;

// Runs in the page: what is wrong with the frame as it is drawn now. Marks that
// are mostly faded out are left alone.
function wrong(L: Layout): string[] {
  const svg = document.querySelector<SVGSVGElement>(".fm-svg")!;
  const box = svg.getBoundingClientRect();
  const k = L.W / box.width;
  const A = L.area, SLACK = L.slack;
  const visible = (el: Element) => {
    let op = 1;
    for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
      if (n.getAttribute("display") === "none") return false;
      op *= Number(n.getAttribute("opacity") ?? 1);
    }
    return op >= 0.5;
  };
  const rect = (el: Element) => { const r = el.getBoundingClientRect(); return { l: (r.left - box.left) * k, r: (r.right - box.left) * k, t: (r.top - box.top) * k, b: (r.bottom - box.top) * k }; };
  const found: string[] = [];
  const texts: Array<{ s: string; art: boolean; l: number; r: number; t: number; b: number }> = [];
  for (const el of svg.querySelectorAll("text")) {
    if (!el.textContent?.trim() || !visible(el)) continue;
    const s = el.textContent.trim();
    const art = !!el.closest(".fm-art");
    texts.push({ s: s.slice(0, 24), art, ...rect(el) });
    if (art && Number(el.getAttribute("font-size") ?? 20) < L.minText) found.push(`text "${s.slice(0, 24)}" is ${el.getAttribute("font-size")} px; at least ${L.minText}`);
    if (L.lang === "zh" && /你|[！!]|—/.test(s)) found.push(`text "${s.slice(0, 24)}" addresses the reader, exclaims, or has an em dash`);
    if (L.lang !== L.original && /\p{Script=Han}/u.test(s)) found.push(`text "${s.slice(0, 24)}" is not in this edition (no ${L.lang} text given)`);
  }
  for (const [i, a] of texts.entries()) {
    if (a.l < 8 || a.r > L.W - 8 || a.t < 4 || a.b > L.H - 4) found.push(`text "${a.s}" leaves the frame`);
    else if (a.art && (a.l < A.l - SLACK || a.r > A.r + SLACK || a.t < A.t - SLACK || a.b > A.b + SLACK)) found.push(`text "${a.s}" leaves the drawing area`);
    for (const b of texts.slice(i + 1)) {
      if (a.s === b.s) continue;
      const across = Math.min(a.r, b.r) - Math.max(a.l, b.l), down = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (across > 4 && down > 0.3 * Math.min(a.b - a.t, b.b - b.t)) found.push(`text "${a.s}" lies on "${b.s}"`);
    }
  }
  for (const el of svg.querySelectorAll(".fm-art :is(rect, circle, line, path)")) {
    if (!visible(el)) continue;
    const r = rect(el);
    if (r.r - r.l < 0.5 && r.b - r.t < 0.5) continue;
    if (r.l < A.l - SLACK || r.r > A.r + SLACK || r.t < A.t - SLACK || r.b > A.b + SLACK) found.push(`a ${el.tagName} leaves the drawing area (${Math.round(r.l)}–${Math.round(r.r)}, ${Math.round(r.t)}–${Math.round(r.b)})`);
  }
  return found;
}

// Runs in the page: how much there is to read in the frame as drawn now
// (kit.ts, readUnits), in the column and in the drawing.
function reading(L: Layout): { column: number; figure: number } {
  const svg = document.querySelector<SVGSVGElement>(".fm-svg")!;
  const box = svg.getBoundingClientRect();
  const k = L.W / box.width;
  const visible = (el: Element) => {
    let op = 1;
    for (let n: Element | null = el; n && n !== svg; n = n.parentElement) {
      if (n.getAttribute("display") === "none") return false;
      op *= Number(n.getAttribute("opacity") ?? 1);
    }
    return op >= 0.3; // faded text can still be read
  };
  const units = new RegExp(L.units, "gu");
  const count = (s: string) => s.match(units)?.length ?? 0;
  let column = 0, figure = 0;
  for (const el of svg.querySelectorAll("text")) {
    if (!el.textContent?.trim() || !visible(el) || el.parentElement?.closest("text")) continue;
    const r = el.getBoundingClientRect();
    const x = (r.left - box.left) * k, y = (r.top - box.top) * k;
    if (el.closest(".fm-art")) figure += count(el.textContent);
    else if (x < L.area.l - 36 && y > 90 && y < 650) column += count(el.textContent);
  }
  return { column, figure };
}

// Runs in the page: the drawing as seen, for telling frames apart. Parts that
// are not displayed are left out, so a scene's hidden marks do not count, and
// attributes are taken by name: the browser writes the style attribute when it
// is first read, so its place among the others says nothing about the picture.
function signature(): string {
  const svg = document.querySelector<SVGSVGElement>(".fm-svg")!;
  let h = 0, n = 0;
  const add = (s: string) => { for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; n += s.length; };
  const walk = (el: Element) => {
    if (el.getAttribute("display") === "none") return;
    add(el.tagName);
    for (const a of [...el.attributes].sort((x, y) => (x.name < y.name ? -1 : 1))) add(`${a.name}=${a.value};`);
    for (const c of el.childNodes) {
      if (c.nodeType === 1) walk(c as Element);
      else if (c.nodeType === 3) add(c.textContent ?? "");
    }
  };
  walk(svg);
  return `${n}:${h}`;
}

interface Opened { tab: Page; duration: number; closeAt: number; starts: Array<{ t: number; head: string }>; meta: FilmMeta; errors: string[] }

async function openFilm(browser: Browser, base: string, name: string, scale: number, dark = false): Promise<Opened> {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: scale, colorScheme: dark ? "dark" : "light" });
  const tab = await ctx.newPage();
  const errors: string[] = [];
  tab.on("pageerror", (e) => errors.push(String(e).split("\n")[0]));
  tab.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  tab.on("response", (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push(`${r.status()} ${r.url()}`); });
  const key = `${LANG}/${name}`;
  await tab.goto(`${base}assets/film-frame.html#${key}`);
  try {
    await tab.waitForFunction(() => !!window.film, null, { timeout: 15000 });
  } catch {
    throw new Error(`${key}: the film did not load: ${errors.join("; ") || "no error was reported"}`);
  }
  if (dark) await tab.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await tab.evaluate(() => document.fonts.ready);
  const got = await tab.evaluate((k) => ({
    duration: window.film!.duration, closeAt: window.film!.closeAt,
    starts: window.film!.starts.map((s) => ({ t: s.t, head: s.head })),
    meta: JSON.parse(document.getElementById("film-meta")!.textContent!)[k],
  }), key);
  return { tab, ...got, errors };
}

const shot = (tab: Page) => tab.screenshot({ clip: { x: 0, y: 0, width: W, height: H }, type: "png" });
const draw = (tab: Page, t: number) => tab.evaluate((x) => window.film!.draw(x), t);

async function check(browser: Browser, base: string, name: string): Promise<number> {
  const { tab, duration, closeAt, starts, errors } = await openFilm(browser, base, name, 1);
  const seen = new Map<string, number>();
  const ends = [...starts.slice(1).map((s) => s.t), closeAt];
  const sceneAt = (t: number) => starts.findIndex((s, i) => t >= s.t + 0.5 && t < ends[i]! - 0.4); // away from the fades
  const peak = starts.map(() => 0); // the most the drawing says at any moment of each scene
  const sigs = new Map<number, string>();
  for (let t = 0; t <= duration + 1e-6; t += 0.25) {
    try { await draw(tab, t); } catch (e) { const m = `drawing fails: ${String(e).split("\n")[0]}`; if (!seen.has(m)) seen.set(m, t); continue; }
    for (const c of await tab.evaluate(wrong, LAYOUT)) if (!seen.has(c)) seen.set(c, t);
    sigs.set(t, await tab.evaluate(signature));
    const k = sceneAt(t);
    if (k >= 0) peak[k] = Math.max(peak[k]!, (await tab.evaluate(reading, LAYOUT)).figure);
  }
  // A frame is a function of its time alone: drawn after a jump from anywhere,
  // it must be the frame drawn in order. Visit every time again in a shuffled order.
  const times = [...sigs.keys()];
  let s = 7;
  for (let i = times.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1); [times[i], times[j]] = [times[j]!, times[i]!]; }
  for (const t of times) {
    await draw(tab, t);
    if (await tab.evaluate(signature) !== sigs.get(t)) { seen.set(`the frame at ${t.toFixed(2)} s differs when drawn after a jump: some update(t) depends on what was drawn before`, t); break; }
  }
  // Time to read: each scene must leave time to read the column and the most the drawing
  // says at any moment, and the drawing must never say too much.
  for (const [i, st] of starts.entries()) {
    const len = ends[i]! - st.t;
    await draw(tab, st.t + 0.9 * len);
    const r = await tab.evaluate(reading, LAYOUT);
    const figure = Math.max(r.figure, peak[i]!);
    const need = RULES.readSeconds(r.column, figure);
    if (REPORT_READING) console.log(`  scene ${String(i + 1).padStart(2)}  ${len.toFixed(1).padStart(4)} s  column ${String(r.column).padStart(3)}  figure ${String(r.figure).padStart(3)} (at most ${String(figure).padStart(3)})  needs ${need.toFixed(1)} s  ${st.head}`);
    if (figure > RULES.figureMax) seen.set(`scene ${i + 1} "${st.head}": the drawing says ${figure} units at once; at most ${RULES.figureMax}`, st.t);
    if (len < need - 0.05) seen.set(`scene ${i + 1} "${st.head}": ${len.toFixed(1)} s, but the column (${r.column}) and the drawing (at most ${figure}) need ${need.toFixed(1)} s`, st.t);
  }
  for (const e of errors) seen.set(`script error: ${e}`, 0);
  for (const e of buildErrors.filter((l) => l.includes(`src/films/${name}.ts`))) seen.set(`build: ${e.replace(/^.*?src\/films\/ch\d\d\.ts(?: \(\w+\))?: /, "")}`, 0);
  console.log(`${LANG}/${name}  ${duration.toFixed(1)} s, ${starts.length} scenes  ${seen.size ? `${seen.size} problem(s)` : "nothing found"}`);
  for (const [c, t] of seen) console.log(`  at ${t.toFixed(2)} s: ${c}`);
  await tab.context().close();
  return seen.size;
}

function ffmpeg(outArgs: string[], target: string) {
  return spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", ...outArgs, target], { stdio: ["pipe", "inherit", "inherit"] });
}

async function render(browser: Browser, base: string, name: string) {
  const { tab, duration, meta } = await openFilm(browser, base, name, 1.5);
  const record = currentRecord(name, meta); // what this render is made from (src/films/source.ts)
  const target = join(OUT, videoFile(name, LANG));
  const proc = ffmpeg(["-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-r", String(FPS), "-movflags", "+faststart"], target);
  const frames = Math.round(duration * FPS);
  let last = "", png: Buffer | undefined, shots = 0;
  const t0 = Date.now();
  for (let i = 0; i < frames; i++) {
    // A frame that draws what the one before drew is the same picture.
    await draw(tab, i / FPS);
    const sig = await tab.evaluate(signature);
    if (sig !== last || !png) { png = await shot(tab); last = sig; shots++; }
    if (!proc.stdin.write(png)) await once(proc.stdin, "drain");
  }
  proc.stdin.end();
  await once(proc, "close");
  await tab.context().close();
  if (proc.exitCode !== 0) throw new Error(`${target}: ffmpeg failed`);
  writeRecord(OUT, name, LANG, record);
  console.log(`${target}  ${duration.toFixed(1)} s, ${frames} frames (${shots} drawn), ${(statSync(target).size / 1e6).toFixed(1)} MB, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

async function stills(browser: Browser, base: string, name: string, mode: "sheet" | "scenes" | "at") {
  const { tab, duration, closeAt, starts } = await openFilm(browser, base, name, mode === "sheet" ? 0.5 : 1, DARK);
  const stem = `${videoFile(name, LANG).replace(/\.mp4$/, "")}${DARK ? "-dark" : ""}`;
  if (mode === "at") {
    await draw(tab, atTime ?? 0);
    const f = join(OUT, `${stem}-${atTime}.png`);
    writeFileSync(f, await shot(tab));
    console.log(f);
  } else if (mode === "scenes") {
    // The moment two thirds into each scene, when most of its drawing is in.
    const ends = [...starts.slice(1).map((s) => s.t), closeAt];
    for (const [i, s] of starts.entries()) {
      const t = s.t + 0.66 * (ends[i]! - s.t);
      await draw(tab, t);
      const f = join(OUT, `${stem}-s${String(i + 1).padStart(2, "0")}.png`);
      writeFileSync(f, await shot(tab));
      console.log(`${f}  scene ${i + 1} at ${t.toFixed(1)} s: ${s.head}`);
    }
  } else {
    const f = join(OUT, `${stem}-sheet.png`);
    const proc = ffmpeg(["-vf", "tile=3x4:padding=6:color=gray", "-frames:v", "1"], f);
    for (let i = 0; i < 12; i++) {
      await draw(tab, ((i + 0.6) * duration) / 12);
      proc.stdin.write(await shot(tab));
    }
    proc.stdin.end();
    await once(proc, "close");
    console.log(f);
  }
  await tab.context().close();
}

async function main() {
  const all = readdirSync("src/films").filter((f) => /^ch\d\d\.ts$/.test(f)).map((f) => f.slice(0, 4)).sort();
  const list = names.length ? names : all;
  if (!list.length) { console.log("no films in src/films"); return; }
  for (const n of list) if (!all.includes(n)) { console.error(`no src/films/${n}.ts`); process.exit(2); }
  SITE = value("--site") ?? `.cache/films-site-${names.length ? names.join("-") : "all"}`;
  // Without a build, use the newest earlier build that holds these films (a run for ch08 ch09 ch10
  // builds .cache/films-site-ch08-ch09-ch10, which --no-build --scenes ch09 should find).
  if (flag("--no-build") && !value("--site")) {
    const dirs = readdirSync(".cache").filter((d) => d.startsWith("films-site-") && list.every((n) => d === "films-site-all" || d.includes(n)) && existsSync(join(".cache", d, "assets/film-frame.html")));
    const newest = dirs.map((d) => join(".cache", d)).sort((a, b) => statSync(join(b, "assets/film-frame.html")).mtimeMs - statSync(join(a, "assets/film-frame.html")).mtimeMs)[0];
    if (!newest) { console.error(`no earlier build holds ${list.join(", ")}; run without --no-build`); process.exit(2); }
    SITE = newest;
  }
  if (!flag("--no-build")) {
    // The frame page does not depend on rendered videos: build without FILMS, so a video
    // that this run is about to replace does not show up as a build problem of its film.
    const b = spawnSync("node", ["node_modules/bookkit/bin/bookkit.ts", "build", "--lenient", "--out", SITE], { encoding: "utf8", env: { ...process.env, FILMS: "" } });
    const errs = (b.stderr || "").split("\n").filter((l) => list.some((n) => l.includes(`src/films/${n}.ts`)));
    if (errs.length) { console.log("build reports:"); for (const e of errs) console.log(e); }
    buildErrors.push(...errs.map((e) => e.trim()));
    if (b.status !== 0 && !existsSync(join(SITE, "assets/film-frame.html"))) { console.log(b.stderr); process.exit(1); }
  }
  mkdirSync(OUT, { recursive: true });
  const server = await serve(SITE);
  const browser = await chromium.launch({ executablePath: chromePath() });
  let problems = 0;
  try {
    if (flag("--check")) for (const n of list) problems += await check(browser, server.url, n);
    else if (flag("--sheet")) for (const n of list) await stills(browser, server.url, n, "sheet");
    else if (flag("--scenes")) for (const n of list) await stills(browser, server.url, n, "scenes");
    else if (flag("--at")) await stills(browser, server.url, list[0]!, "at");
    else {
      const jobs = Number(value("--jobs") ?? 4);
      const queue = [...list];
      await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, async () => { for (let n = queue.shift(); n; n = queue.shift()) await render(browser, server.url, n); }));
    }
  } finally {
    await browser.close();
    server.close();
  }
  if (problems) process.exitCode = 1;
}

main().catch((e) => { console.error(e); process.exit(1); });
