export const fill = (text, values) => text.replace(/\{(\w+)\}/g, (all, key) => key in values ? values[key] : all)

export function links (text) {
  const out = []
  let last = 0
  for (const m of text.matchAll(/https?:\/\/[^\s<>"'「」『』（）、。]+/g)) {
    const url = m[0].replace(/[).,;:!?]+$/, '')
    if (m.index > last) out.push({ text: text.slice(last, m.index) })
    out.push({ url, text: url })
    last = m.index + url.length
  }
  if (last < text.length) out.push({ text: text.slice(last) })
  return out
}

export function toBlocks (text) {
  const parts = line => line.split('`').flatMap((piece, i) => i % 2 === 1 ? [{ code: true, text: piece }] : links(piece)).filter(p => p.text)
  return String(text || '').replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(chunk => chunk.split('\n').filter(l => l.trim())).filter(lines => lines.length).map(lines => {
    const list = lines.every(l => /^\s*[-*] /.test(l))
    return { kind: list ? 'ul' : 'p', lines: lines.map(l => parts(list ? l.replace(/^\s*[-*] /, '') : l)) }
  })
}
