<template>
  <div id="status-page" class="min-h-dvh bg-page text-[15px] leading-relaxed text-ink" :data-ready="ready">
    <div class="gutter mx-auto flex max-w-5xl flex-col gap-10 py-8 md:py-14" :class="decisions.length ? 'pb-28' : ''">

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

      <section v-if="data.goal" class="flex flex-col gap-3" aria-labelledby="h-goal">
        <h2 id="h-goal" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted"><div><Icon :node="target" :size="16" /></div><span>{{ L.goal }}</span></h2>
        <div class="max-w-[65ch] text-lg leading-relaxed"><RichText :text="data.goal" /></div>
      </section>

      <section v-if="data.instruction" class="flex flex-col gap-3" aria-labelledby="h-instruction">
        <h2 id="h-instruction" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted"><div><Icon :node="cornerDownRight" :size="16" /></div><span>{{ L.instruction }}</span></h2>
        <div class="max-w-[65ch] border-l-4 border-accent pl-4"><RichText :text="data.instruction" /></div>
      </section>

      <section v-if="tasks.length" class="flex flex-col gap-3" aria-labelledby="h-tasks">
        <h2 id="h-tasks" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted"><div><Icon :node="listChecks" :size="16" /></div><span>{{ L.tasks }}</span></h2>
        <TaskTable :tasks="tasks" :L="L" @jump="jump" />
      </section>

      <section v-if="data.status" class="flex flex-col gap-3" aria-labelledby="h-status">
        <h2 id="h-status" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted"><div><Icon :node="activity" :size="16" /></div><span>{{ L.status }}</span></h2>
        <div class="max-w-[65ch]"><RichText :text="data.status" /></div>
      </section>

      <section v-if="decisions.length" class="flex flex-col gap-5" aria-labelledby="h-decisions">
        <h2 id="h-decisions" class="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-decision"><div><Icon :node="flag" :size="16" /></div><span>{{ L.decisions }}</span></h2>

        <Decisions :decisions="decisions" :L="L" :answers="answers" />

        <div id="answer-sheet" class="flex scroll-mt-6 flex-col gap-4 rounded-2xl border border-dashed border-line bg-sunk p-5 md:p-7">
          <div class="flex flex-col gap-2">
            <label for="overall" class="text-sm font-medium">{{ L.overallLabel }}</label>
            <textarea id="overall" v-model="overall" rows="2" class="w-full resize-y rounded-xl border border-line bg-page px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-accent" :placeholder="L.overallPlaceholder"></textarea>
          </div>
          <div class="flex flex-col gap-2">
            <label for="answer-text" class="text-sm font-medium">{{ L.previewLabel }}</label>
            <textarea id="answer-text" ref="answerBox" readonly :value="answerText" :rows="Math.min(18, answerText.split('\n').length + 1)" class="w-full resize-y rounded-xl border border-line bg-panel px-3 py-2 font-mono text-[13px] leading-relaxed focus-visible:outline-2 focus-visible:outline-accent" @focus="$event.target.select()"></textarea>
            <p v-if="copyState === 'failed'" class="text-sm text-problem" role="status">{{ L.copyFailed }}</p>
          </div>
        </div>
      </section>
    </div>

    <div v-if="decisions.length" class="tray fixed inset-x-0 bottom-0 z-20 border-t border-line bg-panel/95 backdrop-blur">
      <div class="gutter mx-auto flex max-w-5xl items-center gap-3 py-3">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <div class="flex gap-1" aria-hidden="true">
            <button v-for="d in decisions" :key="d.number" type="button" tabindex="-1" class="size-2.5 cursor-pointer rounded-full" :class="isAnswered(d) ? 'bg-accent' : 'bg-line'" @click="jump(d.number)"></button>
          </div>
          <span class="truncate text-sm text-muted">{{ progressText }}</span>
        </div>
        <button type="button" class="flex cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" @click="copyAnswers">
          <div><Icon v-if="copyState === 'copied'" :node="check" :size="16" /><Icon v-else :node="copy" :size="16" /></div>
          <span>{{ copyState === 'copied' ? L.copied : L.copy }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, reactive, watch, onMounted } from 'vue'
import { fill } from './blocks.js'
import { STATES, TONES, mapTask, summarize } from './states.js'
import { buildAnswerText } from './answer.js'
import { copyText } from './copy.js'
import RichText from './RichText.vue'
import StateChip from './StateChip.vue'
import TaskTable from './TaskTable.vue'
import Decisions from './Decisions.vue'
import Icon from './Icon.vue'

import activity from 'lucide/dist/esm/icons/activity.mjs'
import check from 'lucide/dist/esm/icons/check.mjs'
import copy from 'lucide/dist/esm/icons/copy.mjs'
import cornerDownRight from 'lucide/dist/esm/icons/corner-down-right.mjs'
import flag from 'lucide/dist/esm/icons/flag.mjs'
import listChecks from 'lucide/dist/esm/icons/list-checks.mjs'
import target from 'lucide/dist/esm/icons/target.mjs'

export default {
  name: 'App',
  components: { RichText, StateChip, TaskTable, Decisions, Icon },
  props: {
    data: { type: Object, default: () => ({}) },
    L: { type: Object, default: () => ({}) }
  },
  setup (props) {
    const data = props.data || { title: '', tasks: [], decisions: [] }
    const L = props.L || {}
    const ready = ref(false)

    const tasks = (data.tasks || []).map(t => mapTask(t, L))

    const summary = computed(() => summarize(tasks))
    const summaryLabel = computed(() => summary.value.map(s => `${s.label} ${s.count}`).join(', '))

    const decisions = (data.decisions || []).map(d => ({ ...d, options: d.options || [] }))
    const answers = reactive(Object.fromEntries(decisions.map(d => [d.number, { choice: '', note: '' }])))
    const overall = ref('')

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
      }
    } catch {}
    watch([answers, overall], () => {
      try { localStorage.setItem(draftKey, JSON.stringify({ answers, overall: overall.value })) } catch {}
    }, { deep: true })

    const isAnswered = d => {
      const a = answers[d.number] || { choice: '', note: '' }
      return Boolean(a.choice || (a.note || '').trim())
    }
    const clearAnswer = d => { if (answers[d.number]) { answers[d.number].choice = ''; answers[d.number].note = '' } }
    const answeredCount = computed(() => decisions.filter(isAnswered).length)
    const progressText = computed(() => fill(L.progress, { answered: answeredCount.value, total: decisions.length }))

    const answerText = computed(() => buildAnswerText({ data, decisions, answers, overall: overall.value, L }))

    const copyState = ref('')
    const answerBox = ref(null)
    let resetTimer = 0
    async function copyAnswers () {
      const ok = await copyText(answerText.value)
      copyState.value = ok ? 'copied' : 'failed'
      if (!ok && answerBox.value) answerBox.value.select()
      clearTimeout(resetTimer)
      if (ok) resetTimer = setTimeout(() => { copyState.value = '' }, 2000)
    }

    const jump = number => {
      const targetEl = document.getElementById(number === 'sheet' ? 'answer-sheet' : 'decision-' + number)
      if (targetEl) targetEl.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    }

    onMounted(() => { ready.value = true })

    return { data, L, fill, ready, tasks, summary, summaryLabel, TONES, decisions, answers, overall, isAnswered, clearAnswer, progressText, answerText, copyState, answerBox, copyAnswers, jump, activity, check, copy, cornerDownRight, flag, listChecks, target }
  }
}
</script>
