#!/usr/bin/env python3
"""Compare a translated page with the page it translates.

  python3 tools/parity.py                       every page of en/ that exists
  python3 tools/parity.py coordination/03-paxos.md [...]
  python3 tools/parity.py --complete            also fail on a page en/ lacks

The English edition follows the Chinese original page by page (docs/TRANSLATION_BRIEF.md).
The text checks of the original (check_text.py, claims_check.py, count.py) read Chinese,
so this is what holds a translation to its page. For each pair it reports

  as errors
  - front matter: another status (a translated page may be in review while its part is
    being read; --complete requires the original's status), another list of sources, a brief with other rows or
    another number of bullets in a row, a missing synopsis, a `notes:` key;
  - headings: another sequence of levels and ids;
  - blocks: another sequence of fenced blocks (kind, id, options);
  - figures: another module, label, or parameter in a figure block (the caption is prose);
  - code: a code block that differs;
  - cross-references and citation keys: one that only one side has;
  - mathematics: a formula that only one side has (words inside \\text{…} are prose and are
    left out of the comparison; how often a formula occurs is a note);
  - paragraphs and table rows: another number of them in a section;
  - the book's fixed labels (the book's inference, calculation, derivation; the evidence
    labels of a brief): another number of them than the original has;
  - Chinese characters or full-width punctuation left in the translation;

  as notes (printed, never fatal)
  - numbers that only one side has (a translation may spell a small number out);
  - a cross-reference or citation used more or fewer times;
  - a ratio of English words to Chinese characters far from the usual.

Exit status 1 when an error is reported.
"""
import collections, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, DST = 'zh', 'en'

# The original's label, the translation's (docs/TRANSLATION_BRIEF.md fixes them).
LABELS = [
    ('本书的推断', "the book's inference"),
    ('本书的计算', "the book's calculation"),
    ('本书的推导', "the book's derivation"),
]
BRIEF_LABELS = {
    '定理': 'Theorem', '边界': 'Limit', '反例': 'Counterexample', '有争议': 'Disputed', '调查': 'Survey',
    '模拟': 'Simulation', '未知': 'Unknown', '实验': 'Experiment', '论证': 'Argument', '案例': 'Case',
    '测量': 'Measurement', '陈述': 'Statement', '模型': 'Model', '推导': 'Derivation', '计算': 'Calculation',
    '定义': 'Definition', '算法': 'Algorithm', '例子': 'Example', '观察': 'Observation', '综述': 'Review',
}
# Pages where the translation shows Chinese on purpose (the table of terms gives both).
CJK_ALLOWED = {'terms.md'}
# With --complete a page's status must be the original's.
STRICT_STATUS = '--complete' in sys.argv

GENERATED = re.compile(r'<!-- terms:begin.*?<!-- terms:end -->', re.S)
CJK = re.compile(r'[\u3400-\u9fff\u3000-\u303f\uff00-\uffef]')
REF = re.compile(r'@((?:sec|fig|tbl|def|thm|lem|prop|cor|ex|exr|alg|eq)-[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)')
CITE = re.compile(r'@([a-z][a-z-]*[0-9]{4}[a-z0-9]*)')
NUM = re.compile(r'(?<![A-Za-z0-9_-])\d[\d,]*(?:\.\d+)?%?')


def split(text):
    """Front matter and body."""
    if text.startswith('---\n'):
        end = text.find('\n---\n', 4)
        if end > 0:
            return text[4:end + 1], text[end + 5:]
    return '', text


def front(fm):
    """What the check needs of the front matter, read without a YAML library."""
    out = {'status': None, 'synopsis': False, 'notes': False, 'sources': [], 'brief': collections.OrderedDict(), 'labels': collections.Counter()}
    row = None
    in_brief = False
    for line in fm.split('\n'):
        m = re.match(r'^(\w[\w-]*):\s*(.*)$', line)
        if m:
            key, val = m.group(1), m.group(2)
            in_brief = key == 'brief'
            row = None
            if key == 'status':
                out['status'] = val.strip()
            elif key == 'synopsis':
                out['synopsis'] = bool(val.strip())
            elif key == 'notes':
                out['notes'] = True
            elif key == 'sources':
                out['sources'] = re.findall(r'"([^"]*)"', val)
                row = 'sources' if not val.strip() else None
            continue
        if row == 'sources':
            m = re.match(r'^\s+-\s*"?(.*?)"?\s*$', line)
            if m:
                out['sources'].append(m.group(1))
            continue
        if in_brief:
            m = re.match(r'^  (\w+):\s*$', line)
            if m:
                row = m.group(1)
                out['brief'][row] = 0
                continue
            if row and re.match(r'^\s+-\s', line):
                out['brief'][row] += 1
                m = re.search(r'-\s*"?\*\*([^*]{1,24}?)[：:]\*\*', line)
                if m:
                    out['labels'][m.group(1).strip()] += 1
    return out


def strip_code(body):
    """The body without fenced code and figure blocks, and those blocks."""
    prose, blocks, cur, fence = [], [], None, None
    for line in body.split('\n'):
        if fence is None:
            m = re.match(r'^(`{3,})(.*)$', line)
            if m:
                fence, cur = m.group(1), {'info': m.group(2).strip(), 'lines': []}
                prose.append('\x00FENCE')
            else:
                prose.append(line)
        elif line.startswith(fence) and line.strip() == fence:
            blocks.append(cur)
            fence = cur = None
        else:
            cur['lines'].append(line)
    return '\n'.join(prose), blocks


def math(prose):
    """Display and inline formulas, with spaces and words of the page's language removed."""
    text = prose.replace('\\$', '')
    found = collections.Counter()

    def norm(s):
        # Words inside a formula are prose: they are translated and may change places.
        s = re.sub(r'\\(?:text|mathrm|textbf|operatorname)\{[^{}]*\}', '', s)
        s = CJK.sub('', s)
        return re.sub(r'\s+', '', s)

    def display(m):
        found[norm(m.group(1))] += 1
        return ' \x00MATH '

    text = re.sub(r'\$\$(.+?)\$\$', display, text, flags=re.S)

    def inline(m):
        found[norm(m.group(1))] += 1
        return ' \x00MATH '

    text = re.sub(r'(?<!\$)\$(?!\$)([^$\n]+?)\$(?!\$)', inline, text)
    return found, text


def sections(prose):
    """(heading line or '', paragraphs, table rows) for each stretch between headings."""
    out, head, paras, rows, buf = [], '', 0, 0, []

    def flush():
        nonlocal paras, buf
        if any(l.strip() for l in buf):
            paras += 1
        buf = []

    for line in prose.split('\n'):
        if re.match(r'^#{1,5} ', line):
            flush()
            out.append((head, paras, rows))
            head, paras, rows = line, 0, 0
            continue
        if not line.strip():
            flush()
            continue
        if re.match(r'^:{3,}', line) or line == '\x00FENCE':
            flush()
            continue
        if line.lstrip().startswith('|'):
            rows += 1
            flush()
            continue
        buf.append(line)
    flush()
    out.append((head, paras, rows))
    return out


def heading_key(line):
    m = re.match(r'^(#{1,5}) .*?(?:\{([^}]*)\})?\s*$', line)
    if not m:
        return line
    return (len(m.group(1)), ' '.join(sorted((m.group(2) or '').split())))


def openers(prose):
    out = []
    for line in prose.split('\n'):
        m = re.match(r'^(:{3,})\s*(.*)$', line)
        if not m or not m.group(2).strip():
            continue
        rest = m.group(2).strip()
        rest = re.sub(r'title="[^"]*"', '', rest)
        rest = ' '.join(sorted(rest.strip('{} ').split()))
        out.append(rest)
    return out


def figure_key(block):
    keep = []
    for l in block['lines']:
        if re.match(r'^//\|\s*(fig-cap|alt|title):', l):
            continue
        keep.append(l.strip())
    return (block['info'], tuple(k for k in keep if k))


def diff(a, b):
    """What only a has, what only b has, as sorted lists with counts."""
    only_a, only_b = a - b, b - a
    fmt = lambda c: ', '.join(f'{k}' + (f' ×{n}' if n > 1 else '') for k, n in sorted(c.items()))
    return fmt(only_a), fmt(only_b)


def check(rel):
    errors, notes = [], []
    zh = open(os.path.join(ROOT, SRC, rel), encoding='utf8').read()
    en = open(os.path.join(ROOT, DST, rel), encoding='utf8').read()
    zf, zb = split(zh)
    ef, eb = split(en)
    # A generated block (the term list of the terms page) is sorted in each language's own
    # order under its own letters; its generator checks it (node tools/terms.ts --check).
    zb, eb = GENERATED.sub('', zb), GENERATED.sub('', eb)
    zF, eF = front(zf), front(ef)

    # A translated page is in review until its part has been read; then it follows the original.
    if eF['status'] != zF['status'] and (STRICT_STATUS or eF['status'] != 'review'):
        errors.append(f"status: {eF['status']} (original: {zF['status']})")
    if zF['synopsis'] and not eF['synopsis']:
        errors.append('no synopsis')
    if eF['notes']:
        errors.append('the front matter has a notes: key')
    if zF['sources'] != eF['sources']:
        errors.append(f"sources differ: {eF['sources']} (original: {zF['sources']})")
    if list(zF['brief'].items()) != list(eF['brief'].items()):
        errors.append(f"brief rows: {dict(eF['brief'])} (original: {dict(zF['brief'])})")
    want = collections.Counter()
    for k, n in zF['labels'].items():
        want[BRIEF_LABELS.get(k, k)] += n
    if want != eF['labels']:
        a, b = diff(want, eF['labels'])
        errors.append(f'brief labels: the original has {a or "nothing more"}; the translation has {b or "nothing more"}')

    zp, zblocks = strip_code(zb)
    ep, eblocks = strip_code(eb)

    zfig = [figure_key(b) for b in zblocks]
    efig = [figure_key(b) for b in eblocks]
    if len(zfig) != len(efig):
        errors.append(f'{len(efig)} code or figure blocks (original: {len(zfig)})')
    else:
        for i, (a, b) in enumerate(zip(zfig, efig)):
            if a != b:
                # A code block may carry comments in the page's language.
                if a[0] != '{figure}' and a[0] == b[0] and not any(CJK.search(l) for l in a[1]):
                    errors.append(f'code block {i + 1} ({a[0] or "plain"}) differs from the original')
                elif a[0] == '{figure}' or a[0] != b[0]:
                    errors.append(f'block {i + 1}: {b[0]} {list(b[1])[:4]} (original: {a[0]} {list(a[1])[:4]})')

    zo, eo = openers(zp), openers(ep)
    if zo != eo:
        for i, (a, b) in enumerate(zip(zo, eo)):
            if a != b:
                errors.append(f'fenced block {i + 1}: {{{b}}} (original: {{{a}}})')
                break
        if len(zo) != len(eo):
            errors.append(f'{len(eo)} fenced blocks (original: {len(zo)})')

    zm, zt = math(zp)
    em, et = math(ep)
    # A formula must occur on both sides. How often it occurs may differ: English may name
    # a thing where the original repeats its symbol, and the reverse.
    only_z = collections.Counter({k: n for k, n in zm.items() if k not in em})
    only_e = collections.Counter({k: n for k, n in em.items() if k not in zm})
    if only_z:
        errors.append(f'formulas only in the original: {diff(only_z, collections.Counter())[0][:400]}')
    if only_e:
        errors.append(f'formulas only in the translation: {diff(only_e, collections.Counter())[0][:400]}')
    moved = [f'{k} {em[k]}/{zm[k]}' for k in sorted(set(zm) & set(em)) if zm[k] != em[k]]
    if moved:
        notes.append(f'formulas used another number of times (translation/original): {", ".join(moved[:10])}' + (' …' if len(moved) > 10 else ''))

    zs, es = sections(zt), sections(et)
    zh_heads = [heading_key(h) for h, _, _ in zs]
    en_heads = [heading_key(h) for h, _, _ in es]
    if zh_heads != en_heads:
        for i, (a, b) in enumerate(zip(zh_heads, en_heads)):
            if a != b:
                errors.append(f'heading {i}: {b} (original: {a})')
                break
        if len(zh_heads) != len(en_heads):
            errors.append(f'{len(en_heads) - 1} headings (original: {len(zh_heads) - 1})')
    else:
        for (h, zpn, zr), (eh, epn, er) in zip(zs, es):
            name = (re.search(r'#([\w-]+)', h) or [None, 'the opening'])[1] if h else 'the opening'
            if zpn != epn:
                errors.append(f'{name}: {epn} paragraphs (original: {zpn})')
            if zr != er:
                errors.append(f'{name}: {er} table rows (original: {zr})')

    for kind, rx in (('cross-reference', REF), ('citation', CITE)):
        a = collections.Counter(rx.findall(zf + zb))
        b = collections.Counter(rx.findall(ef + eb))
        only_a, only_b = sorted(set(a) - set(b)), sorted(set(b) - set(a))
        if only_a:
            errors.append(f'{kind}s only in the original: {", ".join("@" + k for k in only_a)}')
        if only_b:
            errors.append(f'{kind}s only in the translation: {", ".join("@" + k for k in only_b)}')
        moved = [f'@{k} {b[k]}/{a[k]}' for k in sorted(set(a) & set(b)) if a[k] != b[k]]
        if moved:
            notes.append(f'{kind}s used another number of times (translation/original): {", ".join(moved[:12])}' + (' …' if len(moved) > 12 else ''))

    low = en.lower().replace('’', "'")
    for z, e in LABELS:
        nz, ne = zh.count(z), low.count(e)
        if nz != ne:
            errors.append(f'"{e}": {ne} (original has {nz} of {z})')

    if os.path.basename(rel) not in CJK_ALLOWED:
        left = []
        for i, line in enumerate(en.split('\n'), 1):
            if CJK.search(line) and 'parity: zh' not in line:
                left.append(f'{i}: {line.strip()[:70]}')
        if left:
            errors.append(f'{len(left)} line(s) with Chinese characters or full-width punctuation: ' + ' | '.join(left[:5]) + (' …' if len(left) > 5 else ''))

    zn = collections.Counter(n.rstrip('%').replace(',', '') for n in NUM.findall(REF.sub('', CITE.sub('', zt))))
    enn = collections.Counter(n.rstrip('%').replace(',', '') for n in NUM.findall(REF.sub('', CITE.sub('', et))))
    a, b = diff(zn, enn)
    if a:
        notes.append(f'numbers only in the original: {a[:300]}')
    if b:
        notes.append(f'numbers only in the translation: {b[:300]}')

    han = len(re.findall(r'[\u4e00-\u9fff]', zt))
    words = len(re.findall(r"[A-Za-z][A-Za-z'’-]*", et))
    if han > 400 and not 0.5 <= words / han <= 0.85:
        notes.append(f'{words} English words for {han} Chinese characters (ratio {words / han:.2f}; usual 0.55 to 0.8)')
    return errors, notes


def pages():
    """Every page of the original, as book.yml lists them."""
    out = []
    for line in open(os.path.join(ROOT, SRC, 'book.yml'), encoding='utf8'):
        m = re.match(r'^\s*(?:-\s*|intro:\s*)([\w/.-]+\.md)\s*$', line)
        if m:
            out.append(m.group(1))
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    complete = '--complete' in sys.argv
    quiet = '--quiet' in sys.argv
    rels = args or pages()
    bad = missing = done = 0
    for rel in rels:
        rel = re.sub(r'^(zh|en)/', '', rel)
        if not os.path.exists(os.path.join(ROOT, DST, rel)):
            missing += 1
            if args or complete:
                print(f'{DST}/{rel}: not translated')
            continue
        if rel == 'bibliography.md':
            done += 1
            continue
        errors, notes = check(rel)
        done += 1
        if errors:
            bad += 1
        if errors or (notes and not quiet):
            print(f'{DST}/{rel}')
            for e in errors:
                print(f'  error: {e}')
            if not quiet:
                for n in notes:
                    print(f'  note:  {n}')
    print(f'{done} page(s) compared, {bad} with errors, {missing} not translated')
    sys.exit(1 if bad or (complete and missing) else 0)


if __name__ == '__main__':
    main()
