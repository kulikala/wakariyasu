// What the parts of the status page share. Every section part takes these props, so that a page or a fold can place
// any section the same way.
import type { Deadline, DecisionOption, FoldText } from './types.ts'

// Props every section part takes.
export interface SectionPartProps {
  // The section is drawn inside a fold whose summary already names it, so the part draws no heading of its own.
  hideHeading?: boolean
  // The words of the page.
  L?: Record<string, string>
}

// The deadlines an effort's heading shows in its frame: the oldest past one, or else the next one, and how many more.
export interface EffortDeadlineSlot {
  items: Deadline[]
  // The id of the effort's deadlines section, where "n more" links to.
  moreHref?: string
}

// A note of an item is shown folded when it is written as { summary, text }, and as plain text otherwise.
export function isFoldedText (value: FoldText | undefined): value is { summary: string; text: string } {
  return typeof value === 'object' && value !== null && 'summary' in value && 'text' in value
}

// The lists of options of a decision: its groups, or its options as one list without a label.
export function optionGroups (decision: { options?: DecisionOption[]; multiple?: boolean; groups?: { label?: string; multiple?: boolean; options: DecisionOption[] }[] }): { label?: string; multiple: boolean; options: DecisionOption[] }[] {
  if (decision.groups && decision.groups.length) return decision.groups.map(group => ({ label: group.label, multiple: group.multiple === true, options: group.options || [] }))
  if (decision.options && decision.options.length) return [{ multiple: decision.multiple === true, options: decision.options }]
  return []
}
