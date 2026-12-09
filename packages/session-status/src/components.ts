// The parts of the status page, for a page of your own. Importing this module draws nothing: mount the parts in your own
// Vue app, and put `styles` into the document once, because the parts are styled by its classes and its color tokens.
import css from './style.css?inline'

export { default as StatusPage } from './App.vue'
export { default as PageHeader } from './PageHeader.vue'
export { default as GoalSection } from './GoalSection.vue'
export { default as InstructionSection } from './InstructionSection.vue'
export { default as StatusSection } from './StatusSection.vue'
export { default as ProcessesSection } from './ProcessesSection.vue'
export { default as TasksSection } from './TasksSection.vue'
export { default as DecisionsSection } from './DecisionsSection.vue'
export { default as ExtraSections } from './ExtraSections.vue'
export { default as AnswerSheet } from './AnswerSheet.vue'
export { default as ReplyTray } from './ReplyTray.vue'
export { default as SectionHeading } from './SectionHeading.vue'
export { default as RichText } from './RichText.vue'
export { buildAnswerText } from './answer.ts'
export { fill, toBlocks } from './blocks.ts'
export { mapTask, summarize } from './states.ts'
export type * from './types.ts'

export const styles: string = css

// Puts the styles into the document once.
export function installStyles (doc: Document = document): void {
  if (doc.getElementById('wakariyasu-session-status-styles')) return
  const style = doc.createElement('style')
  style.id = 'wakariyasu-session-status-styles'
  style.textContent = css
  doc.head.append(style)
}
