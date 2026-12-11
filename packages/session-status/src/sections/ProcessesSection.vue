<template>
  <section v-if="processes.length" class="flex flex-col gap-3" :aria-labelledby="hideHeading ? undefined : headingId" :aria-label="hideHeading ? label : undefined">
    <SectionHeading :id="headingId" :icon="workflow" :label="label" :hidden="hideHeading" />
    <Processes :processes="processes" :L="L" :notes="notes" :scope="scope" :messages="messages" />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Processes from './Processes.vue'
import SectionHeading from '../ui/SectionHeading.vue'
import workflow from 'lucide/dist/esm/icons/workflow.mjs'
import type { ProcessNotes } from '../lib/types.ts'
import type { ProcessLike } from './Processes.vue'

// The user's notes are written into notes, a reactive object keyed by "<process index>-<step index>".
const props = withDefaults(defineProps<{ processes?: ProcessLike[]; L?: Record<string, string>; notes?: ProcessNotes; scope?: string | null; messages?: boolean; hideHeading?: boolean; id?: string; heading?: string }>(), {
  processes: () => [],
  L: () => ({}),
  notes: () => ({}),
  scope: null,
  messages: undefined,
  hideHeading: false,
  id: '',
  heading: ''
})

const headingId = computed(() => props.id || 'h-processes')
const label = computed(() => props.heading || props.L.processes || '')
</script>
