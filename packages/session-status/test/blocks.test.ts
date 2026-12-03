import test from 'node:test'
import assert from 'node:assert/strict'
import { fill, links, toBlocks } from '../src/blocks.ts'

test('fill replaces placeholders', () => {
  assert.equal(fill('Hello {name}', { name: 'world' }), 'Hello world')
  assert.equal(fill('No {x}', {}), 'No {x}')
})

test('links splits urls', () => {
  const out = links('see https://example.com/path now')
  assert.deepEqual(out, [{ text: 'see ' }, { url: 'https://example.com/path', text: 'https://example.com/path' }, { text: ' now' }])
})

test('links takes a title in [text](url)', () => {
  const out = links('open [Status page](https://claude.ai/artifact/abc) now')
  assert.deepEqual(out, [{ text: 'open ' }, { url: 'https://claude.ai/artifact/abc', text: 'Status page' }, { text: ' now' }])
})


test('toBlocks paragraphs and lists', () => {
  const blocks = toBlocks('First para.\n\n- one\n- two')
  assert.equal(blocks.length, 2)
  assert.equal(blocks[0].kind, 'p')
  assert.equal(blocks[1].kind, 'ul')
  assert.equal(blocks[1].lines.length, 2)
})

test('toBlocks code spans', () => {
  const blocks = toBlocks('Use `code` here')
  assert.equal(blocks[0].lines[0][1].code, true)
  assert.equal(blocks[0].lines[0][1].text, 'code')
})
