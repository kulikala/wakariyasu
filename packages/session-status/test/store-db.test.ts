import test from 'node:test'
import assert from 'node:assert/strict'
import { PRUNE_AFTER_MS, PageStore, SAVE_VERSION, artifactDb, decisionKey, instructionKey, mergeSaved, parseSaved, taskKey } from '../src/answers/store.ts'
import type { DbAdapter, StorageAdapter } from '../src/answers/store.ts'

class MemoryStorage implements StorageAdapter {
  readonly data = new Map<string, string>()
  async isAvailable (): Promise<boolean> { return true }
  async read (name: string): Promise<string | null> { return this.data.get(name) ?? null }
  async write (name: string, value: string): Promise<void> { this.data.set(name, value) }
}

// One document that several devices share, as the host's database holds it.
class FakeDb {
  doc: unknown = undefined
  failRead = false
  failWrite = false
  reads = 0
  writes = 0
  gate: Promise<void> | null = null

  adapter (): DbAdapter {
    return {
      read: async () => {
        this.reads++
        if (this.gate) await this.gate
        if (this.failRead) throw new Error('read failed')
        return this.doc === undefined ? { exists: false } : { exists: true, data: JSON.parse(JSON.stringify(this.doc)) }
      },
      write: async (doc: unknown) => {
        if (this.failWrite) throw new Error('write failed')
        this.writes++
        this.doc = JSON.parse(JSON.stringify(doc))
      }
    }
  }

  entries (): Record<string, { value?: unknown; updatedAt?: number; deletedAt?: number }> {
    return (this.doc as { entries: Record<string, { value?: unknown; updatedAt?: number; deletedAt?: number }> }).entries
  }
}

interface Device {
  store: PageStore
  storage: MemoryStorage
  clock: { now: number }
}

function device (db: FakeDb | null, options: { storage?: MemoryStorage; now?: number; pageId?: string } = {}): Device {
  const clock = { now: options.now ?? 1_000_000 }
  const storage = options.storage ?? new MemoryStorage()
  const store = new PageStore({
    pageId: options.pageId ?? 'page',
    storage,
    db: db ? db.adapter() : null,
    now: () => clock.now,
    dbRetries: 0,
    dbRetryMs: 0,
    dbDebounceMs: 5,
    dbMaxWaitMs: 20
  })
  return { store, storage, clock }
}

const K1 = taskKey('e1', 't1')
const K2 = taskKey('e1', 't2')
const D1 = decisionKey('e1', 'd1')

async function open (d: Device, keys: string[]): Promise<void> {
  await d.store.load(keys)
  await d.store.whenDbSettled()
}

test('the version 2 form keeps a value, its time and a mark for a removed key', () => {
  assert.equal(SAVE_VERSION, 2)
  const v1 = parseSaved({ version: 1, entries: { a: { value: 'x' }, b: { value: { choice: 'A', note: '' }, sentState: 'run' } } })
  assert.equal(v1.kind, 'ok')
  if (v1.kind === 'ok') {
    assert.deepEqual(v1.entries.a, { value: 'x', updatedAt: 0 })
    assert.deepEqual(v1.entries.b, { value: { choice: 'A', note: '' }, sentState: 'run', updatedAt: 0 })
  }
  const v2 = parseSaved({ version: 2, entries: { a: { value: null, updatedAt: 5 }, b: { deletedAt: 9 }, c: { value: 'x' } } })
  assert.equal(v2.kind, 'ok')
  if (v2.kind === 'ok') {
    // A withdrawn instruction (null) and a removed key are different things; an entry without a time is not valid.
    assert.deepEqual(v2.entries.a, { value: null, updatedAt: 5 })
    assert.deepEqual(v2.entries.b, { deletedAt: 9 })
    assert.equal('c' in v2.entries, false)
  }
  assert.equal(parseSaved({ version: 3, entries: {} }).kind, 'newer')
  assert.equal(parseSaved('x').kind, 'invalid')
  assert.deepEqual(mergeSaved({ a: { value: 'old', updatedAt: 1 } }, { a: { deletedAt: 2 }, b: { value: 'b', updatedAt: 1 } }), { a: { deletedAt: 2 }, b: { value: 'b', updatedAt: 1 } })
})

test('a missing document is empty, and what localStorage holds is written to it', async () => {
  const db = new FakeDb()
  const first = device(null)
  first.store.set(K1, 'draft')
  await first.store.flush()

  const d = device(db, { storage: first.storage })
  await open(d, [K1])
  assert.equal(d.store.get(K1), 'draft')
  await d.store.flushDb()
  assert.equal(db.entries()[K1].value, 'draft')
  assert.equal((db.doc as { version: number }).version, 2)
})

test('two devices that write at the same time keep both keys', async () => {
  const db = new FakeDb()
  const a = device(db)
  const b = device(db)
  await open(a, [K1, K2])
  await open(b, [K1, K2])
  a.store.set(K1, 'from a')
  b.store.set(K2, 'from b')
  await a.store.flushDb()
  await b.store.flushDb()
  assert.equal(db.entries()[K1].value, 'from a')
  assert.equal(db.entries()[K2].value, 'from b')
  // The next write of a takes in what b wrote.
  a.store.set(K1, 'again from a')
  await a.store.flushDb()
  assert.equal(a.store.get(K2), 'from b')
})

test('the newer time wins for each key, in both directions', async () => {
  const db = new FakeDb()
  db.doc = { version: 2, entries: { [K1]: { value: 'db new', updatedAt: 300 }, [K2]: { value: 'db old', updatedAt: 100 } } }
  const storage = new MemoryStorage()
  storage.data.set('page', JSON.stringify({ version: 2, entries: { [K1]: { value: 'local old', updatedAt: 200 }, [K2]: { value: 'local new', updatedAt: 200 } } }))
  let release: () => void = () => {}
  db.gate = new Promise<void>(resolve => { release = resolve })
  const d = device(db, { storage })
  let emits = 0
  d.store.subscribe(() => { emits++ })
  await d.store.load([K1, K2])
  const afterLocal = emits
  // The screen is drawn from localStorage first.
  assert.equal(d.store.get(K1), 'local old')
  release()
  await d.store.whenDbSettled()
  assert.equal(d.store.get(K1), 'db new')
  assert.equal(d.store.get(K2), 'local new')
  // The result of the merge is applied in one change.
  assert.equal(emits - afterLocal, 1)
  await d.store.flushDb()
  assert.equal(db.entries()[K1].value, 'db new')
  assert.equal(db.entries()[K2].value, 'local new')
})

test('a key written while the database is being read keeps its value', async () => {
  const db = new FakeDb()
  db.doc = { version: 2, entries: { [K1]: { value: 'db', updatedAt: 9_999_999_999 } } }
  let open1: () => void = () => {}
  db.gate = new Promise<void>(resolve => { open1 = resolve })
  const d = device(db)
  await d.store.load([K1])
  d.store.set(K1, 'typed meanwhile')
  open1()
  await d.store.whenDbSettled()
  assert.equal(d.store.get(K1), 'typed meanwhile')
})

test('nothing is written to the database before a read has succeeded', async () => {
  const db = new FakeDb()
  db.failRead = true
  const d = device(db)
  await open(d, [K1])
  d.store.set(K1, 'only local')
  await d.store.flushDb()
  assert.equal(db.writes, 0)
  assert.equal(db.doc, undefined)
  await d.store.flush()
  assert.equal(JSON.parse(d.storage.data.get('page') as string).entries[K1].value, 'only local')
})

test('a database that fails to write leaves the state in localStorage, silently', async () => {
  const db = new FakeDb()
  const d = device(db)
  await open(d, [K1])
  db.failWrite = true
  d.store.set(K1, 'kept')
  await d.store.flushDb()
  assert.equal(db.writes, 0)
  assert.deepEqual(d.store.notices, [])
  assert.equal(d.store.get(K1), 'kept')
})

test('a document of a higher version is neither read nor written, a lower one is read and replaced', async () => {
  const high = new FakeDb()
  high.doc = { version: 3, entries: { [K1]: { value: 'future', updatedAt: 1 } } }
  const a = device(high)
  await open(a, [K1])
  a.store.set(K2, 'mine')
  await a.store.flushDb()
  assert.equal(a.store.get(K1), undefined)
  assert.equal(high.writes, 0)
  assert.equal((high.doc as { version: number }).version, 3)

  const low = new FakeDb()
  low.doc = { version: 1, entries: { [K1]: { value: 'old form' } } }
  const b = device(low)
  await open(b, [K1])
  // Version 1 is read with a time of 0.
  assert.equal(b.store.get(K1), 'old form')
  b.store.set(K2, 'new')
  await b.store.flushDb()
  assert.equal((low.doc as { version: number }).version, 2)
  assert.equal(low.entries()[K1].updatedAt, 0)
  assert.equal(low.entries()[K2].value, 'new')

  const broken = new FakeDb()
  broken.doc = { nonsense: true }
  const c = device(broken)
  await open(c, [K1])
  c.store.set(K1, 'x')
  await c.store.flushDb()
  assert.equal((broken.doc as { version: number }).version, 2)
})

test('keys of the document that the page does not have stay, until they are 30 days old', async () => {
  const db = new FakeDb()
  const now = 100 * PRUNE_AFTER_MS
  db.doc = {
    version: 2,
    entries: {
      'old:task:x': { value: 'ancient', updatedAt: now - PRUNE_AFTER_MS - 1 },
      'old:task:gone': { deletedAt: now - PRUNE_AFTER_MS - 1 },
      'other:task:y': { value: 'recent', updatedAt: now - 1000 }
    }
  }
  const d = device(db, { now })
  await open(d, [K1])
  d.store.set(K1, 'new')
  await d.store.flushDb()
  const keys = Object.keys(db.entries()).sort()
  assert.deepEqual(keys, [K1, 'other:task:y'].sort())
  // Not on the screen, though: the page does not have them.
  assert.equal(d.store.get('other:task:y'), undefined)
})

test('a key removed on one device is removed on the other, and a withdrawn instruction is not a removal', async () => {
  const db = new FakeDb()
  const a = device(db, { now: 1000 })
  const b = device(db, { now: 1000 })
  await open(a, [K1, instructionKey('e1')])
  await open(b, [K1, instructionKey('e1')])
  a.store.set(K1, 'text')
  a.store.set(instructionKey('e1'), null, { sentState: 'run' })
  await a.store.flushDb()
  b.store.set(K2, 'b writes too')
  await b.store.flushDb()
  assert.equal(b.store.get(K1), 'text')
  assert.equal(b.store.getEntry(instructionKey('e1'))?.value, null)
  assert.equal(db.entries()[instructionKey('e1')].deletedAt, undefined)

  a.clock.now = 2000
  a.store.remove(K1)
  await a.store.flushDb()
  assert.equal(db.entries()[K1].deletedAt, 2000)
  b.store.set(K2, 'b writes again')
  await b.store.flushDb()
  assert.equal(b.store.get(K1), undefined)
  assert.equal(b.store.getEntry(instructionKey('e1'))?.value, null)
})

test('the notice for a dropped answer is for local answers only, once per key, and never for keys that come from the database', async () => {
  const db = new FakeDb()
  db.doc = { version: 2, entries: { [D1]: { value: { choice: 'A', note: '' }, updatedAt: 5 } } }
  const storage = new MemoryStorage()
  const first = device(db, { storage })
  await open(first, [K1])
  assert.deepEqual(first.store.notices, [])
  assert.ok(db.entries()[D1])

  const local = new MemoryStorage()
  local.data.set('page', JSON.stringify({ version: 2, entries: { [D1]: { value: { choice: 'A', note: '' }, updatedAt: 5 } } }))
  const a = device(null, { storage: local })
  await open(a, [K1])
  assert.deepEqual(a.store.notices, ['discarded-answers'])
  await a.store.flush()
  const b = device(null, { storage: local })
  await open(b, [K1])
  assert.deepEqual(b.store.notices, [])
})

test('a key changed on this screen is never replaced by the database, even when this clock is behind', async () => {
  const db = new FakeDb()
  const a = device(db, { now: 1000 })
  const b = device(db, { now: 5000 })
  await open(a, [K1])
  await open(b, [K1])
  b.store.set(K1, 'from b')
  await b.store.flushDb()
  let emits = 0
  a.store.subscribe(() => { emits++ })
  a.store.set(K1, 'typed on a')
  const before = emits
  await a.store.flushDb()
  assert.equal(a.store.get(K1), 'typed on a')
  assert.equal(emits, before)
  assert.equal(db.entries()[K1].value, 'typed on a')
  // Its time is moved past the document's, so that the other device takes it.
  assert.ok((db.entries()[K1].updatedAt as number) > 5000)
  const c = device(db, { now: 6000 })
  await open(c, [K1])
  assert.equal(c.store.get(K1), 'typed on a')
})

test('a key this screen has written is released: a newer answer from another device is taken later, not overwritten', async () => {
  const db = new FakeDb()
  const pc = device(db, { now: 1000 })
  const phone = device(db, { now: 2000 })
  const Q1 = decisionKey('e1', 'q1')
  const Q2 = decisionKey('e1', 'q2')
  await open(pc, [Q1, Q2])
  await open(phone, [Q1, Q2])
  pc.store.set(Q1, { choice: 'A', note: '' })
  await pc.store.flushDb()
  phone.clock.now = 3000
  phone.store.set(Q1, { choice: 'B', note: '' })
  phone.store.set(Q2, 'phone msg')
  await phone.store.flushDb()
  assert.deepEqual(db.entries()[Q1].value, { choice: 'B', note: '' })
  // The PC is still open with its old Q1, and now answers Q2.
  pc.clock.now = 4000
  pc.store.set(Q2, { choice: 'C', note: '' })
  await pc.store.flushDb()
  assert.deepEqual(db.entries()[Q1].value, { choice: 'B', note: '' })
  assert.deepEqual(pc.store.get(Q1), { choice: 'B', note: '' })
  assert.deepEqual(db.entries()[Q2].value, { choice: 'C', note: '' })
})

test('removing a key the store does not hold still leaves a tombstone', async () => {
  const db = new FakeDb()
  db.doc = { version: 2, entries: { [K1]: { value: 'db', updatedAt: 10 } } }
  let release: () => void = () => {}
  db.gate = new Promise<void>(resolve => { release = resolve })
  const d = device(db, { now: 20 })
  await d.store.load([K1])
  d.store.remove(K1)
  release()
  await d.store.whenDbSettled()
  assert.equal(d.store.get(K1), undefined)
  await d.store.flushDb()
  assert.equal(db.entries()[K1].deletedAt, 20)
  assert.equal(db.entries()[K1].value, undefined)
})

test('nothing is read or written on a flush when nothing changed since the last write', async () => {
  const db = new FakeDb()
  const d = device(db)
  await open(d, [K1])
  d.store.set(K1, 'x')
  await d.store.flushDb()
  const reads = db.reads
  const writes = db.writes
  await d.store.flushDb()
  assert.equal(db.reads, reads)
  assert.equal(db.writes, writes)
})

test('a failed first read of the database is tried again at the next change, a few times', async () => {
  const db = new FakeDb()
  db.failRead = true
  const d = device(db)
  await open(d, [K1])
  d.store.set(K1, 'one')
  await d.store.whenDbSettled()
  await d.store.flushDb()
  assert.equal(db.writes, 0)
  db.failRead = false
  d.store.set(K1, 'two')
  await d.store.whenDbSettled()
  await d.store.flushDb()
  assert.equal(db.entries()[K1].value, 'two')
})

test('a listener that throws does not stop the saving or the database', async () => {
  const db = new FakeDb()
  const d = device(db)
  const log = console.error
  console.error = () => {}
  try {
    d.store.subscribe(() => { throw new Error('listener') })
    await open(d, [K1])
    d.store.set(K1, 'kept')
    await d.store.flushDb()
    assert.equal(db.entries()[K1].value, 'kept')
  } finally {
    console.error = log
  }
})

test('a page without a database works with localStorage alone and writes nothing else', async () => {
  const d = device(null)
  await open(d, [K1])
  d.store.set(K1, 'x')
  await d.store.flush()
  await d.store.flushDb()
  assert.equal(JSON.parse(d.storage.data.get('page') as string).entries[K1].value, 'x')
})

test('database writes wait for a quiet moment, and carry the latest state once', async () => {
  const db = new FakeDb()
  const d = device(db)
  await open(d, [K1])
  const before = db.writes
  d.store.set(K1, 'one')
  d.store.set(K1, 'two')
  d.store.set(K1, 'three')
  assert.equal(db.writes, before)
  await new Promise(resolve => setTimeout(resolve, 80))
  await d.store.flushDb()
  assert.equal(db.entries()[K1].value, 'three')
  assert.ok(db.writes - before <= 2)
})

test('artifactDb asks the host for the database and the user, and treats every failure as no database', async () => {
  const paths: string[] = []
  const stored = new Map<string, unknown>()
  const host = {
    use: async (name: string) => {
      if (name === 'db') {
        return { doc: (path: string) => { paths.push(path); return { get: async () => ({ exists: stored.has(path), data: () => stored.get(path) }), set: async (doc: unknown) => { stored.set(path, doc) } } } }
      }
      return { id: async () => 'u1' }
    }
  }
  const adapter = await artifactDb('my/page', host)
  assert.ok(adapter)
  assert.deepEqual(await adapter!.read(), { exists: false })
  await adapter!.write({ version: 2, entries: {} })
  assert.deepEqual(await adapter!.read(), { exists: true, data: { version: 2, entries: {} } })
  assert.equal(paths[0], 'data/users/u1/wakariyasu-my%2Fpage')
  const again = await artifactDb('wakariyasu-session-status', host)
  await again!.read()
  assert.equal(paths[1], 'data/users/u1/wakariyasu-session-status')
  assert.notEqual((await artifactDb('a/b', host), paths.at(-1)), 'x')

  assert.equal(await artifactDb('p', undefined), null)
  assert.equal(await artifactDb('p', {}), null)
  assert.equal(await artifactDb('p', { use: async () => { throw new Error('no') } }), null)
  assert.equal(await artifactDb('p', { use: async (name: string) => name === 'db' ? { doc: () => ({}) } : { id: async () => '' } }), null)
})

test('an answer in the database to an item that only the latest report has is shown once that report arrives', async () => {
  const db = new FakeDb()
  const a = device(db)
  await open(a, [D1])
  a.store.set(D1, { choice: 'A', note: '' })
  await a.store.flushDb()

  const b = device(db)
  await b.store.load([K1], { provisional: true })
  await b.store.whenDbSettled()
  assert.equal(b.store.get(D1), undefined)
  await b.store.follow([K1, D1])
  assert.deepEqual(b.store.get(D1), { choice: 'A', note: '' })
})
