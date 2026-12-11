import test from 'node:test'
import assert from 'node:assert/strict'
import { addDays, bucketOf, collectDeadlines, groupDeadlines, hasSeveralEfforts, initialScroll, isWeekend, layoutRow, pickHeadingDeadline, sortDeadlines, timelineRange, timelineRows } from '../src/lib/deadlines.ts'
import type { Deadline, Effort } from '../src/lib/types.ts'

const today = '2026-12-11'
const d = (date: string, text = date, effort?: string): Deadline => ({ date, text, effort })

test('bucketOf splits past, the next 7 days and later', () => {
  assert.equal(bucketOf('2026-12-10', today), 'past')
  assert.equal(bucketOf('2026-12-11', today), 'soon')
  assert.equal(bucketOf('2026-12-18', today), 'soon')
  assert.equal(bucketOf('2026-12-19', today), 'later')
  assert.equal(bucketOf('nope', today), null)
})

test('groupDeadlines orders groups and items, and leaves empty groups out', () => {
  const groups = groupDeadlines([d('2026-12-30'), d('2026-12-12'), d('2026-11-20'), d('2026-11-01')], today)
  assert.deepEqual(groups.map(g => g.bucket), ['past', 'soon', 'later'])
  assert.deepEqual(groups[0].items.map(i => i.date), ['2026-11-01', '2026-11-20'])
  assert.deepEqual(groupDeadlines([d('2026-12-30')], today).map(g => g.bucket), ['later'])
  assert.deepEqual(groupDeadlines([], today), [])
})

test('sortDeadlines is stable and puts invalid dates last', () => {
  const sorted = sortDeadlines([d('bad', 'x'), d('2026-12-12', 'b'), d('2026-12-12', 'a'), d('2026-12-01', 'c')])
  assert.deepEqual(sorted.map(i => i.text), ['c', 'b', 'a', 'x'])
})

test('pickHeadingDeadline prefers the oldest past one, then the next one', () => {
  assert.equal(pickHeadingDeadline([d('2026-12-20'), d('2026-12-05'), d('2026-11-30'), d('2026-12-12')], today)?.date, '2026-11-30')
  assert.equal(pickHeadingDeadline([d('2026-12-20'), d('2026-12-11'), d('2026-12-12')], today)?.date, '2026-12-11')
  assert.equal(pickHeadingDeadline([], today), null)
  assert.equal(pickHeadingDeadline([d('bad')], today), null)
})

const effort = (id: string, items: Deadline[]): Effort => ({
  id, name: id, state: 'in-progress' as Effort['state'],
  sections: [{ type: 'deadlines', items }]
})

test('collectDeadlines uses the section items, or gathers every effort when it has none', () => {
  const efforts = [effort('a', [d('2026-12-12', 'one')]), effort('b', [d('2026-12-13', 'two', 'x')])]
  assert.equal(collectDeadlines([d('2026-12-01')], efforts).length, 1)
  const all = collectDeadlines([], efforts)
  assert.deepEqual(all.map(i => i.effort), ['a', 'x'])
  assert.deepEqual(collectDeadlines(undefined, []), [])
})

test('hasSeveralEfforts is false for one effort or none', () => {
  assert.equal(hasSeveralEfforts([d('2026-12-12')]), false)
  assert.equal(hasSeveralEfforts([d('2026-12-12', 'a', 'x'), d('2026-12-13', 'b', 'x')]), false)
  assert.equal(hasSeveralEfforts([d('2026-12-12', 'a', 'x'), d('2026-12-13', 'b', 'y')]), true)
})

test('addDays and isWeekend work across month ends', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2026-03-01', -1), '2026-02-28')
  assert.equal(isWeekend('2026-12-12'), true)
  assert.equal(isWeekend('2026-12-13'), true)
  assert.equal(isWeekend('2026-12-11'), false)
})

test('timelineRange covers today, every deadline and a margin', () => {
  const range = timelineRange([d('2026-11-20'), d('2027-01-10')], today)
  assert.equal(range.days[0], '2026-11-18')
  assert.equal(range.days[range.days.length - 1], '2027-01-11')
  const short = timelineRange([], today)
  assert.equal(short.days[0], '2026-12-09')
  assert.equal(short.days[short.days.length - 1], '2026-12-26')
})

test('initialScroll opens two days before today or 8px before the earliest deadline', () => {
  const items = [d('2026-12-20')]
  const range = timelineRange(items, today)
  assert.equal(initialScroll(items, range, 40, today), 0 + 0) // today is index 2, so two days before is column 0
  const early = [d('2026-12-01')]
  const r2 = timelineRange(early, today)
  assert.equal(r2.days[0], '2026-11-29')
  // earliest is index 2 -> 80 - 8 = 72; two days before today is index 12 - 2 = 10 -> 400
  assert.equal(initialScroll(early, r2, 40, today), 72)
})

test('layoutRow staggers cards that would overlap and reuses a level once free', () => {
  const items = [d('2026-12-12', 'a'), d('2026-12-13', 'b'), d('2026-12-20', 'c')]
  const range = timelineRange(items, today)
  const { cards, levels } = layoutRow(items, range, 4)
  assert.deepEqual(cards.map(c => c.level), [0, 1, 0])
  assert.equal(levels, 2)
})

test('timelineRows makes one row per effort, or one row without the effort column', () => {
  const items = [d('2026-12-12', 'a', 'x'), d('2026-12-13', 'b', 'y'), d('2026-12-14', 'c', 'x')]
  const range = timelineRange(items, today)
  assert.deepEqual(timelineRows(items, range, 4, true).map(r => [r.effort, r.cards.length]), [['x', 2], ['y', 1]])
  assert.equal(timelineRows(items, range, 4, false).length, 1)
})

test('effortDeadlines joins the effort own sections with the page items that name it', async () => {
  const { effortDeadlines, effortDeadlinesTarget } = await import('../src/lib/deadlines.ts')
  const a = effort('a', [d('2026-12-20', 'own')])
  const b = effort('b', [])
  const page = [d('2026-12-15', 'for a', 'a'), d('2026-12-31', 'for b', 'b'), d('2026-12-01', 'nobody')]
  assert.deepEqual(effortDeadlines(a, page).map(i => i.text), ['own', 'for a'])
  assert.deepEqual(effortDeadlines(b, page).map(i => i.text), ['for b'])
  assert.deepEqual(effortDeadlines(b, []), [])
  const t = '2026-12-11'
  // a: the oldest-first pick is for a (12/15), own 12/20 remains in the own section only if no page item remains.
  assert.equal(effortDeadlinesTarget(a, 'own-id', 'page-id', page, t), 'own-id')
  assert.equal(effortDeadlinesTarget(a, 'own-id', 'page-id', [...page, d('2026-12-25', 'more for a', 'a')], t), 'page-id')
  assert.equal(effortDeadlinesTarget(a, 'own-id', 'page-id', [], t), 'own-id')
  assert.equal(effortDeadlinesTarget(b, 'own-id', 'page-id', page, t), 'page-id')
})

test('timelineLanes puts each card beside its day and moves a card down only when it would touch the one before', async () => {
  const { timelineLanes } = await import('../src/lib/deadlines.ts')
  const items = [d('2026-12-12', 'a', 'y'), d('2026-12-13', 'b', 'y'), d('2026-12-25', 'c', 'y'), d('2026-12-14', 'e', 'x')]
  const range = timelineRange(items, today)
  const lanes = timelineLanes(items, range, 40, () => 120, true, ['x', 'y'])
  assert.deepEqual(lanes.map(l => l.effort), ['x', 'y'])
  const y = lanes[1]
  assert.deepEqual(y.cards.map(c => c.level), [0, 1, 0])
  assert.equal(y.levels, 2)
  assert.equal(y.cards[0].left, y.cards[0].col * 40 + 20 + 12)
  assert.equal(timelineLanes(items, range, 40, () => 120, false).length, 1)
})
