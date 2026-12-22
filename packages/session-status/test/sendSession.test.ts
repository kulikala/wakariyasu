import { test } from 'node:test'
import assert from 'node:assert/strict'
import { peekSendSession, sendSession } from '../src/answers/sendSession.ts'
import type { AnswerRequest, AskedEntry, RequestChannel, RequestStatus } from '../src/answers/send.ts'

function fakeChannel (options: { fail?: boolean; availability?: string; owner?: boolean } = {}) {
  const saved: Record<string, AnswerRequest> = {}
  const woken: string[] = []
  const forgotten: string[] = []
  let listener: ((s: Record<string, RequestStatus>) => void) | null = null
  let askedListener: ((a: Record<string, AskedEntry>) => void) | null = null
  const channel: RequestChannel = {
    owner: options.owner ?? true,
    viewer: 'u1',
    requestsPath: 'requests/u1',
    statusPath: 'status/u1',
    async availability () { return (options.availability ?? 'available') as 'available' },
    async save (id, request) { saved[id] = request },
    async wake (id) { if (options.fail) throw new Error('no'); woken.push(id) },
    async forget (ids) { forgotten.push(...ids) },
    onStatus (next) { listener = next; return () => { listener = null } },
    onAsked (next) { askedListener = next; return () => { askedListener = null } }
  }
  return { channel, saved, woken, forgotten, status: (s: Record<string, RequestStatus>) => listener?.(s), asked: (a: Record<string, AskedEntry>) => askedListener?.(a), last: () => woken[woken.length - 1] }
}
const tick = () => new Promise(resolve => setTimeout(resolve, 0))
const at = {} as Element
const hooks = (log: string[]) => ({ onUnavailable: async () => { log.push('copy') }, onSent: () => { log.push('sent') } })
const waits = { receiptMs: 1000, sendMs: 1000, doneShownMs: 1000 }

test('a send saves the request, wakes the session, and goes from waiting to received to done', async () => {
  const f = fakeChannel()
  const session = sendSession('p-flow', async () => f.channel, waits)
  await tick()
  assert.equal(session.level.value, 'session')
  const log: string[] = []
  const running = session.send('answers', at, hooks(log))
  assert.equal(session.state.value, 'sending')
  await running
  const id = f.last()
  assert.equal(f.saved[id].text, 'answers')
  assert.equal(session.state.value, 'waiting')
  assert.deepEqual(log, ['sent'])
  f.status({ [id]: { state: 'received' } })
  assert.equal(session.state.value, 'received')
  // done in the status alone is not enough: the page must hold the report that shows the request.
  f.status({ [id]: { state: 'done', revision: 1 } })
  assert.equal(session.state.value, 'received')
  assert.deepEqual(f.forgotten, [id])
  session.reportArrived({ revision: 1 })
  assert.equal(session.state.value, 'done')
})

test('a revision raised by something else does not show the request applied', async () => {
  const f = fakeChannel()
  const session = sendSession('p-revision', async () => f.channel, waits)
  await tick()
  session.reportArrived({ revision: 3 })
  await session.send('answers', at, hooks([]))
  session.reportArrived({ revision: 4 })
  assert.equal(session.state.value, 'waiting')
  f.status({ [f.last()]: { state: 'done', revision: 5 } })
  assert.equal(session.state.value, 'received')
  session.reportArrived({ revision: 5 })
  assert.equal(session.state.value, 'done')
})

test('the report may arrive before the status, and a request that left the report unchanged is done at once', async () => {
  const f = fakeChannel()
  const session = sendSession('p-order', async () => f.channel, { ...waits, doneShownMs: 10 })
  await tick()
  await session.send('answers', at, hooks([]))
  session.reportArrived({ revision: 8 })
  f.status({ [f.last()]: { state: 'done', revision: 7 } })
  assert.equal(session.state.value, 'done')
  // Once shown, a later update does not show it again.
  await new Promise(resolve => setTimeout(resolve, 30))
  session.reportArrived({ revision: 9 })
  assert.equal(session.state.value, '')
  await session.send('a question', at, hooks([]))
  f.status({ [f.last()]: { state: 'done' } })
  assert.equal(session.state.value, 'done')
})

test('a report alone is no receipt', async () => {
  const f = fakeChannel()
  const session = sendSession('p-report', async () => f.channel, waits)
  await tick()
  await session.send('answers', at, hooks([]))
  session.reportArrived({ revision: 5 })
  assert.equal(session.state.value, 'waiting')
})

test('the session\'s failure shows its reason', async () => {
  const f = fakeChannel()
  const session = sendSession('p-refused', async () => f.channel, waits)
  await tick()
  await session.send('answers', at, hooks([]))
  f.status({ [f.last()]: { state: 'failed', reason: 'unknown letter' } })
  assert.equal(session.state.value, 'failed')
  assert.equal(session.reason.value, 'unknown letter')
  assert.equal(session.level.value, 'session')
})

test('the same page gets the same send state, so a redrawn page keeps a send that is waiting', async () => {
  const f = fakeChannel()
  const first = sendSession('p-redraw', async () => f.channel, waits)
  await tick()
  await first.send('answers', at, hooks([]))
  assert.equal(sendSession('p-redraw'), first)
  assert.equal(peekSendSession('p-redraw')?.state.value, 'waiting')
})

test('a failed send copies from then on; a session that went away makes the page copy at once', async () => {
  const failing = sendSession('p-fail', async () => fakeChannel({ fail: true }).channel, waits)
  await tick()
  await failing.send('answers', at, hooks([]))
  assert.equal(failing.state.value, 'failed')
  assert.equal(failing.level.value, 'database')
  const gone = sendSession('p-gone', async () => fakeChannel({ availability: 'no_session' }).channel, waits)
  await tick()
  assert.equal(gone.level.value, 'database')
  const log: string[] = []
  await gone.send('answers', at, hooks(log))
  assert.deepEqual(log, ['copy'])
  assert.equal(gone.state.value, '')
})

test('without a status in time the page falls to copying, and a late status brings it back', async () => {
  const f = fakeChannel()
  const session = sendSession('p-late', async () => f.channel, { ...waits, receiptMs: 10 })
  await tick()
  await session.send('answers', at, hooks([]))
  await new Promise(resolve => setTimeout(resolve, 30))
  assert.equal(session.state.value, 'unconfirmed')
  assert.equal(session.level.value, 'database')
  f.status({ [f.last()]: { state: 'received' } })
  assert.equal(session.state.value, 'received')
  assert.equal(session.level.value, 'session')
})

test('a viewer who is not the owner copies, and the copy carries no request', async () => {
  const session = sendSession('p-guest', async () => fakeChannel({ owner: false }).channel, waits)
  await tick()
  assert.equal(session.level.value, 'browser')
  assert.equal(session.copyRequest('answers'), null)
})

test('without a database the page copies', async () => {
  const session = sendSession('p-none', async () => null, waits)
  await tick()
  assert.equal(session.level.value, 'browser')
  assert.equal(session.copyRequest('answers'), null)
})

test('a copy at the database level saves a request that the session\'s status then follows', async () => {
  const f = fakeChannel({ availability: 'no_session' })
  const session = sendSession('p-copy', async () => f.channel, waits)
  await tick()
  session.reportArrived({ revision: 2 })
  const request = session.copyRequest('answers')!
  assert.equal(request.revision, 2)
  assert.equal(request.statusPath, 'status/u1')
  await tick()
  assert.equal(f.saved[request.id].text, 'answers')
  f.status({ [request.id]: { state: 'done' } })
  session.reportArrived({ revision: 3 })
  assert.equal(session.state.value, 'done')
})

test('a second press while sending does not send twice', async () => {
  const f = fakeChannel()
  const session = sendSession('p-twice', async () => f.channel, waits)
  await tick()
  const first = session.send('a', at, hooks([]))
  await session.send('b', at, hooks([]))
  await first
  assert.equal(f.woken.length, 1)
})

test('a send carries the messages, and the session\'s answers and the asked messages reach the page', async () => {
  const f = fakeChannel()
  const session = sendSession('p-dialog', async () => f.channel, waits)
  await tick()
  const messages = [{ key: 'page', label: '', text: 'What is left?' }]
  await session.send('answers', at, hooks([]), messages)
  const id = f.last()
  assert.deepEqual(f.saved[id].messages, messages)
  assert.equal(session.currentId.value, id)
  f.asked({ [id]: { sentAt: f.saved[id].sentAt, messages } })
  f.status({ [id]: { state: 'done', answers: [{ key: 'page', text: 'Two tasks.' }] } })
  assert.equal(session.asked.value[id].messages[0].text, 'What is left?')
  assert.equal(session.statuses.value[id].answers?.[0].text, 'Two tasks.')
})
