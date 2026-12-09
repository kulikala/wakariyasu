<template>
  <section v-if="tasks.length" class="flex flex-col gap-3" aria-labelledby="h-tasks">
    <SectionHeading id="h-tasks" :icon="listChecks" :label="L.tasks" />
    <TaskTable :tasks="mapped" :L="L" :notes="notes" @jump="n => emit('jump', n)" />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { mapTask } from './states.ts'
import TaskTable from './TaskTable.vue'
import SectionHeading from './SectionHeading.vue'
import listChecks from 'lucide/dist/esm/icons/list-checks.mjs'
import type { ReportTask, TaskNotes } from './types.ts'

// The user's notes are written into notes, a reactive object keyed by row index. A task waiting for a decision
// emits jump with the decision's number when its state is clicked.
const props = withDefaults(defineProps<{ tasks?: ReportTask[]; L?: Record<string, string>; notes?: TaskNotes }>(), {
  tasks: () => [],
  L: () => ({}),
  notes: () => ({})
})
const emit = defineEmits<{ jump: [decision: number] }>()

const mapped = computed(() => props.tasks.map(t => mapTask(t, props.L)))
</script>
