export type IconNode = [tag: string, attrs: Record<string, string | number | undefined>][]

export interface WakariyasuPage {
  lang: string
  labels: Record<string, string>
  pack?: string
}

export type TaskStateName =
  | 'done'
  | 'in_progress'
  | 'waiting_process'
  | 'waiting_decision'
  | 'not_started'
  | 'problem'
  | 'cancelled'

export interface TaskStateObject {
  emoji: string
  label: string
}

export type TaskState = TaskStateName | TaskStateObject

export interface ReportTask {
  task: string
  category?: string
  state?: TaskState
  decision?: number
  notes?: string
}

export interface ProcessStep {
  step: string
  state?: TaskState
  notes?: string
  detail?: string
}

export interface Process {
  category?: string
  steps: ProcessStep[]
}

export type ExtraSlot = 'start' | 'goal' | 'instruction' | 'status' | 'processes' | 'tasks' | 'decisions'

export interface ExtraSection {
  after: ExtraSlot
  heading: string
  text: string
}

export interface DecisionOption {
  letter: string
  label?: string
  recommended?: boolean
  text: string
}

export interface Decision {
  number: number
  category?: string
  question: string
  context?: string
  options?: DecisionOption[]
}

export type DecisionWithOptions = Decision & { options: DecisionOption[] }

export interface Report {
  title: string
  lang?: string
  asOf?: string
  goal?: string
  instruction?: string
  status?: string | StatusItem[]
  tasks?: ReportTask[]
  processes?: Process[]
  sections?: ExtraSection[]
  decisions?: Decision[]
  labels?: Record<string, string>
}

export type StatusKind = 'done' | 'running' | 'next' | 'blocked'

export interface StatusItem {
  kind: StatusKind
  text: string
  category?: string
}

export type TaskNotes = Record<number, string>

// Keyed by "<process index>-<step index>".
export type ProcessNotes = Record<string, string>

export interface AnswerValue {
  choice: string
  note: string
}

export type Answers = Record<number, AnswerValue>

// ---------------------------------------------------------------------------
// schemaVersion 3
//
// build.py embeds a version 3 report, and the page reads only this shape. The
// types above describe the version 1 and 2 report that build.py still reads;
// they stay until the components that take them are migrated.
// ---------------------------------------------------------------------------

// A note that is either plain text or a short line that unfolds into a longer text.
export type FoldText = string | { summary: string; text: string }

// `fold` is the summary of a section that is drawn inside <details>.
export type Fold = { summary: string; open?: boolean }

// The short form `fold: "summary"` opens on a click and is closed at first.
export type SectionFold = Fold | string

// The state an effort is in. It is decided by the agent and is separate from a task's state.
export type EffortState = 'run' | 'done' | 'wait' | 'hold' | 'archive'

// A callout's tone: an aside, a caution, or a decision that was made.
export type CalloutTone = 'note' | 'warn' | 'decided'

export interface CalloutItem {
  tone: CalloutTone
  text: string
}

export type Callout = CalloutItem | CalloutItem[]

export interface StatusEntry {
  kind: StatusKind
  text: string
  tag?: string
}

export interface TaskItem {
  id?: string
  task: string
  tag?: string
  state: TaskState
  decision?: number
  notes?: FoldText
}

export interface ProcessStepItem {
  id?: string
  step: string
  state?: TaskState
  notes?: FoldText
  detail?: string
}

export interface ProcessItem {
  tag?: string
  steps: ProcessStepItem[]
}

export interface DecisionItem {
  id: string
  number: number
  tag?: string
  question: string
  context?: FoldText
  multiple?: boolean
  options?: DecisionOption[]
  // Several lists of options in one question, each answered on its own, in place of options.
  groups?: DecisionGroup[]
}

// One list of options in a question that has several. Letters differ across the lists of one question.
export interface DecisionGroup {
  label: string
  multiple?: boolean
  options: DecisionOption[]
}

export type DecisionItemWithOptions = DecisionItem & { options: DecisionOption[] }

export interface Deliverable {
  kind: string
  name: string
  sub?: string
  href?: string
  tag?: string
}

export interface Deadline {
  date: string
  text: string
  tag?: string
  effort?: string
}

export interface SectionBase {
  id?: string
  heading?: string
  fold?: SectionFold
}

export interface GoalSectionData extends SectionBase {
  type: 'goal'
  text: string
}

export interface InstructionSectionData extends SectionBase {
  type: 'instruction'
  text: string
}

export interface StatusSectionData extends SectionBase {
  type: 'status'
  text?: string
  items?: StatusEntry[]
}

export interface DeliverablesSectionData extends SectionBase {
  type: 'deliverables'
  items: Deliverable[]
}

export interface ProcessesSectionData extends SectionBase {
  type: 'processes'
  processes: ProcessItem[]
}

export interface TasksSectionData extends SectionBase {
  type: 'tasks'
  tasks: TaskItem[]
}

export interface DecisionsSectionData extends SectionBase {
  type: 'decisions'
  decisions: DecisionItem[]
}

export interface DeadlinesSectionData extends SectionBase {
  type: 'deadlines'
  items: Deadline[]
}

export interface CustomSectionData extends Omit<SectionBase, 'heading'> {
  type: 'custom'
  heading: string
  icon?: string
  markdown?: string | string[]
  html?: string
  callout?: Callout
}

export interface EffortsIndexSectionData extends SectionBase {
  type: 'effortsIndex'
}

export interface EffortsSectionData extends SectionBase {
  type: 'efforts'
}

export type SectionData =
  | GoalSectionData
  | InstructionSectionData
  | StatusSectionData
  | DeliverablesSectionData
  | ProcessesSectionData
  | TasksSectionData
  | DecisionsSectionData
  | DeadlinesSectionData
  | CustomSectionData
  | EffortsIndexSectionData
  | EffortsSectionData

export type SectionType = SectionData['type']

export interface Effort {
  id: string
  name: string
  emoji?: string
  sub?: string
  state: EffortState
  hue?: number
  fold?: SectionFold
  sections: SectionData[]
}

export interface StatusReport {
  schemaVersion: 3
  title: string
  lang?: string
  asOf?: string
  labels?: Record<string, string>
  efforts: Effort[]
  sections: SectionData[]
  pageId?: string
}
