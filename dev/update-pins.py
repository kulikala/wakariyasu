#!/usr/bin/env python3
"""Before a release, decide the library versions that the pages and the compose-page template use, and record them.

It changes, in place:
- the dependencies of packages/show-changes and packages/session-status, to the latest version on npm. When a
  package's dependencies changed and its current version is already published, it raises the package's version (and
  the URL in its README), because a published package keeps the dependencies it was published with;
- shared/package.json, the versions a release guarantees: the @wakariyasu/ packages at the versions in packages/,
  utfpack at its latest version, @lucide/vue and @tailwindcss/browser at their latest version within the major version
  recorded there, Vue at the version that this @lucide/vue imports, so that a page and its icons share one Vue, and
  lucide and marked at the versions packages/session-status names, because the template loads its parts.

Then it runs dev/build, which copies shared/package.json into the skills, and `npm install`, which updates
package-lock.json. Publishing the packages and recording the hashes of the files the pages load
(dev/pin-page-scripts.py) stay manual, because publishing needs two-factor authentication; the script prints those
steps. A move to a new major version is marked in the list of changes. With --dry-run it only prints the changes.

It also asks the npm advisory database about every recorded library version and, where the version changes, about
the new one, and prints whether a recorded version has a known vulnerability and whether the new version is free of
it, so that a release that keeps the recorded versions knows what it keeps.
"""
import argparse
import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE_PACKAGES = ('show-changes', 'session-status')
SHARED = ROOT / 'shared' / 'package.json'
NEW_MAJOR = '  (new major version: read its release notes)'


def npm_view(spec):
    result = subprocess.run(['npm', 'view', spec, 'version', '--json'], capture_output=True, text=True)
    if result.returncode != 0 or not result.stdout.strip():
        return None
    value = json.loads(result.stdout)
    return value[-1] if isinstance(value, list) else value


def latest(spec):
    version = npm_view(spec)
    if version is None:
        sys.exit(f'update-pins: npm has no version of {spec}')
    return version


def advisories(name, version):
    request = urllib.request.Request('https://registry.npmjs.org/-/npm/v1/security/advisories/bulk',
                                     data=json.dumps({name: [version]}).encode(), headers={'content-type': 'application/json'})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response).get(name, [])


def describe(found):
    return '; '.join(f"{a['severity']} {a['url']} {a['title']}" for a in found)


def audit(pairs):
    lines = []
    for name, old, new in sorted(pairs):
        found = advisories(name, old)
        if not found:
            continue
        line = f'{name} {old}: {describe(found)}'
        if new == old:
            line += '\n  no newer version within the recorded range'
        else:
            left = advisories(name, new)
            line += f'\n  {new}: ' + (f'still affected: {describe(left)}' if left else 'free of known vulnerabilities')
        lines.append(line)
    if lines:
        print('Known vulnerabilities in the recorded versions (npm advisory database):')
        print('\n'.join(lines))
    else:
        print('update-pins: no known vulnerability in the recorded versions')


def major(version):
    return version.split('.')[0]


def bump_patch(version):
    first, second, patch = version.split('.')
    return f'{first}.{second}.{int(patch) + 1}'


def note(changes, where, name, old, new):
    if old != new:
        changes.append(f'{where}: {name} {old} -> {new}' + (NEW_MAJOR if major(old) != major(new) else ''))


def update_packages(changes, writes, pairs):
    for name in PAGE_PACKAGES:
        path = ROOT / 'packages' / name / 'package.json'
        data = json.loads(path.read_text(encoding='utf-8'))
        deps = data.get('dependencies', {})
        new = {dep: latest(dep) for dep in deps}
        pairs.update((dep, deps[dep], new[dep]) for dep in deps)
        if new == deps:
            continue
        for dep in deps:
            note(changes, path.relative_to(ROOT), dep, deps[dep], new[dep])
        data['dependencies'] = new
        version = data['version']
        if npm_view(f'@wakariyasu/{name}@{version}') is not None:
            data['version'] = bump_patch(version)
            note(changes, path.relative_to(ROOT), 'version', version, data['version'])
            readme = ROOT / 'packages' / name / 'README.md'
            writes[readme] = readme.read_text(encoding='utf-8').replace(f'@wakariyasu/{name}@{version}/', f'@wakariyasu/{name}@{data["version"]}/')
        writes[path] = json.dumps(data, indent=2, ensure_ascii=False) + '\n'


def update_shared(changes, writes, pairs):
    data = json.loads(SHARED.read_text(encoding='utf-8'))
    pinned = data['dependencies']
    new = dict(pinned)
    for name in pinned:
        if name.startswith('@wakariyasu/'):
            path = ROOT / 'packages' / name.split('/')[1] / 'package.json'
            new[name] = json.loads(writes.get(path) or path.read_text(encoding='utf-8'))['version']
    status = ROOT / 'packages' / 'session-status' / 'package.json'
    status_dependencies = json.loads(writes.get(status) or status.read_text(encoding='utf-8'))['dependencies']
    # The template loads the parts of session-status, so it resolves their libraries to the versions that package names.
    for name in ('lucide', 'marked'):
        new[name] = status_dependencies[name]
    new['utfpack'] = latest('utfpack')
    new['@lucide/vue'] = latest(f"@lucide/vue@{major(pinned['@lucide/vue'])}")
    new['@tailwindcss/browser'] = latest(f"@tailwindcss/browser@{major(pinned['@tailwindcss/browser'])}")
    with urllib.request.urlopen(f"https://cdn.jsdelivr.net/npm/@lucide/vue@{new['@lucide/vue']}/+esm", timeout=30) as response:
        imported = re.search(r'/npm/vue@(\d+\.\d+\.\d+)', response.read().decode('utf-8', 'replace'))
    new['vue'] = imported.group(1) if imported else latest(f"vue@{major(pinned['vue'])}")
    for name in pinned:
        note(changes, SHARED.relative_to(ROOT), name, pinned[name], new[name])
    pairs.update((name, pinned[name], new[name]) for name in pinned if not name.startswith('@wakariyasu/'))
    if new != pinned:
        data['dependencies'] = new
        writes[SHARED] = json.dumps(data, indent=2, ensure_ascii=False) + '\n'


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--dry-run', action='store_true', help='print the changes without writing them')
    args = parser.parse_args()
    changes, writes, pairs = [], {}, set()
    update_packages(changes, writes, pairs)
    update_shared(changes, writes, pairs)
    audit(pairs)
    if not changes:
        print('update-pins: every recorded version is the latest')
        return
    print('\n'.join(changes))
    if args.dry_run:
        return
    for path, text in writes.items():
        path.write_text(text, encoding='utf-8')
    subprocess.run(['sh', str(ROOT / 'dev' / 'build')], check=True)
    subprocess.run(['npm', 'install'], cwd=ROOT, check=True)
    print('''
Next:
  npm run build && npm run typecheck && npm test
  check the pages in a browser with --dev-package, and a page made with skills/compose-page/scripts/page-template
  publish each changed package (npm publish in its folder), then for show-changes and session-status:
    python3 dev/pin-page-scripts.py <show-changes|session-status>
  dev/test, and dev/test-show-changes.py
  release a new plugin version''')


if __name__ == '__main__':
    main()
