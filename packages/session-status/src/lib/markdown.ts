import { Marked, Renderer, type Tokens } from 'marked'
import type { Callout, CalloutItem } from './types.ts'

function addClass (html: string, tag: string, name: string): string {
  const open = new RegExp(`<${tag}(\\s[^>]*)?>`)
  return html.replace(open, (match, attrs: string | undefined) => {
    if (!attrs) return `<${tag} class="${name}">`
    if (/(?:^|\s)class=/.test(attrs)) return match.replace(/class="([^"]*)"/, (_all, current: string) => `class="${current} ${name}"`)
    return `<${tag}${attrs} class="${name}">`
  })
}

const renderer = new Renderer()

renderer.paragraph = function (this: Renderer, token: Tokens.Paragraph): string {
  return addClass(Renderer.prototype.paragraph.call(this, token) as string, 'p', 'read')
}

renderer.listitem = function (this: Renderer, item: Tokens.ListItem): string {
  return addClass(Renderer.prototype.listitem.call(this, item) as string, 'li', 'read')
}

// The section's own heading is an h2, so a heading in the Markdown starts one level below it: "#" and "##" are h3, "###"
// is h4, and so on up to h6.
renderer.heading = function (this: Renderer, token: Tokens.Heading): string {
  const level = Math.min(6, Math.max(3, token.depth + 1))
  return `<h${level}>${this.parser.parseInline(token.tokens)}</h${level}>\n`
}

// A table may be wider than the text: it takes the section's full width, and each column needs room for a few words, so
// on a narrow screen a table of many columns scrolls sideways inside its frame instead of squeezing its words. The frame
// takes the focus, so that a keyboard can scroll it, and is named by the table's column headings.
export const TABLE_COLUMN_REM = 8

renderer.table = function (this: Renderer, token: Tokens.Table): string {
  const html = Renderer.prototype.table.call(this, token) as string
  const rows = html.replace(/<tbody>([\s\S]*?)<\/tbody>/, (_all, body: string) => `<tbody>${body.replace(/<tr>/g, '<tr class="read-row">')}</tbody>`)
  const sized = rows.replace('<table>', `<table style="min-width: ${token.header.length * TABLE_COLUMN_REM}rem">`)
  const name = token.header.map(cell => cell.text.replace(/[*_`]/g, '')).join(' / ').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string))
  return `<div class="md-table overflow-x-auto rounded-[10px] border border-line bg-panel focus-visible:outline-2 focus-visible:outline-accent" tabindex="0" role="region" aria-label="${name}">${sized}</div>`
}

const marked = new Marked({ gfm: true, renderer })

export type CustomBody =
  | { kind: 'markdown'; html: string }
  | { kind: 'html'; html: string }
  | { kind: 'callout'; items: CalloutItem[] }
  | { kind: 'none' }

export function renderMarkdown (src: string | string[] | undefined | null): string {
  if (Array.isArray(src)) {
    const items = src.filter(item => String(item).trim() !== '')
    if (!items.length) return ''
    const rendered = items.map(item => `<li class="read">${marked.parseInline(String(item), { async: false })}</li>`)
    return `<ul>${rendered.join('')}</ul>`
  }
  const text = typeof src === 'string' ? src : ''
  if (!text.trim()) return ''
  return marked.parse(text, { async: false })
}

export function customBody (section: { markdown?: string | string[]; html?: string; callout?: Callout }): CustomBody {
  const markdown = renderMarkdown(section.markdown)
  if (markdown) return { kind: 'markdown', html: markdown }
  if (section.html) return { kind: 'html', html: section.html }
  if (section.callout) {
    const items = Array.isArray(section.callout) ? section.callout : [section.callout]
    if (items.length) return { kind: 'callout', items }
  }
  return { kind: 'none' }
}
