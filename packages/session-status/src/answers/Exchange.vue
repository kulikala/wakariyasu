<template>
  <div v-if="entries.length" class="wk-exchange flex w-full min-w-0 flex-col gap-2 text-sm" v-bind="anchor" @click.stop>
    <details v-if="older.length" class="text-muted">
      <summary class="cursor-pointer text-xs">{{ fill(L.exchangeEarlier || '{n}', { n: older.length }) }}</summary>
      <div class="mt-2 flex flex-col gap-2">
        <ExchangeItem v-for="entry in older" :key="entry.id + entry.key" :entry="entry" :L="L" :named="named" :can-rewrite="!shown || keys.includes(entry.key)" @rewrite="emit('rewrite', $event)" />
      </div>
    </details>
    <ExchangeItem v-for="entry in latest" :key="entry.id + entry.key" :entry="entry" :L="L" :named="named" :can-rewrite="!shown || keys.includes(entry.key)" @rewrite="emit('rewrite', $event)" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { fill } from '../lib/blocks.ts'
import { useExchanges } from './useExchanges.ts'
import { EXCHANGE_ATTR, exchangesAt, strayExchanges } from './exchange.ts'
import type { ExchangeEntry } from './exchange.ts'
import ExchangeItem from './ExchangeItem.vue'

// The messages sent from one place, each with the session's answer, under the place. The latest is open and the earlier
// ones fold. With `shown`, it holds instead the answers to places the page does not show, each named by its place.
const props = withDefaults(defineProps<{
  keys: string[]
  L: Record<string, string>
  // The keys of every place the page shows; given, the part also takes the answers to any other place.
  shown?: Set<string>
  // Name each exchange by its place.
  named?: boolean
}>(), { named: false })

const emit = defineEmits<{ rewrite: [key: string] }>()
const { all } = useExchanges()
// The exchanges of one place carry its key, so that the tray can take the reader to them.
const anchor = computed(() => props.shown || props.keys.length !== 1 ? {} : { [EXCHANGE_ATTR]: props.keys[0] })
const entries = computed(() => {
  const own = exchangesAt(all.value, props.keys)
  if (!props.shown) return own
  const stray = strayExchanges(all.value, new Set([...props.shown, ...props.keys]))
  return [...own, ...stray].sort((a, b) => a.sentAt.localeCompare(b.sentAt))
})
// The latest request's exchanges stay open; the earlier ones fold.
const latestId = computed(() => entries.value.length ? entries.value[entries.value.length - 1].id : '')
const latest = computed(() => entries.value.filter(e => e.id === latestId.value))
const older = computed(() => entries.value.filter(e => e.id !== latestId.value))
</script>
