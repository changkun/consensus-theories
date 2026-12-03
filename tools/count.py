"""Count a chapter's length: Chinese characters after the front matter.

  python3 tools/count.py zh/coordination/03-paxos.md [...]     per section and in total
  python3 tools/count.py                                        every chapter's total

The measure is the number of CJK ideographs in everything below the front matter: prose,
tables, boxes, figure captions, comments in code. Punctuation, Latin text, digits and math
are not counted. This is the number the length guidance of CONVENTIONS.md refers to.
"""
import glob, re, sys

HAN = re.compile(r'[一-鿿㐀-䶿]')

def body(path):
    src = open(path, encoding='utf8').read()
    if src.startswith('---\n'):
        src = src.split('\n---\n', 1)[1]
    return src

def sections(text):
    out, name = [], '(开头)'
    buf = []
    for line in text.split('\n'):
        m = re.match(r'## .*?\{#([\w-]+)', line)
        if m:
            out.append((name, '\n'.join(buf)))
            name, buf = m.group(1), []
        buf.append(line)
    out.append((name, '\n'.join(buf)))
    return out

files = sys.argv[1:]
if not files:
    for f in sorted(glob.glob('zh/*/[0-9][0-9]-*.md')) + ['zh/prologue.md', 'zh/epilogue.md']:
        status = re.search(r'^status:\s*(\w+)', open(f, encoding='utf8').read(), re.M)
        print(f'{len(HAN.findall(body(f))):7d}  {status.group(1) if status else "":8s} {f}')
    sys.exit(0)
for f in files:
    text = body(f)
    print(f)
    for name, part in sections(text):
        print(f'{len(HAN.findall(part)):7d}  {name}')
    print(f'{len(HAN.findall(text)):7d}  total')
