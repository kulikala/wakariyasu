import { computed, ref, shallowRef } from 'vue'
import type { ComputedRef, Ref } from 'vue'
import { requestChannel, requestId } from './send.ts'
import { statusApplied } from './exchange.ts'
import type { AskedEntry, RequestChannel, RequestStatus, SendAvailability, SentMessage } from './send.ts'

// How the answers reach the session, kept for the open page: every part that shows how a request stands reads the
// same state.
//
// The page uses the highest of three levels that works at the moment:
//   session    the page saves the answers in the database and a comment wakes the session (the owner only)
//   database   the page saves the answers in the database, and the user copies them into the session, which writes
//              its results to the database
//   browser    no database, or a viewer who is not the owner: the user copies the answers
// Only the session's status shows that it received a request. When no status arrives in time, the page falls to the
// database level, and returns to the session level when a status arrives later.

// '' nothing sent; sending: on its way; waiting: sent, no status yet; received: the session took it and works on it;
// done: the session applied it and the report shows it; failed: the send did not go through, or the session could not
// carry the request out (reason); unconfirmed: no status in time.
export type SendState = '' | 'sending' | 'waiting' | 'received' | 'done' | 'failed' | 'unconfirmed'
export type SendLevel = 'session' | 'database' | 'browser'

// The revision of the report the page holds.
export interface ReportMeta {
  revision: number
}

export interface SendHooks {
  // The session can no longer receive the answers: the page copies them instead.
  onUnavailable (): Promise<void>
  // The answers went out: the page records the instructions and messages as sent.
  onSent (): void
}

// The request a copied text carries, so that the session can record its result against it.
export interface CopiedRequest {
  id: string
  revision: number
  requestsPath: string
  statusPath: string
}

export interface SendSession {
  channel: Ref<RequestChannel | null>
  availability: Ref<SendAvailability>
  state: Ref<SendState>
  // The session's reason when it could not carry out the request.
  reason: Ref<string>
  level: ComputedRef<SendLevel>
  // The statuses the session wrote, with its answers, and the messages of the latest requests the page sent: the page
  // shows each answer beside the message it answers (Exchange.vue).
  statuses: Ref<Record<string, RequestStatus>>
  asked: Ref<Record<string, AskedEntry>>
  // The revision of the report the page holds.
  revision: Ref<number>
  // The request the page sent last, or ''.
  currentId: Ref<string>
  // Whether the reader opened the exchanges above the tray.
  trayOpen: Ref<boolean>
  refresh (): Promise<void>
  send (text: string, at: Element, hooks: SendHooks, messages?: SentMessage[]): Promise<void>
  // At the database level, make the request the copied answers carry and save it in the background, so that the copy
  // keeps the user's click. null where the viewer cannot save requests.
  copyRequest (text: string, messages?: SentMessage[]): CopiedRequest | null
  // A report arrived from the database.
  reportArrived (meta: ReportMeta): void
}

export interface SendWaits {
  // How long the page waits for the session's status after a send, before it offers to copy.
  receiptMs: number
  // How long the page waits for the host to take a send, so that the button does not stay busy.
  sendMs: number
  // How long the page shows that the session applied the answers.
  doneShownMs: number
}

export const DEFAULT_WAITS: SendWaits = { receiptMs: 90000, sendMs: 30000, doneShownMs: 4000 }

// The waits come from the page data (wakariyasuPage.waits), so that tests can shorten them.
function pageWaits (): Partial<SendWaits> {
  const waits = (globalThis as { wakariyasuPage?: { waits?: Partial<SendWaits> } }).wakariyasuPage?.waits
  return waits && typeof waits === 'object' ? waits : {}
}

function within<T> (promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('the host did not answer')), ms)
    promise.then(value => { clearTimeout(timer); resolve(value) }, error => { clearTimeout(timer); reject(error) })
  })
}

const sessions = new Map<string, SendSession>()

export function sendSession (pageName: string, find: () => Promise<RequestChannel | null> = () => requestChannel(), waits: Partial<SendWaits> = {}): SendSession {
  const existing = sessions.get(pageName)
  if (existing) return existing
  const wait: SendWaits = { ...DEFAULT_WAITS, ...pageWaits(), ...waits }
  const channel = ref<RequestChannel | null>(null)
  const availability = ref<SendAvailability>('off')
  const state = ref<SendState>('')
  const reason = ref('')
  // The last request the page sent or saved for copying, until it is shown as done.
  let current: string | null = null
  const revision = ref(0)
  const statuses = shallowRef<Record<string, RequestStatus>>({})
  const asked = shallowRef<Record<string, AskedEntry>>({})
  const currentId = ref('')
  const trayOpen = ref(false)
  let receiptTimer: ReturnType<typeof setTimeout> | undefined
  let shownTimer: ReturnType<typeof setTimeout> | undefined
  // The host refused the last send; the page copies until a send works again.
  const hostFailed = ref(false)

  const level = computed<SendLevel>(() => {
    const c = channel.value
    if (!c || !c.owner) return 'browser'
    if (availability.value === 'available' && state.value !== 'unconfirmed' && !hostFailed.value) return 'session'
    return 'database'
  })

  const applied = (status: RequestStatus): boolean => statusApplied(status, revision.value)

  function show (next: SendState): void {
    clearTimeout(shownTimer)
    state.value = next
    if (next === 'done') shownTimer = setTimeout(() => { if (state.value === 'done') state.value = '' }, wait.doneShownMs)
  }

  // Follow the status of the current request.
  function follow (): void {
    if (!current) return
    const status = statuses.value[current]
    if (!status) return
    clearTimeout(receiptTimer)
    if (status.state === 'failed') { reason.value = status.reason || ''; show('failed'); return }
    if (status.state === 'done' && applied(status)) { current = null; show('done'); return }
    if (state.value !== 'done') show('received')
  }

  function onStatuses (next: Record<string, RequestStatus>): void {
    statuses.value = next
    const finished = Object.keys(next).filter(id => next[id].state === 'done' || next[id].state === 'failed')
    if (finished.length) void channel.value?.forget(finished).catch(() => {})
    follow()
  }

  async function refresh (): Promise<void> {
    if (channel.value) availability.value = await channel.value.availability()
  }

  function begin (id: string): void {
    current = id
    currentId.value = id
    reason.value = ''
    clearTimeout(receiptTimer)
  }

  const session: SendSession = {
    channel,
    availability,
    state,
    reason,
    level,
    statuses,
    asked,
    revision,
    currentId,
    trayOpen,
    refresh,
    async send (text, at, hooks, messages) {
      const c = channel.value
      if (!c || state.value === 'sending') return
      show('sending')
      try {
        await within(refresh(), wait.sendMs)
        if (availability.value !== 'available' || !c.owner) { show(''); await hooks.onUnavailable(); return }
        const id = requestId()
        begin(id)
        await within(c.save(id, { kind: 'answers', page: pageName, text, revision: revision.value, sentAt: new Date().toISOString(), ...(messages?.length ? { messages } : {}) }), wait.sendMs)
        await within(c.wake(id, at), wait.sendMs)
        hostFailed.value = false
        hooks.onSent()
        show('waiting')
        receiptTimer = setTimeout(() => { if (state.value === 'waiting') show('unconfirmed') }, wait.receiptMs)
        follow()
      } catch {
        hostFailed.value = true
        show('failed')
      }
    },
    copyRequest (text, messages) {
      const c = channel.value
      if (!c || !c.owner) return null
      const id = requestId()
      begin(id)
      void within(c.save(id, { kind: 'answers', page: pageName, text, revision: revision.value, sentAt: new Date().toISOString(), ...(messages?.length ? { messages } : {}) }), wait.sendMs).catch(() => {})
      return { id, revision: revision.value, requestsPath: c.requestsPath, statusPath: c.statusPath }
    },
    reportArrived (next) {
      revision.value = next.revision
      follow()
    }
  }
  sessions.set(pageName, session)
  find().then(found => {
    channel.value = found
    found?.onStatus(onStatuses)
    found?.onAsked(next => { asked.value = next })
    return refresh()
  }, () => {})
  return session
}

// The send state of a page, if the page made one; a report that arrives tells it.
export function peekSendSession (pageName: string): SendSession | undefined {
  return sessions.get(pageName)
}
