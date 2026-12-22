import type { StatusReport } from '../lib/types.ts'

// Keeping an open status page current. On an artifact host with a database, the agent writes each new report into the
// shared document reports/<pageId>, and the page draws it without being published again. Every call may be absent or
// fail; the page then stays as it was built.

interface DocSnapshot { exists: boolean; data (): unknown; metadata?: { fromCache?: boolean } }
interface HostDoc { onSnapshot?: (next: (snap: DocSnapshot) => void, error?: (e: unknown) => void) => () => void }
interface HostApi { use?: (name: string) => Promise<unknown> }

// The path of the document that holds the report of a page.
export function reportPath (pageId: string): string {
  return 'reports/' + encodeURIComponent(pageId)
}

// JSON with the keys of every object in order, so that two reports compare equal however a store ordered their keys.
export function stableJson (value: unknown): string {
  if (Array.isArray(value)) return '[' + value.map(stableJson).join(',') + ']'
  if (value && typeof value === 'object') {
    const object = value as Record<string, unknown>
    return '{' + Object.keys(object).sort().map(key => JSON.stringify(key) + ':' + stableJson(object[key])).join(',') + '}'
  }
  return JSON.stringify(value) ?? 'null'
}

// The revision of the report, and the artifact's address when the session wrote it.
export interface ReportDocMeta {
  revision: number
  artifact: string
}

export function reportMeta (doc: unknown): ReportDocMeta {
  const value = doc as { revision?: unknown; artifact?: unknown } | null
  return {
    revision: typeof value?.revision === 'number' && Number.isFinite(value.revision) ? value.revision : 0,
    artifact: typeof value?.artifact === 'string' ? value.artifact : ''
  }
}

export interface ReportListener {
  // A report that differs from the one drawn.
  onReport (report: StatusReport): void
  // The revision and address of the document whose report the page takes, at every snapshot, before onReport.
  onMeta? (meta: ReportDocMeta): void
  // The report drawn is now the latest one: the database confirmed it, or there is no database to hold a later one.
  // Until then the page may show the report it was published with, which can be older than the reader's saved answers.
  onCurrent? (): void
}

// Listens to the page's document. Returns a function that stops listening, or null when the host offers no database.
export async function watchReport (pageId: string, built: StatusReport, listener: ReportListener, host: unknown = (globalThis as { claude?: unknown }).claude): Promise<(() => void) | null> {
  const alone = (): null => { listener.onCurrent?.(); return null }
  try {
    const api = host as HostApi | undefined
    if (!pageId || !api || typeof api.use !== 'function') return alone()
    const db = await api.use('db') as { doc?: (path: string) => HostDoc } | null
    const ref = db && typeof db.doc === 'function' ? db.doc(reportPath(pageId)) : null
    if (!ref || typeof ref.onSnapshot !== 'function') return alone()
    let drawn = stableJson(built)
    return ref.onSnapshot(snap => {
      const doc = snap.exists ? snap.data() : null
      const report = (doc as { report?: unknown } | null)?.report as StatusReport | undefined
      if (report && typeof report === 'object' && report.schemaVersion === 3) {
        listener.onMeta?.(reportMeta(doc))
        const text = stableJson(report)
        if (text !== drawn) {
          drawn = text
          listener.onReport(JSON.parse(JSON.stringify(report)) as StatusReport)
        }
      }
      if (!snap.metadata?.fromCache) listener.onCurrent?.()
    }, () => {})
  } catch {
    return alone()
  }
}
