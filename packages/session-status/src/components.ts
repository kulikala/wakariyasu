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
export { default as Fold } from './Fold.vue'
export { default as Tag } from './Tag.vue'
export { default as DateChip } from './DateChip.vue'
export { default as Deliverables } from './Deliverables.vue'
export { default as Callout } from './Callout.vue'
export { default as Custom } from './Custom.vue'
export { default as Deadlines } from './Deadlines.vue'
export { sortDeadlines, groupDeadlines, bucketOf, pickHeadingDeadline, collectDeadlines, effortDeadlines, effortDeadlinesTarget, hasSeveralEfforts, timelineRange, timelineRows, timelineLanes, initialScroll } from './deadlines.ts'
export { renderMarkdown, customBody } from './markdown.ts'
export type { CustomBody } from './markdown.ts'
export { isFoldedText } from './parts.ts'
export type { SectionPartProps, EffortDeadlineSlot } from './parts.ts'
export { answerCountText, answerKeys, buildAnswerText, dropSentMessages, recordSentMessages, countAnswerItems, EFFORT_STATE_LABEL_KEYS, recordSentInstructions } from './answer.ts'
export type { AnswerCounts, AnswerStore, BuildAnswerTextArgs } from './answer.ts'
export { copyAndRecord, copyText } from './copy.ts'
export { fill, toBlocks } from './blocks.ts'
export { getStore, peekStore, PageStore, LocalStorageAdapter, stateKey, decisionKey, taskKey, processKey, messageKey, instructionKey, decisionId, isAnsweredValue, holdsDraft, showInput, GLOBAL_STORE_KEY, DEFAULT_PAGE_ID, SAVE_VERSION, PACKAGE_VERSION } from './store.ts'
export type { StateValue, StateEntry, SavedState, StorageAdapter, StoreOptions, StoreNotice, RestoreResult, StatePart } from './store.ts'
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
export type { TaskLike } from './TaskTable.vue'
export type { ProcessLike } from './Processes.vue'
export { default as Effort } from './Effort.vue'
export { default as EffortsIndex } from './EffortsIndex.vue'
export { default as InstructionMenu } from './InstructionMenu.vue'
export { default as EffortDue } from './EffortDue.vue'
export { INSTRUCTIONS, instructionsFor, isInstructionId, instructionText, isInstructionInForce, instructionView, cancelInstruction, effortAnchor, effortDeadlinesId, effortHue, effortColor, EFFORT_STATE_CHIPS } from './states.ts'
export type { InstructionId, InstructionGroup, InstructionDef, InstructionView } from './states.ts'
