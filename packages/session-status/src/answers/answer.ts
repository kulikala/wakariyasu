import { fill } from '../lib/blocks.ts'
import { optionGroups } from '../lib/parts.ts'
import { decisionId, decisionKey, instructionKey, isAnsweredValue, messageKey, processKey, stateKey, taskKey } from './store.ts'
import type { PageStore, StateValue } from './store.ts'
import type { DecisionItem, DecisionOption, Effort, EffortState, SectionData, StatusReport } from '../lib/types.ts'

// The parts of the shared state that the answer text reads. PageStore satisfies it as it is.
export type AnswerStore = Pick<PageStore, 'get' | 'activeInstruction'>

export interface BuildAnswerTextArgs {
  data: StatusReport
  store: AnswerStore
  L: Record<string, string>
  // Turns the value kept for an instruction (its id, or free text) into the words shown in the answer text.
  instructionLabel?: (value: string) => string
  // Turns an effort state into its words. The labels of EFFORT_STATE_LABEL_KEYS are used by default.
  stateLabel?: (state: EffortState) => string
}

export interface AnswerCounts {
  // The decisions answered, out of total, the decisions on the page.
  decisions: number
  total: number
  instructions: number
  messages: number
}

// The label of each effort state. T-4 shows the same words next to an effort.
export const EFFORT_STATE_LABEL_KEYS: Record<EffortState, string> = {
  run: 'effortRun',
  done: 'effortDone',
  wait: 'effortWait',
  hold: 'effortHold',
  archive: 'effortArchive'
}

interface DecisionRef {
  decision: DecisionItem
  scope: string | null
  effort?: Effort
}

interface MessageRef {
  scope: string | null
  effort?: Effort
  kind: 'task' | 'step'
  label: string
  message: string
}

// Removes the blank lines around a block and the white space at the start of every line, so that a message goes into the
// answer text without a line that starts with a space (I-25).
export function cleanBlock (text: string): string {
  const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n')
  while (lines.length && !lines[0].trim()) lines.shift()
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop()
  if (!lines.length) return ''
  return lines.map(line => line.trimStart()).join('\n')
}

function decisionsOf (data: StatusReport): DecisionRef[] {
  const out: DecisionRef[] = []
  for (const section of data.sections || []) {
    if (section.type !== 'decisions') continue
    for (const decision of section.decisions) out.push({ decision, scope: null })
  }
  for (const effort of data.efforts || []) {
    for (const section of effort.sections || []) {
      if (section.type !== 'decisions') continue
      for (const decision of section.decisions) out.push({ decision, scope: effort.id, effort })
    }
  }
  return out
}

function messageRefs (data: StatusReport, store: AnswerStore): MessageRef[] {
  const out: MessageRef[] = []
  const collect = (sections: SectionData[], scope: string | null, effort?: Effort): void => {
    for (const section of sections) {
      if (section.type === 'tasks') {
        for (const task of section.tasks) {
          const value = store.get(taskKey(scope, task.id ?? task.task))
          const message = typeof value === 'string' ? cleanBlock(value) : ''
          if (message) out.push({ scope, effort, kind: 'task', label: task.task, message })
        }
      }
      if (section.type === 'processes') {
        for (const process of section.processes) {
          for (const step of process.steps) {
            const value = store.get(processKey(scope, step.id ?? step.step))
            const message = typeof value === 'string' ? cleanBlock(value) : ''
            if (message) out.push({ scope, effort, kind: 'step', label: step.step, message })
          }
        }
      }
    }
  }
  collect(data.sections || [], null)
  for (const effort of data.efforts || []) collect(effort.sections || [], effort.id, effort)
  return out
}

// Every key that the answer text can read from the state. The page passes these to store.load, so that an update keeps
// only the answers to the items the updated page still has (I-35).
export function answerKeys (data: StatusReport): string[] {
  const keys: string[] = []
  for (const { decision, scope } of decisionsOf(data)) keys.push(decisionKey(scope, decisionId(decision)))
  const addSections = (sections: SectionData[], scope: string | null): void => {
    for (const section of sections) {
      if (section.type === 'tasks') for (const task of section.tasks) keys.push(taskKey(scope, task.id ?? task.task))
      if (section.type === 'processes') for (const process of section.processes) for (const step of process.steps) keys.push(processKey(scope, step.id ?? step.step))
    }
  }
  keys.push(messageKey(null, 'page'), SENT_MESSAGES_KEY)
  addSections(data.sections || [], null)
  for (const effort of data.efforts || []) {
    keys.push(instructionKey(effort.id))
    addSections(effort.sections || [], effort.id)
  }
  return keys
}

function effortName (effort: Effort): string {
  return effort.emoji ? `${effort.emoji} ${effort.name}` : effort.name
}

function chosenLetters (choice: string, options: DecisionOption[]): string[] {
  const text = (choice || '').trim()
  if (!text) return []
  if (options.some(option => option.letter === text)) return [text]
  const parts = text.split(/[,\s]+/).filter(Boolean)
  if (parts.length > 1 && parts.every(part => options.some(option => option.letter === part))) return parts
  const letters = [...text]
  if (letters.length > 1 && letters.every(letter => options.some(option => option.letter === letter))) return letters
  return [text]
}

function chosenText (choice: string, options: DecisionOption[]): string {
  return chosenLetters(choice, options).map(letter => {
    const option = options.find(item => item.letter === letter)
    if (!option) return letter
    return option.label ? `${option.letter} (${option.label})` : option.letter
  }).join(', ')
}

// A question with several lists names each list before its chosen options, so that the reader sees which answer is
// which; a list with no choice is left out.
function groupedChoiceText (choice: string, decision: DecisionItem): string {
  const groups = optionGroups(decision)
  if (groups.length < 2 && !groups[0]?.label) return chosenText(choice, groups[0]?.options || [])
  const all = groups.flatMap(group => group.options)
  const letters = chosenLetters(choice, all)
  const parts = groups.map(group => {
    const mine = letters.filter(letter => group.options.some(option => option.letter === letter))
    if (!mine.length) return ''
    const text = chosenText(mine.join(','), group.options)
    return group.label ? `${group.label}: ${text}` : text
  }).filter(Boolean)
  const unknown = letters.filter(letter => !all.some(option => option.letter === letter))
  return [...parts, ...unknown].join(' / ')
}

// If a value is a message alone (the state keeps a string for a decision), it answers the decision without a choice.
function decisionAnswer (value: StateValue | undefined): { choice: string; note: string } {
  if (typeof value === 'string') return { choice: '', note: value }
  if (!value || typeof value !== 'object') return { choice: '', note: '' }
  return { choice: value.choice || '', note: value.note || '' }
}

export function buildAnswerText ({ data, store, L, instructionLabel, stateLabel }: BuildAnswerTextArgs): string {
  const word = (key: string): string => L[key] || ''
  const stateWord = stateLabel || ((state: EffortState) => L[EFFORT_STATE_LABEL_KEYS[state]] || state)
  const instructionWord = instructionLabel || ((value: string) => value)

  const head = ['# ' + fill(word('copyHeading'), { title: data.title || '' })]
  if (data.asOf) head.push(fill(word('asOf'), { asOf: data.asOf }))
  head.push('', '---')

  const sections: string[] = []

  const decisionLines: string[] = []
  for (const { decision, scope, effort } of decisionsOf(data)) {
    const value = store.get(decisionKey(scope, decisionId(decision)))
    if (!isAnsweredValue(value)) continue
    const answer = decisionAnswer(value)
    if (decisionLines.length) decisionLines.push('')
    decisionLines.push('## ' + fill(word('copyDecisionHeading'), { n: decision.number, question: decision.question }))
    if (effort) decisionLines.push(`[${word('copyEffort')}] ${effortName(effort)}`)
    const choice = groupedChoiceText(answer.choice, decision)
    if (choice) decisionLines.push(`[${word('copyAnswer')}] ${choice}`)
    const note = cleanBlock(answer.note)
    if (note) decisionLines.push(`[${word('copyNote')}] ${note}`)
  }
  if (decisionLines.length) sections.push(decisionLines.join('\n'))

  const instructionLines: string[] = []
  for (const effort of data.efforts || []) {
    const entry = store.activeInstruction(effort.id, effort.state)
    if (!entry) continue
    const state = fill(word('copyStateNow'), { state: stateWord(effort.state) })
    const text = entry.value === null ? word('copyInstructionCancelled') : instructionWord(String(entry.value))
    instructionLines.push(`[${effortName(effort)}] ${text}${state}`)
  }
  if (instructionLines.length) sections.push([`## ${word('copyInstructions')}`, ...instructionLines].join('\n'))

  const refs = messageRefs(data, store)
  if (refs.length) {
    const lines: string[] = [`## ${word('copyMessages')}`]
    const write = (items: MessageRef[]): void => {
      for (const item of items) {
        lines.push(`[${word(item.kind === 'task' ? 'copyTaskItem' : 'copyStepItem')}] ${item.label}`)
        lines.push(item.message)
      }
    }
    write(refs.filter(ref => ref.scope === null))
    for (const effort of data.efforts || []) {
      const own = refs.filter(ref => ref.scope === effort.id)
      if (!own.length) continue
      if (lines.length > 1) lines.push('')
      lines.push(`### ${effortName(effort)}`)
      write(own)
    }
    sections.push(lines.join('\n'))
  }

  const overall = cleanBlock(String(store.get(messageKey(null, 'page')) ?? ''))
  if (overall) sections.push([`## ${word('copyMessage')}`, overall].join('\n'))

  return [head.join('\n'), ...sections].join('\n\n')
}

// How many items the answer text holds: answered decisions, instructions in force, and messages on tasks, steps and the
// whole page. The tray shows these numbers (D-14).
export function countAnswerItems (data: StatusReport, store: AnswerStore): AnswerCounts {
  let decisions = 0
  const all = decisionsOf(data)
  for (const { decision, scope } of all) {
    if (isAnsweredValue(store.get(decisionKey(scope, decisionId(decision))))) decisions++
  }
  let instructions = 0
  for (const effort of data.efforts || []) {
    if (store.activeInstruction(effort.id, effort.state)) instructions++
  }
  let messages = messageRefs(data, store).length
  const overall = store.get(messageKey(null, 'page'))
  if (typeof overall === 'string' && overall.trim()) messages++
  return { decisions, total: all.length, instructions, messages }
}

// The line on the tray and above the answer text: how many of the page's decisions are answered. A page without
// decisions shows no line.
export function answerCountText (L: Record<string, string>, counts: AnswerCounts): string {
  return counts.total && L.progress ? fill(L.progress, { answered: counts.decisions, total: counts.total }) : ''
}

// Records the effort state at the moment an answer text that holds instructions is copied, so that an instruction is
// dropped once the effort moves on (D-6). A copy that fails and opens the sheet counts too.
export function recordSentInstructions (data: StatusReport, store: Pick<PageStore, 'activeInstruction' | 'set'>): void {
  for (const effort of data.efforts || []) {
    // activeInstruction also deletes an instruction sent in another state, so that it does not return with that state.
    const entry = store.activeInstruction(effort.id, effort.state)
    if (!entry) continue
    if (entry.sentState === effort.state) continue
    store.set(instructionKey(effort.id), entry.value, { sentState: effort.state })
  }
}

// The key that remembers the messages of the last copied answer text, and the edition of the page they were copied from.
export const SENT_MESSAGES_KEY = stateKey(null, 'sent', 'messages')

// The edition of a report: it changes whenever the agent updates the page with a report that differs.
export function reportStamp (data: StatusReport): string {
  const text = JSON.stringify(data)
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(16) + ':' + text.length
}

// The keys of the messages a report holds: the message to the agent, and the messages to tasks and process steps.
function messageKeysOf (data: StatusReport): string[] {
  const keys = [messageKey(null, 'page')]
  const add = (sections: SectionData[], scope: string | null): void => {
    for (const section of sections) {
      if (section.type === 'tasks') for (const task of section.tasks) keys.push(taskKey(scope, task.id ?? task.task))
      if (section.type === 'processes') for (const process of section.processes) for (const step of process.steps) keys.push(processKey(scope, step.id ?? step.step))
    }
  }
  add(data.sections || [], null)
  for (const effort of data.efforts || []) add(effort.sections || [], effort.id)
  return keys
}

// Remembers the messages an answer text carried when it was copied, with the edition of the page.
export function recordSentMessages (data: StatusReport, store: Pick<PageStore, 'get' | 'set' | 'remove'>): void {
  const values: Record<string, string> = {}
  for (const key of messageKeysOf(data)) {
    const value = store.get(key)
    if (typeof value === 'string' && value.trim()) values[key] = value
  }
  if (!Object.keys(values).length) { store.remove(SENT_MESSAGES_KEY); return }
  store.set(SENT_MESSAGES_KEY, JSON.stringify({ stamp: reportStamp(data), values }))
}

// Once the agent has updated the page after a copy, the messages it received are cleared. A message the user changed
// after copying it was not received as it stands, so it stays.
export function dropSentMessages (data: StatusReport, store: Pick<PageStore, 'get' | 'remove'>): void {
  const raw = store.get(SENT_MESSAGES_KEY)
  if (typeof raw !== 'string') return
  let sent: { stamp?: unknown; values?: unknown }
  try { sent = JSON.parse(raw) } catch { store.remove(SENT_MESSAGES_KEY); return }
  if (sent.stamp === reportStamp(data)) return
  const values = sent.values && typeof sent.values === 'object' ? sent.values as Record<string, unknown> : {}
  for (const [key, value] of Object.entries(values)) {
    if (store.get(key) === value) store.remove(key)
  }
  store.remove(SENT_MESSAGES_KEY)
}
