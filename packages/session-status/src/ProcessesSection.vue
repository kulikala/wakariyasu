<template>
  <section v-if="processes.length" class="flex flex-col gap-3" aria-labelledby="h-processes">
    <SectionHeading id="h-processes" :icon="workflow" :label="L.processes" />
    <Processes :processes="processes" :L="L" :notes="notes" />
  </section>
</template>

<script setup lang="ts">
import Processes from './Processes.vue'
import SectionHeading from './SectionHeading.vue'
import workflow from 'lucide/dist/esm/icons/workflow.mjs'
import type { Process, ProcessNotes } from './types.ts'

// The user's notes are written into notes, a reactive object keyed by "<process index>-<step index>".
withDefaults(defineProps<{ processes?: Process[]; L?: Record<string, string>; notes?: ProcessNotes }>(), {
  processes: () => [],
  L: () => ({}),
  notes: () => ({})
})
</script>
