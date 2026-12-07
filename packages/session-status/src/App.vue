<template>
  <div id="status-page" class="min-h-dvh bg-page text-[15px] leading-relaxed text-ink" :data-ready="ready">
    <div class="gutter mx-auto flex max-w-5xl flex-col gap-10 py-8 md:py-14" :class="hasTray ? 'pb-28' : ''">

      <header class="flex flex-col gap-5">
        <p class="font-mono text-xs uppercase tracking-[0.14em] text-muted">
          <span>{{ L.pageKind }}</span><template v-if="data.asOf"><span aria-hidden="true"> · </span><span>{{ fill(L.asOf, { asOf: data.asOf }) }}</span></template>
        </p>
        <h1 class="text-3xl font-bold leading-tight tracking-tight [text-wrap:balance] md:text-4xl">{{ data.title }}</h1>
        <div v-if="tasks.length" class="flex flex-col gap-3">
          <div class="flex h-2.5 w-full overflow-hidden rounded-full bg-sunk" role="img" :aria-label="summaryLabel">
            <div v-for="s in summary" :key="s.key" class="h-full" :class="TONES[s.tone].bar" :style="{ flexGrow: s.count }"></div>
          </div>
          <ul class="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            <li v-for="s in summary" :key="s.key" class="flex items-center gap-1.5"><span>{{ s.emoji }}</span><span>{{ s.label }}</span><span class="font-mono font-medium text-ink">{{ s.count }}</span></li>
          </ul>
        </div>
      </header>

      <Extras place="start" :sections="extras.start" />

      <section v-if="data.goal" class="flex flex-col gap-3" aria-labelledby="h-goal">
        <h2 id="h-goal" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted"><div><Icon :node="target" :size="16" /></div><span>{{ L.goal }}</span></h2>
        <div class="max-w-[65ch] text-lg leading-relaxed"><RichText :text="data.goal" /></div>
      </section>

      <Extras place="goal" :sections="extras.goal" />

      <section v-if="data.instruction" class="flex flex-col gap-3" aria-labelledby="h-instruction">
        <h2 id="h-instruction" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted"><div><Icon :node="cornerDownRight" :size="16" /></div><span>{{ L.instruction }}</span></h2>
        <div class="max-w-[65ch] border-l-4 border-accent pl-4"><RichText :text="data.instruction" /></div>
      </section>

      <Extras place="instruction" :sections="extras.instruction" />

      <section v-if="data.status" class="flex flex-col gap-3" aria-labelledby="h-status">
        <h2 id="h-status" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted"><div><Icon :node="activity" :size="16" /></div><span>{{ L.status }}</span></h2>
        <Status :status="data.status" :L="L" />
      </section>

      <Extras place="status" :sections="extras.status" />

      <section v-if="processes.length" class="flex flex-col gap-3" aria-labelledby="h-processes">
        <h2 id="h-processes" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted"><div><Icon :node="workflow" :size="16" /></div><span>{{ L.processes }}</span></h2>
        <Processes :processes="processes" :L="L" :notes="processNotes" />
      </section>

      <Extras place="processes" :sections="extras.processes" />

      <section v-if="tasks.length" class="flex flex-col gap-3" aria-labelledby="h-tasks">
        <h2 id="h-tasks" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted"><div><Icon :node="listChecks" :size="16" /></div><span>{{ L.tasks }}</span></h2>
        <TaskTable :tasks="tasks" :L="L" :notes="taskNotes" @jump="jump" />
      </section>

      <Extras place="tasks" :sections="extras.tasks" />

      <section v-if="decisions.length" class="flex flex-col gap-5" aria-labelledby="h-decisions">
        <h2 id="h-decisions" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-decision"><div><Icon :node="flag" :size="16" /></div><span>{{ L.decisions }}</span></h2>

        <Decisions :decisions="decisions" :L="L" :answers="answers" />

      </section>

      <Extras place="decisions" :sections="extras.decisions" />

      <section v-if="hasTray && (decisions.length || hasInput)" id="answer-sheet" class="flex scroll-mt-6 flex-col gap-2 rounded-2xl border border-dashed border-line bg-sunk p-5 md:p-7" aria-labelledby="answer-text-label">
        <label id="answer-text-label" for="answer-text" class="text-sm font-medium">{{ L.previewLabel }}</label>
        <textarea id="answer-text" ref="answerBox" readonly :value="answerText" :rows="Math.min(18, answerText.split('\n').length + 1)" class="w-full resize-y rounded-xl border border-line bg-panel px-3 py-2 font-mono text-base leading-relaxed md:text-[13px] focus-visible:outline-2 focus-visible:outline-accent" @focus="onAnswerFocus"></textarea>
        <p v-if="copyState === 'failed'" class="text-sm text-problem" role="status">{{ L.copyFailed }}</p>
      </section>
    </div>

    <div v-if="hasTray" class="tray fixed inset-x-0 bottom-0 z-20 border-t border-line bg-panel/95 backdrop-blur" :class="trayOpen ? 'is-open' : ''">
      <div class="gutter mx-auto flex max-w-5xl items-end gap-2 py-2.5 md:gap-3 md:py-3">
        <div v-if="decisions.length || noteCount" class="hidden h-10 shrink-0 items-center gap-3 md:flex">
          <div v-if="decisions.length" class="flex gap-1" aria-hidden="true">
            <button v-for="d in decisions" :key="d.number" type="button" tabindex="-1" class="size-2.5 cursor-pointer rounded-full" :class="isAnswered(d) ? 'bg-accent' : 'bg-line'" @click="jump(d.number)"></button>
          </div>
          <span class="text-sm whitespace-nowrap text-muted">{{ progressText }}</span>
        </div>
        <label for="overall" class="sr-only">{{ L.overallLabel }}</label>
        <textarea id="overall" v-model="overall" class="tray-input min-w-0 flex-1 resize-none rounded-xl border border-line bg-page px-3 py-2 text-base md:text-sm focus-visible:outline-2 focus-visible:outline-accent" :placeholder="L.overallPlaceholder" @focus="trayOpen = true" @blur="trayOpen = false"></textarea>
        <span v-if="decisions.length || noteCount" class="flex h-10 shrink-0 items-center gap-1.5 font-mono text-xs text-muted md:hidden" :aria-label="progressText">
          <span v-if="decisions.length">{{ answeredCount }}/{{ decisions.length }}</span>
          <span v-if="noteCount" class="flex items-center gap-0.5"><Icon :node="messageText" :size="12" />{{ noteCount }}</span>
        </span>
        <button type="button" class="flex size-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-accent text-sm font-medium text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:w-auto md:px-4" :aria-label="copyState === 'copied' ? L.copied : copyLabel" @click="copyAnswers">
          <div><Icon v-if="copyState === 'copied'" :node="check" :size="16" /><Icon v-else :node="copy" :size="16" /></div>
          <span class="hidden md:inline">{{ copyState === 'copied' ? L.copied : copyLabel }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch, onMounted } from 'vue'
import { fill } from './blocks.ts'
import { TONES, mapTask, summarize } from './states.ts'
import { buildAnswerText } from './answer.ts'
import { copyText } from './copy.ts'
import RichText from './RichText.vue'
import TaskTable from './TaskTable.vue'
import Decisions from './Decisions.vue'
import Status from './Status.vue'
import Processes from './Processes.vue'
import Extras from './Extras.vue'
import Icon from './Icon.vue'
import type { Answers, DecisionWithOptions, ExtraSection, ExtraSlot, ProcessNotes, Report, TaskNotes } from './types.ts'

import activity from 'lucide/dist/esm/icons/activity.mjs'
import check from 'lucide/dist/esm/icons/check.mjs'
import copy from 'lucide/dist/esm/icons/copy.mjs'
import cornerDownRight from 'lucide/dist/esm/icons/corner-down-right.mjs'
import flag from 'lucide/dist/esm/icons/flag.mjs'
import listChecks from 'lucide/dist/esm/icons/list-checks.mjs'
import target from 'lucide/dist/esm/icons/target.mjs'
import messageText from 'lucide/dist/esm/icons/message-square-text.mjs'
import workflow from 'lucide/dist/esm/icons/workflow.mjs'

const props = withDefaults(defineProps<{ data?: Report; L?: Record<string, string> }>(), {
  data: () => ({ title: '' }),
  L: () => ({})
})

const data = props.data
const L = props.L
const ready = ref(false)

const tasks = (data.tasks || []).map(t => mapTask(t, L))

const summary = computed(() => summarize(tasks))
const summaryLabel = computed(() => summary.value.map(s => `${s.label} ${s.count}`).join(', '))

const decisions = (data.decisions || []).map(d => ({ ...d, options: d.options || [] })) as DecisionWithOptions[]
const answers = reactive(Object.fromEntries(decisions.map(d => [d.number, { choice: '', note: '' }]))) as Answers
const overall = ref('')
const taskNotes = reactive<TaskNotes>({})
const processes = data.processes || []
const processNotes = reactive<ProcessNotes>({})

// The agent's own sections, each placed after the fixed section it names, in the order of the report.
const SLOTS: ExtraSlot[] = ['start', 'goal', 'instruction', 'status', 'processes', 'tasks', 'decisions']
const extras = Object.fromEntries(SLOTS.map(slot => [slot, (data.sections || []).filter(x => x.after === slot)])) as Record<ExtraSlot, ExtraSection[]>

const draftKey = 'session-status:' + (data.title || '') + ':' + (data.asOf || '')
try {
  const saved = JSON.parse(localStorage.getItem(draftKey) || 'null')
  if (saved) {
    for (const d of decisions) {
      const a = saved.answers && saved.answers[d.number]
      if (!a) continue
      if (d.options.some(o => o.letter === a.choice)) answers[d.number].choice = a.choice
      if (typeof a.note === 'string') answers[d.number].note = a.note
    }
    if (typeof saved.overall === 'string') overall.value = saved.overall
    if (saved.taskNotes && typeof saved.taskNotes === 'object') {
      for (const [i, note] of Object.entries(saved.taskNotes)) if (typeof note === 'string' && Number(i) < tasks.length) taskNotes[Number(i)] = note
    }
    if (saved.processNotes && typeof saved.processNotes === 'object') {
      for (const [k, note] of Object.entries(saved.processNotes)) {
        const [pi, si] = k.split('-').map(Number)
        if (typeof note === 'string' && processes[pi] && processes[pi].steps[si]) processNotes[k] = note
      }
    }
  }
} catch {}
watch([answers, overall, taskNotes, processNotes], () => {
  try { localStorage.setItem(draftKey, JSON.stringify({ answers, overall: overall.value, taskNotes, processNotes })) } catch {}
}, { deep: true })

const isAnswered = (d: DecisionWithOptions): boolean => {
  const a = answers[d.number] || { choice: '', note: '' }
  return Boolean(a.choice || (a.note || '').trim())
}
const clearAnswer = (d: DecisionWithOptions): void => { if (answers[d.number]) { answers[d.number].choice = ''; answers[d.number].note = '' } }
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

// The message box grows while it has focus and returns to one line when focus leaves it.
const trayOpen = ref(false)
const copyLabel = computed(() => decisions.length ? L.copy : L.copyReply)


const copyState = ref('')
const answerBox = ref<HTMLTextAreaElement | null>(null)
const onAnswerFocus = (event: FocusEvent): void => {
  const target = event.target as HTMLTextAreaElement
  target.select()
}
let resetTimer: ReturnType<typeof setTimeout> | undefined
async function copyAnswers (): Promise<void> {
  const ok = await copyText(answerText.value)
  copyState.value = ok ? 'copied' : 'failed'
  if (!ok && answerBox.value) answerBox.value.select()
  clearTimeout(resetTimer)
  if (ok) resetTimer = setTimeout(() => { copyState.value = '' }, 2000)
}

const jump = (number: number | 'sheet'): void => {
  const targetEl = document.getElementById(number === 'sheet' ? 'answer-sheet' : 'decision-' + number)
  if (targetEl) targetEl.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
}

onMounted(() => { ready.value = true })
</script>
