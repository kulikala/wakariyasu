import { fill } from './blocks.ts'
import type { EffortState, ReportTask } from './types.ts'
import type { StateEntry } from '../answers/store.ts'

export type ToneName = 'done' | 'progress' | 'process' | 'decision' | 'todo' | 'problem' | 'cancel'

export interface StateInfo {
  emoji: string
  label: string
  tone: ToneName
}

export interface ToneInfo {
  chip: string
  bar: string
}

export const STATES: Record<string, StateInfo> = {
  done: { emoji: '✅', label: 'stateDone', tone: 'done' },
  in_progress: { emoji: '🚧', label: 'stateInProgress', tone: 'progress' },
  waiting_process: { emoji: '⏳', label: 'stateWaitingProcess', tone: 'process' },
  waiting_decision: { emoji: '🙋', label: 'stateWaitingDecision', tone: 'decision' },
  not_started: { emoji: '📝', label: 'stateNotStarted', tone: 'todo' },
  problem: { emoji: '❗', label: 'stateProblem', tone: 'problem' },
  cancelled: { emoji: '⛔', label: 'stateCancelled', tone: 'cancel' }
}

export const TONES: Record<ToneName, ToneInfo> = {
  done: { chip: 'bg-done-soft text-done', bar: 'bg-done' },
  progress: { chip: 'bg-progress-soft text-progress', bar: 'bg-progress' },
  process: { chip: 'bg-process-soft text-process', bar: 'bg-process' },
  decision: { chip: 'bg-decision-soft text-decision', bar: 'bg-decision' },
  todo: { chip: 'bg-todo-soft text-todo', bar: 'bg-todo' },
  problem: { chip: 'bg-problem-soft text-problem', bar: 'bg-problem' },
  cancel: { chip: 'bg-cancel-soft text-cancel', bar: 'bg-cancel' }
}

export interface MappedTask extends ReportTask {
  emoji: string
  stateLabel: string
  baseLabel: string
  key: string
  tone: ToneName
}

export interface SummaryGroup {
  key: string
  emoji: string
  label: string
  tone: ToneName
  count: number
}

export function mapTask (t: ReportTask, L: Record<string, string>): MappedTask {
  const known = typeof t.state === 'string' ? STATES[t.state] : null
  const custom = t.state && typeof t.state !== 'string' ? t.state : null
  const emoji = known ? known.emoji : custom?.emoji || ''
  const baseLabel = known ? L[known.label] : custom?.label || ''
  const stateLabel = t.decision ? baseLabel + fill(L.decisionRef, { n: t.decision }) : baseLabel
  return { ...t, emoji, stateLabel, baseLabel, key: known ? (t.state as string) : 'custom:' + emoji + baseLabel, tone: known ? known.tone : 'todo' }
}

export function summarize (tasks: MappedTask[]): SummaryGroup[] {
  const groups = new Map<string, SummaryGroup>()
  for (const t of tasks) {
    const key = t.key
    if (!groups.has(key)) groups.set(key, { key, emoji: t.emoji, label: t.baseLabel, tone: t.tone, count: 0 })
    groups.get(key)!.count++
  }
  const order = Object.keys(STATES)
  return [...groups.values()].sort((a, b) => (order.indexOf(a.key) + 1 || 99) - (order.indexOf(b.key) + 1 || 99))
}

// ---------------------------------------------------------------------------
// Instructions to the session about an effort (D-7)
// ---------------------------------------------------------------------------

export type InstructionId = 'report' | 'top' | 'later' | 'wait' | 'pause' | 'stop' | 'resume' | 'reopen' | 'finish' | 'archive'

// The groups in the order they are listed: the lightest effect first, the largest last.
export type InstructionGroup = 'report' | 'priority' | 'halt' | 'resume' | 'close'

export const INSTRUCTION_GROUP_ORDER: InstructionGroup[] = ['report', 'priority', 'halt', 'resume', 'close']

export interface InstructionDef {
  id: InstructionId
  group: InstructionGroup
  // The effort states the instruction can be chosen in.
  states: EffortState[]
  // The keys in labels.json of the instruction's name and of its help text.
  labelKey: string
  helpKey: string
}

// Within a group, instructions are in the order of their effect, the smallest first (the order of this table).
export const INSTRUCTIONS: InstructionDef[] = [
  { id: 'report', group: 'report', states: ['run', 'wait', 'hold'], labelKey: 'instructionReport', helpKey: 'instructionReportHelp' },
  { id: 'top', group: 'priority', states: ['run'], labelKey: 'instructionTop', helpKey: 'instructionTopHelp' },
  { id: 'later', group: 'priority', states: ['run'], labelKey: 'instructionLater', helpKey: 'instructionLaterHelp' },
  { id: 'wait', group: 'halt', states: ['run'], labelKey: 'instructionWait', helpKey: 'instructionWaitHelp' },
  { id: 'pause', group: 'halt', states: ['run'], labelKey: 'instructionPause', helpKey: 'instructionPauseHelp' },
  { id: 'stop', group: 'halt', states: ['run'], labelKey: 'instructionStop', helpKey: 'instructionStopHelp' },
  { id: 'resume', group: 'resume', states: ['wait', 'hold'], labelKey: 'instructionResume', helpKey: 'instructionResumeHelp' },
  { id: 'reopen', group: 'resume', states: ['done', 'archive'], labelKey: 'instructionReopen', helpKey: 'instructionReopenHelp' },
  { id: 'finish', group: 'close', states: ['run', 'wait', 'hold'], labelKey: 'instructionFinish', helpKey: 'instructionFinishHelp' },
  { id: 'archive', group: 'close', states: ['wait', 'hold', 'done'], labelKey: 'instructionArchive', helpKey: 'instructionArchiveHelp' }
]

export function isInstructionId (value: unknown): value is InstructionId {
  return typeof value === 'string' && INSTRUCTIONS.some(def => def.id === value)
}

// The instructions one can choose in a state, grouped in display order. Groups with nothing to choose are left out.
export function instructionsFor (state: EffortState): InstructionDef[][] {
  return INSTRUCTION_GROUP_ORDER
    .map(group => INSTRUCTIONS.filter(def => def.group === group && def.states.includes(state)))
    .filter(list => list.length > 0)
}

// How an effort state looks as a chip.
export const EFFORT_STATE_CHIPS: Record<EffortState, string> = {
  run: 'bg-progress-soft text-progress',
  done: 'bg-done-soft text-done',
  wait: 'bg-todo-soft text-muted',
  hold: 'bg-process-soft text-process',
  archive: 'bg-sunk text-muted'
}

// The words of what an instruction value holds: the name of a listed instruction, or the free text as it was written.
export function instructionText (value: string, L: Record<string, string>): string {
  if (!isInstructionId(value)) return value
  const def = INSTRUCTIONS.find(item => item.id === value)
  return def ? L[def.labelKey] || value : value
}

// What the page does with the entry kept for an effort's instruction.
export interface InstructionView {
  // The chosen instruction (an id or free text); null when none is chosen.
  value: string | null
  // True when the instruction was sent (copied in an answer) and the effort's state has not changed since.
  sent: boolean
  // True when "cancel the instruction" is offered: an instruction is chosen, and it is either not sent yet or sent
  // without the effort's state having changed (I-34).
  cancellable: boolean
}

// An instruction is in force while it has not been sent, or while the effort's state is still the one it was sent in.
// An entry sent in another state is gone: the agent has acted on it (D-6, I-34).
export function isInstructionInForce (entry: StateEntry | undefined, effortState: EffortState): entry is StateEntry {
  if (!entry) return false
  return entry.sentState === undefined || entry.sentState === effortState
}

export function instructionView (entry: StateEntry | undefined, effortState: EffortState): InstructionView {
  if (!isInstructionInForce(entry, effortState)) return { value: null, sent: false, cancellable: false }
  const value = typeof entry.value === 'string' && entry.value.trim() !== '' ? entry.value : null
  return { value, sent: entry.sentState !== undefined, cancellable: value !== null }
}

interface InstructionStore {
  getEntry (key: string): StateEntry | undefined
  set (key: string, value: string | null, options?: { sentState?: EffortState }): void
  remove (key: string): void
}

// Cancels an effort's instruction. One that was never sent leaves no trace. One that was sent is kept as a null value
// with its sent state, so that the answer text says it was cancelled until the effort's state changes (D-14).
export function cancelInstruction (store: InstructionStore, key: string, effortState: EffortState): void {
  const entry = store.getEntry(key)
  if (!isInstructionInForce(entry, effortState)) return
  if (entry.sentState === undefined) store.remove(key)
  else store.set(key, null, { sentState: entry.sentState })
}

// The id of the anchor an effort's section starts at, and of its deadlines section (where "n more" links to).
export function effortAnchor (effortId: string): string {
  return 'effort-' + effortId
}

export function effortDeadlinesId (effortId: string): string {
  return 'h-deadlines-' + effortId
}

// The color of an effort: its own hue, or one taken from its id so that it stays the same between updates.
export function effortHue (effortId: string, hue?: number): number {
  if (typeof hue === 'number' && Number.isFinite(hue)) return hue
  let h = 2166136261
  for (const ch of effortId) h = Math.imul(h ^ (ch.codePointAt(0) as number), 16777619)
  return (h >>> 0) % 360
}

export function effortColor (effortId: string, hue?: number): string {
  return `oklch(0.6 0.13 ${effortHue(effortId, hue)})`
}
