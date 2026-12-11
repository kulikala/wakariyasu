export interface TextPart {
  text: string
  code?: boolean
  bold?: boolean
  url?: string
}

export interface Block {
  kind: 'ul' | 'ol' | 'p'
  lines: TextPart[][]
}

export const fill = (text: string | undefined, values: Record<string, string | number>): string =>
  (text ?? '').replace(/\{(\w+)\}/g, (all, key) => key in values ? String(values[key]) : all)

// A link is a bare URL, or [text](URL) when the report names the page (such as an artifact's title).
export function links (text: string): TextPart[] {
  const out: TextPart[] = []
  let last = 0
  for (const m of text.matchAll(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|https?:\/\/[^\s<>"'「」『』（）、。]+/g)) {
    const named = m[2] !== undefined
    const url = named ? m[2] : m[0].replace(/[).,;:!?]+$/, '')
    const index = m.index ?? 0
    if (index > last) out.push({ text: text.slice(last, index) })
    out.push({ url, text: named ? m[1] : url })
    last = index + (named ? m[0].length : url.length)
  }
  if (last < text.length) out.push({ text: text.slice(last) })
  return out
}

// Text between ** is bold; an unpaired ** stays as written. Links inside bold text stay links.
export function inline (text: string): TextPart[] {
  return text.split(/\*\*(?=\S)(.+?)(?<=\S)\*\*/).flatMap((piece, i) => i % 2 === 1 ? links(piece).map(p => ({ ...p, bold: true })) : links(piece))
}

// A paragraph whose lines all start with "- " or "* " is a list, and one whose lines all start with "1. " (any number) a numbered list.
export function toBlocks (text?: string | null): Block[] {
  const parts = (line: string): TextPart[] =>
    line.split('`').flatMap((piece, i) => i % 2 === 1 ? [{ code: true, text: piece }] : inline(piece)).filter(p => p.text)
  const BULLET = /^\s*[-*] /
  const NUMBER = /^\s*\d+[.)] /
  return String(text || '').replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(chunk => chunk.split('\n').filter(l => l.trim())).filter(lines => lines.length).map(lines => {
    const mark = lines.every(l => BULLET.test(l)) ? BULLET : lines.every(l => NUMBER.test(l)) ? NUMBER : null
    const kind = mark === BULLET ? 'ul' as const : mark === NUMBER ? 'ol' as const : 'p' as const
    return { kind, lines: lines.map(l => parts(mark ? l.replace(mark, '') : l)) }
  })
}
