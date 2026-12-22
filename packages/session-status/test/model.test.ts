import test from 'node:test'
import assert from 'node:assert/strict'
import { pageModel } from '../src/page/model.ts'
import type { StatusReport } from '../src/lib/types.ts'

const report = (extra: object): StatusReport => ({ schemaVersion: 3, title: 'T', efforts: [], sections: [], ...extra }) as unknown as StatusReport

test('the tasks and decisions of the page and its efforts are counted, with the effort named', () => {
  const m = pageModel(report({
    sections: [{ type: 'decisions', decisions: [{ id: 'd1', number: 1, question: 'Which?' }] }],
    efforts: [{ id: 'e1', name: 'Site', emoji: '🌐', state: 'run', sections: [{ type: 'tasks', tasks: [{ task: 'Draft', state: 'done' }] }, { type: 'decisions', decisions: [{ id: 'd2', number: 2, question: 'When?' }] }] }]
  }), {})
  assert.deepEqual(m.tasks.map(t => t.task), ['Draft'])
  assert.deepEqual(m.decisions.map(d => [d.key, d.effort]), [['page:decision:d1', ''], ['e1:decision:d2', '🌐 Site']])
  assert.equal(m.places['page:decision:d1'], '1. Which?')
  assert.equal(m.hasTray, true)
})

test('a report with nothing to answer has no tray', () => {
  assert.equal(pageModel(report({}), {}).hasTray, false)
})
