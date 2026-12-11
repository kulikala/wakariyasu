import test from 'node:test'
import assert from 'node:assert/strict'
import { accentStyle, parseWords, pickList } from '../src/lib/options.ts'

test('accent: one color colors the accent and the decision marks', () => {
  const style = accentStyle('#2f6b4f')!
  assert.equal(style['--color-accent'], '#2f6b4f')
  assert.equal(style['--color-decision'], '#2f6b4f')
  assert.match(style['--color-accent-soft'], /color-mix\(in oklab, #2f6b4f 14%/)
  assert.equal(style.display, 'contents')
})

test('accent: two colors become one value for the light and the dark appearance', () => {
  assert.equal(accentStyle('#2f6b4f  #8fd0a8')!['--color-accent'], 'light-dark(#2f6b4f, #8fd0a8)')
})

test('accent: no value gives no style', () => {
  assert.equal(accentStyle(''), undefined)
  assert.equal(accentStyle(undefined), undefined)
})

test('words: a JSON object or an object is taken; anything else gives no words', () => {
  assert.deepEqual(parseWords('{"colTask":"作業"}'), { colTask: '作業' })
  assert.deepEqual(parseWords({ colState: '状態' }), { colState: '状態' })
  assert.deepEqual(parseWords(''), {})
  const error = console.error
  console.error = () => {}
  try { assert.deepEqual(parseWords('{not json'), {}) } finally { console.error = error }
})

test('lists keep the known names in the given order, and fall back to every name', () => {
  const known = ['number', 'task', 'state', 'notes'] as const
  assert.deepEqual(pickList('state, task,unknown,state', known), ['state', 'task'])
  assert.deepEqual(pickList('', known), [...known])
  assert.deepEqual(pickList('nothing', known), [...known])
})
