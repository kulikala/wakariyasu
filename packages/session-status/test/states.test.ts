import test from 'node:test'
import assert from 'node:assert/strict'
import { mapTask, summarize, STATES, TONES } from '../src/lib/states.ts'

const L = {
  stateDone: 'Done', stateInProgress: 'In progress', stateWaitingProcess: 'Waiting',
  stateWaitingDecision: 'Waiting decision', stateNotStarted: 'Not started',
  stateProblem: 'Problem', stateCancelled: 'Cancelled', decisionRef: ' ({n})'
}

test('mapTask known state', () => {
  const t = mapTask({ task: 'x', state: 'done' }, L)
  assert.equal(t.emoji, '✅')
  assert.equal(t.tone, 'done')
  assert.equal(t.baseLabel, 'Done')
  assert.equal(t.stateLabel, 'Done')
})

test('mapTask waiting_decision with decision', () => {
  const t = mapTask({ task: 'x', state: 'waiting_decision', decision: 2 }, L)
  assert.equal(t.stateLabel, 'Waiting decision (2)')
})

test('mapTask custom state', () => {
  const t = mapTask({ task: 'x', state: { emoji: '🔥', label: 'Hot' } }, L)
  assert.equal(t.emoji, '🔥')
  assert.equal(t.baseLabel, 'Hot')
  assert.equal(t.tone, 'todo')
})

test('summarize groups and orders', () => {
  const tasks = [
    mapTask({ task: 'a', state: 'done' }, L),
    mapTask({ task: 'b', state: 'problem' }, L),
    mapTask({ task: 'c', state: 'done' }, L)
  ]
  const s = summarize(tasks)
  assert.equal(s.length, 2)
  assert.equal(s[0].key, 'done')
  assert.equal(s[0].count, 2)
})
