#!/usr/bin/env python3
"""Check that the word modules of @wakariyasu/lang-<code> hold the words of the skills' labels.json.

Without arguments, read the built modules in packages/lang-*/dist/ (skipped when a package is not built).
With --published, fetch the modules of the version in packages/lang-*/package.json from jsDelivr, as a check after
publishing. Exits 1 when a module differs from labels.json.
"""
import json
from pathlib import Path
import re
import sys
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
SKILLS = ('show-changes', 'session-status')
published = '--published' in sys.argv[1:]
failures = 0
for package in sorted((ROOT / 'packages').glob('lang-*/package.json')):
    code = package.parent.name[len('lang-'):]
    version = json.loads(package.read_text(encoding='utf-8'))['version']
    for skill in SKILLS:
        source = ROOT / 'skills' / skill / 'lang' / code / 'labels.json'
        if not source.is_file():
            continue
        if published:
            url = f'https://cdn.jsdelivr.net/npm/@wakariyasu/lang-{code}@{version}/dist/{skill}.js'
            try:
                with urllib.request.urlopen(url, timeout=20) as response:
                    text = response.read().decode('utf-8')
            except OSError as error:
                print(f'FAIL lang-{code}@{version} {skill}: cannot fetch {url}: {error}')
                failures += 1
                continue
        else:
            built = package.parent / 'dist' / f'{skill}.js'
            if not built.is_file():
                print(f'skip lang-{code} {skill}: not built')
                continue
            text = built.read_text(encoding='utf-8')
        match = re.fullmatch(r'export default (\{.*\})\s*', text, re.S)
        same = bool(match) and json.loads(match.group(1)) == json.loads(source.read_text(encoding='utf-8'))
        print(('ok   ' if same else 'FAIL ') + f'lang-{code}{"@" + version if published else ""} {skill} holds the words of skills/{skill}/lang/{code}/labels.json')
        failures += not same
sys.exit(1 if failures else 0)
