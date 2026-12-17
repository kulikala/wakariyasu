import test from 'node:test'
import assert from 'node:assert/strict'
import { answerKeys, buildAnswerText, countAnswerItems, dropSentMessages, recordSentMessages } from '../src/answers/answer.ts'
import { commentKey, deadlinePlace, reportPlaces, sectionPlaces } from '../src/answers/comments.ts'
import { PageStore, processKey, taskKey } from '../src/answers/store.ts'
import type { StorageAdapter } from '../src/answers/store.ts'
import type { StatusReport } from '../src/lib/types.ts'

class MemoryStorage implements StorageAdapter {
  readonly data = new Map<string, string>()
  async isAvailable (): Promise<boolean> { return true }
  async read (name: string): Promise<string | null> { return this.data.get(name) ?? null }
  async write (name: string, value: string): Promise<void> { this.data.set(name, value) }
}

const L = {
  copyHeading: 'Answers to "{title}"',
  copyMessages: 'Messages on items of the page',
  copyTaskItem: 'Task',
  copyStepItem: 'Process',
  copyDeadlineItem: 'Deadline',
  copyStatusItem: 'Status',
  copyDeliverableItem: 'Deliverable',
  copySectionItem: 'Section',
  copyMessage: 'Message'
}

function report (): StatusReport {
  return {
    schemaVersion: 3,
    title: 'Comments',
    sections: [
      { type: 'status', items: [{ id: 'st-1', kind: 'running', text: 'Writing the guide' }] },
      { type: 'deadlines', items: [{ id: 'review', date: '2026-12-20', text: 'Review', notes: 'The reviewers read the draft' }, { date: '2026-12-24', text: 'Release', effort: 'docs' }] },
      { type: 'custom', heading: 'Background', markdown: 'Why we do this' }
    ],
    efforts: [
      {
        id: 'docs',
        name: 'Docs',
        state: 'run',
        sections: [
          { type: 'tasks', tasks: [{ id: 'write', task: 'Write', state: 'in_progress' }] },
          { type: 'processes', processes: [{ steps: [{ id: 'draft', step: 'Draft' }] }] },
          { type: 'deliverables', items: [{ kind: 'file', name: 'guide.md' }] },
          { type: 'status', text: 'Halfway', heading: 'Where we are' }
        ]
      }
    ]
  }
}

test('tasks and steps keep the keys their messages were saved under', () => {
  const places = sectionPlaces(report().efforts[0].sections, 'docs')
  assert.equal(places[0].key, taskKey('docs', 'write'))
  assert.equal(places[1].key, processKey('docs', 'draft'))
})

test('a deadline gathered from an effort belongs to that effort', () => {
  assert.equal(deadlinePlace({ date: '2026-12-24', text: 'Release', effort: 'docs' }, null).key, commentKey('docs', 'deadline', '2026-12-24 Release'))
  assert.equal(deadlinePlace({ id: 'review', date: '2026-12-20', text: 'Review' }, null).key, 'page:comment:deadline:review')
})

test('every place of a report is listed once, with its effort', () => {
  const places = reportPlaces(report())
  assert.deepEqual(places.map(p => [p.kind, p.label, p.effort?.id ?? null]), [
    ['status', 'Writing the guide', null],
    ['deadline', 'Review', null],
    ['deadline', 'Release', 'docs'],
    ['section', 'Background', null],
    ['task', 'Write', 'docs'],
    ['step', 'Draft', 'docs'],
    ['deliverable', 'guide.md', 'docs'],
    ['status', 'Where we are', 'docs']
  ])
})

test('messages on deadlines, status, deliverables and sections survive a reload and go into the answer text', async () => {
  const storage = new MemoryStorage()
  const data = report()
  const before = new PageStore({ pageId: 'comments-test', storage })
  before.set(commentKey(null, 'deadline', 'review'), 'Move it a day')
  before.set(commentKey(null, 'status', 'st-1'), 'Add the FAQ')
  before.set(commentKey('docs', 'deliverable', 'guide.md'), 'Rename it')
  before.set(commentKey(null, 'section', 'Background'), 'Shorter')
  before.set(commentKey('docs', 'status', 'text'), 'Good')
  before.set(commentKey('docs', 'deadline', '2026-12-24 Release'), 'Keep the date')
  await before.flush()

  const after = new PageStore({ pageId: 'comments-test', storage })
  const result = await after.load(answerKeys(data))
  assert.equal(result.restored, 6)

  const out = buildAnswerText({ data, store: after, L })
  assert.match(out, /## Messages on items of the page\n\[Status\] Writing the guide\nAdd the FAQ\n\[Deadline\] Review\nMove it a day\n\[Section\] Background\nShorter/)
  assert.match(out, /### Docs\n\[Deadline\] Release\nKeep the date\n\[Deliverable\] guide.md\nRename it\n\[Status\] Where we are\nGood/)
  assert.equal(countAnswerItems(data, after).messages, 6)
})

test('a message on a deadline is cleared once the agent updates the page after a copy', () => {
  const values = new Map<string, unknown>()
  const store = {
    get: (key: string) => values.get(key) as never,
    set: (key: string, value: unknown) => { values.set(key, value) },
    remove: (key: string) => { values.delete(key) }
  }
  const data = report()
  const key = commentKey(null, 'deadline', 'review')
  store.set(key, 'Move it a day')
  recordSentMessages(data, store as never)
  dropSentMessages({ ...data, title: 'Comments, updated' }, store as never)
  assert.equal(values.has(key), false)
})

test('the goal and the latest instruction are places for a message, named by the word for their type', () => {
  const places = sectionPlaces([
    { type: 'goal', text: 'Ship the guide' },
    { type: 'instruction', id: 'ask-1', heading: 'What was asked', text: 'Fix the tables' }
  ], null)
  assert.deepEqual(places.map(place => [place.kind, place.key, place.label]), [
    ['goal', commentKey(null, 'goal', 'goal'), ''],
    ['instruction', commentKey(null, 'instruction', 'ask-1'), 'What was asked']
  ])
  const data: StatusReport = { schemaVersion: 3, title: 'Goal', sections: [{ type: 'goal', text: 'Ship the guide' }], efforts: [] }
  const store = new PageStore({ pageId: 'goal-test', storage: new MemoryStorage() })
  store.set(places[0].key, 'Is the date fixed?')
  const text = buildAnswerText({ data, store, L: { ...L, goal: 'Current goal' } })
  assert.match(text, /\[Current goal\]\nIs the date fixed\?/)
})
