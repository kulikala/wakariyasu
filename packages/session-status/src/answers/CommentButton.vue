<template>
  <button
    v-if="comments.canWrite.value"
    type="button"
    class="note-toggle"
    :class="has ? 'has-note' : ''"
    :aria-expanded="comments.isOpen(at)"
    :aria-controls="controls || undefined"
    :title="has ? undefined : (addWord || L.messageAdd)"
    :aria-label="itemLabel ? fill(has ? (L.messageEdit || '{item}') : (L.messageFor || '{item}'), { item: itemLabel }) : undefined"
    @mousedown.prevent
    @click.stop="comments.toggle(at)"
  ><Icon :node="has ? messageText : messagePlus" :size="13" /><span>{{ has ? (hasWord || L.messageHas) : (addWord || L.messageAdd) }}</span></button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../ui/Icon.vue'
import { fill } from '../lib/blocks.ts'
import messagePlus from 'lucide/dist/esm/icons/message-square-plus.mjs'
import messageText from 'lucide/dist/esm/icons/message-square-text.mjs'
import type { Comments } from './useComments.ts'

// The button that opens the message field of one place. at is the place's key; controls is the id of its field.
// itemLabel names the place for a screen reader, so that several buttons on one page tell apart.
const props = withDefaults(defineProps<{
  comments: Comments
  at: string
  controls?: string
  fallback?: string
  itemLabel?: string
  addWord?: string
  hasWord?: string
  L?: Record<string, string>
}>(), { controls: '', fallback: '', itemLabel: '', addWord: '', hasWord: '', L: () => ({}) })

const has = computed(() => props.comments.has(props.at, props.fallback))
</script>
