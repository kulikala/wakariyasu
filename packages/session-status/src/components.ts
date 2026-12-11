// The parts of the status page, for a page of your own. Importing this module draws nothing: mount the parts in your own
// Vue app, and put `styles` into the document once, because the parts are styled by its classes and its color tokens.
import css from './style.css?inline'

export { default as StatusPage } from './page/App.vue'
export { default as PageHeader } from './page/PageHeader.vue'
export { default as GoalSection } from './sections/GoalSection.vue'
export { default as InstructionSection } from './sections/InstructionSection.vue'
export { default as StatusSection } from './sections/StatusSection.vue'
export { default as ProcessesSection } from './sections/ProcessesSection.vue'
export { default as TasksSection } from './sections/TasksSection.vue'
export { default as DecisionsSection } from './sections/DecisionsSection.vue'
export { default as AnswerSheet } from './answers/AnswerSheet.vue'
export { default as ReplyTray } from './answers/ReplyTray.vue'
export { default as SectionHeading } from './ui/SectionHeading.vue'
export { default as RichText } from './ui/RichText.vue'
export { default as Fold } from './ui/Fold.vue'
export { default as Tag } from './ui/Tag.vue'
export { default as DateChip } from './ui/DateChip.vue'
export { default as Deliverables } from './sections/Deliverables.vue'
export { default as Callout } from './sections/Callout.vue'
export { default as Custom } from './sections/Custom.vue'
export { default as Deadlines } from './sections/Deadlines.vue'
export { sortDeadlines, groupDeadlines, bucketOf, pickHeadingDeadline, collectDeadlines, effortDeadlines, effortDeadlinesTarget, hasSeveralEfforts, timelineRange, timelineRows, timelineLanes, initialScroll } from './lib/deadlines.ts'
export { renderMarkdown, customBody } from './lib/markdown.ts'
export type { CustomBody } from './lib/markdown.ts'
export { isFoldedText } from './lib/parts.ts'
export type { SectionPartProps, EffortDeadlineSlot } from './lib/parts.ts'
export { answerCountText, answerKeys, buildAnswerText, dropSentMessages, recordSentMessages, countAnswerItems, EFFORT_STATE_LABEL_KEYS, recordSentInstructions } from './answers/answer.ts'
export type { AnswerCounts, AnswerStore, BuildAnswerTextArgs } from './answers/answer.ts'
export { copyAndRecord, copyText } from './answers/copy.ts'
export { fill, toBlocks } from './lib/blocks.ts'
export { getStore, peekStore, PageStore, LocalStorageAdapter, stateKey, decisionKey, taskKey, processKey, messageKey, instructionKey, decisionId, isAnsweredValue, holdsDraft, showInput, GLOBAL_STORE_KEY, DEFAULT_PAGE_ID, SAVE_VERSION, PACKAGE_VERSION } from './answers/store.ts'
export type { StateValue, StateEntry, SavedState, StorageAdapter, StoreOptions, StoreNotice, RestoreResult, StatePart } from './answers/store.ts'
export { mapTask, summarize } from './lib/states.ts'
export type * from './lib/types.ts'

export const styles: string = css

// Puts the styles into the document once.
export function installStyles (doc: Document = document): void {
  if (doc.getElementById('wakariyasu-session-status-styles')) return
  const style = doc.createElement('style')
  style.id = 'wakariyasu-session-status-styles'
  style.textContent = css
  doc.head.append(style)
}
export type { TaskLike } from './sections/TaskTable.vue'
export type { ProcessLike } from './sections/Processes.vue'
export { default as Effort } from './page/Effort.vue'
export { default as EffortsIndex } from './page/EffortsIndex.vue'
export { default as InstructionMenu } from './page/InstructionMenu.vue'
export { default as EffortDue } from './page/EffortDue.vue'
export { INSTRUCTIONS, instructionsFor, isInstructionId, instructionText, isInstructionInForce, instructionView, cancelInstruction, effortAnchor, effortDeadlinesId, effortHue, effortColor, EFFORT_STATE_CHIPS } from './lib/states.ts'
export type { InstructionId, InstructionGroup, InstructionDef, InstructionView } from './lib/states.ts'
