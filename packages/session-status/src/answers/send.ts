// The channel between the status page and the agent session on an artifact host with a database. The page and the
// session never write the same document:
//   requests/<user id>   the page writes the answers it sends, keyed by request id, until the session finishes them,
//                        and under `asked` the messages of the latest requests, which the page shows with the answers
//   status/<user id>     the session writes the state of each request (received, working, done or failed) and its
//                        answers to the messages, each under the key of the place the message was written on
//   reports/<pageId>     the session writes the report, its revision and the id of the last request it applied
// A comment sent to Claude only names the request; the session reads the request from the database.

export type SendAvailability = 'available' | 'writers_only' | 'no_session' | 'off'
export type RequestState = 'received' | 'working' | 'done' | 'failed'

// One message of a request: the place it was written on (its key, or 'page' for the whole page), the place's name,
// and the words.
export interface SentMessage {
  key: string
  label: string
  text: string
}

export interface AnswerRequest {
  kind: 'answers'
  page: string
  text: string
  // The revision of the report the answers were given on.
  revision: number
  sentAt: string
  messages?: SentMessage[]
}

// The session's answer to the message written on one place.
export interface SessionAnswer {
  key: string
  text: string
}

export interface RequestStatus {
  state: RequestState
  reason?: string
  answers?: SessionAnswer[]
  // The revision of the report that shows the request applied; absent when the request did not change the report.
  revision?: number
}

// What the page keeps of a request it sent, so that the messages stay beside their answers after the request is done.
export interface AskedEntry {
  sentAt: string
  messages: SentMessage[]
}

// How many sent requests the page keeps the messages of, and how long an answer it shows.
export const ASKED_KEPT = 10
export const ANSWER_MAX = 4000

interface CommentsApi {
  anchorFor (el: Element): Promise<unknown>
  sendToClaude (target: { anchor: unknown; text: string } | { threadId: string; text: string }): Promise<{ threadId: string }>
  canSendToClaude (): Promise<string>
}

interface Snap { exists: boolean; data (): unknown }
interface HostRef {
  get (): Promise<Snap>
  set (doc: unknown): Promise<unknown>
  onSnapshot? (next: (snap: Snap) => void, error?: (e: unknown) => void): () => void
}
interface HostApi { use?: (name: string) => Promise<unknown> }

export interface RequestChannel {
  // The viewer is the artifact's owner. Only the owner's requests are sent and acted on.
  owner: boolean
  // The viewer's id.
  viewer: string
  requestsPath: string
  statusPath: string
  // Whether a comment can wake a session now; 'off' where the host offers no comments.
  availability (): Promise<SendAvailability>
  // Save a request. Requests the session has not received yet are dropped, because the new answers replace them.
  save (id: string, request: AnswerRequest): Promise<void>
  // Send the comment that names the request. at is the element the page's first comment is anchored to.
  wake (id: string, at: Element): Promise<void>
  // Remove requests the session finished.
  forget (ids: string[]): Promise<void>
  // Calls next with the statuses each time the session writes them. Returns a function that stops listening.
  onStatus (next: (statuses: Record<string, RequestStatus>) => void): () => void
  // Calls next with the messages of the latest requests, on start and each time they change.
  onAsked (next: (asked: Record<string, AskedEntry>) => void): () => void
}

const AVAILABILITY: SendAvailability[] = ['available', 'writers_only', 'no_session', 'off']
const STATES: RequestState[] = ['received', 'working', 'done', 'failed']

// How long the page waits for the host's database and user before it treats them as absent: use() can take a minute
// to resolve null.
export const CONNECT_WAIT_MS = 10000

function within<T> (promise: Promise<T> | T, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('the host did not answer')), ms)
    ;(timer as { unref?: () => void }).unref?.()
    Promise.resolve(promise).then(value => { clearTimeout(timer); resolve(value) }, error => { clearTimeout(timer); reject(error) })
  })
}

// A request id the page makes: unique enough for one viewer's requests, and readable in a pasted text.
export function requestId (now: Date = new Date()): string {
  return 'r-' + now.getTime().toString(36) + '-' + Math.random().toString(36).slice(2, 6)
}

// The words of the comment: the request's document and id, nothing the session should act on.
export function wakeText (requestsPath: string, id: string): string {
  return 'wakariyasu session-status request ' + requestsPath + ' ' + id
}

export function readStatuses (data: unknown): Record<string, RequestStatus> {
  const out: Record<string, RequestStatus> = {}
  if (!data || typeof data !== 'object') return out
  for (const [id, value] of Object.entries(data as Record<string, unknown>)) {
    const entry = value as { state?: unknown; reason?: unknown; answers?: unknown; revision?: unknown } | null
    if (!entry || !STATES.includes(entry.state as RequestState)) continue
    const answers = readAnswers(entry.answers)
    out[id] = { state: entry.state as RequestState, ...(typeof entry.reason === 'string' ? { reason: entry.reason } : {}), ...(answers.length ? { answers } : {}), ...(typeof entry.revision === 'number' && Number.isFinite(entry.revision) ? { revision: entry.revision } : {}) }
  }
  return out
}

// The session writes the answers; only the parts the page can show as text are kept.
function readAnswers (value: unknown): SessionAnswer[] {
  if (!Array.isArray(value)) return []
  const out: SessionAnswer[] = []
  for (const item of value) {
    const a = item as { key?: unknown; text?: unknown } | null
    if (!a || typeof a.key !== 'string' || typeof a.text !== 'string' || !a.text.trim()) continue
    out.push({ key: a.key, text: a.text.slice(0, ANSWER_MAX) })
  }
  return out
}

function readMessages (value: unknown): SentMessage[] {
  if (!Array.isArray(value)) return []
  const out: SentMessage[] = []
  for (const item of value) {
    const m = item as { key?: unknown; label?: unknown; text?: unknown } | null
    if (!m || typeof m.key !== 'string' || typeof m.text !== 'string') continue
    out.push({ key: m.key, label: typeof m.label === 'string' ? m.label : '', text: m.text })
  }
  return out
}

export function readAsked (data: unknown): Record<string, AskedEntry> {
  const out: Record<string, AskedEntry> = {}
  const asked = (data as { asked?: unknown } | null)?.asked
  if (!asked || typeof asked !== 'object') return out
  for (const [id, value] of Object.entries(asked as Record<string, unknown>)) {
    const entry = value as { sentAt?: unknown; messages?: unknown } | null
    if (!entry || typeof entry.sentAt !== 'string') continue
    const messages = readMessages(entry.messages)
    if (messages.length) out[id] = { sentAt: entry.sentAt, messages }
  }
  return out
}

// The latest entries, at most ASKED_KEPT of them.
function keepLatest (asked: Record<string, AskedEntry>): Record<string, AskedEntry> {
  const ids = Object.keys(asked).sort((a, b) => asked[b].sentAt.localeCompare(asked[a].sentAt)).slice(0, ASKED_KEPT)
  return Object.fromEntries(ids.map(id => [id, asked[id]]))
}

// The channel, or null where the host offers no database or no user: the page then only copies.
export async function requestChannel (host: unknown = (globalThis as { claude?: unknown }).claude, waitMs = CONNECT_WAIT_MS): Promise<RequestChannel | null> {
  try {
    const api = host as HostApi | undefined
    if (!api || typeof api.use !== 'function') return null
    const db = await within(api.use('db'), waitMs) as { doc?: (path: string) => HostRef } | null
    const user = await within(api.use('user'), waitMs) as { id?: () => Promise<string>; isOwner?: () => Promise<boolean> } | null
    if (!db || typeof db.doc !== 'function' || !user || typeof user.id !== 'function') return null
    const uid = await within(user.id(), waitMs)
    if (!uid) return null
    const owner = typeof user.isOwner === 'function' ? Boolean(await within(user.isOwner(), waitMs).catch(() => false)) : false
    let comments: CommentsApi | null = null
    try {
      const found = await within(api.use('comments'), waitMs) as CommentsApi | null
      if (found && typeof found.sendToClaude === 'function' && typeof found.canSendToClaude === 'function') comments = found
    } catch { comments = null }

    const requestsPath = 'requests/' + encodeURIComponent(uid)
    const statusPath = 'status/' + encodeURIComponent(uid)
    const requests = db.doc(requestsPath)
    const status = db.doc(statusPath)
    let statuses: Record<string, RequestStatus> = {}
    // One write at a time to the requests document.
    let queue: Promise<unknown> = Promise.resolve()
    const update = (change: (list: Record<string, unknown>, asked: Record<string, AskedEntry>) => Record<string, AskedEntry> | void): Promise<void> => {
      const next = queue.then(async () => {
        const snap = await within(requests.get(), waitMs)
        const data = (snap.exists ? snap.data() : null) as { requests?: Record<string, unknown> } | null
        const list = { ...(data?.requests || {}) }
        let asked = readAsked(data)
        const before = JSON.stringify([list, asked])
        asked = change(list, asked) || asked
        if (JSON.stringify([list, asked]) !== before) await within(requests.set({ requests: list, asked }), waitMs)
      })
      queue = next.catch(() => {})
      return next
    }
    // The thread the page sends into is kept while the page is open. A reopened page starts a new thread.
    let threadId: string | null = null

    return {
      owner,
      viewer: uid,
      requestsPath,
      statusPath,
      async availability () {
        if (!comments) return 'off'
        try {
          const value = await comments.canSendToClaude() as SendAvailability
          return AVAILABILITY.includes(value) ? value : 'off'
        } catch {
          return 'off'
        }
      },
      save (id, request) {
        return update((list, asked) => {
          for (const key of Object.keys(list)) {
            const state = statuses[key]?.state
            if (!state || state === 'done' || state === 'failed') delete list[key]
          }
          list[id] = request
          if (request.messages?.length) return keepLatest({ ...asked, [id]: { sentAt: request.sentAt, messages: request.messages } })
        })
      },
      forget (ids) {
        return update(list => { for (const id of ids) delete list[id] })
      },
      async wake (id, at) {
        if (!comments) throw new Error('no comments')
        const text = wakeText(requestsPath, id)
        if (threadId) {
          try {
            await comments.sendToClaude({ threadId, text })
            return
          } catch (error) {
            const code = (error as { code?: string } | null)?.code
            if (code !== 'reply_limit' && code !== 'not_found') throw error
            threadId = null
          }
        }
        const result = await comments.sendToClaude({ anchor: await comments.anchorFor(at), text })
        threadId = result.threadId
      },
      onStatus (next) {
        if (typeof status.onSnapshot !== 'function') return () => {}
        return status.onSnapshot(snap => {
          statuses = readStatuses(snap.exists ? snap.data() : null)
          next(statuses)
        }, () => {})
      },
      onAsked (next) {
        if (typeof requests.onSnapshot !== 'function') {
          requests.get().then(snap => next(readAsked(snap.exists ? snap.data() : null)), () => {})
          return () => {}
        }
        return requests.onSnapshot(snap => next(readAsked(snap.exists ? snap.data() : null)), () => {})
      }
    }
  } catch {
    return null
  }
}
