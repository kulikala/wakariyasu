// Date math for the date chip. Dates are calendar days written as YYYY-MM-DD, so they are compared in UTC and do not
// move with the local time zone or daylight saving time.

export type DateTone = 'past' | 'soon' | 'later'

export interface DateNearness {
  // Days from today. Negative means the date has passed.
  days: number
  tone: DateTone
}

const MS_PER_DAY = 86_400_000
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

interface DateParts {
  year: number
  month: number
  day: number
}

export function parseDate (date: string): DateParts | null {
  const match = ISO_DATE.exec(date)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const d = new Date(Date.UTC(year, month - 1, day))
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null
  return { year, month, day }
}

export function dayNumber (date: string): number | null {
  const parts = parseDate(date)
  return parts ? Date.UTC(parts.year, parts.month - 1, parts.day) : null
}

// The local calendar day of a moment, written as YYYY-MM-DD.
export function todayIso (now: Date = new Date()): string {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Whole days from today to the date. A negative number is a date that has passed.
export function daysFromToday (date: string, today: string = todayIso()): number | null {
  const from = dayNumber(date)
  const to = dayNumber(today)
  if (from === null || to === null) return null
  return Math.round((from - to) / MS_PER_DAY)
}

export function dateNearness (date: string, today: string = todayIso()): DateNearness | null {
  const days = daysFromToday(date, today)
  if (days === null) return null
  return { days, tone: days < 0 ? 'past' : days <= 7 ? 'soon' : 'later' }
}

// The month and day as people write them, without a leading zero.
export function formatMonthDay (date: string): string | null {
  const parts = parseDate(date)
  return parts ? `${parts.month}/${parts.day}` : null
}
