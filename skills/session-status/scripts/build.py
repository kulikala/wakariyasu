#!/usr/bin/env python3
"""Build the session-status page from a JSON report. Uses only the Python standard library."""
import argparse
import html
import json
from pathlib import Path
import re
import sys

sys.dont_write_bytecode = True
import labels as labels_module  # noqa: E402

HERE = Path(__file__).resolve().parent
STATES = ('done', 'in_progress', 'waiting_process', 'waiting_decision', 'not_started', 'problem', 'cancelled')
# The package that renders the page, loaded from jsDelivr. The version is kept equal to packages/session-status/package.json
# (dev/test checks it), so the page loads the code that matches this build.py.
PACKAGE = '@wakariyasu/session-status'
# The library versions of a release, in package.json of this skill (dev/build copies it from shared/package.json).
PINNED = json.loads(Path(__file__).resolve().parent.parent.joinpath('package.json').read_text(encoding='utf-8'))['dependencies']
PACKAGE_VERSION = PINNED[PACKAGE]
# The package carries the words of each language with a pack as dist/lang-<code>.json (copied from lang/<code>/labels.json
# when it is built); the page loads that file from jsDelivr instead of carrying the words.
CDN = 'https://cdn.jsdelivr.net/npm/'
# Libraries the package imports, for a page that loads the package from a local build (--dev-package) through an import map.
DEV_LIBRARIES = {
    'vue': CDN + 'vue@3/+esm',
    'lucide/dist/esm/icons/': CDN + 'lucide@1/dist/esm/icons/',
}
TEXT_FIELDS = ('goal', 'instruction')
TOP_KEYS = {'title', 'lang', 'asOf', *TEXT_FIELDS, 'status', 'tasks', 'decisions'}
STATUS_KINDS = ('done', 'running', 'blocked', 'next')
LETTER = re.compile(r'^[A-Za-z0-9]{1,3}$')


class ReportError(ValueError):
    pass


def text(value, where, required=False):
    if value is None and not required:
        return
    if not isinstance(value, str) or (required and not value.strip()):
        raise ReportError(f'{where} must be a non-empty string' if required else f'{where} must be a string')


def validate(report):
    if not isinstance(report, dict):
        raise ReportError('the report must be a JSON object')
    unknown = set(report) - TOP_KEYS
    if unknown:
        raise ReportError(f'unknown keys: {", ".join(sorted(unknown))}')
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
        if isinstance(state, dict):
            if set(state) != {'emoji', 'label'}:
                raise ReportError(f'{where}.state must have exactly "emoji" and "label"')
            text(state['emoji'], f'{where}.state.emoji', required=True)
            text(state['label'], f'{where}.state.label', required=True)
        elif state not in STATES:
            raise ReportError(f'{where}.state must be one of {", ".join(STATES)}, or {{"emoji": ..., "label": ...}}')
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


def make_html(report, template, labels=None, artifact=False, dev_package=None):
    """Build the page. labels is the complete set of words for the report's language (default: English).

    dev_package is a URL prefix that serves the repository's packages/ folder; the page then loads the local builds of
    the package and of @wakariyasu/copy-selection and @wakariyasu/link-card instead of the published version.
    """
    labels = labels or labels_module.english()
    validate(report)
    for marker in ('<!--__BODY__-->', '<!--__IMPORTMAP__-->', '<!--__PACKED__-->', '__LANG__', '__TITLE__', '__VERSION__'):
        if template.count(marker) != 1:
            raise ReportError(f'the template must contain {marker} exactly once')
    lang = report.get('lang') or 'en'
    pack = labels_module.pack_code(lang)
    page_globals = {'lang': lang, 'labels': labels}
    if pack:
        # The page loads the pack's words and carries only the words that --labels changed.
        base = labels_module.read(labels_module.LANG_DIR / pack / 'labels.json')
        page_globals['labels'] = {key: value for key, value in labels.items() if base.get(key) != value}
        page_globals['labelsModule'] = (dev_package.rstrip('/') + f'/session-status/dist/lang-{pack}.json' if dev_package
                                        else f'{CDN}{PACKAGE}@{PACKAGE_VERSION}/dist/lang-{pack}.json/+esm')
    packed = (f'<script>globalThis.wakariyasuPage = {safe_json(page_globals)}</script>\n'
              f'<script type="application/json" id="data">{safe_json(report)}</script>\n')
    template = template.replace('__VERSION__', PACKAGE_VERSION).replace('__TITLE__', html.escape(report['title']))
    import_map = None
    if dev_package:
        base = dev_package.rstrip('/') + '/'
        template = template.replace(f'{CDN}{PACKAGE}@{PACKAGE_VERSION}/+esm', base + 'session-status/dist/index.js')
        import_map = {'imports': {**DEV_LIBRARIES, '@wakariyasu/copy-selection': base + 'copy-selection/dist/index.js', '@wakariyasu/link-card': base + 'link-card/dist/index.js'}}
    else:
        hashes = script_integrity()
        template = pin_entry(template, hashes)
        # An artifact cannot hold an import map, so only its module script carries a value.
        if not artifact:
            import_map = {'integrity': hashes}
    before, after = assemble(template, lang, artifact, import_map).split('<!--__PACKED__-->\n')
    # The report goes in last, so no replacement can touch it.
    return before + packed + after



def script_integrity():
    """The integrity values of the scripts the page loads from jsDelivr, recorded in integrity.json next to this file.

    dev/pin-page-scripts.py writes the file after the package version that PACKAGE_VERSION names is published. The page
    puts the values into its import map and on its module script, so the browser refuses a file that differs.
    """
    path = Path(__file__).with_name('integrity.json')
    recorded = json.loads(path.read_text(encoding='utf-8'))
    if recorded.get('version') != PACKAGE_VERSION:
        raise ValueError(f'{path.name} is for version {recorded.get("version")}, not {PACKAGE_VERSION}; run dev/pin-page-scripts.py')
    return recorded['integrity']


def pin_entry(template, hashes):
    """Add the integrity value to the module script that loads the package."""
    url = f'{CDN}{PACKAGE}@{PACKAGE_VERSION}/+esm'
    tag = f'<script type="module" src="{url}"></script>'
    if tag not in template or url not in hashes:
        raise ValueError(f'no integrity value for {url}; run dev/pin-page-scripts.py')
    return template.replace(tag, f'<script type="module" src="{url}" integrity="{hashes[url]}" crossorigin="anonymous"></script>')


def assemble(template, lang, artifact, import_map=None):
    """Put the template's parts into the shape of the destination.

    The template holds the head parts (title, import map marker, data marker, the package's module script), the marker
    <!--__BODY__-->, and the body part (#app). A destination that wraps pages in its own document skeleton gets the
    parts alone, starting with the title and the viewport-fit meta. A plain HTML file gets a complete document. The
    package imports its libraries from jsDelivr by itself, so only a page that loads a local build has an import map.
    """
    head, body = template.split('<!--__BODY__-->')
    body = body.replace('__LANG__', html.escape(lang, quote=True)).lstrip('\n')
    map_text = '<script type="importmap">\n' + json.dumps(import_map, indent=2) + '\n</script>\n' if import_map else ''
    head = head.replace('<!--__IMPORTMAP__-->\n', map_text)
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
        report = json.loads(raw)
        template = args.template.read_text(encoding='utf-8')
        lang = report.get('lang') if isinstance(report, dict) and isinstance(report.get('lang'), str) else None
        labels = labels_module.resolve(lang, labels_module.read(args.labels) if args.labels else None, 'build.py')
        if args.check:
            validate(report)
            print('ok')
            return 0
        page = make_html(report, template, labels, args.artifact, args.dev_package)
    except (OSError, json.JSONDecodeError, ReportError, labels_module.LabelsError) as error:
        print(f'build.py: {error}', file=sys.stderr)
        return 2
    if args.output == '-':
        sys.stdout.write(page)
    else:
        Path(args.output).write_text(page, encoding='utf-8')
    return 0


if __name__ == '__main__':
    sys.exit(main())
