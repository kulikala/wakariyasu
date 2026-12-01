import test from 'node:test'
import assert from 'node:assert/strict'
import installCopySelection from '../src/index.js'
import { computePosition } from '../src/position.js'

test('default export is the install function', () => {
  assert.equal(typeof installCopySelection, 'function')
})

test('positions the button just after the selection', () => {
  assert.deepEqual(computePosition({ right: 100, top: 200 }, 1000), {
    x: 104,
    y: 170,
  })
})

test('clamps the button inside the right edge', () => {
  assert.deepEqual(computePosition({ right: 980, top: 200 }, 1000), {
    x: 968,
    y: 170,
  })
})

test('clamps the button inside the left edge', () => {
  assert.deepEqual(computePosition({ right: -10, top: 200 }, 1000), {
    x: 4,
    y: 170,
  })
})

test('clamps the button inside the top edge', () => {
  assert.deepEqual(computePosition({ right: 100, top: 10 }, 1000), {
    x: 104,
    y: 4,
  })
})
