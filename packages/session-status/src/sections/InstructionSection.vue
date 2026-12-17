<template>
  <section v-if="text" class="flex flex-col gap-3" :aria-labelledby="hideHeading ? undefined : headingId" :aria-label="hideHeading ? label : undefined">
    <SectionHeading :id="headingId" :icon="cornerDownRight" :label="label" :hidden="hideHeading" />
    <CommentHost :place="place" :L="L" :messages="messages"><div class="max-w-[65ch] border-l-4 border-accent pl-4"><RichText :text="text" /></div></CommentHost>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import RichText from '../ui/RichText.vue'
import CommentHost from '../answers/CommentHost.vue'
import { textPlace } from '../answers/comments.ts'
import SectionHeading from '../ui/SectionHeading.vue'
import cornerDownRight from 'lucide/dist/esm/icons/corner-down-right.mjs'

// sectionId names the message's place (the type when the section has no id), scope is the effort the section belongs
// to, and messages is the attribute of a part placed on its own.
const props = withDefaults(defineProps<{ text?: string; L?: Record<string, string>; hideHeading?: boolean; id?: string; heading?: string; sectionId?: string; scope?: string | null; messages?: boolean }>(), {
  text: '', L: () => ({}), hideHeading: false, id: '', heading: '', sectionId: '', scope: null, messages: undefined
})

const headingId = computed(() => props.id || 'h-instruction')
const label = computed(() => props.heading || props.L.instruction || '')
const place = computed(() => textPlace('instruction', props.sectionId, props.heading, props.scope))
</script>
