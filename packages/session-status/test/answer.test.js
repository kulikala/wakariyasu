import test from 'node:test'
import assert from 'node:assert/strict'
import { buildAnswerText } from '../src/answer.js'

const L = {
  copyHeading: 'Answers to the decisions in "{title}"',
  asOf: 'As of {asOf}',
  copyAnswer: 'Answer',
  copyNoAnswer: '(no answer)',
  copyNote: 'Message',
  copyOverall: 'Message about the whole report',
  decisionRef: ' ({n})'
}

test('buildAnswerText no answers', () => {
  const data = { title: 'T', asOf: 'now', decisions: [] }
  const out = buildAnswerText({ data, decisions: [], answers: {}, overall: '', L })
  assert.equal(out, 'Answers to the decisions in "T"\nAs of now')
})

test('buildAnswerText with option and note', () => {
  const decisions = [{ number: 1, question: 'Q?', options: [{ letter: 'A', label: 'opt', text: 't' }] }]
  const answers = { 1: { choice: 'A', note: 'n' } }
  const data = { title: 'T', decisions }
  const out = buildAnswerText({ data, decisions, answers, overall: 'ov', L })
  assert.match(out, /1\. Q\?/)
  assert.match(out, /Answer: A \(opt\)/)
  assert.match(out, /Message: n/)
  assert.match(out, /Message about the whole report: ov/)
})
