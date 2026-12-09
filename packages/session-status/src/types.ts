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
