import test from 'node:test'
import assert from 'node:assert/strict'
import { collectDeadlines, pickHeadingDeadline } from '../src/lib/deadlines.ts'
import { effortAnchor, effortDeadlinesId } from '../src/lib/states.ts'
import type { Effort } from '../src/lib/types.ts'

const effort: Effort = {
  id: 'parts',
  name: 'Parts',
  state: 'run',
  sections: [
    { type: 'goal', text: 'g' },
    { type: 'deadlines', items: [{ date: '2026-12-20', text: 'later' }, { date: '2026-12-08', text: 'over' }, { date: '2026-12-12', text: 'soon' }] }
  ]
}

test('the heading and the index pick the oldest passed deadline of the effort, and count the rest', () => {
  const items = collectDeadlines(undefined, [effort])
  assert.equal(items.length, 3)
  assert.ok(items.every(item => item.effort === 'parts'))
  assert.equal(pickHeadingDeadline(items, '2026-12-11')?.text, 'over')
  assert.equal(pickHeadingDeadline(items, '2026-12-01')?.text, 'over')
  assert.equal(pickHeadingDeadline(items.filter(i => i.text !== 'over'), '2026-12-11')?.text, 'soon')
})

test('anchors name the effort and its deadlines section', () => {
  assert.equal(effortAnchor('parts'), 'effort-parts')
  assert.equal(effortDeadlinesId('parts'), 'h-deadlines-parts')
})
