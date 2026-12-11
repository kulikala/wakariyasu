import test from 'node:test'
import assert from 'node:assert/strict'
import { isFoldedText } from '../src/lib/parts.ts'
import { PageStore, decisionKey } from '../src/answers/store.ts'

test('isFoldedText tells a folded note from plain text', () => {
  assert.equal(isFoldedText({ summary: 's', text: 't' }), true)
  assert.equal(isFoldedText('plain'), false)
  assert.equal(isFoldedText(undefined), false)
})

test('waiting keys drop out once a decision is answered by a choice or a message', () => {
  const store = new PageStore({ standalone: false })
  const keys = [decisionKey(null, 1), decisionKey(null, 2), decisionKey(null, 3)]
  assert.equal(store.waitingCount(keys), 3)
  store.set(keys[0], { choice: 'a', note: '' })
  store.set(keys[1], { choice: '', note: 'only a message' })
  assert.deepEqual(store.waitingKeys(keys), [keys[2]])
  assert.equal(store.waitingCount(keys), 1)
})
