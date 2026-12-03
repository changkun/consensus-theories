# 共识 (Consensus)

从协议到制度 · From Protocols to Institutions

A book on how a group of participants who disagree forms one decision and keeps going:
machines that may fail, people with different preferences, judgments that may be wrong,
organizations that decide again and again, and what cheap proposals from AI change.
The Chinese edition is the original; the English edition follows it page by page.

Published at https://changkun.de/consensus-theories/ (Chinese under `zh/`, English under
`en/`; every page links to its counterpart).

## Structure

Five parts, 29 chapters, a prologue, an epilogue, and a table of terms across fields.

| Part | Decision problem | Chapters |
|---|---|---|
| I 协调 Coordination | any option will do, as long as all choose the same | 1 to 7 |
| II 偏好 Preference | participants care which option is chosen | 8 to 13 |
| III 真相 Truth | there is a right answer and participants may be wrong | 14 to 18 |
| IV 组织与社会 Organizations and society | attention, legitimacy, and power over repeated decisions | 19 to 25 |
| V AI 时代 The age of AI | proposals become cheap; AI as tool and as participant | 26 to 29 |

## Working on the book

Node.js 24.2 or later, and [bookkit](https://github.com/changkun/bookkit) checked out beside
this repository (`../bookkit`, with `npm ci` run in it). bookkit, the engine that builds the
site, is not public yet, so for now the commands below run only where it is available; the
pages, figures, tests and references can be read here without it.

```bash
npm install
make dev      # http://localhost:4400, rebuilds on change
make build    # strict build into _site/
make test     # unit tests of the simulation cores behind the figures
make films    # render every chapter film, in both languages, to .cache/films/
make deploy   # build from the last commit, check in a browser, publish
```

The checks that photograph pages need `CHROME` set to a headless Chromium (the one Playwright
caches works: `~/Library/Caches/ms-playwright/chromium_headless_shell-*/...`).

## Layout

- `zh/`: the Chinese edition, one Markdown file per chapter, ordered by `zh/book.yml`.
- `en/`: the English edition: the same pages at the same paths, with the same ids,
  figures, formulas, references and citations, paragraph for paragraph. A change to a page
  of the original is followed on its English page in the same change.
- `refs/`: the bibliography (`*.bib`); every entry carries a DOI or a stable URL.
- `src/figures/`: the interactive figures, one TypeScript module each, rendered to SVG at
  build time and hydrated in the browser.
- `src/sim/`: the simulation cores the figures run (protocols, voting rules, models), with
  their tests in `test/`.
- `code/raft/`: the book's minimal Raft in Go, read beside the chapter on Raft, with a
  simulated network and tests of the properties of the paper's Figure 3 (`make test-go`).
- `src/films/`: the chapter films, `chNN.ts` each, and the kit that draws and plays them;
  `tools/films.ts` checks and renders them (see Films).
- `src/cover.ts`, `src/styles/`, `src/hooks.ts`: the cover art, the styles this book adds,
  and the points where the build calls into the book.
- `book.config.ts`: what the book tells the engine.
- `CONVENTIONS.md`, `GLOSSARY.md`: how a chapter is written, and how terms and names are
  spelled in Chinese and in English.
- `docs/TRANSLATION_BRIEF.md`: what a translated page is, and the fixed English of the
  book's labels and terms.
- `docs/claims/*.jsonl`: for each chapter, the sentences that report what a source says,
  each tied to a passage of the source. The record of where each cited work was read
  (full text, abstract, or bibliographic record only) is kept outside this repository;
  `tools/source.py` reads it from a checkout beside this one when it is there.
- `tools/`: `source.py` reads a cited work's text, `claims_check.py` checks a ledger against
  chapter, bibliography and sources, `check_text.py` checks the prose for what the build
  does not catch, `count.py` measures a chapter's length, `lastline.ts` measures in a browser whether a
  heading, a contents entry, a caption or a paragraph ends in a line of one character, `terms.ts` generates the list of
  terms on `zh/terms.md` from the chapters' definitions, with `GLOSSARY.md`'s English where a
  chapter gives none, and the same rows on `en/terms.md`, in the English chapters' words and
  sorted by their English;
  `parity.py` compares each English page with its original (front matter, headings, blocks,
  figures, formulas, references, citations, paragraphs per section, the fixed labels,
  leftover Chinese); `og.ts` draws the English link-preview image.

## Checks

```bash
make build                                   # strict: unknown citation keys and broken references fail
make test                                    # the simulation cores
python3 tools/check_text.py _site            # hand-written numbers, leftover plans, voice, terms
python3 tools/claims_check.py docs/claims/*.jsonl
python3 tools/parity.py --complete           # every English page matches its original
node tools/terms.ts --check                  # the term lists of zh/terms.md and en/terms.md are current (without --check both are rewritten; --out F and --out-en F write them to F)
make check                                   # every page in a browser, widths 320 to 2560, elastic scroll, last lines
node tools/lastline.ts                       # no block of text ends in a line of one character (every page, four widths)
```

A chapter is drafted on its own branch in a worktree (`make worktree N=ch04`), so several can
be written at once without one's half-written figure breaking another's build.

## Films

A chapter may have a film: at most five minutes, no sound, the chapter told in its own
order with the text on the left and a drawing on the right. The page shows it right under
the chapter's brief, as a poster that becomes a player when pressed, with a transcript
below. The same code plays on the page and renders the video, so the two never differ.

A film is `src/films/chNN.ts` (`ch03.ts` for chapter 3). It exports `film({ chapter,
scenes, takeaways })`. Each scene names the section it belongs to (`sec`), a head, the text
of the column, its length in seconds, and `draw(stage, say)`, which draws its marks once
and returns `update(t)`. `update` sets every mark from `t`, the seconds since the scene
began, and from nothing else, so any frame can be drawn on its own. The marks, timing
helpers (`ramp`, `stagger`, `beat`) and tones are in `src/films/kit.ts`; the title card,
the column, the section rail and the closing card come from `src/films/assemble.ts`. The
chapter's title, question, section numbers and next chapter come from the chapter itself.

```bash
node tools/films.ts --check ch03            # draw every quarter second, report problems
node tools/films.ts --check --reading ch03  # also each scene's reading load
node tools/films.ts --sheet ch03            # twelve frames in one picture
node tools/films.ts --scenes ch03 [--dark]  # one frame two thirds into each scene
node tools/films.ts --at ch03 42.5          # one frame
node tools/films.ts ch03                    # render .cache/films/ch03.mp4
node tools/films.ts --lang en ch03          # the same film in English: .cache/films/ch03.en.mp4 (every command takes --lang en)
```

The check reports text leaving the frame or the drawing area, text lying on other text,
drawing outside its area, text in a drawing smaller than 15 px, a frame that differs when drawn after a
jump, scenes too short to read or drawings that say too much at once, and script errors;
the build adds the film's own limits (length, head and column size, takeaways, words a film
does not use). Stills and videos land in `.cache/films/`. The tools build the site first and
photograph `assets/film-frame.html` in the headless Chromium that Playwright caches
(`CHROME=/path` picks another); rendering needs `ffmpeg`. A video is 1920 × 1080 at 30 fps.

Beside each video the render writes what it was made from (`ch03.src.json`): hashes of the
film with the book files it imports, of what the chapter tells it (title, question, section
numbers and titles, next chapter, and the book's name and author, which close the title
card), and of the shared film code. A change to the book's title, subtitle or author
therefore makes every video stale. `make films` renders every film. `make preview` and `make deploy` build with `FILMS=.cache/films`: a chapter whose video
matches its film and chapter as committed links it (with a query that changes with the
file), and the video is uploaded to `films/` beside the site. A video older than its film is
not linked, fails the strict build, and is not uploaded; a chapter without a video still
shows the film on its page. The chapter's body is not hashed: when a paragraph the film
follows changes, read the film against it and render again.

Texts are written per edition, `{ zh: "…", en: "…" }`; an edition without its own text
falls back to the original, and the check names any Chinese left in another edition
(`--lang en`). `CONVENTIONS.md` has the rules for writing a film.

## License

The text and the bibliography are under CC BY-NC-SA 4.0 (`LICENSE-TEXT`); the code is under
the MIT License (`LICENSE`).
