import test from 'node:test'
import assert from 'node:assert/strict'
import { ASKED_KEPT, readAsked, readStatuses, requestChannel, wakeText } from '../src/answers/send.ts'

// A host with a database, a user and comments, as the artifact runtime offers them.
function fakeHost (options: { owner?: boolean; comments?: boolean; availability?: string; fail?: string; db?: boolean } = {}) {
  const docs = new Map<string, unknown>()
  const listeners = new Map<string, (snap: { exists: boolean; data (): unknown }) => void>()
  const sends: Record<string, unknown>[] = []
  const writes: string[] = []
  let n = 0
  const doc = (path: string) => ({
    async get () { return { exists: docs.has(path), data: () => docs.get(path) } },
    async set (value: unknown) { writes.push(path); docs.set(path, value) },
    onSnapshot (next: (snap: { exists: boolean; data (): unknown }) => void) { listeners.set(path, next); return () => listeners.delete(path) }
  })
  const comments = {
    async anchorFor () { return { path: 'h1', x: 0, y: 0 } },
    async canSendToClaude () { return options.availability ?? 'available' },
    async sendToClaude (target: Record<string, unknown>) {
      sends.push(target)
      if (options.fail && 'threadId' in target) { const e = { code: options.fail }; throw e }
      return { threadId: 't' + (++n), commentId: 'c' + n }
    }
  }
  const host = {
    async use (name: string) {
      if (name === 'db') return options.db === false ? null : { doc }
      if (name === 'user') return { async id () { return 'u1' }, async isOwner () { return options.owner ?? true } }
      if (name === 'comments') return options.comments === false ? null : comments
      return null
    }
  }
  const status = (data: unknown) => { docs.set('status/u1', data); listeners.get('status/u1')?.({ exists: true, data: () => data }) }
  return { host, docs, sends, writes, status }
}
const at = {} as Element

test('there is no channel without a host, a database or a user', async () => {
  assert.equal(await requestChannel(undefined), null)
  assert.equal(await requestChannel(fakeHost({ db: false }).host), null)
})

test('the channel knows the owner and the paths of the viewer\'s documents', async () => {
  const c = (await requestChannel(fakeHost({ owner: false }).host))!
  assert.equal(c.owner, false)
  assert.equal(c.requestsPath, 'requests/u1')
  assert.equal(c.statusPath, 'status/u1')
})

test('without comments the availability is off; an unknown answer is off too', async () => {
  assert.equal(await (await requestChannel(fakeHost({ comments: false }).host))!.availability(), 'off')
  assert.equal(await (await requestChannel(fakeHost({ availability: 'maybe' }).host))!.availability(), 'off')
  assert.equal(await (await requestChannel(fakeHost({ availability: 'no_session' }).host))!.availability(), 'no_session')
})

test('a request goes into the viewer\'s requests document and the comment only names it', async () => {
  const f = fakeHost()
  const c = (await requestChannel(f.host))!
  await c.save('r-1', { kind: 'answers', page: 'p', text: 'answers', revision: 2, sentAt: 'x' })
  await c.wake('r-1', at)
  assert.deepEqual((f.docs.get('requests/u1') as { requests: Record<string, { text: string }> }).requests['r-1'].text, 'answers')
  assert.equal(f.sends[0].text, wakeText('requests/u1', 'r-1'))
  assert.equal(f.sends[0].text, 'wakariyasu session-status request requests/u1 r-1')
})

test('a new request replaces those the session has not received, and keeps those it works on', async () => {
  const f = fakeHost()
  const c = (await requestChannel(f.host))!
  c.onStatus(() => {})
  const entry = { kind: 'answers' as const, page: 'p', text: 't', revision: 0, sentAt: 'x' }
  await c.save('r-1', entry)
  await c.save('r-2', entry)
  f.status({ 'r-2': { state: 'working' } })
  await c.save('r-3', entry)
  assert.deepEqual(Object.keys((f.docs.get('requests/u1') as { requests: object }).requests), ['r-2', 'r-3'])
  await c.forget(['r-2'])
  assert.deepEqual(Object.keys((f.docs.get('requests/u1') as { requests: object }).requests), ['r-3'])
})

test('forgetting a request that is not there writes nothing', async () => {
  const f = fakeHost()
  const c = (await requestChannel(f.host))!
  await c.forget(['r-9'])
  assert.deepEqual(f.writes, [])
})

test('the open page keeps one thread, and a full thread makes the next comment start a new one', async () => {
  const f = fakeHost()
  const c = (await requestChannel(f.host))!
  await c.wake('r-1', at)
  await c.wake('r-2', at)
  assert.ok('anchor' in f.sends[0])
  assert.equal(f.sends[1].threadId, 't1')
  const full = fakeHost({ fail: 'reply_limit' })
  const again = (await requestChannel(full.host))!
  await again.wake('r-1', at)
  await again.wake('r-2', at)
  assert.ok('anchor' in full.sends[2])
})

test('statuses keep only the known states', () => {
  assert.deepEqual(readStatuses({ a: { state: 'done' }, b: { state: 'odd' }, c: { state: 'failed', reason: 'no' }, d: null }), { a: { state: 'done' }, c: { state: 'failed', reason: 'no' } })
  assert.deepEqual(readStatuses(null), {})
})

test('a request with messages keeps them under asked, the latest few, after the request itself is forgotten', async () => {
  const f = fakeHost()
  const c = (await requestChannel(f.host))!
  c.onAsked(() => {})
  for (let i = 0; i < ASKED_KEPT + 2; i++) {
    const sentAt = '2026-12-22T03:' + String(i).padStart(2, '0') + ':00Z'
    await c.save('r-' + i, { kind: 'answers', page: 'p', text: 't', revision: 0, sentAt, messages: [{ key: 'page', label: '', text: 'q' + i }] })
  }
  await c.forget(['r-' + (ASKED_KEPT + 1)])
  const doc = f.docs.get('requests/u1')
  const asked = readAsked(doc)
  assert.equal(Object.keys(asked).length, ASKED_KEPT)
  assert.ok(asked['r-' + (ASKED_KEPT + 1)])
  assert.ok(!asked['r-0'])
})

test('statuses keep the answers that are text, under their keys', () => {
  const s = readStatuses({ a: { state: 'done', answers: [{ key: 'page', text: 'yes' }, { key: 'x', text: 3 }, { text: 'no key' }] } })
  assert.deepEqual(s.a.answers, [{ key: 'page', text: 'yes' }])
})
