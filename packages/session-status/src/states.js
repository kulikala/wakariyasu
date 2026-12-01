import { fill } from './blocks.js'

export const STATES = {
  done: { emoji: '✅', label: 'stateDone', tone: 'done' },
  in_progress: { emoji: '🚧', label: 'stateInProgress', tone: 'progress' },
  waiting_process: { emoji: '⏳', label: 'stateWaitingProcess', tone: 'process' },
  waiting_decision: { emoji: '🙋', label: 'stateWaitingDecision', tone: 'decision' },
  not_started: { emoji: '📝', label: 'stateNotStarted', tone: 'todo' },
  problem: { emoji: '❗', label: 'stateProblem', tone: 'problem' },
  cancelled: { emoji: '⛔', label: 'stateCancelled', tone: 'cancel' }
}

export const TONES = {
  done: { chip: 'bg-done-soft text-done', bar: 'bg-done' },
  progress: { chip: 'bg-progress-soft text-progress', bar: 'bg-progress' },
  process: { chip: 'bg-process-soft text-process', bar: 'bg-process' },
  decision: { chip: 'bg-decision-soft text-decision', bar: 'bg-decision' },
  todo: { chip: 'bg-todo-soft text-todo', bar: 'bg-todo' },
  problem: { chip: 'bg-problem-soft text-problem', bar: 'bg-problem' },
  cancel: { chip: 'bg-cancel-soft text-cancel', bar: 'bg-cancel' }
}

export function mapTask (t, L) {
  const known = typeof t.state === 'string' ? STATES[t.state] : null
  const emoji = known ? known.emoji : (t.state && t.state.emoji) || ''
  const baseLabel = known ? L[known.label] : (t.state && t.state.label) || ''
  const stateLabel = t.decision ? baseLabel + fill(L.decisionRef, { n: t.decision }) : baseLabel
  return { ...t, emoji, stateLabel, baseLabel, key: known ? t.state : 'custom:' + emoji + baseLabel, tone: known ? known.tone : 'todo' }
}

export function summarize (tasks) {
  const groups = new Map()
  for (const t of tasks) {
    const key = t.key
    if (!groups.has(key)) groups.set(key, { key, emoji: t.emoji, label: t.baseLabel, tone: t.tone, count: 0 })
    groups.get(key).count++
  }
  const order = Object.keys(STATES)
  return [...groups.values()].sort((a, b) => (order.indexOf(a.key) + 1 || 99) - (order.indexOf(b.key) + 1 || 99))
}
