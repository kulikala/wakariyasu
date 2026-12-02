#!/usr/bin/env python3
"""Check what ties the page packages (packages/) to the skills that build their pages, without Node.

For show-changes and session-status: build.py names the version in packages/<name>/package.json, the template is the
short form that loads the package, and every word key the package's sources use exists in the skill's English words.
"""
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.dont_write_bytecode = True
TEMPLATE = '''<title>__TITLE__</title>
<!--__IMPORTMAP__-->
<!--__PACKED__-->
<script type="module" src="https://cdn.jsdelivr.net/npm/@wakariyasu/{name}@__VERSION__/+esm"></script>
<!--__BODY__-->
<div id="app" lang="__LANG__"></div>
'''
# Word lookups in the sources: L.key, L['key'], T('key'), labels.key
KEY = re.compile(r"""(?<![\w./])(?:L|labels)\.([A-Za-z]\w*)\b(?!\.js)|\b(?:L|labels)\[['"](\w+)['"]\]|\bT\(\s*['"](\w+)['"]\s*[,)]""")
failures = []


def check(name, condition):
    print(('ok   ' if condition else 'FAIL ') + name)
    if not condition:
        failures.append(name)


for name in ('show-changes', 'session-status'):
    scripts = ROOT / 'skills' / name / 'scripts'
    package = ROOT / 'packages' / name
    version = json.loads((package / 'package.json').read_text(encoding='utf-8'))['version']
    build = (scripts / 'build.py').read_text(encoding='utf-8')
    named = re.search(r"^PACKAGE_VERSION = '([^']+)'$", build, re.M)
    check(f'{name}: build.py names the version of packages/{name} ({version})', bool(named) and named.group(1) == version)
    check(f'{name}: the template is the short form that loads the package', (scripts / 'template.html').read_text(encoding='utf-8') == TEMPLATE.format(name=name))
    english = set(json.loads((ROOT / 'skills' / name / 'lang' / 'en' / 'labels.json').read_text(encoding='utf-8')))
    used = set()
    for source in [*package.glob('src/**/*.vue'), *package.glob('src/**/*.js')]:
        for match in KEY.finditer(source.read_text(encoding='utf-8')):
            used.add(next(g for g in match.groups() if g))
    missing = sorted(used - english)
    check(f'{name}: every word key the package uses is in lang/en/labels.json' + (f' (missing: {", ".join(missing)})' if missing else ''), bool(used) and not missing)

# The words of each language with a pack are published as @wakariyasu/lang-<code>, all at one version.
codes = sorted({d.name for name in ('show-changes', 'session-status') for d in (ROOT / 'skills' / name / 'lang').iterdir() if (d / 'labels.json').is_file()})
for code in codes:
    package = ROOT / 'packages' / f'lang-{code}' / 'package.json'
    check(f'lang-{code}: packages/lang-{code} exists for the language pack', package.is_file())
    if not package.is_file():
        continue
    meta = json.loads(package.read_text(encoding='utf-8'))
    for name in ('show-changes', 'session-status'):
        build = (ROOT / 'skills' / name / 'scripts' / 'build.py').read_text(encoding='utf-8')
        named = re.search(r"^LANG_VERSION = '([^']+)'$", build, re.M)
        check(f'lang-{code}: {name}/build.py names its version ({meta["version"]})', bool(named) and named.group(1) == meta['version'])
        check(f'lang-{code}: both page languages have the pack', (ROOT / 'skills' / name / 'lang' / code / 'labels.json').is_file())

sys.exit(1 if failures else 0)
