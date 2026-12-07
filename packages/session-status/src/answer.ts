import { fill } from './blocks.ts'
import type { Answers, DecisionWithOptions, ProcessNotes, Report, TaskNotes } from './types.ts'

export interface BuildAnswerTextArgs {
  data: Report
  decisions: DecisionWithOptions[]
  answers: Answers
  overall: string
  taskNotes?: TaskNotes
  processNotes?: ProcessNotes
  L: Record<string, string>
}

export const indent = (text: string, pad: string): string => text.trim().replace(/\r\n?/g, '\n').split('\n').join('\n' + pad)

export function buildAnswerText ({ data, decisions, answers, overall, taskNotes = {}, processNotes = {}, L }: BuildAnswerTextArgs): string {
  const out = [fill(decisions.length ? L.copyHeading : L.copyHeadingReply, { title: data.title || '' })]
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
  const steps = (data.processes || []).flatMap((p, pi) => p.steps.map((s, si) => ({ p, s, si, note: (processNotes[pi + '-' + si] || '').trim() }))).filter(x => x.note)
  if (steps.length) {
    out.push('', `${L.copyProcessNotes}:`)
    for (const { p, s, si, note } of steps) out.push(`- ${p.category ? p.category + ' › ' : ''}${si + 1}. ${s.step}: ${indent(note, '    ')}`)
  }
  const tasks = data.tasks || []
  const noted = tasks.map((t, i) => ({ t, i, note: (taskNotes[i] || '').trim() })).filter(x => x.note)
  if (noted.length) {
    out.push('', `${L.copyTaskNotes}:`)
    for (const { t, i, note } of noted) out.push(`- ${i + 1}. ${t.task}: ${indent(note, '    ')}`)
  }
  if (overall && overall.trim()) out.push('', `${L.copyOverall}: ${indent(overall, '  ')}`)
  return out.join('\n')
}
