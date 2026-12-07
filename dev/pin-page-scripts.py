#!/usr/bin/env python3
"""Record what the pages of show-changes or session-status load from jsDelivr, with the hash of every file.

Run it after publishing the package version that shared/package.json names. It writes skills/<skill>/scripts/import-map.json
with two records, and build.py puts the one for the kind of page into it, so the browser refuses any file that differs
from the one recorded here.

- imports and integrity: the import map of a page opened as a file. The names the package imports resolve to files of
  the exact versions in the published package's dependencies (with page_imports in the skill's build.py); every import
  from those files and from the package's language modules is followed.
- artifact: the package's +esm module, in which jsDelivr has replaced each name with a URL, and the hash of every module
  it imports, statically or by import(). An artifact page preloads each of them with its hash, because the host loads
  its own modules first and some browsers then refuse an import map.
"""
import argparse
import base64
import hashlib
import importlib.util
import json
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
CDN = 'https://cdn.jsdelivr.net/npm/'
# Static and dynamic imports with a literal specifier, in the forms that minified and unminified files use. A specifier
# holds no space or comma, which keeps out words such as SQL's FROM in highlight.js's language files.
IMPORT = re.compile(r'''(?:\bfrom\s*|\bimport\s*\(?\s*)(["'`])([^"'`$\s,]+)\1''')


def fetch(url):
    with urllib.request.urlopen(url, timeout=30) as response:
        return response.read()


def resolve(specifier, base, imports):
    """Resolve a specifier as the browser does with this import map: a URL or path, or a name the map holds."""
    if specifier.startswith(('/', './', '../', 'https:')):
        return urllib.parse.urljoin(base, specifier)
    if specifier in imports:
        return imports[specifier]
    prefixes = [key for key in imports if key.endswith('/') and specifier.startswith(key)]
    if not prefixes:
        raise ValueError(f'{base} imports {specifier}, which the import map does not resolve')
    key = max(prefixes, key=len)
    return imports[key] + specifier[len(key):]


def crawl(entries, imports):
    hashes, queue = {}, list(entries)
    while queue:
        url = queue.pop()
        if url in hashes:
            continue
        body = fetch(url)
        hashes[url] = 'sha384-' + base64.b64encode(hashlib.sha384(body).digest()).decode('ascii')
        for _, specifier in IMPORT.findall(body.decode('utf-8', 'replace')):
            # jsDelivr's +esm modules import only URLs, so a name in one is text that looks like an import.
            if imports is not None or specifier.startswith(('/', './', '../', 'https:')):
                queue.append(resolve(specifier, url, imports or {}))
    return dict(sorted(hashes.items()))


def load_build(skill):
    path = ROOT / 'skills' / skill / 'scripts' / 'build.py'
    sys.path.insert(0, str(path.parent))
    spec = importlib.util.spec_from_file_location(f'{skill.replace("-", "_")}_build', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('skill', choices=('show-changes', 'session-status'))
    args = parser.parse_args()
    build = load_build(args.skill)
    pinned = json.loads((ROOT / 'shared' / 'package.json').read_text(encoding='utf-8'))['dependencies']
    version = pinned[f'@wakariyasu/{args.skill}']
    package_url = f'{CDN}@wakariyasu/{args.skill}@{version}/'
    dependencies = json.loads(fetch(package_url + 'package.json'))['dependencies']
    own = lambda name: f'{CDN}@wakariyasu/{name}@{dependencies[f"@wakariyasu/{name}"]}/'
    if args.skill == 'show-changes':
        imports = build.page_imports(dependencies, package_url, own('copy-selection'))
    else:
        imports = build.page_imports(dependencies, package_url, own('copy-selection'), own('link-card'))
    langs = sorted(p.name for p in (ROOT / 'skills' / args.skill / 'lang').iterdir() if (p / 'labels.json').is_file())
    entries = [url for url in imports.values() if not url.endswith('/')]
    entries += [package_url + f'dist/lang/{code}.js' for code in langs]
    hashes = crawl(entries, imports)
    entry = package_url + '+esm'
    artifact = {'entry': entry, 'integrity': crawl([entry], None)}
    out = ROOT / 'skills' / args.skill / 'scripts' / 'import-map.json'
    record = {'version': version, 'imports': imports, 'integrity': hashes, 'artifact': artifact}
    out.write_text(json.dumps(record, indent=2) + '\n', encoding='utf-8')
    sys.stdout.write(f'{out.relative_to(ROOT)}: {len(hashes)} files for a page, {len(artifact["integrity"])} for an artifact,'
                     f' for @wakariyasu/{args.skill}@{version}\n')


if __name__ == '__main__':
    main()
