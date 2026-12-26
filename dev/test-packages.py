#!/usr/bin/env python3
"""Check what ties the page packages (packages/) to the skills that build their pages, without Node.

For show-changes and session-status: shared/package.json names the version in packages/<name>/package.json, the template is the
short form that loads the package, and every word key the package's sources use exists in the skill's English words.
"""
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
TEMPLATE = '''<title>__TITLE__</title>
<!--__IMPORTMAP__-->
<!--__PACKED__-->
<script type="module">import '@wakariyasu/{name}'</script>
<!--__BODY__-->
<div id="app" lang="__LANG__"></div>
'''
# Word lookups in the sources: L.key, L['key'], T('key'), labels.key
KEY = re.compile(r"""(?<![\w./])(?:L|labels)\.(?!json\b)([A-Za-z]\w*)\b(?!\.js)|\b(?:L|labels)\[['"](\w+)['"]\]|\bT\(\s*['"](\w+)['"]\s*[,)]""")
failures = []


def check(name, condition):
    print(('ok   ' if condition else 'FAIL ') + name)
    if not condition:
        failures.append(name)


for name in ('show-changes', 'session-status'):
    scripts = ROOT / 'skills' / name / 'scripts'
    package = ROOT / 'packages' / name
    version = json.loads((package / 'package.json').read_text(encoding='utf-8'))['version']
    named = json.loads((ROOT / 'shared' / 'package.json').read_text(encoding='utf-8'))['dependencies'].get(f'@wakariyasu/{name}')
    check(f'{name}: shared/package.json names the version of packages/{name} ({version})', named == version)
    check(f'{name}: the template is the short form that loads the package', (scripts / 'template.html').read_text(encoding='utf-8') == TEMPLATE.format(name=name))
    english = set(json.loads((ROOT / 'skills' / name / 'lang' / 'en' / 'labels.json').read_text(encoding='utf-8')))
    used = set()
    for source in [*package.glob('src/**/*.vue'), *package.glob('src/**/*.js'), *package.glob('src/**/*.ts')]:
        for match in KEY.finditer(source.read_text(encoding='utf-8')):
            used.add(next(g for g in match.groups() if g))
    missing = sorted(used - english)
    check(f'{name}: every word key the package uses is in lang/en/labels.json' + (f' (missing: {", ".join(missing)})' if missing else ''), bool(used) and not missing)

# The packages' READMEs and shared/package.json name the versions in packages/.
own = {p.name: json.loads((p / 'package.json').read_text(encoding='utf-8'))['version'] for p in (ROOT / 'packages').iterdir() if (p / 'package.json').is_file()}
for doc in sorted((ROOT / 'packages').glob('*/README.md')):
    named = re.findall(r'@wakariyasu/([a-z-]+)@([^/"\'\s]+)', doc.read_text(encoding='utf-8'))
    wrong = sorted({f'{n}@{v}' for n, v in named if own.get(n) != v})
    check(f'{doc.relative_to(ROOT)}: @wakariyasu/ URLs name the versions in packages/' + (f' (differ: {", ".join(wrong)})' if wrong else ''), not wrong)
pinned = json.loads((ROOT / 'shared' / 'package.json').read_text(encoding='utf-8'))['dependencies']
wrong = sorted(f'{n}@{v}' for n, v in pinned.items() if n.startswith('@wakariyasu/') and own.get(n.split('/')[1]) != v)
check('shared/package.json names every @wakariyasu/ package at its version in packages/' + (f' (differ: {", ".join(wrong)})' if wrong else ''), not wrong and {f'@wakariyasu/{n}' for n in own} <= set(pinned))
placeholders = set(re.findall(r'\{\{(\S+) version\}\}', (ROOT / 'skills' / 'compose-page' / 'assets' / 'single-file-page.html').read_text(encoding='utf-8')))
missing = sorted(placeholders - set(pinned))
check('compose-page: every version placeholder of the template has a version in shared/package.json' + (f' (missing: {", ".join(missing)})' if missing else ''), bool(placeholders) and not missing)
for options in ([], ['--parts'], ['--data'], ['--parts', '--data']):
    printed = subprocess.run(['sh', str(ROOT / 'skills' / 'compose-page' / 'scripts' / 'page-template'), *options], capture_output=True, text=True)
    has = {'--parts': '<wk-reply-tray>' in printed.stdout, '--data': 'utfpackData' in printed.stdout}
    check(f'compose-page: page-template {" ".join(options) or "without options"} prints what the options name and no marker line', printed.returncode == 0 and '{{#' not in printed.stdout and '{{/' not in printed.stdout and all(has[o] == (o in options) for o in has))

sys.exit(1 if failures else 0)
