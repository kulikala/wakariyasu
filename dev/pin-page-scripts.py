#!/usr/bin/env python3
"""Record the integrity value of every script a page of show-changes or session-status loads from jsDelivr.

Run it after publishing the package version that shared/package.json names. Starting from the package's entry module
and its language files (and, for show-changes, the decoder module of the utfpack version named there), it follows every import in the files jsDelivr serves (static and dynamic) and writes
skills/<skill>/scripts/integrity.json with the sha384 of each file. build.py puts these values into the page's import
map, so the browser refuses any file that differs from the one recorded here.
"""
import argparse
import base64
import hashlib
import json
import re
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CDN = 'https://cdn.jsdelivr.net'
IMPORT = re.compile(r'''(?:\bfrom\s*|\bimport\s*\(?\s*)["'](/npm/[^"']+)["']''')


def fetch(url):
    with urllib.request.urlopen(url, timeout=30) as response:
        return response.read()


def crawl(entries):
    hashes, queue = {}, list(entries)
    while queue:
        url = queue.pop()
        if url in hashes:
            continue
        body = fetch(url)
        hashes[url] = 'sha384-' + base64.b64encode(hashlib.sha384(body).digest()).decode('ascii')
        for path in IMPORT.findall(body.decode('utf-8', 'replace')):
            queue.append(CDN + path)
    return dict(sorted(hashes.items()))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('skill', choices=('show-changes', 'session-status'))
    args = parser.parse_args()
    pinned = json.loads((ROOT / 'shared' / 'package.json').read_text(encoding='utf-8'))['dependencies']
    version = pinned[f'@wakariyasu/{args.skill}']
    package = f'{CDN}/npm/@wakariyasu/{args.skill}@{version}'
    langs = sorted(p.name for p in (ROOT / 'skills' / args.skill / 'lang').iterdir() if (p / 'labels.json').is_file())
    entries = [f'{package}/+esm', *(f'{package}/dist/lang-{code}.json/+esm' for code in langs)]
    if args.skill == 'show-changes':
        entries.append(f"{CDN}/npm/utfpack@{pinned['utfpack']}/dist/cdn/utfpack.mjs")
    hashes = crawl(entries)
    out = ROOT / 'skills' / args.skill / 'scripts' / 'integrity.json'
    out.write_text(json.dumps({'version': version, 'integrity': hashes}, indent=2) + '\n', encoding='utf-8')
    sys.stdout.write(f'{out.relative_to(ROOT)}: {len(hashes)} files for @wakariyasu/{args.skill}@{version}\n')


if __name__ == '__main__':
    main()
