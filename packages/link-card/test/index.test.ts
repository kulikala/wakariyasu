import test from 'node:test'
import assert from 'node:assert/strict'
import installLinkCard from '../src/index.ts'
import { computePosition, isArtifact } from '../src/position.ts'

test('default export is the install function', () => {
  assert.equal(typeof installLinkCard, 'function')
})

test('tells artifact links from other links', () => {
  assert.equal(isArtifact('https://claude.ai/artifact/abc'), true)
  assert.equal(isArtifact('https://claude.ai/code/artifact/1234'), true)
  assert.equal(isArtifact('https://claude.ai/chat/1234'), false)
  assert.equal(isArtifact('https://example.com/artifact/1'), false)
})

test('puts the card below the link', () => {
  assert.deepEqual(computePosition({ left: 100, bottom: 200 }, 300, 1000), { x: 100, y: 206 })
})

test('keeps the card inside the right edge', () => {
  assert.deepEqual(computePosition({ left: 900, bottom: 200 }, 300, 1000), { x: 692, y: 206 })
})

test('keeps the card inside the left edge', () => {
  assert.deepEqual(computePosition({ left: -20, bottom: 200 }, 300, 1000), { x: 8, y: 206 })
})
