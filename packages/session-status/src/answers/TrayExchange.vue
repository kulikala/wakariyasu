<template>
  <div v-if="entries.length" class="wk-tray-exchange flex min-w-0 flex-col gap-2">
    <div class="flex min-w-0 items-center gap-2 text-sm">
      <button type="button" class="wk-tray-toggle flex min-w-0 cursor-pointer items-center gap-2 rounded-lg text-left text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent" :class="answeredPlaces.length ? 'shrink-0' : 'flex-1'" :aria-expanded="open" :aria-controls="listId" @click="toggle" @keydown.esc="close">
        <Icon :node="open ? chevronDown : chevronUp" :size="14" class="shrink-0" />
        <span class="shrink-0 font-medium text-ink">{{ L.exchangeTitle }}</span>
        <span v-if="unread" class="size-2 shrink-0 rounded-full bg-accent" role="img" :aria-label="L.exchangeUnread"></span>
        <span v-if="!open && !answeredPlaces.length" class="min-w-0 flex-1 truncate" :class="last && !last.answer && last.state === 'failed' ? 'text-problem' : ''">{{ preview }}</span>
        <span v-if="aside && !urgent && !answeredPlaces.length" class="ml-auto shrink-0 text-xs whitespace-nowrap md:hidden">{{ aside }}</span>
      </button>
      <span v-if="answeredPlaces.length" class="flex min-w-0 flex-1 gap-x-2 overflow-hidden text-done" role="status">
        <span class="sr-only">{{ L.exchangeAnsweredAt }}</span>
        <button v-for="place in answeredPlaces" :key="place.key" type="button" class="max-w-[16rem] min-w-0 cursor-pointer truncate rounded underline underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent" :title="place.label" @click="visit(place.key)">{{ place.label }}</button>
      </span>
    </div>
    <div v-if="open && entries.length" :id="listId" ref="scroller" role="region" :aria-label="L.exchangeTitle" class="flex max-h-[60dvh] flex-col gap-2 overflow-y-auto overscroll-contain pr-1 text-sm" @keydown.esc="close">
      <ExchangeItem v-for="entry in entries" :key="entry.id + entry.key" :entry="entry" :L="L" :can-rewrite="keys.includes(entry.key)">
        <template #head>
          <button v-if="placeOf(entry)" type="button" class="-mx-1 flex min-h-8 min-w-0 cursor-pointer items-center self-start rounded px-1 text-left text-xs font-medium text-accent underline underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent" @click="jump(entry.key)"><span class="line-clamp-2">{{ placeOf(entry) }}</span></button>
          <p v-else class="text-xs font-medium text-muted">{{ headOf(entry) }}</p>
        </template>
      </ExchangeItem>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import Icon from '../ui/Icon.vue'
import chevronUp from 'lucide/dist/esm/icons/chevron-up.mjs'
import chevronDown from 'lucide/dist/esm/icons/chevron-down.mjs'
import ExchangeItem from './ExchangeItem.vue'
import { useExchanges, visitedPlaces as visited } from './useExchanges.ts'
import { jumpToExchange, stateText } from './exchange.ts'
import type { ExchangeEntry } from './exchange.ts'
import { getStore } from './store.ts'
import { peekSendSession } from './sendSession.ts'
import { EXCHANGE_READ_KEY } from './answer.ts'

// Every message the reader sent from the page and the session's answer to it, in the order they were sent, above the
// message box: one line until the reader opens it. An answer to a place the page shows is headed by the name of the
// place, which takes the reader there; the others are named in the answer. When the session answers messages on places
// of the page, the names of those places follow the title of the list, each taking the reader there, in place of the latest answer.
// aside: a short line the bar shows at the end of the exchanges' line on a phone, such as how many decisions are answered.
// labels: the name of each place the page shows, by key.
const props = defineProps<{ keys: string[]; shown: Set<string>; labels?: Record<string, string>; L: Record<string, string>; aside?: string }>()
const { all } = useExchanges()
const store = getStore()
const session = peekSendSession(store.name)
const entries = computed(() => [...all.value].sort((a, b) => a.sentAt.localeCompare(b.sentAt)))
// The name of the place of the page an exchange belongs to, when the page shows that place and it is not the box of the bar.
function placeOf (entry: ExchangeEntry): string {
  if (!props.shown.has(entry.key) || props.keys.includes(entry.key)) return ''
  return props.labels?.[entry.key] || entry.label || props.L.exchangePlace || ''
}
// The heading of an exchange the page has no place for: the box of the bar, or a place the page no longer shows.
function headOf (entry: ExchangeEntry): string {
  return props.keys.includes(entry.key) ? props.L.exchangeWholePage || '' : entry.label || props.L.exchangePlace || ''
}
const listId = 'wk-exchange-list'
function close (): void { open.value = false }
// The list closes as it takes the reader to a place, so that it does not cover the place.
function jump (key: string): void {
  open.value = false
  void nextTick(() => jumpToExchange(key))
}
const last = computed(() => entries.value[entries.value.length - 1])

// The places of the page the latest request was answered on, once.
const answeredPlaces = computed(() => {
  const id = session?.currentId.value
  if (!id) return []
  const seen = new Set<string>()
  const gone = visited.value[id] || []
  return all.value.filter(e => e.id === id && e.answer && props.shown.has(e.key) && !props.keys.includes(e.key) && !gone.includes(e.key) && !seen.has(e.key) && seen.add(e.key))
    .map(e => ({ key: e.key, label: props.labels?.[e.key] || e.label || props.L.exchangePlace || '' }))
})
// A place the reader went to leaves the line; the line goes once every place has.
function visit (key: string): void {
  const id = session?.currentId.value || ''
  visited.value = { ...visited.value, [id]: [...(visited.value[id] || []), key] }
  jumpToExchange(key)
}
// On a phone the line keeps room for what needs reading: a new answer or a failure takes the place of the count.
const urgent = computed(() => unread.value || Boolean(last.value && !last.value.answer && last.value.state === 'failed'))

const open = computed({ get: () => session?.trayOpen.value ?? local.value, set: v => { if (session) session.trayOpen.value = v; else local.value = v } })
const local = ref(false)

// The answers the reader has seen, by the time of the request they answer; the store keeps it across visits.
const version = ref(0)
onUnmounted(store.subscribe(() => { version.value++ }))
const readUntil = computed(() => { void version.value; const v = store.get(EXCHANGE_READ_KEY); return typeof v === 'string' ? v : '' })
const latestAnswered = computed(() => entries.value.filter(e => e.answer).reduce((at, e) => e.sentAt > at ? e.sentAt : at, ''))
const unread = computed(() => !open.value && latestAnswered.value > readUntil.value)
function markRead (): void {
  if (latestAnswered.value && latestAnswered.value > readUntil.value) store.set(EXCHANGE_READ_KEY, latestAnswered.value)
}

const preview = computed(() => {
  const e = last.value
  if (!e) return ''
  return e.answer ? e.answer.replace(/\s+/g, ' ') : stateText(e, props.L)
})

// Open, the newest exchange shows: the list starts scrolled to its end, and moves there again when an answer arrives.
const scroller = ref<HTMLElement | null>(null)
function toEnd (): void {
  void nextTick(() => { if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight })
}
function toggle (): void {
  open.value = !open.value
  if (open.value) { markRead(); toEnd() }
}
watch(latestAnswered, () => { if (open.value) { markRead(); toEnd() } })
if (open.value) toEnd()
</script>
