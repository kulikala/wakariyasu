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
# The places an agent's own section can go in a version 1 or 2 report: after the start of the page, or after a fixed
# section, in page order.
SECTION_PLACES = ('start', 'goal', 'instruction', 'status', 'processes', 'tasks', 'decisions')
STATES = ('done', 'in_progress', 'waiting_process', 'waiting_decision', 'not_started', 'problem', 'cancelled')
# The states of an effort, decided by the agent.
EFFORT_STATES = ('run', 'done', 'wait', 'hold', 'archive')
# The kinds of section a report of schemaVersion 3 can hold. `efforts` and `effortsIndex` are page sections only.
SECTION_TYPES = ('goal', 'instruction', 'status', 'deliverables', 'processes', 'tasks', 'decisions', 'deadlines',
                 'custom', 'effortsIndex', 'efforts')
PAGE_ONLY_SECTIONS = ('efforts', 'effortsIndex')
SECTION_FIELDS = {
    'goal': {'text'},
    'instruction': {'text'},
    'status': {'text', 'items'},
    'deliverables': {'items'},
    'processes': {'processes'},
    'tasks': {'tasks'},
    'decisions': {'decisions'},
    'deadlines': {'items'},
    'custom': {'heading', 'icon', 'markdown', 'html', 'callout'},
    'effortsIndex': set(),
    'efforts': set(),
}
COMMON_SECTION_FIELDS = {'type', 'id', 'heading', 'fold'}
CALLOUT_TONES = ('note', 'warn', 'decided')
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
# the package's jsDelivr +esm module and the hash of every module it can load. An artifact does not use an import map:
# the host runs its own scripts before the page's, and Firefox before 162 refuses an import map that comes after a
# module load has started.
IMPORT_MAP = HERE / 'import-map.json'
# What a Claude artifact adds after the title: the promise that the page keeps its side gutters clear of the safe areas,
# and the padding of the top and bottom safe areas that Claude's own document skeleton gives a page.
VIEWPORT_FIT = '<meta name="claude:viewport-fit-sides" content="cover">\n'
SAFE_AREA = ('<style>:root { padding-top: env(safe-area-inset-top, 0px); '
             'padding-bottom: env(safe-area-inset-bottom, 0px); }</style>\n')
LOCAL_PACKAGES = HERE.parents[2] / 'packages'
TEXT_FIELDS = ('goal', 'instruction')
# The version of the report format. Raise it, and the number in references/status-page.md, whenever a key of the report
# is added, removed or changes meaning, so that a stored report tells which format it was written in. A report without
# schemaVersion is read as version 1, the format in which the agent wrote the time as asOf. A report of version 1 or 2 is
# read as version 3 with warnings; the page always gets version 3.
SCHEMA_VERSION = 3
# The time a decision was first put on the page, in the form of build_time.
ASKED = re.compile(r'\d{4}-\d{2}-\d{2} \d{2}:\d{2}')
# asOf is deprecated: make_html replaces it with the time of the build. It stays accepted so older reports still build.
LEGACY_TOP_KEYS = {'schemaVersion', 'title', 'lang', 'asOf', *TEXT_FIELDS, 'status', 'tasks', 'processes', 'sections', 'decisions'}
TOP_KEYS = {'schemaVersion', 'title', 'lang', 'asOf', 'labels', 'efforts', 'sections', 'pageId'}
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
        'marked': f"{CDN}marked@{dependencies['marked']}/lib/marked.esm.js",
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


def validate_legacy(report):
    """Check a report of schemaVersion 1 or 2. Its fixed keys are read as version 3 by upgrade()."""
    if not isinstance(report, dict):
        raise ReportError('the report must be a JSON object')
    unknown = set(report) - LEGACY_TOP_KEYS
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
                raise ReportError(f'{where}: option letter {letter} is used twice in the question')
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


def check_keys(obj, allowed, where):
    unknown = set(obj) - allowed
    if unknown:
        raise ReportError(f'{where}: unknown keys: {", ".join(sorted(unknown))}')


def check_fold(value, where):
    """A section's fold: a summary, or {summary, open}."""
    if isinstance(value, str):
        text(value, where, required=True)
        return
    if not isinstance(value, dict):
        raise ReportError(f'{where} must be a string or {{"summary": ..., "open": ...}}')
    check_keys(value, {'summary', 'open'}, where)
    text(value.get('summary'), f'{where}.summary', required=True)
    if 'open' in value and not isinstance(value['open'], bool):
        raise ReportError(f'{where}.open must be true or false')


def check_fold_text(value, where):
    """A note or context: plain text, or {summary, text} drawn folded."""
    if value is None or isinstance(value, str):
        return
    if not isinstance(value, dict):
        raise ReportError(f'{where} must be a string or {{"summary": ..., "text": ...}}')
    check_keys(value, {'summary', 'text'}, where)
    text(value.get('summary'), f'{where}.summary', required=True)
    text(value.get('text'), f'{where}.text', required=True)


def check_status_items(items, where):
    if not isinstance(items, list) or not items:
        raise ReportError(f'{where} must be a non-empty list')
    for i, item in enumerate(items):
        iw = f'{where}[{i}]'
        if not isinstance(item, dict):
            raise ReportError(f'{iw} must be an object')
        check_keys(item, {'id', 'kind', 'text', 'tag'}, iw)
        text(item.get('id'), f'{iw}.id', required='id' in item)
        if item.get('kind') not in STATUS_KINDS:
            raise ReportError(f'{iw}.kind must be one of {", ".join(STATUS_KINDS)}')
        text(item.get('text'), f'{iw}.text', required=True)
        text(item.get('tag'), f'{iw}.tag', required='tag' in item)


def check_options(options, where, letters=None):
    """Check a list of options. `letters` holds the letters already used in the same question."""
    if not isinstance(options, list):
        raise ReportError(f'{where} must be a list')
    if letters is None:
        letters = set()
    recommended = 0
    for j, option in enumerate(options):
        ow = f'{where}[{j}]'
        if not isinstance(option, dict):
            raise ReportError(f'{ow} must be an object')
        check_keys(option, {'letter', 'label', 'text', 'recommended'}, ow)
        letter = option.get('letter')
        if not isinstance(letter, str) or not LETTER.match(letter):
            raise ReportError(f'{ow}.letter must be 1 to 3 letters or digits, such as "A" or "Y"')
        if letter in letters:
            raise ReportError(f'{where}: option letter {letter} is used twice')
        letters.add(letter)
        text(option.get('label'), f'{ow}.label')
        text(option.get('text'), f'{ow}.text', required=True)
        if not isinstance(option.get('recommended', False), bool):
            raise ReportError(f'{ow}.recommended must be true or false')
        recommended += option.get('recommended', False)
    if recommended > 1:
        raise ReportError(f'{where}: only one option can be recommended')
    if recommended and not options[0].get('recommended'):
        raise ReportError(f'{where}: the recommended option must come first')


def check_decision_item(decision, where, decision_ids, decision_numbers):
    if not isinstance(decision, dict):
        raise ReportError(f'{where} must be an object')
    check_keys(decision, {'id', 'number', 'tag', 'question', 'context', 'multiple', 'options', 'groups', 'asked'}, where)
    text(decision.get('id'), f'{where}.id', required=True)
    if 'asked' in decision and not (isinstance(decision['asked'], str) and ASKED.fullmatch(decision['asked'])):
        raise ReportError(f'{where}.asked must be a time written as YYYY-MM-DD HH:MM')
    decision_id = decision.get('id')
    if decision_id in decision_ids:
        raise ReportError(f'{where}.id {decision_id!r} is used twice in the page')
    decision_ids.add(decision_id)
    number = decision.get('number')
    if not isinstance(number, int) or isinstance(number, bool) or number < 1:
        raise ReportError(f'{where}.number must be a positive integer')
    if number in decision_numbers:
        raise ReportError(f'decision number {number} is used twice')
    decision_numbers.add(number)
    text(decision.get('question'), f'{where}.question', required=True)
    check_fold_text(decision.get('context'), f'{where}.context')
    text(decision.get('tag'), f'{where}.tag', required='tag' in decision)
    if 'multiple' in decision and not isinstance(decision['multiple'], bool):
        raise ReportError(f'{where}.multiple must be true or false')
    if 'options' in decision:
        check_options(decision['options'], f'{where}.options')
    if 'groups' in decision:
        if 'options' in decision or 'multiple' in decision:
            raise ReportError(f'{where}: give either "options" or "groups", and "multiple" on each group')
        groups = decision['groups']
        if not isinstance(groups, list) or not groups:
            raise ReportError(f'{where}.groups must be a list of one or more groups')
        letters = set()
        for g, group in enumerate(groups):
            gw = f'{where}.groups[{g}]'
            if not isinstance(group, dict):
                raise ReportError(f'{gw} must be an object')
            check_keys(group, {'label', 'multiple', 'options'}, gw)
            text(group.get('label'), f'{gw}.label', required=True)
            if 'multiple' in group and not isinstance(group['multiple'], bool):
                raise ReportError(f'{gw}.multiple must be true or false')
            if not group.get('options'):
                raise ReportError(f'{gw}.options must be a list of one or more options')
            check_options(group['options'], f'{gw}.options', letters)


def check_callouts(value, where):
    items = value if isinstance(value, list) else [value]
    if not items:
        raise ReportError(f'{where} must not be empty')
    for i, item in enumerate(items):
        iw = f'{where}[{i}]' if isinstance(value, list) else where
        if not isinstance(item, dict):
            raise ReportError(f'{iw} must be an object')
        check_keys(item, {'tone', 'text'}, iw)
        if item.get('tone') not in CALLOUT_TONES:
            raise ReportError(f'{iw}.tone must be one of {", ".join(CALLOUT_TONES)}')
        text(item.get('text'), f'{iw}.text', required=True)


def check_section(section, where, page, effort_ids, decision_ids, decision_numbers, decision_refs, counts):
    """Check one section of schemaVersion 3. `page` tells a page section from a section inside an effort."""
    if not isinstance(section, dict):
        raise ReportError(f'{where} must be an object')
    kind = section.get('type')
    if kind not in SECTION_TYPES:
        raise ReportError(f'{where}.type must be one of {", ".join(SECTION_TYPES)}')
    if kind in PAGE_ONLY_SECTIONS and not page:
        raise ReportError(f'{where}.type "{kind}" is only for a page section')
    check_keys(section, COMMON_SECTION_FIELDS | SECTION_FIELDS[kind], where)
    text(section.get('id'), f'{where}.id', required='id' in section)
    text(section.get('heading'), f'{where}.heading', required='heading' in section)
    if 'fold' in section:
        check_fold(section['fold'], f'{where}.fold')
    if kind in PAGE_ONLY_SECTIONS:
        counts[kind] = counts.get(kind, 0) + 1
        if counts[kind] > 1:
            raise ReportError(f'{where}: only one "{kind}" section is allowed on the page')
    if kind in ('goal', 'instruction'):
        text(section.get('text'), f'{where}.text', required=True)
    elif kind == 'status':
        if ('text' in section) == ('items' in section):
            raise ReportError(f'{where} must have either "text" or "items"')
        if 'text' in section:
            text(section['text'], f'{where}.text', required=True)
        else:
            check_status_items(section['items'], f'{where}.items')
    elif kind == 'deliverables':
        items = section.get('items')
        if not isinstance(items, list):
            raise ReportError(f'{where}.items must be a list')
        for i, item in enumerate(items):
            iw = f'{where}.items[{i}]'
            if not isinstance(item, dict):
                raise ReportError(f'{iw} must be an object')
            check_keys(item, {'kind', 'name', 'sub', 'href', 'tag'}, iw)
            text(item.get('kind'), f'{iw}.kind', required=True)
            text(item.get('name'), f'{iw}.name', required=True)
            for key in ('sub', 'href', 'tag'):
                text(item.get(key), f'{iw}.{key}')
    elif kind == 'processes':
        processes = section.get('processes')
        if not isinstance(processes, list):
            raise ReportError(f'{where}.processes must be a list')
        for i, process in enumerate(processes):
            pw = f'{where}.processes[{i}]'
            if not isinstance(process, dict):
                raise ReportError(f'{pw} must be an object')
            check_keys(process, {'tag', 'steps'}, pw)
            text(process.get('tag'), f'{pw}.tag', required='tag' in process)
            steps = process.get('steps')
            if not isinstance(steps, list) or not steps:
                raise ReportError(f'{pw}.steps must be a non-empty list')
            for j, step in enumerate(steps):
                sw = f'{pw}.steps[{j}]'
                if not isinstance(step, dict):
                    raise ReportError(f'{sw} must be an object')
                check_keys(step, {'id', 'step', 'state', 'notes', 'detail'}, sw)
                text(step.get('id'), f'{sw}.id', required='id' in step)
                text(step.get('step'), f'{sw}.step', required=True)
                check_state(step.get('state'), sw)
                check_fold_text(step.get('notes'), f'{sw}.notes')
                text(step.get('detail'), f'{sw}.detail')
    elif kind == 'tasks':
        tasks = section.get('tasks')
        if not isinstance(tasks, list):
            raise ReportError(f'{where}.tasks must be a list')
        for i, task in enumerate(tasks):
            tw = f'{where}.tasks[{i}]'
            if not isinstance(task, dict):
                raise ReportError(f'{tw} must be an object')
            check_keys(task, {'id', 'task', 'tag', 'state', 'decision', 'notes'}, tw)
            text(task.get('id'), f'{tw}.id', required='id' in task)
            text(task.get('task'), f'{tw}.task', required=True)
            text(task.get('tag'), f'{tw}.tag', required='tag' in task)
            check_state(task.get('state'), tw)
            check_fold_text(task.get('notes'), f'{tw}.notes')
            if 'decision' in task:
                number = task['decision']
                if not isinstance(number, int) or isinstance(number, bool) or number < 1:
                    raise ReportError(f'{tw}.decision must be a positive integer')
                decision_refs.append((tw, number, task.get('state')))
    elif kind == 'decisions':
        decisions = section.get('decisions')
        if not isinstance(decisions, list):
            raise ReportError(f'{where}.decisions must be a list')
        for i, decision in enumerate(decisions):
            check_decision_item(decision, f'{where}.decisions[{i}]', decision_ids, decision_numbers)
    elif kind == 'deadlines':
        items = section.get('items')
        if not isinstance(items, list):
            raise ReportError(f'{where}.items must be a list')
        allowed = {'id', 'date', 'text', 'notes', 'tag', 'effort'} if page else {'id', 'date', 'text', 'notes', 'tag'}
        for i, item in enumerate(items):
            iw = f'{where}.items[{i}]'
            if not isinstance(item, dict):
                raise ReportError(f'{iw} must be an object')
            check_keys(item, allowed, iw)
            text(item.get('date'), f'{iw}.date', required=True)
            text(item.get('id'), f'{iw}.id', required='id' in item)
            text(item.get('text'), f'{iw}.text', required=True)
            check_fold_text(item.get('notes'), f'{iw}.notes')
            text(item.get('tag'), f'{iw}.tag', required='tag' in item)
            text(item.get('effort'), f'{iw}.effort', required='effort' in item)
            if 'effort' in item and item['effort'] not in effort_ids:
                raise ReportError(f'{iw}.effort {item["effort"]!r} is not the id of an effort in this page')
    elif kind == 'custom':
        text(section.get('heading'), f'{where}.heading', required=True)
        text(section.get('icon'), f'{where}.icon')
        present = [key for key in ('markdown', 'html', 'callout') if key in section]
        if len(present) != 1:
            raise ReportError(f'{where} must have exactly one of "markdown", "html" or "callout"')
        if 'markdown' in section:
            markdown = section['markdown']
            if isinstance(markdown, str):
                text(markdown, f'{where}.markdown', required=True)
            elif isinstance(markdown, list):
                if not markdown:
                    raise ReportError(f'{where}.markdown must not be empty')
                for i, line in enumerate(markdown):
                    text(line, f'{where}.markdown[{i}]', required=True)
            else:
                raise ReportError(f'{where}.markdown must be a string or a list of strings')
        elif 'html' in section:
            text(section['html'], f'{where}.html', required=True)
        else:
            check_callouts(section['callout'], f'{where}.callout')


def validate_v3(report):
    """Check a report of schemaVersion 3."""
    if not isinstance(report, dict):
        raise ReportError('the report must be a JSON object')
    version = report.get('schemaVersion', 1)
    if version != SCHEMA_VERSION:
        raise ReportError(f'schemaVersion must be {SCHEMA_VERSION} for this shape')
    unknown = set(report) - TOP_KEYS
    if unknown:
        raise ReportError(f'unknown keys: {", ".join(sorted(unknown))}')
    text(report.get('title'), 'title', required=True)
    for key in ('lang', 'asOf', 'pageId'):
        text(report.get(key), key)
    labels = report.get('labels')
    if labels is not None and (not isinstance(labels, dict) or not all(
            isinstance(key, str) and isinstance(value, str) for key, value in labels.items())):
        raise ReportError('labels must be an object of strings')
    efforts = report.get('efforts')
    if not isinstance(efforts, list):
        raise ReportError('efforts must be a list')
    sections = report.get('sections')
    if not isinstance(sections, list):
        raise ReportError('sections must be a list')
    effort_ids = set()
    for i, effort in enumerate(efforts):
        where = f'efforts[{i}]'
        if not isinstance(effort, dict):
            raise ReportError(f'{where} must be an object')
        check_keys(effort, {'id', 'name', 'emoji', 'sub', 'state', 'hue', 'fold', 'sections'}, where)
        text(effort.get('id'), f'{where}.id', required=True)
        effort_id = effort.get('id')
        if effort_id in effort_ids:
            raise ReportError(f'{where}.id {effort_id!r} is used twice in the page')
        effort_ids.add(effort_id)
        text(effort.get('name'), f'{where}.name', required=True)
        text(effort.get('emoji'), f'{where}.emoji')
        text(effort.get('sub'), f'{where}.sub')
        if effort.get('state') not in EFFORT_STATES:
            raise ReportError(f'{where}.state must be one of {", ".join(EFFORT_STATES)}')
        if 'hue' in effort and (isinstance(effort['hue'], bool) or not isinstance(effort['hue'], (int, float))):
            raise ReportError(f'{where}.hue must be a number')
        if 'fold' in effort:
            check_fold(effort['fold'], f'{where}.fold')
        if not isinstance(effort.get('sections'), list):
            raise ReportError(f'{where}.sections must be a list')
    decision_ids = set()
    decision_numbers = set()
    decision_refs = []
    counts = {}
    for i, section in enumerate(sections):
        check_section(section, f'sections[{i}]', True, effort_ids, decision_ids, decision_numbers, decision_refs, counts)
    for i, effort in enumerate(efforts):
        for j, section in enumerate(effort['sections']):
            check_section(section, f'efforts[{i}].sections[{j}]', False, effort_ids, decision_ids,
                          decision_numbers, decision_refs, counts)
    if efforts and not counts.get('efforts'):
        raise ReportError('the page has efforts but no "efforts" section')
    for where, number, state in decision_refs:
        if number not in decision_numbers:
            raise ReportError(f'{where}.decision {number!r} is not the number of a decision in this page')
        if state != 'waiting_decision':
            raise ReportError(f'{where}.decision is only for the state waiting_decision')
    return report


def validate(report):
    """Check a report in the shape it was written in: version 1 and 2, or version 3."""
    if not isinstance(report, dict):
        raise ReportError('the report must be a JSON object')
    version = report.get('schemaVersion', 1)
    if not isinstance(version, int) or isinstance(version, bool) or version < 1:
        raise ReportError(f'schemaVersion must be a positive integer, {SCHEMA_VERSION} for this build.py')
    if version > SCHEMA_VERSION:
        raise ReportError(f'schemaVersion {version} is newer than this build.py reads ({SCHEMA_VERSION}); update the plugin')
    if version == SCHEMA_VERSION:
        return validate_v3(report)
    return validate_legacy(report)


def tagged(item):
    """The item with its version 1 or 2 `category` renamed to version 3's `tag`."""
    return {('tag' if key == 'category' else key): value for key, value in item.items()}


def upgrade(report, warnings):
    """Read a version 1 or 2 report as version 3, with a warning for the change of shape."""
    version = report.get('schemaVersion', 1)
    warnings.append(f'read a report of schemaVersion {version} as version {SCHEMA_VERSION}; '
                    f'write "schemaVersion": {SCHEMA_VERSION}')
    warnings.append('read the fixed keys as "sections" in the fixed order, made each decision\'s id from its number, '
                    'and read category as tag; write the version 3 shape')
    extras = {}
    for section in report.get('sections') or []:
        extras.setdefault(section['after'], []).append(
            {'type': 'custom', 'heading': section['heading'], 'markdown': section['text']})
    sections = list(extras.get('start', []))
    if 'goal' in report:
        sections.append({'type': 'goal', 'text': report['goal']})
    sections.extend(extras.get('goal', []))
    if 'instruction' in report:
        sections.append({'type': 'instruction', 'text': report['instruction']})
    sections.extend(extras.get('instruction', []))
    if 'status' in report:
        status = report['status']
        if isinstance(status, list):
            sections.append({'type': 'status', 'items': [tagged(item) for item in status]})
        else:
            sections.append({'type': 'status', 'text': status})
    sections.extend(extras.get('status', []))
    if 'processes' in report:
        sections.append({'type': 'processes', 'processes': [
            {'steps': process['steps'], **({'tag': process['category']} if 'category' in process else {})}
            for process in report['processes']]})
    sections.extend(extras.get('processes', []))
    if 'tasks' in report:
        sections.append({'type': 'tasks', 'tasks': [tagged(task) for task in report['tasks']]})
    sections.extend(extras.get('tasks', []))
    if 'decisions' in report:
        decisions = []
        for decision in report['decisions']:
            decisions.append({
                **tagged({key: value for key, value in decision.items() if key != 'category'}),
                'id': f'decision-{decision["number"]}',
                **({'tag': decision['category']} if 'category' in decision else {}),
            })
        sections.append({'type': 'decisions', 'decisions': decisions})
    sections.extend(extras.get('decisions', []))
    upgraded = {'schemaVersion': SCHEMA_VERSION, 'title': report['title'], 'efforts': [], 'sections': sections}
    if 'lang' in report:
        upgraded['lang'] = report['lang']
    if 'asOf' in report:
        upgraded['asOf'] = report['asOf']
    return upgraded


def prepare(report, warnings):
    """The report as version 3, checked. Version 1 and 2 are read loosely and upgraded, with warnings."""
    if not isinstance(report, dict):
        raise ReportError('the report must be a JSON object')
    version = report.get('schemaVersion', 1)
    if not isinstance(version, int) or isinstance(version, bool) or version < 1:
        raise ReportError(f'schemaVersion must be a positive integer, {SCHEMA_VERSION} for this build.py')
    if version > SCHEMA_VERSION:
        raise ReportError(f'schemaVersion {version} is newer than this build.py reads ({SCHEMA_VERSION}); update the plugin')
    if version == SCHEMA_VERSION:
        return validate_v3(report)
    legacy = validate_legacy(loose.normalize(report, warnings))
    upgraded = upgrade(legacy, warnings)
    validate_v3(upgraded)
    return upgraded


def safe_json(value):
    """JSON that cannot close the script element it sits in or start markup inside it."""
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('&', '\\u0026').replace('<', '\\u003c').replace('>', '\\u003e')


def build_time(now=None):
    """The time of the build in the machine's local time, as the page shows it after "as of"."""
    return (now or datetime.now().astimezone()).strftime('%Y-%m-%d %H:%M')


def report_decisions(report):
    """Every decision of a version 3 report, in the page's sections and in the efforts' sections."""
    if not isinstance(report, dict):
        return []
    sections = list(report.get('sections') or [])
    for effort in report.get('efforts') or []:
        if isinstance(effort, dict):
            sections += effort.get('sections') or []
    return [d for section in sections if isinstance(section, dict) and section.get('type') == 'decisions'
            for d in section.get('decisions') or [] if isinstance(d, dict)]


def stamp_decisions(report, now=None):
    """Give each decision without `asked` the time of the build, the time it is first put on the page. Returns the
    numbers of the decisions stamped."""
    stamped = []
    for decision in report_decisions(report):
        if 'asked' not in decision:
            decision['asked'] = build_time(now)
            stamped.append(decision.get('number'))
    return stamped


def stamp_as_of(report, warnings, now=None):
    """Set asOf to the time of the build; an asOf the report gave, if different, is replaced with a warning."""
    given, report['asOf'] = report.get('asOf'), build_time(now)
    if given is not None and given != report['asOf']:
        warnings.append(f'asOf is deprecated: "{given}" was replaced with the time of the build, {report["asOf"]}; leave asOf out')


def load_report(raw, warnings):
    """The report in the JSON text raw. Only a version 1 or 2 report is read loosely; a version 3 report is read exactly
    as written."""
    report = loose.parse(raw, warnings)
    if isinstance(report, dict):
        version = report.get('schemaVersion', 1)
        if isinstance(version, int) and not isinstance(version, bool) and version < SCHEMA_VERSION:
            report = loose.normalize(report, warnings)
    return report


def db_document(drawn):
    """The part of the database document reports/<pageId> that build.py makes: the report as the page draws it, and the
    version of the page package."""
    return {'report': drawn, 'package': PACKAGE_VERSION}


def make_html(report, template, labels=None, artifact=False, dev_package=None, warnings=None, now=None, fragment=False):
    """Build the page. labels is the complete set of words for the report's language (default: English).

    dev_package is a URL prefix that serves the repository's packages/ folder; the page then loads the local builds of
    the package and of @wakariyasu/copy-selection and @wakariyasu/link-card instead of the published version.
    artifact builds the page for Claude artifacts, which load the libraries without an import map; fragment also
    leaves out the document skeleton, for a tool that puts what it is given into a document of its own.
    The report is read as version 3: a version 1 or 2 report is read loosely (see loose.py) and upgraded, with warnings.
    warnings, a list, gets a message for each change of the reading.
    asOf is always the time of the build (now, a datetime, for tests), because the time an agent writes is often not
    the current time; an asOf in the report is replaced with a warning.
    """
    labels = labels or labels_module.english()
    warnings = [] if warnings is None else warnings
    report = prepare(report, warnings)
    stamp_as_of(report, warnings, now)
    for marker in ('<!--__BODY__-->', '<!--__IMPORTMAP__-->', '<!--__PACKED__-->', '__LANG__', '__TITLE__'):
        if template.count(marker) != 1:
            raise ReportError(f'the template must contain {marker} exactly once')
    lang = report.get('lang') or 'en'
    pack = labels_module.pack_code(lang)
    page_globals = {'lang': lang, 'labels': labels}
    # An artifact page imports the package's +esm module, which cannot resolve the name of the words module; a module
    # script of the page imports it by its pinned URL and hands the words to the package.
    artifact = artifact or fragment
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
    before, after = assemble(template, lang, artifact, modules, fragment).split('<!--__PACKED__-->\n')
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


def assemble(template, lang, artifact, modules=None, fragment=False):
    """Put the template's parts into the shape of the destination.

    The template holds the head parts (title, module marker, data marker, the package's module script), the marker
    <!--__BODY__-->, and the body part (#app). A page opened as a file and an artifact are complete documents; an
    artifact also gets the viewport-fit meta and the safe-area padding after the title. A fragment, for a tool that puts
    what it is given into a document of its own, gets the parts alone, starting with the title and the viewport-fit meta.
    """
    head, body = template.split('<!--__BODY__-->')
    body = body.replace('__LANG__', html.escape(lang, quote=True)).lstrip('\n')
    head = module_tags(head, modules)
    if artifact or fragment:
        title, rest = head.split('</title>\n', 1)
        if fragment:
            return title + '</title>\n' + VIEWPORT_FIT + rest + body
        head = title + '</title>\n' + VIEWPORT_FIT + SAFE_AREA + rest
    return ('<!DOCTYPE html>\n' + f'<html lang="{html.escape(lang, quote=True)}">\n<head>\n'
            '<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">\n'
            + head + '</head>\n<body>\n' + body + '</body>\n</html>\n')


def main(argv=None):
    parser = argparse.ArgumentParser(description='Build the session-status page from a JSON report.')
    parser.add_argument('report', nargs='?', help='the JSON report; - reads standard input')
    parser.add_argument('-o', '--output', help='the HTML output path; - writes to standard output')
    parser.add_argument('--artifact', action='store_true', help='build the page for Claude artifacts: a complete document that loads its modules without an import map')
    parser.add_argument('--fragment', action='store_true', help='as --artifact, but leave out the DOCTYPE, html, head and body tags (for a tool that puts the page into a document of its own)')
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
        report = load_report(raw, warnings)
        template = args.template.read_text(encoding='utf-8')
        lang = report.get('lang') if isinstance(report, dict) and isinstance(report.get('lang'), str) else None
        labels = labels_module.resolve(lang, labels_module.read(args.labels) if args.labels else None, 'build.py')
        if args.check:
            prepare(report, warnings)
        else:
            # A decision new to the report gets the time it is first put on the page. The time is written back into the
            # report file, which the session reuses for every later report, so that it stays the time first asked.
            if isinstance(report, dict) and report.get('schemaVersion') == SCHEMA_VERSION:
                prepare(json.loads(json.dumps(report)), [])
                if stamp_decisions(report) and args.report != '-':
                    Path(args.report).write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
            # make_html reads the report again; keep only the warnings that reading adds (asOf).
            more = []
            page = make_html(report, template, labels, args.artifact, args.dev_package, more, fragment=args.fragment)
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
