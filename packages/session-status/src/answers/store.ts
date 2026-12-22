import type { EffortState } from '../lib/types.ts'

// The shared state of a page. The parts of the status page (and the custom elements) read and write the answers,
// messages and instructions through one instance of PageStore, so that a part placed later still sees what was entered
// before it. The instance is kept on globalThis under a name that carries the package version: two modules loaded from
// the same parts.js share it, and a module of another version starts a state of its own.

// The version of the package. A build of another version must change this, because the name on globalThis carries it.
export const PACKAGE_VERSION = '0.4.0'

export const GLOBAL_STORE_KEY = '__wakariyasu_session_status_store_' + PACKAGE_VERSION.replace(/\./g, '_')

// The name of the browser storage when the report has no pageId. The title is not used: an agent may change the title
// between updates without the answers being lost.
export const DEFAULT_PAGE_ID = 'wakariyasu-session-status'

// The version of the saved shape, for localStorage and for the artifact database alike. Version 2 gives each key a time of
// its last change and keeps a mark (a tombstone) for a key that was removed; version 1 held the value alone and is read
// with a time of 0. A save of a higher version is not read.
export const SAVE_VERSION = 2

// A key that was removed is kept for this long so that another device learns of the removal; a key of the database
// document older than this is dropped when the document is written.
export const PRUNE_AFTER_MS = 30 * 24 * 60 * 60 * 1000

export interface DecisionAnswer {
  choice: string
  note: string
}

// A key holds the answer to a decision, or the text of a message. Instructions hold the id of the chosen instruction,
// and null after the user cancels one that was already sent (D-6, D-14).
export type StateValue = string | DecisionAnswer | null

export interface StateEntry {
  value: StateValue
  // On an instruction key: the effort's state when the instruction was sent. T-4 drops the instruction once the effort's
  // state differs from it (D-6).
  sentState?: EffortState
}

// What is saved for a key: the value and the time it was last changed, or, for a removed key, the time it was removed.
// A removed key is not the same as a value of null, which is a withdrawn instruction.
export type SavedEntry = { value: StateValue; sentState?: EffortState; updatedAt: number } | { deletedAt: number }

export interface SavedState {
  version: number
  entries: Record<string, SavedEntry>
  // localStorage only: the keys whose "discarded answers" notice was shown already.
  shown?: string[]
}

export function entryTime (entry: SavedEntry): number {
  return 'deletedAt' in entry ? entry.deletedAt : entry.updatedAt
}

function isValue (value: unknown): value is StateValue {
  if (value === null) return true
  if (typeof value === 'string') return true
  if (!value || typeof value !== 'object') return false
  return typeof (value as DecisionAnswer).choice === 'string' && typeof (value as DecisionAnswer).note === 'string'
}

function readEntry (raw: unknown, version: number): SavedEntry | null {
  if (!raw || typeof raw !== 'object') return null
  const entry = raw as { value?: unknown; sentState?: EffortState; updatedAt?: unknown; deletedAt?: unknown }
  if (version >= 2 && typeof entry.deletedAt === 'number' && !('value' in entry)) return { deletedAt: entry.deletedAt }
  if (!('value' in entry) || !isValue(entry.value)) return null
  const out: SavedEntry = { value: entry.value, updatedAt: 0 }
  if (entry.sentState !== undefined) out.sentState = entry.sentState
  if (version >= 2) {
    if (typeof entry.updatedAt !== 'number') return null
    out.updatedAt = entry.updatedAt
  }
  return out
}

export type ParsedSave =
  | { kind: 'ok'; entries: Record<string, SavedEntry>; shown: string[]; converted: boolean }
  | { kind: 'newer' }
  | { kind: 'invalid' }

// Reads a saved document of any version: version 2 as it is, version 1 with a time of 0, a higher version as "newer"
// (not to be read or written), and anything else as invalid.
export function parseSaved (raw: unknown): ParsedSave {
  if (!raw || typeof raw !== 'object') return { kind: 'invalid' }
  const doc = raw as { version?: unknown; entries?: unknown; shown?: unknown }
  if (typeof doc.version !== 'number') return { kind: 'invalid' }
  if (doc.version > SAVE_VERSION) return { kind: 'newer' }
  if (doc.version < 1 || !doc.entries || typeof doc.entries !== 'object') return { kind: 'invalid' }
  const entries: Record<string, SavedEntry> = {}
  for (const [key, item] of Object.entries(doc.entries as Record<string, unknown>)) {
    const entry = readEntry(item, doc.version)
    if (entry) entries[key] = entry
  }
  const shown = Array.isArray(doc.shown) ? doc.shown.filter((x): x is string => typeof x === 'string') : []
  return { kind: 'ok', entries, shown, converted: doc.version < SAVE_VERSION }
}

// Puts two sets of entries together, taking the newer of each key. On the same time the first one stays.
export function mergeSaved (first: Record<string, SavedEntry>, second: Record<string, SavedEntry>): Record<string, SavedEntry> {
  const out: Record<string, SavedEntry> = { ...first }
  for (const [key, entry] of Object.entries(second)) {
    const have = out[key]
    if (!have || entryTime(entry) > entryTime(have)) out[key] = entry
  }
  return out
}

// A place to keep the state between updates of the page. The reading and writing are asynchronous because a later
// implementation may call the artifact database, which answers asynchronously.
export interface StorageAdapter {
  read (name: string): Promise<string | null>
  write (name: string, value: string): Promise<void>
  // Whether the place can be read and written at all.
  isAvailable (): Promise<boolean>
}

// localStorage. Every call is wrapped, and a failure (including a browser that does not allow storage) is reported as
// "cannot save" by the store, which then adds its notice to the tray.
export class LocalStorageAdapter implements StorageAdapter {
  private readonly storage: Storage | undefined

  constructor (storage?: Storage) {
    if (storage) {
      this.storage = storage
      return
    }
    try {
      this.storage = typeof globalThis !== 'undefined' ? globalThis.localStorage : undefined
    } catch {
      // A browser that blocks access to localStorage throws even when the property is read.
      this.storage = undefined
    }
  }

  async isAvailable (): Promise<boolean> {
    if (!this.storage) return false
    const probe = '__wakariyasu_session_status_probe__'
    try {
      this.storage.setItem(probe, '1')
      this.storage.removeItem(probe)
      return true
    } catch {
      return false
    }
  }

  async read (name: string): Promise<string | null> {
    if (!this.storage) throw new Error('localStorage is not available')
    try {
      return this.storage.getItem(name)
    } catch (error) {
      throw toStorageError(error)
    }
  }

  async write (name: string, value: string): Promise<void> {
    if (!this.storage) throw new Error('localStorage is not available')
    try {
      this.storage.setItem(name, value)
    } catch (error) {
      throw toStorageError(error)
    }
  }
}

function toStorageError (error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error))
}

// The artifact database of the host, as the store uses it: one document for this page and this user.
export interface DbAdapter {
  read (): Promise<{ exists: boolean; data?: unknown }>
  write (doc: unknown): Promise<void>
  // The document's path in the artifact database, when the adapter is the host's.
  path?: string
  // Calls next with the document's data each time it changes; returns a function that stops listening.
  subscribe? (next: (data: unknown) => void): () => void
}

// Where the database comes from: an adapter, a function that finds one (it may find none), or null for no database.
// When it is not given, the host's `window.claude` is asked.
export type DbSource = DbAdapter | null | (() => Promise<DbAdapter | null | undefined>)

const HOST_TIMEOUT_MS = 8000

function timed<T> (promise: Promise<T> | T, ms: number = HOST_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('the host did not answer')), ms)
    ;(timer as { unref?: () => void }).unref?.()
    Promise.resolve(promise).then(value => { clearTimeout(timer); resolve(value) }, error => { clearTimeout(timer); reject(error) })
  })
}

interface HostRef {
  get (): Promise<{ exists: boolean; data (): unknown }>
  set (doc: unknown): Promise<unknown>
  onSnapshot? (next: (snap: { exists: boolean; data (): unknown }) => void, error?: (e: unknown) => void): () => void
}
interface HostApi {
  use?: (name: string) => Promise<unknown>
}

// The database of the artifact host: `window.claude.use('db')` and `use('user')`, in the user's own area. Every call may
// be absent, throw, or take long; any failure makes the answer "no database".
export async function artifactDb (saveName: string, host: unknown = (globalThis as { claude?: unknown }).claude): Promise<DbAdapter | null> {
  try {
    const api = host as HostApi | undefined
    if (!api || typeof api.use !== 'function') return null
    const db = await timed(api.use('db')) as { doc?: (path: string) => HostRef } | undefined
    const user = await timed(api.use('user')) as { id?: () => Promise<string> } | undefined
    if (!db || typeof db.doc !== 'function' || !user || typeof user.id !== 'function') return null
    const id = await timed(user.id())
    if (!id) return null
    const docName = saveName.startsWith('wakariyasu-') ? saveName : 'wakariyasu-' + saveName
    const path = 'data/users/' + encodeURIComponent(id) + '/' + encodeURIComponent(docName)
    const ref = db.doc(path)
    return {
      path,
      async read () {
        const snap = await timed(ref.get())
        return snap.exists ? { exists: true, data: snap.data() } : { exists: false }
      },
      async write (doc: unknown) {
        await timed(ref.set(doc))
      },
      subscribe: typeof ref.onSnapshot === 'function'
        ? next => ref.onSnapshot!(snap => { if (snap.exists) next(snap.data()) }, () => {})
        : undefined
    }
  } catch {
    return null
  }
}

export interface StoreOptions {
  // The name in the browser storage. Falls back to DEFAULT_PAGE_ID.
  pageId?: string
  storage?: StorageAdapter
  labels?: Record<string, string>
  lang?: string
  // The artifact database. Not given: the host's is looked for. null: none.
  db?: DbSource
  // The clock, in milliseconds. The time of each change and the 30 days of the database come from it.
  now?: () => number
  // The database is written after this long without a change, and at the latest this long after the first unsaved change.
  dbDebounceMs?: number
  dbMaxWaitMs?: number
  // How many times a failed database read or write is tried again, and how long to wait before the first retry.
  dbRetries?: number
  dbRetryMs?: number
  // True when a part is placed on a page of its own, without the status page. The input fields then stay closed unless
  // the part is given the messages or answer attribute (I-28).
  standalone?: boolean
}

// What the tray shows. The words live in labels.json; the store only names the notice.
// - storage-unavailable: the browser cannot save, so a draft is lost when the page is updated.
// - discarded-answers: an update removed items that still held a draft, and those drafts were dropped.
export type StoreNotice = 'storage-unavailable' | 'discarded-answers'

export interface RestoreResult {
  restored: number
  discarded: number
  // The discarded keys that held something the user had written.
  discardedWithAnswers: number
  // False when the saved state could not be read or parsed.
  saved: boolean
}

export type StatePart = 'decision' | 'task' | 'process' | 'message' | 'comment' | 'sent'

// The key of a state entry: the effort's id (or "page" outside an effort), the kind of part, and the item's id (D-1).
export function stateKey (scope: string | null | undefined, part: StatePart, id: string | number): string {
  return `${scope || 'page'}:${part}:${id}`
}

// The id a decision is kept under. A report of the old shape has no id, so the number stands in for it. Every part that
// builds a decision key goes through this, so that the writer and the readers agree.
export function decisionId (decision: { id?: string; number: number }): string {
  return decision.id ?? String(decision.number)
}

// The key whose value is the time the answers last sent or copied were taken, in milliseconds.
export const SENT_AT_KEY = stateKey(null, 'sent', 'at')

export function decisionKey (scope: string | null | undefined, id: string | number): string {
  return stateKey(scope, 'decision', id)
}

export function taskKey (scope: string | null | undefined, id: string | number): string {
  return stateKey(scope, 'task', id)
}

export function processKey (scope: string | null | undefined, id: string | number): string {
  return stateKey(scope, 'process', id)
}

// The key of a message that does not belong to a task or a step, such as the message at the foot of the page.
export function messageKey (scope: string | null | undefined, id: string | number): string {
  return stateKey(scope, 'message', id)
}

// The key of an effort's instruction. An effort has one instruction, so the key is the effort's id (D-4).
export function instructionKey (effortId: string): string {
  return effortId
}

// A decision counts as answered when a choice was picked or a message was written; a message alone answers it (I-24).
export function isAnsweredValue (value: StateValue | undefined | null): boolean {
  if (value === undefined || value === null) return false
  if (typeof value === 'string') return value.trim() !== ''
  return Boolean(value.choice || (value.note || '').trim())
}

// Whether an entry holds anything the user wrote. Used when an update discards keys.
export function holdsDraft (entry: StateEntry | undefined | null): boolean {
  return Boolean(entry) && isAnsweredValue(entry!.value)
}

// True when the input field of a part is shown. A part placed alone shows it only when the attribute asks for it; the
// status page shows every field.
export function showInput (standalone: boolean, attribute: boolean | undefined): boolean {
  return attribute === undefined ? !standalone : attribute
}

const sentTime = (value: StateValue | undefined): number => typeof value === 'string' && Number(value) > 0 ? Number(value) : -1

export class PageStore {
  // The name in the browser storage. It is fixed when the store is made, so that the parts of one page agree.
  readonly name: string

  labels: Record<string, string>
  lang: string
  standalone: boolean

  readonly entries = new Map<string, StateEntry>()

  private readonly storage: StorageAdapter
  private readonly listeners = new Set<() => void>()
  private currentNotices: StoreNotice[] = []
  private pending: Promise<void> = Promise.resolve()
  private loaded = false
  // The keys written or removed since load() was called. A restored value never replaces one of them.
  private touched: Set<string> | null = null
  private live = new Set<string>()
  // While the page may still show an older report than the reader's answers belong to, the saved entries of items it does
  // not have are held here instead of being dropped (load, follow).
  private provisional = false
  private readonly held = new Map<string, SavedEntry>()
  // What the database document held when it was last read, for items that a later report adds.
  private remote: Record<string, SavedEntry> = {}
  // The time each key was last changed, and the time each removed key was removed (a tombstone).
  private readonly times = new Map<string, number>()
  private readonly tombstones = new Map<string, number>()
  // The keys whose "discarded answers" notice was shown once; it is kept in localStorage.
  private readonly shown = new Set<string>()
  private readonly now: () => number

  // The artifact database, apart from localStorage.
  private readonly dbSource: DbSource | undefined
  private db: DbAdapter | null = null
  private dbReadOk = false
  private dbDisabled = false
  // The keys this screen changed and has not written to the database yet, with the count of changes at the last change.
  // A value from the database never replaces one of them; once a write has carried the key, it is released.
  private readonly changedHere = new Map<string, number>()
  private dbDirty = false
  private changeSeq = 0
  private dbReading = false
  private dbReadAttempts = 0
  private dbPhase: Promise<void> = Promise.resolve()
  private dbQueue: Promise<void> = Promise.resolve()
  private dbTimer: ReturnType<typeof setTimeout> | undefined
  private dbFirstChange: number | null = null
  private dbHooked = false
  private readonly dbDebounceMs: number
  private readonly dbMaxWaitMs: number
  private readonly dbRetries: number
  private readonly dbRetryMs: number

  constructor (options: StoreOptions = {}) {
    this.name = options.pageId || DEFAULT_PAGE_ID
    this.storage = options.storage || new LocalStorageAdapter()
    this.labels = options.labels ? { ...options.labels } : {}
    this.lang = options.lang || 'en'
    this.standalone = options.standalone ?? false
    this.now = options.now || (() => Date.now())
    this.dbSource = options.db
    this.dbDebounceMs = options.dbDebounceMs ?? 1500
    this.dbMaxWaitMs = options.dbMaxWaitMs ?? 10000
    this.dbRetries = options.dbRetries ?? 3
    this.dbRetryMs = options.dbRetryMs ?? 3000
  }

  // The words, language and the standalone default may be filled in by whichever module loads first.
  configure (options: StoreOptions): void {
    if (options.labels) this.labels = { ...this.labels, ...options.labels }
    if (options.lang) this.lang = options.lang
    if (options.standalone !== undefined) this.standalone = options.standalone
  }

  // The time on the clock that stamps the changes.
  time (): number {
    return this.now()
  }

  get (key: string): StateValue | undefined {
    return this.entries.get(key)?.value
  }

  getEntry (key: string): StateEntry | undefined {
    return this.entries.get(key)
  }

  private touch (key: string): void {
    this.touched?.add(key)
    this.changeSeq++
    this.changedHere.set(key, this.changeSeq)
  }

  // Stores a value and saves. sentState is kept on instruction keys (D-6).
  set (key: string, value: StateValue, options: { sentState?: EffortState } = {}): void {
    const entry: StateEntry = options.sentState === undefined ? { value } : { value, sentState: options.sentState }
    this.entries.set(key, entry)
    this.times.set(key, this.now())
    this.tombstones.delete(key)
    this.touch(key)
    this.emit()
    void this.save()
  }

  remove (key: string): void {
    this.touch(key)
    // A key the store does not hold yet (for instance while the database is being read) still gets its tombstone, so that
    // the value of the database does not come back.
    const had = this.entries.delete(key)
    this.times.delete(key)
    this.tombstones.set(key, this.now())
    if (had) this.emit()
    void this.save()
  }

  isAnswered (key: string): boolean {
    return isAnsweredValue(this.get(key))
  }

  answeredCount (keys: Iterable<string>): number {
    let count = 0
    for (const key of keys) if (this.isAnswered(key)) count++
    return count
  }

  // The decisions still waiting for an answer. The page banner, the coloring, the count in the efforts index and the
  // tray all count with this (I-23).
  waitingCount (keys: Iterable<string>): number {
    let count = 0
    for (const key of keys) if (!this.isAnswered(key)) count++
    return count
  }

  waitingKeys (keys: Iterable<string>): string[] {
    const out: string[] = []
    for (const key of keys) if (!this.isAnswered(key)) out.push(key)
    return out
  }

  showInput (attribute: boolean | undefined): boolean {
    return showInput(this.standalone, attribute)
  }

  // The entry of an instruction while it is still in force: a choice not yet sent, or one whose effort state has not
  // changed since it was sent. Once the effort's state changes, the instruction is no longer shown (D-6), and its entry
  // is deleted so that it does not come back when the state returns to the one it was sent in.
  activeInstruction (effortId: string, effortState: EffortState): StateEntry | undefined {
    const key = instructionKey(effortId)
    const entry = this.entries.get(key)
    if (!entry) return undefined
    if (entry.sentState === undefined || entry.sentState === effortState) return entry
    // The state may come from an older report than the one the instruction was sent on.
    if (this.provisional) return undefined
    // No emit: this runs while a part renders, and the caller already gets "no instruction".
    this.entries.delete(key)
    this.times.delete(key)
    this.tombstones.set(key, this.now())
    this.touch(key)
    void this.save()
    return undefined
  }

  subscribe (listener: () => void): () => void {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  get notices (): StoreNotice[] {
    return [...this.currentNotices]
  }

  dismissNotice (notice: StoreNotice): void {
    if (!this.currentNotices.includes(notice)) return
    this.currentNotices = this.currentNotices.filter(n => n !== notice)
    this.emit()
  }

  // Reads the saved state back from localStorage, so that the page can be drawn at once, and then starts reading the
  // artifact database in the background (whenDbSettled). Keys that the current page no longer has are dropped from the
  // screen and from localStorage, and a dropped key that held a draft adds the discarded-answers notice, once per key.
  // The caller passes the keys of the current page. The read runs in the same queue as the saves, and a key that was
  // written after load() was called keeps the value it has. With provisional, the report may be older than the saved
  // state: nothing is dropped until follow() gives the keys of the latest report.
  load (liveKeys: Iterable<string>, options: { provisional?: boolean } = {}): Promise<RestoreResult> {
    if (this.loaded) return Promise.resolve({ restored: 0, discarded: 0, discardedWithAnswers: 0, saved: false })
    this.loaded = true
    this.provisional = options.provisional ?? false
    const live = new Set(liveKeys)
    this.live = live
    const touched = new Set<string>()
    this.touched = touched
    const run = this.pending.then(() => this.restore(live, touched))
    this.pending = run.then(() => undefined, () => undefined)
    const empty: RestoreResult = { restored: 0, discarded: 0, discardedWithAnswers: 0, saved: false }
    // A restore that fails does not keep the database from being read.
    return run.catch(() => empty).then(result => {
      this.dbPhase = this.runDbPhase()
      return result
    }).finally(() => { if (this.touched === touched) this.touched = null })
  }

  // Takes the keys of the latest report. Saved entries of items it adds are put back, and those of items it no longer has
  // are dropped as in load(). It runs in the same queue as the saves, after a load() asked for before it.
  follow (liveKeys: Iterable<string>): Promise<void> {
    const live = new Set(liveKeys)
    const run = this.pending.then(async () => {
      this.live = live
      this.provisional = false
      for (const [key, entry] of [...this.held]) {
        this.held.delete(key)
        if (!live.has(key)) this.noteDiscarded(key, entry)
        else if (!this.changedHere.has(key) && entryTime(entry) > this.timeOf(key)) this.take(key, entry)
      }
      for (const [key, entry] of [...this.entries]) {
        if (live.has(key)) continue
        this.noteDiscarded(key, { ...entry, updatedAt: this.times.get(key) ?? 0 })
        this.entries.delete(key)
        this.times.delete(key)
      }
      this.applyRemote(this.remote)
      this.emit()
      await this.writeNow()
    })
    this.pending = run.catch(() => undefined)
    return run
  }

  // Resolves when the first read of the database has finished, whether or not it worked.
  whenDbSettled (): Promise<void> {
    return this.dbPhase
  }

  private timeOf (key: string): number {
    const entryAt = this.times.get(key)
    if (this.entries.has(key)) return entryAt ?? 0
    return this.tombstones.get(key) ?? -1
  }

  // Tells the tray about a dropped key that held a draft, once per key. An answer that was sent as it stands is no draft:
  // the item left because the session acted on it.
  private noteDiscarded (key: string, entry: SavedEntry, sentAt = sentTime(this.get(SENT_AT_KEY))): boolean {
    if (!('value' in entry) || !holdsDraft({ value: entry.value }) || entry.updatedAt <= sentAt) return false
    if (!this.shown.has(key)) {
      this.shown.add(key)
      this.addNotice('discarded-answers')
    }
    return true
  }

  private async restore (live: Set<string>, touched: Set<string>): Promise<RestoreResult> {
    const empty: RestoreResult = { restored: 0, discarded: 0, discardedWithAnswers: 0, saved: false }
    let raw: string | null
    try {
      if (!(await this.storage.isAvailable())) {
        this.addNotice('storage-unavailable')
        return empty
      }
      raw = await this.storage.read(this.name)
    } catch {
      this.addNotice('storage-unavailable')
      return empty
    }
    if (!raw) return { ...empty, saved: true }

    let parsed: ParsedSave
    try {
      parsed = parseSaved(JSON.parse(raw))
    } catch {
      return empty
    }
    if (parsed.kind !== 'ok') return empty
    for (const key of parsed.shown) this.shown.add(key)

    const result: RestoreResult = { restored: 0, discarded: 0, discardedWithAnswers: 0, saved: true }
    const shownBefore = this.shown.size
    const sent = parsed.entries[SENT_AT_KEY]
    const sentAt = Math.max(sentTime(this.get(SENT_AT_KEY)), sent && 'value' in sent ? sentTime(sent.value) : -1)
    for (const [key, entry] of Object.entries(parsed.entries)) {
      if (live.has(key)) {
        if (touched.has(key)) continue
        if ('deletedAt' in entry) {
          if (entry.deletedAt > this.timeOf(key)) {
            this.entries.delete(key)
            this.times.delete(key)
            this.tombstones.set(key, entry.deletedAt)
          }
          continue
        }
        const stored: StateEntry = entry.sentState === undefined ? { value: entry.value } : { value: entry.value, sentState: entry.sentState }
        this.entries.set(key, stored)
        this.times.set(key, entry.updatedAt)
        this.tombstones.delete(key)
        result.restored++
        continue
      }
      if (this.provisional) { this.held.set(key, entry); continue }
      if ('deletedAt' in entry) continue
      result.discarded++
      if (this.noteDiscarded(key, entry, sentAt)) result.discardedWithAnswers++
    }
    if (result.restored) this.emit()
    // Write the pruned (and converted) state back, so that the dropped keys do not return on the next load.
    if (result.discarded || parsed.converted || this.shown.size !== shownBefore) await this.writeNow()
    return result
  }

  // Writes localStorage when its turn in the queue comes, so that the text holds everything set before then. A failure
  // adds the storage notice and leaves the in-memory state as it is. The artifact database follows later, apart from this.
  save (): Promise<void> {
    const write = this.pending.then(() => this.writeNow())
    this.pending = write
    this.dbChanged()
    return write
  }

  private snapshot (): Record<string, SavedEntry> {
    const entries: Record<string, SavedEntry> = Object.fromEntries(this.held)
    const limit = this.now() - PRUNE_AFTER_MS
    for (const [key, at] of this.tombstones) if (at >= limit && !this.entries.has(key)) entries[key] = { deletedAt: at }
    for (const [key, entry] of this.entries) {
      const saved: SavedEntry = { value: entry.value, updatedAt: this.times.get(key) ?? 0 }
      if (entry.sentState !== undefined) saved.sentState = entry.sentState
      entries[key] = saved
    }
    return entries
  }

  private async writeNow (): Promise<void> {
    const state: SavedState = { version: SAVE_VERSION, entries: this.snapshot() }
    if (this.shown.size) state.shown = [...this.shown]
    try {
      await this.storage.write(this.name, JSON.stringify(state))
      this.clearNotice('storage-unavailable')
    } catch {
      this.addNotice('storage-unavailable')
    }
  }

  // Resolves when every save asked for so far has finished (localStorage only).
  flush (): Promise<void> {
    return this.pending
  }

  // ---- the artifact database -------------------------------------------------------------------------------------

  private async findDb (): Promise<DbAdapter | null> {
    try {
      if (this.dbSource === null) return null
      if (typeof this.dbSource === 'function') return (await this.dbSource()) || null
      if (this.dbSource) return this.dbSource
      return await artifactDb(this.name)
    } catch {
      return null
    }
  }

  private async withRetries<T> (job: () => Promise<T>): Promise<T> {
    let lastError: unknown
    for (let attempt = 0; attempt <= this.dbRetries; attempt++) {
      if (attempt > 0) await new Promise(resolve => { const t = setTimeout(resolve, this.dbRetryMs * attempt); (t as { unref?: () => void }).unref?.() })
      try {
        return await job()
      } catch (error) {
        lastError = error
      }
    }
    throw lastError
  }

  // Reads the document, and tells whether it may be used: a missing document is empty, a higher version stops the
  // database for this screen, and a lower or unreadable one is replaced when this screen writes.
  private async readDoc (db: DbAdapter): Promise<Record<string, SavedEntry> | null> {
    const snap = await db.read()
    if (!snap || !snap.exists) return {}
    const parsed = parseSaved(snap.data)
    if (parsed.kind === 'newer') { this.dbDisabled = true; return null }
    if (parsed.kind === 'invalid') return {}
    return parsed.entries
  }

  // Puts one saved entry into memory in place of what the key holds.
  private take (key: string, entry: SavedEntry): void {
    if ('deletedAt' in entry) {
      this.entries.delete(key)
      this.times.delete(key)
      this.tombstones.set(key, entry.deletedAt)
    } else {
      this.entries.set(key, entry.sentState === undefined ? { value: entry.value } : { value: entry.value, sentState: entry.sentState })
      this.times.set(key, entry.updatedAt)
      this.tombstones.delete(key)
    }
  }

  // Takes what the database document holds into memory: for each key of this page, the newer of the two. The result is
  // applied in one emit. A key this screen changed since it was opened keeps its value, whatever the clocks say. A key the
  // page does not have is left in the document and never shown, and never tells the tray.
  private applyRemote (remote: Record<string, SavedEntry>): boolean {
    this.remote = remote
    let changed = false
    for (const [key, entry] of Object.entries(remote)) {
      if (!this.live.has(key)) continue
      if (this.changedHere.has(key)) continue
      if (entryTime(entry) <= this.timeOf(key)) continue
      this.take(key, entry)
      changed = true
    }
    if (changed) {
      this.emit()
      void this.writeLocalOnly()
    }
    return changed
  }

  // localStorage only, without telling the database layer (what came from the database is already there).
  private writeLocalOnly (): Promise<void> {
    const write = this.pending.then(() => this.writeNow())
    this.pending = write
    return write
  }

  private async runDbPhase (): Promise<void> {
    if (this.dbReading) return
    this.dbReading = true
    try {
      if (!this.db) this.db = await this.findDb()
      const db = this.db
      if (!db) return
      const remote = await this.withRetries(() => this.readDoc(db))
      if (remote === null) return
      this.applyRemote(remote)
      this.dbReadOk = true
      this.hookPageHide()
      // A document that is missing or behind gets what this screen holds.
      this.dbFirstChange = null
      if (Object.keys(this.snapshot()).length) {
        this.dbDirty = true
        this.scheduleDbWrite()
      }
    } catch {
      // A database that fails is not reported: localStorage still holds the state.
    } finally {
      this.dbReading = false
    }
  }

  // A change on this screen: the database is written later. If the first read failed, the next change tries it again, a
  // few times in all.
  private dbChanged (): void {
    this.dbDirty = true
    if (!this.dbReadOk && !this.dbDisabled && this.db && !this.dbReading && this.dbReadAttempts < 3) {
      this.dbReadAttempts++
      this.dbPhase = this.runDbPhase()
      return
    }
    this.scheduleDbWrite()
  }

  private scheduleDbWrite (): void {
    if (!this.dbReadOk || this.dbDisabled) return
    const at = Date.now()
    if (this.dbFirstChange === null) this.dbFirstChange = at
    clearTimeout(this.dbTimer)
    const wait = Math.max(0, Math.min(this.dbDebounceMs, this.dbMaxWaitMs - (at - this.dbFirstChange)))
    this.dbTimer = setTimeout(() => { void this.flushDb() }, wait)
    ;(this.dbTimer as { unref?: () => void }).unref?.()
  }

  private hookPageHide (): void {
    if (this.dbHooked || typeof addEventListener !== 'function') return
    this.dbHooked = true
    addEventListener('pagehide', () => { void this.flushDb() })
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') void this.flushDb() })
    }
  }

  // Writes the latest state to the database now, after reading the document again and putting the two together by key.
  // Nothing is written before a read of the database has succeeded on this screen. Failures are tried again a few times
  // and then left: localStorage holds the state, and the next change or the next opening writes it.
  flushDb (): Promise<void> {
    clearTimeout(this.dbTimer)
    this.dbFirstChange = null
    const run = this.dbQueue.then(async () => {
      await this.dbPhase
      if (!this.db || !this.dbReadOk || this.dbDisabled || !this.dbDirty) return
      const db = this.db
      const seq = this.changeSeq
      const carried = new Map(this.changedHere)
      try {
        await this.withRetries(() => this.writeDoc(db))
        // Changes made while the write ran are still to be written. A key the write carried, and that did not change
        // again, is released: a later value from another device may replace it.
        if (this.changeSeq === seq) this.dbDirty = false
        for (const [key, at] of carried) if (this.changedHere.get(key) === at) this.changedHere.delete(key)
      } catch {
        // Silent.
      }
    })
    this.dbQueue = run
    return run
  }

  private async writeDoc (db: DbAdapter): Promise<void> {
    const remote = await this.readDoc(db)
    if (remote === null) return
    const mine = this.snapshot()
    const merged = mergeSaved(mine, remote)
    // What this screen changed wins over the document, even when its clock is behind: its time is moved just past the
    // document's, so that other devices take it too.
    for (const key of this.changedHere.keys()) {
      const own = mine[key]
      if (!own) continue
      const there = remote[key]
      let stamped = own
      if (there && entryTime(there) >= entryTime(own)) {
        const at = entryTime(there) + 1
        stamped = 'deletedAt' in own ? { deletedAt: at } : { ...own, updatedAt: at }
        if ('deletedAt' in own) this.tombstones.set(key, at)
        else this.times.set(key, at)
      }
      merged[key] = stamped
    }
    // A key of the document that this screen does not hold, and that has not changed for 30 days, is dropped.
    const limit = this.now() - PRUNE_AFTER_MS
    for (const [key, entry] of Object.entries(merged)) {
      if (!(key in mine) && entryTime(entry) < limit) delete merged[key]
    }
    // What another device wrote since this screen read is taken in, too.
    this.applyRemote(merged)
    await db.write({ version: SAVE_VERSION, entries: merged })
  }

  private addNotice (notice: StoreNotice): void {
    if (this.currentNotices.includes(notice)) return
    this.currentNotices = [...this.currentNotices, notice]
    this.emit()
  }

  private clearNotice (notice: StoreNotice): void {
    if (!this.currentNotices.includes(notice)) return
    this.currentNotices = this.currentNotices.filter(n => n !== notice)
    this.emit()
  }

  // A listener that throws does not stop the others, nor the loading and saving that called for the change.
  private emit (): void {
    for (const listener of [...this.listeners]) {
      try {
        listener()
      } catch (error) {
        console.error(error)
      }
    }
  }
}

// The one store of this page: the first caller makes it, and every later caller (components.js, elements.js, or a
// second module of the same version) gets the same instance.
export function getStore (options: StoreOptions = {}): PageStore {
  const global = globalThis as unknown as Record<string, unknown>
  const existing = global[GLOBAL_STORE_KEY]
  if (existing && typeof (existing as PageStore).set === 'function' && typeof (existing as PageStore).subscribe === 'function') {
    const store = existing as PageStore
    store.configure(options)
    return store
  }
  const store = new PageStore(options)
  global[GLOBAL_STORE_KEY] = store
  return store
}

export function peekStore (): PageStore | undefined {
  const existing = (globalThis as unknown as Record<string, unknown>)[GLOBAL_STORE_KEY]
  if (existing && typeof (existing as PageStore).set === 'function' && typeof (existing as PageStore).subscribe === 'function') {
    return existing as PageStore
  }
  return undefined
}
