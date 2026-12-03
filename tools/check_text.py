"""Check chapter sources and the built site for problems the build does not catch.

  python3 tools/check_text.py [site_dir] [files...]

Source checks (zh/**/*.md, or the files given; chapters at status outline are skipped):
  - a hand-written chapter, section, or part number ("第 3 章", "第 3.7 节", "第二部分");
    cross-references (@sec-paxos) renumber themselves. Lines naming another work (with 《》
    or an English title in italics) are skipped, and so is a number in a citation's locator
    or right after a cited work ("[@key, 第 2.2 节]", "该文第 2.4 节").
  - an @-reference glued to a Chinese character ("见@sec-px-quorum"), which renders as literal text
  - em dashes, straight double quotes in Chinese prose, leftover plan text
  - words the conventions rule out: the writing process showing through, an author speaking of
    himself, telling the reader what to feel, "obviously"
  - names and terms GLOSSARY.md fixes ("Condorcet 循环" is 孔多塞循环, "Borda 计数" is 博尔达计数)
  - a work named by author and year ("Sen 1969", "Goodin 与 List 2006") that the chapter
    never cites: the reader finds no entry for it in the reference list
Built-site checks (site_dir, default _site):
  - a literal "@sec-", "@fig-", ... or a citation key left in a page's text
  - a literal "**" left in a page's text (a bold that did not close)
Exit status 1 when anything is reported.
"""
import re, sys, os, glob, html

args = sys.argv[1:]
site = args[0] if args and os.path.isdir(args[0]) else '_site'
files = [a for a in args if a.endswith('.md')] or sorted(glob.glob('zh/**/*.md', recursive=True))
problems = 0

def report(where, msg, text=''):
    global problems
    problems += 1
    print(f'{where}: {msg}' + (f'  «{text.strip()[:70]}»' if text else ''))

# Words that show the writing process, the author, or a verdict handed to the reader.
VOICE = [
    (r'大纲|工作稿|原目录|评审(?:者)?(?:建议|意见)|本章原本', 'the writing process shows through'),
    (r'笔者|我认为|我们认为|在我看来', 'the author speaking of himself; write 本书 or state the claim'),
    (r'显然|众所周知|不难看出|不难发现|毋庸置疑|毫无疑问', 'tells the reader a step is obvious; drop it or show the step'),
    (r'有趣的是|令人惊讶|令人吃惊|值得注意的是|值得一提的是|需要指出的是|不得不说', 'tells the reader what to feel or notice; state the fact'),
    (r'革命性|颠覆|惊人的|深刻地|优雅的|强大的|至关重要', 'an overstatement; use a plain word'),
    (r'换句话说，|总而言之|综上所述|一言以蔽之', 'a filler connective; say the point'),
]
# Names and terms GLOSSARY.md fixes.
TERMS = [
    (r'Condorcet\s*(?:循环|赢家|陪审团|悖论)', '孔多塞…'),
    (r'Borda\s*(?:计数|规则|得分)', '博尔达…'),
    (r'Arrow\s*(?:定理|不可能)', '阿罗定理'),
    (r'Pareto\s*(?:原则|最优|有效)', '帕累托…'),
    (r'Bayes\s*(?:更新|定理|公式)', '贝叶斯…'),
    (r'纳什', 'Nash (names stay in Latin letters except those GLOSSARY.md lists)'),
    (r'公共知识', '共同知识'),
    (r'仲裁集', '法定人数'),
    (r'大模型', '语言模型'),
    (r'(?<![群一])协商(?!民意测验)', '审议, or 谈判 for bargaining'),
    (r'Sybil\s*攻击', '女巫攻击（Sybil attack） at first use, then 女巫攻击'),
    (r'参与人', '参与者'),
    (r'候选项', '选项, or 候选者 in chapter 12'),
]

import unicodedata
NAMED = re.compile(r"((?:[A-Z][A-Za-zÀ-ÿ'’\-]+)(?:\s*(?:、|与|和|,|and|&)\s*[A-Z][A-Za-zÀ-ÿ'’\-]+)*)(?:\s*等人)?\s*[（(]?\s*((?:1[5-9]|20)\d\d)(?![\d.])")
NOT_NAMES = {'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
             'October', 'November', 'December', 'Spring', 'Summer', 'Fall', 'Winter', 'Edition',
             'Report', 'Version', 'Table', 'Figure', 'Theorem', 'Lemma', 'Section', 'Volume'}

def surname_key(name):
    plain = unicodedata.normalize('NFKD', name).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z]', '', plain.lower())

for f in files:
    src = open(f, encoding='utf8').read()
    status = re.search(r'^status:\s*(\w+)', src, re.M)
    if status and status.group(1) == 'outline':
        continue
    cited = set(re.findall(r'@([a-z]+(?:1[5-9]|20)\d\d)', src))
    body = re.sub(r'^---\n.*?\n---\n', lambda m: '\n' * m.group(0).count('\n'), src, count=1, flags=re.S)
    in_code = False
    for i, line in enumerate(body.split('\n'), 1):
        if re.match(r'\s*(```|~~~)', line):
            in_code = not in_code
            continue
        if in_code:
            continue
        text = re.sub(r'`[^`]*`', '', line)
        text = re.sub(r'\$[^$]*\$', '', text)
        where = f'{f}:{i}'
        # A section number inside a citation's locator, or right after a cited work, names that
        # work's section, not this book's.
        own = re.sub(r'\[-?@[^\]]*\]', '', text)
        own = re.sub(r'@[a-z]+(?:1[5-9]|20)\d\d[a-z0-9]*\s*(?:的)?第\s*[\d.]+\s*[章节]', '', own)
        own = re.sub(r'(?:该文|原文|该书|论文|报告|其)(?:的)?第\s*[\d.]+\s*[章节]', '', own)
        if re.search(r'第\s*\d+\s*章|第\s*\d+\.\d+\s*节|第[一二三四五]部分', own) and not re.match(r'\s*[#<]', text) and '《' not in text and '*' not in text:
            report(where, 'hand-written chapter/section/part number; use @sec-…', text)
        if re.search(r'[一-鿿A-Za-z0-9_.\-]@[a-z]', text):
            report(where, '@-reference glued to the text before it; put a space before @', text)
        if '——' in text or '—' in text:
            report(where, 'em dash', text)
        if re.match(r'\s*计划：', text) or '计划中的图' in text or '（计划）' in text:
            report(where, 'leftover plan text', text)
        if not re.match(r'\s*(:::|\||<)', text) and re.search(r'[一-鿿]"|"[一-鿿]', text):
            report(where, 'straight double quote in Chinese prose; use “ ”', text)
        m = re.search(r'\[-?@[^\]]+\]\s*（\s*@(?:sec|fig|tbl|eq|exr|def|ex|thm|alg)-[^）]*）|（\s*@(?:sec|fig|tbl|eq|exr|def|ex|thm|alg)-[^）]*）\s*\[-?@[^\]]+\]', text)
        if m:
            report(where, 'cross-reference bracket next to a citation; move the cross-reference into the sentence', m.group(0))
        for m in NAMED.finditer(re.sub(r'\[-?@[^\]]*\]', '', text)):
            first = re.split(r'\s*(?:、|与|和|,|and|&)\s*', m.group(1))[0]
            # An acronym (a venue, a system) or a month before a year is not an author.
            if first in NOT_NAMES or first.isupper():
                continue
            if surname_key(first) + m.group(2) not in cited:
                report(where, f'"{m.group(0).strip()}": a work named by author and year that this chapter never cites; cite it (a verified entry) or drop the name', text)
        for pat, msg in VOICE:
            m = re.search(pat, text)
            if m:
                report(where, f'"{m.group(0)}": {msg}', text)
        for pat, want in TERMS:
            m = re.search(pat, text)
            if m:
                report(where, f'"{m.group(0)}": write {want} (GLOSSARY.md)', text)

for p in sorted(glob.glob(os.path.join(site, '**/*.html'), recursive=True)):
    s = open(p, encoding='utf8').read()
    s = re.sub(r'<(script|style|pre|code)\b.*?</\1>', '', s, flags=re.S)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s)
    for m in re.finditer(r'(?<![\w.])@(sec|exr|tbl|fig|eq|def|ex|thm|alg)-[\w-]+|(?<![\w.\-/])@[a-z][a-z0-9]+(?:1[5-9]|20)\d\d[a-z0-9]*', s):
        report(os.path.relpath(p, site), 'unresolved reference in page text', m.group(0))
    for m in re.finditer(r'.{0,12}\*\*.{0,12}', s):
        report(os.path.relpath(p, site), 'literal ** in page text; move 。？！ outside the bold', m.group(0))

if problems:
    print(f'{problems} problem(s)')
    sys.exit(1)
print('ok')
