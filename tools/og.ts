// The link-preview image of the English edition (src/styles/og-en.png): the cover on the
// left, title, subtitle, author and address on the right, 1200 × 630.
//
//   node tools/og.ts
//
// The engine draws this card itself (bookkit og-image <lang>) and that is how og-zh.png is
// made. Its card gives the subtitle on the cover a column of 22 characters, which holds the
// Chinese subtitle; the English one runs to four lines there and into the threads of the
// cover art. This is the same card with the cover's subtitle set as the English page sets
// it (src/styles/book-extra.css): across the cover, a little smaller, in two lines.
// Rerun after changing the cover, the title or the subtitle in en/book.yml.

import { chromium } from "playwright-core";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

function chromePath(): string {
  if (process.env.CHROME) return process.env.CHROME;
  for (const base of [join(homedir(), "Library/Caches/ms-playwright"), join(homedir(), ".cache/ms-playwright")]) {
    if (!existsSync(base)) continue;
    for (const d of readdirSync(base).filter((d) => d.startsWith("chromium_headless_shell-")).sort().reverse()) {
      for (const sub of ["chrome-headless-shell-mac-arm64", "chrome-headless-shell-mac-x64", "chrome-headless-shell-linux64", "chrome-linux"]) {
        for (const bin of ["chrome-headless-shell", "headless_shell"]) {
          const p = join(base, d, sub, bin);
          if (existsSync(p)) return p;
        }
      }
    }
  }
  throw new Error("set CHROME to the chrome-headless-shell binary");
}

const { coverArt } = await import(pathToFileURL(resolve("src/cover.ts")).href) as { coverArt: () => string };
const art = `data:image/svg+xml;base64,${Buffer.from(coverArt()).toString("base64")}`;
// Four plain keys at the top of the edition's structure file; no YAML library is needed for them.
const yml = readFileSync("en/book.yml", "utf8");
const field = (k: string): string => {
  const m = yml.match(new RegExp(`^${k}:\\s*(.+?)\\s*$`, "m"));
  if (!m) throw new Error(`en/book.yml has no ${k}`);
  return m[1].replace(/^"(.*)"$/, "$1");
};
const y = { title: field("title"), subtitle: field("subtitle"), author: field("author"), url: field("url") };
const address = y.url.replace(/^https?:\/\//, "").replace(/\/$/, "");

const card = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=block">
<style>
  html, body { margin: 0; }
  body { width: 1200px; height: 630px; background: #161616; color: #ececec; display: flex; align-items: center; overflow: hidden; }
  .cover { position: relative; width: 340px; height: 510px; margin-left: 84px; flex: none; border-radius: 4px; overflow: hidden; color: #0d0d0d; box-shadow: 0 18px 50px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.08); }
  .cover img { position: absolute; inset: 0; width: 100%; height: 100%; }
  .cover .t { position: absolute; top: 7.5%; left: 9%; right: 8%; }
  .cover .a { font: 500 15px/1 Inter, sans-serif; color: #525252; margin-bottom: 22px; }
  .cover .h { font: 600 37px/1.05 Inter, sans-serif; letter-spacing: -0.025em; }
  .cover .s { font: 400 14px/1.35 Inter, sans-serif; color: #525252; margin-top: 14px; }
  .text { margin-left: 72px; margin-right: 72px; }
  .title { font: 600 66px/1.08 Inter, sans-serif; letter-spacing: -0.025em; }
  .sub { font: 400 32px/1.3 Inter, sans-serif; color: #b4b4b4; margin-top: 22px; text-wrap: balance; }
  .by { font: 500 24px/1 Inter, sans-serif; color: #b4b4b4; margin-top: 46px; }
  .url { font: 400 22px/1 Inter, sans-serif; color: #9a9a9a; margin-top: 18px; }
</style></head><body>
<div class="cover"><img src="${art}" alt=""><div class="t"><div class="a">${y.author}</div><div class="h">${y.title}</div><div class="s">${y.subtitle}</div></div></div>
<div class="text"><div class="title">${y.title}</div><div class="sub">${y.subtitle}</div><div class="by">${y.author}</div><div class="url">${address}</div></div>
</body></html>`;

const browser = await chromium.launch({ executablePath: chromePath() });
const page = await (await browser.newContext({ viewport: { width: 1200, height: 630 } })).newPage();
await page.setContent(card, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "src/styles/og-en.png", type: "png" });
await browser.close();
console.log("wrote src/styles/og-en.png");
