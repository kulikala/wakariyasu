// A raw CR would turn into a line break when the markup is parsed; the reference keeps it a CR.
export const esc = (value: unknown): string => String(value).replace(/[&<>"'\r]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '\r': '&#13;' })[char] as string)

export const spaceNames: Record<string, string> = { '\t': 'tab', '\r': 'cr', '\u3000': 'ideo', '\u00a0': 'nbsp', '\u200b': 'zwsp', '\ufeff': 'bom' }
/** Wrap each whitespace run in a span that CSS marks; runs of ASCII spaces share one span. */
export const spaceHTML = (text: string): string => text.replace(/ +|[\t\r\u3000\u00a0\u200b\ufeff\u2000-\u200a\u202f\u205f]|[^ \t\r\u3000\u00a0\u200b\ufeff\u2000-\u200a\u202f\u205f]+/g, part => part[0] === ' ' ? `<span class="ws ws-space">${part}</span>` : spaceNames[part] ? `<span class="ws ws-${spaceNames[part]}">${esc(part)}</span>` : /^[\u2000-\u200a\u202f\u205f]$/.test(part) ? `<span class="ws ws-other">${part}</span>` : esc(part))

export interface DiffRow {
  kind: 'hunk' | 'note' | 'del' | 'add' | 'context'
  text: string
  old?: number
  current?: number
  before?: string
}

export interface DiffFileSource {
  body: string
  status: string
  full_body?: string | null
}

export type PairRange = [number, number] | [number, number, number] | null

export interface WordDiff {
  changes: Array<[number, number, string]>
  dels: Array<[number, string]>
  same: number
}

export type PlanEntry =
  | { kind: 'hunk'; row: DiffRow }
  | { kind: 'context'; row: DiffRow }
  | { kind: 'line'; row: DiffRow; range?: PairRange }
  | { kind: 'band'; old: string }
  | { kind: 'inline'; row: DiffRow; old: string; diff: WordDiff }
  | { kind: 'split'; a?: DiffRow; b?: DiffRow; ra: PairRange; rb: PairRange }

/** Parse only hunk content, retaining original line numbers and excluding patch metadata. */
export function parseDiff (body: string, T: (key: string) => string = key => key): DiffRow[] {
  const rows: DiffRow[] = []
  let old = 0
  let current = 0
  let oldLeft = 0
  let newLeft = 0
  for (const line of (body || '').split('\n')) {
    const match = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/)
    if (match) {
      old = +match[1]
      current = +match[3]
      oldLeft = +(match[2] ?? 1)
      newLeft = +(match[4] ?? 1)
      rows.push({ kind: 'hunk', text: line })
    } else if (line.startsWith('\\')) rows.push({ kind: 'note', text: T('noNewline') })
    else if (line.startsWith('-') && oldLeft > 0) {
      oldLeft--
      rows.push({ kind: 'del', old: old++, text: line.slice(1) })
    } else if (line.startsWith('+') && newLeft > 0) {
      newLeft--
      rows.push({ kind: 'add', current: current++, text: line.slice(1) })
    } else if ((line.startsWith(' ') || line === '') && oldLeft > 0 && newLeft > 0) {
      // An empty context line may have lost its leading space (diff.suppressBlankEmpty, editors).
      oldLeft--
      newLeft--
      rows.push({ kind: 'context', old: old++, current: current++, text: line.slice(1) })
    } else {
      oldLeft = 0
      newLeft = 0
    }
  }
  return rows
}

export const LANGUAGE_BY_EXTENSION: Record<string, string> = { js: 'javascript', jsx: 'javascript', tsx: 'typescript', mjs: 'javascript', cjs: 'javascript', ts: 'typescript', py: 'python', sh: 'bash', yml: 'yaml', html: 'xml', htm: 'xml', vue: 'xml', css: 'css', json: 'json', sql: 'sql', yaml: 'yaml', bash: 'bash' }

/** The highlight.js language a file path selects, or undefined when it selects none. */
export function languageForPath (path: string): string | undefined {
  const ext = String(path).split('.').pop()!.toLowerCase()
  return LANGUAGE_BY_EXTENSION[ext]
}

export const leading = (text: string): string => /^[\s\u200b]*/.exec(text)![0]

/** Changed interval of each line, plus the leading whitespace when the two lines indent differently. */
export function pairRanges (a: string, b: string): [PairRange, PairRange] {
  let start = 0
  let end = 0
  const n = Math.min(a.length, b.length)
  while (start < n && a[start] === b[start]) start++
  while (end < n - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  const ranges: [PairRange, PairRange] = start || end ? [[start, a.length - end], [start, b.length - end]] : [null, null]
  const [left, right] = [leading(a), leading(b)]
  return left === right ? ranges : [{ range: ranges[0], lead: left.length }, { range: ranges[1], lead: right.length }].map(({ range, lead }) => range ? [...range, lead] : [0, 0, lead]) as [PairRange, PairRange]
}

let segmenter: Intl.Segmenter | null = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'word' }) : null

/** Use the page language for word segmentation; call once before the first diff is built. */
export function setDiffLanguage (lang: string | undefined) {
  segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(lang || undefined, { granularity: 'word' }) : null
}

export const words = (text: string): string[] => segmenter ? Array.from(segmenter.segment(text), part => part.segment) : text.match(/\s+|[A-Za-z0-9_]+|[^\sA-Za-z0-9_]/gu) || []

/**
 * Compare two lines word by word, then join changes that are close to each other (the unchanged text between them is
 * three characters or fewer) into one region, so a region is as long as it can be. The result is in the new line's offsets:
 * regions that were added (earlier text ''), regions that replaced text (with the exact earlier text of the whole region),
 * the points where text was only removed (with the removed text), and the share of the longer line that stayed the same.
 */
const diffCache = new Map<string, WordDiff>()
export function wordDiff (before: string, after: string): WordDiff {
  const key = before + '\u0000' + after
  if (diffCache.has(key)) return diffCache.get(key)!
  const a = words(before)
  const b = words(after)
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start++
  let end = 0
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  const n = a.length - start - end
  const m = b.length - start - end
  // Longest common subsequence of the words between the common ends; very long lines fall back to one region.
  const keep: Array<[number, number]> = []
  if (n && m && n * m <= 250000) {
    const table = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) table[i][j] = a[start + i] === b[start + j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1])
    for (let i = 0, j = 0; i < n && j < m;) {
      if (a[start + i] === b[start + j]) keep.push([start + i++, start + j++])
      else if (table[i + 1][j] >= table[i][j + 1]) i++
      else j++
    }
  }
  keep.unshift(...Array.from({ length: start }, (_, k): [number, number] => [k, k]))
  for (let k = 0; k < end; k++) keep.push([a.length - end + k, b.length - end + k])
  keep.push([a.length, b.length])
  // Token ranges that differ, in old [ai0, ai1) and new [bi0, bi1) words.
  const spans: Array<{ ai0: number; ai1: number; bi0: number; bi1: number }> = []
  let ai = 0
  let bi = 0
  for (const [x, y] of keep) {
    if (x > ai || y > bi) spans.push({ ai0: ai, ai1: x, bi0: bi, bi1: y })
    ai = x + 1
    bi = y + 1
  }
  const regions: Array<{ ai0: number; ai1: number; bi0: number; bi1: number }> = []
  for (const span of spans) {
    const last = regions[regions.length - 1]
    if (last && a.slice(last.ai1, span.ai0).join('').length <= 3) Object.assign(last, { ai1: span.ai1, bi1: span.bi1 })
    else regions.push({ ...span })
  }
  const offsets = [0]
  for (const word of b) offsets.push(offsets[offsets.length - 1] + word.length)
  const changes: Array<[number, number, string]> = []
  const dels: Array<[number, string]> = []
  let changed = 0
  for (const { ai0, ai1, bi0, bi1 } of regions) {
    const old = a.slice(ai0, ai1).join('')
    if (bi1 > bi0) changes.push([offsets[bi0], offsets[bi1], old])
    else dels.push([offsets[bi0], old])
    changed += Math.max(old.length, offsets[bi1] - offsets[bi0])
  }
  const result = { changes, dels, same: 1 - changed / Math.max(before.length, after.length, 1) }
  diffCache.set(key, result)
  return result
}

export const squash = (text: string): string => text.replace(/[\s\u200b]+/g, '')

/**
 * Pair removed and added lines that differ only in whitespace, as git diff -w does.
 * Common leading and trailing lines are matched first, so a reindented block needs no table.
 */
export function matchBlock (removed: DiffRow[], added: DiffRow[]): DiffRow[] {
  const a = removed.map(row => squash(row.text))
  const b = added.map(row => squash(row.text))
  const same = (i: number, j: number): DiffRow => ({ kind: 'context', old: removed[i].old, current: added[j].current, text: added[j].text, before: removed[i].text })
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start++
  let end = 0
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++
  const n = a.length - start - end
  const m = b.length - start - end
  const middle: DiffRow[] = []
  if (n && m && n * m <= 250000) {
    // Longest common subsequence over the remaining lines; each gap keeps removed lines before added ones.
    const table = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) table[i][j] = a[start + i] === b[start + j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1])
    let i = 0
    let j = 0
    let gone: DiffRow[] = []
    let come: DiffRow[] = []
    while (i < n || j < m) {
      if (i < n && j < m && a[start + i] === b[start + j]) {
        middle.push(...gone, ...come, same(start + i, start + j))
        gone = []
        come = []
        i++
        j++
      } else if (j >= m || (i < n && table[i + 1][j] >= table[i][j + 1])) gone.push(removed[start + i++])
      else come.push(added[start + j++])
    }
    middle.push(...gone, ...come)
  } else middle.push(...removed.slice(start, start + n), ...added.slice(start, start + m))
  return [...Array.from({ length: start }, (_, k) => same(k, k)), ...middle, ...Array.from({ length: end }, (_, k) => same(a.length - end + k, b.length - end + k))]
}

/** Show whitespace-only line changes as unchanged lines; unless keepHunks, drop hunks left without changes. */
export function ignoreSpace (rows: DiffRow[], keepHunks: boolean): DiffRow[] {
  const out: DiffRow[] = []
  for (let i = 0; i < rows.length;) {
    if (rows[i].kind !== 'del' && rows[i].kind !== 'add') {
      out.push(rows[i++])
      continue
    }
    const removed: DiffRow[] = []
    const added: DiffRow[] = []
    while (rows[i]?.kind === 'del') removed.push(rows[i++])
    while (rows[i]?.kind === 'add') added.push(rows[i++])
    out.push(...matchBlock(removed, added))
  }
  if (keepHunks) return out
  const result: DiffRow[] = []
  let hunk: DiffRow[] = []
  const flush = () => {
    if (hunk.some(row => row.kind === 'del' || row.kind === 'add')) result.push(...hunk)
    hunk = []
  }
  for (const row of out) {
    if (row.kind === 'hunk') flush()
    hunk.push(row)
  }
  flush()
  return result
}

export const hasChange = (rows: DiffRow[]): boolean => rows.some(row => row.kind === 'del' || row.kind === 'add')

const rowCache = new WeakMap<DiffFileSource, Record<string, { parsed: DiffRow[]; rows: DiffRow[] }>>()
/**
 * The rows a file shows for a range and whitespace setting. 'after' keeps the lines of the changed file only:
 * unchanged and added lines, with the removed ones and the @@ lines left out.
 */
export function displayRows (file: DiffFileSource, scope: string, whitespace: string, T: (key: string) => string = key => key) {
  let cache = rowCache.get(file)
  if (!cache) rowCache.set(file, cache = {})
  const key = scope + '|' + whitespace
  if (!cache[key]) {
    const full = typeof file.full_body === 'string'
    const parsed = parseDiff((scope === 'full' || scope === 'after') && full ? file.full_body! : file.body, T)
    const rows = scope === 'after' ? parsed.filter(row => row.kind === 'add' || row.kind === 'context')
      : whitespace === 'spaceIgnore' ? ignoreSpace(parsed, scope === 'full' && full) : parsed
    cache[key] = { parsed, rows }
  }
  return cache[key]
}

/** One entry per table row of the diff, so that drawing and moving between search hits agree on the rows. */
export function plan (rows: DiffRow[], layout: string): PlanEntry[] {
  const entries: PlanEntry[] = []
  for (let i = 0; i < rows.length;) {
    const row = rows[i]
    if (row.kind === 'hunk' || row.kind === 'note') {
      entries.push({ kind: 'hunk', row })
      i++
    } else if (row.kind === 'context') {
      entries.push({ kind: 'context', row })
      i++
    } else {
      const removed: DiffRow[] = []
      const added: DiffRow[] = []
      while (rows[i]?.kind === 'del') removed.push(rows[i++])
      while (rows[i]?.kind === 'add') added.push(rows[i++])
      const pairs: Array<[PairRange, PairRange]> = Array.from({ length: Math.max(removed.length, added.length) }, (_, j) => removed[j] && added[j] ? pairRanges(removed[j].text, added[j].text) : [null, null] as [PairRange, PairRange])
      if (layout === 'inline') {
        // Each added line is compared with the next removed line that is similar enough to be its earlier form; removed
        // lines passed over or left over are deletions between the lines, and an added line without an earlier form is new.
        let next = 0
        added.forEach(line => {
          let found = -1
          let diff: WordDiff | null = null
          for (let k = next; k < Math.min(removed.length, next + 8); k++) {
            const candidate = wordDiff(removed[k].text, line.text)
            if (candidate.same >= 0.5 || removed[k].text.trim() === line.text.trim()) { found = k; diff = candidate; break }
          }
          if (found < 0) return entries.push({ kind: 'line', row: line })
          if (found > next) entries.push({ kind: 'band', old: removed.slice(next, found).map(row => row.text).join('\n') })
          next = found + 1
          entries.push({ kind: 'inline', row: line, old: removed[found].text, diff: diff! })
        })
        if (next < removed.length) entries.push({ kind: 'band', old: removed.slice(next).map(row => row.text).join('\n') })
      } else if (layout === 'split') pairs.forEach(([a, b], j) => entries.push({ kind: 'split', a: removed[j], b: added[j], ra: a, rb: b }))
      else {
        removed.forEach((line, j) => entries.push({ kind: 'line', row: line, range: pairs[j][0] }))
        added.forEach((line, j) => entries.push({ kind: 'line', row: line, range: pairs[j][1] }))
      }
    }
  }
  return entries
}

/** The table rows (by index) whose text holds the query, one per drawn row; a split row with both sides matching counts once. */
export function hitRows (file: DiffFileSource, layout: string, scope: string, whitespace: string, query: string, T: (key: string) => string = key => key): number[] {
  const { parsed, rows } = displayRows(file, scope, whitespace, T)
  const has = (row: DiffRow | undefined) => !!row && [row.text, row.before ?? ''].some(text => text.toLowerCase().includes(query))
  if (scope === 'after') return typeof file.full_body === 'string' && file.status[0] !== 'D' ? rows.flatMap((row, i) => has(row) ? [i] : []) : []
  if (parsed.length && !hasChange(rows) && hasChange(parsed)) return []
  return plan(rows, layout).flatMap((entry, i) => (entry.kind === 'split' ? has(entry.a) || has(entry.b) : entry.kind !== 'hunk' && 'row' in entry && has(entry.row)) ? [i] : [])
}

export interface ContentFile {
  status: string
  old_mode?: string | null
  new_mode?: string | null
  binary?: boolean
  added?: number | null
  deleted?: number | null
}

// Added or modified files whose content changed; renames, copies, deletions, mode-only changes, symlinks and submodules drop out.
export const contentChanged = (file: ContentFile): boolean => ['A', 'M'].includes(file.status[0]) && ![file.old_mode, file.new_mode].some(mode => ['120000', '160000'].includes(mode as string)) && (!!file.binary || (file.added ?? 0) > 0 || (file.deleted ?? 0) > 0)
