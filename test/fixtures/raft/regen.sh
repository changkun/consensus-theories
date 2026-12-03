#!/bin/sh
# Regenerate the Go traces in this directory from code/raft, without changing
# code/raft: copy the package to a temporary directory, add dump_test.go.txt
# there as a test file, and run it. Run from the root of the repository.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp -R code/raft/. "$tmp"
cp "$here/dump_test.go.txt" "$tmp/dump_test.go"
(cd "$tmp" && FIXTURES="$here" go test -run 'TestDump' -count=1 .)
