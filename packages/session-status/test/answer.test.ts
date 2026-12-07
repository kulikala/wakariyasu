import test from 'node:test'
import assert from 'node:assert/strict'
import { buildAnswerText } from '../src/answer.ts'

const L = {
  copyHeading: 'Answers to the decisions in "{title}"',
  copyHeadingReply: 'Reply to the report "{title}"',
  copyTaskNotes: 'Notes on tasks',
  copyProcessNotes: 'Notes on the process ahead',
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
  assert.equal(out, 'Reply to the report "T"\nAs of now')
})

test('buildAnswerText with task notes and no decisions', () => {
  const data = { title: 'T', tasks: [{ task: 'First' }, { task: 'Second' }] }
  const out = buildAnswerText({ data, decisions: [], answers: {}, overall: 'ov', taskNotes: { 1: 'line1\nline2', 0: '  ' }, L })
  assert.equal(out, 'Reply to the report "T"\n\nNotes on tasks:\n- 2. Second: line1\n    line2\n\nMessage about the whole report: ov')
})

test('buildAnswerText with process notes, before the task notes', () => {
  const data = { title: 'T', tasks: [{ task: 'First' }], processes: [{ category: 'Docs', steps: [{ step: 'Draft' }, { step: 'Publish' }] }, { steps: [{ step: 'Deploy' }] }] }
  const out = buildAnswerText({ data, decisions: [], answers: {}, overall: '', taskNotes: { 0: 'tn' }, processNotes: { '0-1': 'today\nplease', '1-0': 'ok', '0-0': ' ' }, L })
  assert.equal(out, 'Reply to the report "T"\n\nNotes on the process ahead:\n- Docs › 2. Publish: today\n    please\n- 1. Deploy: ok\n\nNotes on tasks:\n- 1. First: tn')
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
