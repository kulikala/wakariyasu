<template>
  <div v-if="comments.isOpen(at)" class="flex flex-col gap-1.5">
    <textarea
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
}>(), { placeholder: '', fallback: '', rows: 2 })
const emit = defineEmits<{ input: [text: string] }>()

function write (event: Event): void {
  const text = (event.target as HTMLTextAreaElement).value
  props.comments.set(props.at, text)
  emit('input', text)
}
</script>
