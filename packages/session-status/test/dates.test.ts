import test from 'node:test'
import assert from 'node:assert/strict'
import { dateNearness, daysFromToday, formatMonthDay, parseDate, todayIso } from '../src/lib/dates.ts'

test('parseDate reads a calendar day and rejects dates that do not exist', () => {
  assert.deepEqual(parseDate('2026-12-11'), { year: 2026, month: 12, day: 11 })
  assert.equal(parseDate('2026-02-30'), null)
  assert.equal(parseDate('2026-13-01'), null)
  assert.equal(parseDate('11/12/2026'), null)
})

test('daysFromToday counts whole calendar days across months and years', () => {
  assert.equal(daysFromToday('2026-12-11', '2026-12-11'), 0)
  assert.equal(daysFromToday('2026-12-12', '2026-12-11'), 1)
  assert.equal(daysFromToday('2026-12-10', '2026-12-11'), -1)
  assert.equal(daysFromToday('2027-01-01', '2026-12-31'), 1)
  assert.equal(daysFromToday('2026-03-01', '2026-02-28'), 1)
  assert.equal(daysFromToday('not a date', '2026-12-11'), null)
})

test('dateNearness marks past dates, the next 7 days, and later dates', () => {
  assert.deepEqual(dateNearness('2026-12-10', '2026-12-11'), { days: -1, tone: 'past' })
  assert.deepEqual(dateNearness('2026-11-30', '2026-12-11'), { days: -11, tone: 'past' })
  assert.deepEqual(dateNearness('2026-12-11', '2026-12-11'), { days: 0, tone: 'soon' })
  assert.deepEqual(dateNearness('2026-12-12', '2026-12-11'), { days: 1, tone: 'soon' })
  assert.deepEqual(dateNearness('2026-12-18', '2026-12-11'), { days: 7, tone: 'soon' })
  assert.deepEqual(dateNearness('2026-12-19', '2026-12-11'), { days: 8, tone: 'later' })
  assert.equal(dateNearness('2026-02-30', '2026-12-11'), null)
})

test('formatMonthDay drops the leading zeros', () => {
  assert.equal(formatMonthDay('2026-12-05'), '12/5')
  assert.equal(formatMonthDay('2026-01-01'), '1/1')
  assert.equal(formatMonthDay('bad'), null)
})

test('todayIso writes the local calendar day', () => {
  assert.equal(todayIso(new Date(2026, 11, 11, 23, 59)), '2026-12-11')
  assert.equal(todayIso(new Date(2026, 0, 2, 0, 0)), '2026-01-02')
})

test('a time asked is shown in the short form of the language', async () => {
  const { shortDateTime } = await import('../src/lib/dates.ts')
  assert.equal(shortDateTime('2026-12-18 15:10', 'ja'), '2026/12/18 15:10')
  assert.equal(shortDateTime('2026-12-18 15:10', 'en-US'), '12/18/26, 3:10 PM')
  assert.equal(shortDateTime('yesterday', 'ja'), 'yesterday')
})
