// Draws one section of a report, wherever it sits: at the top level of the page or inside an effort. The page and
// each effort call the same functions, so that a section type looks and counts the same in both places.
import { h } from 'vue'
import type { VNode } from 'vue'
import { fill } from '../lib/blocks.ts'
import type { Effort, SectionData, SectionFold } from '../lib/types.ts'
import Fold from '../ui/Fold.vue'
import Custom from './Custom.vue'
import Deadlines from './Deadlines.vue'
import DecisionsSection from './DecisionsSection.vue'
import Deliverables from './Deliverables.vue'
import GoalSection from './GoalSection.vue'
import InstructionSection from './InstructionSection.vue'
import ProcessesSection from './ProcessesSection.vue'
import StatusSection from './StatusSection.vue'
import TasksSection from './TasksSection.vue'

// A section and the id of its heading.
export interface SectionEntry {
  id: string
  section: SectionData
}

// What a section needs from the place that draws it. `scope` is the effort's id, or null at the top level, so that
// answers to two efforts never share a key.
export interface SectionContext {
  L: Record<string, string>
  scope: string | null
  today?: string
  // The page's efforts, which a deadline section at the top level also shows.
  efforts?: Effort[]
  // The effort's hue, which a deadline section inside an effort uses for its marks.
  hue?: number
  // Whether the decisions take answers; undefined leaves it to the store.
  answer?: boolean
  onJumpToDecision: (number: number) => void
}

export const foldSummary = (fold: SectionFold): string => typeof fold === 'string' ? fold : fold.summary
export const foldOpen = (fold: SectionFold): boolean => typeof fold === 'string' ? false : Boolean(fold.open)

// Gives each section an id for its heading. The first section of a type takes the plain form `h-<type><suffix>`, which
// is also the id that links to that type point to; later ones add their position.
export function sectionEntries (sections: SectionData[], suffix = ''): SectionEntry[] {
  const seen = new Map<string, number>()
  return sections.map(section => {
    const n = seen.get(section.type) ?? 0
    seen.set(section.type, n + 1)
    const base = `h-${section.type}${suffix}`
    return { id: section.id || (n === 0 ? base : `${base}-${n + 1}`), section }
  })
}

// The number shown on a folded section's summary: the items it holds. A custom section counts the items of a list.
// Returns undefined for a section whose items the caller counts (deadlines that include efforts, the efforts).
export function countOf (section: SectionData): number | undefined {
  switch (section.type) {
    case 'tasks': return section.tasks.length
    case 'deliverables': return section.items.length
    case 'deadlines': return section.items.length
    case 'decisions': return section.decisions.length
    case 'processes': return section.processes.reduce((n, process) => n + process.steps.length, 0)
    case 'status': return section.items?.length
    case 'custom': {
      if (Array.isArray(section.markdown)) return section.markdown.length
      if (Array.isArray(section.callout)) return section.callout.length
      if (typeof section.markdown === 'string') {
        const lines = section.markdown.split('\n').filter(line => line.trim())
        if (lines.length && lines.every(line => /^\s*(- |\d+\. )/.test(line))) return lines.filter(line => /^(- |\d+\. )/.test(line)).length
      }
      return undefined
    }
    default: return undefined
  }
}

// Draws the body of a section of one of the types shared by the page and the efforts. Returns null for the types only
// the page draws (the efforts and their index), which the page handles itself.
export function sectionBody (entry: SectionEntry, hideHeading: boolean, ctx: SectionContext): VNode | null {
  const { section, id } = entry
  const common = { id, hideHeading, L: ctx.L, heading: section.heading }
  switch (section.type) {
    case 'goal': return h(GoalSection, { ...common, text: section.text, sectionId: section.id, scope: ctx.scope })
    case 'instruction': return h(InstructionSection, { ...common, text: section.text, sectionId: section.id, scope: ctx.scope })
    case 'status': return h(StatusSection, { ...common, status: section.items ?? section.text ?? '', scope: ctx.scope, sectionId: section.id })
    case 'deliverables': return h(Deliverables, { ...common, items: section.items, scope: ctx.scope })
    case 'processes': return h(ProcessesSection, { ...common, processes: section.processes as never, scope: ctx.scope })
    case 'tasks': return h(TasksSection, { ...common, tasks: section.tasks as never, scope: ctx.scope, onJump: ctx.onJumpToDecision })
    case 'decisions': return h(DecisionsSection, { ...common, decisions: section.decisions as never, scope: ctx.scope, answer: ctx.answer })
    case 'deadlines': return h(Deadlines, { ...common, items: section.items, efforts: ctx.efforts, today: ctx.today, hue: ctx.hue, scope: ctx.scope })
    case 'custom': return h(Custom, { ...common, icon: section.icon, markdown: section.markdown, html: section.html, callout: section.callout, commentId: section.id || section.heading, scope: ctx.scope })
    default: return null
  }
}

// Wraps a section in a fold when it has one. The fold's summary names the section, so the section's own heading is
// hidden inside it. `count` is the number of items to show on the summary.
export function foldedSection (entry: SectionEntry, count: number | undefined, L: Record<string, string>, body: (hideHeading: boolean) => VNode | null): VNode | null {
  const fold = entry.section.fold
  if (!fold) return body(false)
  const countText = count === undefined ? undefined : fill(L.itemCount || '{n}', { n: count })
  return h(Fold, { summary: foldSummary(fold), open: foldOpen(fold), count: countText }, { default: () => body(true) })
}
