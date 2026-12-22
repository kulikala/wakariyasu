<template>
  <div id="status-page" class="min-h-dvh bg-page text-[15px] leading-relaxed text-ink" :data-ready="ready">
    <div class="gutter mx-auto flex max-w-5xl flex-col gap-10 pt-8 md:pt-14" :class="model.hasTray ? 'pb-[var(--wk-tray-height,6.5rem)]' : 'pb-8 md:pb-14'">
      <PageHeader :title="data.title" :as-of="data.asOf" :tasks="model.tasks" :decisions="model.decisions" :L="L" />
      <template v-for="entry in entries" :key="entry.id">
        <PageSection :entry="entry" />
      </template>
      <AnswerSheet v-if="model.hasTray" ref="sheet" :text="copyText" :open="sheetOpen" :count-text="answerCountText" :failed="copyState === 'failed'" :L="L" @toggle="sheetOpen = $event" />
    </div>

    <ReplyTray v-if="model.hasTray" v-model="overall" :copy-label="copyLabel" :copied="copyState === 'copied'" :count-text="answerCountText" :notices="trayNotices" :send-notice="sendNotice" :send-notice-done="sendState === 'received' || sendState === 'done'" :L="L" :send-mode="sendMode" :sending="sendState === 'sending'" :sent="sendState === 'waiting' || sendState === 'received'" @copy="copyAnswers" @send="sendAnswers">
      <template #exchange="{ count }"><TrayExchange :keys="[PAGE_MESSAGE_KEY]" :shown="shownKeys" :labels="model.places" :L="L" :aside="count" /></template>
    </ReplyTray>
  </div>
</template>

<script setup lang="ts">
import { Fragment, computed, h, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { FunctionalComponent, VNode } from 'vue'
import { PAGE_MESSAGE_KEY, answerCountText as countLine, answerKeys, buildAnswerText, clearSentMessages, countAnswerItems, dropSentMessages, captureSent, sentMessages, sentRequest } from '../answers/answer.ts'
import { jumpToId } from './jump.ts'
import { collectDeadlines } from '../lib/deadlines.ts'
import { copyAndRecord } from '../answers/copy.ts'
import { sendSession } from '../answers/sendSession.ts'
import { reportPath } from './live.ts'
import { fill } from '../lib/blocks.ts'
import { pageModel } from './model.ts'
import { effortAnchor } from '../lib/states.ts'
import { getStore, messageKey } from '../answers/store.ts'
import AnswerSheet from '../answers/AnswerSheet.vue'
import Effort from './Effort.vue'
import EffortsIndex from './EffortsIndex.vue'
import PageHeader from './PageHeader.vue'
import ReplyTray from '../answers/ReplyTray.vue'
import TrayExchange from '../answers/TrayExchange.vue'
import type { SectionData, StatusReport } from '../lib/types.ts'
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
  // Whether the report is the latest one; false while a later one may still arrive from the database.
  current?: boolean
  // The address of the artifact that holds the page, for the copied text.
  artifact?: string
}>(), {
  data: () => ({ schemaVersion: 3, title: '', efforts: [], sections: [] }),
  L: () => ({}),
  today: '',
  current: true,
  artifact: ''
})

const model = computed(() => pageModel(props.data, props.L))
const shownKeys = computed(() => new Set(Object.keys(model.value.places)))
const ready = ref(false)

const store = getStore({ labels: props.L, pageId: props.data.pageId })
const version = ref(0)
const stopStore = store.subscribe(() => { version.value++ })
onBeforeUnmount(stopStore)

// Read the saved state back as soon as the page opens. Only the keys of the latest report are kept (I-35). An instruction
// that was sent in another state than the effort's state now is dropped by reading it.
// Messages copied before the agent updated the page have reached the agent, so they are cleared. The artifact database
// can restore saved state after the load, so the check runs again once it settles. None of this runs while the page may
// still show an older report, which would drop what the reader wrote on the latest one.
function settle (): void {
  if (props.current) {
    for (const effort of model.value.efforts) store.activeInstruction(effort.id, effort.state)
    dropSentMessages(props.data, store)
  }
  version.value++
  ready.value = true
}
store.load(answerKeys(props.data), { provisional: !props.current }).then(settle, settle).then(() => store.whenDbSettled()).then(settle, settle)
watch([() => props.data, () => props.current], () => {
  if (props.current) store.follow(answerKeys(props.data)).then(settle, settle)
})

const overall = computed<string>({
  get () {
    void version.value
    const value = store.get(messageKey(null, 'page'))
    return typeof value === 'string' ? value : ''
  },
  set (text) { store.set(messageKey(null, 'page'), text) }
})

const answerText = computed(() => { void version.value; return buildAnswerText({ data: props.data, store, L: props.L }) })
const answerCountText = computed(() => {
  void version.value
  return countLine(props.L, countAnswerItems(props.data, store))
})
const trayNotices = computed(() => {
  void version.value
  const notices = store.notices.map(notice => notice === 'storage-unavailable' ? props.L.storeUnavailable : props.L.storeDiscardedAnswers)
  if (sendState.value === 'failed') notices.push(session.reason.value ? fill(props.L.sendSessionFailed || '', { reason: session.reason.value }) : props.L.sendFailed)
  if (sendState.value === 'unconfirmed') notices.push(props.L.sendUnconfirmed)
  if (session.channel.value && !session.channel.value.owner) notices.push(props.L.sendNotOwner)
  return notices.filter(Boolean) as string[]
})
// Waiting for the session and its receipt are not problems, so the tray shows them apart from the notices.
const sendNotice = computed(() => {
  if (sendState.value === 'waiting') return props.L.sendWaiting || ''
  if (sendState.value === 'received') return props.L.sendReceived || ''
  if (sendState.value === 'done') return (currentAnswered.value ? props.L.sendAnswered : props.L.sendDone) || ''
  return ''
})
const copyLabel = computed(() => model.value.decisions.length ? props.L.copy : props.L.copyReply)

const sheetOpen = ref(false)
const copyState = ref('')
const sheet = ref<InstanceType<typeof AnswerSheet> | null>(null)
let resetTimer: ReturnType<typeof setTimeout> | undefined

const jumpToDecision = (number: number): void => jumpToId('decision-' + number)
const jumpToEffort = (effortId: string): void => jumpToId(effortAnchor(effortId))

// What the copied text adds after the answers, so that a session that never saw the page knows where to record its
// result: in the database at the database level, or in the report JSON where the page has no database. A viewer who
// is not the owner is told to send the text to the owner.
const copyFooter = ref('')
const copyText = computed(() => answerText.value + copyFooter.value)

function footerFor (text: string): string {
  const c = session.channel.value
  if (c && !c.owner) return '\n\n---\n' + (props.L.copyApplyOwner || '')
  const request = session.copyRequest(text, sentMessages(props.data, store, props.L))
  if (!request) return '\n\n---\n' + (props.L.copyApplyFile || '')
  const report = props.data.pageId ? reportPath(props.data.pageId) : ''
  const artifact = props.artifact
  const facts = { ...(artifact ? { artifact } : {}), viewer: c?.viewer || '', page: props.data.pageId || '', request: request.id, revision: request.revision, requests: request.requestsPath, status: request.statusPath, report }
  const where = artifact ? fill(props.L.copyArtifact || '', { artifact }) + '\n\n' : ''
  return '\n\n---\n' + where + fill(props.L.copyApplyDatabase || '', { id: request.id, revision: request.revision, status: request.statusPath, report }) +
    '\n\n```json\n' + JSON.stringify(facts, null, 2) + '\n```'
}

async function copyAnswers (): Promise<void> {
  // Clearing the state first lets a repeated copy show and announce its result again.
  copyState.value = ''
  copyFooter.value = footerFor(answerText.value)
  const record = captureSent(props.data, store)
  const ok = await copyAndRecord(copyText.value, () => record(session.currentId.value))
  copyState.value = ok ? 'copied' : 'failed'
  if (!ok) { sheetOpen.value = true; await nextTick(); sheet.value?.select() }
  clearTimeout(resetTimer)
  if (ok) resetTimer = setTimeout(() => { copyState.value = '' }, 2000)
}

// On an artifact host with comments and the per-user database, the tray sends the answers to the session in place of
// copying them, while a session can receive them; otherwise, and after a send fails, it copies. The page asks again
// when it comes back into view and before each send. The send state belongs to the open page (sendSession.ts).
const session = sendSession(store.name)
const sendState = computed(() => session.state.value ?? '')
const sendMode = computed(() => session.level.value === 'session')
// Whether the session answered the messages of the request the page sent last.
const currentAnswered = computed(() => {
  const id = session.currentId.value
  return Boolean(id && session.statuses.value[id]?.answers?.length)
})
// Once the session has the request the messages went with, they leave their fields: they show beside the session's
// answers instead. The statuses decide, so that a page opened again after sending clears them too.
watch(() => session.statuses.value, statuses => {
  const id = sentRequest(store)
  if (!id || !statuses?.[id]) return
  clearSentMessages(store)
  version.value++
}, { immediate: true })
void session.refresh()
const onVisible = (): void => { if (globalThis.document?.visibilityState === 'visible') void session.refresh() }
globalThis.document?.addEventListener('visibilitychange', onVisible)
onBeforeUnmount(() => globalThis.document?.removeEventListener('visibilitychange', onVisible))

async function sendAnswers (): Promise<void> {
  const at = globalThis.document?.querySelector('#status-page header') ?? globalThis.document?.getElementById('status-page')
  if (!at) return
  const record = captureSent(props.data, store)
  await session.send(answerText.value, at, {
    onUnavailable: copyAnswers,
    onSent: () => record(session.currentId.value)
  }, sentMessages(props.data, store, props.L))
}

// Each page section gets the id of its heading; the first deadline section's id is also the one "n more" in an
// effort's heading links to.
const entries = computed<SectionEntry[]>(() => sectionEntries(model.value.sections))

const pageDeadlinesId = computed(() => entries.value.find(entry => entry.section.type === 'deadlines')?.id ?? 'h-deadlines')

const sectionContext = computed(() => ({ L: props.L, scope: null, today: props.today, efforts: model.value.efforts, answer: true, onJumpToDecision: jumpToDecision }))

// The number on a folded section's summary. The page's deadlines also count the efforts' deadlines when the section
// lists none of its own, and the efforts count themselves.
function pageCount (section: SectionData): number | undefined {
  if (section.type === 'deadlines') return collectDeadlines(section.items, section.items.length ? [] : model.value.efforts).length
  if (section.type === 'efforts' || section.type === 'effortsIndex') return model.value.efforts.length || undefined
  return countOf(section)
}

// The rules around the efforts carry words, so that the reader sees where the efforts start and what follows them.
const divider = (place: string, text: string): VNode => h('div', { class: 'wk-divider', role: 'separator', 'aria-label': text || undefined, 'data-efforts-divider': place }, text)

function body (entry: SectionEntry, hideHeading: boolean): VNode | null {
  const { section, id } = entry
  const { efforts, sections, pageDeadlines } = model.value
  const L = props.L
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
  return sectionBody(entry, hideHeading, sectionContext.value)
}

const PageSection: FunctionalComponent<{ entry: SectionEntry }> = ({ entry }) => foldedSection(entry, pageCount(entry.section), props.L, hideHeading => body(entry, hideHeading))
PageSection.props = ['entry']
</script>
