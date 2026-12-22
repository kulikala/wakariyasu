import test from 'node:test'
import assert from 'node:assert/strict'
import { answerCountText, answerKeys, buildAnswerText, captureSent, clearSentMessages, countAnswerItems, dropSentMessages, recordSentMessages, recordSentNotes, recordSentInstructions, sentMessages, sentRequest } from '../src/answers/answer.ts'
import { PageStore, messageKey } from '../src/answers/store.ts'
import type { StorageAdapter } from '../src/answers/store.ts'
import type { StatusReport } from '../src/lib/types.ts'

class MemoryStorage implements StorageAdapter {
  readonly data = new Map<string, string>()

  async isAvailable (): Promise<boolean> {
    return true
  }

  async read (name: string): Promise<string | null> {
    return this.data.get(name) ?? null
  }

  async write (name: string, value: string): Promise<void> {
    this.data.set(name, value)
  }
}

const L = {
  copyHeading: 'Answers to "{title}"',
  asOf: 'As of {asOf}',
  copyDecisionHeading: 'Decision {n}. {question}',
  copyEffort: 'Effort',
  copyAnswer: 'Answer',
  copyNote: 'Message',
  copyInstructions: 'Instructions to efforts',
  copyInstructionCancelled: 'Instruction cancelled',
  copyStateNow: ' (current state: {state})',
  copyMessages: 'Messages on the process and tasks',
  copyTaskItem: 'Task',
  copyStepItem: 'Process',
  copyMessage: 'Message',
  answerCount: 'Decisions {decisions} · Instructions {instructions} · Messages {messages}',
  answerView: 'View the text',
  previewLabel: 'Full text of the answer',
  copyFailed: "Couldn't copy.",
  effortRun: 'In progress',
  effortDone: 'Done',
  effortWait: 'Waiting',
  effortHold: 'On hold',
  effortArchive: 'Archived'
}

function report (effortState: 'run' | 'done' = 'run'): StatusReport {
  return {
    schemaVersion: 3,
    title: 'Demo',
    asOf: '2026-01-02 09:00',
    pageId: 'answer-test',
    sections: [
      { type: 'tasks', tasks: [{ id: 'page-task', task: 'Page task', state: 'in_progress' }] },
      { type: 'decisions', decisions: [{ id: 'page-decision', number: 2, question: 'Free answer?' }] }
    ],
    efforts: [
      {
        id: 'docs',
        name: 'Docs',
        emoji: '📚',
        state: effortState,
        sections: [
          { type: 'tasks', tasks: [{ id: 'write', task: 'Write', state: 'in_progress' }] },
          { type: 'processes', processes: [{ steps: [{ id: 'draft', step: 'Draft' }] }] },
          {
            type: 'decisions',
            decisions: [
              {
                id: 'choose',
                number: 1,
                question: 'Which?',
                options: [
                  { letter: 'A', label: 'Alpha', text: 'Alpha option' },
                  { letter: 'B', label: 'Beta', text: 'Beta option' }
                ]
              }
            ]
          }
        ]
      },
      { id: 'api', name: 'API', emoji: '🔧', state: 'wait', sections: [] }
    ]
  }
}

function newStore (): PageStore {
  return new PageStore({ pageId: 'answer-test', storage: new MemoryStorage() })
}

test('answered decisions go in, unanswered ones stay out, and a message alone has no answer line', () => {
  const store = newStore()
  const data = report()
  store.set('docs:decision:choose', { choice: 'A', note: '' })
  store.set('page:decision:page-decision', { choice: '', note: '  later  ' })

  const out = buildAnswerText({ data, store, L })

  assert.match(out, /^# Answers to "Demo"\nAs of 2026-01-02 09:00\n\n---/)
  assert.match(out, /## Decision 1\. Which\?/)
  assert.match(out, /\[Effort\] 📚 Docs/)
  assert.match(out, /\[Answer\] A \(Alpha\)/)
  assert.match(out, /## Decision 2\. Free answer\?/)
  assert.match(out, /\[Message\] later/)
  assert.doesNotMatch(out, /\[Answer\] later/)
})

test('several chosen options are written in the order they were chosen', () => {
  const store = newStore()
  store.set('docs:decision:choose', { choice: 'B,A', note: '' })
  assert.match(buildAnswerText({ data: report(), store, L }), /\[Answer\] B \(Beta\), A \(Alpha\)/)
})

test('an unanswered decision is left out of the answer text', () => {
  const out = buildAnswerText({ data: report(), store: newStore(), L })
  assert.doesNotMatch(out, /Decision 1\. Which\?/)
  assert.doesNotMatch(out, /Decision 2\. Free answer\?/)
})

test('instructions stay while the effort state does not change, then drop, and a cancel shows until the state changes', () => {
  const store = newStore()
  store.set('docs', 'wait')
  assert.match(buildAnswerText({ data: report('run'), store, L }), /\[📚 Docs\] wait \(current state: In progress\)/)

  recordSentInstructions(report('run'), store)
  assert.equal(store.getEntry('docs')?.sentState, 'run')
  assert.match(buildAnswerText({ data: report('run'), store, L }), /\[📚 Docs\] wait/)
  assert.doesNotMatch(buildAnswerText({ data: report('done'), store, L }), /\[📚 Docs\] wait/)

  store.set('docs', null, { sentState: 'done' })
  assert.match(buildAnswerText({ data: report('done'), store, L }), /\[📚 Docs\] Instruction cancelled \(current state: Done\)/)
  assert.doesNotMatch(buildAnswerText({ data: report('run'), store, L }), /Instruction cancelled/)
})

test('messages are grouped with the page items first and one heading per effort', () => {
  const store = newStore()
  const data = report()
  store.set('page:task:page-task', 'page note')
  store.set('docs:task:write', 'task note')
  store.set('docs:process:draft', 'step note')
  store.set('page:message:page', 'overall note')

  const out = buildAnswerText({ data, store, L })

  const pageAt = out.indexOf('[Task] Page task')
  const effortAt = out.indexOf('### 📚 Docs')
  assert.ok(pageAt > 0 && effortAt > pageAt)
  assert.match(out, /\[Task\] Write\ntask note/)
  assert.match(out, /\[Process\] Draft\nstep note/)
  assert.match(out, /## Message\noverall note/)
})

test('no line of the answer text starts with white space, even when a message is indented', () => {
  const store = newStore()
  store.set('docs:decision:choose', { choice: '', note: '  first\n    second\n  third' })
  store.set('docs:task:write', '   task line\n     next')
  const out = buildAnswerText({ data: report(), store, L })
  for (const line of out.split('\n')) assert.doesNotMatch(line, /^[ \t]/, `line starts with white space: ${JSON.stringify(line)}`)
})

test('counts name the answered decisions, the instructions in force and the messages', () => {
  const store = newStore()
  store.set('docs:decision:choose', { choice: 'B', note: '' })
  store.set('docs', 'wait')
  store.set('docs:task:write', 'task note')
  store.set('page:message:page', 'overall')

  assert.deepEqual(countAnswerItems(report(), store), { decisions: 1, total: 2, instructions: 1, messages: 2 })
  assert.equal(answerCountText({ progress: '{answered} of {total} answered' }, countAnswerItems(report(), store)), '1 of 2 answered')
  assert.equal(answerCountText({ progress: '{answered} of {total} answered' }, { decisions: 0, total: 0, instructions: 0, messages: 0 }), '')
})

test('the answer text built from restored state still holds every answer that was saved', async () => {
  const storage = new MemoryStorage()
  const data = report()
  const before = new PageStore({ pageId: 'answer-test', storage })
  before.set('docs:decision:choose', { choice: 'B', note: 'keep me' })
  before.set('page:decision:page-decision', { choice: '', note: 'free answer' })
  before.set('docs:task:write', 'task note')
  before.set('docs:process:draft', 'step note')
  before.set('page:message:page', 'overall note')
  before.set('docs', 'wait', { sentState: 'run' })
  await before.flush()

  const after = new PageStore({ pageId: 'answer-test', storage })
  const result = await after.load(answerKeys(data))
  assert.equal(result.restored, 6)

  const out = buildAnswerText({ data, store: after, L })
  assert.match(out, /\[Answer\] B \(Beta\)/)
  assert.match(out, /\[Message\] keep me/)
  assert.match(out, /\[Message\] free answer/)
  assert.match(out, /\[Task\] Write\ntask note/)
  assert.match(out, /\[Process\] Draft\nstep note/)
  assert.match(out, /## Message\noverall note/)
  assert.match(out, /\[📚 Docs\] wait \(current state: In progress\)/)
})

test('a section placed alone with a scope is kept under that effort, so that the keys to restore match the keys written', async () => {
  const { collectReport } = await import('../src/page/report.ts')
  const { decisionKey, taskKey } = await import('../src/answers/store.ts')
  const report = collectReport([
    { section: { type: 'decisions', decisions: [{ id: 'd1', number: 1, question: 'Q?' }] }, scope: 'e1' },
    { section: { type: 'tasks', tasks: [{ id: 't1', task: 'T', state: 'done' }] }, scope: null },
    { effort: { id: 'e2', name: 'Two', state: 'run', sections: [] } },
    { section: { type: 'tasks', tasks: [{ id: 't2', task: 'T2', state: 'done' }] }, scope: 'e2' }
  ], 'Fallback')
  const keys = answerKeys(report)
  assert.equal(report.title, 'Fallback')
  assert.ok(keys.includes(decisionKey('e1', 'd1')))
  assert.ok(keys.includes(taskKey(null, 't1')))
  assert.ok(keys.includes(taskKey('e2', 't2')))
  assert.ok(!keys.includes(decisionKey(null, 'd1')))
  assert.deepEqual(report.efforts.map(effort => effort.id), ['e2', 'e1'])
})

test('a question with several lists names each list before its choices in the answer text', () => {
  const store = newStore()
  const data: StatusReport = {
    schemaVersion: 3,
    title: 'T',
    efforts: [],
    sections: [{ type: 'decisions', decisions: [{ id: 'fruit', number: 1, question: 'Which fruit, how many?', groups: [
      { label: 'Fruit', options: [{ letter: 'A', label: 'Apple', text: 'a' }, { letter: 'B', label: 'Banana', text: 'b' }] },
      { label: 'Count', options: [{ letter: 'C', label: '1', text: 'one' }, { letter: 'D', label: '2', text: 'two' }] }
    ] }] }]
  }
  store.set('page:decision:fruit', { choice: 'B,D', note: '' })
  assert.match(buildAnswerText({ data, store, L }), /Fruit: B \(Banana\) \/ Count: D \(2\)/)
  store.set('page:decision:fruit', { choice: 'A', note: '' })
  assert.match(buildAnswerText({ data, store, L }), /\] Fruit: A \(Apple\)$/m)
})

test('messages copied before the page was updated are cleared, and a message changed after the copy stays', () => {
  const store = newStore()
  const before = report()
  store.set('page:message:page', 'overall')
  store.set('docs:task:write', 'task note')
  store.set('docs:process:draft', 'step note')
  recordSentMessages(before, store)

  dropSentMessages(before, store)
  assert.equal(store.get('page:message:page'), 'overall', 'the same page keeps the messages')

  store.set('docs:process:draft', 'step note, changed')
  const after = { ...report(), asOf: 'later' }
  dropSentMessages(after, store)
  assert.equal(store.get('page:message:page'), undefined)
  assert.equal(store.get('docs:task:write'), undefined)
  assert.equal(store.get('docs:process:draft'), 'step note, changed')
  assert.ok(answerKeys(after).includes('page:sent:messages'))
})

test('sent messages remember their request, and leave their fields once it is received, unless changed since', () => {
  const store = newStore()
  const data = report()
  store.set('page:message:page', 'overall')
  store.set('docs:task:write', 'task note')
  const messages = sentMessages(data, store, L)
  assert.ok(messages.some(m => m.key === 'page' && m.text === 'overall'))
  assert.ok(messages.some(m => m.key === 'docs:task:write' && m.text === 'task note'))
  recordSentMessages(data, store, 'r-1')
  assert.equal(sentRequest(store), 'r-1')
  store.set('docs:task:write', 'task note, more')
  clearSentMessages(store)
  assert.equal(store.get('page:message:page'), undefined)
  assert.equal(store.get('docs:task:write'), 'task note, more')
})

test('a decision note goes with a request once, and again only after it changed', () => {
  const store = newStore()
  const data = report()
  const key = answerKeys(data).find(k => k.includes(':decision:'))!
  store.set(key, { choice: '', note: 'which is faster?' })
  assert.ok(sentMessages(data, store, L).some(m => m.key === key))
  recordSentNotes(data, store)
  assert.ok(!sentMessages(data, store, L).some(m => m.key === key))
  store.set(key, { choice: '', note: 'which is cheaper?' })
  assert.ok(sentMessages(data, store, L).some(m => m.key === key))
})

test('what is written while a send goes out is not recorded as sent', () => {
  const store = new PageStore({ pageId: 'answer-capture', storage: new MemoryStorage() })
  const page = messageKey(null, 'page')
  store.set(page, 'first')
  const record = captureSent(report(), store)
  store.set(page, 'first and more')
  record('r-1')
  clearSentMessages(store)
  assert.equal(store.get(page), 'first and more')
  captureSent(report(), store)('r-2')
  assert.equal(sentRequest(store), 'r-2')
  clearSentMessages(store)
  assert.equal(store.get(page), undefined)
})
