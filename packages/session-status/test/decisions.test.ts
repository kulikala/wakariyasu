import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { isAnsweredValue } from '../src/answers/store.ts'

// The component's plain script block holds the choice and color rules as functions without imports. Reading it back
// and stripping the types lets node:test check the rules without a browser or a Vue render.
const source = readFileSync(new URL('../src/sections/Decisions.vue', import.meta.url), 'utf8')
const block = source.match(/<script lang="ts">([\s\S]*?)<\/script>/)
if (!block) throw new Error('Decisions.vue has no plain <script lang="ts"> block')
const code = stripTypeScriptTypes(block[1])

interface DecisionLogic {
  parseChoice: (choice: string) => string[]
  isChosen: (choice: string, letter: string) => boolean
  toggleChoice: (choice: string, letter: string, multiple: boolean, order?: string[]) => string
  decisionCardClass: (answered: boolean) => string
  chooseInGroups: (choice: string, letter: string, groups: { multiple: boolean; options: { letter: string }[] }[]) => string
}

const logic = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64')) as DecisionLogic

test('a choice is read as the letters it holds', () => {
  assert.deepEqual(logic.parseChoice(''), [])
  assert.deepEqual(logic.parseChoice('EN'), ['EN'])
  assert.deepEqual(logic.parseChoice('EN, ZH'), ['EN', 'ZH'])
  assert.equal(logic.isChosen('EN,ZH', 'ZH'), true)
  assert.equal(logic.isChosen('EN,ZH', 'KO'), false)
})

test('a single question keeps only the letter picked last', () => {
  assert.equal(logic.toggleChoice('', 'A', false, ['A', 'B']), 'A')
  assert.equal(logic.toggleChoice('A', 'B', false, ['A', 'B']), 'B')
})

test('a multiple question adds and removes letters in the order of the options', () => {
  const order = ['EN', 'ZH', 'KO']
  assert.equal(logic.toggleChoice('', 'KO', true, order), 'KO')
  assert.equal(logic.toggleChoice('KO', 'EN', true, order), 'EN,KO')
  assert.equal(logic.toggleChoice('EN,KO', 'ZH', true, order), 'EN,ZH,KO')
  assert.equal(logic.toggleChoice('EN,ZH,KO', 'ZH', true, order), 'EN,KO')
})

test('an unanswered decision is colored and an answered one is not', () => {
  const unanswered = logic.decisionCardClass(false)
  const answered = logic.decisionCardClass(true)
  assert.match(unanswered, /decision/)
  assert.doesNotMatch(answered, /decision/)
  // A note alone answers the decision (I-24), so the color goes away with a message and no choice.
  assert.equal(logic.decisionCardClass(isAnsweredValue({ choice: '', note: 'a message' })), answered)
})

test('a choice in one list of a question leaves the other lists as they are', () => {
  const groups = [
    { multiple: false, options: [{ letter: 'A' }, { letter: 'B' }, { letter: 'C' }] },
    { multiple: false, options: [{ letter: 'D' }, { letter: 'E' }] },
    { multiple: true, options: [{ letter: 'F' }, { letter: 'G' }] }
  ]
  assert.equal(logic.chooseInGroups('', 'E', groups), 'E')
  assert.equal(logic.chooseInGroups('E', 'B', groups), 'B,E')
  assert.equal(logic.chooseInGroups('B,E', 'A', groups), 'A,E')
  assert.equal(logic.chooseInGroups('A,E', 'G', groups), 'A,E,G')
  assert.equal(logic.chooseInGroups('A,E,G', 'F', groups), 'A,E,F,G')
  assert.equal(logic.chooseInGroups('A,E,F,G', 'G', groups), 'A,E,F')
  assert.equal(logic.chooseInGroups('A', 'Z', groups), 'A')
})
