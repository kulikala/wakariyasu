#!/usr/bin/env python3
"""Build the session-status page from a JSON report. Uses only the Python standard library."""
import argparse
from datetime import datetime
import html
import json
from pathlib import Path
import re
import sys

sys.dont_write_bytecode = True
import labels as labels_module  # noqa: E402
import loose  # noqa: E402

HERE = Path(__file__).resolve().parent
# The places an agent's own section can go: after the start of the page, or after a fixed section, in page order.
SECTION_PLACES = ('start', 'goal', 'instruction', 'status', 'processes', 'tasks', 'decisions')
STATES = ('done', 'in_progress', 'waiting_process', 'waiting_decision', 'not_started', 'problem', 'cancelled')
# The package that renders the page, loaded from jsDelivr. The version is kept equal to packages/session-status/package.json
# (dev/test checks it), so the page loads the code that matches this build.py. The package carries the words of each
# language with a pack as the module dist/lang/<code>.js, and the page imports the module of its language by name.
PACKAGE = '@wakariyasu/session-status'
# The library versions of a release, in package.json of this skill (dev/build copies it from shared/package.json).
PINNED = json.loads(Path(__file__).resolve().parent.parent.joinpath('package.json').read_text(encoding='utf-8'))['dependencies']
PACKAGE_VERSION = PINNED[PACKAGE]
CDN = 'https://cdn.jsdelivr.net/npm/'
# import-map.json, written by dev/pin-page-scripts.py after the package is published, holds what the page loads: for a
# page opened as a file, the import map (the file each name resolves to, and the hash of every file); for an artifact,
# the package's jsDelivr +esm module and the hash of every module it can load. An artifact cannot use an import map: the
# host loads its own modules before the page, and some browsers (Firefox) then refuse the page's import map.
IMPORT_MAP = HERE / 'import-map.json'
LOCAL_PACKAGES = HERE.parents[2] / 'packages'
TEXT_FIELDS = ('goal', 'instruction')
# The version of the report format. Raise it, and the number in references/status-page.md, whenever a key of the report
# is added, removed or changes meaning, so that a stored report tells which format it was written in. A report without
# schemaVersion is read as version 1, the format in which the agent wrote the time as asOf.
SCHEMA_VERSION = 2
# asOf is deprecated: make_html replaces it with the time of the build. It stays accepted so older reports still build.
TOP_KEYS = {'schemaVersion', 'title', 'lang', 'asOf', *TEXT_FIELDS, 'status', 'tasks', 'processes', 'sections', 'decisions'}
STATUS_KINDS = ('done', 'running', 'blocked', 'next')
LETTER = re.compile(r'^[A-Za-z0-9]{1,3}$')


class ReportError(ValueError):
    pass


def page_imports(dependencies, package_url, copy_selection_url, link_card_url):
    """The names the package imports, each resolved to a file of the exact version in its package.json dependencies.

    The package, copy-selection and link-card resolve to the given folders (on jsDelivr, or local builds).
    """
    return {
        PACKAGE: package_url + 'dist/index.js',
        f'{PACKAGE}/lang/': package_url + 'dist/lang/',
        '@wakariyasu/copy-selection': copy_selection_url + 'dist/index.js',
        '@wakariyasu/link-card': link_card_url + 'dist/index.js',
        'vue': f"{CDN}vue@{dependencies['vue']}/dist/vue.runtime.esm-browser.prod.js",
        'lucide/dist/esm/icons/': f"{CDN}lucide@{dependencies['lucide']}/dist/esm/icons/",
    }


def text(value, where, required=False):
    if value is None and not required:
        return
    if not isinstance(value, str) or (required and not value.strip()):
        raise ReportError(f'{where} must be a non-empty string' if required else f'{where} must be a string')


def check_state(state, where):
    if isinstance(state, dict):
        if set(state) != {'emoji', 'label'}:
            raise ReportError(f'{where}.state must have exactly "emoji" and "label"')
        text(state['emoji'], f'{where}.state.emoji', required=True)
        text(state['label'], f'{where}.state.label', required=True)
    elif state not in STATES:
        raise ReportError(f'{where}.state must be one of {", ".join(STATES)}, or {{"emoji": ..., "label": ...}}')


def validate(report):
    if not isinstance(report, dict):
        raise ReportError('the report must be a JSON object')
    unknown = set(report) - TOP_KEYS
    if unknown:
        raise ReportError(f'unknown keys: {", ".join(sorted(unknown))}')
    version = report.get('schemaVersion', 1)
    if not isinstance(version, int) or isinstance(version, bool) or version < 1:
        raise ReportError(f'schemaVersion must be a positive integer, {SCHEMA_VERSION} for this build.py')
    if version > SCHEMA_VERSION:
        raise ReportError(f'schemaVersion {version} is newer than this build.py reads ({SCHEMA_VERSION}); update the plugin')
    text(report.get('title'), 'title', required=True)
    for key in ('lang', 'asOf', *TEXT_FIELDS):
        text(report.get(key), key)

    status = report.get('status')
    if isinstance(status, list):
        if not status:
            raise ReportError('status must be a string or a non-empty list')
        for i, s in enumerate(status):
            where = f'status[{i}]'
            if not isinstance(s, dict):
                raise ReportError(f'{where} must be an object')
            unknown = set(s) - {'kind', 'text', 'category'}
            if unknown:
                raise ReportError(f'{where}: unknown keys: {", ".join(sorted(unknown))}')
            if s.get('kind') not in STATUS_KINDS:
                raise ReportError(f'{where}.kind must be one of {", ".join(STATUS_KINDS)}')
            text(s.get('text'), f'{where}.text', required=True)
            text(s.get('category'), f'{where}.category', required='category' in s)
    else:
        text(status, 'status')

    decisions = report.get('decisions', [])
    if not isinstance(decisions, list):
        raise ReportError('decisions must be a list')
    numbers = set()
    for i, d in enumerate(decisions):
        where = f'decisions[{i}]'
        if not isinstance(d, dict):
            raise ReportError(f'{where} must be an object')
        unknown = set(d) - {'number', 'category', 'question', 'context', 'options'}
        if unknown:
            raise ReportError(f'{where}: unknown keys: {", ".join(sorted(unknown))}')
        number = d.get('number')
        if not isinstance(number, int) or isinstance(number, bool) or number < 1:
            raise ReportError(f'{where}.number must be a positive integer')
        if number in numbers:
            raise ReportError(f'decision number {number} is used twice')
        numbers.add(number)
        text(d.get('question'), f'{where}.question', required=True)
        text(d.get('context'), f'{where}.context')
        text(d.get('category'), f'{where}.category', required='category' in d)
        options = d.get('options', [])
        if not isinstance(options, list):
            raise ReportError(f'{where}.options must be a list')
        letters = set()
        recommended = 0
        for j, o in enumerate(options):
            ow = f'{where}.options[{j}]'
            if not isinstance(o, dict):
                raise ReportError(f'{ow} must be an object')
            unknown = set(o) - {'letter', 'label', 'text', 'recommended'}
            if unknown:
                raise ReportError(f'{ow}: unknown keys: {", ".join(sorted(unknown))}')
            letter = o.get('letter')
            if not isinstance(letter, str) or not LETTER.match(letter):
                raise ReportError(f'{ow}.letter must be 1 to 3 letters or digits, such as "A" or "Y"')
            if letter in letters:
                raise ReportError(f'{where}: option letter {letter} is used twice')
            letters.add(letter)
            text(o.get('label'), f'{ow}.label')
            text(o.get('text'), f'{ow}.text', required=True)
            if not isinstance(o.get('recommended', False), bool):
                raise ReportError(f'{ow}.recommended must be true or false')
            recommended += o.get('recommended', False)
        if recommended > 1:
            raise ReportError(f'{where}: only one option can be recommended')
        if recommended and not options[0].get('recommended'):
            raise ReportError(f'{where}: the recommended option must come first')

    processes = report.get('processes', [])
    if not isinstance(processes, list):
        raise ReportError('processes must be a list')
    for i, p in enumerate(processes):
        where = f'processes[{i}]'
        if not isinstance(p, dict):
            raise ReportError(f'{where} must be an object')
        unknown = set(p) - {'category', 'steps'}
        if unknown:
            raise ReportError(f'{where}: unknown keys: {", ".join(sorted(unknown))}')
        text(p.get('category'), f'{where}.category', required='category' in p)
        steps = p.get('steps')
        if not isinstance(steps, list) or not steps:
            raise ReportError(f'{where}.steps must be a non-empty list')
        for j, step in enumerate(steps):
            sw = f'{where}.steps[{j}]'
            if not isinstance(step, dict):
                raise ReportError(f'{sw} must be an object')
            unknown = set(step) - {'step', 'state', 'notes', 'detail'}
            if unknown:
                raise ReportError(f'{sw}: unknown keys: {", ".join(sorted(unknown))}')
            text(step.get('step'), f'{sw}.step', required=True)
            text(step.get('notes'), f'{sw}.notes')
            text(step.get('detail'), f'{sw}.detail')
            check_state(step.get('state'), sw)

    sections = report.get('sections', [])
    if not isinstance(sections, list):
        raise ReportError('sections must be a list')
    for i, x in enumerate(sections):
        where = f'sections[{i}]'
        if not isinstance(x, dict):
            raise ReportError(f'{where} must be an object')
        unknown = set(x) - {'after', 'heading', 'text'}
        if unknown:
            raise ReportError(f'{where}: unknown keys: {", ".join(sorted(unknown))}')
        if x.get('after') not in SECTION_PLACES:
            raise ReportError(f'{where}.after must be one of {", ".join(SECTION_PLACES)}')
        text(x.get('heading'), f'{where}.heading', required=True)
        text(x.get('text'), f'{where}.text', required=True)

    tasks = report.get('tasks', [])
    if not isinstance(tasks, list):
        raise ReportError('tasks must be a list')
    for i, t in enumerate(tasks):
        where = f'tasks[{i}]'
        if not isinstance(t, dict):
            raise ReportError(f'{where} must be an object')
        unknown = set(t) - {'task', 'category', 'state', 'notes', 'decision'}
        if unknown:
            raise ReportError(f'{where}: unknown keys: {", ".join(sorted(unknown))}')
        text(t.get('task'), f'{where}.task', required=True)
        text(t.get('notes'), f'{where}.notes')
        text(t.get('category'), f'{where}.category', required='category' in t)
        state = t.get('state')
        check_state(state, where)
        decision = t.get('decision')
        if decision is not None:
            if decision not in numbers:
                raise ReportError(f'{where}.decision {decision!r} is not the number of a decision in this report')
            if state != 'waiting_decision':
                raise ReportError(f'{where}.decision is only for the state waiting_decision')
    return report


def safe_json(value):
    """JSON that cannot close the script element it sits in or start markup inside it."""
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('&', '\\u0026').replace('<', '\\u003c').replace('>', '\\u003e')


def build_time(now=None):
    """The time of the build in the machine's local time, as the page shows it after "as of"."""
    return (now or datetime.now().astimezone()).strftime('%Y-%m-%d %H:%M')


def make_html(report, template, labels=None, artifact=False, dev_package=None, warnings=None, now=None):
    """Build the page. labels is the complete set of words for the report's language (default: English).

    dev_package is a URL prefix that serves the repository's packages/ folder; the page then loads the local builds of
    the package and of @wakariyasu/copy-selection and @wakariyasu/link-card instead of the published version.
    The report is first read loosely (see loose.py); warnings, a list, gets a message for each change of the reading.
    asOf is always the time of the build (now, a datetime, for tests), because the time an agent writes is often not
    the current time; an asOf in the report is replaced with a warning.
    """
    labels = labels or labels_module.english()
    warnings = [] if warnings is None else warnings
    report = validate(loose.normalize(report, warnings))
    if report.get('schemaVersion') != SCHEMA_VERSION:
        warnings.append(f'read a report of schemaVersion {report.get("schemaVersion", 1)} as version {SCHEMA_VERSION}; '
                        f'write "schemaVersion": {SCHEMA_VERSION}')
    # The page's data is in the current format, whatever the version of the report.
    report['schemaVersion'] = SCHEMA_VERSION
    given, report['asOf'] = report.get('asOf'), build_time(now)
    if given is not None and given != report['asOf']:
        warnings.append(f'asOf is deprecated: "{given}" was replaced with the time of the build, {report["asOf"]}; leave asOf out')
    for marker in ('<!--__BODY__-->', '<!--__IMPORTMAP__-->', '<!--__PACKED__-->', '__LANG__', '__TITLE__'):
        if template.count(marker) != 1:
            raise ReportError(f'the template must contain {marker} exactly once')
    lang = report.get('lang') or 'en'
    pack = labels_module.pack_code(lang)
    page_globals = {'lang': lang, 'labels': labels}
    # An artifact page imports the package's +esm module, which cannot resolve the name of the words module; a module
    # script of the page imports it by its pinned URL and hands the words to the package.
    preload = artifact and not dev_package
    if pack:
        # The page loads the pack's words and carries only the words that --labels changed.
        base = labels_module.read(labels_module.LANG_DIR / pack / 'labels.json')
        page_globals['labels'] = {key: value for key, value in labels.items() if base.get(key) != value}
        if not preload:
            page_globals['pack'] = pack
    packed = (f'<script>globalThis.wakariyasuPage = {safe_json(page_globals)}</script>\n'
              f'<script type="application/json" id="data">{safe_json(report)}</script>\n')
    template = template.replace('__TITLE__', html.escape(report['title']))
    if dev_package:
        base = dev_package.rstrip('/') + '/'
        dependencies = json.loads((LOCAL_PACKAGES / 'session-status' / 'package.json').read_text(encoding='utf-8'))['dependencies']
        modules = {'imports': page_imports(dependencies, base + 'session-status/', base + 'copy-selection/', base + 'link-card/')}
    elif preload:
        recorded = recorded_modules()
        modules = {**recorded['artifact'], 'handover': handover(recorded, pack)}
    else:
        modules = {key: recorded_modules()[key] for key in ('imports', 'integrity')}
    before, after = assemble(template, lang, artifact, modules).split('<!--__PACKED__-->\n')
    # The report goes in last, so no replacement can touch it.
    return before + packed + after



def recorded_modules():
    """The contents of import-map.json, checked against the version this build.py names."""
    recorded = json.loads(IMPORT_MAP.read_text(encoding='utf-8'))
    if recorded.get('version') != PACKAGE_VERSION or 'artifact' not in recorded:
        raise ValueError(f'{IMPORT_MAP.name} is not for version {PACKAGE_VERSION}; run dev/pin-page-scripts.py')
    return recorded


def handover(recorded, pack):
    """For an artifact page: the words module, a URL with its hash from import-map.json, and the module script that
    imports it and hands the words to the package."""
    if not pack:
        return {'integrity': {}, 'script': ''}
    url = recorded['imports'][f'{PACKAGE}/lang/'] + f'{pack}.js'
    script = (f"<script type=\"module\">\nimport words from '{url}'\nconst page = globalThis.wakariyasuPage\n"
              "page.labels = { ...words, ...page.labels }\n</script>\n")
    return {'integrity': {url: recorded['integrity'][url]}, 'script': script}


def module_tags(head, modules):
    """Put the page's modules into the template's head: an import map, or for an artifact (modules with 'entry') a
    modulepreload link with the hash of each module and the +esm module in place of the package's name."""
    if not modules:
        return head.replace('<!--__IMPORTMAP__-->\n', '')
    if 'entry' not in modules:
        return head.replace('<!--__IMPORTMAP__-->\n', '<script type="importmap">\n' + json.dumps(modules, indent=2) + '\n</script>\n')
    # The browser keeps one copy of each module, so a module that the preload fetched with its hash is the one the
    # imports receive. Chromium then refuses the page when a file does not match; Firefox loads such a file again without
    # the hash, so there only the +esm module itself, loaded by a script element with its hash, is always checked.
    entry = modules['entry']
    preloads = {**modules['integrity'], **modules['handover']['integrity']}
    links = ''.join(f'<link rel="modulepreload" href="{html.escape(url)}" integrity="{digest}">\n'
                    for url, digest in preloads.items() if url != entry)
    statement = f"<script type=\"module\">import '{PACKAGE}'</script>"
    if head.count(statement) != 1:
        raise ValueError(f'The template must import {PACKAGE} exactly once')
    # Module scripts run in the order of the page, so the handover runs before the package.
    script = (modules['handover']['script']
              + f'<script type="module" src="{html.escape(entry)}" integrity="{modules["integrity"][entry]}"></script>')
    return head.replace('<!--__IMPORTMAP__-->\n', links).replace(statement, script)


def assemble(template, lang, artifact, modules=None):
    """Put the template's parts into the shape of the destination.

    The template holds the head parts (title, module marker, data marker, the package's module script), the marker
    <!--__BODY__-->, and the body part (#app). A destination that wraps pages in its own document skeleton gets the
    parts alone, starting with the title and the viewport-fit meta. A plain HTML file gets a complete document.
    """
    head, body = template.split('<!--__BODY__-->')
    body = body.replace('__LANG__', html.escape(lang, quote=True)).lstrip('\n')
    head = module_tags(head, modules)
    if artifact:
        title, rest = head.split('</title>\n', 1)
        return title + '</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n' + rest + body
    return ('<!DOCTYPE html>\n' + f'<html lang="{html.escape(lang, quote=True)}">\n<head>\n'
            '<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">\n'
            + head + '</head>\n<body>\n' + body + '</body>\n</html>\n')


def main(argv=None):
    parser = argparse.ArgumentParser(description='Build the session-status page from a JSON report.')
    parser.add_argument('report', nargs='?', help='the JSON report; - reads standard input')
    parser.add_argument('-o', '--output', help='the HTML output path; - writes to standard output')
    parser.add_argument('--artifact', action='store_true', help='leave out the DOCTYPE, html, head and body tags (for hosts such as Claude artifacts that add them)')
    parser.add_argument('--labels', metavar='FILE', help='a JSON file of the page words: every word for a language that has no pack in lang/, or single words that replace the pack\'s')
    parser.add_argument('--init', metavar='CODE', help='write the English words to translate for this language (with -o), then stop')
    parser.add_argument('--check', action='store_true', help='only validate the report')
    parser.add_argument('--template', type=Path, default=HERE / 'template.html', help='the page template')
    parser.add_argument('--dev-package', metavar='URL', help='for developing the package: a URL that serves the repository\'s packages/ folder; the page loads the local builds instead of the published version')
    args = parser.parse_args(argv)
    if args.init:
        if not args.output:
            parser.error('--init needs -o FILE')
        try:
            Path(args.output).expanduser().write_text(labels_module.init_text(), encoding='utf-8')
        except OSError as error:
            print(f'build.py: {error}', file=sys.stderr)
            return 2
        return 0
    if not args.report:
        parser.error('give the report, or --init CODE -o FILE')
    if not args.check and not args.output:
        parser.error('give -o/--output, or --check')
    try:
        raw = sys.stdin.read() if args.report == '-' else Path(args.report).read_text(encoding='utf-8')
        warnings = []
        report = loose.normalize(loose.parse(raw, warnings), warnings)
        template = args.template.read_text(encoding='utf-8')
        lang = report.get('lang') if isinstance(report, dict) and isinstance(report.get('lang'), str) else None
        labels = labels_module.resolve(lang, labels_module.read(args.labels) if args.labels else None, 'build.py')
        if args.check:
            validate(report)
        else:
            # make_html reads the report loosely again; keep only the warnings that reading adds (asOf).
            more = []
            page = make_html(report, template, labels, args.artifact, args.dev_package, more)
            warnings += [w for w in more if w not in warnings]
    except (OSError, json.JSONDecodeError, ReportError, labels_module.LabelsError) as error:
        print(f'build.py: {error}', file=sys.stderr)
        return 2
    for warning in warnings:
        print(f'build.py: warning: {warning}', file=sys.stderr)
    if args.check:
        print('ok')
        return 0
    if args.output == '-':
        sys.stdout.write(page)
    else:
        Path(args.output).write_text(page, encoding='utf-8')
    return 0


if __name__ == '__main__':
    sys.exit(main())
