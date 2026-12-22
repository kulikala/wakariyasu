<template>
  <div class="flex min-w-0 flex-col gap-1.5 rounded-xl border border-line bg-panel px-3 py-2 text-ink">
    <slot name="head" />
    <div v-if="entry.question" class="flex min-w-0 flex-col gap-0.5 text-muted">
      <p class="text-xs">{{ named && entry.label ? fill(L.exchangeYouAt || '{item}', { item: entry.label }) : L.exchangeYou }}<span v-if="time"> · {{ time }}</span></p>
      <p class="whitespace-pre-wrap break-words">{{ entry.question }}</p>
    </div>
    <div class="flex min-w-0 flex-col gap-0.5" :class="entry.question ? 'border-t border-line pt-1.5' : ''">
      <p class="text-xs text-muted">{{ !entry.question && named && entry.label ? fill(L.exchangeSessionAt || '{item}', { item: entry.label }) : L.exchangeSession }}</p>
      <p v-if="entry.answer" class="whitespace-pre-wrap break-words">{{ entry.answer }}</p>
      <template v-else>
        <p :class="entry.state === 'failed' ? 'text-problem' : 'text-muted'" role="status">{{ stateText(entry, L) }}</p>
        <button v-if="entry.state === 'failed' && entry.question && rewritable" type="button" class="press flex min-h-9 items-center gap-1.5 self-start rounded-lg px-2 text-sm text-ink underline underline-offset-2" @click="rewrite"><Icon :node="pencil" :size="14" />{{ L.exchangeRewrite }}</button>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick } from 'vue'
import Icon from '../ui/Icon.vue'
import pencil from 'lucide/dist/esm/icons/pencil.mjs'
import { fill } from '../lib/blocks.ts'
import { getStore, messageKey } from './store.ts'
import { stateText, sentTime } from './exchange.ts'
import type { ExchangeEntry } from './exchange.ts'

// One message and the session's answer to it. The answer is the session's words, shown as text. The message is the
// reader's own words, so it stands back and the answer reads first.
// canRewrite: whether the page has a field for the message, so that it can go back there.
const props = withDefaults(defineProps<{ entry: ExchangeEntry; L: Record<string, string>; named?: boolean; canRewrite?: boolean }>(), { canRewrite: true })
const emit = defineEmits<{ rewrite: [key: string] }>()
const time = computed(() => sentTime(props.entry.sentAt))

// The store key the message was written under: the message to the whole page has its own; a decision's note is part of
// the decision's answer, which stays on the card, so it is not written back.
const storeKey = computed(() => props.entry.key === 'page' ? messageKey(null, 'page') : props.entry.key)
const rewritable = computed(() => props.canRewrite && !props.entry.key.includes(':decision:'))
// A message the session could not act on goes back into its field, unless the field already holds new words.
function rewrite (): void {
  const store = getStore()
  const now = store.get(storeKey.value)
  if (typeof now !== 'string' || !now.trim()) store.set(storeKey.value, props.entry.question)
  emit('rewrite', storeKey.value)
  // The message to the whole page goes back to the box of the bar, which fits its height when it takes the focus.
  if (props.entry.key === 'page') void nextTick(() => document.getElementById('overall')?.focus())
}
</script>
