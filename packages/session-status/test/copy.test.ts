import test from 'node:test'
import assert from 'node:assert/strict'
import { copyAndRecord, copyText } from '../src/answers/copy.ts'

test('copyText returns false when the browser offers no clipboard and no document', async () => {
  assert.equal(await copyText('hello'), false)
})

test('a copy that fails still records the state of the instructions', async () => {
  let recorded = 0
  const ok = await copyAndRecord('hello', () => { recorded++ })
  assert.equal(ok, false)
  assert.equal(recorded, 1)
})

test('a copy that works records the state of the instructions too', async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: { writeText: async () => {} } } })
  try {
    let recorded = 0
    const ok = await copyAndRecord('hello', () => { recorded++ })
    assert.equal(ok, true)
    assert.equal(recorded, 1)
  } finally {
    if (original) Object.defineProperty(globalThis, 'navigator', original)
    else delete (globalThis as unknown as Record<string, unknown>).navigator
  }
})
