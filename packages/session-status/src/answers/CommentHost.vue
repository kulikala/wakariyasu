<template>
  <div class="flex min-w-0 flex-col items-start gap-2" :class="comments.canWrite.value ? 'wk-note-host' : ''" @click="comments.clickItem($event, place.key)">
    <slot />
    <CommentSpot :comments="comments" :place="place" :L="L" />
  </div>
</template>

<script setup lang="ts">
import CommentSpot from './CommentSpot.vue'
import { useComments } from './useComments.ts'
import type { CommentPlace } from './comments.ts'

// Makes what it holds one place for a message: a click on it opens the field under it. messages is the attribute of a
// part placed on its own.
const props = withDefaults(defineProps<{ place: CommentPlace; L?: Record<string, string>; messages?: boolean }>(), { L: () => ({}), messages: undefined })
const comments = useComments({ messages: () => props.messages })
</script>
