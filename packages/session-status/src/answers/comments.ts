// The places of a report where the reader can write a message to the agent. Each kind of section names its places here,
// with the key the message is saved under and the words the answer text shows for it. The parts draw the field of a
// place wherever their layout puts it, and the answer text, the count of messages and the reading of saved state go
// through the same list, so that a message the reader writes is kept, counted and copied wherever it was written.
import { processKey, stateKey, taskKey } from './store.ts'
import type { Deadline, Deliverable, Effort, SectionData, StatusEntry } from '../lib/types.ts'

export type CommentKind = 'task' | 'step' | 'deadline' | 'status' | 'deliverable' | 'section' | 'goal' | 'instruction'

export interface CommentPlace {
  key: string
  // The effort the message belongs to, or null for the page as a whole.
  scope: string | null
  kind: CommentKind
  // What the answer text names the place by: the task, the step, the deadline's title and so on.
  label: string
}

// The word of the language pack that the answer text puts before a place of each kind.
export const COMMENT_KIND_WORDS: Record<CommentKind, string> = {
  task: 'copyTaskItem',
  step: 'copyStepItem',
  deadline: 'copyDeadlineItem',
  status: 'copyStatusItem',
  deliverable: 'copyDeliverableItem',
  section: 'copySectionItem',
  goal: 'goal',
  instruction: 'instruction'
}

// The key of a place that is not a task or a step. Tasks and steps keep the keys they had before the other places
// existed, so that their saved messages stay.
export function commentKey (scope: string | null | undefined, kind: CommentKind, id: string | number): string {
  if (kind === 'task') return taskKey(scope, id)
  if (kind === 'step') return processKey(scope, id)
  return stateKey(scope, 'comment', `${kind}:${id}`)
}

// The ids of items that may have none of their own. An item without an id is known by its words, so a message written on
// it is dropped when the agent rewrites them.
export const deadlineCommentId = (item: Deadline): string => item.id ?? `${item.date} ${item.text}`
export const statusCommentId = (entry: StatusEntry): string => entry.id ?? `${entry.kind} ${entry.text}`
export const deliverableCommentId = (item: Deliverable): string => item.href ? `${item.name} ${item.href}` : item.name

// A deadline gathered from an effort belongs to that effort, so that the same message shows in both places.
export const deadlineScope = (item: Deadline, scope: string | null | undefined): string | null => item.effort ?? scope ?? null

export function deadlinePlace (item: Deadline, scope: string | null | undefined): CommentPlace {
  const owner = deadlineScope(item, scope)
  return { key: commentKey(owner, 'deadline', deadlineCommentId(item)), scope: owner, kind: 'deadline', label: item.text }
}

export function statusPlace (entry: StatusEntry, scope: string | null | undefined): CommentPlace {
  return { key: commentKey(scope, 'status', statusCommentId(entry)), scope: scope ?? null, kind: 'status', label: entry.text }
}

// A status written as one text has one place, named by the section's heading; the answer text names one without a
// heading by the word for the status.
export function statusTextPlace (sectionId: string | undefined, label: string, scope: string | null | undefined): CommentPlace {
  return { key: commentKey(scope, 'status', sectionId || 'text'), scope: scope ?? null, kind: 'status', label }
}

export function deliverablePlace (item: Deliverable, scope: string | null | undefined): CommentPlace {
  return { key: commentKey(scope, 'deliverable', deliverableCommentId(item)), scope: scope ?? null, kind: 'deliverable', label: item.name }
}

export function sectionPlace (id: string, label: string, scope: string | null | undefined): CommentPlace {
  return { key: commentKey(scope, 'section', id), scope: scope ?? null, kind: 'section', label }
}

// The goal and the latest instruction are one place each, known by the section's id or by their type. The answer text
// names them by the word for the type, and by the heading too when the section has its own.
export function textPlace (kind: 'goal' | 'instruction', id: string | undefined, heading: string | undefined, scope: string | null | undefined): CommentPlace {
  return { key: commentKey(scope, kind, id || kind), scope: scope ?? null, kind, label: heading || '' }
}

// The places of one list of sections. A page deadlines section without items shows the efforts' deadlines, whose places
// come from the efforts' own sections.
export function sectionPlaces (sections: SectionData[], scope: string | null): CommentPlace[] {
  const out: CommentPlace[] = []
  for (const section of sections) {
    switch (section.type) {
      case 'goal':
      case 'instruction':
        if (section.text) out.push(textPlace(section.type, section.id, section.heading, scope))
        break
      case 'tasks':
        for (const task of section.tasks) out.push({ key: taskKey(scope, task.id ?? task.task), scope, kind: 'task', label: task.task })
        break
      case 'processes':
        for (const process of section.processes) for (const step of process.steps) out.push({ key: processKey(scope, step.id ?? step.step), scope, kind: 'step', label: step.step })
        break
      case 'deadlines':
        for (const item of section.items) out.push(deadlinePlace(item, scope))
        break
      case 'status':
        if (section.items) for (const entry of section.items) out.push(statusPlace(entry, scope))
        else if (section.text) out.push(statusTextPlace(section.id, section.heading || '', scope))
        break
      case 'deliverables':
        for (const item of section.items) out.push(deliverablePlace(item, scope))
        break
      case 'custom':
        if (section.heading) out.push(sectionPlace(section.id || section.heading, section.heading, scope))
        break
    }
  }
  return out
}

// Every place of a report, the page's first and then each effort's, with the effort the place belongs to.
export function reportPlaces (data: { sections?: SectionData[]; efforts?: Effort[] }): (CommentPlace & { effort?: Effort })[] {
  const out: (CommentPlace & { effort?: Effort })[] = []
  const seen = new Set<string>()
  const add = (places: CommentPlace[], effort?: Effort): void => {
    for (const place of places) {
      if (seen.has(place.key)) continue
      seen.add(place.key)
      const owner = place.scope ? (data.efforts || []).find(e => e.id === place.scope) : undefined
      out.push(owner ?? effort ? { ...place, effort: owner ?? effort } : place)
    }
  }
  add(sectionPlaces(data.sections || [], null))
  for (const effort of data.efforts || []) add(sectionPlaces(effort.sections || [], effort.id), effort)
  return out
}
