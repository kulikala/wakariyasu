import test from 'node:test'
import assert from 'node:assert/strict'
import {
  contentChanged,
  displayRows,
  esc,
  hitRows,
  ignoreSpace,
  languageForPath,
  pairRanges,
  parseDiff,
  plan,
  spaceHTML,
  wordDiff
} from '../src/diff.ts'

const T = (key: string) => key === 'noNewline' ? 'NO NEWLINE' : key

test('esc escapes markup characters and CR', () => {
  assert.equal(esc('<&>"\'\r'), '&lt;&amp;&gt;&quot;&#39;&#13;')
})

test('spaceHTML marks each kind of whitespace', () => {
  assert.equal(spaceHTML('a b'), 'a<span class="ws ws-space"> </span>b')
  assert.equal(spaceHTML('\t'), '<span class="ws ws-tab">\t</span>')
  assert.equal(spaceHTML('\u3000'), '<span class="ws ws-ideo">\u3000</span>')
  assert.equal(spaceHTML('\u2000'), '<span class="ws ws-other">\u2000</span>')
})

test('parseDiff keeps line numbers and hunk rows', () => {
  const rows = parseDiff('@@ -1,2 +1,2 @@\n-old\n+new\n same', T)
  assert.deepEqual(rows.map(row => row.kind), ['hunk', 'del', 'add', 'context'])
  assert.deepEqual(rows[1], { kind: 'del', old: 1, text: 'old' })
  assert.deepEqual(rows[2], { kind: 'add', current: 1, text: 'new' })
  assert.deepEqual(rows[3], { kind: 'context', old: 2, current: 2, text: 'same' })
})

test('parseDiff uses the noNewline word for note rows', () => {
  const rows = parseDiff('@@ -1,1 +1,1 @@\n-a\n+b\n\\ No newline at end of file', T)
  assert.deepEqual(rows.at(-1), { kind: 'note', text: 'NO NEWLINE' })
})

test('pairRanges finds the changed interval', () => {
  assert.deepEqual(pairRanges('abc', 'abd'), [[2, 3], [2, 3]])
  assert.deepEqual(pairRanges('a', 'b'), [null, null])
})

test('pairRanges reports leading whitespace that differs', () => {
  assert.deepEqual(pairRanges('  abc', '    abc'), [[2, 2, 2], [2, 4, 4]])
})

test('wordDiff marks a replaced word with its earlier text', () => {
  const diff = wordDiff('a b c', 'a x c')
  assert.deepEqual(diff.changes, [[2, 3, 'b']])
  assert.deepEqual(diff.dels, [])
  assert.equal(diff.same, 0.8)
})

test('wordDiff marks an added word', () => {
  const diff = wordDiff('a c', 'a b c')
  assert.deepEqual(diff.changes, [[2, 4, '']])
  assert.equal(diff.same, 0.6)
})

test('wordDiff marks a removed word', () => {
  const diff = wordDiff('a b c', 'a c')
  assert.deepEqual(diff.dels, [[2, 'b ']])
  assert.equal(diff.same, 0.6)
})

test('ignoreSpace turns whitespace-only changes into context and drops empty hunks', () => {
  const rows = parseDiff('@@ -1,1 +1,1 @@\n-a\n+ a')
  assert.deepEqual(ignoreSpace(rows, false), [])
  const kept = ignoreSpace(rows, true)
  assert.deepEqual(kept.map(row => row.kind), ['hunk', 'context'])
  assert.equal(kept[1].text, ' a')
  assert.equal(kept[1].before, 'a')
})

test('displayRows filters removed lines in the after range', () => {
  const body = '@@ -1,2 +1,2 @@\n-a\n+b\n c'
  const file = { body, full_body: body, status: 'M' }
  const { parsed, rows } = displayRows(file, 'after', 'spaceShow', T)
  assert.equal(parsed.length, 4)
  assert.deepEqual(rows.map(row => row.kind), ['add', 'context'])
})

test('plan builds unified, split and inline entries', () => {
  const rows = parseDiff('@@ -1,1 +1,1 @@\n-old line\n+new line', T)
  assert.deepEqual(plan(rows, 'unified').map(entry => entry.kind), ['hunk', 'line', 'line'])
  assert.deepEqual(plan(rows, 'split').map(entry => entry.kind), ['hunk', 'split'])
  assert.deepEqual(plan(rows, 'inline').map(entry => entry.kind), ['hunk', 'inline'])
})

test('hitRows finds the rows whose text holds the query', () => {
  const body = '@@ -1,1 +1,1 @@\n-old line\n+new line'
  const file = { body, full_body: body, status: 'M' }
  assert.deepEqual(hitRows(file, 'unified', 'diff', 'spaceShow', 'new', T), [2])
  assert.deepEqual(hitRows(file, 'unified', 'diff', 'spaceShow', 'old', T), [1])
})

test('languageForPath maps the extensions the page highlights', () => {
  assert.equal(languageForPath('src/a.js'), 'javascript')
  assert.equal(languageForPath('src/a.tsx'), 'typescript')
  assert.equal(languageForPath('a.yml'), 'yaml')
  assert.equal(languageForPath('a.vue'), 'xml')
  assert.equal(languageForPath('README.md'), undefined)
  assert.equal(languageForPath('Makefile'), undefined)
})

test('contentChanged keeps only added or modified content', () => {
  assert.equal(contentChanged({ status: 'A', added: 3, deleted: 0 }), true)
  assert.equal(contentChanged({ status: 'M', added: 1, deleted: 2 }), true)
  assert.equal(contentChanged({ status: 'D', added: 0, deleted: 3 }), false)
  assert.equal(contentChanged({ status: 'M', added: 0, deleted: 0 }), false)
  assert.equal(contentChanged({ status: 'M', added: 1, deleted: 0, old_mode: '120000' }), false)
})
