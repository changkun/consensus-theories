# Build, check, and publish the book. The engine is bookkit, a checkout beside this
# repository (see book.config.ts).
#   make dev       build the working tree, serve http://localhost:4400, rebuild on change
#   make build     strict build of the working tree into _site/
#   make test      the unit tests of the simulation cores behind the figures
#   make test-go   vet and test the book's Raft in Go (code/raft)
#   make films     render every chapter film to .cache/films/chNN.mp4 and chNN.en.mp4 (tools/films.ts);
#                  preview and deploy link and upload the videos that still match their film
#   make check     build from the last commit, then load every page in a browser
#   make preview   publish the last commit even if some pages have errors (they show inline)
#   make deploy    strict build from the last commit, check, publish
#   make worktree N=ch04   a checkout of its own on branch draft/ch04, for drafting a chapter
#                          beside others; `make unworktree N=ch04` removes it once merged
# A published build reads the last commit, never the working tree, so a chapter that is
# still being written is not published half done.

HOST ?= changkunde
DEST ?= /www/changkun.de/consensus-theories/
BASE ?= /consensus-theories/
SNAPSHOT ?= .cache/snapshot
BOOKKIT = node node_modules/bookkit/bin/bookkit.ts
FILMS ?= $(CURDIR)/.cache/films

node_modules: package.json
	npm install

dev: node_modules
	npm run dev

build: node_modules
	npm run build

test: node_modules
	npm test

test-go:
	cd code/raft && go vet ./... && go test ./... -count=1

films: node_modules
	FILMS=$(FILMS) node tools/films.ts
	FILMS=$(FILMS) node tools/films.ts --lang en

snapshot: node_modules
	rm -rf $(SNAPSHOT) && mkdir -p $(SNAPSHOT)
	git archive HEAD | tar -x -C $(SNAPSHOT)
	ln -s $(CURDIR)/node_modules $(SNAPSHOT)/node_modules

site: snapshot
	cd $(SNAPSHOT) && FILMS=$(FILMS) $(BOOKKIT) build --out $(CURDIR)/_site

# The rendered videos that match the film and chapter as committed go to films/ beside the
# site; the site's own upload leaves that directory alone. A stale video is named and skipped.
upload-films:
	FILMS=$(FILMS) node tools/film_source.ts $(SNAPSHOT) --site _site --list > .cache/films-publish.txt
	test ! -s .cache/films-publish.txt || rsync -az --files-from=.cache/films-publish.txt $(FILMS)/ $(HOST):$(DEST)films/

check: site
	$(BOOKKIT) shots --all
	$(BOOKKIT) sweep zh/index.html zh/coordination/03-paxos.html en/index.html en/coordination/03-paxos.html --base $(BASE)
	$(BOOKKIT) bounce zh/coordination/03-paxos.html --base $(BASE)
	node tools/lastline.ts

preview: snapshot
	cd $(SNAPSHOT) && FILMS=$(FILMS) $(BOOKKIT) build --lenient --out $(CURDIR)/_site
	rsync -az --delete --exclude films/ _site/ $(HOST):$(DEST)
	$(MAKE) upload-films
	@echo "preview published to https://changkun.de/consensus-theories/"

deploy: check
	rsync -az --delete --exclude films/ _site/ $(HOST):$(DEST)
	$(MAKE) upload-films
	@echo "published to https://changkun.de/consensus-theories/"

# A chapter is drafted in a worktree beside the other checkouts, so that a half-written
# figure module of one chapter never breaks another chapter's build. The engine is found
# through the main checkout's node_modules, linked in as the snapshot does.
WORKTREES ?= $(abspath $(CURDIR)/../.worktrees)
worktree: node_modules
	@test -n "$(N)" || (echo "usage: make worktree N=ch04" && exit 1)
	git worktree add -q -b draft/$(N) $(WORKTREES)/ct-$(N) HEAD
	ln -s $(CURDIR)/node_modules $(WORKTREES)/ct-$(N)/node_modules
	@echo "$(WORKTREES)/ct-$(N) on branch draft/$(N)"

unworktree:
	@test -n "$(N)" || (echo "usage: make unworktree N=ch04" && exit 1)
	rm -f $(WORKTREES)/ct-$(N)/node_modules
	git worktree remove --force $(WORKTREES)/ct-$(N)
	git branch -q -D draft/$(N)

.PHONY: dev build test test-go films snapshot site upload-films check preview deploy worktree unworktree
