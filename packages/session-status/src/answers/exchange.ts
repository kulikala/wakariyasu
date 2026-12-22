// The exchanges of the page: each message the page sent, with the session's answer to it. A message is known by the key
// of the place it was written on (comments.ts, a decision's key, or 'page' for the whole page), so the page shows the
// answer where the message was written.
import type { AskedEntry, RequestState, RequestStatus } from './send.ts'

export interface ExchangeEntry {
  // The request the message went with.
  id: string
  sentAt: string
  key: string
  // The place's name, as the message carried it.
  label: string
  // The message, or '' when the session answered a place the request had no message on.
  question: string
  // The session's answer, or ''.
  answer: string
  // The state of the request, or '' before the session wrote one.
  state: RequestState | ''
  reason: string
}

// Whether the page holds the report that shows a finished request applied. The status and the report arrive separately,
// and other requests and updates raise the revision too, so only the revision the status names tells.
export function statusApplied (status: RequestStatus, revision: number): boolean {
  return status.revision === undefined || revision >= status.revision
}

// Every exchange, oldest first. revision is that of the report the page holds: until it shows a finished request applied,
// the request counts as being worked on.
// An answer to a place the request had no message on is kept with an empty question.
export function exchanges (asked: Record<string, AskedEntry>, statuses: Record<string, RequestStatus>, revision = Infinity): ExchangeEntry[] {
  const out: ExchangeEntry[] = []
  for (const [id, entry] of Object.entries(asked)) {
    const status = statuses[id]
    const answers = status?.answers || []
    const state = status?.state === 'done' && !statusApplied(status, revision) ? 'working' : status?.state ?? '' as const
    const base = { id, sentAt: entry.sentAt, state, reason: status?.reason ?? '' }
    for (const message of entry.messages) {
      const answer = answers.filter(a => a.key === message.key).map(a => a.text).join('\n\n')
      out.push({ ...base, key: message.key, label: message.label, question: message.text, answer })
    }
    for (const a of answers) {
      if (entry.messages.some(m => m.key === a.key)) continue
      out.push({ ...base, key: a.key, label: '', question: '', answer: a.text })
    }
  }
  return out.sort((a, b) => a.sentAt.localeCompare(b.sentAt))
}

// The exchanges of the given places.
export function exchangesAt (all: ExchangeEntry[], keys: string[]): ExchangeEntry[] {
  return all.filter(entry => keys.includes(entry.key))
}

// The exchanges whose place the page does not show: the whole page shows them, with the place's name.
export function strayExchanges (all: ExchangeEntry[], shown: Set<string>): ExchangeEntry[] {
  return all.filter(entry => !shown.has(entry.key))
}

// The time a message was sent on the reader's clock: hours and minutes, with the month and day when it was not today.
export function sentTime (iso: string, now: Date = new Date()): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  const time = String(date.getHours()).padStart(2, '0') + ':' + String(date.getMinutes()).padStart(2, '0')
  if (date.toDateString() === now.toDateString()) return time
  return (date.getMonth() + 1) + '/' + date.getDate() + ' ' + time
}

// What an exchange without an answer shows: how the request stands.
export function stateText (entry: ExchangeEntry, L: Record<string, string>): string {
  switch (entry.state) {
    case 'received':
    case 'working': return L.exchangeWorking || ''
    case 'done': return L.exchangeNoAnswer || ''
    case 'failed': return entry.reason ? (L.exchangeFailed || '{reason}').replace('{reason}', entry.reason) : (L.exchangeFailedPlain || '')
    default: return L.exchangeWaiting || ''
  }
}

// The attribute that marks where the exchanges of a place show, so that the tray can take the reader there.
export const EXCHANGE_ATTR = 'data-exchange-key'

// Scrolls to the exchanges of a place, in the layout on screen, opening the folds around them.
export function jumpToExchange (key: string): void {
  if (typeof document === 'undefined') return
  const found = [...document.querySelectorAll(`[${EXCHANGE_ATTR}]`)].filter(el => el.getAttribute(EXCHANGE_ATTR) === key)
  const target = found.find(el => (el as HTMLElement).offsetParent !== null) ?? found[0]
  if (!target) return
  for (let el = target.parentElement; el; el = el.parentElement) {
    if (el instanceof HTMLDetailsElement && !el.open) el.open = true
  }
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' })
  // The reader's place moves with the view, so that the keyboard and a screen reader go on from the answer; the frame
  // is outlined for a moment, so that the eye finds it among what surrounds it.
  const el = target as HTMLElement
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
  el.classList.add('wk-jumped')
  setTimeout(() => el.classList.remove('wk-jumped'), 1800)
}
