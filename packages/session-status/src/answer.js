import { fill } from './blocks.js'

export const indent = (text, pad) => text.trim().replace(/\r\n?/g, '\n').split('\n').join('\n' + pad)

export function buildAnswerText ({ data, decisions, answers, overall, L }) {
  const out = [fill(L.copyHeading, { title: data.title || '' })]
  if (data.asOf) out.push(fill(L.asOf, { asOf: data.asOf }))
  for (const d of decisions) {
    const a = answers[d.number] || { choice: '', note: '' }
    const option = (d.options || []).find(o => o.letter === a.choice)
    const pad = ' '.repeat(String(d.number).length + 2)
    out.push('', `${d.number}. ${d.question}`)
    if ((d.options || []).length) {
      out.push(`${pad}${L.copyAnswer}: ${option ? option.letter + (option.label ? ` (${option.label})` : '') : L.copyNoAnswer}`)
      if (a.note && a.note.trim()) out.push(`${pad}${L.copyNote}: ${indent(a.note, pad + '  ')}`)
    } else {
      out.push(`${pad}${L.copyAnswer}: ${a.note && a.note.trim() ? indent(a.note, pad + '  ') : L.copyNoAnswer}`)
    }
  }
  if (overall && overall.trim()) out.push('', `${L.copyOverall}: ${indent(overall, '  ')}`)
  return out.join('\n')
}
