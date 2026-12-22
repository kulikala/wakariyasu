<template>
  <div v-if="comments.isOpen(at) || exchange.has(at)" class="flex flex-col gap-1.5">
    <Exchange :keys="[at]" :L="L" @rewrite="reopen" />
    <button v-if="!comments.isOpen(at) && comments.canWrite.value" type="button" class="press flex min-h-9 items-center gap-1.5 self-start rounded-lg px-2 text-sm text-ink underline underline-offset-2" @click.stop="reopen"><Icon :node="pencil" :size="14" />{{ L.exchangeContinue }}</button>
    <textarea
      v-if="comments.isOpen(at)"
      :ref="comments.field(at)"
      :id="id"
      :aria-label="label"
      :value="comments.text(at, fallback)"
      :rows="rows"
      class="w-full resize-y rounded-xl border border-line bg-page px-3 py-2 text-base text-ink md:text-sm focus-visible:outline-2 focus-visible:outline-accent"
      :placeholder="placeholder"
      @input="write"
      @keydown.esc="comments.close(at)"
      @blur="comments.blur(at, fallback)"
    ></textarea>
  </div>
</template>

<script setup lang="ts">
import type { Comments } from './useComments.ts'
import Exchange from './Exchange.vue'
import Icon from '../ui/Icon.vue'
import pencil from 'lucide/dist/esm/icons/pencil.mjs'
import { useExchanges } from './useExchanges.ts'

// The message field of one place, shown while its button is open. at is the place's key and id the field's id, which
// the button names in aria-controls. The field sits under the item it is about, so its label is read out but not shown.
const props = withDefaults(defineProps<{
  comments: Comments
  at: string
  id: string
  label: string
  placeholder?: string
  fallback?: string
  rows?: number
  L?: Record<string, string>
}>(), { placeholder: '', fallback: '', rows: 2, L: () => ({}) })
// The messages sent from this place and the session's answers show above the field, and stay when it is closed.
const exchange = useExchanges()
// Writing on after an answer, or again after a failure, opens the same field.
function reopen (): void {
  if (!props.comments.isOpen(props.at)) void props.comments.toggle(props.at)
}
const emit = defineEmits<{ input: [text: string] }>()

function write (event: Event): void {
  const text = (event.target as HTMLTextAreaElement).value
  props.comments.set(props.at, text)
  emit('input', text)
}
</script>
