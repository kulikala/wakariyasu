import test from 'node:test'
import assert from 'node:assert/strict'
import { followItem, itemKeys } from '../src/lib/keys.ts'

const name = (s: string): string => s

test('items of the same name get keys of their own', () => {
  assert.deepEqual(itemKeys(['a', 'b', 'a'], name), ['a', 'b', 'a#1'])
})

test('an item is followed to its new place, or lost when it is gone', () => {
  assert.equal(followItem(['a', 'b'], 1, ['x', 'a', 'b'], name), 2)
  assert.equal(followItem(['a', 'b'], 0, ['b'], name), -1)
  assert.equal(followItem(['a'], 3, ['a'], name), -1)
})
