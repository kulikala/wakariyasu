import test from 'node:test'
import assert from 'node:assert/strict'
import { reportMeta, reportPath, stableJson, watchReport } from '../src/page/live.ts'
import type { StatusReport } from '../src/lib/types.ts'

const base = { schemaVersion: 3, title: 'T', efforts: [], sections: [] } as unknown as StatusReport

function fakeHost () {
  let listener: ((snap: { exists: boolean; data (): unknown; metadata: { fromCache: boolean } }) => void) | undefined
  const paths: string[] = []
  return {
    paths,
    push (data: unknown, fromCache = false) { listener?.({ exists: data !== undefined, data: () => data, metadata: { fromCache } }) },
    host: { async use (name: string) { return name === 'db' ? { doc (path: string) { paths.push(path); return { onSnapshot (next: typeof listener) { listener = next; return () => { listener = undefined } } } } } : null } }
  }
}

test('stableJson ignores the order of keys', () => {
  assert.equal(stableJson({ b: 1, a: [{ d: 2, c: 3 }] }), stableJson({ a: [{ c: 3, d: 2 }], b: 1 }))
})

test('a new report in the page document is drawn; the same report and other shapes are not', async () => {
  const f = fakeHost()
  const seen: StatusReport[] = []
  const stop = await watchReport('p 1', base, { onReport: r => seen.push(r) }, f.host)
  assert.ok(stop)
  assert.deepEqual(f.paths, [reportPath('p 1')])
  f.push({ report: { sections: [], efforts: [], title: 'T', schemaVersion: 3 } })
  f.push(undefined)
  f.push({ report: { schemaVersion: 2, title: 'X' } })
  f.push({ report: { ...base, title: 'U' } })
  f.push({ report: { ...base, title: 'U' } })
  assert.deepEqual(seen.map(r => r.title), ['U'])
})

test('without a database or a page id the page is not watched, and its own report is the latest', async () => {
  let current = 0
  const listener = { onReport () {}, onCurrent () { current++ } }
  assert.equal(await watchReport('p', base, listener, { async use () { return null } }), null)
  assert.equal(await watchReport('', base, listener, fakeHost().host), null)
  assert.equal(await watchReport('p', base, listener, undefined), null)
  assert.equal(current, 3)
})

test('the report is the latest once the database confirms it, not from a cached copy', async () => {
  const f = fakeHost()
  const log: string[] = []
  await watchReport('p', base, { onReport: r => log.push(r.title), onCurrent: () => log.push('current') }, f.host)
  f.push({ report: { ...base, title: 'cached' } }, true)
  assert.deepEqual(log, ['cached'])
  f.push({ report: { ...base, title: 'latest' } })
  assert.deepEqual(log, ['cached', 'latest', 'current'])
})

test('every snapshot gives the revision and the address, even when the report is the same', async () => {
  const f = fakeHost()
  const metas: unknown[] = []
  await watchReport('p', base, { onReport () {}, onMeta: meta => metas.push(meta) }, f.host)
  f.push({ report: base, revision: 4, artifact: 'https://claude.ai/artifact/x' })
  f.push({ report: base })
  assert.deepEqual(metas, [{ revision: 4, artifact: 'https://claude.ai/artifact/x' }, { revision: 0, artifact: '' }])
  assert.deepEqual(reportMeta({ revision: 'x', artifact: 3 }), { revision: 0, artifact: '' })
})
