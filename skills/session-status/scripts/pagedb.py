#!/usr/bin/env python3
"""Keep the database documents of a published session-status page current. Uses only the Python standard library.

It never touches the database: `read` reads the files that `db_list ... as_file` saved, `write` makes the files that
`db_write_files` takes. What it learned is kept in <work>/state.json between the two.
"""
import argparse
import copy
from datetime import datetime
import hashlib
import json
from pathlib import Path
import re
import sys

sys.dont_write_bytecode = True
import build  # noqa: E402
import labels as labels_module  # noqa: E402

# The size limit of a document is 256 KiB without its white space; warn well before it.
LIMIT = 256 * 1024
WARN_AT = 200 * 1024
KEEP_STATUSES = 10
# A user id comes from a document id and goes into a path of the database, so it must not carry a separator or a space.
USER_ID = re.compile(r'^[^/\s\x00-\x1f]+$')
# The characters a document id may have that the page also writes unchanged.
PAGE_ID = re.compile(r'^(?!\.{1,2}$)[A-Za-z0-9_.~-]{1,200}$')
PAGE_ID_RULE = 'the report has no "pageId" that can name a database document (letters A to Z, digits, "-", "_", "." and "~")'
URL = re.compile(r'^https?://\S+$')


class PagedbError(ValueError):
    pass


def compact_size(doc):
    return len(json.dumps(doc, ensure_ascii=False, separators=(',', ':')).encode('utf-8'))


def read_documents(path, name):
    """The documents in a file saved by db_list or db_get with as_file: one JSON object per line, each with id, data and
    version. A missing or empty file holds none. Lines that are not JSON, and objects that are no document (the summary
    and the notice), are ignored. Returns {id: {'data', 'version'}}."""
    if not path:
        return {}
    try:
        raw = Path(path).read_text(encoding='utf-8')
    except FileNotFoundError:
        return {}
    except (OSError, UnicodeDecodeError) as error:
        raise PagedbError(f'--{name}: cannot read {path}: {error}')
    found = {}
    for number, line in enumerate(raw.splitlines(), 1):
        try:
            row = json.loads(line)
        except json.JSONDecodeError:
            continue
        if not isinstance(row, dict):
            continue
        if row.get('nextCursor'):
            print(f'pagedb.py: warning: {path} is one page of the collection; the rest is not read '
                  f'(list again with the cursor, or a larger limit)', file=sys.stderr)
        if 'data' not in row and 'id' not in row:
            continue
        where = f'--{name} {path} line {number}'
        doc_id = row.get('id')
        if not isinstance(doc_id, str) or not doc_id:
            raise PagedbError(f'{where}: the document has no "id"; save it with db_list as_file, not db_get')
        if row.get('tooLarge') or not isinstance(row.get('data'), dict):
            raise PagedbError(f'{where}: the document {doc_id!r} has no readable "data" (too large, or not an object)')
        version = row.get('version')
        if not isinstance(version, int) or isinstance(version, bool) or version < 1:
            raise PagedbError(f'{where}: the document {doc_id!r} has no "version"; the write needs it')
        found[doc_id] = {'data': row['data'], 'version': version}
    return found


def safe_user(uid):
    if not USER_ID.match(uid):
        raise PagedbError(f'the user id {uid!r} has a separator, a space or a control character')
    return uid


def file_name(prefix, uid):
    """A local file name from a user id: safe characters only, and a hash so that two ids never share a file."""
    safe = re.sub(r'[^A-Za-z0-9_-]', '_', uid)[:40]
    return f'{prefix}-{safe}-{hashlib.sha1(uid.encode("utf-8")).hexdigest()[:8]}.json'


def read_page_id(path):
    try:
        raw = Path(path).read_text(encoding='utf-8')
        report = build.load_report(raw, [])
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as error:
        raise PagedbError(f'--report: cannot read {path}: {error}')
    page_id = report.get('pageId') if isinstance(report, dict) else None
    if not isinstance(page_id, str) or not PAGE_ID.match(page_id):
        raise PagedbError(f'--report {path}: {PAGE_ID_RULE}')
    return page_id


def messages_of(request):
    """The request's messages as a list of {key, label, text}."""
    messages = request.get('messages')
    found = []
    if isinstance(messages, dict):
        messages = [{'key': key, **value} if isinstance(value, dict) else {'key': key, 'text': value}
                    for key, value in messages.items()]
    for message in messages if isinstance(messages, list) else []:
        if isinstance(message, dict) and isinstance(message.get('key'), str):
            found.append({'key': message['key'], 'label': message.get('label'), 'text': message.get('text')})
    return found


def write_json(path, value):
    Path(path).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def load_state(work):
    """What the last run knew. With none, the documents are taken as new; the host refuses the write if they are not."""
    if not (work / 'state.json').exists():
        return {'docs': {}}
    try:
        state = json.loads((work / 'state.json').read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError):
        raise PagedbError(f'cannot read {work / "state.json"}: run `pagedb.py read` again')
    if not isinstance(state, dict) or not isinstance(state.get('docs'), dict):
        raise PagedbError(f'{work / "state.json"} is not a state this pagedb.py wrote: run `pagedb.py read` again')
    return state


def write_item(path, file_path, version):
    item = {'op': 'set', 'path': path, 'file_path': str(file_path)}
    if version is not None:
        item['ifVersion'] = version
    return item


def republish_reason(page_id, doc, state_page_id=None):
    if state_page_id is not None and state_page_id != page_id:
        return f'pageId changed from {state_page_id!r} to {page_id!r}'
    if doc is None or doc.get('data') is None:
        return f'the document reports/{page_id} does not exist'
    stored = doc['data'].get('package')
    if stored != build.PACKAGE_VERSION:
        return f'the package of the document is {stored!r}, this build.py uses {build.PACKAGE_VERSION!r}'
    return None


def command_read(args):
    page_id = read_page_id(args.report)
    work = Path(args.work).expanduser().resolve()
    requests = read_documents(args.requests, 'requests')
    statuses = read_documents(args.status, 'status')
    reports = read_documents(args.reports, 'reports')
    # The document of the page: db_list gives every page of the artifact's reports, the id is the pageId.
    report_doc = reports.get(page_id)
    report_data = report_doc['data'] if report_doc else {}
    revision = report_data.get('revision') if isinstance(report_data.get('revision'), int) else 0
    for uid in list(requests) + list(statuses):
        safe_user(uid)

    docs = {f'reports/{page_id}': {'version': report_doc['version'] if report_doc else None,
                                   'data': report_data if report_doc else None}}
    for uid, doc in statuses.items():
        docs[f'status/{uid}'] = {'version': doc['version'], 'data': doc['data']}
    present = {}
    candidates = []
    for uid, doc in requests.items():
        listed = doc['data'].get('requests')
        listed = listed if isinstance(listed, dict) else {}
        present[uid] = {}
        for request_id, request in listed.items():
            if not isinstance(request, dict):
                continue
            sent_at = request.get('sentAt') if isinstance(request.get('sentAt'), str) else ''
            present[uid][request_id] = {'sentAt': sent_at}
            if request.get('page') != page_id:
                continue
            entry = (statuses.get(uid, {}).get('data') or {}).get(request_id)
            current = entry.get('state') if isinstance(entry, dict) else None
            if current in ('done', 'failed'):
                continue
            candidates.append((sent_at, request_id, uid, request, current))
    candidates.sort(key=lambda c: (c[0], c[1]))

    pending, waiting, received = [], {}, {}
    for sent_at, request_id, uid, request, current in candidates:
        messages = messages_of(request)
        waiting[request_id] = {'user': uid, 'keys': [m['key'] for m in messages]}
        if current is None:
            received.setdefault(uid, []).append(request_id)
        request_revision = request.get('revision')
        pending.append({
            'user': uid, 'id': request_id, 'sentAt': sent_at or None, 'state': current or 'received',
            'stale': isinstance(request_revision, int) and not isinstance(request_revision, bool) and request_revision < revision,
            'text': request.get('text'), 'messages': messages,
        })

    work.mkdir(parents=True, exist_ok=True)
    write = []
    outputs = {}
    for uid, request_ids in received.items():
        path = f'status/{uid}'
        doc = statuses.get(uid)
        data = copy.deepcopy(doc['data']) if doc else {}
        for request_id in request_ids:
            data[request_id] = {'state': 'received'}
        file_path = work / file_name('status', uid)
        outputs[file_path] = data
        write.append(write_item(path, file_path, doc['version'] if doc else None))
        docs[path] = {'version': None, 'data': data}

    previous = {}
    try:
        previous = json.loads((work / 'state.json').read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError):
        pass
    previous = previous if isinstance(previous, dict) else {}
    artifact = report_data.get('artifact') if isinstance(report_data.get('artifact'), str) else None
    artifact = artifact or (previous.get('artifact') if previous.get('pageId') == page_id else None)
    state = {'pageId': page_id, 'artifact': artifact, 'docs': docs, 'waiting': waiting, 'requests': present}
    for file_path, data in outputs.items():
        write_json(file_path, data)
    write_json(work / 'state.json', state)
    reason = republish_reason(page_id, report_doc)
    print(json.dumps({
        'pending': pending,
        'write': write,
        'report': {'revision': revision, 'lastApplied': report_data.get('lastApplied'),
                   'package': report_data.get('package'), 'artifact': artifact, 'republish': reason},
    }, ensure_ascii=False, indent=2))
    return 0


def parse_replies(path, waiting):
    try:
        replies = json.loads(Path(path).read_text(encoding='utf-8'))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as error:
        raise PagedbError(f'--replies: cannot read {path}: {error}')
    if not isinstance(replies, dict):
        raise PagedbError('--replies must be an object keyed by request id')
    for request_id, reply in replies.items():
        where = f'--replies[{request_id!r}]'
        if request_id not in waiting:
            raise PagedbError(f'{where}: no request with this id is waiting (run `pagedb.py read` to see the pending ones)')
        if not isinstance(reply, dict) or set(reply) - {'answers', 'failed', 'state'}:
            raise PagedbError(f'{where} must be an object with "answers", "failed" or "state"')
        if 'failed' in reply and (not isinstance(reply['failed'], str) or not reply['failed'].strip()):
            raise PagedbError(f'{where}.failed must be the reason, a non-empty string')
        if 'state' in reply and reply['state'] != 'working':
            raise PagedbError(f'{where}.state can only be "working"')
        if 'failed' in reply and 'state' in reply:
            raise PagedbError(f'{where}: give either "failed" or "state"')
        if not isinstance(reply.get('answers', []), list):
            raise PagedbError(f'{where}.answers must be a list')
        for i, answer in enumerate(reply.get('answers', [])):
            if not (isinstance(answer, dict) and set(answer) == {'key', 'text'}
                    and isinstance(answer['key'], str) and isinstance(answer['text'], str)):
                raise PagedbError(f'{where}.answers[{i}] must be {{"key": "...", "text": "..."}}')
    return replies


def parse_wrote(items):
    versions = {}
    for item in items or []:
        path, _, version = item.rpartition('=')
        if not path or not version.isdigit() or int(version) < 1:
            raise PagedbError(f'--wrote {item!r} must be <path>=<version>, such as reports/page=7')
        versions[path] = int(version)
    return versions


def strip_as_of(report):
    return {key: value for key, value in report.items() if key != 'asOf'} if isinstance(report, dict) else report


def draw_report(args, stored_report_of, now):
    """The report as the page draws it, with `asked` carried over from the stored report of its page (stored_report_of
    gets the pageId). Returns (drawn, the report to write back into the file, or None)."""
    warnings = []
    try:
        raw_text = Path(args.report).read_text(encoding='utf-8')
        raw = build.load_report(raw_text, warnings)
        drawn = build.prepare(copy.deepcopy(raw), warnings)
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as error:
        raise PagedbError(f'--report: cannot read {args.report}: {error}')
    except build.ReportError as error:
        raise PagedbError(str(error))
    page_id = drawn.get('pageId')
    if not isinstance(page_id, str) or not PAGE_ID.match(page_id):
        raise PagedbError(PAGE_ID_RULE)
    # The time a decision was first asked stays what the stored report says, so that the comparison does not see a change.
    asked_before = {d.get('id'): d['asked'] for d in build.report_decisions(stored_report_of(page_id)) if 'asked' in d}
    for decision in build.report_decisions(drawn):
        if 'asked' not in decision:
            decision['asked'] = asked_before.get(decision.get('id')) or build.build_time(now)
    # Write the times back into a version 3 report file, as build.py does, so that they stay the time first asked.
    written_back = None
    if isinstance(raw, dict) and raw.get('schemaVersion') == build.SCHEMA_VERSION:
        by_id = {d.get('id'): d['asked'] for d in build.report_decisions(drawn)}
        changed = False
        for decision in build.report_decisions(raw):
            if 'asked' not in decision:
                decision['asked'] = by_id[decision.get('id')]
                changed = True
        written_back = raw if changed else None
    build.stamp_as_of(drawn, [], now)
    for warning in warnings:
        print(f'pagedb.py: warning: {warning}', file=sys.stderr)
    return drawn, written_back


def command_write(args):
    work = Path(args.work).expanduser().resolve()
    state = load_state(work)
    wrote = parse_wrote(args.wrote)
    docs = state['docs']
    for path, version in wrote.items():
        if path not in docs:
            raise PagedbError(f'--wrote {path}: the state holds no such document')
        docs[path]['version'] = version
    waiting = state.get('waiting') or {}
    replies = parse_replies(args.replies, waiting) if args.replies else {}
    now = None

    old_page_id = state.get('pageId')
    stored_doc_path = f'reports/{old_page_id}'
    # The pageId of the report decides which stored document it belongs to; a new pageId starts a new document.
    drawn, write_back = draw_report(args, lambda page_id: ((docs.get(f'reports/{page_id}') or {}).get('data') or {}).get('report'), now)
    page_id = drawn['pageId']
    path = f'reports/{page_id}'
    stored = docs.get(path) if page_id == old_page_id else None
    reason = republish_reason(page_id, stored, old_page_id)
    stored_data = stored['data'] if stored and stored['data'] else None
    if stored and stored_data is not None and stored['version'] is None:
        raise PagedbError(f'the version of {path} is not known: pass --wrote {path}=<version> from the last write, '
                          f'or run `pagedb.py read` again')

    artifact = args.artifact or state.get('artifact') or (stored_data or {}).get('artifact')
    if artifact is not None and not (isinstance(artifact, str) and URL.match(artifact)):
        raise PagedbError('--artifact must be the URL of the artifact (http or https)')
    stored_revision = stored_data.get('revision') if stored_data and isinstance(stored_data.get('revision'), int) else 0
    changed = stored_data is None or strip_as_of(stored_data.get('report')) != strip_as_of(drawn)
    revision = stored_revision + 1 if changed else stored_revision

    # What the replies do to the status documents.
    new_status = {}
    completed = []
    applied = None
    warnings = []
    for request_id, reply in replies.items():
        uid = waiting[request_id]['user']
        status_path = f'status/{uid}'
        if status_path not in docs:
            docs[status_path] = {'version': None, 'data': None}
        if status_path not in new_status:
            current = docs[status_path]
            if current['data'] is not None and current['version'] is None:
                raise PagedbError(f'the version of {status_path} is not known: pass --wrote {status_path}=<version>, '
                                  f'or run `pagedb.py read` again')
            new_status[status_path] = copy.deepcopy(current['data'] or {})
        entry = new_status[status_path].get(request_id)
        entry = entry if isinstance(entry, dict) else {}
        updated = {}
        if 'failed' in reply:
            updated = {'state': 'failed', 'reason': reply['failed']}
        else:
            working = reply.get('state') == 'working'
            updated['state'] = 'working' if working else 'done'
            # The page shows the request as finished once it holds this revision of the report.
            if not working:
                updated['revision'] = revision
        answers = reply.get('answers')
        if answers is None and isinstance(entry.get('answers'), list):
            answers = entry['answers']
        if answers:
            updated['answers'] = answers
        new_status[status_path][request_id] = updated
        keys = set(waiting[request_id]['keys'])
        answered = {a['key'] for a in reply.get('answers', [])}
        for key in sorted(answered - keys):
            warnings.append(f'the reply to {request_id} answers {key!r}, which is no message of the request')
        if updated['state'] == 'done':
            for key in waiting[request_id]['keys']:
                if key not in answered and not any(a.get('key') == key for a in updated.get('answers', [])):
                    warnings.append(f'the request {request_id} is done without a reply to the message {key!r}')
            applied = request_id
        if updated['state'] in ('done', 'failed'):
            completed.append(request_id)

    # Keep the latest ten statuses of a user, and every one whose request is still in the requests document.
    present = state.get('requests') or {}
    for status_path, data in new_status.items():
        uid = status_path.split('/', 1)[1]
        sent = {rid: m.get('sentAt', '') for rid, m in (present.get(uid) or {}).items()}
        order = sorted(data, key=lambda rid: (sent.get(rid, ''), rid))
        keep = set(order[-KEEP_STATUSES:]) | {rid for rid in data if rid in sent or (rid in waiting and rid not in completed)}
        new_status[status_path] = {rid: data[rid] for rid in order if rid in keep}

    # reports/<pageId>: written when the report changed, when a request was applied, and when the document is new,
    # has another package, or learns the artifact.
    old = stored_data or {}
    document = build.db_document(drawn)
    document['revision'] = revision
    last_applied = applied or old.get('lastApplied')
    if last_applied is not None:
        document['lastApplied'] = last_applied
    if artifact:
        document['artifact'] = artifact
    write_report = (stored_data is None or changed or applied is not None or old.get('package') != build.PACKAGE_VERSION
                    or old.get('artifact') != document.get('artifact') or reason is not None)

    page = None
    if args.output and reason:
        try:
            labels = labels_module.resolve(drawn.get('lang'), labels_module.read(args.labels) if args.labels else None, 'pagedb.py')
            shown = copy.deepcopy(drawn)
            shown.pop('asOf', None)
            page = build.make_html(shown, Path(build.HERE / 'template.html').read_text(encoding='utf-8'), labels, artifact=True)
        except (OSError, ValueError, labels_module.LabelsError) as error:
            raise PagedbError(str(error))

    outputs = []
    if write_report:
        outputs.append((path, work / file_name('reports', page_id), document, stored['version'] if stored_data is not None else None))
    for status_path, data in new_status.items():
        uid = status_path.split('/', 1)[1]
        outputs.append((status_path, work / file_name('status', uid), data,
                        docs[status_path]['version'] if docs[status_path]['data'] is not None else None))
    for doc_path, _, doc, _ in outputs:
        size = compact_size(doc)
        if size > LIMIT:
            raise PagedbError(f'{doc_path} is {size} bytes, over the {LIMIT} bytes a document may hold; make the report shorter')
        if size > WARN_AT:
            warnings.append(f'{doc_path} is {size} bytes, near the {LIMIT} bytes a document may hold')

    # Nothing is written before every check has passed.
    work.mkdir(parents=True, exist_ok=True)
    for doc_path, file_path, doc, _ in outputs:
        write_json(file_path, doc)
    if write_back is not None:
        Path(args.report).write_text(json.dumps(write_back, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    if page is not None:
        Path(args.output).write_text(page, encoding='utf-8')
    for doc_path, _, doc, _ in outputs:
        docs[doc_path] = {'version': None, 'data': doc}
    if page_id != old_page_id:
        docs.pop(stored_doc_path, None)
    for request_id in completed:
        waiting.pop(request_id, None)
    state.update({'pageId': page_id, 'artifact': artifact, 'docs': docs, 'waiting': waiting})
    write_json(work / 'state.json', state)
    for warning in warnings:
        print(f'pagedb.py: warning: {warning}', file=sys.stderr)
    print(json.dumps({
        'write': [write_item(p, f, v) for p, f, _, v in outputs],
        'republish': reason,
        'revision': revision,
        'reportChanged': changed,
        'completed': completed,
    }, ensure_ascii=False, indent=2))
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(description='Read and write the database documents of a published session-status page.')
    commands = parser.add_subparsers(dest='command', required=True)
    read = commands.add_parser('read', help='read the documents the database listed, and prepare the status "received"')
    read.add_argument('--requests', help='the file db_list saved for the collection requests')
    read.add_argument('--status', help='the file db_list saved for the collection status')
    read.add_argument('--reports', help='the file db_list saved for the collection reports')
    read.add_argument('--report', required=True, help='the JSON report (its pageId names the page)')
    read.add_argument('--work', required=True, help='the folder for the files to write and for state.json')
    write = commands.add_parser('write', help='make the files that carry the report and the replies to the database')
    write.add_argument('--report', required=True, help='the JSON report')
    write.add_argument('--work', required=True, help='the folder for the files to write and for state.json')
    write.add_argument('--replies', help='a JSON file: {"<request id>": {"answers": [{"key", "text"}]} | {"failed": "<reason>"} | {"state": "working"}}')
    write.add_argument('--wrote', action='append', metavar='PATH=VERSION', help='the version a previous write returned for a document; repeatable')
    write.add_argument('--artifact', help='the URL of the artifact; kept for later writes')
    write.add_argument('-o', '--output', help='when the page must be published again, also build it here')
    write.add_argument('--labels', metavar='FILE', help='the words of a language without a pack, as for build.py')
    args = parser.parse_args(argv)
    try:
        return command_read(args) if args.command == 'read' else command_write(args)
    except (PagedbError, build.ReportError) as error:
        print(f'pagedb.py: {error}', file=sys.stderr)
        return 2


if __name__ == '__main__':
    sys.exit(main())
