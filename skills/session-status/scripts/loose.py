"""Read a report that is not written exactly to the JSON shape of the page, as far as its meaning is clear.

parse() reads JSON with comments, trailing commas, single quotes or Python literals. normalize() maps other names of
keys and values to the ones the page uses, turns values of another shape into the expected shape, and shows a key it
cannot place as an extra section. Each change is reported as a warning that says what to write instead, so that the
next report is written in the expected shape. What cannot be read without guessing is left for build.validate() to
reject.
"""
import copy
import json
import re

import labels as labels_module

STATES = ('done', 'in_progress', 'waiting_process', 'waiting_decision', 'not_started', 'problem', 'cancelled')
STATUS_KINDS = ('done', 'running', 'blocked', 'next')
SECTION_PLACES = ('start', 'goal', 'instruction', 'status', 'processes', 'tasks', 'decisions')
STATE_EMOJI = {'✅': 'done', '🚧': 'in_progress', '⏳': 'waiting_process', '🙋': 'waiting_decision', '📝': 'not_started',
               '❗': 'problem', '⛔': 'cancelled'}
STATE_LABEL_KEYS = {'stateDone': 'done', 'stateInProgress': 'in_progress', 'stateWaitingProcess': 'waiting_process',
                    'stateWaitingDecision': 'waiting_decision', 'stateNotStarted': 'not_started', 'stateProblem': 'problem',
                    'stateCancelled': 'cancelled'}
KIND_LABEL_KEYS = {'statusDone': 'done', 'statusRunning': 'running', 'statusBlocked': 'blocked', 'statusNext': 'next'}
STATE_WORDS = {
    'done': ['done', 'complete', 'completed', 'finished', 'finish', 'closed', 'resolved', 'ok'],
    'in_progress': ['in_progress', 'inprogress', 'progress', 'wip', 'working', 'doing', 'active', 'ongoing', 'running', 'started'],
    'waiting_process': ['waiting_process', 'waiting', 'waitingonprocess', 'waitingforprocess', 'processing', 'queued', 'pending'],
    'waiting_decision': ['waiting_decision', 'waitingondecision', 'waitingfordecision', 'needsdecision', 'awaitingdecision', 'decision', 'question'],
    'not_started': ['not_started', 'notstarted', 'todo', 'planned', 'open', 'new', 'next', 'later', 'backlog'],
    'problem': ['problem', 'error', 'failed', 'failure', 'blocked', 'stuck', 'broken'],
    'cancelled': ['cancelled', 'canceled', 'dropped', 'skipped', 'abandoned', 'wontdo', 'aborted'],
}
KIND_WORDS = {
    'done': ['done', 'finished', 'completed', 'complete'],
    'running': ['running', 'inprogress', 'progress', 'doing', 'ongoing', 'working', 'active', 'now'],
    'blocked': ['blocked', 'stuck', 'stopped', 'waiting', 'problem', 'problems', 'issue', 'issues'],
    'next': ['next', 'todo', 'upcoming', 'planned', 'later', 'nextsteps', 'remaining'],
}
PLACE_WORDS = {'start': ['start', 'top', 'beginning', 'first', 'begin'], 'decisions': ['decisions', 'end', 'bottom', 'last']}
TRUE = {'true', 'yes', 'y', '1', 'on'}
FALSE = {'false', 'no', 'n', '0', 'off', ''}
EFFORT = ['category', 'effort', 'group', 'project', 'area', 'workstream']
# For each kind of object: each key the page reads, and the names an agent may write for it, compared by canon().
KEYS = {
    'report': {'schemaVersion': ['schemaversion', 'formatversion'],
               'title': ['title', 'name', 'heading', 'subject'], 'lang': ['lang', 'language', 'locale'],
               'asOf': ['asof', 'asat', 'date', 'time', 'datetime', 'updated', 'updatedat', 'timestamp', 'when'],
               'goal': ['goal', 'goals', 'currentgoal', 'objective', 'aim', 'purpose'],
               'instruction': ['instruction', 'instructions', 'latestinstruction', 'currentinstruction', 'request', 'latestrequest'],
               'status': ['status', 'lateststatus', 'currentstatus', 'progress'],
               'tasks': ['tasks', 'task', 'tasklist', 'todo', 'todos'],
               'processes': ['processes', 'process', 'plan', 'steps', 'workflow'],
               'sections': ['sections', 'section', 'extras', 'extrasections'],
               'decisions': ['decisions', 'decision', 'questions', 'asks']},
    'task': {'task': ['task', 'name', 'title', 'label', 'summary'], 'state': ['state', 'status'],
             'notes': ['notes', 'note', 'details', 'detail', 'background', 'description', 'comment', 'comments', 'remarks'],
             'category': EFFORT, 'decision': ['decision', 'decisionnumber', 'question', 'waitingon']},
    'process': {'category': EFFORT + ['name', 'title'], 'steps': ['steps', 'items', 'stages', 'phases']},
    'step': {'step': ['step', 'name', 'title', 'label', 'task'], 'state': ['state', 'status'],
             'notes': ['notes', 'note', 'summary'],
             'detail': ['detail', 'details', 'description', 'body', 'explanation', 'content']},
    'decision': {'number': ['number', 'no', 'num', 'id', 'index'], 'category': EFFORT,
                 'question': ['question', 'title', 'ask', 'prompt', 'heading'],
                 'context': ['context', 'background', 'why', 'reason', 'detail', 'details', 'description', 'notes'],
                 'options': ['options', 'option', 'choices', 'answers', 'alternatives']},
    'option': {'letter': ['letter', 'key', 'id', 'choice', 'code'], 'label': ['label', 'name', 'title', 'short'],
               'text': ['text', 'description', 'detail', 'details', 'body', 'outcome', 'effect', 'consequence', 'background'],
               'recommended': ['recommended', 'recommend', 'default', 'preferred', 'suggested']},
    'status': {'kind': ['kind', 'type', 'state', 'status'], 'category': EFFORT,
               'text': ['text', 'body', 'note', 'notes', 'description', 'detail', 'content', 'item']},
    'section': {'after': ['after', 'place', 'position', 'where', 'placement'],
                'heading': ['heading', 'title', 'name', 'header', 'label'],
                'text': ['text', 'body', 'content', 'description', 'detail', 'details']},
    'state': {'emoji': ['emoji', 'icon', 'mark', 'symbol'], 'label': ['label', 'text', 'name', 'word']},
}


def canon(word):
    return re.sub(r'[\s_\-.]', '', str(word).casefold())


def _pack_words(keys):
    """The words of every language pack for the given label keys, mapped to their codes."""
    words = {}
    if labels_module.LANG_DIR.is_dir():
        for path in sorted(labels_module.LANG_DIR.glob('*/labels.json')):
            pack = labels_module.read(path)
            for key, code in keys.items():
                if isinstance(pack.get(key), str):
                    words[canon(pack[key])] = code
    return words


def _lookup(words, extra):
    table = {canon(w): code for code, ws in words.items() for w in ws}
    table.update(extra)
    return table


STATE_TABLE = _lookup(STATE_WORDS, _pack_words(STATE_LABEL_KEYS))
KIND_TABLE = _lookup(KIND_WORDS, _pack_words(KIND_LABEL_KEYS))


def strip_loose_syntax(raw):
    """JSON text with comments removed, single-quoted strings double-quoted, trailing commas removed, and Python's
    True, False and None written as JSON, and bare keys quoted. Text inside strings is kept."""
    out = []
    i, n = 0, len(raw)
    while i < n:
        c = raw[i]
        if c in '"\'':
            j = i + 1
            chars = []
            while j < n and raw[j] != c:
                if raw[j] == '\\' and j + 1 < n:
                    chars.append(raw[j:j + 2] if not (c == "'" and raw[j + 1] == "'") else "'")
                    j += 2
                    continue
                chars.append('\\"' if raw[j] == '"' else raw[j])
                j += 1
            out.append('"' + ''.join(chars) + '"')
            i = j + 1
        elif raw.startswith('//', i) or c == '#':
            while i < n and raw[i] != '\n':
                i += 1
        elif raw.startswith('/*', i):
            end = raw.find('*/', i + 2)
            i = n if end < 0 else end + 2
        elif c.isalpha() or c in '_$':
            word = re.match(r'[A-Za-z_$][A-Za-z0-9_$]*', raw[i:]).group()
            before = ''.join(out).rstrip()[-1:]
            after = raw[i + len(word):].lstrip()[:1]
            if before in '{,' and after == ':':
                out.append('"' + word + '"')
            else:
                out.append({'True': 'true', 'False': 'false', 'None': 'null'}.get(word, word))
            i += len(word)
        else:
            out.append(c)
            i += 1
    return re.sub(r',(\s*[}\]])', r'\1', ''.join(out))


def parse(raw, warnings):
    """The report in the JSON text raw. Reads loose syntax with a warning; raises json.JSONDecodeError when even the
    loose reading fails."""
    text = raw.lstrip('﻿').strip()
    fence = re.fullmatch(r'```[a-zA-Z]*\n(.*)\n```', text, re.S)
    if fence:
        text = fence.group(1)
    try:
        return json.loads(text)
    except json.JSONDecodeError as error:
        try:
            report = json.loads(strip_loose_syntax(text))
        except json.JSONDecodeError:
            raise error
        warnings.append('the report is not strict JSON (comments, trailing commas, single quotes, bare keys or Python literals); '
                        'it was read anyway. Write strict JSON')
        return report


def as_text(value):
    """A value of any shape as text: a list or an object becomes one line per item."""
    if value is None:
        return ''
    if isinstance(value, str):
        return value
    if isinstance(value, bool):
        return 'true' if value else 'false'
    if isinstance(value, (int, float)):
        return str(value)
    if isinstance(value, list):
        return '\n'.join('- ' + as_text(x).replace('\n', ' ') for x in value if as_text(x))
    if isinstance(value, dict):
        return '\n'.join(f'- {k}: ' + as_text(v).replace('\n', ' ') for k, v in value.items() if as_text(v))
    return str(value)


class Reader:
    def __init__(self, warnings):
        self.warnings = warnings
        self.extras = []

    def warn(self, message):
        self.warnings.append(message)

    def keys(self, obj, kind, where, after, owner=''):
        """obj with each key renamed to the name the page reads. A key with no such name goes to an extra section
        placed after the section `after`, its text led by `owner` (the name of the item it came from)."""
        if not isinstance(obj, dict):
            return obj
        names = KEYS[kind]
        table = {canon(alias): key for key, aliases in names.items() for alias in [key, *aliases]}
        result = {}
        for key, value in obj.items():
            if key in names:
                result[key] = value
        for key, value in obj.items():
            if key in names:
                continue
            target = table.get(canon(key))
            if target and target not in result:
                result[target] = value
                self.warn(f'{where}: read the key "{key}" as "{target}". Write "{target}"')
            else:
                text = as_text(value)
                if text:
                    self.extras.append((after, str(key), (owner + ': ' if owner else '') + text))
                self.warn(f'{where}: the key "{key}" is not one the page reads; it is shown as an extra section after '
                          f'"{after}". Put it in a key the page reads, or in "sections"')
        return result

    def text(self, obj, key, where):
        value = obj.get(key)
        if value is None:
            obj.pop(key, None)
        elif not isinstance(value, str):
            obj[key] = as_text(value)
            self.warn(f'{where}.{key}: read a {type(value).__name__} as text. Write a string')

    def state(self, obj, where):
        value = obj.get('state')
        if isinstance(value, dict):
            value = self.keys(value, 'state', where + '.state', 'tasks')
            obj['state'] = value
            for key in ('emoji', 'label'):
                if key in value:
                    self.text(value, key, where + '.state')
            return
        if not isinstance(value, str):
            return
        if value in STATES:
            return
        word = value.strip()
        code = STATE_TABLE.get(canon(word))
        if not code and word[:1] in STATE_EMOJI:
            code = STATE_EMOJI[word[:1]]
            rest = canon(word[1:].strip())
            if rest and STATE_TABLE.get(rest, code) != code:
                code = None
        if code:
            obj['state'] = code
            self.warn(f'{where}.state: read "{value}" as "{code}". Write "{code}"')
        elif word:
            obj['state'] = {'emoji': '🔹', 'label': word}
            self.warn(f'{where}.state: "{value}" is none of {", ".join(STATES)}; it is shown as a state of its own. '
                      f'Write one of those, or {{"emoji": ..., "label": ...}}')

    def status(self, report):
        value = report.get('status')
        if isinstance(value, dict):
            items = []
            for key, texts in value.items():
                for t in texts if isinstance(texts, list) else [texts]:
                    items.append({'kind': key, 'text': as_text(t)})
            value = items
            self.warn('status: read an object of kinds as a list of items. Write a list of {"kind", "text"} items')
        if isinstance(value, list) and value and all(isinstance(s, str) for s in value):
            report['status'] = as_text(value)
            self.warn('status: read a list of strings as text. Write a string, or a list of {"kind", "text"} items')
            return
        if not isinstance(value, list):
            if value is not None and not isinstance(value, str):
                self.text(report, 'status', 'report')
            return
        items = []
        for i, s in enumerate(value):
            where = f'status[{i}]'
            s = self.keys(s, 'status', where, 'status')
            if isinstance(s, dict):
                kind = s.get('kind')
                if isinstance(kind, str) and kind not in STATUS_KINDS:
                    code = KIND_TABLE.get(canon(kind))
                    if code:
                        s['kind'] = code
                        self.warn(f'{where}.kind: read "{kind}" as "{code}". Write "{code}"')
                for key in ('text', 'category'):
                    if key in s:
                        self.text(s, key, where)
            items.append(s)
        report['status'] = items

    def number(self, obj, key, where):
        value = obj.get(key)
        if isinstance(value, str) and value.strip().isdigit():
            obj[key] = int(value.strip())
            self.warn(f'{where}.{key}: read "{value}" as the number {obj[key]}. Write a number')

    def options(self, d, where):
        options = d.get('options')
        if isinstance(options, dict):
            options = [{'letter': k, **v} if isinstance(v, dict) else {'letter': k, 'text': v} for k, v in options.items()]
            self.warn(f'{where}.options: read an object of letters as a list of options. Write a list of options')
        elif isinstance(options, list) and any(isinstance(o, str) for o in options):
            options = [{'text': o} if isinstance(o, str) else o for o in options]
            self.warn(f'{where}.options: read strings as options. Write each option as {{"letter", "text"}}')
        if not isinstance(options, list):
            return
        result = []
        for j, o in enumerate(options):
            ow = f'{where}.options[{j}]'
            o = self.keys(o, 'option', ow, 'decisions', d.get('question', '') if isinstance(d.get('question'), str) else '')
            if isinstance(o, dict):
                letter = o.get('letter')
                if isinstance(letter, (int, float)) and not isinstance(letter, bool):
                    o['letter'] = str(letter)
                elif isinstance(letter, str) and letter != letter.strip().upper() and len(letter.strip()) == 1:
                    o['letter'] = letter.strip().upper()
                    self.warn(f'{ow}.letter: read "{letter}" as "{o["letter"]}". Write "{o["letter"]}"')
                for key in ('label', 'text'):
                    if key in o:
                        self.text(o, key, ow)
                rec = o.get('recommended')
                if isinstance(rec, str) and canon(rec) in TRUE | FALSE:
                    o['recommended'] = canon(rec) in TRUE
                    self.warn(f'{ow}.recommended: read "{rec}" as {str(o["recommended"]).lower()}. Write true or false')
                elif isinstance(rec, int) and not isinstance(rec, bool) and rec in (0, 1):
                    o['recommended'] = bool(rec)
            result.append(o)
        used = {o.get('letter') for o in result if isinstance(o, dict)}
        missing = [o for o in result if isinstance(o, dict) and 'letter' not in o]
        free = (c for c in 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' if c not in used)
        for o in missing:
            o['letter'] = next(free)
        if missing:
            self.warn(f'{where}.options: gave letters to options without one. Write a "letter" for each option')
        recommended = [o for o in result if isinstance(o, dict) and o.get('recommended') is True]
        if len(recommended) == 1 and result[0] is not recommended[0]:
            result.remove(recommended[0])
            result.insert(0, recommended[0])
            self.warn(f'{where}.options: moved the recommended option to the first row. Put it first')
        d['options'] = result

    def decisions(self, report):
        decisions = report.get('decisions')
        if isinstance(decisions, dict):
            decisions = [decisions]
        if not isinstance(decisions, list):
            return
        result = []
        for i, d in enumerate(decisions):
            where = f'decisions[{i}]'
            if isinstance(d, str):
                d = {'question': d}
            d = self.keys(d, 'decision', where, 'decisions', d.get('question', '') if isinstance(d, dict) and isinstance(d.get('question'), str) else '')
            if isinstance(d, dict):
                self.number(d, 'number', where)
                for key in ('question', 'context', 'category'):
                    if key in d:
                        self.text(d, key, where)
                self.options(d, where)
            result.append(d)
        used = {d.get('number') for d in result if isinstance(d, dict)}
        missing = [d for d in result if isinstance(d, dict) and 'number' not in d]
        n = 1
        for d in missing:
            while n in used:
                n += 1
            d['number'] = n
            used.add(n)
        if missing:
            self.warn('decisions: gave numbers to decisions without one. Write a "number" for each decision')
        report['decisions'] = result

    def processes(self, report):
        processes = report.get('processes')
        if isinstance(processes, dict):
            processes = [processes]
        if not isinstance(processes, list):
            return
        step_names = {canon(a) for a in [*KEYS['step']['step'], 'step']}
        process_names = {canon(a) for a in [*KEYS['process']['steps'], 'steps']}
        if processes and all(isinstance(p, (dict, str)) for p in processes) and not any(
                isinstance(p, dict) and any(canon(k) in process_names for k in p) for p in processes) and any(
                isinstance(p, str) or any(canon(k) in step_names for k in p) for p in processes):
            processes = [{'steps': processes}]
            self.warn('processes: read a list of steps as one process. Write a list of {"steps": [...]} processes')
        result = []
        for i, p in enumerate(processes):
            where = f'processes[{i}]'
            p = self.keys(p, 'process', where, 'processes')
            if isinstance(p, dict):
                if 'category' in p:
                    self.text(p, 'category', where)
                steps = p.get('steps')
                if isinstance(steps, list):
                    out = []
                    for j, step in enumerate(steps):
                        sw = f'{where}.steps[{j}]'
                        if isinstance(step, str):
                            step = {'step': step}
                            self.warn(f'{sw}: read a string as a step without a state. Write {{"step", "state"}}')
                        name = ''
                        if isinstance(step, dict):
                            for k, v in step.items():
                                if canon(k) in step_names and isinstance(v, str):
                                    name = v
                                    break
                        step = self.keys(step, 'step', sw, 'processes', name)
                        if isinstance(step, dict):
                            for key in ('step', 'notes', 'detail'):
                                if key in step:
                                    self.text(step, key, sw)
                            self.state(step, sw)
                        out.append(step)
                    p['steps'] = out
            result.append(p)
        report['processes'] = result

    def tasks(self, report):
        tasks = report.get('tasks')
        if not isinstance(tasks, list):
            return
        names = {canon(a) for a in [*KEYS['task']['task'], 'task']}
        result = []
        for i, t in enumerate(tasks):
            where = f'tasks[{i}]'
            name = ''
            if isinstance(t, dict):
                for k, v in t.items():
                    if canon(k) in names and isinstance(v, str):
                        name = v
                        break
            t = self.keys(t, 'task', where, 'tasks', name)
            if isinstance(t, dict):
                for key in ('task', 'notes', 'category'):
                    if key in t:
                        self.text(t, key, where)
                self.state(t, where)
                self.number(t, 'decision', where)
            result.append(t)
        report['tasks'] = result

    def sections(self, report):
        sections = report.get('sections')
        if isinstance(sections, dict):
            sections = [{'heading': k, 'text': v} for k, v in sections.items()]
            self.warn('sections: read an object of headings as a list of sections. Write a list of {"after", "heading", "text"}')
        if not isinstance(sections, list):
            return
        places = {canon(w): place for place, ws in PLACE_WORDS.items() for w in ws}
        for key, aliases in KEYS['report'].items():
            if key in SECTION_PLACES:
                places.update({canon(a): key for a in [key, *aliases]})
        result = []
        for i, x in enumerate(sections):
            where = f'sections[{i}]'
            x = self.keys(x, 'section', where, 'decisions')
            if isinstance(x, dict):
                for key in ('heading', 'text'):
                    if key in x:
                        self.text(x, key, where)
                after = x.get('after')
                if after not in SECTION_PLACES:
                    place = places.get(canon(after)) if isinstance(after, str) else None
                    x['after'] = place or 'decisions'
                    if after is None:
                        self.warn(f'{where}.after: placed the section after "decisions". Write "after"')
                    elif place:
                        self.warn(f'{where}.after: read "{after}" as "{place}". Write "{place}"')
                    else:
                        self.warn(f'{where}.after: "{after}" is none of {", ".join(SECTION_PLACES)}; the section is '
                                  'placed after "decisions". Write one of those')
            result.append(x)
        report['sections'] = result

    def report(self, report):
        if not isinstance(report, dict):
            return report
        report = self.keys(copy.deepcopy(report), 'report', 'report', 'decisions')
        self.number(report, 'schemaVersion', 'report')
        for key in ('title', 'lang', 'asOf', 'goal', 'instruction'):
            if key in report:
                self.text(report, key, 'report')
        self.status(report)
        self.decisions(report)
        self.processes(report)
        self.tasks(report)
        self.sections(report)
        if self.extras:
            merged = {}
            for after, heading, text in self.extras:
                merged.setdefault((after, heading), []).append(text)
            report['sections'] = list(report.get('sections') or []) + [
                {'after': after, 'heading': heading, 'text': texts[0] if len(texts) == 1 else '\n'.join(
                    '- ' + t.replace('\n', ' ') for t in texts)} for (after, heading), texts in merged.items()]
        return report


def normalize(report, warnings):
    """The report in the shape the page reads, as far as the meaning is clear; warnings gets one message per change."""
    return Reader(warnings).report(report)
