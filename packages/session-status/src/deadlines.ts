// What the deadlines part decides without drawing: grouping, ordering, collecting across efforts, picking the one an
// effort's heading shows, and laying out the timeline.
import { dayNumber, daysFromToday, parseDate, todayIso } from './dates.ts'
import type { Deadline, Effort } from './types.ts'

export type DeadlineBucket = 'past' | 'soon' | 'later'

export const BUCKET_ORDER: DeadlineBucket[] = ['past', 'soon', 'later']

export interface DeadlineGroup {
  bucket: DeadlineBucket
  items: Deadline[]
}

const MS_PER_DAY = 86_400_000

// Valid dates first in date order; ties keep the order they were written in. Items without a valid date go last.
export function sortDeadlines (items: Deadline[]): Deadline[] {
  return items
    .map((item, index) => ({ item, index, day: dayNumber(item.date) }))
    .sort((a, b) => {
      if (a.day === null && b.day === null) return a.index - b.index
      if (a.day === null) return 1
      if (b.day === null) return -1
      return a.day - b.day || a.index - b.index
    })
    .map(entry => entry.item)
}

// Past (before today), soon (today to 7 days ahead) and later. A date that does not parse has no bucket.
export function bucketOf (date: string, today: string = todayIso()): DeadlineBucket | null {
  const days = daysFromToday(date, today)
  if (days === null) return null
  return days < 0 ? 'past' : days <= 7 ? 'soon' : 'later'
}

// The groups that have items, in the order past, soon, later; each is sorted by date.
export function groupDeadlines (items: Deadline[], today: string = todayIso()): DeadlineGroup[] {
  const groups: DeadlineGroup[] = BUCKET_ORDER.map(bucket => ({ bucket, items: [] }))
  for (const item of sortDeadlines(items)) {
    const bucket = bucketOf(item.date, today)
    if (bucket) groups.find(g => g.bucket === bucket)!.items.push(item)
  }
  return groups.filter(g => g.items.length > 0)
}

// The deadline an effort's heading shows: the oldest one that has passed, or else the next one (today counts as next).
export function pickHeadingDeadline (items: Deadline[], today: string = todayIso()): Deadline | null {
  const dated = sortDeadlines(items).filter(item => daysFromToday(item.date, today) !== null)
  if (dated.length === 0) return null
  return dated.find(item => (daysFromToday(item.date, today) as number) < 0) ?? dated[0]
}

// Items of the page's deadlines section, or, when it has none, every deadline of every effort. Each collected item
// carries the id of the effort it came from.
export function collectDeadlines (items: Deadline[] | undefined, efforts: Effort[] = []): Deadline[] {
  if (items && items.length > 0) return items
  const collected: Deadline[] = []
  for (const effort of efforts) {
    for (const section of effort.sections) {
      if (section.type !== 'deadlines') continue
      for (const item of section.items) collected.push({ ...item, effort: item.effort ?? effort.id })
    }
  }
  return collected
}

// The deadlines of one effort: those of its own deadline sections, and the items of the page's deadline sections that
// name the effort by its id (I-30). Each carries the effort's id.
export function effortDeadlines (effort: Effort, pageItems: Deadline[] = []): Deadline[] {
  const own = collectDeadlines(undefined, [effort])
  return [...own, ...pageItems.filter(item => item.effort === effort.id)]
}

// The id the "n more" link of an effort points at: its own deadlines section when every deadline left after the one shown
// is in it, and the page's section when any of them comes from there.
export function effortDeadlinesTarget (effort: Effort, ownId: string, pageId: string, pageItems: Deadline[] = [], today: string = todayIso()): string {
  const own = collectDeadlines(undefined, [effort])
  const fromPage = pageItems.filter(item => item.effort === effort.id)
  const shown = pickHeadingDeadline([...own, ...fromPage], today)
  return fromPage.some(item => item !== shown) || (own.length === 0 && fromPage.length > 0) ? pageId : ownId
}

// Whether the effort column and mark are drawn: only when the items belong to more than one effort.
export function hasSeveralEfforts (items: Deadline[]): boolean {
  return new Set(items.map(item => item.effort).filter(Boolean)).size > 1
}

export function addDays (date: string, n: number): string {
  const day = dayNumber(date)
  if (day === null) return date
  const d = new Date(day + n * MS_PER_DAY)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
}

// 0 is Sunday and 6 is Saturday.
export function weekdayOf (date: string): number | null {
  const parts = parseDate(date)
  return parts ? new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay() : null
}

export function isWeekend (date: string): boolean {
  const w = weekdayOf(date)
  return w === 0 || w === 6
}

export interface TimelineRange {
  start: string
  days: string[]
}

// One column per day, from two days before the earliest of today and the deadlines to one day after the latest (and at
// least two weeks after today, so that the near future is visible).
// tail is the number of days kept after the last deadline, so that the card beside it fits.
export function timelineRange (items: Deadline[], today: string = todayIso(), tail = 1): TimelineRange {
  const days = items.map(i => daysFromToday(i.date, today)).filter((d): d is number => d !== null)
  const first = Math.min(0, ...days) - 2
  const last = Math.max(14, ...days) + tail
  const list: string[] = []
  for (let n = first; n <= last; n++) list.push(addDays(today, n))
  return { start: list[0], days: list }
}

// The scroll position, in pixels, a timeline opens at: two days before today, or 8px before the earliest deadline if
// that is further left. Never negative.
export function initialScroll (items: Deadline[], range: TimelineRange, colWidth: number, today: string = todayIso()): number {
  const index = (date: string): number | null => {
    const d = daysFromToday(date, range.start)
    return d
  }
  const todayIndex = index(today) ?? 0
  const candidates = [(todayIndex - 2) * colWidth]
  const earliest = sortDeadlines(items).find(i => index(i.date) !== null)
  if (earliest) candidates.push((index(earliest.date) as number) * colWidth - 8)
  return Math.max(0, Math.min(...candidates))
}

export interface CardPlacement {
  item: Deadline
  // Column index within the range.
  col: number
  // Stagger level; cards that would overlap sit on different levels.
  level: number
}

// Place cards of one row. A card spans `span` columns from its column; a card goes on the lowest level whose last card
// has ended.
export function layoutRow (items: Deadline[], range: TimelineRange, span: number): { cards: CardPlacement[]; levels: number } {
  const ends: number[] = []
  const cards: CardPlacement[] = []
  for (const item of sortDeadlines(items)) {
    const col = daysFromToday(item.date, range.start)
    if (col === null || col < 0 || col >= range.days.length) continue
    let level = ends.findIndex(end => end <= col)
    if (level === -1) { level = ends.length; ends.push(0) }
    ends[level] = col + span
    cards.push({ item, col, level })
  }
  return { cards, levels: ends.length }
}

export interface TimelineRow {
  effort: string
  cards: CardPlacement[]
  levels: number
}

// One row per effort (a single row when the effort column is hidden), in order of first appearance.
export function timelineRows (items: Deadline[], range: TimelineRange, span: number, byEffort: boolean): TimelineRow[] {
  const keys: string[] = []
  const buckets = new Map<string, Deadline[]>()
  for (const item of sortDeadlines(items)) {
    const key = byEffort ? item.effort ?? '' : ''
    if (!buckets.has(key)) { buckets.set(key, []); keys.push(key) }
    buckets.get(key)!.push(item)
  }
  return keys.map(key => ({ effort: key, ...layoutRow(buckets.get(key)!, range, span) }))
}

export interface LaneCard {
  item: Deadline
  // Column index within the range.
  col: number
  // Row within the lane; cards that would overlap sit on different rows.
  level: number
  // The card's left edge and width in pixels, measured from the start of the range.
  left: number
  width: number
}

export interface TimelineLane {
  effort: string
  cards: LaneCard[]
  levels: number
}

// One lane per effort, in the order of `order` (efforts that are not in it follow in order of first appearance), or a
// single lane when byEffort is false. Each card sits to the right of its day, `gap` pixels after the day's centre, and
// goes on the first row of the lane where it does not touch the card before it.
export function timelineLanes (items: Deadline[], range: TimelineRange, colWidth: number, widthOf: (item: Deadline) => number, byEffort: boolean, order: string[] = [], gap = 12): TimelineLane[] {
  const keys: string[] = []
  const buckets = new Map<string, Deadline[]>()
  for (const item of sortDeadlines(items)) {
    const key = byEffort ? item.effort ?? '' : ''
    if (!buckets.has(key)) { buckets.set(key, []); keys.push(key) }
    buckets.get(key)!.push(item)
  }
  const rank = (key: string): number => { const i = order.indexOf(key); return i === -1 ? order.length + keys.indexOf(key) : i }
  keys.sort((a, b) => rank(a) - rank(b))
  return keys.map(key => {
    const ends: number[] = []
    const cards: LaneCard[] = []
    for (const item of buckets.get(key)!) {
      const col = daysFromToday(item.date, range.start)
      if (col === null || col < 0 || col >= range.days.length) continue
      const left = col * colWidth + colWidth / 2 + gap
      const width = widthOf(item)
      let level = ends.findIndex(end => end < left - 8)
      if (level === -1) { level = ends.length; ends.push(0) }
      ends[level] = left + width
      cards.push({ item, col, level, left, width })
    }
    return { effort: key, cards, levels: Math.max(1, ends.length) }
  })
}
