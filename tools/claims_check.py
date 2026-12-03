"""Check a chapter's claims ledger against the chapter, the bibliography, and the sources.

  python3 tools/claims_check.py docs/claims/03-paxos.jsonl [...]

A ledger has one JSON object per line:

  {"section": "sec-px-liveness", "claim": "<the clause as the chapter has it>",
   "key": "lamport2001paxos", "locator": "第 2.4 节", "level": "full",
   "anchor": "<at most 25 consecutive words of the source>"}

For each row this checks that
  - the claim still appears in the chapter (so an edit does not leave the ledger behind),
    in the section the row names;
  - the key is an entry of refs/*.bib;
  - the level is full, abstract, or record, and a record-level row carries no anchor;
  - the anchor is at most 25 words and is found in the cached text of the source,
    <cache>/<key>.txt, ignoring case, line breaks, hyphenation at line ends, and the
    difference between straight and curly quotes.
The source texts are not in the repository (most are under copyright). They are fetched
into the shared cache while drafting; the default cache is .cache/src of the main checkout,
or the directory named by the environment variable SOURCES.
Exit status 1 when anything is reported.
"""
import glob, json, os, re, subprocess, sys, unicodedata

def main_checkout():
    try:
        common = subprocess.run(['git', 'rev-parse', '--git-common-dir'], capture_output=True, text=True, check=True).stdout.strip()
        return os.path.dirname(os.path.abspath(common))
    except Exception:
        return os.getcwd()

CACHE = os.environ.get('SOURCES') or os.path.join(main_checkout(), '.cache', 'src')
problems = 0

def report(where, msg):
    global problems
    problems += 1
    print(f'{where}: {msg}')

def norm(s):
    s = unicodedata.normalize('NFKC', s)
    s = re.sub(r'-\s*\n\s*', '', s)                 # hyphenation at a line end
    s = s.replace('­', '')
    s = re.sub(r'[‘’‚′]', "'", s)
    s = re.sub(r'[“”„″]', '"', s)
    s = re.sub(r'[‐-―−]', '-', s)
    s = re.sub(r'\s+', ' ', s)
    return s.lower().strip()

def loose(s):
    # Also ignore every space and hyphen: PDF text extraction splits and joins words.
    return re.sub(r'[\s\-]', '', norm(s))

keys = set()
for bib in glob.glob('refs/*.bib'):
    keys.update(re.findall(r'^@\w+\{([^,\s]+),', open(bib, encoding='utf8').read(), re.M))

def chapter_for(ledger):
    stem = os.path.splitext(os.path.basename(ledger))[0]
    hits = glob.glob(f'zh/**/{stem}.md', recursive=True) + glob.glob(f'zh/{stem}.md')
    return hits[0] if hits else None

def sections(md):
    """Text of each ## section by id; the lead goes under the chapter's id."""
    out, cur = {}, None
    for line in md.split('\n'):
        m = re.match(r'#{1,3} .*\{#([\w-]+)', line)
        if m and line.startswith(('# ', '## ')):
            cur = m.group(1)
            out[cur] = ''
        elif cur:
            out[cur] += line + '\n'
    return out

def plain(md):
    # The chapter's words without Markdown marks, citations, or math delimiters.
    s = re.sub(r'\[-?@[^\]]*\]', '', md)
    s = re.sub(r'[*_`]', '', s)
    return re.sub(r'\s+', '', s)

for ledger in sys.argv[1:]:
    chapter = chapter_for(ledger)
    if not chapter:
        report(ledger, 'no chapter file with this name under zh/')
        continue
    secs = sections(open(chapter, encoding='utf8').read())
    cache = {}
    for i, line in enumerate(open(ledger, encoding='utf8'), 1):
        line = line.strip()
        if not line:
            continue
        where = f'{ledger}:{i}'
        try:
            row = json.loads(line)
        except json.JSONDecodeError as e:
            report(where, f'not JSON: {e}')
            continue
        missing = [k for k in ('section', 'claim', 'key', 'locator', 'level') if not row.get(k)]
        if missing:
            report(where, f'missing {", ".join(missing)}')
            continue
        sec, key, level, anchor = row['section'], row['key'], row['level'], row.get('anchor', '')
        if sec not in secs:
            report(where, f'section {sec} is not in {chapter}')
        elif plain(row['claim']) not in plain(secs[sec]):
            report(where, f'claim not found in {sec}: «{row["claim"][:50]}»')
        if key not in keys:
            report(where, f'key {key} is not in refs/*.bib')
        if level not in ('full', 'abstract', 'record'):
            report(where, f'level must be full, abstract, or record, not {level}')
            continue
        if level == 'record':
            if anchor:
                report(where, 'a record-level row cannot have an anchor: nothing of the work was read')
            continue
        if not anchor:
            report(where, 'no anchor')
            continue
        if len(anchor.split()) > 25:
            report(where, f'anchor has {len(anchor.split())} words; at most 25')
        if key not in cache:
            path = os.path.join(CACHE, f'{key}.txt')
            cache[key] = loose(open(path, encoding='utf8', errors='ignore').read()) if os.path.exists(path) else None
        if cache[key] is None:
            report(where, f'no source text {os.path.join(CACHE, key + ".txt")}')
        elif loose(anchor) not in cache[key]:
            report(where, f'anchor not found in {key}.txt: «{anchor[:60]}»')

if problems:
    print(f'{problems} problem(s)')
    sys.exit(1)
print('ok')
