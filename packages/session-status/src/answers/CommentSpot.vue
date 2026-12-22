<template>
  <div v-if="comments.canWrite.value" :class="shown ? 'flex w-full flex-col items-start gap-1.5' : 'contents'" @click.stop>
    <CommentButton :comments="comments" :at="place.key" :controls="id" :item-label="name" :L="L" />
    <CommentField class="w-full" :comments="comments" :at="place.key" :id="id" :label="fill(L.messageLabel || '{item}', { item: name })" :placeholder="L.messagePlaceholder" :L="L" />
  </div>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue'
import CommentButton from './CommentButton.vue'
import CommentField from './CommentField.vue'
import { useExchanges } from './useExchanges.ts'
import { fill } from '../lib/blocks.ts'
import { COMMENT_KIND_WORDS, type CommentPlace } from './comments.ts'
import type { Comments } from './useComments.ts'

// The button and, under it while open, the field of one place, for a part that puts the two together.
const props = defineProps<{ comments: Comments; place: CommentPlace; L: Record<string, string> }>()
const id = useId()
// Until the place has a message or its field is open, the button floats over the item, so the spot takes no room.
const exchange = useExchanges()
const shown = computed(() => props.comments.isOpen(props.place.key) || props.comments.has(props.place.key) || exchange.has(props.place.key))
// A place without a label of its own, such as the goal, is named by the word for its kind.
const name = computed(() => props.place.label || props.L[COMMENT_KIND_WORDS[props.place.kind]] || '')
</script>
