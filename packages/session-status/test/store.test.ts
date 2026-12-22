import test from 'node:test'
import assert from 'node:assert/strict'
import { SENT_AT_KEY,
  DEFAULT_PAGE_ID,
  GLOBAL_STORE_KEY,
  LocalStorageAdapter,
  PACKAGE_VERSION,
  PageStore,
  SAVE_VERSION,
  decisionId,
  decisionKey,
  getStore,
  holdsDraft,
  instructionKey,
  isAnsweredValue,
  messageKey,
  processKey,
  showInput,
  stateKey,
  taskKey
} from '../src/answers/store.ts'
import type { SavedState, StorageAdapter } from '../src/answers/store.ts'

class MemoryStorage implements StorageAdapter {
  readonly data = new Map<string, string>()
  available = true
  failRead = false
  failWrite = false

  async isAvailable (): Promise<boolean> {
    return this.available
  }

  async read (name: string): Promise<string | null> {
    if (!this.available || this.failRead) throw new Error('read denied')
    return this.data.get(name) ?? null
  }

  async write (name: string, value: string): Promise<void> {
    if (!this.available || this.failWrite) throw new Error('write denied')
    this.data.set(name, value)
  }
}

type PlainState = { version: number; entries: Record<string, { value: unknown; sentState?: string; updatedAt?: number; deletedAt?: number }>; shown?: string[] }

function savedOf (storage: MemoryStorage, name: string): PlainState {
  return JSON.parse(storage.data.get(name) as string) as PlainState
}

test('state keys name the effort, the part and the item', () => {
  assert.equal(stateKey('e1', 'decision', 'd1'), 'e1:decision:d1')
  assert.equal(stateKey(null, 'task', 3), 'page:task:3')
  assert.equal(stateKey(undefined, 'process', 'p1-s2'), 'page:process:p1-s2')
  assert.equal(decisionKey('e1', 'd1'), 'e1:decision:d1')
  assert.equal(taskKey('e2', 'build'), 'e2:task:build')
  assert.equal(processKey('e2', 'deploy'), 'e2:process:deploy')
  assert.equal(messageKey(null, 'page'), 'page:message:page')
  // An instruction belongs to the effort, so its key is the effort's id.
  assert.equal(instructionKey('e1'), 'e1')
})

test('the same number in two efforts is two keys', () => {
  assert.notEqual(decisionKey('e1', 1), decisionKey('e2', 1))
  assert.equal(decisionKey('e1', 1), decisionKey('e1', '1'))
})

test('a message alone answers a decision, and whitespace does not', () => {
  assert.equal(isAnsweredValue(undefined), false)
  assert.equal(isAnsweredValue(null), false)
  assert.equal(isAnsweredValue({ choice: '', note: '' }), false)
  assert.equal(isAnsweredValue({ choice: '', note: '   ' }), false)
  assert.equal(isAnsweredValue({ choice: '', note: 'later' }), true)
  assert.equal(isAnsweredValue({ choice: 'B', note: '' }), true)
  assert.equal(isAnsweredValue({ choice: 'B', note: '  ' }), true)
  assert.equal(isAnsweredValue('  '), false)
  assert.equal(isAnsweredValue('a message'), true)
})

test('a cancelled instruction is not a draft', () => {
  assert.equal(holdsDraft({ value: null, sentState: 'run' }), false)
  assert.equal(holdsDraft({ value: { choice: '', note: 'note' } }), true)
  assert.equal(holdsDraft({ value: 'x' }), true)
  assert.equal(holdsDraft(undefined), false)
})

test('a part placed alone hides its input unless the attribute asks for it', () => {
  assert.equal(showInput(false, undefined), true)
  assert.equal(showInput(false, false), false)
  assert.equal(showInput(false, true), true)
  assert.equal(showInput(true, undefined), false)
  assert.equal(showInput(true, false), false)
  assert.equal(showInput(true, true), true)

  const page = new PageStore({ storage: new MemoryStorage(), standalone: false })
  const alone = new PageStore({ storage: new MemoryStorage(), standalone: true })
  assert.equal(page.showInput(undefined), true)
  assert.equal(alone.showInput(undefined), false)
  assert.equal(alone.showInput(true), true)
})

test('save writes the version and one entry per key, then load restores it', async () => {
  const storage = new MemoryStorage()
  const before = new PageStore({ pageId: 'p1', storage, now: () => 1000 })
  before.set(decisionKey('e1', 'd1'), { choice: 'B', note: 'because' })
  before.set(taskKey('e1', 't1'), 'please check this')
  before.set(messageKey(null, 'page'), 'overall')
  before.set(instructionKey('e1'), 'wait', { sentState: 'run' })
  await before.flush()

  const raw = savedOf(storage, 'p1')
  assert.equal(raw.version, SAVE_VERSION)
  assert.deepEqual(Object.keys(raw).sort(), ['entries', 'version'])
  assert.deepEqual(raw.entries[decisionKey('e1', 'd1')], { value: { choice: 'B', note: 'because' }, updatedAt: 1000 })
  assert.deepEqual(raw.entries[instructionKey('e1')], { value: 'wait', sentState: 'run', updatedAt: 1000 })
  // Each key holds its value and the time of its last change.
  assert.deepEqual(Object.keys(raw.entries[taskKey('e1', 't1')]).sort(), ['updatedAt', 'value'])

  const after = new PageStore({ pageId: 'p1', storage })
  const result = await after.load([
    decisionKey('e1', 'd1'),
    taskKey('e1', 't1'),
    messageKey(null, 'page'),
    instructionKey('e1')
  ])
  assert.equal(result.saved, true)
  assert.equal(result.restored, 4)
  assert.equal(result.discarded, 0)
  assert.deepEqual(after.get(decisionKey('e1', 'd1')), { choice: 'B', note: 'because' })
  assert.equal(after.get(taskKey('e1', 't1')), 'please check this')
  assert.equal(after.get(messageKey(null, 'page')), 'overall')
  assert.equal(after.get(instructionKey('e1')), 'wait')
  assert.equal(after.getEntry(instructionKey('e1'))?.sentState, 'run')
  assert.deepEqual(after.notices, [])
})

test('load drops keys the page no longer has, tells the tray, and prunes the save', async () => {
  const storage = new MemoryStorage()
  const before = new PageStore({ pageId: 'p2', storage })
  before.set(decisionKey('e1', 'kept'), { choice: '', note: 'message only' })
  before.set(decisionKey('e1', 'gone'), { choice: 'A', note: '' })
  before.set(taskKey('e1', 'gone-task'), 'a note')
  await before.flush()

  const after = new PageStore({ pageId: 'p2', storage })
  const result = await after.load([decisionKey('e1', 'kept')])
  assert.equal(result.restored, 1)
  assert.equal(result.discarded, 2)
  assert.equal(result.discardedWithAnswers, 2)
  assert.deepEqual(after.notices, ['discarded-answers'])
  assert.deepEqual(after.get(decisionKey('e1', 'kept')), { choice: '', note: 'message only' })
  assert.equal(after.get(decisionKey('e1', 'gone')), undefined)
  assert.equal(after.get(taskKey('e1', 'gone-task')), undefined)

  // The pruned state is written back, so a later load does not see the dropped keys.
  const pruned = savedOf(storage, 'p2')
  assert.deepEqual(Object.keys(pruned.entries), [decisionKey('e1', 'kept')])
})

test('a discarded key with nothing written is dropped without a notice', async () => {
  const storage = new MemoryStorage()
  const before = new PageStore({ pageId: 'p3', storage })
  before.set(decisionKey('e1', 'empty'), { choice: '', note: '  ' })
  await before.flush()

  const after = new PageStore({ pageId: 'p3', storage })
  const result = await after.load([])
  assert.equal(result.discarded, 1)
  assert.equal(result.discardedWithAnswers, 0)
  assert.deepEqual(after.notices, [])
})

test('a save of another version is not read back', async () => {
  const storage = new MemoryStorage()
  storage.data.set('p4', JSON.stringify({ version: SAVE_VERSION + 1, entries: { [decisionKey('e1', 'd1')]: { value: { choice: 'A', note: '' } } } }))

  const store = new PageStore({ pageId: 'p4', storage })
  const result = await store.load([decisionKey('e1', 'd1')])
  assert.equal(result.saved, false)
  assert.equal(result.restored, 0)
  assert.equal(store.get(decisionKey('e1', 'd1')), undefined)
  assert.deepEqual(store.notices, [])
  // The old save is left as it was.
  assert.equal(savedOf(storage, 'p4').version, SAVE_VERSION + 1)
})

test('a broken save is ignored', async () => {
  const storage = new MemoryStorage()
  storage.data.set('p5', 'not json')
  const store = new PageStore({ pageId: 'p5', storage })
  const result = await store.load([])
  assert.equal(result.saved, false)
  assert.equal(result.restored, 0)
  assert.deepEqual(store.notices, [])
})

test('a browser that cannot save still holds the answer and says so', async () => {
  const storage = new MemoryStorage()
  storage.available = false
  const store = new PageStore({ pageId: 'p6', storage })
  const result = await store.load([])
  assert.equal(result.saved, false)
  assert.deepEqual(store.notices, ['storage-unavailable'])

  store.set(decisionKey('e1', 'd1'), { choice: 'A', note: '' })
  await store.flush()
  assert.deepEqual(store.get(decisionKey('e1', 'd1')), { choice: 'A', note: '' })
  assert.deepEqual(store.notices, ['storage-unavailable'])
})

test('a write that throws is reported as cannot save', async () => {
  const storage = new MemoryStorage()
  storage.failWrite = true
  const store = new PageStore({ pageId: 'p7', storage })
  await store.load([])
  assert.deepEqual(store.notices, [])
  store.set(taskKey('e1', 't1'), 'draft')
  await store.flush()
  assert.equal(store.get(taskKey('e1', 't1')), 'draft')
  assert.deepEqual(store.notices, ['storage-unavailable'])

  storage.failWrite = false
  await store.save()
  assert.deepEqual(store.notices, [])
  assert.equal(savedOf(storage, 'p7').entries[taskKey('e1', 't1')].value, 'draft')
})

test('a read that throws is reported as cannot save', async () => {
  const storage = new MemoryStorage()
  storage.failRead = true
  const store = new PageStore({ pageId: 'p8', storage })
  const result = await store.load([])
  assert.equal(result.saved, false)
  assert.deepEqual(store.notices, ['storage-unavailable'])
})

test('a save with no pageId uses the fixed name, not the title', async () => {
  const storage = new MemoryStorage()
  const store = new PageStore({ storage })
  assert.equal(store.name, DEFAULT_PAGE_ID)
  store.set(taskKey(null, 't1'), 'x')
  await store.flush()
  assert.equal(savedOf(storage, DEFAULT_PAGE_ID).entries[taskKey(null, 't1')].value, 'x')
  // The pageId, not the title, is the name.
  assert.equal(storage.data.has('a title'), false)
})

test('answered and waiting counts come from the same place', () => {
  const store = new PageStore({ storage: new MemoryStorage() })
  const keys = [decisionKey('e1', 1), decisionKey('e1', 2), decisionKey('e2', 1)]
  store.set(keys[0], { choice: 'A', note: '' })
  store.set(keys[1], { choice: '', note: 'message only' })
  assert.equal(store.isAnswered(keys[0]), true)
  assert.equal(store.isAnswered(keys[1]), true)
  assert.equal(store.isAnswered(keys[2]), false)
  assert.equal(store.answeredCount(keys), 2)
  assert.equal(store.waitingCount(keys), 1)
  assert.deepEqual(store.waitingKeys(keys), [keys[2]])
})

test('an instruction stays while the effort state is the one it was sent with', () => {
  const store = new PageStore({ storage: new MemoryStorage() })
  const key = instructionKey('e1')
  store.set(key, 'wait', { sentState: 'run' })
  assert.equal(store.activeInstruction('e1', 'run')?.value, 'wait')
  // The agent changed the effort state: the instruction is done.
  assert.equal(store.activeInstruction('e1', 'done'), undefined)

  // Not sent yet: still in force.
  store.set(key, 'pause')
  assert.equal(store.activeInstruction('e1', 'done')?.value, 'pause')

  // Cancelled after sending: null with the sent state, so the answer text can show the cancellation until the state changes.
  store.set(key, null, { sentState: 'run' })
  assert.equal(store.activeInstruction('e1', 'run')?.value, null)
  assert.equal(store.activeInstruction('e1', 'done'), undefined)
})

test('getStore makes one state and fills in the words of later callers', () => {
  const global = globalThis as unknown as Record<string, unknown>
  const saved = global[GLOBAL_STORE_KEY]
  delete global[GLOBAL_STORE_KEY]
  try {
    const first = getStore({ pageId: 'p9', storage: new MemoryStorage(), labels: { a: 'A' }, lang: 'ja' })
    const second = getStore({ labels: { b: 'B' }, lang: 'en', standalone: true })
    assert.equal(first, second)
    assert.deepEqual(second.labels, { a: 'A', b: 'B' })
    assert.equal(second.lang, 'en')
    assert.equal(second.standalone, true)
    assert.equal(second.name, 'p9')
    assert.equal(first.showInput(undefined), false)
  } finally {
    if (saved === undefined) delete global[GLOBAL_STORE_KEY]
    else global[GLOBAL_STORE_KEY] = saved
  }
})

test('listeners hear about a change and can stop', () => {
  const store = new PageStore({ storage: new MemoryStorage() })
  let calls = 0
  const stop = store.subscribe(() => { calls++ })
  store.set(taskKey(null, 't1'), 'x')
  assert.equal(calls, 1)
  store.remove(taskKey(null, 't1'))
  assert.equal(calls, 2)
  stop()
  store.set(taskKey(null, 't1'), 'y')
  assert.equal(calls, 2)
})

class ThrowingStorage implements Storage {
  length = 0
  clear (): void { throw new Error('denied') }
  getItem (): string | null { throw new Error('denied') }
  key (): string | null { throw new Error('denied') }
  removeItem (): void { throw new Error('denied') }
  setItem (): void { throw new Error('denied') }
}

test('the localStorage adapter turns every thrown exception into cannot save', async () => {
  const store = new PageStore({ pageId: 'p10', storage: new LocalStorageAdapter(new ThrowingStorage()) })
  const result = await store.load([])
  assert.equal(result.saved, false)
  assert.deepEqual(store.notices, ['storage-unavailable'])

  store.set(decisionKey(null, 'd1'), { choice: 'A', note: '' })
  await store.flush()
  assert.deepEqual(store.get(decisionKey(null, 'd1')), { choice: 'A', note: '' })
  assert.deepEqual(store.notices, ['storage-unavailable'])
})

test('the global name carries the package version', () => {
  assert.equal(GLOBAL_STORE_KEY.includes(PACKAGE_VERSION.replace(/\./g, '_')), true)
  assert.equal(GLOBAL_STORE_KEY.endsWith(PACKAGE_VERSION.replace(/\./g, '_')), true)
})

test('decisionId uses the id, and the number for a decision without one', () => {
  assert.equal(decisionId({ id: 'd7', number: 3 }), 'd7')
  assert.equal(decisionId({ number: 3 }), '3')
  assert.equal(decisionKey(null, decisionId({ number: 3 })), 'page:decision:3')
})

test('a value set after load was called is not replaced by the saved one', async () => {
  const storage = new MemoryStorage()
  const key = decisionKey(null, 'd1')
  const other = decisionKey(null, 'd2')
  const before = new PageStore({ pageId: 'race1', storage })
  before.set(key, { choice: 'A', note: 'old' })
  before.set(other, { choice: 'B', note: '' })
  await before.flush()

  const after = new PageStore({ pageId: 'race1', storage })
  const loading = after.load([key, other])
  // The user answers while the saved state is still being read.
  after.set(key, { choice: 'C', note: 'new' })
  const result = await loading
  await after.flush()
  assert.deepEqual(after.get(key), { choice: 'C', note: 'new' })
  assert.deepEqual(after.get(other), { choice: 'B', note: '' })
  assert.equal(result.restored, 1)
  // The saved state keeps the restored answer and the new one.
  assert.deepEqual(savedOf(storage, 'race1').entries[key].value, { choice: 'C', note: 'new' })
  assert.deepEqual(savedOf(storage, 'race1').entries[other].value, { choice: 'B', note: '' })
})

test('a save asked for while load is pending does not wipe the saved answers', async () => {
  const storage = new MemoryStorage()
  const key = decisionKey(null, 'd1')
  const other = decisionKey(null, 'd2')
  const before = new PageStore({ pageId: 'race2', storage })
  before.set(key, { choice: 'A', note: '' })
  await before.flush()

  const after = new PageStore({ pageId: 'race2', storage })
  const loading = after.load([key, other])
  after.set(other, { choice: 'B', note: '' })
  await loading
  await after.flush()
  const saved = savedOf(storage, 'race2')
  assert.deepEqual(saved.entries[key].value, { choice: 'A', note: '' })
  assert.deepEqual(saved.entries[other].value, { choice: 'B', note: '' })
})

test('a key removed after load was called stays removed', async () => {
  const storage = new MemoryStorage()
  const key = decisionKey(null, 'd1')
  const before = new PageStore({ pageId: 'race3', storage })
  before.set(key, { choice: 'A', note: '' })
  await before.flush()

  const after = new PageStore({ pageId: 'race3', storage })
  const loading = after.load([key])
  after.remove(key)
  await loading
  await after.flush()
  assert.equal(after.get(key), undefined)
})

test('while the report may be an older one, saved entries of items it lacks wait for the latest report', async () => {
  const storage = new MemoryStorage()
  const before = new PageStore({ pageId: 'p1', storage })
  before.set(decisionKey(null, 'new'), { choice: 'A', note: '' })
  before.set(decisionKey(null, 'gone'), { choice: 'B', note: '' })
  before.set(instructionKey('e1'), 'stop', { sentState: 'run' })
  await before.flush()

  const after = new PageStore({ pageId: 'p1', storage })
  await after.load([decisionKey(null, 'old'), instructionKey('e1')], { provisional: true })
  assert.deepEqual(after.notices, [])
  // The older report gives the effort another state, which does not withdraw the instruction.
  assert.equal(after.activeInstruction('e1', 'wait'), undefined)
  after.set(messageKey(null, 'page'), 'typed meanwhile')
  await after.flush()
  assert.deepEqual(savedOf(storage, 'p1').entries[decisionKey(null, 'new')].value, { choice: 'A', note: '' })

  await after.follow([decisionKey(null, 'new'), instructionKey('e1'), messageKey(null, 'page')])
  assert.deepEqual(after.get(decisionKey(null, 'new')), { choice: 'A', note: '' })
  assert.equal(after.get(decisionKey(null, 'gone')), undefined)
  assert.deepEqual(after.notices, ['discarded-answers'])
  assert.equal(after.activeInstruction('e1', 'run')?.value, 'stop')
  assert.equal(after.get(messageKey(null, 'page')), 'typed meanwhile')
})

test('a later report drops the answers of the items it no longer has', async () => {
  const storage = new MemoryStorage()
  const store = new PageStore({ pageId: 'p1', storage })
  await store.load([taskKey(null, 'a'), taskKey(null, 'b')])
  store.set(taskKey(null, 'a'), 'one')
  store.set(taskKey(null, 'b'), 'two')
  await store.follow([taskKey(null, 'b'), taskKey(null, 'c')])
  assert.equal(store.get(taskKey(null, 'a')), undefined)
  assert.equal(store.get(taskKey(null, 'b')), 'two')
  assert.deepEqual(Object.keys(savedOf(storage, 'p1').entries), [taskKey(null, 'b')])
})

test('an answer that was sent leaves with its item without a notice; one changed after the send does not', async () => {
  let now = 1000
  const storage = new MemoryStorage()
  const store = new PageStore({ pageId: 'p1', storage, now: () => now })
  const keys = [decisionKey(null, 'sent'), decisionKey(null, 'later'), SENT_AT_KEY]
  await store.load(keys)
  store.set(keys[0], { choice: 'A', note: '' })
  store.set(keys[1], { choice: 'A', note: '' })
  now = 2000
  store.set(SENT_AT_KEY, String(store.time()))
  await store.follow([keys[1], SENT_AT_KEY])
  assert.deepEqual(store.notices, [])
  now = 3000
  store.set(keys[1], { choice: 'B', note: '' })
  await store.flush()
  const reopened = new PageStore({ pageId: 'p1', storage, now: () => now })
  await reopened.load([SENT_AT_KEY])
  assert.deepEqual(reopened.notices, ['discarded-answers'])
})
