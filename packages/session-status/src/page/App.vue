<template>
  <div id="status-page" class="min-h-dvh bg-page text-[15px] leading-relaxed text-ink" :data-ready="ready">
    <div class="gutter mx-auto flex max-w-5xl flex-col gap-10 pt-8 md:pt-14" :class="hasTray ? 'pb-[var(--wk-tray-height,6.5rem)]' : 'pb-8 md:pb-14'">
      <PageHeader :title="data.title" :as-of="data.asOf" :tasks="headerTasks" :decisions="headerDecisions" :L="L" />
      <template v-for="entry in entries" :key="entry.id">
        <PageSection :entry="entry" />
      </template>
      <AnswerSheet v-if="hasTray" ref="sheet" :text="answerText" :open="sheetOpen" :count-text="answerCountText" :failed="copyState === 'failed'" :L="L" @toggle="sheetOpen = $event" />
    </div>

    <ReplyTray v-if="hasTray" v-model="overall" :copy-label="copyLabel" :copied="copyState === 'copied'" :count-text="answerCountText" :notices="trayNotices" :L="L" @copy="copyAnswers" />
  </div>
</template>

<script setup lang="ts">
import { Fragment, computed, h, nextTick, onBeforeUnmount, ref } from 'vue'
import type { FunctionalComponent, VNode } from 'vue'
import { answerCountText as countLine, answerKeys, buildAnswerText, countAnswerItems, dropSentMessages, recordSentInstructions, recordSentMessages } from '../answers/answer.ts'
import { jumpToId } from './jump.ts'
import { collectDeadlines } from '../lib/deadlines.ts'
import { copyAndRecord } from '../answers/copy.ts'
import { effortAnchor } from '../lib/states.ts'
import { decisionId, decisionKey, getStore, messageKey } from '../answers/store.ts'
import AnswerSheet from '../answers/AnswerSheet.vue'
import Effort from './Effort.vue'
import EffortsIndex from './EffortsIndex.vue'
import PageHeader from './PageHeader.vue'
import ReplyTray from '../answers/ReplyTray.vue'
import { reportPlaces } from '../answers/comments.ts'
import type { ReportTask, SectionData, StatusReport } from '../lib/types.ts'
import { countOf, foldedSection, sectionBody, sectionEntries } from '../sections/render.ts'
import type { SectionEntry } from '../sections/render.ts'

// The status page: the report's sections in the order the report gives them. The `efforts` section draws every effort
// between two rules (I-20). The answers, messages and instructions live in the shared store, which the parts write to;
// this page reads them to build the answer text and the numbers on the tray (D-4, D-14).
const props = withDefaults(defineProps<{
  data?: StatusReport
  L?: Record<string, string>
  // A YYYY-MM-DD day, for tests and previews.
  today?: string
}>(), {
  data: () => ({ schemaVersion: 3, title: '', efforts: [], sections: [] }),
  L: () => ({}),
  today: ''
})

const data = props.data
const L = props.L
const efforts = data.efforts || []
const sections = data.sections || []
const ready = ref(false)

const store = getStore({ labels: L, pageId: data.pageId })
const version = ref(0)
const stopStore = store.subscribe(() => { version.value++ })
onBeforeUnmount(stopStore)

// Read the saved state back as soon as the page opens. Only the keys this page holds are kept (I-35). An instruction
// that was sent in another state than the effort's state now is dropped by reading it.
// Messages copied before the agent updated the page have reached the agent, so they are cleared. The artifact database
// can restore saved state after the load, so the check runs again once it settles.
function settle (): void {
  for (const effort of efforts) store.activeInstruction(effort.id, effort.state)
  dropSentMessages(data, store)
  version.value++
  ready.value = true
}
store.load(answerKeys(data)).then(settle, settle)
store.whenDbSettled().then(() => { dropSentMessages(data, store) }, () => {})

const headerTasks: ReportTask[] = []
const headerDecisions: { key: string; number: number; question: string; effort: string }[] = []
const effortLabel = new Map(efforts.map(effort => [effort.id as string, [effort.emoji, effort.name].filter(Boolean).join(' ')]))
let hasItems = efforts.length > 0
const scoped = [
  ...sections.map(section => ({ section, scope: null as string | null })),
  ...efforts.flatMap(effort => (effort.sections || []).map(section => ({ section, scope: effort.id as string | null })))
]
for (const { section, scope } of scoped) {
  if (section.type === 'tasks') {
    hasItems = true
    for (const task of section.tasks) headerTasks.push({ task: task.task, state: task.state, decision: task.decision })
  }
  if (section.type === 'processes') hasItems = true
  if (section.type === 'decisions') {
    hasItems = true
    for (const decision of section.decisions) headerDecisions.push({ key: decisionKey(scope, decisionId(decision)), number: decision.number, question: decision.question, effort: scope ? effortLabel.get(scope) || '' : '' })
  }
}
// The tray carries the answers back, so it shows whenever the page has anything the reader can answer or write a message on.
const hasTray = hasItems || reportPlaces({ sections, efforts }).length > 0

const overall = computed<string>({
  get () {
    void version.value
    const value = store.get(messageKey(null, 'page'))
    return typeof value === 'string' ? value : ''
  },
  set (text) { store.set(messageKey(null, 'page'), text) }
})

const answerText = computed(() => { void version.value; return buildAnswerText({ data, store, L }) })
const answerCountText = computed(() => {
  void version.value
  return countLine(L, countAnswerItems(data, store))
})
const trayNotices = computed(() => {
  void version.value
  return store.notices.map(notice => notice === 'storage-unavailable' ? L.storeUnavailable : L.storeDiscardedAnswers).filter(Boolean) as string[]
})
const copyLabel = computed(() => headerDecisions.length ? L.copy : L.copyReply)

const sheetOpen = ref(false)
const copyState = ref('')
const sheet = ref<InstanceType<typeof AnswerSheet> | null>(null)
let resetTimer: ReturnType<typeof setTimeout> | undefined

const jumpToDecision = (number: number): void => jumpToId('decision-' + number)
const jumpToEffort = (effortId: string): void => jumpToId(effortAnchor(effortId))

async function copyAnswers (): Promise<void> {
  // Clearing the state first lets a repeated copy show and announce its result again.
  copyState.value = ''
  const ok = await copyAndRecord(answerText.value, () => { recordSentInstructions(data, store); recordSentMessages(data, store) })
  copyState.value = ok ? 'copied' : 'failed'
  if (!ok) { sheetOpen.value = true; await nextTick(); sheet.value?.select() }
  clearTimeout(resetTimer)
  if (ok) resetTimer = setTimeout(() => { copyState.value = '' }, 2000)
}

// Each page section gets the id of its heading; the first deadline section's id is also the one "n more" in an
// effort's heading links to.
const entries = computed<SectionEntry[]>(() => sectionEntries(sections))

// The items of the page's deadline sections: those that name an effort count in that effort's deadlines (I-30).
const pageDeadlines = sections.flatMap(section => section.type === 'deadlines' ? section.items : [])
const pageDeadlinesId = computed(() => entries.value.find(entry => entry.section.type === 'deadlines')?.id ?? 'h-deadlines')

const sectionContext = { L, scope: null, today: props.today, efforts, answer: true, onJumpToDecision: jumpToDecision }

// The number on a folded section's summary. The page's deadlines also count the efforts' deadlines when the section
// lists none of its own, and the efforts count themselves.
function pageCount (section: SectionData): number | undefined {
  if (section.type === 'deadlines') return collectDeadlines(section.items, section.items.length ? [] : efforts).length
  if (section.type === 'efforts' || section.type === 'effortsIndex') return efforts.length || undefined
  return countOf(section)
}

// The rules around the efforts carry words, so that the reader sees where the efforts start and what follows them.
const divider = (place: string, text: string): VNode => h('div', { class: 'wk-divider', role: 'separator', 'aria-label': text || undefined, 'data-efforts-divider': place }, text)

function body (entry: SectionEntry, hideHeading: boolean): VNode | null {
  const { section, id } = entry
  if (section.type === 'effortsIndex') return h(EffortsIndex, { id, hideHeading, L, heading: section.heading, efforts, today: props.today, pageDeadlines, pageDeadlinesId: pageDeadlinesId.value, onJump: jumpToEffort })
  if (section.type === 'efforts') {
    if (!efforts.length) return null
    const isLast = sections[sections.length - 1] === section
    return h(Fragment, null, [
      divider('before', L.effortsBefore || ''),
      ...efforts.map((effort, index) => h(Effort, { key: effort.id, effort, index, total: efforts.length, L, today: props.today, pageDeadlines, pageDeadlinesId: pageDeadlinesId.value })),
      divider('after', isLast ? '' : (L.effortsAfter || ''))
    ]) as unknown as VNode
  }
  return sectionBody(entry, hideHeading, sectionContext)
}

const PageSection: FunctionalComponent<{ entry: SectionEntry }> = ({ entry }) => foldedSection(entry, pageCount(entry.section), L, hideHeading => body(entry, hideHeading))
PageSection.props = ['entry']
</script>
