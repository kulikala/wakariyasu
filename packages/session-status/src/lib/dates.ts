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

// A local time written as YYYY-MM-DD HH:MM (the form build.py writes), shown in the short date and time form of the
// page's language, such as 2026/12/18 15:10 in Japanese. Text in another form is shown as written.
export function shortDateTime (text: string, lang?: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(text)
  if (!match) return text
  const [year, month, day, hour, minute] = match.slice(1).map(Number)
  const moment = new Date(year, month - 1, day, hour, minute)
  if (Number.isNaN(moment.getTime())) return text
  const locale = lang || globalThis.document?.documentElement?.lang || undefined
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'short', timeStyle: 'short' }).format(moment)
  } catch {
    return text
  }
}
