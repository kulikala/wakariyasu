<template>
  <div id="status-page" class="min-h-dvh bg-page text-[15px] leading-relaxed text-ink" :data-ready="ready">
    <div class="gutter mx-auto flex max-w-5xl flex-col gap-10 pt-8 md:pt-14" :class="hasTray ? 'pb-26' : 'pb-8 md:pb-14'">
      <PageHeader :title="data.title" :as-of="data.asOf" :tasks="tasks" :L="L" />
      <Extras place="start" :sections="extras.start" />
      <GoalSection :text="data.goal" :L="L" />
      <Extras place="goal" :sections="extras.goal" />
      <InstructionSection :text="data.instruction" :L="L" />
      <Extras place="instruction" :sections="extras.instruction" />
      <StatusSection :status="data.status" :L="L" />
      <Extras place="status" :sections="extras.status" />
      <ProcessesSection :processes="processes" :L="L" :notes="processNotes" />
      <Extras place="processes" :sections="extras.processes" />
      <TasksSection :tasks="tasks" :L="L" :notes="taskNotes" @jump="jump" />
      <Extras place="tasks" :sections="extras.tasks" />
      <DecisionsSection :decisions="decisions" :L="L" :answers="answers" />
      <Extras place="decisions" :sections="extras.decisions" />
      <AnswerSheet v-if="hasTray && (decisions.length || hasInput)" ref="sheet" :text="answerText" :failed="copyState === 'failed'" :L="L" />
    </div>

    <ReplyTray v-if="hasTray" v-model="overall" :decisions="decisions" :answered="isAnswered" :note-count="noteCount" :progress-text="progressText" :copy-label="copyLabel" :copied="copyState === 'copied'" :L="L" @jump="jump" @copy="copyAnswers" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch, onMounted } from 'vue'
import { fill } from './blocks.ts'
import { buildAnswerText } from './answer.ts'
import { copyText } from './copy.ts'
import PageHeader from './PageHeader.vue'
import GoalSection from './GoalSection.vue'
import InstructionSection from './InstructionSection.vue'
import StatusSection from './StatusSection.vue'
import ProcessesSection from './ProcessesSection.vue'
import TasksSection from './TasksSection.vue'
import DecisionsSection from './DecisionsSection.vue'
import AnswerSheet from './AnswerSheet.vue'
import ReplyTray from './ReplyTray.vue'
import Extras from './ExtraSections.vue'
import type { Answers, DecisionWithOptions, ExtraSection, ExtraSlot, ProcessNotes, Report, TaskNotes } from './types.ts'

const props = withDefaults(defineProps<{ data?: Report; L?: Record<string, string> }>(), {
  data: () => ({ title: '' }),
  L: () => ({})
})

const data = props.data
const L = props.L
const ready = ref(false)

const tasks = data.tasks || []

const decisions = (data.decisions || []).map(d => ({ ...d, options: d.options || [] })) as DecisionWithOptions[]
const answers = reactive(Object.fromEntries(decisions.map(d => [d.number, { choice: '', note: '' }]))) as Answers
const overall = ref('')
const taskNotes = reactive<TaskNotes>({})
const processes = data.processes || []
const processNotes = reactive<ProcessNotes>({})

// The agent's own sections, each placed after the fixed section it names, in the order of the report.
const SLOTS: ExtraSlot[] = ['start', 'goal', 'instruction', 'status', 'processes', 'tasks', 'decisions']
const extras = Object.fromEntries(SLOTS.map(slot => [slot, (data.sections || []).filter(x => x.after === slot)])) as Record<ExtraSlot, ExtraSection[]>

// The user's unsent input is kept in the browser under the page's title, so that it survives the agent's updates of the
// same page. Each entry carries the text it belongs to, and comes back only where the updated report still has that
// question, task or step. Input that the user copied counts as sent, and a later report starts without it.
const draftKey = 'session-status:' + (data.title || '')
const stepKey = (pi: number, si: number): string => (processes[pi].category || '') + '\n' + processes[pi].steps[si].step
let sent = false
try {
  const saved = JSON.parse(localStorage.getItem(draftKey) || 'null')
  if (saved && saved.v === 2 && !(saved.sent && saved.asOf !== (data.asOf || ''))) {
    sent = Boolean(saved.sent)
    const byQuestion = new Map((saved.answers || []).map((a: { question: string }) => [a.question, a]))
    for (const d of decisions) {
      const a = byQuestion.get(d.question) as { choice?: string; note?: string } | undefined
      if (!a) continue
      if (d.options.some(o => o.letter === a.choice)) answers[d.number].choice = a.choice as string
      if (typeof a.note === 'string') answers[d.number].note = a.note
    }
    if (typeof saved.overall === 'string') overall.value = saved.overall
    const byTask = new Map((saved.taskNotes || []).map((n: { task: string; note: string }) => [n.task, n.note]))
    tasks.forEach((t, i) => { const note = byTask.get(t.task); if (typeof note === 'string') taskNotes[i] = note })
    const byStep = new Map((saved.processNotes || []).map((n: { step: string; note: string }) => [n.step, n.note]))
    processes.forEach((p, pi) => p.steps.forEach((_, si) => { const note = byStep.get(stepKey(pi, si)); if (typeof note === 'string') processNotes[pi + '-' + si] = note }))
  }
} catch {}
function saveDraft (): void {
  try {
    localStorage.setItem(draftKey, JSON.stringify({
      v: 2,
      asOf: data.asOf || '',
      sent,
      answers: decisions.map(d => ({ question: d.question, ...answers[d.number] })).filter(a => a.choice || a.note),
      overall: overall.value,
      taskNotes: Object.entries(taskNotes).filter(([i, note]) => tasks[Number(i)] && note).map(([i, note]) => ({ task: tasks[Number(i)].task, note })),
      processNotes: Object.entries(processNotes).filter(([, note]) => note).map(([k, note]) => { const [pi, si] = k.split('-').map(Number); return { step: stepKey(pi, si), note } })
    }))
  } catch {}
}
watch([answers, overall, taskNotes, processNotes], () => { sent = false; saveDraft() }, { deep: true })

const isAnswered = (d: DecisionWithOptions): boolean => {
  const a = answers[d.number] || { choice: '', note: '' }
  return Boolean(a.choice || (a.note || '').trim())
}
const answeredCount = computed(() => decisions.filter(isAnswered).length)
const taskNoteCount = computed(() => Object.values(taskNotes).filter(n => (n || '').trim()).length)
const processNoteCount = computed(() => Object.values(processNotes).filter(n => (n || '').trim()).length)
const noteCount = computed(() => taskNoteCount.value + processNoteCount.value)
const progressText = computed(() => {
  const parts = []
  if (decisions.length) parts.push(fill(L.progress, { answered: answeredCount.value, total: decisions.length }))
  if (taskNoteCount.value) parts.push(fill(L.taskNoteCount, { n: taskNoteCount.value }))
  if (processNoteCount.value) parts.push(fill(L.processNoteCount, { n: processNoteCount.value }))
  return parts.join(' · ')
})
const hasTray = tasks.length > 0 || processes.length > 0 || decisions.length > 0
const hasInput = computed(() => noteCount.value > 0 || Boolean(overall.value.trim()))

const answerText = computed(() => buildAnswerText({ data, decisions, answers, overall: overall.value, taskNotes, processNotes, L }))

const copyLabel = computed(() => decisions.length ? L.copy : L.copyReply)

const copyState = ref('')
const sheet = ref<InstanceType<typeof AnswerSheet> | null>(null)
let resetTimer: ReturnType<typeof setTimeout> | undefined
async function copyAnswers (): Promise<void> {
  const ok = await copyText(answerText.value)
  copyState.value = ok ? 'copied' : 'failed'
  if (ok) { sent = true; saveDraft() }
  if (!ok) sheet.value?.select()
  clearTimeout(resetTimer)
  if (ok) resetTimer = setTimeout(() => { copyState.value = '' }, 2000)
}

const jump = (number: number | 'sheet'): void => {
  const targetEl = document.getElementById(number === 'sheet' ? 'answer-sheet' : 'decision-' + number)
  if (targetEl) targetEl.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
}

onMounted(() => { ready.value = true })
</script>
