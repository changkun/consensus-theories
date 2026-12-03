"""Read a cited work's text, to check a claim against it.

  python3 tools/source.py <key>                    access level, remarks, where the text is, its size
  python3 tools/source.py <key> --grep 'quorum'    matching lines with two lines of context
  python3 tools/source.py <key> --lines 120:180    a passage, with line numbers
  python3 tools/source.py --chapter 14             the keys the outline of chapter 14 names, with access
  python3 tools/source.py <key> --url <url>        fetch from this address instead (a better open copy)

What can be read of each work is recorded in access tables (key, access, where, checked,
remarks) that are kept outside this repository: *.tsv files in the folder named by BIB, by
default ../bib/consensus-theories/sources beside the main checkout. For a work whose access is `full`, the text is fetched once from the `where` address
into the shared cache, <main checkout>/.cache/src/<key>.txt (a PDF goes through pdftotext, a web
page is stripped of its markup), and read from there afterwards. A PDF that is a scan without a
text layer is read by text recognition (tools/ocr.swift, macOS only), page by page; recognized
text misreads symbols, subscripts and digits, so a formula or a number is confirmed on the page
itself, in the PDF, before it is written. The cache is not in the
repository: most of these texts are under copyright. The first line printed states the access
level, which bounds what a chapter may report (CONVENTIONS.md, 证据规则):

  full      report what the work reports
  abstract  report only what the abstract says, and say so where the claim carries weight
  record    cite the work for the origin of an idea only; verify content in another source

A fetch sends no personal details and identifies itself with a generic client name. If a host
refuses automated access, the tool says so and does not retry; open another copy with --url or
treat the work at the level you can actually read.
"""
import csv, glob, html, os, re, shutil, subprocess, sys, tempfile

def main_checkout():
    try:
        common = subprocess.run(['git', 'rev-parse', '--git-common-dir'], capture_output=True, text=True, check=True).stdout.strip()
        return os.path.dirname(os.path.abspath(common))
    except Exception:
        return os.getcwd()

CACHE = os.environ.get('SOURCES') or os.path.join(main_checkout(), '.cache', 'src')
UA = 'Mozilla/5.0 (compatible; source-reader/1.0)'

TABLES = os.environ.get('BIB') or os.path.join(os.path.dirname(main_checkout()), 'bib', 'consensus-theories', 'sources')

def table():
    rows = {}
    files = sorted(glob.glob(os.path.join(TABLES, '*.tsv')))
    if not files:
        sys.exit(f'no access tables in {TABLES}: they are kept outside this repository; name their folder with BIB=<dir>')
    for f in files:
        with open(f, encoding='utf8') as fh:
            for row in csv.DictReader(fh, delimiter='\t', quoting=csv.QUOTE_NONE):
                if row.get('key'):
                    rows[row['key']] = row
    return rows

def strip_html(s):
    s = re.sub(r'(?is)<(script|style|nav|header|footer)\b.*?</\1>', ' ', s)
    s = re.sub(r'(?i)<(br|/p|/div|/li|/h[1-6]|/tr)\s*/?>', '\n', s)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s)
    s = re.sub(r'[ \t]+', ' ', s)
    return re.sub(r'\n\s*\n+', '\n\n', s).strip() + '\n'

def recognize(pdf, txt):
    """Text of a scanned PDF by text recognition; True when it produced a usable text."""
    script = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ocr.swift')
    if not (shutil.which('swift') and shutil.which('pdftoppm') and os.path.exists(script)):
        return False
    with tempfile.TemporaryDirectory() as d:
        if subprocess.run(['pdftoppm', '-r', '200', '-png', pdf, os.path.join(d, 'p')], capture_output=True).returncode != 0:
            return False
        pages = sorted(glob.glob(os.path.join(d, 'p-*.png')))
        r = subprocess.run(['swift', script] + pages, capture_output=True, text=True)
    if r.returncode != 0 or len(r.stdout.strip()) < 500:
        return False
    open(txt, 'w', encoding='utf8').write(r.stdout)
    return True

SCAN = 'page images: the text below was recognized from a scan; confirm formulas and numbers on the page of the PDF'

def fetch(key, url):
    os.makedirs(CACHE, exist_ok=True)
    raw = os.path.join(CACHE, key + '.download')
    txt = os.path.join(CACHE, key + '.txt')
    r = subprocess.run(['curl', '-sL', '-m', '90', '-A', UA, '-o', raw, '-w', '%{http_code} %{content_type}', url], capture_output=True, text=True)
    code, _, ctype = r.stdout.partition(' ')
    if r.returncode != 0 or not code.startswith('2'):
        if os.path.exists(raw):
            os.remove(raw)
        return None, f'the host answered {code or "nothing"} for {url}'
    head = open(raw, 'rb').read(5)
    if head.startswith(b'%PDF') or 'pdf' in ctype:
        pdf = os.path.join(CACHE, key + '.pdf')
        os.replace(raw, pdf)
        p = subprocess.run(['pdftotext', '-layout', pdf, txt], capture_output=True, text=True)
        if p.returncode != 0 or not os.path.exists(txt):
            return None, f'pdftotext failed on {pdf}: {p.stderr.strip()[:200]}'
        if len(open(txt, encoding='utf8', errors='ignore').read().strip()) < 500:
            if recognize(pdf, txt):
                return txt, SCAN
            return txt, f'page images: {pdf} has no text layer; read its pages as images'
    else:
        body = open(raw, encoding='utf8', errors='ignore').read()
        os.remove(raw)
        if re.search(r'(?i)captcha|are you a robot|access denied|just a moment', body[:4000]) and len(body) < 20000:
            return None, f'the host refused automated access to {url}'
        # Only a web page is stripped of markup. A plain text (an OCR transcript, say) may
        # hold "<" and ">" of its own, and stripping would delete what lies between them.
        is_html = 'html' in ctype or re.search(r'(?i)<(html|body|head|div|p)\b', body[:20000]) is not None
        open(txt, 'w', encoding='utf8').write(strip_html(body) if is_html else body)
    return txt, None

def chapter_keys(n):
    hits = glob.glob(f'zh/*/{int(n):02d}-*.md')
    if not hits:
        sys.exit(f'no chapter {n}')
    src = open(hits[0], encoding='utf8').read()
    front = src.split('\n---\n')[0]
    # The `sources` key of the front matter: a list on one line, or one item per line below it.
    names = []
    m = re.search(r'^sources:[ \t]*(.*)$', front, re.M)
    if m and m.group(1).strip().startswith('['):
        names = re.findall(r'"([^"]+)"', m.group(1))
    elif m:
        for line in front[m.end():].split('\n')[1:]:
            item = re.match(r'\s+-\s*"([^"]+)"', line)
            if not item:
                break
            names.append(item.group(1))
    cited = set(re.findall(r'@([a-z]+(?:1[5-9]|20)\d\d[a-z0-9]*)', src))
    return hits[0], names, cited

def main():
    args = sys.argv[1:]
    rows = table()
    if args[:1] == ['--chapter']:
        f, names, cited = chapter_keys(args[1])
        print(f'{f}\nsources named in its front matter:')
        for name in names:
            words = [w.lower() for w in re.findall(r'[A-Za-zÀ-ÿ]+', name)]
            year = (re.findall(r'\d{4}', name) or [''])[0]
            hits = [k for k in rows if year in k and words and k.startswith(re.sub(r'[^a-z]', '', words[0]))]
            hit = ', '.join(f'{k} ({rows[k]["access"]})' for k in hits) or 'no key found: search refs/*.bib'
            print(f'  {name:42s} {hit}')
        if cited:
            print('keys cited in the text: ' + ', '.join(sorted(cited)))
        return
    if not args:
        sys.exit(__doc__)
    key = args[0]
    row = rows.get(key)
    if not row:
        sys.exit(f'{key} is not in the access tables of {TABLES}')
    print(f'{key}: access {row["access"]}')
    print(f'  where: {row["where"]}')
    if row.get('remarks'):
        print(f'  remarks: {row["remarks"]}')
    url = args[args.index('--url') + 1] if '--url' in args else None
    txt = os.path.join(CACHE, key + '.txt')
    if url or (row['access'] == 'full' and not os.path.exists(txt)):
        got, problem = fetch(key, url or row['where'])
        if problem:
            print(f'  {problem}')
        if not got:
            return
    if not os.path.exists(txt):
        print('  no text in the cache (access is not full; use --url if you found an open copy)')
        return
    pdf = os.path.join(CACHE, key + '.pdf')
    if os.path.exists(pdf) and len(open(txt, encoding='utf8', errors='ignore').read().strip()) < 500 and recognize(pdf, txt):
        print(f'  {SCAN}')
    lines = open(txt, encoding='utf8', errors='ignore').read().split('\n')
    print(f'  text: {txt} ({len(lines)} lines)')
    if '--grep' in args:
        pat = re.compile(args[args.index('--grep') + 1], re.I)
        shown = -1
        for i, ln in enumerate(lines):
            if pat.search(ln):
                for j in range(max(i - 2, shown + 1), min(i + 3, len(lines))):
                    print(f'{j + 1:6d}  {lines[j]}')
                shown = min(i + 2, len(lines) - 1)
                print('     --')
    elif '--lines' in args:
        a, _, b = args[args.index('--lines') + 1].partition(':')
        for j in range(max(int(a) - 1, 0), min(int(b or a), len(lines))):
            print(f'{j + 1:6d}  {lines[j]}')

main()
