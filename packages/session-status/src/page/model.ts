// What the page as a whole reads from a report: the tasks and decisions its header counts, the places messages belong
// to, and whether there is anything to answer. App.vue computes it again when a report arrives.
import { fill } from '../lib/blocks.ts'
import { reportPlaces } from '../answers/comments.ts'
import { decisionId, decisionKey } from '../answers/store.ts'
import type { Deadline, Effort, ReportTask, SectionData, StatusReport } from '../lib/types.ts'

export interface HeaderDecision {
  key: string
  number: number
  question: string
  effort: string
}

export interface PageModel {
  efforts: Effort[]
  sections: SectionData[]
  tasks: ReportTask[]
  decisions: HeaderDecision[]
  // The tray carries the answers back, so it shows whenever the page has anything to answer or write a message on.
  hasTray: boolean
  // The name of every place this page shows the exchanges of a message under, by the place's key.
  places: Record<string, string>
  // The items of the page's deadline sections: those that name an effort count in that effort's deadlines (I-30).
  pageDeadlines: Deadline[]
}

export function pageModel (data: StatusReport, L: Record<string, string>): PageModel {
  const efforts = data.efforts || []
  const sections = data.sections || []
  const effortLabel = new Map(efforts.map(effort => [effort.id as string, [effort.emoji, effort.name].filter(Boolean).join(' ')]))
  const tasks: ReportTask[] = []
  const decisions: HeaderDecision[] = []
  let hasItems = efforts.length > 0
  const scoped = [
    ...sections.map(section => ({ section, scope: null as string | null })),
    ...efforts.flatMap(effort => (effort.sections || []).map(section => ({ section, scope: effort.id as string | null })))
  ]
  for (const { section, scope } of scoped) {
    if (section.type === 'tasks') {
      hasItems = true
      for (const task of section.tasks) tasks.push({ task: task.task, state: task.state, decision: task.decision })
    }
    if (section.type === 'processes') hasItems = true
    if (section.type === 'decisions') {
      hasItems = true
      for (const decision of section.decisions) decisions.push({ key: decisionKey(scope, decisionId(decision)), number: decision.number, question: decision.question, effort: scope ? effortLabel.get(scope) || '' : '' })
    }
  }
  const written = reportPlaces({ sections, efforts })
  return {
    efforts,
    sections,
    tasks,
    decisions,
    hasTray: hasItems || written.length > 0,
    places: Object.fromEntries([
      ...written.map(place => [place.key, place.label || '']),
      ...decisions.map(d => [d.key, fill(L.copyDecisionHeading || '{n}. {question}', { n: d.number, question: d.question })])
    ]),
    pageDeadlines: sections.flatMap(section => section.type === 'deadlines' ? section.items : [])
  }
}
