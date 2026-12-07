#!/usr/bin/env python3
"""Check that the language files of the page packages hold the words of the skills' labels.json.

show-changes and session-status carry the module dist/lang/<code>.js, whose default export is the object in
skills/<skill>/lang/<code>/labels.json, written when the package is built. Without arguments, read the built files (a package that is not built is skipped). With
--published, fetch the files of the version in packages/<skill>/package.json from jsDelivr, as a check after
publishing. Exits 1 when a language is missing or a file differs from labels.json.
"""
import json
from pathlib import Path
import sys
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
PREFIX = 'export default '
published = '--published' in sys.argv[1:]
failures = 0
for skill in ('show-changes', 'session-status'):
    package = ROOT / 'packages' / skill
    version = json.loads((package / 'package.json').read_text(encoding='utf-8'))['version']
    if not published and not (package / 'dist').is_dir():
        print(f'skip {skill}: not built')
        continue
    for source in sorted((ROOT / 'skills' / skill / 'lang').glob('*/labels.json')):
        code = source.parent.name
        name = f'{skill}{"@" + version if published else ""} dist/lang/{code}.js'
        try:
            if published:
                url = f'https://cdn.jsdelivr.net/npm/@wakariyasu/{skill}@{version}/dist/lang/{code}.js'
                with urllib.request.urlopen(url, timeout=20) as response:
                    text = response.read().decode('utf-8')
            else:
                text = (package / 'dist' / 'lang' / f'{code}.js').read_text(encoding='utf-8')
            if not text.startswith(PREFIX):
                raise ValueError(f'the file does not start with {PREFIX!r}')
            words = json.loads(text[len(PREFIX):])
        except (OSError, ValueError) as error:
            print(f'FAIL {name}: {error}')
            failures += 1
            continue
        same = words == json.loads(source.read_text(encoding='utf-8'))
        print(('ok   ' if same else 'FAIL ') + f'{name} holds the words of skills/{skill}/lang/{code}/labels.json')
        failures += not same
sys.exit(1 if failures else 0)
