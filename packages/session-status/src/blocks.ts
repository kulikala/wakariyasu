export interface TextPart {
  text: string
  code?: boolean
  url?: string
}

export interface Block {
  kind: 'ul' | 'p'
  lines: TextPart[][]
}

export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (all, key) => key in values ? String(values[key]) : all)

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

export function toBlocks (text?: string | null): Block[] {
  const parts = (line: string): TextPart[] =>
    line.split('`').flatMap((piece, i) => i % 2 === 1 ? [{ code: true, text: piece }] : links(piece)).filter(p => p.text)
  return String(text || '').replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(chunk => chunk.split('\n').filter(l => l.trim())).filter(lines => lines.length).map(lines => {
    const list = lines.every(l => /^\s*[-*] /.test(l))
    const kind = list ? 'ul' as const : 'p' as const
    return { kind, lines: lines.map(l => parts(list ? l.replace(/^\s*[-*] /, '') : l)) }
  })
}
