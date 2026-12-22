import { test } from 'node:test'
import assert from 'node:assert/strict'
import { exchanges, exchangesAt, sentTime, stateText, strayExchanges } from '../src/answers/exchange.ts'

const asked = {
  r1: { sentAt: '2026-12-22T03:00:00Z', messages: [{ key: 'page', label: '', text: 'Q1' }, { key: 'task:a', label: 'Task A', text: 'Q2' }] },
  r2: { sentAt: '2026-12-22T04:00:00Z', messages: [{ key: 'page', label: '', text: 'Q3' }] }
}

test('each message gets the answer written under its key, oldest first', () => {
  const all = exchanges(asked, {
    r1: { state: 'done', answers: [{ key: 'page', text: 'A1' }, { key: 'task:a', text: 'A2' }] },
    r2: { state: 'working' }
  })
  assert.deepEqual(all.map(e => [e.question, e.answer, e.state]), [['Q1', 'A1', 'done'], ['Q2', 'A2', 'done'], ['Q3', '', 'working']])
  assert.deepEqual(exchangesAt(all, ['task:a']).map(e => e.answer), ['A2'])
})

test('an answer to a place the request had no message on is kept, and one the page does not show goes astray', () => {
  const all = exchanges(asked, { r2: { state: 'done', answers: [{ key: 'gone', text: 'A' }] } })
  const stray = strayExchanges(all, new Set(['page', 'task:a']))
  assert.deepEqual(stray.map(e => [e.key, e.question, e.answer]), [['gone', '', 'A']])
})

test('a request without a status shows its messages as waiting', () => {
  const all = exchanges(asked, {})
  assert.ok(all.every(e => e.state === '' && e.answer === ''))
})

test('the time of a message shows the date too when it was not today', () => {
  const now = new Date(2026, 11, 22, 15, 0)
  assert.equal(sentTime(new Date(2026, 11, 22, 9, 5).toISOString(), now), '09:05')
  assert.equal(sentTime(new Date(2026, 11, 20, 9, 5).toISOString(), now), '12/20 09:05')
})

test('an exchange without an answer says how the request stands', () => {
  const L = { exchangeWaiting: 'w', exchangeWorking: 'k', exchangeNoAnswer: 'n', exchangeFailed: 'f {reason}', exchangeFailedPlain: 'fp' }
  const base = { id: 'r', sentAt: '', key: 'page', label: '', question: 'q', answer: '', reason: '' }
  assert.deepEqual(['', 'received', 'working', 'done', 'failed'].map(state => stateText({ ...base, state } as never, L)), ['w', 'k', 'k', 'n', 'fp'])
  assert.equal(stateText({ ...base, state: 'failed', reason: 'x' } as never, L), 'f x')
})

test('a finished request counts as being worked on until the page holds the report that shows it', () => {
  const asked = { r1: { sentAt: '2026-12-22T00:00:00Z', messages: [{ key: 'page', label: '', text: 'Change it' }] } }
  const statuses = { r1: { state: 'done' as const, revision: 5 } }
  assert.equal(exchanges(asked, statuses, 4)[0].state, 'working')
  assert.equal(exchanges(asked, statuses, 5)[0].state, 'done')
})
