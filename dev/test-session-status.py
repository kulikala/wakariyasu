#!/usr/bin/env python3
"""Test the session-status page builder and skeleton: building, validation, the labels of each language, and the labels of a language without a pack."""
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'skills' / 'session-status' / 'scripts'))
sys.dont_write_bytecode = True
import build  # noqa: E402
import labels as labels_module  # noqa: E402
import skeleton  # noqa: E402

template = (ROOT / 'skills' / 'session-status' / 'scripts' / 'template.html').read_text(encoding='utf-8')
report = json.loads((ROOT / 'tests' / 'session-status-report.json').read_text(encoding='utf-8'))
labels = labels_module.english()
SCRIPTS = ROOT / 'skills' / 'session-status' / 'scripts'
failures = []


def check(name, condition):
    print(('ok   ' if condition else 'FAIL ') + name)
    if not condition:
        failures.append(name)


def rejects(name, change):
    broken = json.loads(json.dumps(report))
    change(broken)
    try:
        build.validate(broken)
    except build.ReportError:
        check('rejects ' + name, True)
    else:
        check('rejects ' + name, False)


STATUS_PAGE = (ROOT / 'skills/session-status/references/status-page.md').read_text(encoding='utf-8')
page = build.make_html(report, template)
check('full page keeps the document skeleton', page.startswith('<!DOCTYPE html>') and page.rstrip().endswith('</html>'))
check('title is filled in', '<title>Docs site migration</title>' in page)
check('data is filled in once', page.count('"Docs site migration"') == 1 and page.count('id="data"') == 1)
check('the page imports the package by name', "<script type=\"module\">import '@wakariyasu/session-status'</script>" in page)
recorded = build.recorded_modules()
entry = f'https://cdn.jsdelivr.net/npm/@wakariyasu/session-status@{build.PACKAGE_VERSION}/dist/index.js'
import_map = re.search(r'<script type="importmap">(.*?)</script>', page, re.S)
check('the page resolves the package to the pinned version and checks every file against import-map.json',
      bool(import_map) and json.loads(import_map.group(1)) == {k: recorded[k] for k in ('imports', 'integrity')} and recorded['imports']['@wakariyasu/session-status'] == entry and entry in recorded['integrity']
      and all(url in recorded['integrity'] for url in recorded['imports'].values() if not url.endswith('/')))

from datetime import datetime, timezone
stamped_warnings = []
stamped = build.make_html({**json.loads(json.dumps(report)), 'asOf': '2099-01-01 09:00'}, template, warnings=stamped_warnings,
                          now=datetime(2026, 12, 9, 18, 40, tzinfo=timezone.utc))
check('the page shows the time of the build, not the asOf of the report', '"2026-12-09 18:40"' in stamped and '2099' not in stamped)
check('an asOf in the report is replaced with a warning that it is deprecated', any('asOf is deprecated: "2099-01-01 09:00"' in w for w in stamped_warnings))
check('a report without asOf still gets the time of the build', '"asOf"' in page)

check('status-page.md names the schemaVersion of build.py',
      f'"schemaVersion": {build.SCHEMA_VERSION},' in STATUS_PAGE and f'The version of this format: `{build.SCHEMA_VERSION}`' in STATUS_PAGE)
check('the page data carries the current schemaVersion', f'"schemaVersion":{build.SCHEMA_VERSION}' in page.replace(' ', ''))
old_warnings = []
build.make_html({k: v for k, v in json.loads(json.dumps(report)).items() if k != 'schemaVersion'}, template, warnings=old_warnings)
check('a report without schemaVersion builds as version 1, with a warning', any('schemaVersion 1' in w for w in old_warnings))
check('a report in the current format gives no schemaVersion warning', not any('schemaVersion' in w for w in stamped_warnings))
rejects('a schemaVersion newer than build.py', lambda r: r.update(schemaVersion=build.SCHEMA_VERSION + 1))
rejects('a schemaVersion that is not a positive integer', lambda r: r.update(schemaVersion='two'))

artifact = build.make_html(report, template, artifact=True)
check('artifact starts with the title', artifact.startswith('<title>Docs site migration</title>'))
check('artifact has no skeleton, charset or viewport', not re.search(r'(?i)<!doctype|<html[\s>]|<head[\s>]|</head>|<body[\s>]|</body>|</html>|charset|name="viewport"', artifact))
check('artifact keeps the viewport-fit meta right after the title', artifact.startswith('<title>Docs site migration</title>\n<meta name="claude:viewport-fit-sides" content="cover">'))
check('plain page has charset, viewport, html lang and body', all(t in page for t in ('<html lang="en">', '<meta charset="UTF-8">', 'name="viewport"', '<head>', '<body>')) and 'claude:viewport-fit-sides' not in page)
def in_order(text, tokens):
    positions = [text.find(t) for t in tokens]
    return -1 not in positions and positions == sorted(positions)
parts = ['<title>', 'type="importmap"', 'globalThis.wakariyasuPage', 'id="data"', "import '@wakariyasu/session-status'", '<div id="app"']
esm = f'https://cdn.jsdelivr.net/npm/@wakariyasu/session-status@{build.PACKAGE_VERSION}/+esm'
check('the artifact imports the pinned +esm module, without an import map',
      recorded['artifact']['entry'] == esm and esm in recorded['artifact']['integrity'] and 'type="importmap"' not in artifact
      and artifact.count(f'<script type="module" src="{esm}" integrity="{recorded["artifact"]["integrity"][esm]}"></script>') == 1)
words_url = recorded['imports']['@wakariyasu/session-status/lang/'] + 'en.js'
check('the artifact preloads every other module and the words module with their hashes',
      dict(re.findall(r'<link rel="modulepreload" href="([^"]+)" integrity="([^"]+)">', artifact))
      == {**{u: d for u, d in recorded['artifact']['integrity'].items() if u != esm}, words_url: recorded['integrity'][words_url]})
artifact_globals = json.loads(re.search(r'<script>globalThis.wakariyasuPage = (.*?)</script>', artifact, re.S).group(1))
check('the artifact carries only the changed words and imports the words module by its pinned URL',
      'pack' not in artifact_globals and artifact_globals['labels'] == {} and f"import words from '{words_url}'" in artifact)
check('artifact parts are in order', in_order(artifact, ['<title>', 'rel="modulepreload"', 'globalThis.wakariyasuPage', 'id="data"', 'import words from', f'src="{esm}"', '<div id="app"']))
check('plain page parts are in order', in_order(page, ['<!DOCTYPE html>', '<head>', *parts[:-1], '</head>', '<body>', parts[-1], '</body>', '</html>']))
check('the app element carries lang', '<div id="app" lang="en"></div>' in artifact)
dev = build.make_html(report, template, dev_package='http://127.0.0.1:8000/packages/')
dev_map = json.loads(re.search(r'<script type="importmap">(.*?)</script>', dev, re.S).group(1))
check('a page for a local build resolves the packages to the local builds, without hashes',
      dev_map['imports']['@wakariyasu/session-status'] == 'http://127.0.0.1:8000/packages/session-status/dist/index.js'
      and dev_map['imports']['@wakariyasu/copy-selection'] == 'http://127.0.0.1:8000/packages/copy-selection/dist/index.js'
      and 'integrity' not in dev_map and 'cdn.jsdelivr.net/npm/@wakariyasu' not in dev)
check('a page for a local build resolves the other names as the published page does',
      {k: v for k, v in dev_map['imports'].items() if not k.startswith('@wakariyasu/')} == {k: v for k, v in recorded['imports'].items() if not k.startswith('@wakariyasu/')})
version = json.loads((ROOT / 'packages' / 'session-status' / 'package.json').read_text(encoding='utf-8'))['version']
check('build.py names the version of packages/session-status', build.PACKAGE_VERSION == version)

tricky = json.loads(json.dumps(report))
tricky['title'] = 'A & B <c>'
tricky['goal'] = '</script><script>alert(1)</script>'
plain_scripts = build.make_html(report, template).count('</script>')
page = build.make_html(tricky, template)
check('title is escaped', '<title>A &amp; B &lt;c&gt;</title>' in page)
check('data cannot close the script element', '</script><script>alert' not in page and page.count('</script>') == plain_scripts)

rejects('an unknown state', lambda r: r['tasks'][0].update(state='doing'))
rejects('an unknown key', lambda r: r.update(summary='x'))
rejects('a labels key in the report', lambda r: r.update(labels={'copy': 'x'}))
rejects('a duplicate decision number', lambda r: r['decisions'][1].update(number=1))
rejects('a duplicate option letter', lambda r: r['decisions'][0]['options'][1].update(letter='A'))
import loose  # noqa: E402

LOOSE = """// a report written loosely
{'title': 'Loose', language: 'ja', "goals": "Ship", "status": {"終わったこと": ["Fixed A"], "next": "B"},
 "tasks": [{"name": "Fix", "status": "完了", "note": ["x", "y"], "owner": "me"}, {"task": "Ask", "state": "判断待ち", "decision": "1"},],
 "steps": [{"title": "Plan", "status": "done", "description": "Long"}, {"step": "Build", "state": "Review"}],
 "questions": [{"question": "Which?", "choices": {"a": "One", "b": {"text": "Two", "recommended": "yes"}}}],
 "risks": ["Time"], }"""
loose_warnings = []
loosely = loose.normalize(loose.parse(LOOSE, loose_warnings), loose_warnings)
try:
    build.validate(loosely)
    check('reads a loosely written report', True)
except build.ReportError as error:
    check('reads a loosely written report: ' + str(error), False)
check('maps other names of keys and states', loosely['goal'] == 'Ship' and loosely['tasks'][0]['state'] == 'done' and loosely['tasks'][1]['decision'] == 1)
check('reads an object of status kinds, in a pack\'s words', loosely['status'][0] == {'kind': 'done', 'text': 'Fixed A'})
check('reads a list of steps as one process, and an unknown state as a state of its own', loosely['processes'][0]['steps'][1]['state'] == {'emoji': '🔹', 'label': 'Review'})
check('puts the recommended option first and numbers the decision', loosely['decisions'][0]['number'] == 1 and loosely['decisions'][0]['options'][0]['letter'] == 'B')
check('shows unknown keys as extra sections', {('decisions', 'risks'), ('tasks', 'owner')} <= {(x['after'], x['heading']) for x in loosely['sections']})
check('warns about each loose reading', any('"goals" as "goal"' in w for w in loose_warnings) and any('not strict JSON' in w for w in loose_warnings))
strict_warnings = []
loose.normalize(report, strict_warnings)
check('gives no warning for a report in the expected shape', strict_warnings == [])
for name, change in (('a task without a state', lambda r: r['tasks'][0].pop('state')),
                     ('a decision number used twice', lambda r: r['decisions'].append({**r['decisions'][0]}))):
    broken = json.loads(json.dumps(report))
    change(broken)
    try:
        build.make_html(broken, template)
        check('still stops on ' + name, False)
    except build.ReportError:
        check('still stops on ' + name, True)

rejects('two recommended options', lambda r: r['decisions'][0]['options'][1].update(recommended=True))
rejects('a recommended option that is not first', lambda r: (r['decisions'][0]['options'][0].pop('recommended'), r['decisions'][0]['options'][1].update(recommended=True)))
rejects('a task that points to a missing decision', lambda r: r['tasks'][3].update(decision=9))
rejects('a decision on a task in another state', lambda r: r['tasks'][0].update(decision=1))
rejects('a missing title', lambda r: r.pop('title'))

STATUS_ITEMS = [{'kind': 'done', 'category': 'Docs', 'text': 'Exported.'}, {'kind': 'next', 'text': 'Deploy.'}]
grouped = json.loads(json.dumps(report))
grouped['tasks'][0]['category'] = 'Docs'
grouped['decisions'][0]['category'] = 'Docs'
grouped['status'] = STATUS_ITEMS
try:
    build.validate(grouped)
    check('accepts categories and a status list', True)
except build.ReportError:
    check('accepts categories and a status list', False)
rejects('a status list item of an unknown kind', lambda r: r.update(status=[{'kind': 'later', 'text': 'x'}]))
rejects('an empty status list', lambda r: r.update(status=[]))
rejects('a status list item without text', lambda r: r.update(status=[{'kind': 'done'}]))
rejects('an empty category on a task', lambda r: r['tasks'][0].update(category=''))
rejects('a category that is not a string on a decision', lambda r: r['decisions'][0].update(category=3))
PROCESSES = [{'category': 'Docs', 'steps': [{'step': 'Draft', 'state': 'done', 'notes': 'Two reviews', 'detail': 'Reviewed twice.\n\n1. **First** pass\n2. Second pass'}, {'step': 'Publish', 'state': {'emoji': '🔒', 'label': 'Locked'}}]},
             {'steps': [{'step': 'Deploy', 'state': 'not_started'}]}]
with_processes = {**json.loads(json.dumps(report)), 'processes': PROCESSES}
try:
    build.validate(with_processes)
    check('accepts processes, with and without a category', True)
except build.ReportError:
    check('accepts processes, with and without a category', False)
rejects('a process without steps', lambda r: r.update(processes=[{'category': 'Docs', 'steps': []}]))
rejects('a process step without a name', lambda r: r.update(processes=[{'steps': [{'state': 'done'}]}]))
rejects('a process step of an unknown state', lambda r: r.update(processes=[{'steps': [{'step': 'x', 'state': 'later'}]}]))
rejects('a process step detail that is not text', lambda r: r.update(processes=[{'steps': [{'step': 'x', 'state': 'done', 'detail': ['a']}]}]))
rejects('an unknown key in a process step', lambda r: r.update(processes=[{'steps': [{'step': 'x', 'state': 'done', 'decision': 1}]}]))
rejects('an unknown key in a process', lambda r: r.update(processes=[{'name': 'x', 'steps': [{'step': 'x', 'state': 'done'}]}]))
try:
    build.validate({**json.loads(json.dumps(report)), 'sections': [{'after': 'start', 'heading': 'Context', 'text': 'x'}, {'after': 'tasks', 'heading': 'Risks', 'text': 'y'}]})
    check('accepts sections of the agent between the fixed sections', True)
except build.ReportError:
    check('accepts sections of the agent between the fixed sections', False)
rejects('a section after an unknown place', lambda r: r.update(sections=[{'after': 'summary', 'heading': 'x', 'text': 'y'}]))
rejects('a section without a heading', lambda r: r.update(sections=[{'after': 'goal', 'text': 'y'}]))
rejects('a section without text', lambda r: r.update(sections=[{'after': 'goal', 'heading': 'x'}]))
rejects('an unknown key in a status list item', lambda r: r.update(status=[{'kind': 'done', 'text': 'x', 'when': 'now'}]))

ja = labels_module.read(ROOT / 'skills' / 'session-status' / 'lang' / 'ja' / 'labels.json')
check('the ja labels cover every word', set(ja) == set(labels))
for key in labels:
    if key not in ('dayFormat', 'monthDay'):
        check(f'ja label {key} keeps its placeholders', set(re.findall(r'\{\w+\}', ja[key])) == set(re.findall(r'\{\w+\}', labels[key])))
labels_module.check(ja, complete=True)
japanese = {**json.loads(json.dumps(report)), 'lang': 'ja'}
page_ja = build.make_html(japanese, template, labels_module.resolve('ja', None, 'build.py'))
def page_globals(page):
    return json.loads(re.search(r'<script>globalThis.wakariyasuPage = (.*?)</script>', page, re.S).group(1))
check('the ja page loads the ja words from the package', page_globals(page_ja) == {'lang': 'ja', 'labels': {}, 'pack': 'ja'})
check('the English page loads the English words from the package', page_globals(build.make_html(report, template))['pack'] == 'en')
changed = build.make_html(japanese, template, labels_module.resolve('ja', {'copy': 'コピーする'}, 'build.py'))
check('a word changed with --labels is carried by the page', page_globals(changed)['labels'] == {'copy': 'コピーする'})
without_pack = build.make_html({**json.loads(json.dumps(report)), 'lang': 'fr'}, template, {**labels, 'copy': 'Copier'})
check('a language without a pack carries every word and no module', 'pack' not in page_globals(without_pack) and page_globals(without_pack)['labels']['copy'] == 'Copier' and len(page_globals(without_pack)['labels']) == len(labels))
check('no page carries a URL in wakariyasuPage', not any('http' in json.dumps(page_globals(p)) for p in (page, page_ja, changed, without_pack)))


def stops(name, call, message):
    try:
        call()
    except labels_module.LabelsError as error:
        check(name, message in str(error))
    else:
        check(name, False)


stops('no pack and no file stops with the command that starts the file', lambda: labels_module.resolve('fr', None, 'build.py'), 'no labels for fr; run `build.py --init fr -o <file>`')
stops('a path is not a language code', lambda: labels_module.resolve('../x', None, 'build.py'), 'not a language code')
stops('an unknown key', lambda: labels_module.resolve('ja', {'nope': 'x'}, 'build.py'), 'unknown label keys: nope')
stops('a dropped placeholder', lambda: labels_module.resolve('ja', {'progress': '回答済み'}, 'build.py'), 'must keep the placeholders')
stops('a missing key for a language without a pack', lambda: labels_module.resolve('fr', {'goal': 'But'}, 'build.py'), 'missing label keys')
check('a word over the ja pack changes one word', labels_module.resolve('ja', {'copy': 'X'}, 'build.py')['copy'] == 'X' and labels_module.resolve('ja', {'copy': 'X'}, 'build.py')['goal'] == ja['goal'])

with tempfile.TemporaryDirectory(prefix='status-labels-') as folder:
    file = Path(folder) / 'fr.json'
    run = lambda *args, **kw: subprocess.run([sys.executable, '-B', *map(str, args)], capture_output=True, text=True, **kw)
    started = run(SCRIPTS / 'build.py', '--init', 'fr', '-o', file)
    check('--init writes the English words', started.returncode == 0 and json.loads(file.read_text(encoding='utf-8')) == labels)
    translated = {key: value.replace('Current goal', 'Objectif actuel') for key, value in labels.items()}
    file.write_text(json.dumps(translated, ensure_ascii=False), encoding='utf-8')
    report_file = Path(folder) / 'report.json'
    report_file.write_text(json.dumps({**report, 'lang': 'fr'}), encoding='utf-8')
    built = run(SCRIPTS / 'build.py', report_file, '-o', '-', '--labels', file)
    check('build.py takes the words of a language without a pack from --labels', built.returncode == 0 and 'Objectif actuel' in built.stdout)
    refused = run(SCRIPTS / 'build.py', report_file, '-o', '-')
    check('build.py stops for a language without a pack and names the command', refused.returncode == 2 and '--init fr' in refused.stderr and 'Traceback' not in refused.stderr)
    shown = run(SCRIPTS / 'skeleton.py', '--lang', 'fr', '--labels', file)
    check('skeleton.py prints the words of --labels', shown.returncode == 0 and '## Objectif actuel' in shown.stdout)
    refused = run(SCRIPTS / 'skeleton.py', '--lang', 'fr')
    check('skeleton.py stops for a language without a pack', refused.returncode == 2 and 'skeleton.py --init fr' in refused.stderr)
    file.write_text(json.dumps({**translated, 'progress': 'x'}), encoding='utf-8')
    check('build.py rejects a dropped placeholder', run(SCRIPTS / 'build.py', report_file, '-o', '-', '--labels', file).returncode == 2)

for code in ('en', 'ja'):
    shipped = (ROOT / 'skills' / 'session-status' / 'lang' / code / 'reply-template.md').read_text(encoding='utf-8')
    check(f'reply-template.md of {code} is what skeleton.py prints', shipped == skeleton.render(labels_module.resolve(code, None, 'skeleton.py')))
check('the ja skeleton has the ja state words', '🙋 判断待ち（1）' in skeleton.render(ja) and '## 現在のゴール' in skeleton.render(ja))
check('the skeleton prints the state words once each', all(skeleton.render(labels).count(f'{e} {labels[k]}') == 1 for e, k in skeleton.STATES))

sys.exit(1 if failures else 0)
