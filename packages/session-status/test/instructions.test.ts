import test from 'node:test'
import assert from 'node:assert/strict'
import {
  INSTRUCTIONS, cancelInstruction, effortColor, effortHue, instructionText, instructionView, instructionsFor,
  isInstructionId, isInstructionInForce
} from '../src/lib/states.ts'
import { PageStore, instructionKey } from '../src/answers/store.ts'
import { recordSentInstructions } from '../src/answers/answer.ts'
import type { EffortState } from '../src/lib/types.ts'

const ids = (state: EffortState): string[][] => instructionsFor(state).map(group => group.map(def => def.id))

test('running efforts offer the five groups of D-7 in order of effect', () => {
  assert.deepEqual(ids('run'), [['report'], ['top', 'later'], ['wait', 'pause', 'stop'], ['finish']])
})

test('waiting and on-hold efforts offer report, resume, then finish and archive', () => {
  const expected = [['report'], ['resume'], ['finish', 'archive']]
  assert.deepEqual(ids('wait'), expected)
  assert.deepEqual(ids('hold'), expected)
})

test('a done effort can be reopened or archived, an archived one only reopened', () => {
  assert.deepEqual(ids('done'), [['reopen'], ['archive']])
  assert.deepEqual(ids('archive'), [['reopen']])
})

test('every instruction names its label and help in labels.json and is chosen in at least one state', () => {
  const states: EffortState[] = ['run', 'done', 'wait', 'hold', 'archive']
  for (const def of INSTRUCTIONS) {
    assert.match(def.labelKey, /^instruction[A-Z]/)
    assert.equal(def.helpKey, def.labelKey + 'Help')
    assert.ok(states.some(state => instructionsFor(state).flat().includes(def)), def.id)
  }
  assert.equal(new Set(INSTRUCTIONS.map(def => def.id)).size, INSTRUCTIONS.length)
})

test('instructionText names a listed instruction and keeps free text as written', () => {
  const L = { instructionStop: 'Stop now' }
  assert.equal(isInstructionId('stop'), true)
  assert.equal(isInstructionId('Wait until 12/20'), false)
  assert.equal(instructionText('stop', L), 'Stop now')
  assert.equal(instructionText('Wait until 12/20', L), 'Wait until 12/20')
})

test('an unsent instruction is in force in any state', () => {
  assert.equal(isInstructionInForce({ value: 'stop' }, 'run'), true)
  assert.equal(isInstructionInForce({ value: 'stop' }, 'hold'), true)
})

test('a sent instruction is in force until the effort state changes (I-34)', () => {
  const entry = { value: 'stop', sentState: 'run' as const }
  assert.equal(isInstructionInForce(entry, 'run'), true)
  assert.equal(isInstructionInForce(entry, 'hold'), false)
  assert.equal(isInstructionInForce(undefined, 'run'), false)
})

test('instructionView offers cancel only for a chosen instruction that is in force', () => {
  assert.deepEqual(instructionView(undefined, 'run'), { value: null, sent: false, cancellable: false })
  assert.deepEqual(instructionView({ value: 'wait' }, 'run'), { value: 'wait', sent: false, cancellable: true })
  assert.deepEqual(instructionView({ value: 'wait', sentState: 'run' }, 'run'), { value: 'wait', sent: true, cancellable: true })
  assert.deepEqual(instructionView({ value: 'wait', sentState: 'run' }, 'wait'), { value: null, sent: false, cancellable: false })
  // A cancelled instruction that was sent has no value to show or cancel again.
  assert.deepEqual(instructionView({ value: null, sentState: 'run' }, 'run'), { value: null, sent: true, cancellable: false })
  assert.deepEqual(instructionView({ value: '  ' }, 'run'), { value: null, sent: false, cancellable: false })
})

test('cancelling an unsent instruction leaves nothing behind', () => {
  const store = new PageStore()
  store.set(instructionKey('e1'), 'stop')
  cancelInstruction(store, instructionKey('e1'), 'run')
  assert.equal(store.getEntry(instructionKey('e1')), undefined)
  assert.equal(store.activeInstruction('e1', 'run'), undefined)
})

test('cancelling a sent instruction keeps a cancelled record until the state changes', () => {
  const store = new PageStore()
  store.set(instructionKey('e1'), 'stop', { sentState: 'run' })
  cancelInstruction(store, instructionKey('e1'), 'run')
  assert.deepEqual(store.activeInstruction('e1', 'run'), { value: null, sentState: 'run' })
  assert.equal(store.activeInstruction('e1', 'hold'), undefined)
})

test('cancelling does nothing to an instruction sent in a state the effort has left', () => {
  const store = new PageStore()
  store.set(instructionKey('e1'), 'stop', { sentState: 'run' })
  cancelInstruction(store, instructionKey('e1'), 'hold')
  assert.deepEqual(store.getEntry(instructionKey('e1')), { value: 'stop', sentState: 'run' })
})

test('an effort keeps its own hue, or one taken from its id', () => {
  assert.equal(effortHue('a', 255), 255)
  assert.equal(effortHue('parts'), effortHue('parts'))
  assert.ok(effortHue('parts') >= 0 && effortHue('parts') < 360)
  assert.equal(effortColor('a', 10), 'oklch(0.6 0.13 10)')
})

test('an instruction sent in run does not come back when the effort goes run, hold, run', () => {
  const store = new PageStore()
  store.set(instructionKey('e1'), 'stop', { sentState: 'run' })
  assert.deepEqual(store.activeInstruction('e1', 'run'), { value: 'stop', sentState: 'run' })
  assert.equal(store.activeInstruction('e1', 'hold'), undefined)
  assert.equal(store.getEntry(instructionKey('e1')), undefined)
  assert.equal(store.activeInstruction('e1', 'run'), undefined)
})

test('recordSentInstructions drops an instruction sent in another state', () => {
  const store = new PageStore()
  store.set(instructionKey('e1'), 'stop', { sentState: 'run' })
  store.set(instructionKey('e2'), 'report')
  const data = { efforts: [{ id: 'e1', state: 'hold' }, { id: 'e2', state: 'run' }] } as never
  recordSentInstructions(data, store)
  assert.equal(store.getEntry(instructionKey('e1')), undefined)
  assert.deepEqual(store.getEntry(instructionKey('e2')), { value: 'report', sentState: 'run' })
})
