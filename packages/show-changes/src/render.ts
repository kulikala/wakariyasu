import hljs from 'highlight.js/lib/core'
import { T } from './labels.ts'
import { LANGUAGE_BY_EXTENSION, displayRows, esc, hasChange, plan, spaceHTML, squash } from './diff.ts'
import type { DiffRow, PairRange, WordDiff } from './diff.ts'
import type { DiffFile } from './types.ts'

const tokenClasses: Record<string, string> = { keyword: 'text-purple-600', string: 'text-emerald-700', number: 'text-orange-600', comment: 'text-slate-500 italic', title: 'text-blue-600', attr: 'text-blue-600', built_in: 'text-cyan-700' }

// On a phone or a tablet the split layout scrolls sideways in a box of its own, where a sticky heading would not follow the page.
const hunkClass = 'hunk z-[5] bg-hunk px-2 py-1 text-muted whitespace-pre-wrap break-all'

type InlineDiff = Pick<WordDiff, 'changes' | 'dels'>

/**
 * Formatting and search use original text offsets, including matches spanning syntax tokens.
 * @param text Original line without its diff marker
 * @param path File path used to select the language
 * @param query Lowercase search term
 * @param change Changed character interval
 * @param kind Row kind ('add' or 'del') that picks the changed-word color
 * @param lead Length of leading whitespace that differs from the paired line
 * @param inline Inline layout: changed intervals with their earlier text, and deletion points
 * @returns Escaped line markup
 */
export function textHTML (text: string, path: string, query: string, change?: PairRange, kind?: string, lead?: number, inline?: InlineDiff | null): string {
  const ranges: Array<[number, number, string, string]> = []
  const add = (start: number, end: number, cls: string, attrs = '') => ranges.push([start, end, cls, attrs])
  const oldAttrs = (old: string) => old ? ` data-old="${esc(old)}" tabindex="0"` : ''
  const marks = new Map<number, string>((inline?.dels || []).map(([at, old]): [number, string] => [at, `<span class="inline-del"${oldAttrs(old || '↵')}></span>`]))
  const ext = path.split('.').pop()!.toLowerCase()
  if (['md', 'markdown', 'mdx'].includes(ext)) {
    if (/^#{1,6}\s/.test(text)) add(0, text.length, 'text-base font-bold')
    const markPatterns: Array<[RegExp, string]> = [[/\*\*[^*]+\*\*/g, 'font-bold'], [/`[^`]+`/g, 'rounded bg-slate-200 text-slate-800'], [/\[[^\]]+\]\([^)]+\)/g, 'text-teal-600 underline'], [/^\s*(?:[-*+] |\d+\. )/g, 'font-bold text-slate-500']]
    for (const [pattern, cls] of markPatterns) {
      for (const match of text.matchAll(pattern)) add(match.index, match.index + match[0].length, cls)
    }
  } else if (Object.hasOwn(LANGUAGE_BY_EXTENSION, ext) && hljs.getLanguage(LANGUAGE_BY_EXTENSION[ext])) {
    const fragment = document.createElement('template')
    fragment.innerHTML = hljs.highlight(text, { language: LANGUAGE_BY_EXTENSION[ext], ignoreIllegals: true }).value
    let offset = 0
    const visit = (node: Node, styles = '') => {
      if (node.nodeType === 3) {
        add(offset, offset + node.textContent!.length, styles)
        offset += node.textContent!.length
      } else {
        const cls = [...((node as Element).classList || [])].map(name => tokenClasses[name.replace('hljs-', '')] || '').join(' ')
        node.childNodes.forEach(child => visit(child, styles + ' ' + cls))
      }
    }
    visit(fragment.content)
  }
  for (const [start, end, old] of inline?.changes || []) {
    add(start, end, old ? 'inline-change bg-chg' : 'inline-add bg-add-word', oldAttrs(old))
    // Whitespace gets its marks only where the whitespace itself changed, as in the other layouts
    if (old && squash(old) === squash(text.slice(start, end))) add(start, end, 'ws-zone')
  }
  if (change) add(change[0], change[1], kind === 'add' ? 'bg-add-word' : 'bg-del-word')
  // Mark whitespace inside the changed interval and at the end of changed lines. A lone CR at
  // the end is marked only when it changed, so CRLF files do not flag every line.
  if (kind === 'add' || kind === 'del') {
    if (change) add(change[0], change[1], 'ws-zone')
    if (lead) add(0, lead, 'ws-zone')
    const trail = /[ \t\u3000\u00a0\u200b\u2000-\u200a\u202f\u205f]+\r?$/.exec(text)
    if (trail) add(trail.index, text.length, 'ws-zone')
  }
  // Zero-width characters are invisible everywhere, so they are marked on every line.
  for (const match of text.matchAll(/[\u200b\ufeff]/g)) add(match.index, match.index + 1, 'ws-zone')
  if (query) {
    let start = 0
    let hit
    while ((hit = text.toLowerCase().indexOf(query, start)) !== -1) {
      add(hit, hit + query.length, 'search bg-yellow-300 text-slate-950 outline outline-1 outline-yellow-700')
      start = hit + query.length
    }
  }
  const cuts = [...new Set<number>([0, text.length, ...marks.keys(), ...ranges.flatMap(range => [range[0], range[1]])])].sort((a, b) => a - b)
  return cuts.slice(0, -1).map((start, i) => {
    const end = cuts[i + 1]
    const active = ranges.filter(([a, b]) => start >= a && end <= b)
    const cls = active.map(range => range[2]).join(' ')
    const part = active.some(range => range[2] === 'ws-zone') ? spaceHTML(text.slice(start, end)) : esc(text.slice(start, end))
    const attrs = active.map(range => range[3]).join('')
    return (marks.get(start) || '') + (active.some(range => range[2].startsWith('search ')) ? `<mark class="${cls}"${attrs}>${part}</mark>` : `<span class="${cls}"${attrs}>${part}</span>`)
  }).join('') + (marks.get(text.length) || '')
}

/** The changed file as it reads afterwards: changed lines by background color only, numbered by the new file. */
export function renderAfter (file: DiffFile, rows: DiffRow[], query: string, plain: boolean): string {
  if (typeof file.full_body !== 'string') return '<p class="p-3 text-xs text-muted">' + T('fullMissing') + '</p>'
  if (file.status[0] === 'D') return '<p class="after-empty p-3 text-muted">' + T('afterDeleted') + '</p>'
  if (!rows.length) return '<p class="after-empty p-3 text-muted">' + T('afterEmpty') + '</p>'
  const digits = String(rows.reduce((max, row) => Math.max(max, row.current || 0), 1)).length
  const body = rows.map(row => `<tr class="${row.kind === 'add' && !plain ? 'bg-add' : ''}"${row.kind === 'add' && !plain ? ' data-changed="true"' : ''}><td class="w-px whitespace-nowrap border-r border-line px-1 text-right align-top text-muted select-none">${row.current}</td><td class="px-1 align-top whitespace-pre-wrap break-all"><span class="line-text">${textHTML(row.text, file.path, query, null, row.kind)}</span></td></tr>`)
  return `<table data-layout="after" data-scope="after" class="w-full table-fixed border-collapse font-mono text-xs leading-relaxed"><colgroup><col style="width:calc(${digits}ch + 10px)"><col></colgroup><tbody>${body.join('')}</tbody></table>`
}

export function renderDiff (file: DiffFile, layout: string, scope: string, query: string, whitespace: string, plain = false): string {
  const { parsed, rows } = displayRows(file, scope, whitespace, T)
  if (scope === 'after') return renderAfter(file, rows, query, plain)
  if (parsed.length && !hasChange(rows) && hasChange(parsed)) return '<p class="space-only p-3 text-muted">' + T('spaceOnly') + '</p>'
  const digits = (key: 'old' | 'current') => String(rows.reduce((max, row) => Math.max(max, row[key] || 0), 1)).length
  const gutter = (key: 'old' | 'current') => `<col style="width:calc(${digits(key)}ch + 10px)">`
  const ln = (value?: number | null) => `<td class="w-px whitespace-nowrap border-r border-line px-1 text-right align-top text-muted select-none">${value ?? ''}</td>`
  const code = (row: DiffRow | undefined, range?: PairRange) => {
    const color = row?.kind === 'add' ? 'bg-add' : row?.kind === 'del' ? 'bg-del' : ''
    const lead = range && range.length > 2 ? range[2] : undefined
    return `<td class="px-1 align-top whitespace-pre-wrap break-all ${color}">${row ? `<span class="inline-block w-3 text-muted select-none">${row.kind === 'add' ? '+' : row.kind === 'del' ? '-' : ' '}</span><span class="line-text">${textHTML(row.text, file.path, query, range && range[0] < range[1] ? range : null, row.kind, lead)}</span>` : ''}</td>`
  }
  if (layout === 'inline') {
    const inlineCell = (row: DiffRow, inline: InlineDiff | null, whole: boolean) => `<td class="px-1 align-top whitespace-pre-wrap break-all ${whole ? 'bg-add' : ''}"><span class="line-text">${textHTML(row.text, file.path, query, null, row.kind === 'context' ? 'context' : 'inline', undefined, inline)}</span></td>`
    const lines = plan(rows, layout).map(entry => {
      if (entry.kind === 'hunk') return `<tr><td colspan="2" class="${hunkClass} sticky top-[var(--head,0px)]"><div class="scroll-x">${esc(entry.row.text)}</div></td></tr>`
      if (entry.kind === 'band') return `<tr><td colspan="2" class="px-1 py-0"><div class="inline-band-mark" tabindex="0" data-old="${esc(entry.old || '↵')}"></div></td></tr>`
      if (entry.kind === 'inline') return `<tr>${ln(entry.row.current)}${inlineCell(entry.row, entry.diff, false)}</tr>`
      if (entry.kind === 'line') return `<tr>${ln(entry.row.current)}${inlineCell(entry.row, { changes: entry.row.text ? [[0, entry.row.text.length, '']] : [], dels: [] }, true)}</tr>`
      // Every other entry (the unchanged lines) is a line too, so the rows stay in step with the search hits.
      return 'row' in entry && entry.row ? `<tr>${ln(entry.row.current)}${inlineCell(entry.row, null, false)}</tr>` : ''
    })
    return lines.length ? `<table data-layout="inline" data-scope="${scope}" class="w-full table-fixed border-collapse font-mono text-xs leading-relaxed"><colgroup>${gutter('current')}<col></colgroup><tbody>${lines.join('')}</tbody></table>` : '<p class="p-3 text-muted">' + T('noTextRows') + '</p>'
  }
  const output = plan(rows, layout).map(entry => {
    if (entry.kind === 'hunk') return `<tr><td colspan="${layout === 'split' ? 4 : 3}" class="${hunkClass} ${layout === 'split' ? 'lg:sticky lg:top-[var(--head,0px)]' : 'sticky top-[var(--head,0px)]'}"><div class="scroll-x">${esc(entry.row.text)}</div></td></tr>`
    if (entry.kind === 'context') {
      const row = entry.row
      // Lines matched while ignoring whitespace keep each side's own text in the split layout.
      return layout === 'split' ? `<tr>${ln(row.old)}${code(row.before === undefined ? row : { ...row, text: row.before })}${ln(row.current)}${code(row)}</tr>` : `<tr>${ln(row.old)}${ln(row.current)}${code(row)}</tr>`
    }
    if (entry.kind === 'split') return `<tr>${ln(entry.a?.old)}${code(entry.a, entry.ra)}${ln(entry.b?.current)}${code(entry.b, entry.rb)}</tr>`
    if (entry.kind !== 'line') return ''
    const row = entry.row
    return row.kind === 'del' ? `<tr class="bg-del">${ln(row.old)}${ln()}${code(row, entry.range)}</tr>` : `<tr class="bg-add">${ln()}${ln(row.current)}${code(row, entry.range)}</tr>`
  })
  const cols = layout === 'split' ? `${gutter('old')}<col>${gutter('current')}<col>` : `${gutter('old')}${gutter('current')}<col>`
  return output.length ? `<table data-layout="${layout}" data-scope="${scope}" class="${layout === 'split' ? 'max-lg:min-w-[30rem] ' : ''}w-full table-fixed border-collapse font-mono text-xs leading-relaxed"><colgroup>${cols}</colgroup><tbody>${output.join('')}</tbody></table>` : '<p class="p-3 text-muted">' + T('noTextRows') + '</p>'
}

const modeNames: Record<string, string> = { 100644: 'modeRegular', 100755: 'modeExecutable', 120000: 'modeSymlink', 160000: 'modeSubmodule' }
const modeName = (mode: string) => T('modeFormat', { name: T(modeNames[mode] || 'modeOther'), mode })
/** Describe a mode change, an executable file or a symbolic link; empty for an unchanged regular file. */
export function modeText (file: DiffFile): string {
  const { old_mode: before, new_mode: after } = file
  const parts: string[] = []
  if (before && after && before !== after) parts.push(`${modeName(before)} → ${modeName(after)}`)
  else if ((after || before) && (after || before) !== '100644') parts.push(modeName((after || before)!))
  if ([before, after].includes('120000')) parts.push(T('symlinkNote'))
  return parts.join(T('partSep'))
}

export function dayLabel (day: string): string {
  const date = new Date(day + 'T00:00:00')
  if (Number.isNaN(date.getTime())) return day
  const pad = (number: number) => String(number).padStart(2, '0')
  return T('dayFormat', { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate(), mm: pad(date.getMonth() + 1), dd: pad(date.getDate()), w: T('weekdays').split(',')[date.getDay()] })
}

// Dates follow the page's language through the labels.
export function monthDay (day: string): string {
  const [, month, date] = /^\d{4}-(\d{2})-(\d{2})/.exec(day) || []
  return month ? T('monthDay', { m: Number(month), d: Number(date), mm: month, dd: date! }) : day
}
